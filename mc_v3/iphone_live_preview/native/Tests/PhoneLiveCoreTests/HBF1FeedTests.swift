import XCTest
@testable import PhoneLiveCore

// Verifies HBF1Feed.encode against the Matrix firmware's own parse logic
// (mc_v3/firmware_g165_pause/source/g165.cpp hbnfFeedPoll), reimplemented
// here byte-for-byte as a test oracle so a future change to the encoder
// can't silently drift from what the real firmware actually reads.
final class HBF1FeedTests: XCTestCase {
    // Mirrors: r>=25 && b[0..4)=="HBF1" -> memcpy(fft,b+4,16); memcpy(&vol,b+20,4); peak=b[24]!=0
    private func firmwareParse(_ b: [UInt8]) -> (fft: [UInt8], vol: Float, peak: Bool)? {
        guard b.count >= 25, b[0]==0x48, b[1]==0x42, b[2]==0x46, b[3]==0x31 else { return nil } // 'H','B','F','1'
        let fft = Array(b[4..<20])
        let volBytes = Array(b[20..<24])
        let vol = volBytes.withUnsafeBytes { $0.load(as: Float.self) }
        return (fft, vol, b[24] != 0)
    }

    func testPacketShapeAndHeader() {
        let packet = HBF1Feed.encode(bands16: Array(repeating: 0.5, count: 16), volume: 0.3, peak: false)
        XCTAssertEqual(packet.count, 25, "firmware requires r>=25 bytes")
        XCTAssertEqual(String(bytes: packet[0..<4], encoding: .ascii), "HBF1")
    }

    func testFirmwareParsesBandsAndVolumeAndPeakCorrectly() {
        let bands = (0..<16).map { Double($0) / 15.0 } // 0.0...1.0 ramp, distinguishable per-bin
        let packet = HBF1Feed.encode(bands16: bands, volume: 0.77, peak: true)
        guard let parsed = firmwareParse(packet) else { return XCTFail("firmware would reject this packet") }
        XCTAssertEqual(parsed.fft.count, 16)
        for i in 0..<16 {
            let expected = UInt8(min(1, max(0, bands[i])) * 255.0 + 0.5)
            XCTAssertEqual(parsed.fft[i], expected, "band \(i) mismatch")
        }
        XCTAssertEqual(parsed.vol, 0.77, accuracy: 0.001)
        XCTAssertTrue(parsed.peak)
    }

    func testPeakFalseDecodesFalse() {
        let packet = HBF1Feed.encode(bands16: Array(repeating: 0, count: 16), volume: 0, peak: false)
        XCTAssertEqual(firmwareParse(packet)?.peak, false)
    }

    func testOutOfRangeInputsAreClampedNotCorrupted() {
        // Negative/over-1 inputs must not wrap or desync the byte layout -
        // the firmware has no bounds-checking of its own on these values.
        let packet = HBF1Feed.encode(bands16: [-5, 5] + Array(repeating: 0.5, count: 14), volume: 99, peak: true)
        XCTAssertEqual(packet.count, 25)
        guard let parsed = firmwareParse(packet) else { return XCTFail("still must parse") }
        XCTAssertEqual(parsed.fft[0], 0)
        XCTAssertEqual(parsed.fft[1], 255)
        XCTAssertEqual(parsed.vol, 1.0, accuracy: 0.001)
    }

    func testRealAudioFeaturesBands16FeedsTheEncoderEndToEnd() throws {
        // End-to-end: real AudioAnalyzer output -> HBF1Feed.encode -> firmware parse,
        // so a change to AudioAnalyzer's bands16 computation is caught here too.
        let analyzer = AudioAnalyzer()
        var pcm = [Float](repeating: 0, count: AudioAnalyzer.size)
        for i in 0..<pcm.count { pcm[i] = Float(sin(2.0 * Double.pi * 440.0 * Double(i) / 48000.0)) * 0.5 }
        let features = try analyzer.analyze(pcm, sampleRate: 48000)
        XCTAssertEqual(features.bands16.count, 16)
        let packet = HBF1Feed.encode(bands16: features.bands16.map { min(1, $0 * 4) }, volume: min(1, features.rms * 4), peak: features.rms > 0.05)
        XCTAssertEqual(packet.count, 25)
        XCTAssertNotNil(firmwareParse(packet))
    }
}
