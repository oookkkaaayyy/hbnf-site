import Foundation
@main struct PoseExtractCLI {
    static func main()async throws{
        let args=CommandLine.arguments
        guard (5...6).contains(args.count),args[1]=="--consent-local-review",let stride=Int(args[4]) else{print("Usage: pose-extract --consent-local-review clip.mov new-pose.json stride [3d]");throw PoseClipError.input}
        let use3D=args.count==6 && args[5]=="3d"
        let output=URL(fileURLWithPath:args[3]);guard !FileManager.default.fileExists(atPath:output.path),output.pathExtension=="json" else{throw PoseClipError.input}
        let encoder=JSONEncoder();encoder.outputFormatting=[.prettyPrinted,.sortedKeys]
        let frameCount:Int
        if use3D {
            let clip=try await PoseClipReader.extract3D(url:URL(fileURLWithPath:args[2]),consent:true,stride:stride)
            try encoder.encode(clip).write(to:output,options:.withoutOverwriting);frameCount=clip.frames.count
        } else {
            let clip=try await PoseClipReader.extract(url:URL(fileURLWithPath:args[2]),consent:true,stride:stride)
            try encoder.encode(clip).write(to:output,options:.withoutOverwriting);frameCount=clip.frames.count
        }
        print("\(frameCount) timestamped pose observations; research only; no public measurements")
    }
}
