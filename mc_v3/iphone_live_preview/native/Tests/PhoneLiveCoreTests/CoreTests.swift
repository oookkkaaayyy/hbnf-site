import XCTest
@testable import PhoneLiveCore
final class CoreTests:XCTestCase {
    private func tone(_ hz:Double,rate:Double=48000,amplitude:Double=0.15)->[Float]{(0..<2048).map{Float(amplitude*sin(2*Double.pi*hz*Double($0)/rate))}}
    private func feature(_ rms:Double,_ bands:[Double])->AudioFeatures{AudioFeatures(rms:rms,bands:bands,centroidHz:400,flatness:0.2,chroma:Array(repeating:1.0/12,count:12),spectralFlux:0.1)}
    func testBandsBothSampleRates()throws{for sr in [44100.0,48000.0]{for (i,hz) in [100.0,400,1200,5000].enumerated(){let f=try AudioAnalyzer().analyze(tone(hz,rate:sr),sampleRate:sr);XCTAssertEqual(f.bands.firstIndex(of:f.bands.max()!),i);XCTAssertEqual(f.rms,0.15/sqrt(2),accuracy:0.006);XCTAssertEqual(f.centroidHz,hz,accuracy:75)}}}
    func testSilenceAndSanitization()throws{let a=AudioAnalyzer();let f=try a.analyze(Array(repeating:Float.nan,count:2048),sampleRate:48000);XCTAssertEqual(f.rms,0);XCTAssertTrue(f.bands.allSatisfy{$0==0});XCTAssertEqual(f.chroma.reduce(0,+),0);XCTAssertThrowsError(try a.analyze([0],sampleRate:48000));XCTAssertThrowsError(try a.analyze(Array(repeating:0,count:2048),sampleRate:.infinity))}
    func testChromaAndFlux()throws{let a=AudioAnalyzer(),f=try a.analyze(tone(440),sampleRate:48000);XCTAssertEqual(f.chroma.firstIndex(of:f.chroma.max()!),9);XCTAssertEqual(f.chroma.reduce(0,+),1,accuracy:0.0001);XCTAssertEqual(f.spectralFlux,0);let g=try a.analyze(tone(880),sampleRate:48000);XCTAssertGreaterThan(g.spectralFlux,0.1);XCTAssertGreaterThan(g.centroidHz,f.centroidHz)}
    func testTempoSilenceClock()throws{let r=MusicReader();var f=try r.step(feature(0,[0,0,0,0]),time:0);var beats=0;for i in 1..<360{let t=Double(i)/30,phase=t.truncatingRemainder(dividingBy:0.5),k=exp(-phase*20);f=try r.step(feature(0.045+0.10*k,[0.008+0.09*k,0.014,0.006,0.008]),time:t);if f.beat{beats+=1}};XCTAssertEqual(f.bpm,120,accuracy:3);XCTAssertGreaterThanOrEqual(beats,19);XCTAssertGreaterThanOrEqual(f.tempoConfidence,0.75);for i in 360..<510{f=try r.step(feature(0,[0,0,0,0]),time:Double(i)/30)};XCTAssertEqual(f.bpm,0);XCTAssertLessThan(f.energy,0.01);XCTAssertFalse(f.active);XCTAssertThrowsError(try r.step(feature(0,[0,0,0,0]),time:0))}
    // A gap over 1s must NOT zero-snap smoothed state (that was the actual
    // cause of owner-reported "warped/stretched/squeezed" visuals: a long
    // gap used to hard-reset levels/energy/peaks to baseline, so the very
    // next real sample rendered against a just-wiped state instead of
    // smoothly resuming). bpm/tempo confidence still legitimately clear
    // because they are explicitly time-gated elsewhere (t-lastBeat>2.5), not
    // because of any reset. Energy should fall toward silence gracefully
    // (one clamped 0.2s smoothing step), never discontinuously to exactly 0.
    func testLongGapDoesNotZeroSnapStateButStillClearsStaleTempo()throws{
        let r=MusicReader();var beats=0;var last=try r.step(feature(0.1,[0.02,0.02,0.02,0.02]),time:0)
        for i in 1..<120{last=try r.step(feature(0.1,[0.02,0.02,0.02,0.02]),time:Double(i)/30);if last.beat{beats+=1}}
        XCTAssertLessThanOrEqual(beats,1)
        let preGapEnergy=last.energy
        let f=try r.step(feature(0,[0,0,0,0]),time:20)
        XCTAssertEqual(f.bpm,0) // legitimately stale-tempo-gated, not a reset artifact
        XCTAssertGreaterThan(f.energy,0) // must NOT hard-zero on the gap
        // One clamped 0.2s step of exponential decay (tau 0.28s) from
        // preGapEnergy toward 0 is exp(-0.2/0.28) of the prior value; allow
        // generous slack since prior energy is itself a smoothed value.
        XCTAssertEqual(f.energy,preGapEnergy*exp(-0.2/0.28),accuracy:max(0.01,preGapEnergy*0.25))
    }
    func testRenderControls()throws{let r=MusicReader();var f=try r.step(feature(0.1,[0.08,0.04,0.03,0.02]),time:0);for i in 1..<15{f=try r.step(feature(0.1,[0.08,0.04,0.03,0.02]),time:Double(i)/30)};let high=try FrameRenderer().frame(f,time:0,controls:Controls(energy:1)),low=try FrameRenderer().frame(f,time:0,controls:Controls(energy:0.1));XCTAssertEqual(high.count,1536);XCTAssertLessThanOrEqual(high.max()!,143);XCTAssertGreaterThan(high.map(Int.init).reduce(0,+),low.map(Int.init).reduce(0,+)*2);let a=try FrameRenderer().frame(f,time:0,controls:Controls(variation:0)),b=try FrameRenderer().frame(f,time:0,controls:Controls(variation:1));XCTAssertNotEqual(a,b);let rr=FrameRenderer();XCTAssertEqual(try rr.frame(f,time:0,controls:Controls(motion:0)),try rr.frame(f,time:0.1,controls:Controls(motion:0)));XCTAssertNotEqual(try rr.frame(f,time:0.2,controls:Controls(motion:1)),try rr.frame(f,time:0.3,controls:Controls(motion:1)));XCTAssertNotEqual(try FrameRenderer().frame(f,time:0,controls:Controls(pattern:.flow)),try FrameRenderer().frame(f,time:0,controls:Controls(pattern:.orbit)))}
    func testDDPMappingAndHeader()throws{let rgb=(0..<1536).map{UInt8($0%251)},identity=Array(0..<512),p=try DDPReference.packets(logicalRGB:rgb,logicalToPhysical:identity,firstSequence:15);XCTAssertEqual(p.map{$0.count},[1450,106]);XCTAssertEqual(Array(p[0].prefix(10)),[0x40,15,0x0B,1,0,0,0,0,5,160]);XCTAssertEqual(Array(p[1].prefix(10)),[0x41,1,0x0B,1,0,0,5,160,0,96]);XCTAssertEqual(Array(p[0].dropFirst(10))+Array(p[1].dropFirst(10)),rgb);let reversed=try DDPReference.packets(logicalRGB:rgb,logicalToPhysical:Array(identity.reversed()),firstSequence:1);XCTAssertEqual(Array(reversed[0][10..<13]),Array(rgb.suffix(3)));XCTAssertThrowsError(try DDPReference.packets(logicalRGB:rgb,logicalToPhysical:Array(repeating:0,count:512),firstSequence:1));XCTAssertThrowsError(try DDPReference.packets(logicalRGB:rgb+[0],logicalToPhysical:identity,firstSequence:1));XCTAssertThrowsError(try DDPReference.packets(logicalRGB:rgb,logicalToPhysical:identity,firstSequence:0))}
    func testLeaseRejectsAndFallsBack(){var g=LeaseReference();let a=UUID(),b=UUID(),rgb=Array(repeating:UInt8(80),count:1536);XCTAssertFalse(g.grant(ownerAuthorized:false,priority:.cartAnimation,now:0,token:a));XCTAssertFalse(g.grant(ownerAuthorized:true,priority:.score,now:0,token:a));XCTAssertTrue(g.grant(ownerAuthorized:true,priority:.cartAnimation,now:0,token:a));XCTAssertFalse(g.grant(ownerAuthorized:true,priority:.cartAnimation,now:0,token:b));XCTAssertEqual(g.frame(token:b,sequence:1,logicalRGB:rgb,priority:.cartAnimation,now:0.1),.rejected);XCTAssertEqual(g.frame(token:a,sequence:1,logicalRGB:rgb,priority:.cartAnimation,now:0.1),.accepted);XCTAssertEqual(g.frame(token:a,sequence:1,logicalRGB:rgb,priority:.cartAnimation,now:0.2),.rejected);XCTAssertEqual(g.frame(token:a,sequence:2,logicalRGB:Array(repeating:255,count:1536),priority:.cartAnimation,now:0.3),.rejected);XCTAssertFalse(g.current(priority:.cartAnimation,now:0.9));XCTAssertTrue(g.grant(ownerAuthorized:true,priority:.cartAnimation,now:1,token:b));XCTAssertFalse(g.current(priority:.game,now:1.1));XCTAssertFalse(g.current(priority:.cartAnimation,now:1.2))}
    func testPriorityRevokesAllOverlayModes(){for priority:DisplayPriority in [.off,.score,.text,.game,.unknown]{var g=LeaseReference();let token=UUID();XCTAssertTrue(g.grant(ownerAuthorized:true,priority:.cartAnimation,now:0,token:token));XCTAssertFalse(g.current(priority:priority,now:0.1));XCTAssertFalse(g.current(priority:.cartAnimation,now:0.2))}}
    func testRateLimitAndInvalidFramesNeverRenewLease(){var g=LeaseReference();let token=UUID(),rgb=Array(repeating:UInt8(80),count:1536);XCTAssertTrue(g.grant(ownerAuthorized:true,priority:.cartAnimation,now:0,token:token));XCTAssertEqual(g.frame(token:token,sequence:1,logicalRGB:rgb,priority:.cartAnimation,now:0.1),.accepted);XCTAssertEqual(g.frame(token:token,sequence:2,logicalRGB:rgb,priority:.cartAnimation,now:0.105),.rejected);XCTAssertEqual(g.frame(token:token,sequence:2,logicalRGB:[0],priority:.cartAnimation,now:0.8),.rejected);XCTAssertFalse(g.current(priority:.cartAnimation,now:0.85));XCTAssertTrue(g.grant(ownerAuthorized:true,priority:.cartAnimation,now:1,token:UUID()));XCTAssertTrue(g.grant(ownerAuthorized:true,priority:.cartAnimation,now:1.75,token:UUID()));XCTAssertFalse(g.grant(ownerAuthorized:false,priority:.cartAnimation,now:1.8,token:UUID()));XCTAssertFalse(g.current(priority:.cartAnimation,now:1.9))}
    func testPortablePipelinePerformanceAndAudioFeatures()throws{let analyzer=AudioAnalyzer(),reader=MusicReader(),renderer=FrameRenderer();let pcm=tone(100);let start=Date();for i in 0..<300 {let f=try analyzer.analyze(pcm,sampleRate:48000);let m=try reader.step(f,time:Double(i)/30);XCTAssertEqual(try renderer.frame(m,time:Double(i)/30).count,1536)};let elapsed=Date().timeIntervalSince(start);print("300 PCM-to-RGB frames, Linux release, elapsed seconds: \(elapsed)");XCTAssertLessThan(elapsed,10)}

