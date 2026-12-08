// swift-tools-version: 5.9
import PackageDescription
let package = Package(name: "PhoneLiveCore", platforms: [.iOS(.v16), .macOS(.v13)], products: [.library(name: "PhoneLiveCore", targets: ["PhoneLiveCore"])], targets: [.target(name: "PhoneLiveCore"), .testTarget(name: "PhoneLiveCoreTests", dependencies: ["PhoneLiveCore"])])
