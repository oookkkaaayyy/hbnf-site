import XCTest
@testable import PhoneLiveCore
final class SceneTests: XCTestCase {
    func music(_ levels:[Double]=[0.65,0.45,0.55,0.3],active:Bool=true)->MusicFrame{MusicFrame(levels:levels,energy:active ? 0.7:0,trend:0.1,pulse:0.4,bpm:120,phase:0.3,tempoConfidence:0.9,beat:false,active:active,centroidHz:1200,flatness:0.3,spectralFlux:0.1,chroma:[1,0,0,0,0,0,0,0,0,0,0,0])}
    // Changed from the original 20 after an owner-directed curation pass
    // (2026-12-09): 7 scenes were cut for being static/near-static (fails
    // against the owner's "substantive movement caused by the music"
    // principle - confirmed by direct frame-by-frame image inspection, not
    // just these bounds checks, which a scene can pass while visibly
    // barely moving) or redundant with another kept scene, and 2 genuinely
    // new scenes (bars, sparks) were added. This is the new intentional
    // floor, not a regression guard for the old count.
    func testRepertoireAndBounds()throws{var images=Set<[UInt8]>();for scene in SceneChoice.allCases{let f=try CohesiveRenderer().frame(music(),time:0,scene:scene);XCTAssertEqual(f.count,1536);XCTAssertLessThanOrEqual(f.max()!,143);XCTAssertGreaterThan(f.max()!,10);images.insert(f)};XCTAssertEqual(images.count,SceneChoice.allCases.count);XCTAssertGreaterThanOrEqual(SceneChoice.allCases.count,16)}
    func testSceneSpecificMusicalDeformation()throws{for scene in SceneChoice.allCases where scene.legacy==nil{let a=try CohesiveRenderer().frame(music(),attack:.zero,time:0,scene:scene),b=try CohesiveRenderer().frame(music(),attack:AttackFrame(low:1,mid:1,high:1),time:0,scene:scene);XCTAssertNotEqual(a,b,scene.rawValue);let c=try CohesiveRenderer().frame(music([0.2,0.2,0.9,0.5]),time:0,scene:scene);XCTAssertNotEqual(a,c,scene.rawValue)}}
    func testControlsAndSilence()throws{for scene in SceneChoice.allCases where scene.legacy==nil{let a=try CohesiveRenderer().frame(music(),time:0,controls:Controls(energy:1),scene:scene),b=try CohesiveRenderer().frame(music(),time:0,controls:Controls(energy:0),scene:scene);XCTAssertGreaterThan(a.map(Int.init).reduce(0,+),b.map(Int.init).reduce(0,+)*3);let c=try CohesiveRenderer().frame(music(),time:0,controls:Controls(variation:0),scene:scene),d=try CohesiveRenderer().frame(music(),time:0,controls:Controls(variation:1),scene:scene);XCTAssertNotEqual(c,d,scene.rawValue);let r=CohesiveRenderer(),fixed=Controls(motion:0);XCTAssertEqual(try r.frame(music(),time:0,controls:fixed,scene:scene),try r.frame(music(),time:0.1,controls:fixed,scene:scene));XCTAssertLessThanOrEqual(try CohesiveRenderer().frame(music(active:false),time:0,scene:scene).max()!,12)}}
    func testLegacyParity()throws{for scene in SceneChoice.allCases {guard let p=scene.legacy else{continue};XCTAssertEqual(try CohesiveRenderer().frame(music(),time:0,scene:scene),try FrameRenderer().frame(music(),time:0,controls:Controls(pattern:p)))}}
    func testFastAttackBandsAndGap()throws{for (hz,band) in [(70.0,0),(700.0,1),(7000.0,2)]{let a=FastAttackReader(),n=480;_ = try a.push(Array(repeating:0,count:n),rate:48000,end:0.01);let f=try a.push((0..<n).map{Float(0.12*sin(2*Double.pi*hz*Double($0)/48000))},rate:48000,end:0.02);let levels=[f.low,f.mid,f.high];XCTAssertGreaterThan(levels[band],0.4);XCTAssertEqual(levels.firstIndex(of:levels.max()!),band);let gap=try a.push(Array(repeating:0,count:n),rate:48000,end:1);XCTAssertEqual(gap.low+gap.mid+gap.high,0)}}
    func testFastAttackSteadyAndInvalid()throws{let a=FastAttackReader(),n=480;var last=AttackFrame.zero;for i in 1...60{last=try a.push((0..<n).map{Float(0.1*sin(2*Double.pi*400*Double($0+(i-1)*n)/48000))},rate:48000,end:Double(i)/100)};XCTAssertLessThan(last.low+last.mid+last.high,0.03);XCTAssertThrowsError(try a.push([.nan],rate:48000,end:0.61));XCTAssertThrowsError(try a.push([0],rate:48000,end:.infinity))}
    func testLinuxPreviewPerformance()throws{let r=CohesiveRenderer(),start=Date(),n=SceneChoice.allCases.count;for i in 0..<450{_ = try r.frame(music(),attack:AttackFrame(low:0.5,mid:0.3,high:0.2),time:Double(i)/60,scene:SceneChoice.allCases[i%n])};let elapsed=Date().timeIntervalSince(start);print("450 scene frames Linux release seconds: \(elapsed)");XCTAssertLessThan(elapsed,10)}
    func testStreamingFastBeforeSlowRefresh()throws{let p=StreamMusicProcessor(),n=2048;let first=try p.ingest(window:Array(repeating:0,count:n),rate:48000,endSample:2048)!;XCTAssertTrue(first.slowUpdated);let w=(0..<n).map{i in i<1568 ? Float(0):Float(0.15*sin(2*Double.pi*70*Double(i)/48000))};let f=try p.ingest(window:w,rate:48000,endSample:2528)!;XCTAssertFalse(f.slowUpdated);XCTAssertGreaterThan(f.attack.low,0.2);XCTAssertNil(try p.ingest(window:w,rate:48000,endSample:2528));let gap=try p.ingest(window:w,rate:48000,endSample:9000)!;XCTAssertTrue(gap.discontinuity);XCTAssertTrue(gap.slowUpdated);XCTAssertEqual(gap.attack.low+gap.attack.mid+gap.attack.high,0)}
    func testStreamingInvalidAndExplicitDiscontinuity()throws{let p=StreamMusicProcessor(),w=Array(repeating:Float(0),count:2048);_ = try p.ingest(window:w,rate:48000,endSample:2048);XCTAssertThrowsError(try p.ingest(window:w,rate:48000,endSample:2047));_ = try p.ingest(window:w,rate:48000,endSample:2048);let f=try p.ingest(window:w,rate:48000,endSample:2528,discontinuity:true)!;XCTAssertTrue(f.discontinuity);XCTAssertTrue(f.slowUpdated);XCTAssertThrowsError(try p.ingest(window:[0],rate:48000,endSample:3000))}
    // The `.swarm` scene shipped two bugs in a row that this file's existing
    // tests never caught, because they only ever check single frames or
    // short time offsets: a gated on/off repulsion collapsed the flock to a
    // point over the length of a real clip, and later a drift force missing
    // dt-scaling walked the flock into a wall and froze it there - both only
    // visible by rendering hundreds of frames under a sustained (held-pitch)
    // input and looking at the end of the clip, not the start. This test
    // generalizes that check to every scene: a long run under one sustained
    // musical input should not go visually dead (frozen/converged) or flood
    // solid by the end, relative to how it looked early on. `.warp` is
    // exempted from the freeze check: motion-gated freeze on zero motion is
    // its documented, intentional behavior, not a bug.
    func testNoSceneFreezesOrFloodsOverSustainedClip()throws{
        // A sustained note is never literally bit-identical frame to frame -
        // the beat clock and its pulse keep ticking even while pitch holds
        // level, which is exactly the real condition that caused the swarm
        // bug (steady lead pitch, running dt). A fully frozen input would
        // unfairly flag a scene that correctly settles to a steady state
        // given truly zero new information, so phase/pulse/trend keep
        // oscillating here the way a held note over a running clock does.
        func sustained(_ t:Double)->MusicFrame{let ph=(t/0.5).truncatingRemainder(dividingBy:1),pulse=0.5+0.4*sin(2*Double.pi*ph);return MusicFrame(levels:[0.65,0.45,0.55,0.3],energy:0.7,trend:0.1,pulse:pulse,bpm:120,phase:ph,tempoConfidence:0.9,beat:false,active:true,centroidHz:1200,flatness:0.3,spectralFlux:0.1,chroma:[1,0,0,0,0,0,0,0,0,0,0,0])}
        for scene in SceneChoice.allCases where scene.legacy==nil{
            let r=CohesiveRenderer();var frames=[[UInt8]]()
            for i in 0..<400{frames.append(try r.frame(sustained(Double(i)/60),time:Double(i)/60,scene:scene))}
            func motion(_ a:[UInt8],_ b:[UInt8])->Int{zip(a,b).reduce(0){$0+abs(Int($1.0)-Int($1.1))}}
            let early=stride(from:40,to:140,by:10).map{motion(frames[$0],frames[$0+10])}
            let late=stride(from:290,to:390,by:10).map{motion(frames[$0],frames[$0+10])}
            let avgEarly=Double(early.reduce(0,+))/Double(early.count)
            let avgLate=Double(late.reduce(0,+))/Double(late.count)
            if scene != .warp {
                XCTAssertGreaterThan(avgLate,avgEarly*0.15,"\(scene.rawValue) motion collapsed late in a sustained clip (froze/converged): early=\(avgEarly) late=\(avgLate)")
            }
            let lastBrightness=frames.last!.map(Int.init).reduce(0,+)
            XCTAssertLessThan(lastBrightness,frames.last!.count*200,"\(scene.rawValue) flooded near-solid by the end of a sustained clip")
        }
    }
    func testFastAttackVisibleBeforeSlowActivity()throws{let silent=music(active:false);let a=try CohesiveRenderer().frame(silent,time:0,scene:.ribbon),b=try CohesiveRenderer().frame(silent,attack:AttackFrame(low:1,mid:0,high:0),time:0,scene:.ribbon);XCTAssertGreaterThan(b.map(Int.init).reduce(0,+),a.map(Int.init).reduce(0,+)*3)}
    // A real onset's rising edge usually spans several ~10ms chunks. Before the
    // arm/disarm fix, each of those chunks re-crossed the threshold and re-maxed
    // the pulse, smearing one hit into a short plateau that read as untight or
    // even pre-emptive timing. This locks in a single clean spike per onset.
    func testFastAttackFiresOnceAcrossMultiChunkRisingEdge()throws{
        let a=FastAttackReader(),n=480,rate=48000.0
        var t=0.0
        for i in 0..<6{t=Double(i+1)*Double(n)/rate;_=try a.push((0..<n).map{Float(0.01*sin(2*Double.pi*400*Double($0)/rate))},rate:rate,end:t)}
        var pulses=[Double]()
        for amp in [0.05,0.09,0.12]{t+=Double(n)/rate;let f=try a.push((0..<n).map{Float(amp*sin(2*Double.pi*400*Double($0)/rate))},rate:rate,end:t);pulses.append(f.mid)}
        XCTAssertGreaterThan(pulses[0],0.2)
        XCTAssertLessThanOrEqual(pulses[1],pulses[0]+1e-9)
        XCTAssertLessThanOrEqual(pulses[2],pulses[1]+1e-9)
    }
    // A sustained, energetic, spectrally-novel passage must grow a scene into a
    // genuinely different look (owner complaint: "same design, just faster"),
    // but every step along the way must be gradual, never a cut, even across a
    // stage transition. motion:0 isolates structural growth from the scene's own
    // ordinary animation clock.
    func testStructuralEvolutionGrowsContinuously()throws{
        let r=CohesiveRenderer()
        let energetic=MusicFrame(levels:[0.7,0.6,0.6,0.5],energy:0.75,trend:0.3,pulse:0,bpm:120,phase:0,tempoConfidence:0.9,beat:false,active:true,centroidHz:1200,flatness:0.3,spectralFlux:0.6,chroma:[1,0,0,0,0,0,0,0,0,0,0,0])
        let first=try r.frame(energetic,time:0,controls:Controls(motion:0),scene:.cells)
        var previous=first,maxStep=0,t=0.0
        for _ in 0..<220{t+=0.1;let f=try r.frame(energetic,time:t,controls:Controls(motion:0),scene:.cells);let step=zip(f,previous).map{abs(Int($0)-Int($1))}.max() ?? 0;maxStep=max(maxStep,step);previous=f}
        XCTAssertLessThan(maxStep,60)
        XCTAssertNotEqual(previous,first)
    }

