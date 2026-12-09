import XCTest
@testable import PhoneLiveCore

// Host-side/synthetic only: a known click track with exact true beat times, run
// through the real FastAttackReader in the same ~10ms chunking the app uses.
// This benchmark is what found the floor-ratchet bug (see CohesiveScenes.swift,
// FastAttackReader.push): over a sustained, steady click train the pre-fix floor
// climbed a little further on every hit's own rise than it could unwind in the
// gap before the next hit, so the SAME physical hit read as progressively
// weaker the longer the clip ran - a strong candidate explanation for the
// owner's "drifts over time" report, independent of the clock-unification fix.
// It also guards the single-fire fix (a plateau bug would show up as
// doubleFires > 0). It does NOT measure real acoustic-to-light latency, device
// scheduling jitter, or anything about the physical phone/microphone/speaker
// path - that still needs the owner's Mac and real music, per the open test
// plan.
final class TimingAccuracyTests: XCTestCase {
    func testClickTrackSingleFireAndOffsetBounds() throws {
        let rate = 48000.0, chunk = 480, bpm = 120.0, period = 60.0/bpm
        let duration = 24.0 // 48 beats
        let totalSamples = Int(duration*rate)
        var trueBeats = [Double]()
        var t = period*0.3
        while t < duration { trueBeats.append(t); t += period }
        // Mild, deterministic velocity jitter (this benchmark is about timing,
        // not dynamics - wide velocity swings are already covered by the
        // repertoire/controls tests above) plus a touch of low sustaining noise
        // between hits, closer to a real bass/kick pattern than a bare impulse.
        var seed: UInt64 = 20261209
        func nextUnit() -> Double { seed = seed &* 6364136223846793005 &+ 1; return Double(seed >> 11)/Double(1<<53) }
        let gains = trueBeats.indices.map { _ in 0.9 + nextUnit()*0.2 }
        let reader = FastAttackReader()
        var series = [(time: Double, low: Double)]()
        var beatPtr = 0
        var sample = 0
        while sample + chunk <= totalSamples {
            let blockEnd = Double(sample+chunk)/rate
            var pcm = [Float](repeating: 0, count: chunk)
            for i in 0..<chunk {
                let x = Double(sample+i)/rate
                var v = 0.02*sin(2*Double.pi*55*x) // low sustaining floor noise
                while beatPtr+1 < trueBeats.count && trueBeats[beatPtr+1] <= x { beatPtr += 1 }
                let dt = x - trueBeats[beatPtr]
                if dt >= 0 && dt < 0.09 {
                    // A real onset has a finite rise, not an instant peak: ~25ms
                    // ramp (spanning 2-3 of the reader's ~10ms chunks) before the
                    // decay, which is exactly the multi-chunk-rising-edge case the
                    // single-fire fix targets.
                    let rise = 0.025
                    let env = dt<rise ? dt/rise : exp(-(dt-rise)*32)
                    v += gains[beatPtr]*0.4*env*sin(2*Double.pi*60*dt)
                }
                pcm[i] = Float(max(-1,min(1,v)))
            }
            let f = try reader.push(pcm, rate: rate, end: blockEnd)
            series.append((blockEnd, f.low))
            sample += chunk
        }
        // Rising-edge detections: chunk where low crosses above 0.15 having been
        // below it the previous chunk.
        var detections = [Double]()
        for i in 1..<series.count where series[i].low > 0.15 && series[i-1].low <= 0.15 { detections.append(series[i].time) }
        var offsets = [Double](), doubleFires = 0, missed = 0
        for beat in trueBeats {
            let matches = detections.filter { abs($0-beat) < 0.1 }
            if matches.isEmpty { missed += 1 } else { offsets.append(matches[0]-beat) }
            if matches.count > 1 { doubleFires += 1 }
        }
        let falsePositives = detections.filter { d in !trueBeats.contains { abs($0-d) < 0.1 } }.count
        guard !offsets.isEmpty else { XCTFail("no beats detected at all"); return }
        let sorted = offsets.sorted(), median = sorted[sorted.count/2], maxAbs = offsets.map(abs).max() ?? 0
        print("click-track: \(trueBeats.count) beats, \(missed) missed, \(doubleFires) double-fires, \(falsePositives) false positives, median offset \(Int(median*1000))ms, max |offset| \(Int(maxAbs*1000))ms")
        // The single-fire fix is specifically what this guards: a plateau bug
        // would show up here as doubleFires > 0 on a sustained/varied click train,
        // not just the 3-chunk hand case in the unit test above.
        XCTAssertEqual(doubleFires, 0)
        XCTAssertEqual(falsePositives, 0)
        XCTAssertLessThanOrEqual(missed, 1)
        XCTAssertLessThan(maxAbs, 0.03)
    }
}
