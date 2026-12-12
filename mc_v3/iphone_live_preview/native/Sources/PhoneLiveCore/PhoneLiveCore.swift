import Foundation

// Portable candidate. Logical row-major pixels only; this module performs no I/O.
public struct AudioFeatures: Sendable {
    public let rms: Double
    public let bands: [Double]
    public let centroidHz: Double
    public let flatness: Double
    public let chroma: [Double]
    public let spectralFlux: Double
    // Same pooled pitch-class histogram as `chroma`, but split by register so a
    // scene can read "what note is the bassline sitting on" separately from
    // "what note is the lead/vocal line sitting on" instead of one blended
    // estimate across the whole mix. Still a coarse causal estimate, not
    // source separation: a loud overlapping note in the wrong register still
    // leaks across the split.
    public let bassChroma: [Double]
    public let leadChroma: [Double]
    // True when this block's own samples hit full scale (|x|>=0.999) often
    // enough to indicate real input clipping (mic/gain saturation), not an
    // occasional true-peak sample. A README-named gap: previously a clipped,
    // distorted input silently read as "very loud" with no way to tell it
    // apart from genuine loud-but-clean dynamics. Informational only - no
    // scene currently reacts to it.
    public let clipping: Bool
    // Fraction (0-1) of this block's analyzed energy that median-filtering
    // HPSS classified as harmonic (steady/pitched) rather than percussive
    // (a broadband transient, not time-stable) - see `AudioAnalyzer`'s
    // harmonic/percussive mask. 1.0 means purely tonal/sustained, 0.0 means
    // purely a drum hit/noise burst right now. Defaults to 1.0 (treat as
    // harmonic) so every existing direct-construction call site, tests
    // included, keeps compiling and behaving unchanged.
    public let harmonicity: Double
    // 2026-12-12: 16 log-spaced magnitude bands (45Hz-9000Hz, same RMS-of-range
    // formula as `bands`'s 4 ranges, just finer) for the on-cart Matrix's existing
    // external audio feed (`HBF1` UDP packets, port 21400 - see
    // mc_v3/firmware_g165_pause/source/g165.cpp's hbnfFeedPoll). The Matrix
    // firmware already renders its own 28 kernels reactively from either its own
    // onboard mic or this external 16-band+volume+peak feed, with a 1.5s fallback
    // to its mic if the feed goes stale - this already-tuned, already-replay-tested
    // rendering path is the real target, not the phone's own on-screen scenes
    // (CohesiveRenderer/CohesiveScenes), which are a debug preview only. Defaults
    // to 16 zeros so every existing direct-construction call site keeps compiling.
    public let bands16: [Double]
    public init(rms: Double, bands: [Double], centroidHz: Double, flatness: Double, chroma: [Double], spectralFlux: Double, bassChroma: [Double] = Array(repeating: 0, count: 12), leadChroma: [Double] = Array(repeating: 0, count: 12), clipping: Bool = false, harmonicity: Double = 1.0, bands16: [Double] = Array(repeating: 0, count: 16)) {
        self.rms = rms; self.bands = bands; self.centroidHz = centroidHz; self.flatness = flatness; self.chroma = chroma; self.spectralFlux = spectralFlux; self.bassChroma = bassChroma; self.leadChroma = leadChroma; self.clipping = clipping; self.harmonicity = harmonicity; self.bands16 = bands16
    }
}
public enum CoreError: Error { case invalidSamples, invalidClock, invalidFrame, invalidSequence, invalidMapping }
private func clamp(_ x: Double, _ a: Double = 0, _ b: Double = 1) -> Double { min(b, max(a, x.isFinite ? x : 0)) }
private func lerp(_ a: Double, _ b: Double, _ t: Double) -> Double { a + (b-a)*t }
// In-place insertion-sort median of the first `count` elements of `buf`
// (buf may be larger; only that prefix is read/sorted/used). Insertion sort
// is the right choice here, not a complexity tradeoff: these windows are
// always small (single digits to ~11), and this is called once per
// frequency bin per analyze() call, so avoiding Array.sort's generic/closure
// overhead and any new allocation matters far more than asymptotic order.
private func insertionMedian(_ buf: inout [Double], _ count: Int) -> Double {
    for i in 1..<count {
        let v=buf[i]; var j=i
        while j>0 && buf[j-1]>v { buf[j]=buf[j-1]; j-=1 }
        buf[j]=v
    }
    return buf[count/2]
}

