// Apple iOS candidate: explicit local capture only; not connected to an app or cart.
#if os(iOS)
import Foundation
import AVFoundation
import UIKit
import CoreMedia

public enum ThrowCaptureEvent:Sendable {
    case ready(width:Int,height:Int,requestedFPS:Int)
    case recording(exposureSeconds:Double,iso:Float,lockedExposure:Bool)
    case finished(URL)
    case stopped
    case failed(String)
}
public enum ThrowCaptureError:Error {case consent, permission, unavailable, configuration, busy, invalidDestination}
public final class ThrowCapture:NSObject,AVCaptureFileOutputRecordingDelegate,@unchecked Sendable {
    public let session=AVCaptureSession()
    private let queue=DispatchQueue(label:"hbnf.throw.capture",qos:.userInitiated)
    private let output=AVCaptureMovieFileOutput()
    private let event:@Sendable (ThrowCaptureEvent)->Void
    private var device:AVCaptureDevice?,consented=false,recordingURL:URL?,observers=[NSObjectProtocol](),generation:UInt64=0
    public init(event:@escaping @Sendable (ThrowCaptureEvent)->Void){self.event=event;super.init()
        let nc=NotificationCenter.default
        observers.append(nc.addObserver(forName:UIApplication.willResignActiveNotification,object:nil,queue:nil){[weak self] _ in self?.end()})
        observers.append(nc.addObserver(forName:AVCaptureSession.wasInterruptedNotification,object:session,queue:nil){[weak self] _ in self?.end()})
    }
    deinit{for o in observers{NotificationCenter.default.removeObserver(o)}}
    /// Preparation starts camera preview only; it never records. Call from the
    /// foreground with explicit participant consent. Set preview via AVCaptureVideoPreviewLayer.
    public func prepare(fps:Int,consent:Bool)async throws {
        guard consent else{throw ThrowCaptureError.consent};guard fps==120||fps==240 else{throw ThrowCaptureError.configuration}
        let token=await withCheckedContinuation{(c:CheckedContinuation<UInt64,Never>) in queue.async{[self] in generation &+= 1;c.resume(returning:generation)}}
        guard await AVCaptureDevice.requestAccess(for:.video) else{throw ThrowCaptureError.permission}
        guard await MainActor.run(body:{UIApplication.shared.applicationState == .active}) else{throw ThrowCaptureError.consent}
        try await withCheckedThrowingContinuation{(c:CheckedContinuation<Void,Error>) in queue.async{[self] in
            do{guard token==generation else{throw ThrowCaptureError.consent};try configure(fps:fps);c.resume(returning:())}catch{consented=false;event(.failed(String(describing:error)));c.resume(throwing:error)}
        }}
    }
    private func configure(fps:Int)throws {
        guard !session.isRunning,recordingURL==nil,session.inputs.isEmpty,session.outputs.isEmpty else{throw ThrowCaptureError.busy}
        guard let camera=AVCaptureDevice.default(.builtInWideAngleCamera,for:.video,position:.back) else{throw ThrowCaptureError.unavailable}
        let rate=Double(fps)
        let formats=camera.formats.filter{f in let d=CMVideoFormatDescriptionGetDimensions(f.formatDescription);return d.width>=1920&&d.height>=1080&&f.videoSupportedFrameRateRanges.contains{range in range.minFrameRate<=rate&&range.maxFrameRate>=rate}}.sorted{a,b in
            let x=CMVideoFormatDescriptionGetDimensions(a.formatDescription),y=CMVideoFormatDescriptionGetDimensions(b.formatDescription);return Int64(x.width)*Int64(x.height)<Int64(y.width)*Int64(y.height)
        }
        guard let format=formats.first else{throw ThrowCaptureError.unavailable}
        let input=try AVCaptureDeviceInput(device:camera)
        session.beginConfiguration();var configured=false
        defer{if !configured{for i in session.inputs{session.removeInput(i)};for o in session.outputs{session.removeOutput(o)};session.commitConfiguration()}}
        guard session.canSetSessionPreset(.inputPriority),session.canAddInput(input),session.canAddOutput(output) else{throw ThrowCaptureError.configuration}
        session.sessionPreset = .inputPriority;session.addInput(input);session.addOutput(output)
        try camera.lockForConfiguration();camera.activeFormat=format;let interval=CMTime(value:1,timescale:Int32(fps));camera.activeVideoMinFrameDuration=interval;camera.activeVideoMaxFrameDuration=interval;camera.unlockForConfiguration()
        output.maxRecordedDuration=CMTime(seconds:6,preferredTimescale:600);output.minFreeDiskSpaceLimit=300*1024*1024
        if let connection=output.connection(with:.video),connection.isVideoStabilizationSupported{connection.preferredVideoStabilizationMode = .off}
        session.commitConfiguration();configured=true;device=camera;consented=true;session.startRunning()
        guard session.isRunning else{consented=false;throw ThrowCaptureError.configuration}
        let d=CMVideoFormatDescriptionGetDimensions(camera.activeFormat.formatDescription);event(.ready(width:Int(d.width),height:Int(d.height),requestedFPS:fps))
    }
    /// A separate explicit user/controller action must call this. No default
    /// background capture, audio track, Photos save, or automatic sharing.
    public func record(to url:URL){queue.async{[self] in
        guard consented,session.isRunning,recordingURL==nil,let camera=device else{event(.failed("Capture is not armed"));return}
        guard url.isFileURL,url.pathExtension.lowercased()=="mov",!FileManager.default.fileExists(atPath:url.path) else{event(.failed("Choose a new local MOV path"));return}
        do{try camera.lockForConfiguration();if camera.isExposureModeSupported(.locked){camera.exposureMode = .locked};let locked=camera.exposureMode == .locked,exposure=CMTimeGetSeconds(camera.exposureDuration),iso=camera.iso;camera.unlockForConfiguration()
            recordingURL=url;event(.recording(exposureSeconds:exposure,iso:iso,lockedExposure:locked));output.startRecording(to:url,recordingDelegate:self)
        }catch{event(.failed(String(describing:error)))}
    }}
    public func stopRecording(){queue.async{[self] in if output.isRecording{output.stopRecording()}}}
    private func cleanSession(){session.beginConfiguration();for i in session.inputs{session.removeInput(i)};for o in session.outputs{session.removeOutput(o)};session.commitConfiguration();device=nil}
    public func end(){queue.async{[self] in generation &+= 1;consented=false;if output.isRecording{output.stopRecording()};if session.isRunning{session.stopRunning()};if recordingURL==nil{cleanSession()};event(.stopped)}}
    public func fileOutput(_ output:AVCaptureFileOutput,didStartRecordingTo fileURL:URL,from connections:[AVCaptureConnection]){queue.async{[self] in if !consented, self.output.isRecording{self.output.stopRecording()}}}
    public func fileOutput(_ output:AVCaptureFileOutput,didFinishRecordingTo outputFileURL:URL,from connections:[AVCaptureConnection],error:Error?){queue.async{[self] in
        guard recordingURL==outputFileURL else{return};recordingURL=nil;defer{if !consented{cleanSession()}}
        // A max-duration termination may carry an AVFoundation error but a
        // successfully finished file. Still require actual decoded PTS/quality.
        if let e=error as NSError?,(e.userInfo[AVErrorRecordingSuccessfullyFinishedKey] as? Bool) != true {event(.failed(e.localizedDescription));return}
        guard FileManager.default.fileExists(atPath:outputFileURL.path) else{event(.failed("No recorded file"));return};event(.finished(outputFileURL))
    }}
}
#endif
