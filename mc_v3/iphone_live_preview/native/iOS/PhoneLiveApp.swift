// iOS application-target candidate, not compiled on an Apple SDK in this pass.
// Xcode compiles the exact package source files directly; no package resolver or network code.
import SwiftUI
import AVFoundation
import Network

// 2026-12-12: the real on-course integration target - send HBF1Feed.encode()
// packets to the Matrix's existing external audio feed (UDP port 21400,
// mc_v3/firmware_g165_pause/source/g165.cpp hbnfFeedPoll), which already
// renders its own 28 kernels from this feed with a 1.5s fallback to its own
// mic. This replaces the fragile "phone screen stays open and renders" path
// as the thing actually relied on during a round; the on-screen preview
// (PreviewScreen below) is debug-only from here on. Fire-and-forget UDP: a
// dropped packet just means the Matrix uses slightly staler data for one
// tick, never a crash or a stall, and NWConnection reconnects on its own if
// the network blips - there is deliberately no retry/backoff logic here, to
// match the "never block the audio-analysis tick on network state" lesson
// from this week's mic-pipeline fixes.
private final class HBF1Sender: @unchecked Sendable {
    private var connection: NWConnection?
    private let queue = DispatchQueue(label: "hbnf.phone-live.feed")
    private let host: NWEndpoint.Host
    init(host: String) { self.host = NWEndpoint.Host(host) }
    func start() {
        queue.async { [self] in
            guard connection == nil else { return }
            let c = NWConnection(host: host, port: NWEndpoint.Port(rawValue: HBF1Feed.port)!, using: .udp)
            c.stateUpdateHandler = { _ in } // fire-and-forget: no UI, no retry
            c.start(queue: queue)
            connection = c
        }
    }
    func stop() { queue.async { [self] in connection?.cancel(); connection = nil } }
    func send(bands16: [Double], volume: Double, peak: Bool) {
        queue.async { [self] in
            guard let c = connection else { return }
            let packet = HBF1Feed.encode(bands16: bands16, volume: volume, peak: peak)
            c.send(content: Data(packet), completion: .idempotent)
        }
    }
}