    // Same no-pop, genuine-growth contract as structural evolution above, but
    // isolating the two NEW movement axes: energy/trend/spectralFlux are kept
    // flat (so the original energy-stage contributes ~nothing) while density
    // and brightnessTrend alone must still visibly, gradually reshape the scene.
    func testDensityAndBrightnessStagesGrowContinuously()throws{
        let r=CohesiveRenderer()
        let dense=MusicFrame(levels:[0.6,0.6,0.6,0.6],energy:0.5,trend:0,pulse:0,bpm:120,phase:0,tempoConfidence:0.9,beat:false,active:true,centroidHz:3200,flatness:0.3,spectralFlux:0,chroma:Array(repeating:1.0/12,count:12),bassChroma:Array(repeating:0,count:12),leadChroma:Array(repeating:0,count:12),density:0.9,brightnessTrend:0.3)
        let first=try r.frame(dense,time:0,controls:Controls(motion:0),scene:.cells)
        var previous=first,maxStep=0,t=0.0
        for _ in 0..<220{t+=0.1;let f=try r.frame(dense,time:t,controls:Controls(motion:0),scene:.cells);let step=zip(f,previous).map{abs(Int($0)-Int($1))}.max() ?? 0;maxStep=max(maxStep,step);previous=f}
        XCTAssertLessThan(maxStep,60)
        XCTAssertNotEqual(previous,first)
    }