    func testPCMBeatPipeline()throws{let a=AudioAnalyzer(),r=MusicReader(),renderer=FrameRenderer();var f:MusicFrame?,beats=0;for i in 0..<360 {let t=Double(i)/30,pcm=(0..<2048).map{j->Float in let x=t+Double(j)/48000,k=exp(-20*x.truncatingRemainder(dividingBy:0.5));return Float(0.28*k*sin(2*Double.pi*90*x)+0.03*sin(2*Double.pi*440*x)+0.015*sin(2*Double.pi*2100*x))};let m=try r.step(a.analyze(pcm,sampleRate:48000),time:t);if m.beat{beats+=1};f=m;_ = try renderer.frame(m,time:t)};XCTAssertGreaterThanOrEqual(beats,18);XCTAssertEqual(f!.bpm,120,accuracy:4);XCTAssertGreaterThanOrEqual(f!.tempoConfidence,0.75)}

    func testSpectralLayersAffectPixels()throws{func music(_ pitch:Int,_ centroid:Double,_ flux:Double)->MusicFrame{var chroma=Array(repeating:0.0,count:12);chroma[pitch]=1;return MusicFrame(levels:[0.6,0.6,0.6,0.6],energy:0.7,trend:0.1,pulse:0.4,bpm:120,phase:0.2,tempoConfidence:1,beat:false,active:true,centroidHz:centroid,flatness:0.3,spectralFlux:flux,chroma:chroma)};let a=try FrameRenderer().frame(music(0,400,0),time:0),b=try FrameRenderer().frame(music(6,400,0),time:0),c=try FrameRenderer().frame(music(0,5000,0.8),time:0);XCTAssertNotEqual(a,b);XCTAssertNotEqual(a,c);XCTAssertLessThanOrEqual(c.max()!,143)}

