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