// Fixed-size newest-audio window. No audio-file writes; a contended tap drops its buffer.
private struct PCMSnapshot:Sendable {let revision:UInt64,epoch:UInt64,endSample:Int64,samples:[Float],receivedAt:TimeInterval}
private final class PCMWindow: @unchecked Sendable {
    private let lock=NSLock()
    private var samples=Array(repeating:Float(0),count:AudioAnalyzer.size),index=0,filled=0,revision:UInt64=0,epoch:UInt64=0,total:Int64=0,expected:Int64?,receivedAt=0.0
    func append(_ buffer:AVAudioPCMBuffer,when:AVAudioTime){
        guard let channels=buffer.floatChannelData else{return}
        // Was lock.try(): if the reader thread held the lock for even an
        // instant, the ENTIRE incoming buffer was silently dropped rather
        // than waited for. Under real Bluetooth A2DP output contention
        // (confirmed on owner's phone 12-11) this drops repeatedly, which is
        // what produced the ~15-20s "Audio unavailable" session-kill and fed
        // the discontinuity/gap resets that warped the visuals. snapshot()
        // and append() only ever contend with each other, each doing a tiny
        // fixed amount of array copying, so a short bounded wait here is
        // safe and cannot itself cause a real overrun: one buffer at 512
        // samples/48kHz is ~10.7ms, far longer than the few microseconds the
        // other side ever holds this lock. Only fall back to dropping if the
        // lock is still unavailable after that wait (true pathological
        // contention), rather than on first contact.
        guard lock.lock(before: Date(timeIntervalSinceNow: 0.004)) else { return }
        defer{lock.unlock()}
        let count=Int(buffer.frameLength),channelCount=Int(buffer.format.channelCount)
        guard channelCount>0,count>0,when.isSampleTimeValid else{filled=0;index=0;total=0;expected=nil;epoch &+= 1;return}
        if expected != when.sampleTime {filled=0;index=0;total=0;epoch &+= 1}
        for i in 0..<count {var sample:Float=0;for c in 0..<channelCount{sample += channels[c][i]};samples[index]=sample/Float(channelCount);index=(index+1)%samples.count;filled=min(samples.count,filled+1)}
        expected=when.sampleTime+Int64(count);total+=Int64(count);receivedAt=ProcessInfo.processInfo.systemUptime;revision &+= 1
    }
    func snapshot()->PCMSnapshot?{lock.lock();defer{lock.unlock()};guard filled==samples.count else{return nil};return PCMSnapshot(revision:revision,epoch:epoch,endSample:total,samples:Array(samples[index...])+Array(samples[..<index]),receivedAt:receivedAt)}
}
private final class LatestBox<T>: @unchecked Sendable {
    private let lock=NSLock();private var value:T
    init(_ value:T){self.value=value}
    func store(_ next:T){lock.lock();value=next;lock.unlock()}
    func load()->T{lock.lock();defer{lock.unlock()};return value}
}
private struct Output: Sendable {let rgb:[UInt8],music:MusicFrame,revision:UInt64;let renderMilliseconds:Double;let publishedAt:TimeInterval}
private final class PreviewWorker: @unchecked Sendable {
    private let queue=DispatchQueue(label:"hbnf.phone-live.analysis",qos:.userInitiated)
    private let processor=StreamMusicProcessor(),renderer=CohesiveRenderer()
    private var timer:DispatchSourceTimer?,lastRevision:UInt64?,lastEpoch:UInt64?,lastRender=0.0,staleSince:TimeInterval?
    private let startTime=ProcessInfo.processInfo.systemUptime
    private let input:PCMWindow?,sampleRate:Double
    // Only real mic audio is ever sent to the Matrix - demo mode's synthetic
    // test tone has no business reaching real hardware. nil in demo mode.
    private let feed:HBF1Sender?
    let controls=LatestBox(Controls()),scene=LatestBox(SceneChoice.ribbon),output=LatestBox<Output?>(nil)
    init(input:PCMWindow?,sampleRate:Double){self.input=input;self.sampleRate=sampleRate;self.feed=input != nil ? HBF1Sender(host:"192.168.77.10") : nil}
    func start(){queue.async{[self] in guard timer==nil else{return};feed?.start();let t=DispatchSource.makeTimerSource(queue:queue);t.schedule(deadline:.now(),repeating:.milliseconds(8),leeway:.milliseconds(1));t.setEventHandler{[weak self] in self?.tick()};timer=t;t.resume()}}
    func stop(){queue.async{[self] in timer?.cancel();timer=nil;output.store(nil);feed?.stop()}}
    private func tick(){
        let start=ProcessInfo.processInfo.systemUptime,t=start-startTime
        let snap:PCMSnapshot
        if let input {
            guard let captured=input.snapshot(),captured.revision != lastRevision,start-captured.receivedAt<0.12 else{
                if staleSince==nil{staleSince=start};if start-(staleSince ?? start)>0.15{output.store(nil);processor.reset();lastEpoch=nil};return
            };snap=captured
        }else{
            let end=Int64(t*sampleRate)+Int64(AudioAnalyzer.size),first=end-Int64(AudioAnalyzer.size)
            let pcm=(0..<AudioAnalyzer.size).map{i in let x=Double(first+Int64(i))/sampleRate,k=exp(-20*x.truncatingRemainder(dividingBy:0.5));return Float(0.18*k*sin(2*Double.pi*90*x)+0.04*sin(2*Double.pi*440*x)+0.025*sin(2*Double.pi*2100*x))}
            snap=PCMSnapshot(revision:UInt64(end),epoch:1,endSample:end,samples:pcm,receivedAt:start)
        }
        let gap=lastEpoch != snap.epoch;staleSince=nil;lastRevision=snap.revision;lastEpoch=snap.epoch
        do{
            guard let f=try processor.ingest(window:snap.samples,rate:sampleRate,endSample:snap.endSample,discontinuity:gap) else{return}
            // Send the Matrix feed on every new analysis chunk (~10ms), not
            // gated by the 60Hz render throttle below - the on-screen preview
            // and the real on-course feed are two independent consumers of
            // the same analysis, and the feed should never inherit the
            // screen's own cadence or its render-time hiccups.
            if let feed {
                let peak=max(f.attack.low,f.attack.mid,f.attack.high)>0.08 || f.music.active
                feed.send(bands16:f.bands16,volume:f.music.energy,peak:peak)
            }
            // Process each new audio block, render at most 60Hz; no frame queue.
            guard start-lastRender>=1.0/60 else{return};lastRender=start
            // Drive the renderer's own clock from f.time (endSample/rate), the same
            // sample-accurate clock the fast/slow analysis already uses internally,
            // not from this poll's wall time. The 8ms worker timer and the audio
            // render thread run on independent schedules; using poll time here gave
            // the music and the picture two different, separately-jittery clocks,
            // which is what let the visuals drift out of lock with the audio over a
            // session even though each hit was detected on time.
            let rgb=try renderer.frame(f.music,attack:f.attack,time:f.time,controls:controls.load(),scene:scene.load()),end=ProcessInfo.processInfo.systemUptime
            output.store(Output(rgb:rgb,music:f.music,revision:snap.revision,renderMilliseconds:(end-start)*1000,publishedAt:end))
        }catch{processor.reset();output.store(nil)}
    }
}
@MainActor private final class PreviewModel:ObservableObject {
    enum Mode{case demo,microphone}
    @Published private(set) var mode:Mode = .demo
    @Published var controls=Controls(){didSet{worker?.controls.store(controls)}}
    @Published var scene=SceneChoice.ribbon{didSet{worker?.scene.store(scene)}}
    @Published private(set) var pixels=Array(repeating:UInt8(0),count:FrameRenderer.byteCount)
    @Published private(set) var status="Ready · preview only"
    @Published private(set) var bpm=0.0
    @Published private(set) var renderMilliseconds=0.0
    @Published private(set) var active=false
    @Published private(set) var levels=[0.0,0,0,0]
    private var engine:AVAudioEngine?,worker:PreviewWorker?,token=UUID(),uiTimer:Timer?,tapInstalled=false,sessionOwned=false
    private var startedAt=0.0,lastRevision:UInt64?,staleSince:TimeInterval?
    // Our own session activation (setCategory/setActive in startMicrophone) fires a
    // benign route-change notification milliseconds after start, with a reason code
    // that is indistinguishable from an external route change. Previously that self-
    // inflicted notification was treated as a real interruption and the app stopped
    // itself before a single frame rendered. Narrow the reasons that justify tearing
    // the session down, and ignore route changes in the first second after start so
    // our own activation can never be the thing that kills it.
    func handleRouteChange(reason:AVAudioSession.RouteChangeReason){
        guard active,ProcessInfo.processInfo.systemUptime-startedAt>1.0 else{return}
        if reason == .oldDeviceUnavailable {stop(message:"Audio route changed · stopped")}
    }
    func startDemo(){stop();mode = .demo;let w=PreviewWorker(input:nil,sampleRate:48000);begin(w,status:"Demo · simulated")}
    func startMicrophone() async {
        stop();mode = .microphone;let mine=UUID();token=mine;status="Requesting microphone…"
        let granted=await withCheckedContinuation{(c:CheckedContinuation<Bool,Never>) in AVAudioSession.sharedInstance().requestRecordPermission{c.resume(returning:$0)}}
        guard token==mine else{return};guard granted else{status="Microphone permission denied";return}
        do {
            let session=AVAudioSession.sharedInstance()
            // .measurement mode disables the dynamics processing iOS needs to reliably
            // honor .mixWithOthers alongside another app's playback (Spotify, etc.) and
            // was observed pausing the other app's audio outright instead of mixing.
            // .default mode still gives the analyzer clean PCM and mixes correctly.
            // startedAt must be set BEFORE setActive, not after engine startup finishes in
            // begin() - the self-inflicted routeChange notification from setActive below
            // fires within milliseconds, almost always before begin() ever runs. Setting
            // it only in begin() left the 1s grace period starting too late to ever
            // actually cover the real self-inflicted notification, so it still got treated
            // as a real interruption and killed the session immediately. This was the
            // actual bug, not fixed by the first pass at this.
            startedAt=ProcessInfo.processInfo.systemUptime
            // 0.005 (5ms) is an aggressive low-latency request that fights Bluetooth A2DP
            // output's much larger inherent latency - on real hardware with Bluetooth
            // speakers playing at the same time, this produced audio fuzzing/dropouts and
            // visibly laggy/stuttering animation (confirmed on owner's phone 12-11). 0.02
            // (20ms) still analyzes audio responsively but gives iOS room to actually keep
            // the Bluetooth route and the mic tap running together without fighting.
            try session.setCategory(.playAndRecord,mode:.default,options:[.mixWithOthers,.allowBluetoothA2DP,.defaultToSpeaker]);try? session.setPreferredIOBufferDuration(0.02);try session.setActive(true);sessionOwned=true
            let e=AVAudioEngine();engine=e;let node=e.inputNode,format=node.outputFormat(forBus:0)
            guard format.sampleRate>0,format.channelCount>0,format.commonFormat == .pcmFormatFloat32,!format.isInterleaved else{throw CoreError.invalidSamples}
            let ring=PCMWindow();node.installTap(onBus:0,bufferSize:512,format:format){buffer,when in ring.append(buffer,when:when)};tapInstalled=true
            e.prepare();try e.start();begin(PreviewWorker(input:ring,sampleRate:format.sampleRate),status:"Microphone · feeding Matrix + preview")
        }catch{stop(message:"Microphone unavailable: \(error.localizedDescription)")}
    }
    private func begin(_ w:PreviewWorker,status:String){worker=w;w.controls.store(controls);w.scene.store(scene);w.start();startedAt=ProcessInfo.processInfo.systemUptime;lastRevision=nil;active=true;self.status=status
        uiTimer=Timer.scheduledTimer(withTimeInterval:1/60,repeats:true){[weak self] _ in Task{@MainActor in self?.refresh()}}
    }
    private func refresh(){guard let w=worker else{return};let now=ProcessInfo.processInfo.systemUptime
        // 0.35s remains the right threshold for "is this frame fresh enough
        // to show right now" (below), but it was ALSO being used as the
        // threshold for "the session is dead" - one missed 8ms worker tick
        // past that point, even a single transient Bluetooth hiccup, killed
        // the whole microphone session outright. That is the measured
        // 15-20s "Audio unavailable · stopped" symptom: ordinary real-world
        // staleness accumulating past one 0.35s instant, not a real audio
        // outage. A real outage is still worth stopping for, so track how
        // long staleness has been continuous and only stop once that is a
        // genuine multi-second outage (2.5s), not a single stale poll.
        guard let o=w.output.load(),now-o.publishedAt<0.35 else{
            if staleSince==nil{staleSince=now}
            if now-startedAt>1 && now-(staleSince ?? now)>2.5{stop(message:"Audio unavailable · stopped")}
            return
        }
        staleSince=nil
        guard o.revision != lastRevision else{return};lastRevision=o.revision;pixels=o.rgb;bpm=o.music.bpm;levels=o.music.levels;renderMilliseconds=o.renderMilliseconds
    }
    func stop(message:String="Stopped") {token=UUID();uiTimer?.invalidate();uiTimer=nil;worker?.stop();worker=nil
        if let engine{engine.stop();if tapInstalled{engine.inputNode.removeTap(onBus:0)};engine.reset()};engine=nil;tapInstalled=false
        if sessionOwned{try? AVAudioSession.sharedInstance().setActive(false,options:.notifyOthersOnDeactivation)};sessionOwned=false
        pixels=Array(repeating:0,count:FrameRenderer.byteCount);levels=[0,0,0,0];bpm=0;renderMilliseconds=0;active=false;status=message
    }
}
@main @MainActor struct PhoneLiveApp:App {
    @StateObject private var model=PreviewModel()
    @Environment(\.scenePhase) private var phase
    var body:some Scene {WindowGroup{PreviewScreen(model:model)
        // Microphone mode is meant to keep listening while the owner is in another
        // app (UDisc, scorekeeping) for the whole round - that's its one real job.
        // Only Demo mode (no real audio, nothing to protect) stops on backgrounding;
        // Microphone mode now only stops on a genuine interruption/route-loss
        // (handled below), never merely because this app isn't on screen. Requires
        // the "audio" UIBackgroundMode (Info.plist) to keep the audio session alive.
        .onChange(of:phase){p in if p != .active && model.mode == .demo{model.stop(message:"Paused · app inactive")}}
        .onReceive(NotificationCenter.default.publisher(for:AVAudioSession.interruptionNotification)){_ in if model.active{model.stop(message:"Audio interrupted · stopped")}}
        .onReceive(NotificationCenter.default.publisher(for:AVAudioSession.routeChangeNotification)){n in
            guard let raw=n.userInfo?[AVAudioSessionRouteChangeReasonKey] as? UInt,let reason=AVAudioSession.RouteChangeReason(rawValue:raw) else{return}
            model.handleRouteChange(reason:reason)
        }
        .onReceive(NotificationCenter.default.publisher(for:AVAudioSession.mediaServicesWereResetNotification)){_ in model.stop(message:"Audio service reset · stopped")}
    }}
}
private struct PreviewScreen:View {
    @ObservedObject var model:PreviewModel
    private func corrected(_ value:UInt8)->Double{pow(Double(value)/255,0.62)}
    var body:some View {ScrollView{VStack(alignment:.leading,spacing:12){
        Text("iPhone Live").font(.title2.bold()).foregroundStyle(.orange);Text("build 1211-02").font(.caption2).foregroundStyle(.orange);Text(model.status).font(.subheadline)
        Canvas{context,size in let rgb=model.pixels,w=size.width/32,h=size.height/16
            for y in 0..<16{for x in 0..<32{let i=(y*32+x)*3;context.fill(Path(CGRect(x:CGFloat(x)*w,y:CGFloat(y)*h,width:w+0.1,height:h+0.1)),with:.color(Color(red:corrected(rgb[i]),green:corrected(rgb[i+1]),blue:corrected(rgb[i+2]))))}}
        }.aspectRatio(2,contentMode:.fit).background(.black).accessibilityLabel("32 by 16 LED animation preview")
        HStack{Button("Microphone"){Task{await model.startMicrophone()}};Button("Demo"){model.startDemo()};Button("Stop"){model.stop()}}.buttonStyle(.bordered)
        Picker("Animation",selection:$model.scene){ForEach(SceneChoice.allCases,id:\.self){Text($0.rawValue.capitalized).tag($0)}}.pickerStyle(.menu)
        Slider(value:$model.controls.energy,in:0...1){Text("Energy")};Text("Energy \(Int(model.controls.energy*100))%")
        Slider(value:$model.controls.variation,in:0...1){Text("Variation")};Text("Variation \(Int(model.controls.variation*100))%")
        Slider(value:$model.controls.motion,in:0...1){Text("Motion")};Text("Motion \(Int(model.controls.motion*100))%")
        HStack{Text(model.bpm>0 ? "\(Int(model.bpm.rounded())) BPM estimate":"Tempo unavailable");Spacer();Text(String(format:"%.1f ms processing",model.renderMilliseconds))}.font(.caption)
        Text("Microphone mode sends live audio features to the Matrix (192.168.77.10). This screen is a preview only; it is not required for the Matrix to react.").font(.caption)
    }.padding()}.preferredColorScheme(.dark)}
}