/// Single serial worker owns analyzer state. 2048-sample Blackman FFT;
/// normalized spectral shape and relative features are not instrument/source separation.
public final class AudioAnalyzer {
    public static let size = 2048
    public let size: Int
    private let window: [Double]
    private var previous: [Double]
    private var primed = false
    // Causal harmonic/percussive separation (Fitzgerald 2010, median-
    // filtering HPSS) - a classic DSP technique, not a trained model, and
    // proven real-time-capable (e.g. the published causal "Real-Time-HPSS"
    // implementation). Used here only to clean up PITCH estimates, not to
    // reconstruct separated audio: a real note is stable across recent time
    // frames (harmonic), while a drum hit is a broadband spike at one instant
    // across nearby frequencies (percussive) but not stable over time. Without
    // this, a loud drum hit's broadband energy pollutes the pitch-class
    // histogram with content that has no real musical pitch - a genuine
    // accuracy gap distinct from (and complementary to) the coarse bass/lead
    // frequency-register split, which still leaves it in.
    private var magHistory: [[Double]] = []
    private let historyDepth = 6
    // `size` lets a caller run a second, longer-window instance (finer
    // frequency resolution, slower cadence) alongside the default fast one -
    // see `StreamMusicProcessor`'s long-window pitch refinement. Must be a
    // power of two; the FFT below is a plain radix-2 Cooley-Tukey and does
    // not depend on which power-of-two size it's given.
    public init(size: Int = AudioAnalyzer.size) {
        self.size = size
        window = (0..<size).map { i in
            let a = 2*Double.pi*Double(i)/Double(size)
            return 0.42 - 0.5*cos(a) + 0.08*cos(2*a)
        }
        previous = Array(repeating: 0.0, count: size/2)
    }
    public func reset() { previous = Array(repeating: 0, count: size/2); primed = false; magHistory = [] }
    public func analyze(_ pcm: [Float], sampleRate: Double) throws -> AudioFeatures {
        let n=size
        guard pcm.count==n, sampleRate.isFinite, (8000...192000).contains(sampleRate) else { throw CoreError.invalidSamples }
        var real=Array(repeating:0.0,count:n), imag=real, squared=0.0, clipped=0
        for i in 0..<n { let raw=Double(pcm[i]); if abs(raw)>=0.999 { clipped+=1 }; let x=clamp(raw,-1,1); squared += x*x; real[i]=x*window[i] }
        var j=0
        for i in 1..<n { var bit=n>>1; while j&bit != 0 { j ^= bit; bit >>= 1 }; j ^= bit; if i<j { real.swapAt(i,j); imag.swapAt(i,j) } }
        var len=2
        while len<=n {
            let theta = -2*Double.pi/Double(len), wr=cos(theta), wi=sin(theta)
            for start in stride(from:0,to:n,by:len) {
                var u=1.0,v=0.0
                for k in 0..<(len/2) {
                    let a=start+k,b=a+len/2,x=real[b]*u-imag[b]*v,y=real[b]*v+imag[b]*u
                    real[b]=real[a]-x;imag[b]=imag[a]-y;real[a]+=x;imag[a]+=y
                    let next=u*wr-v*wi;v=u*wi+v*wr;u=next
                }
            }; len <<= 1
        }
        let spacing=sampleRate/Double(n), scale=2.0/Double(n)
        var magnitude=Array(repeating:0.0,count:n/2)
        for i in 1..<(n/2) { magnitude[i]=hypot(real[i],imag[i])*scale }
        // Harmonic-enhanced (median across recent time frames, since a real
        // note is stable over time) vs percussive-enhanced (median across a
        // frequency neighborhood of THIS instant, since a drum hit is
        // broadband but not time-stable) magnitude, combined into a soft
        // per-bin harmonic/percussive mask (Wiener-style ratio of squared
        // enhanced magnitudes). Only engages once enough time history has
        // accumulated (primes over ~historyDepth calls); before that every
        // bin is treated as fully harmonic (mask 1.0), the same safe
        // graceful-fallback pattern used elsewhere in this file.
        magHistory.append(magnitude)
        if magHistory.count>historyDepth { magHistory.removeFirst(magHistory.count-historyDepth) }
        var harmonicMask=Array(repeating:1.0,count:n/2)
        if magHistory.count>=3 {
            // Reused scratch buffers (no per-bin array allocation) for the two
            // small in-place insertion-sort medians below; `count` elements of
            // each buffer are the ones considered, so capacity only needs to
            // cover the largest window either axis ever uses.
            let halfWin=5, winLen=2*halfWin+1
            var timeScratch=Array(repeating:0.0,count:max(historyDepth,winLen))
            let hc=magHistory.count
            for i in 0..<(n/2) {
                for k in 0..<hc { timeScratch[k]=magHistory[k][i] }
                let hEnhanced=insertionMedian(&timeScratch,hc)
                let lo=max(0,i-halfWin),hi=min(n/2-1,i+halfWin),fc=hi-lo+1
                for k in 0..<fc { timeScratch[k]=magnitude[lo+k] }
                let pEnhanced=insertionMedian(&timeScratch,fc)
                let hp=hEnhanced*hEnhanced,pp=pEnhanced*pEnhanced
                harmonicMask[i] = hp+pp>1e-18 ? hp/(hp+pp) : 1.0
            }
        }
        var chroma=Array(repeating:0.0,count:12)
        // Bass-register (~80-320Hz, roughly a bassline/kick-fundamental range) and
        // lead-register (~320-2500Hz, roughly vocal/lead-instrument range) pitch-class
        // histograms, pooled from the same already-filtered bins as `chroma`. This is
        // a coarse register split, not real source separation: a loud note that
        // overlaps the boundary still leaks into the neighboring register's estimate.
        // Each bin's contribution is also weighted by `harmonicMask` above, so a
        // drum hit's broadband energy - which has no real pitch - no longer
        // pollutes the pitch-class histogram just because it happens to fall in
        // this register's frequency range.
        var bassChroma=Array(repeating:0.0,count:12), leadChroma=Array(repeating:0.0,count:12)
        var weighted=0.0, mass=0.0, logPower=0.0, power=0.0, count=0, harmonicPower=0.0
        for i in 1..<(n/2) {
            let f=Double(i)*spacing, a=magnitude[i]
            if f>=45 && f<min(9000,sampleRate/2) { weighted+=f*a;mass+=a;let p=a*a+1e-12;logPower+=log(p);power+=p;count+=1;harmonicPower+=p*harmonicMask[i] }
            if f>=80 && f<2500 {
                let pitch=Int((69+12*log2(f/440)).rounded()),idx=(pitch%12+12)%12
                let weightedPower=a*a*harmonicMask[i]
                chroma[idx]+=weightedPower
                if f<320 { bassChroma[idx]+=weightedPower } else { leadChroma[idx]+=weightedPower }
            }
        }
        let ranges=[(45.0,180.0),(180.0,650.0),(650.0,2500.0),(2500.0,9000.0)]
        let bands=ranges.map { lo,hi -> Double in
            let a=max(1,Int(ceil(lo/spacing))),b=min(n/2,Int(ceil(hi/spacing)))
            guard b>a else{return 0};return sqrt(magnitude[a..<b].reduce(0){$0+$1*$1}/Double(b-a))
        }
        // Same RMS-of-range formula as `bands` above, just 16 log-spaced ranges
        // across the same 45Hz-9000Hz span instead of 4, to fill the Matrix
        // firmware's 16-bin external feed with the real measured spectrum rather
        // than a fake interpolation of the coarser 4-band split.
        let loHz16=45.0, hiHz16=9000.0, ratio16=hiHz16/loHz16
        let bands16=(0..<16).map { i -> Double in
            let lo=loHz16*pow(ratio16,Double(i)/16.0), hi=loHz16*pow(ratio16,Double(i+1)/16.0)
            let a=max(1,Int(ceil(lo/spacing))),b=min(n/2,Int(ceil(hi/spacing)))
            guard b>a else{return 0};return sqrt(magnitude[a..<b].reduce(0){$0+$1*$1}/Double(b-a))
        }
        let rms=sqrt(squared/Double(n)), totalChroma=chroma.reduce(0,+)
        if totalChroma>1e-10 { chroma=chroma.map{$0/totalChroma} } else {chroma=Array(repeating:0,count:12)}
        let bassTotal=bassChroma.reduce(0,+)
        bassChroma = bassTotal>1e-10 ? bassChroma.map{$0/bassTotal} : Array(repeating:0,count:12)
        let leadTotal=leadChroma.reduce(0,+)
        leadChroma = leadTotal>1e-10 ? leadChroma.map{$0/leadTotal} : Array(repeating:0,count:12)
        // Relative flux is level-normalized; noise gate is applied by the reader.
        let norm=mass>1e-8 ? magnitude.map{$0/mass} : Array(repeating:0.0,count:n/2)
        let flux=primed ? zip(norm,previous).reduce(0){$0+max(0,$1.0-$1.1)} : 0
        previous=norm;primed=true
        let harmonicity=power>1e-8 ? clamp(harmonicPower/power) : 1.0
        return AudioFeatures(rms:rms,bands:bands,centroidHz:mass>1e-8 ? weighted/mass:0,flatness:count>0 && power>1e-8 ? clamp(exp(logPower/Double(count))/(power/Double(count))):0,chroma:chroma,spectralFlux:clamp(flux),bassChroma:bassChroma,leadChroma:leadChroma,clipping:Double(clipped)/Double(n)>0.001,harmonicity:harmonicity,bands16:bands16)
    }
}
public struct MusicFrame: Sendable {
    public let levels: [Double]
    public let energy, trend, pulse, bpm, phase, tempoConfidence: Double
    public let beat, active: Bool
    public let centroidHz, flatness, spectralFlux: Double
    public let chroma: [Double]
    // Additional "layer" and "movement" signals beyond raw loudness/onset: the
    // bass line's and lead/vocal line's own pitch-class estimates, a continuously
    // tracked density/polyphony proxy (how full the arrangement sounds right now),
    // and a slow brightness trend (whether the mix is darkening or opening up).
    // Default to inert/zero so every existing direct-construction call site
    // (tests included) keeps compiling unchanged.
    public let bassChroma: [Double]
    public let leadChroma: [Double]
    public let density: Double
    public let brightnessTrend: Double
    // Debounced: true only once clipping has been seen on a short recent
    // majority of frames, so one stray full-scale sample doesn't flicker it.
    public let clipping: Bool
    // Smoothed harmonicity (see AudioFeatures.harmonicity): how tonal/pitched
    // vs. percussive/noisy the music sounds right now. Defaults to 1.0 so
    // existing direct-construction call sites keep compiling/behaving
    // unchanged.
    public let harmonicity: Double
    public init(levels: [Double], energy: Double, trend: Double, pulse: Double, bpm: Double, phase: Double, tempoConfidence: Double, beat: Bool, active: Bool, centroidHz: Double, flatness: Double, spectralFlux: Double, chroma: [Double], bassChroma: [Double] = Array(repeating: 0, count: 12), leadChroma: [Double] = Array(repeating: 0, count: 12), density: Double = 0, brightnessTrend: Double = 0, clipping: Bool = false, harmonicity: Double = 1.0) {
        self.levels=levels; self.energy=energy; self.trend=trend; self.pulse=pulse; self.bpm=bpm; self.phase=phase; self.tempoConfidence=tempoConfidence; self.beat=beat; self.active=active; self.centroidHz=centroidHz; self.flatness=flatness; self.spectralFlux=spectralFlux; self.chroma=chroma; self.bassChroma=bassChroma; self.leadChroma=leadChroma; self.density=density; self.brightnessTrend=brightnessTrend; self.clipping=clipping; self.harmonicity=harmonicity
    }
}
public final class MusicReader {
    private var levels=[0.0,0,0,0],peaks=[0.008,0.008,0.008,0.008],prior=[0.0,0,0,0]
    private var fluxAvg=0.012,lastBeat = -100.0,intervals=[Double](),bpm=0.0,pulse=0.0,energy=0.0,slow=0.0,quiet=0.0,confidence=0.0
    private var brightFast=0.0,brightSlow=0.0,densitySmooth=0.0,clipSmooth=0.0,harmonicitySmooth=1.0
    private var lastTime: Double?
    public init() {}
    public func reset(){levels=[0,0,0,0];peaks=[0.008,0.008,0.008,0.008];prior=[0,0,0,0];fluxAvg=0.012;lastBeat = -100;intervals=[];bpm=0;pulse=0;energy=0;slow=0;quiet=0;confidence=0;brightFast=0;brightSlow=0;densitySmooth=0;clipSmooth=0;harmonicitySmooth=1;lastTime=nil}
    public func step(_ f: AudioFeatures, time t: Double) throws -> MusicFrame {
        guard t.isFinite, f.bands.count==4, f.chroma.count==12, lastTime.map({t >= $0}) ?? true else {throw CoreError.invalidClock}
        // A gap over 1s (Bluetooth stutter, a dropped buffer upstream, a
        // scene switch) used to hard-reset every smoothed feature (levels,
        // peaks, bpm, energy, confidence) to its zeroed baseline here. That
        // is the actual mechanism behind "warped/stretched/squeezed instead
        // of driven": the picture was smoothly following the music, then
        // snapped to zero, then ramped back up from scratch, over and over,
        // every time real-world audio hiccuped - which on Bluetooth A2DP
        // contention is often. There is no real reason to throw away musical
        // state just because the clock skipped forward; the very next line
        // already clamps dt to at most 0.2s, so a long gap simply advances
        // every smoothing filter as if only 0.2s had passed and the state
        // held steady through the gap, then resumes catching up to the new
        // samples exactly like a normal frame-to-frame update. No separate
        // "resume" branch is needed. `reset()` is still used, deliberately,
        // for discontinuities that make the smoothed state actively wrong
        // (stream restart, rate change, explicit caller reset) - just not
        // for an ordinary timing gap.
        let dt=lastTime.map{clamp(t-$0,0,0.2)} ?? 1/30;lastTime=t
        let active=clamp(f.rms)>=0.003;quiet=active ? 0:quiet+dt
        var norm=[Double]();for i in 0..<4 {let v=clamp(f.bands[i]);peaks[i]=max(v,0.005,peaks[i]*exp(-dt/3.5));norm.append(active ? clamp(v/peaks[i]):0)}
        let weights=[0.48,0.25,0.17,0.10],flux=(0..<4).reduce(0.0){$0+max(0,norm[$1]-prior[$1])*weights[$1]}
        let beat=active && norm[0]>0.34 && flux>max(0.12,fluxAvg*2.8) && t-lastBeat>=0.26
        if beat {let d=t-lastBeat;if (0.32...1.25).contains(d){intervals.append(d);if intervals.count>8{intervals.removeFirst()}}else if d>1.25{intervals=[];bpm=0;confidence=0};lastBeat=t;pulse=1
            if intervals.count>=3 {let a=intervals.sorted(),median=a[a.count/2];confidence=Double(a.filter{abs($0-median)<median*0.18}.count)/Double(a.count);bpm=confidence>=0.75 ? 60/median:0}
        }else{pulse*=exp(-dt/0.15)}
        fluxAvg=lerp(fluxAvg,flux,1-exp(-dt/0.6));prior=norm
        for i in 0..<4{levels[i]=lerp(levels[i],norm[i],1-exp(-dt/(norm[i]>levels[i] ? 0.065:0.23)))}
        let target=active ? clamp(0.32*levels[0]+0.28*levels[1]+0.24*levels[2]+0.16*levels[3]):0
        energy=lerp(energy,target,1-exp(-dt/0.28));slow=lerp(slow,energy,1-exp(-dt/5))
        // Brightness trend: fast vs. slow EMA of normalized spectral centroid; positive
        // means the mix is opening up/brightening right now relative to its own recent
        // average, negative means it's darkening.
        let centroidNorm = active ? clamp(f.centroidHz/5500) : 0
        brightFast=lerp(brightFast,centroidNorm,1-exp(-dt/0.6));brightSlow=lerp(brightSlow,brightFast,1-exp(-dt/6))
        let brightnessTrend = brightFast-brightSlow
        // Density/polyphony proxy: how spread out the pitch-class energy is (many
        // notes ringing at once vs. one dominant pitch) blended with how many of the
        // 4 frequency bands are concurrently active. Not note-counting, a coarse
        // "how full does this sound" estimate.
        let chromaMax = f.chroma.max() ?? 0
        let spread = clamp(1-chromaMax*2)
        let bandActivity = active ? Double(norm.filter{$0>0.28}.count)/4.0 : 0
        let densityTarget = clamp(0.55*spread+0.45*bandActivity)
        densitySmooth=lerp(densitySmooth,densityTarget,1-exp(-dt/1.1))
        // Debounce: require clipping on a recent majority (not just one
        // momentary full-scale sample) before reporting it, and let it clear
        // just as quickly once clean - a short, responsive indicator, not a
        // sticky alarm.
        clipSmooth=lerp(clipSmooth,f.clipping ? 1:0,1-exp(-dt/0.5))
        harmonicitySmooth=lerp(harmonicitySmooth,active ? f.harmonicity:1,1-exp(-dt/0.25))
        if t-lastBeat>2.5 || quiet>0.7 {bpm=0;confidence=0;intervals=[]}
        return MusicFrame(levels:levels,energy:energy,trend:energy-slow,pulse:pulse,bpm:bpm,phase:bpm>0 ? ((t-lastBeat)*bpm/60).truncatingRemainder(dividingBy:1):0,tempoConfidence:confidence,beat:beat,active:active,centroidHz:active ? f.centroidHz:0,flatness:active ? f.flatness:0,spectralFlux:active ? f.spectralFlux:0,chroma:active ? f.chroma:Array(repeating:0,count:12),bassChroma:active ? f.bassChroma:Array(repeating:0,count:12),leadChroma:active ? f.leadChroma:Array(repeating:0,count:12),density:densitySmooth,brightnessTrend:brightnessTrend,clipping:clipSmooth>0.5,harmonicity:harmonicitySmooth)
    }
}
public enum Pattern: String, CaseIterable, Sendable {case flow, prism, orbit}
public struct Controls: Sendable {
    public var energy,variation,motion: Double
    public var pattern: Pattern
    public init(energy:Double=0.65,variation:Double=0.55,motion:Double=0.65,pattern:Pattern = .flow){self.energy=energy;self.variation=variation;self.motion=motion;self.pattern=pattern}
}
public final class FrameRenderer {
    public static let width=32,height=16,byteCount=1536
    private var clock=0.0,lastTime:Double?,toneX=0.0,toneY=0.0
    public init(){}
    private func hsv(_ hue:Double,_ s:Double,_ v:Double)->(UInt8,UInt8,UInt8){
        let h=(hue.truncatingRemainder(dividingBy:1)+1).truncatingRemainder(dividingBy:1)*6,i=Int(floor(h)),f=h-Double(i),p=v*(1-s),q=v*(1-s*f),t=v*(1-s*(1-f))
        let colors=[(v,t,p),(q,v,p),(p,v,t),(p,q,v),(t,p,v),(v,p,q)],rgb=colors[i%6]
        return (UInt8((clamp(rgb.0)*255).rounded()),UInt8((clamp(rgb.1)*255).rounded()),UInt8((clamp(rgb.2)*255).rounded()))
    }
    public func frame(_ f:MusicFrame,time t:Double,controls c:Controls=Controls())throws->[UInt8]{
        guard t.isFinite,f.levels.count==4,lastTime.map({t >= $0}) ?? true else{throw CoreError.invalidClock}
        let first=lastTime==nil,dt=lastTime.map{clamp(t-$0,0,0.1)} ?? 0;lastTime=t;let energy=clamp(c.energy),variation=clamp(c.variation),motion=clamp(c.motion);clock+=dt*motion*2.2
        let z=clock,l=f.levels.map{clamp($0)},beat=clamp(f.pulse),strength=clamp(f.energy),intensity=(0.06+0.94*energy)*(0.025+0.56*strength+0.15*beat)
        // Spectral features influence independent color and texture layers. Chroma is
        // a coarse pitch-class estimate, not key detection or vocal separation.
        let chroma=f.chroma.count==12 ? f.chroma.map{clamp($0)} : Array(repeating:0.0,count:12)
        let tx=(0..<12).reduce(0.0){$0+chroma[$1]*cos(2*Double.pi*Double($1)/12)},ty=(0..<12).reduce(0.0){$0+chroma[$1]*sin(2*Double.pi*Double($1)/12)}
        let toneBlend=first ? 1:1-exp(-dt/0.6);toneX=lerp(toneX,tx,toneBlend);toneY=lerp(toneY,ty,toneBlend)
        let brightness=clamp(f.centroidHz/5000),noise=clamp(f.flatness),novelty=clamp(f.spectralFlux),change=clamp(f.trend+0.5)
        var out=Array(repeating:UInt8(0),count:Self.byteCount)
        for y in 0..<Self.height {for x in 0..<Self.width {
            let u=(Double(x)+0.5-16)/16,v=(Double(y)+0.5-8)/8,r=hypot(u,v),a=atan2(v,u)
            let flow=0.5+0.5*sin(u*(5+variation*5)+z+sin(v*3-z*0.6)*(1.6+variation*2))
            let wave=exp(-pow((v-0.52*sin(u*3+z))*(3.2+variation*2),2))
            let prism=pow(0.5+0.5*cos((u+v*0.6)*(5+variation*5)-z),3)
            let orbit=pow(0.5+0.5*cos(r*(10+variation*8)-z*2+a*(1+variation*2)),3)
            let pulse=exp(-pow((r-(0.12+0.95*(1-beat)))*5,2))*beat
            let dust=pow(0.5+0.5*sin(u*(25+brightness*20)+v*19+sin(v*13+z)*4),12)*l[3]*(0.6+0.4*noise)
            let body:Double;switch c.pattern{case .prism:body=0.65*prism+0.35*flow;case .orbit:body=0.72*orbit+0.28*wave;case .flow:body=0.5*flow+0.5*wave}
            let pattern=lerp(body,0.55*body+0.25*orbit+0.2*prism,variation)
            let hue=0.57+0.19*u+0.08*v+0.19*l[2]+0.10*l[1]+variation*0.15*sin(a+z*0.2)+0.065*toneX+0.035*toneY
            let rgb=hsv(hue,0.87,clamp(intensity*(0.12+0.65*pattern+(0.22+0.08*change)*pulse+(0.18+0.14*novelty)*dust),0,0.56)),i=(y*32+x)*3
            out[i]=rgb.0;out[i+1]=rgb.1;out[i+2]=rgb.2
        }};return out
    }
}

