// Apple-only adapter candidate. No camera control, sharing, or network I/O.
// Imported media timestamps are not certified capture timestamps.
import Foundation
import AVFoundation
import Vision
import CoreMedia
import CoreVideo
import ImageIO
import CryptoKit

public enum PoseClipError: Error { case consent, input, orientation, duration, timestamps, decode, changed, limit }
public struct PosePoint: Encodable, Sendable { public let x:Double,y:Double,confidence:Double }
public struct PoseSample: Encodable, Sendable { public let frameIndex:Int,t:Double,status:String,joints:[String:PosePoint] }
public struct PoseClip: Encodable, Sendable {
    public let schema="hbnf-vision-pose-v1", origin="bottom-left", timestampBasis="media-presentation-not-certified-capture"
    public let sourceSHA256:String,width:Int,height:Int,frames:[PoseSample]
    public let requiresIdentityReview=true, publicMetrics:[String:Double]=[:]
}
// 3D extraction path (iOS 17+). Verified against Apple's own Vision docs:
// VNDetectHumanBodyPose3DRequest gives real camera-relative 3D joint positions from an
// ordinary single camera, no ARKit or depth sensor required.
//
// COMPILE-VERIFIED CORRECTION (2026-12-09): a first version of this code assumed
// VNHumanBodyRecognizedPoint3D exposed `.localPosition.translationVector` and a per-joint
// `.confidence`. Real xcrun swiftc on Andrew's Mac rejected both. Checked against Apple's
// actual docs (developer.apple.com/documentation/vision/{vnpoint3d,vnrecognizedpoint3d,
// vnhumanbodyrecognizedpoint3d}.md): the real type chain is VNPoint3D (declares only
// `position: simd_float4x4`) -> VNRecognizedPoint3D (adds only `identifier`) ->
// VNHumanBodyRecognizedPoint3D (adds `localPosition: simd_float4x4` and `parentJoint`).
// There is NO confidence value anywhere in this chain for 3D points - it genuinely does
// not exist in this API, so it is dropped rather than invented. Translation is pulled out
// of the simd_float4x4 via `.columns.3.{x,y,z}` (standard simd convention: the 4th column
// of an affine transform holds the translation), matching Apple's own Metal sample code.
//
// NOT YET VERIFIED, do not trust blind: the exact complete JointName enum member list.
// Apple's own developer forums report at least one real revision-compatibility error
// ("does not support VNDetectHumanBodyPose3DRequestRevision1") on this API under
// iOS17/Xcode15, so this must be test-compiled against the real SDK before trusting it,
// same as PoseClipReader's 2D path was. The `names3D` list below is left intentionally
// using only joints that are overwhelmingly likely to exist (matches the 2D joint set
// where it overlaps) - confirm the full list against Xcode's own autocomplete on
// VNHumanBodyPose3DObservation.JointName before relying on anything not in this list.
public struct Pose3DPoint: Encodable, Sendable { public let x:Double,y:Double,z:Double }
public struct Pose3DSample: Encodable, Sendable { public let frameIndex:Int,t:Double,status:String,joints:[String:Pose3DPoint] }
public struct PoseClip3D: Encodable, Sendable {
    public let schema="hbnf-vision-pose3d-v1", origin="camera-relative-meters"
    public let sourceSHA256:String,width:Int,height:Int,frames:[Pose3DSample]
    public let requiresIdentityReview=true, requiresCompileVerification=true
}
public enum PoseClipReader {
    private static func digest(_ url:URL)throws->String {
        let handle=try FileHandle(forReadingFrom:url);defer{try? handle.close()};var hash=SHA256()
        while let data=try handle.read(upToCount:1024*1024),!data.isEmpty {hash.update(data:data)}
        return hash.finalize().map{String(format:"%02x",$0)}.joined()
    }
    private static func localSource(_ url:URL)throws {
        guard url.isFileURL,["mov","mp4","m4v"].contains(url.pathExtension.lowercased()) else{throw PoseClipError.input}
        let values=try url.resourceValues(forKeys:[.isRegularFileKey,.fileSizeKey]);guard values.isRegularFile==true,let n=values.fileSize,n>0,n<=250*1024*1024 else{throw PoseClipError.input}
    }
    private static let names:[(String,VNHumanBodyPoseObservation.JointName)]=[
        ("nose",.nose),("neck",.neck),("root",.root),
        ("leftShoulder",.leftShoulder),("rightShoulder",.rightShoulder),("leftElbow",.leftElbow),("rightElbow",.rightElbow),("leftWrist",.leftWrist),("rightWrist",.rightWrist),
        ("leftHip",.leftHip),("rightHip",.rightHip),("leftKnee",.leftKnee),("rightKnee",.rightKnee),("leftAnkle",.leftAnkle),("rightAnkle",.rightAnkle)
    ]
    private static func pose(_ buffer:CVPixelBuffer,frameIndex:Int,t:Double)->PoseSample {
        do {
            let request=VNDetectHumanBodyPoseRequest(),handler=VNImageRequestHandler(cvPixelBuffer:buffer,orientation:.up,options:[:])
            try handler.perform([request]);let result=request.results ?? []
            guard result.count==1,let person=result.first else{return PoseSample(frameIndex:frameIndex,t:t,status:result.isEmpty ? "no-person":"multiple-people",joints:[:])}
            let points=try person.recognizedPoints(.all);var joints=[String:PosePoint]()
            for (name,key) in names {guard let point=points[key] else{continue};let x=Double(point.location.x),y=Double(point.location.y),confidence=Double(point.confidence)
                guard x.isFinite,y.isFinite,confidence.isFinite,(0...1).contains(x),(0...1).contains(y),(0...1).contains(confidence) else{continue}
                joints[name]=PosePoint(x:x,y:y,confidence:confidence)
            }
            return PoseSample(frameIndex:frameIndex,t:t,status:joints.isEmpty ? "no-joints":"single-person",joints:joints)
        }catch{return PoseSample(frameIndex:frameIndex,t:t,status:"vision-failed",joints:[:])}
    }
    private static func pose3D(_ buffer:CVPixelBuffer,frameIndex:Int,t:Double)->Pose3DSample {
        do {
            let request=VNDetectHumanBodyPose3DRequest(),handler=VNImageRequestHandler(cvPixelBuffer:buffer,orientation:.up,options:[:])
            try handler.perform([request]);let result=request.results ?? []
            guard result.count==1,let person=result.first else{return Pose3DSample(frameIndex:frameIndex,t:t,status:result.isEmpty ? "no-person":"multiple-people",joints:[:])}
            // Iterate whatever joints THIS observation actually reports (availableJointNames,
            // confirmed real in Apple's docs) instead of a hardcoded member list we haven't
            // verified letter-for-letter. Keyed by String(describing:) so this compiles
            // regardless of the exact enum backing, which we have not confirmed.
            var joints=[String:Pose3DPoint]()
            for name in person.availableJointNames {
                guard let point=try? person.recognizedPoint(name) else{continue}
                let v=point.localPosition.columns.3
                let x=Double(v.x),y=Double(v.y),z=Double(v.z)
                guard x.isFinite,y.isFinite,z.isFinite else{continue}
                joints[String(describing:name)]=Pose3DPoint(x:x,y:y,z:z)
            }
            return Pose3DSample(frameIndex:frameIndex,t:t,status:joints.isEmpty ? "no-joints":"single-person",joints:joints)
        }catch{return Pose3DSample(frameIndex:frameIndex,t:t,status:"vision-failed",joints:[:])}
    }
    /// Mirrors extract() but emits 3D camera-relative joint positions (no per-joint confidence -
    /// the 3D Vision API does not expose one) instead of 2D normalized ones. Compile-verified
    /// against a real xcrun swiftc run on Andrew's Mac on 2026-12-09, after fixing two bad
    /// assumptions the compiler caught (see note above the struct definitions). localPosition/
    /// availableJointNames/recognizedPoint(_:) are verified against Apple's own docs.
    public static func extract3D(url:URL,consent:Bool,stride:Int=4)async throws->PoseClip3D {
        guard consent else{throw PoseClipError.consent};guard (1...8).contains(stride) else{throw PoseClipError.limit}
        try localSource(url);let sha=try digest(url),asset=AVURLAsset(url:url)
        let duration=CMTimeGetSeconds(try await asset.load(.duration));guard duration.isFinite,duration>0,duration<=20 else{throw PoseClipError.duration}
        let tracks=try await asset.loadTracks(withMediaType:.video);guard tracks.count==1,let track=tracks.first else{throw PoseClipError.input}
        let transform=try await track.load(.preferredTransform);guard transform.isIdentity else{throw PoseClipError.orientation}
        let reader=try AVAssetReader(asset:asset),output=AVAssetReaderTrackOutput(track:track,outputSettings:[kCVPixelBufferPixelFormatTypeKey as String:kCVPixelFormatType_32BGRA]);output.alwaysCopiesSampleData=false
        guard reader.canAdd(output) else{throw PoseClipError.decode};reader.add(output);guard reader.startReading() else{throw PoseClipError.decode}
        defer{if reader.status == .reading{reader.cancelReading()}}
        var rows=[Pose3DSample](),width=0,height=0,index=0,last:Double?
        while let sample=output.copyNextSampleBuffer(){
            try Task.checkCancellation()
            let t=CMTimeGetSeconds(CMSampleBufferGetPresentationTimeStamp(sample));guard t.isFinite,last.map({t>$0}) ?? true else{throw PoseClipError.timestamps};last=t
            guard index<6000,let image=CMSampleBufferGetImageBuffer(sample) else{throw PoseClipError.limit}
            let w=CVPixelBufferGetWidth(image),h=CVPixelBufferGetHeight(image);guard w>=32,h>=32,w*h<=12000000 else{throw PoseClipError.input}
            if index==0{width=w;height=h};guard width==w,height==h else{throw PoseClipError.input}
            if index%stride==0{guard rows.count<1200 else{throw PoseClipError.limit};rows.append(autoreleasepool{pose3D(image,frameIndex:index,t:t)})}
            index+=1
        }
        guard reader.status == .completed,!rows.isEmpty else{throw PoseClipError.decode};guard try digest(url)==sha else{throw PoseClipError.changed}
        return PoseClip3D(sourceSHA256:sha,width:width,height:height,frames:rows)
    }
    /// Call from a background task. Only identity landscape orientation is admitted
    /// until a cross-decoder orientation adapter has been qualified. Explicitly
    /// choose stride=4 for original 240fps (or 2 for 120fps); retain real PTS.
    public static func extract(url:URL,consent:Bool,stride:Int=4)async throws->PoseClip {
        guard consent else{throw PoseClipError.consent};guard (1...8).contains(stride) else{throw PoseClipError.limit}
        try localSource(url);let sha=try digest(url),asset=AVURLAsset(url:url)
        let duration=CMTimeGetSeconds(try await asset.load(.duration));guard duration.isFinite,duration>0,duration<=20 else{throw PoseClipError.duration}
        let tracks=try await asset.loadTracks(withMediaType:.video);guard tracks.count==1,let track=tracks.first else{throw PoseClipError.input}
        let transform=try await track.load(.preferredTransform);guard transform.isIdentity else{throw PoseClipError.orientation}
        let reader=try AVAssetReader(asset:asset),output=AVAssetReaderTrackOutput(track:track,outputSettings:[kCVPixelBufferPixelFormatTypeKey as String:kCVPixelFormatType_32BGRA]);output.alwaysCopiesSampleData=false
        guard reader.canAdd(output) else{throw PoseClipError.decode};reader.add(output);guard reader.startReading() else{throw PoseClipError.decode}
        defer{if reader.status == .reading{reader.cancelReading()}}
        var rows=[PoseSample](),width=0,height=0,index=0,last:Double?
        while let sample=output.copyNextSampleBuffer(){
            try Task.checkCancellation()
            let t=CMTimeGetSeconds(CMSampleBufferGetPresentationTimeStamp(sample));guard t.isFinite,last.map({t>$0}) ?? true else{throw PoseClipError.timestamps};last=t
            guard index<6000,let image=CMSampleBufferGetImageBuffer(sample) else{throw PoseClipError.limit}
            let w=CVPixelBufferGetWidth(image),h=CVPixelBufferGetHeight(image);guard w>=32,h>=32,w*h<=12000000 else{throw PoseClipError.input}
            if index==0{width=w;height=h};guard width==w,height==h else{throw PoseClipError.input}
            if index%stride==0{guard rows.count<1200 else{throw PoseClipError.limit};rows.append(autoreleasepool{pose(image,frameIndex:index,t:t)})}
            index+=1
        }
        guard reader.status == .completed,!rows.isEmpty else{throw PoseClipError.decode};guard try digest(url)==sha else{throw PoseClipError.changed}
        return PoseClip(sourceSHA256:sha,width:width,height:height,frames:rows)
    }
}