    // `.warp` is the one scene with real cross-frame feedback memory: after
    // many frames of real input it must look different from a single fresh
    // frame under identical inputs (proof it actually accumulates), yet it
    // must obey the same "motion freezes everything" contract as every other
    // scene -- two calls at different `time` with motion:0 must be identical.
    func testWarpSceneAccumulatesFeedbackButFreezesWithMotionZero()throws{
        let energetic=MusicFrame(levels:[0.7,0.6,0.6,0.5],energy:0.75,trend:0.1,pulse:0.4,bpm:120,phase:0,tempoConfidence:0.9,beat:false,active:true,centroidHz:1500,flatness:0.3,spectralFlux:0.2,chroma:[0,1,0,0,0,0,0,0,0,0,0,0],bassChroma:[0,1,0,0,0,0,0,0,0,0,0,0],leadChroma:[0,0,0,1,0,0,0,0,0,0,0,0])
        let warmed=CohesiveRenderer()
        var last=try warmed.frame(energetic,time:0,scene:.warp)
        for i in 1..<40 { last = try warmed.frame(energetic,time:Double(i)/20,scene:.warp) }
        let cold=try CohesiveRenderer().frame(energetic,time:0,scene:.warp)
        XCTAssertNotEqual(last,cold)
        let frozen=CohesiveRenderer()
        let a=try frozen.frame(energetic,time:0,controls:Controls(motion:0),scene:.warp)
        let b=try frozen.frame(energetic,time:0.1,controls:Controls(motion:0),scene:.warp)
        XCTAssertEqual(a,b)
    }

