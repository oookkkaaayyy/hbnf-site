// iOS application-target candidate wrapping ThrowCapture.swift. Local capture only:
// no network, no cart/controller link, no automatic sharing, no audio track.
// Finished clips are saved under the app's own Documents folder, which this
// project's Info.plist exposes to the Files app / Finder file sharing / AirDrop
// so Andrew can move a clip to the Mac later over wifi or USB, on his own schedule.
#if os(iOS)
import SwiftUI
import AVFoundation

private final class CaptureModel: ObservableObject {
    @Published var status = "Not armed"
    @Published var consent = false
    @Published var fps = 240
    @Published var armed = false
    @Published var recording = false
    @Published var lastClip: URL?
    @Published var lastClipInfo: String?
    @Published var errorText: String?
    // Lazy so the closure can capture self only once self is fully initialized.
    private(set) lazy var capture: ThrowCapture = ThrowCapture(event: { [weak self] e in self?.handle(e) })
    private func handle(_ e: ThrowCaptureEvent) {
        DispatchQueue.main.async { [self] in
            switch e {
            case .ready(let w, let h, let requestedFPS):
                armed = true; status = "Armed \(w)x\(h) @ requested \(requestedFPS)fps (actual fps not yet measured)"
            case .recording(let exposureSeconds, let iso, let lockedExposure):
                recording = true
                status = String(format: "Recording. Exposure %.4fs ISO %.0f locked=%@", exposureSeconds, iso, lockedExposure ? "yes" : "no")
            case .finished(let url):
                recording = false; lastClip = url
                let bytes = (try? FileManager.default.attributesOfItem(atPath: url.path))?[.size] as? Int
                lastClipInfo = "Saved \(url.lastPathComponent)" + (bytes.map { " (\($0) bytes)" } ?? "")
                status = "Clip saved. Not analyzed. Export it to the Mac to process."
            case .stopped:
                recording = false; armed = false; status = "Stopped"
            case .failed(let message):
                recording = false; errorText = message; status = "Failed"
            }
        }
    }
    func arm() async {
        errorText = nil
        do { try await capture.prepare(fps: fps, consent: consent) }
        catch { await MainActor.run { errorText = String(describing: error); status = "Could not arm" } }
    }
    func record() {
        let name = "throw-\(Int(Date().timeIntervalSince1970)).mov"
        let url = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)[0].appendingPathComponent(name)
        capture.record(to: url)
    }
    func stop() { capture.stopRecording() }
    func disarm() { capture.end() }
}

/// ThrowCapture.swift ships without a preview layer; this is the minimal
/// UIViewRepresentable wiring so the session's camera feed is visible while armed.
private struct CameraPreview: UIViewRepresentable {
    let session: AVCaptureSession
    final class PreviewView: UIView {
        override class var layerClass: AnyClass { AVCaptureVideoPreviewLayer.self }
        var previewLayer: AVCaptureVideoPreviewLayer { layer as! AVCaptureVideoPreviewLayer }
    }
    func makeUIView(context: Context) -> PreviewView {
        let v = PreviewView(); v.previewLayer.session = session; v.previewLayer.videoGravity = .resizeAspect; return v
    }
    func updateUIView(_ uiView: PreviewView, context: Context) {}
}

@main @MainActor struct ThrowCaptureRootApp: App {
    @StateObject private var model = CaptureModel()
    @Environment(\.scenePhase) private var phase
    var body: some Scene {
        WindowGroup {
            CaptureScreen(model: model)
                .onChange(of: phase) { p in if p != .active { model.disarm() } }
        }
    }
}

private struct CaptureScreen: View {
    @ObservedObject var model: CaptureModel
    var body: some View {
        VStack(spacing: 12) {
            if model.armed {
                CameraPreview(session: model.capture.session).background(.black).aspectRatio(9.0/16.0, contentMode: .fit)
            } else {
                Rectangle().fill(.black).aspectRatio(9.0/16.0, contentMode: .fit).overlay(Text("Preview appears once armed").foregroundStyle(.white))
            }
            Toggle("I consent to record this throw locally on this device", isOn: $model.consent).disabled(model.armed)
            Picker("Frame rate", selection: $model.fps) { Text("240 fps").tag(240); Text("120 fps").tag(120) }
                .pickerStyle(.segmented).disabled(model.armed)
            HStack(spacing: 16) {
                Button(model.armed ? "Armed" : "Arm camera") { Task { await model.arm() } }.disabled(model.armed || !model.consent)
                Button(model.recording ? "Stop" : "Record") { model.recording ? model.stop() : model.record() }
                    .disabled(!model.armed).tint(model.recording ? .red : .accentColor)
                Button("Disarm") { model.disarm() }.disabled(!model.armed)
            }.buttonStyle(.borderedProminent)
            Text(model.status).font(.footnote)
            if let info = model.lastClipInfo { Text(info).font(.caption).foregroundStyle(.secondary) }
            if let e = model.errorText { Text(e).font(.caption).foregroundStyle(.red) }
            Text("Clips save to this app's Files folder only. No upload, no cart link, max 6s each. Share a clip to your Mac via the Files app, AirDrop, or a cable, on your own schedule.")
                .font(.caption2).foregroundStyle(.secondary).multilineTextAlignment(.center).padding(.horizontal)
        }.padding().preferredColorScheme(.dark)
    }
}
#endif