// 2026-12-12: pure, portable encoder for the Matrix firmware's external audio
// feed packet (`HBF1`, read by `hbnfFeedPoll` in
// mc_v3/firmware_g165_pause/source/g165.cpp at UDP port 21400). This is the
// REAL integration target for this project - the Matrix already renders its
// own 28 kernels from this exact 25-byte packet (or its own onboard mic if the
// feed goes stale for >1.5s), already tuned and replay-tested via the g75
// harness. The phone's job is only to compute better features (16-band
// spectrum + volume + peak, from the same AudioAnalyzer already built and
// fixed in PR #845/#858) and forward them in this format; it does not need to
// render anything itself for this to work. Deliberately kept free of any
// networking/Foundation-socket code so it stays testable on Linux - the
// actual UDP send is an iOS-app-layer concern (Network framework), not this
// portable core.
public enum HBF1Feed {
    public static let port: UInt16 = 21400
    // Exact bytes to UDP-send: b[0..4)="HBF1", b[4..20)=16 magnitude bytes
    // (0-255, log-ish perceptual scaling already applied by the caller),
    // b[20..24)=little-endian Float32 volume, b[24]=1 if a peak/attack is
    // happening right now else 0. Matches the firmware's own parse exactly:
    // `memcpy(hbnfSynthFft,b+4,16); float v; memcpy(&v,b+20,4); vol=v; peak=b[24]!=0`.
    public static func encode(bands16: [Double], volume: Double, peak: Bool) -> [UInt8] {
        var out = Array("HBF1".utf8)
        precondition(out.count == 4)
        for i in 0..<16 {
            let v = i < bands16.count ? bands16[i] : 0
            out.append(UInt8(clamp(v) * 255.0 + 0.5))
        }
        var volF = Float(clamp(volume))
        withUnsafeBytes(of: &volF) { out.append(contentsOf: $0) }
        out.append(peak ? 1 : 0)
        return out
    }
}
