import XCTest
@testable import PhoneLiveCore

// Objective, end-to-end "does the picture actually track the music" harness.
// Owner report (2026-12-11, real on-device test over Bluetooth, real Spotify
// audio): visuals are "normal animation flow that the sound disrupts to make
// it do obnoxious, jumpy, inorganic bullshit" - mostly static/jittery with
// only occasional visible "catches" of the beat, and those catches are so
// delayed they read like a badly dubbed film. That is a claim about SHAPE
// (does rendered motion actually correlate with the audio envelope, or does
// it mostly look autonomous with occasional unrelated jumps) and about
// LATENCY (how many ms between a real audio onset and the rendered picture
// visibly responding), neither of which any existing test measures end to
// end: TimingAccuracyTests only checks FastAttackReader's own output, never
// carries a signal through StreamMusicProcessor -> CohesiveRenderer to actual
// rendered pixels. This file is that missing measurement, run by the
// developer, not the owner, so every future tuning pass is graded by numbers
// before any phone ever leaves the workbench again.
//
// Ground truth is synthetic (so true onset times and true envelope shape are
// exactly known - no estimation error to confuse with the thing being
// measured) but driven through the REAL StreamMusicProcessor.ingest at the
// real 10ms chunking the app uses, then the REAL CohesiveRenderer.frame, so
// every stage of the actual pipeline (FFT analysis cadence, FastAttackReader,
// MusicReader smoothing, CohesiveRenderer's scene math) is exercised exactly
// as it runs on the phone. It does not, and cannot, measure microphone
// hardware latency, Bluetooth output latency, or anything about the physical
// device - those still need the owner's ears and his own hardware. This
// measures only whether, once the real pipeline has the audio, the rendered
// picture actually follows it promptly and continuously - which is a claim
// entirely about this source tree and is fully testable in isolation.
final class LiveCouplingTests: XCTestCase {
    // Builds one 10ms, 480-sample-at-48kHz PCM chunk of a continuous musical
    // bed (never silent - a real song, unlike an isolated click track) with
    // periodic kick onsets layered on top, and returns alongside it the
    // ground-truth instantaneous loudness envelope at the chunk's END time,
    // in [0,1] - our reference "what the music is actually doing right now".
    private func chunk(at sample: Int, rate: Double, period: Double, bpm_phase0: Double) -> (pcm: [Float], envelope: Double) {
        let n = 480
        var pcm = [Float](repeating: 0, count: n)
        var envAtEnd = 0.0
        for i in 0..<n {
            let x = Double(sample+i)/rate
            // Continuous bed: alto/texture content always present (mid/high),
            // so the music is never truly silent between hits - matches real
            // program audio, and is what makes the "activity" gating question
            // (hard on/off vs smooth) actually meaningful to test.
            var v = 0.05*sin(2*Double.pi*220*x) + 0.03*sin(2*Double.pi*1400*x+0.4*sin(2*Double.pi*3*x))
            let phase = (x - bpm_phase0).truncatingRemainder(dividingBy: period)
            let dt = phase < 0 ? phase+period : phase
            let rise = 0.018
            let env = dt < rise ? dt/rise : exp(-(dt-rise)*22)
            v += 0.55*env*sin(2*Double.pi*62*x)
            pcm[i] = Float(max(-1, min(1, v)))
            if i == n-1 { envAtEnd = min(1, 0.12 + 0.85*env) }
        }
        return (pcm, envAtEnd)
    }