    // A low (bass-register) tone's pitch class should dominate bassChroma and
    // leave leadChroma empty; a high (lead-register) tone at the SAME pitch
    // class should do the reverse, while the pooled `chroma` still reflects
    // both. This is the register split the renderer's bass/lead "layers" rely on.
    func testRegisterSplitChroma()throws{
        let a=AudioAnalyzer()
        // 65Hz keeps its spectral leakage entirely under the 320Hz register
        // boundary at this FFT resolution, so it is a clean bass-only case.
        let bass=try a.analyze(tone(65),sampleRate:48000)
        XCTAssertEqual(bass.leadChroma.reduce(0,+),0,accuracy:0.0001)
        XCTAssertEqual(bass.bassChroma.reduce(0,+),1,accuracy:0.0001)
        XCTAssertEqual(bass.chroma.firstIndex(of:bass.chroma.max()!),bass.bassChroma.firstIndex(of:bass.bassChroma.max()!))
        // 880Hz is cleanly above the boundary: lead-only.
        let lead=try a.analyze(tone(880),sampleRate:48000)
        XCTAssertEqual(lead.bassChroma.reduce(0,+),0,accuracy:0.0001)
        XCTAssertEqual(lead.leadChroma.reduce(0,+),1,accuracy:0.0001)
        XCTAssertEqual(lead.chroma.firstIndex(of:lead.chroma.max()!),lead.leadChroma.firstIndex(of:lead.leadChroma.max()!))
    }

