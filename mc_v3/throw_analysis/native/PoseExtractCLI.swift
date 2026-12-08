import Foundation
@main struct PoseExtractCLI {
    static func main()async throws{
        let args=CommandLine.arguments
        guard args.count==5,args[1]=="--consent-local-review",let stride=Int(args[4]) else{print("Usage: pose-extract --consent-local-review clip.mov new-pose.json stride");throw PoseClipError.input}
        let output=URL(fileURLWithPath:args[3]);guard !FileManager.default.fileExists(atPath:output.path),output.pathExtension=="json" else{throw PoseClipError.input}
        let clip=try await PoseClipReader.extract(url:URL(fileURLWithPath:args[2]),consent:true,stride:stride)
        let encoder=JSONEncoder();encoder.outputFormatting=[.prettyPrinted,.sortedKeys];try encoder.encode(clip).write(to:output,options:.withoutOverwriting)
        print("\(clip.frames.count) timestamped pose observations; research only; no public measurements")
    }
}
