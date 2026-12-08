import Foundation
let output=CommandLine.arguments[1];try FileManager.default.createDirectory(atPath:output,withIntermediateDirectories:true)
let rate=48000.0,n=2048
for scene in SceneChoice.allCases {
    let stream=StreamMusicProcessor(),renderer=CohesiveRenderer()
    var data=Data()
    for i in 0..<120 {
        let end=Int64(n+i*800),start=end-Int64(n)
        let pcm=(0..<n).map{j -> Float in
            let t=Double(start+Int64(j))/rate,k=exp(-24*t.truncatingRemainder(dividingBy:0.5)),s=exp(-24*(t+0.5).truncatingRemainder(dividingBy:1.0)),h=exp(-65*t.truncatingRemainder(dividingBy:0.25))
            let bass=Double([82,110,98,73][Int(t/0.5)%4]),lead=Double([330,440,392,523][Int(t/0.25)%4])
            return Float(0.18*k*sin(2*Double.pi*70*t)+0.07*sin(2*Double.pi*bass*t)+0.035*sin(2*Double.pi*lead*t)+0.04*s*sin(2*Double.pi*950*t)+0.025*h*sin(2*Double.pi*5300*t))
        }
        if let frame=try stream.ingest(window:pcm,rate:rate,endSample:end){data.append(contentsOf:try renderer.frame(frame.music,attack:frame.attack,time:Double(i)/60,controls:Controls(energy:0.9,variation:0.55,motion:0.7),scene:scene))}
    }
    try data.write(to:URL(fileURLWithPath:output+"/"+scene.rawValue+".rgb"))
}