    // README "Next design" (2026-12-08) specified vortex may divide/rejoin/
    // reverse past a high structural-evolution stage; this was never built -
    // the later stage-wiring pass only sped up the single existing spiral.
    // Same no-pop, genuine-growth contract as testStructuralEvolutionGrowsContinuously
    // above, scoped to `.vortex`: this is a regression guard against the split
    // mechanism going dead or snapping, not a proof of its visual shape (that
    // was confirmed separately, off the same sustained-energy input, by
    // instrumenting `split` directly: it reaches ~0.75 by t~18s here, versus
    // ~0.1 before this fix - see the inline comment at the split ramp above).
    // README "Next design" (2026-12-08) proposals - vortex divide/rejoin/
    // reverse, cells grow/merge/divide/dissolve, ribbon branch/fold/
    // recombine, aurora curtains emerge/intertwine/recede - were never
    // actually built by the 12-09 stage-wiring pass (it only sped up each
    // scene's existing single pattern). All four now implement a real
    // structural split/emerge past a stage threshold. Same no-pop,
    // genuine-growth contract as testStructuralEvolutionGrowsContinuously,
    // across all four scenes: a regression guard against the mechanism
    // going dead or snapping, not a proof of exact visual shape (that was
    // confirmed separately for vortex by instrumenting `split` directly -
    // see the inline comment at its ramp - and the same threshold/ramp is
    // reused unchanged for cells/ribbon/aurora).
    func testStructuralSplitScenesEvolveUnderSustainedHighEnergy()throws{
        let energetic=MusicFrame(levels:[0.7,0.6,0.6,0.5],energy:0.75,trend:0.3,pulse:0,bpm:120,phase:0,tempoConfidence:0.9,beat:false,active:true,centroidHz:1200,flatness:0.3,spectralFlux:0.6,chroma:[1,0,0,0,0,0,0,0,0,0,0,0])
        for scene in [SceneChoice.vortex,.cells,.ribbon,.aurora,.topography,.caustic,.shards,.diffraction,.dunes,.filament,.ink,.tide] {
            let r=CohesiveRenderer()
            let first=try r.frame(energetic,time:0,controls:Controls(motion:0),scene:scene)
            var previous=first,maxStep=0,t=0.0
            for _ in 0..<220{t+=0.1;let f=try r.frame(energetic,time:t,controls:Controls(motion:0),scene:scene);let step=zip(f,previous).map{abs(Int($0)-Int($1))}.max() ?? 0;maxStep=max(maxStep,step);previous=f}
            XCTAssertLessThan(maxStep,60,scene.rawValue)
            XCTAssertNotEqual(previous,first,scene.rawValue)
        }
    }
    // Real, measured regression guard for the long-window pitch refinement:
    // the original 2048-sample FFT's bin spacing (~23.4Hz at 48kHz) is wider
    // than the ~6.5Hz gap between A2 (110Hz) and Bb2 (116.5Hz), and was
    // directly verified (not assumed) to misidentify A2's pitch class as
    // Bb2's under that window. The 8192-sample window (~5.9Hz bins) gets
    // both correct. This locks that in permanently.
    func testLongWindowResolvesCloseBassSemitonesFastWindowCannot()throws{
        let rate=48000.0
        func chromaArgmax(size:Int,freq:Double)->Int{
            let a=AudioAnalyzer(size:size)
            var pcm=[Float](repeating:0,count:size)
            for i in 0..<size{pcm[i]=Float(0.3*sin(2*Double.pi*freq*Double(i)/rate))}
            let f=try! a.analyze(pcm,sampleRate:rate)
            return f.bassChroma.indices.max(by:{f.bassChroma[$0]<f.bassChroma[$1]})!
        }
        XCTAssertEqual(chromaArgmax(size:2048,freq:110.0),10,"documents the known coarse-window misread, not a desired behavior")
        XCTAssertEqual(chromaArgmax(size:8192,freq:110.0),9)
        XCTAssertEqual(chromaArgmax(size:8192,freq:116.541),10)
    }
    func testClipDetectionTripsOnSaturatedInputOnlyAndIsDebounced()throws{
        let rate=48000.0,n=AudioAnalyzer.size
        let clean=AudioAnalyzer()
        var quiet=[Float](repeating:0,count:n)
        for i in 0..<n{quiet[i]=Float(0.3*sin(2*Double.pi*220*Double(i)/rate))}
        XCTAssertFalse(try clean.analyze(quiet,sampleRate:rate).clipping)
        var hot=[Float](repeating:0,count:n)
        for i in 0..<n{hot[i]=Float(1.3*sin(2*Double.pi*220*Double(i)/rate))}
        XCTAssertTrue(try clean.analyze(hot,sampleRate:rate).clipping)
        // Debounced at the MusicReader level: a single clipped slow-refresh
        // frame should not immediately flip MusicFrame.clipping, but sustained
        // clipping should.
        let reader=MusicReader()
        let cleanFeat=try AudioAnalyzer().analyze(quiet,sampleRate:rate)
        let hotFeat=try AudioAnalyzer().analyze(hot,sampleRate:rate)
        var f=try reader.step(cleanFeat,time:0)
        XCTAssertFalse(f.clipping)
        for i in 1...20{f=try reader.step(hotFeat,time:Double(i)*0.032)}
        XCTAssertTrue(f.clipping)
        for i in 1...20{f=try reader.step(cleanFeat,time:0.64+Double(i)*0.032)}
        XCTAssertFalse(f.clipping)
    }
    // `.vortex`'s split axis, `.cells`'s dividing-cell drift, and
    // `.topography`'s ridge orientation were extended this session to key
    // off the real bass/lead pitch-angle (bassChroma/leadChroma) instead of
    // only the one shared post-switch hue nudge every scene already got.
    // Confirms each one actually changes with the angle, at full stage
    // (so the split/extra/octave terms that gate these edits are engaged),
    // not just with time/other params (already covered elsewhere).
    func testAngleDrivenScenesRespondToPitchAngleNotJustTime()throws{
        func chromaFrame(_ peakIdx:Int)->MusicFrame{
            var c=Array(repeating:0.0,count:12);c[peakIdx]=1
            return MusicFrame(levels:[0.65,0.45,0.55,0.3],energy:0.9,trend:0.1,pulse:0.4,bpm:120,phase:0.3,tempoConfidence:0.9,beat:false,active:true,centroidHz:1200,flatness:0.3,spectralFlux:0.1,chroma:[1,0,0,0,0,0,0,0,0,0,0,0],bassChroma:c,leadChroma:c)
        }
        for scene:SceneChoice in [.vortex,.cells,.topography] {
            // Full stage needs sustained energy over real time, not a single
            // frame, so render a short lead-in on each renderer before the
            // compared frame (matches the pattern `testStructuralSplitScenesEvolveUnderSustainedHighEnergy`
            // already uses elsewhere in this file for the same scenes).
            let rA=CohesiveRenderer(), rB=CohesiveRenderer()
            var a=[UInt8](), b=[UInt8]()
            for i in 0...40 {
                let t=Double(i)*0.25
                a=try rA.frame(chromaFrame(0),time:t,scene:scene)
                b=try rB.frame(chromaFrame(6),time:t,scene:scene)
            }
            XCTAssertNotEqual(a,b,"\(scene.rawValue) should respond to pitch-angle, not just time/stage")
        }
    }
    // HPSS (harmonic/percussive separation, median-filtering) regression
    // guard. A sustained tone is stable across recent time frames (harmonic
    // by definition); genuinely broadband noise - the realistic model for a
    // drum/cymbal hit - is not. Confirms the new `harmonicity` signal
    // actually discriminates: near-1.0 once primed on a clean sustained
    // tone, and meaningfully lower the instant broadband noise with
    // comparable total energy is added, with no invalid output either way.
    // (White/broadband noise contaminates every pitch-class bin roughly
    // equally, so this does not assert the chroma argmax is unchanged under
    // it - that would overclaim what masking a genuinely flat spectrum can
    // do; `harmonicity` is the real, usable new signal this proves.)
    func testHarmonicityDiscriminatesSustainedToneFromBroadbandBurst()throws{
        let rate=48000.0,n=AudioAnalyzer.size
        func tone(_ amp:Double)->[Float]{(0..<n).map{Float(amp*sin(2*Double.pi*110*Double($0)/rate))}}
        let a=AudioAnalyzer()
        var last=try a.analyze(tone(0.3),sampleRate:rate)
        for _ in 0..<8 { last=try a.analyze(tone(0.3),sampleRate:rate) }
        XCTAssertGreaterThan(last.harmonicity,0.95)
        var rng=SystemRandomNumberGenerator()
        var burst=tone(0.3)
        for i in 0..<n { burst[i]+=Float(Double.random(in:-0.5...0.5,using:&rng)) }
        let f=try a.analyze(burst,sampleRate:rate)
        XCTAssertTrue(f.harmonicity.isFinite && f.harmonicity>=0 && f.harmonicity<=1)
        XCTAssertLessThan(f.harmonicity,0.8,"a comparable-energy broadband burst should read as markedly less harmonic than the sustained tone it's layered on")
        XCTAssertTrue(f.bassChroma.allSatisfy{$0.isFinite})
    }
    // Streams realistic ~10ms chunks through the full public path (matching
    // how the real iOS app feeds it) long enough to prime the long-window
    // buffer (~170ms) and confirms: no crash/invalid output throughout, the
    // override actually engages (bassChroma settles on the sustained bass
    // tone's correct pitch class), and leadChroma stays empty since no
    // energy exists in that register.
    func testStreamingLongWindowPrimesAndStabilizesOnSustainedBassTone()throws{
        let rate=48000.0,freq=110.0,n=AudioAnalyzer.size,chunk=Int(rate/100)
        var buf=[Float](repeating:0,count:n)
        let p=StreamMusicProcessor()
        var endSample:Int64=Int64(n),lastChroma=[Double](repeating:0,count:12)
        for i in 0..<250{
            var fresh=[Float](repeating:0,count:chunk)
            for k in 0..<chunk{fresh[k]=Float(0.3*sin(2*Double.pi*freq*Double(i*chunk+k)/rate))}
            buf.removeFirst(chunk);buf.append(contentsOf:fresh);endSample+=Int64(chunk)
            guard let r=try p.ingest(window:buf,rate:rate,endSample:endSample) else{continue}
            XCTAssertTrue(r.music.chroma.allSatisfy{$0.isFinite})
            XCTAssertTrue(r.music.bassChroma.allSatisfy{$0.isFinite})
            if r.slowUpdated{lastChroma=r.music.bassChroma}
        }
        XCTAssertEqual(lastChroma.indices.max(by:{lastChroma[$0]<lastChroma[$1]}),9)
    }
    // Confirms the long-window addition stays within budget: real streaming
    // at the actual ~10ms chunk cadence the iOS app uses, for long enough to
    // engage the long-window refresh repeatedly (not just once).
    func testLongWindowStreamingPerformance()throws{
        let rate=48000.0,n=AudioAnalyzer.size,chunk=Int(rate/100)
        var buf=[Float](repeating:0,count:n)
        let p=StreamMusicProcessor()
        var endSample:Int64=Int64(n)
        let start=Date()
        for i in 0..<600{
            var fresh=[Float](repeating:0,count:chunk)
            for k in 0..<chunk{fresh[k]=Float(0.25*sin(2*Double.pi*(110+Double(i)*0.3)*Double(i*chunk+k)/rate))}
            buf.removeFirst(chunk);buf.append(contentsOf:fresh);endSample+=Int64(chunk)
            _=try p.ingest(window:buf,rate:rate,endSample:endSample)
        }
        let elapsed=Date().timeIntervalSince(start)
        print("600 streaming chunks (6s of audio) Linux release seconds: \(elapsed)")
        XCTAssertLessThan(elapsed,3)
    }
}