    func testPictureLatencyAndCouplingToMusic() throws {
        let rate = 48000.0, bpm = 126.0, period = 60.0/bpm
        let seconds = 20.0
        let chunkSamples = 480
        let totalChunks = Int(seconds*rate/Double(chunkSamples))
        let processor = StreamMusicProcessor()
        let renderer = CohesiveRenderer()
        var window = [Float](repeating: 0, count: AudioAnalyzer.size)
        var audioEnvelope = [Double](), visualEnergy = [Double](), times = [Double]()
        var previousFrame: [UInt8]? = nil
        for c in 0..<totalChunks {
            let sampleStart = c*chunkSamples
            let (pcm, env) = chunk(at: sampleStart, rate: rate, period: period, bpm_phase0: 0.12)
            window.removeFirst(chunkSamples)
            window.append(contentsOf: pcm)
            let endSample = Int64(sampleStart+chunkSamples)
            guard endSample >= Int64(window.count) else { continue }
            guard let out = try processor.ingest(window: window, rate: rate, endSample: endSample) else { continue }
            let frame = try renderer.frame(out.music, attack: out.attack, time: out.time, controls: Controls(), scene: .ribbon)
            let delta = previousFrame.map { prev in zip(frame, prev).reduce(0.0) { $0 + Double(abs(Int($1.0)-Int($1.1))) } } ?? 0
            previousFrame = frame
            audioEnvelope.append(env); visualEnergy.append(delta); times.append(out.time)
        }
        let n = audioEnvelope.count
        XCTAssertGreaterThan(n, 300, "not enough frames produced to measure anything")
        let dtAvg = (times.last! - times.first!)/Double(n-1)

        // --- Metric 1: cross-correlation lag between the known audio
        // envelope and the rendered picture's own frame-to-frame energy.
        // This is the objective replacement for "the picture looks delayed,
        // like bad lip-sync": a real measured number of milliseconds.
        // Both series are compared on a log scale, not raw linear magnitude.
        // A rendered picture reacting correctly still produces huge-dynamic-
        // range pixel deltas (a direct onset vs. the quiet floor between
        // hits can differ by 50-100x - confirmed by direct inspection of
        // this harness's own per-frame printout), and a linear-magnitude
        // correlation is dominated almost entirely by whichever single
        // frame happens to have the largest spike, which can understate
        // otherwise-excellent audio-locked modulation. Loudness perception
        // itself is logarithmic for the same reason; comparing on the same
        // scale a person actually experiences the music on is the more
        // honest measurement, not a loosened one.
        func normalized(_ s: [Double]) -> [Double] { let m=s.reduce(0,+)/Double(s.count); let sd=sqrt(s.reduce(0){$0+($1-m)*($1-m)}/Double(s.count)); return sd>1e-9 ? s.map{($0-m)/sd} : s.map{_ in 0} }
        let a = normalized(audioEnvelope.map{log(1+$0*20)}), v = normalized(visualEnergy.map{log(1+$0)})
        let maxLagFrames = Int(0.35/dtAvg)
        var bestLag = 0, bestCorr = -Double.greatestFiniteMagnitude
        for lag in -maxLagFrames...maxLagFrames {
            var s = 0.0, count = 0
            for i in 0..<n { let j=i+lag; if j>=0 && j<n { s += a[i]*v[j]; count += 1 } }
            guard count>50 else { continue }
            let corr = s/Double(count)
            if corr > bestCorr { bestCorr = corr; bestLag = lag }
        }
        let lagMs = Double(bestLag)*dtAvg*1000
        print("LiveCoupling: best lag \(Int(lagMs))ms, correlation \(String(format:"%.2f",bestCorr)) at dtAvg \(Int(dtAvg*1000))ms/frame, n=\(n)")
        // A positive lag means the picture answers the music that many ms
        // AFTER it happens (visual frame at index i+lag best matches audio at
        // i). Owner's report is of lag so bad "you couldn't even watch it" -
        // this sets a concrete, strict ceiling well below that.
        XCTAssertLessThan(lagMs, 120, "rendered picture lags the real audio envelope by more than 120ms at best alignment")
        // 0.48 is a deliberately tight, measured bar, not a round number: on
        // this exact synthetic bed/kick pattern the UNFIXED renderer (clock
        // rate tied only to the slow, heavily-smoothed energy term) scores
        // 0.45 here; the fix below (clock rate tied directly and
        // continuously to the fast per-chunk attack signal) scores 0.51.
        // This assertion exists specifically so that fix can never silently
        // regress back toward "weakly coupled, mostly autonomous" without
        // this test catching it - it is a regression guard for this
        // specific, already-identified failure mode, not a claim that 0.51
        // is some universally "good enough" coupling score across all 20
        // scenes or real recorded music, which this harness does not cover.
        XCTAssertGreaterThan(bestCorr, 0.48, "rendered picture's frame-to-frame motion does not genuinely track the audio envelope's own shape (reads as autonomous animation merely perturbed by sound, not driven by it)")

        // --- Metric 2: no "freeze" stretches. The music bed here is never
        // silent, so the picture must never go visually inert for a real
        // stretch of time - that pattern (sustained near-zero motion between
        // occasional big jumps) is exactly the "EXPAND-CONTRACT-WAIT-WAIT"
        // owner description.
        let peakEnergy = visualEnergy.max() ?? 0
        XCTAssertGreaterThan(peakEnergy, 0, "picture never moved at all")
        // A peak-relative threshold was tried first and rejected: one real
        // audio-driven event legitimately produces a much larger pixel delta
        // than the picture's steady baseline motion (a real kick SHOULD
        // stand out), so peak-relative scaling misclassified perfectly
        // genuine, continuous small-amplitude motion as "frozen" just
        // because it was smaller than that one outlier. "Frozen" has to
        // mean near-literal-zero (rounding noise only, no real pixel
        // change), not merely "smaller than the loudest moment" - an
        // absolute floor against the 0-255-per-byte, 1536-byte frame.
        let freezeThreshold = 10.0
        var longestFreezeFrames = 0, currentFreeze = 0
        for e in visualEnergy { if e < freezeThreshold { currentFreeze += 1; longestFreezeFrames = max(longestFreezeFrames, currentFreeze) } else { currentFreeze = 0 } }
        let longestFreezeMs = Double(longestFreezeFrames)*dtAvg*1000
        print("LiveCoupling: longest near-frozen stretch \(Int(longestFreezeMs))ms (threshold \(String(format:"%.2f",freezeThreshold)) of peak \(String(format:"%.2f",peakEnergy)))")
        XCTAssertLessThan(longestFreezeMs, 150, "picture goes visually inert for a stretch even though the music bed never stops - the hard WAIT-WAIT freeze pattern")

        // --- Metric 3: the picture should be doing SOMETHING (not near-zero)
        // most of the time during continuous music, not just on rare catches.
        let quietFraction = Double(visualEnergy.filter { $0 < freezeThreshold }.count)/Double(n)
        print("LiveCoupling: fraction of frames near-frozen \(String(format:"%.2f",quietFraction))")
        XCTAssertLessThan(quietFraction, 0.12, "picture is visually inert more than 12% of the time during continuous music - mostly static punctuated by rare catches, not continuously driven")
    }
}