    // Density should track how full/busy the arrangement sounds (many pitch
    // classes and bands active at once vs. one dominant tone in one band), and
    // brightnessTrend should turn positive while the spectral centroid is
    // steadily rising relative to its own recent average.
    func testDensityTracksPolyphonyAndBrightnessTracksCentroidTrend()throws{
        func single(_ centroid:Double)->AudioFeatures{var chroma=Array(repeating:0.0,count:12);chroma[0]=1;return AudioFeatures(rms:0.1,bands:[0.1,0.01,0.01,0.01],centroidHz:centroid,flatness:0.1,chroma:chroma,spectralFlux:0.05)}
        func busy(_ centroid:Double)->AudioFeatures{let chroma=Array(repeating:1.0/12,count:12);return AudioFeatures(rms:0.1,bands:[0.4,0.35,0.32,0.30],centroidHz:centroid,flatness:0.3,chroma:chroma,spectralFlux:0.1)}
        let r1=MusicReader();var lastSingle=try r1.step(single(400),time:0)
        for i in 1..<60 { lastSingle = try r1.step(single(400),time:Double(i)/30) }
        let r2=MusicReader();var lastBusy=try r2.step(busy(400),time:0)
        for i in 1..<60 { lastBusy = try r2.step(busy(400),time:Double(i)/30) }
        XCTAssertGreaterThan(lastBusy.density,lastSingle.density)
        let r3=MusicReader();var f=try r3.step(single(300),time:0)
        for i in 1..<40 { f = try r3.step(single(300+Double(i)*40),time:Double(i)/30) }
        XCTAssertGreaterThan(f.brightnessTrend,0)
    }
}
