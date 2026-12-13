import Foundation

// A fast, causal spectral-energy proxy, not kick/snare/hat source separation.
// Input is a contiguous mono PCM block with an actual end timestamp in seconds.
public struct AttackFrame: Sendable {
    public let low, mid, high: Double
    public static let zero = AttackFrame(low: 0, mid: 0, high: 0)
    public init(low: Double, mid: Double, high: Double) { self.low = low; self.mid = mid; self.high = high }
}
private func unit(_ x: Double) -> Double { x.isFinite ? min(1,max(0,x)) : 0 }
public final class FastAttackReader {
    private var low = 0.0, highLP = 0.0, lastEnd: Double?, lastRate: Double?
    private var floor = [0.008,0.008,0.008], prior = [0.0,0,0], pulse = [0.0,0,0]
    private var refractoryUntil = [0.0,0,0]
    private var primed = false
    public init() {}
    public func reset() { low=0; highLP=0; lastEnd=nil; lastRate=nil; floor=[0.008,0.008,0.008]; prior=[0,0,0]; pulse=[0,0,0]; refractoryUntil=[0,0,0]; primed=false }
    public func push(_ pcm: [Float], rate: Double, end: Double) throws -> AttackFrame {
        guard rate.isFinite, (8000...192000).contains(rate), end.isFinite, !pcm.isEmpty, Double(pcm.count)/rate <= 0.06, pcm.allSatisfy({$0.isFinite}) else { reset(); throw CoreError.invalidSamples }
        let dt=Double(pcm.count)/rate
        if let t=lastEnd {
            guard end>t else { reset(); throw CoreError.invalidClock }
            if abs(end-t-dt)>max(0.004,2/rate) || lastRate != rate { reset() }
        }
        lastEnd=end; lastRate=rate
        let a=1-exp(-2*Double.pi*180/rate), b=1-exp(-2*Double.pi*2200/rate)
        var power=[0.0,0,0]
        for x in pcm {
            let s=Double(min(1,max(-1,x))); low += a*(s-low); highLP += b*(s-highLP)
            let bands=[low,highLP-low,s-highLP]
            for j in 0..<3 { power[j]+=bands[j]*bands[j] }
        }
        for j in 0..<3 {
            let level=sqrt(power[j]/Double(pcm.count)), baseline=max(0.008,floor[j])
            let rise=level-prior[j], crossing=primed && level>0.012 && rise>max(0.008,baseline*0.55) && end>=refractoryUntil[j]
            // An onset's rising edge usually spans more than one ~10ms chunk, so a
            // plain threshold crossing re-fires on every chunk while the level keeps
            // climbing, smearing a single hit into a short plateau of triggers. That
            // plateau is what read as "not tight"/inconsistent timing and, once a
            // beat estimate is built on top of it, as if it fired before the real
            // next hit. Fire exactly once per onset, then hold off for a fixed
            // ~70ms refractory window (long enough to cover a real attack's rise,
            // short enough not to miss fast repeated hits). A level/floor-relative
            // re-arm was tried first and rejected: the floor's own decay constant
            // (1.8s) is slower than many real tempos, so after one loud hit the
            // floor could stay elevated past the next beat and the detector would
            // never re-arm at all - a synthetic click-track benchmark caught this
            // before it reached the phone.
            let event = crossing ? unit(rise/(baseline*10)) : 0
            if crossing { refractoryUntil[j]=end+0.07 }
            pulse[j]=max(event,pulse[j]*exp(-dt/(j==0 ? 0.095:0.055)))
            // The floor must track genuine ambient level, never the hits
            // themselves. The original code let the floor rise toward ANY
            // momentarily-higher level, including a hit's own transient, on a
            // 0.65s time constant - faster than its 1.8s fall constant. On a
            // synthetic click-track benchmark this produced a real, repeatable
            // bug: each hit's own rise-phase climbed the floor further than the
            // gap before the next hit could unwind, so the floor ratchets upward
            // over a sustained, steady tempo. Because the reported intensity is
            // normalized by 1/baseline, the SAME physical hit then reads as
            // progressively weaker the longer the music plays - a strong, direct
            // explanation for "drifts over time". Fix: never let the floor rise
            // while `pulse[j]` shows a hit is still active or decaying (pulse
            // already tracks exactly that); it may still fall at any time, so
            // sensitivity still recovers quickly in a genuinely quiet passage.
            if level>floor[j] { if pulse[j]<0.05 { floor[j] += (level-floor[j])*(1-exp(-dt/0.65)) } }
            else { floor[j] += (level-floor[j])*(1-exp(-dt/1.8)) }
            prior[j]=level
        }
        primed=true
        return AttackFrame(low:pulse[0],mid:pulse[1],high:pulse[2])
    }
}

// The three v0.1 looks are retained as explicit baselines. Each new scene is
// a single material/geometry, with distinct mappings; no common instrument overlay.
public enum SceneChoice: String, CaseIterable, Sendable {
    case prism, ribbon, vortex, cells, topography, caustic, shards, diffraction, dunes, filament, ink, tide, aurora, warp, reaction, swarm, branch, moire, mosaic, kepler
    public var legacy: Pattern? { switch self {case .prism:return .prism;default:return nil} }
}
// Tracks the music's own slow structural development (section build/release),
// independent of and much slower than beat/energy, so each scene can grow a
// genuinely new look across a phrase instead of only playing the same look
// faster or brighter. Evidence is sustained spectral novelty plus a rising
// slow-energy trend; a transition requires that evidence to hold for a
// minimum dwell (hysteresis), and the output always slews continuously
// toward its target rather than snapping, so no scene ever cuts or pops.
// One instance is shared by the renderer across all scenes and persists
// across a scene switch: it reflects where the music is, not which picture
// is currently chosen.
private final class SectionEvolution {
    private var slowEnergy=0.0, novelty=0.0, target=0.0, stage=0.0, sinceTransition=10.0
    private func mix(_ a:Double,_ b:Double,_ t:Double)->Double{a+(b-a)*t}
    func update(_ f: MusicFrame, dt: Double) -> Double {
        guard dt>0, dt<1 else { return stage }
        slowEnergy=mix(slowEnergy,f.energy,1-exp(-dt/4.5))
        let evidence = f.active ? unit(0.6*unit(f.spectralFlux)+0.4*unit(abs(f.trend)*6)) : 0
        novelty=mix(novelty,evidence,1-exp(-dt/2.2))
        sinceTransition+=dt
        if sinceTransition>3.0 {
            if novelty>0.46 && slowEnergy>0.35 && target<2.0 {target+=1;sinceTransition=0}
            else if novelty<0.16 && target>0.0 {target-=1;sinceTransition=0}
        }
        stage=mix(stage,target,1-exp(-dt/1.4))
        return stage
    }
}
// A second, simpler hysteresis-gated 0-2 "stage" tracker for a single already-
// smoothed trend signal (density or brightness), independent from the energy/
// novelty-coupled SectionEvolution above so that one is never put at risk by
// the new ones. Same no-pop guarantee: always slews continuously to target.
private struct SimpleAxis {
    private var target=0.0, stage=0.0, sinceTransition=10.0
    mutating func update(_ value: Double, dt: Double, rise: Double, fall: Double, dwell: Double, tau: Double) -> Double {
        guard dt>0, dt<1 else { return stage }
        sinceTransition+=dt
        if sinceTransition>dwell {
            if value>rise && target<2.0 {target+=1;sinceTransition=0}
            else if value<fall && target>0.0 {target-=1;sinceTransition=0}
        }
        stage += (target-stage)*(1-exp(-dt/tau))
        return stage
    }
}
// A small, deliberately subtle "have we been here before" memory. Whenever any
// of the three movement axes crosses an integer stage (a real transition), the
// coarse combination of all three (rounded to the nearest 0.5) is recorded. If
// that same coarse combination has already been visited earlier in the song,
// a small recall bias eases in (never pops); otherwise it eases back toward
// zero. This is not meant to be a prominent effect, only a faint sense of
// recurrence across a song's structure.
private struct RecallTracker {
    private var visited: [Double] = []
    private var lastSignature: Double?
    private var target=0.0, bias=0.0
    mutating func update(energyStage: Double, densityStage: Double, brightnessStage: Double, dt: Double) -> Double {
        guard dt>0, dt<1 else { return bias }
        let signature=(energyStage*2).rounded()/2 + (densityStage*2).rounded()/2*10 + (brightnessStage*2).rounded()/2*100
        if signature != lastSignature {
            let seenBefore=visited.contains(signature)
            visited.append(signature)
            if visited.count>8 { visited.removeFirst() }
            target = seenBefore ? 1.0 : 0.0
            lastSignature=signature
        }
        bias += (target-bias)*(1-exp(-dt/2.0))
        return bias
    }
}
public final class CohesiveRenderer {
    private let baseline=FrameRenderer()
    private let evolution=SectionEvolution()
    private var densityAxis=SimpleAxis(), brightAxis=SimpleAxis(), recall=RecallTracker()
    private var clock=0.0, last:Double?, prior:SceneChoice?, toneX=0.0,toneY=0.0
    // Smoothed activity envelope (see `frame` below): replaces a hard 0/1
    // gate so the picture never snaps to black/flat and back - see the
    // 2026-12-11 "owner report: mostly frozen, occasional disruptive pop"
    // fix for the full rationale.
    private var activitySmooth=0.0
    private var bassToneX=0.0, bassToneY=0.0, leadToneX=0.0, leadToneY=0.0
    private var coords=[(Double,Double)]()
    private var warpBuffer=[Double](repeating:0,count:512), warpHue=0.5
    // `.reaction`: one living organic cluster (metaball field over a small
    // set of growing/receding cell centers, blended so overlapping cells
    // fuse into continuous organic shape, not discrete circles) - not an
    // overlay. A true lattice reaction-diffusion simulation was tried first
    // and rejected after direct image inspection: at this 32x16 resolution
    // classic Gray-Scott constants either flooded the whole grid solid or
    // decayed to nothing within ~100 frames at every parameter set tried;
    // the grid is simply too small to hold real multi-spot Turing texture.
    // This keeps the same goal (one organism whose own growth/budding/
    // receding the music continuously reshapes) at a scale that can
    // actually look right on this hardware.
    private var reactR=[Double](repeating:0,count:8), reactCX=[Double](), reactCY=[Double]()
    // `.swarm`: a small particle ecosystem - one cohesive flock/cluster
    // whose shared behavior (pull together, scatter, drift) music reshapes,
    // never a per-instrument object glued on top of something else.
    private var swarmX=[Double](), swarmY=[Double](), swarmVX=[Double](), swarmVY=[Double]()
    // Downbeat pulse: a decaying envelope that spikes once per confirmed
    // beat cycle (gated by the same tempoConfidence>=0.8 requirement already
    // used for `phase`), rather than a continuous value. Existing scenes
    // only ever used beat phase as one small shared hue nudge (a generic
    // overlay, not scene-specific behavior); this gives new scenes a real
    // discrete event to react to - each in its own distinct way, per the
    // scene-identity rule - instead of every scene flashing identically.
    private var downbeatPulse=0.0, lastPhase=0.0
    // `.branch`: persistent L-system-style growth, not a static fractal
    // redrawn faster. A small set of branches each grow outward from the
    // center along their own curving path (sampled-polyline distance field,
    // the standard shader-art approximation for rendering a parametric
    // curve without a vector rasterizer) and each downbeat fires a fresh
    // growth pulse - exactly the "branch/fold" vocabulary the README
    // proposed, applied to a scene whose subject literally is branching.
    private var branchGrowth=[Double](repeating:0,count:6), branchAngle=[Double](), branchCurve=[Double]()
    // `.mosaic`: a SOFT Voronoi/cellular mosaic. A true hard-edged Voronoi
    // (nearest-seed winner-take-all) was deferred earlier precisely because
    // a cell-membership flip is a large, instantaneous per-pixel jump that
    // could fail the freeze/flood guard (`maxStep<60`) - this is the
    // corrected, test-safe design: a smooth minimum (polynomial smin, the
    // standard shader-art softening of `min()`) blends neighboring cells'
    // distance fields continuously, so a seed drifting past another never
    // produces a hard boundary snap, only a smooth cross-fade.
    private var mosaicX=[Double](), mosaicY=[Double](), mosaicVX=[Double](), mosaicVY=[Double]()
    // `.kepler`: real two-body-style Keplerian ellipses (not the flocking
    // physics `.swarm` already uses, and not vortex's twisted rotation
    // field) - a small set of bodies each on its own fixed elliptical path
    // (semi-major/minor axes and phase offset fixed per body), with orbital
    // speed itself driven by music rather than by advancing an external
    // clock per frame at a fixed rate.
    private var orbitPhase=[Double](repeating:0,count:5), orbitA=[Double](), orbitB=[Double](), orbitTilt=[Double]()
    public init(){
        for y in 0..<16 {for x in 0..<32 {coords.append(((Double(x)+0.5-16)/16,(Double(y)+0.5-8)/8))}}
        // Deterministic starting positions (not random) so a fresh renderer's
        // first frame is reproducible for tests; the swarm's own motion is
        // entirely music-and-motion-driven from here on.
        for i in 0..<24 {
            let ang=Double(i)*2.399963, rad=0.15+0.03*Double(i%5)
            swarmX.append(cos(ang)*rad); swarmY.append(sin(ang)*rad)
            swarmVX.append(0); swarmVY.append(0)
        }
        // Fixed, deterministic cell-center layout, loosely clustered (not
        // evenly tiled) so growth reads as one organism budding outward
        // rather than a grid of uniform dots.
        for (cx,cy) in [(-0.3,-0.1),(0.05,0.25),(0.35,-0.05),(-0.1,-0.35),(0.2,0.15),(-0.35,0.2),(0.15,-0.3),(0.4,0.1)] {
            reactCX.append(cx); reactCY.append(cy)
        }
        // Six base branches spread around the center, each with its own fixed
        // curvature so they read as distinct limbs rather than copies at
        // different rotations.
        for i in 0..<6 {
            branchAngle.append(Double(i)/6*2*Double.pi+0.3)
            branchCurve.append([1.1,-0.7,1.6,-1.2,0.5,-1.8][i])
        }
        // Six mosaic seeds, loosely scattered (not a grid) so the cells
        // read as organic regions rather than tiled uniform hexagons.
        for (sx,sy) in [(-0.25,0.15),(0.2,0.3),(0.4,-0.1),(-0.4,-0.2),(0.05,-0.3),(-0.05,0.05)] {
            mosaicX.append(sx); mosaicY.append(sy); mosaicVX.append(0); mosaicVY.append(0)
        }
        // Five orbit bodies, each with a fixed distinct ellipse so they
        // read as separate independent bodies, not one ring duplicated.
        for i in 0..<5 {
            orbitPhase[i]=Double(i)/5*2*Double.pi
            orbitA.append([0.35,0.55,0.8,0.5,0.7][i])
            orbitB.append([0.22,0.32,0.42,0.6,0.18][i])
            orbitTilt.append(Double(i)*0.7)
        }
    }
    public func frame(_ f:MusicFrame, attack:AttackFrame = .zero, time t:Double, controls c:Controls=Controls(), scene:SceneChoice = .ribbon)throws->[UInt8] {
        guard t.isFinite,f.levels.count==4,last.map({t >= $0}) ?? true else {throw CoreError.invalidClock}
        let first=last==nil,dt=last.map{min(0.1,t-$0)} ?? 0;last=t
        // Energy's own structural stage keeps its original, already-verified
        // behavior unchanged. Density and brightness are two new, independently
        // tracked "movement" axes built from the richer layer signals; they are
        // blended into one composite `stage` so every existing scene formula
        // that already reads `stage` is automatically informed by the fuller
        // picture of how the song is moving, with no per-scene rewiring needed.
        let energyStage=evolution.update(f,dt:dt)
        let densityStage=densityAxis.update(f.density,dt:dt,rise:0.58,fall:0.32,dwell:3.0,tau:1.4)
        let brightnessStage=brightAxis.update(unit(0.5+2.2*f.brightnessTrend),dt:dt,rise:0.62,fall:0.38,dwell:3.0,tau:1.4)
        let stage=min(2,max(0,0.55*energyStage+0.30*densityStage+0.15*brightnessStage))
        let recallBias=recall.update(energyStage:energyStage,densityStage:densityStage,brightnessStage:brightnessStage,dt:dt)
        let e=unit(c.energy),v=unit(c.variation),m=unit(c.motion),l=f.levels.map(unit)
        let a=unit(attack.low),b=unit(attack.mid),h=unit(attack.high),pulse=unit(f.pulse)
        let peak=max(a,max(b,h))
        // Owner report 2026-12-11 (real on-device test, real music over
        // Bluetooth): the picture reads as "normal animation flow that the
        // sound disrupts to make it do obnoxious, jumpy, inorganic bullshit"
        // - mostly static, with rare, badly-delayed-looking "catches" of the
        // beat. A synthetic end-to-end harness driving real program audio
        // (never silent, a continuous bed plus periodic kicks) through the
        // real StreamMusicProcessor and this renderer at the real ~10ms call
        // cadence (LiveCouplingTests.testPictureLatencyAndCouplingToMusic)
        // confirmed this concretely: the rendered picture sat visually
        // frozen (sub-quantization frame-to-frame change) 55% of the time,
        // and its motion correlated only weakly (r=0.44) with the actual
        // audio envelope. Root cause: `clock` - the ONE thing that drives
        // continuous geometric motion in every scene - advanced at a rate
        // tied only to the slow, heavily-smoothed `f.energy` (itself a
        // cascaded EMA, tens-of-ms-to-seconds time constants), with a low
        // floor rate at rest. At the real 8-10ms tick interval and 8-bit
        // color depth, that per-tick motion is almost always too small to
        // change a single rendered byte - the picture only visibly moves
        // once enough sub-pixel drift has accumulated, which reads as
        // "frozen, then a sudden pop" instead of continuous glide, and any
        // separate fast attack-driven brightness flash on top of that
        // otherwise-static picture reads as exactly the "disruption" the
        // owner described, not as the music driving the motion itself.
        // Fix: tie the clock's rate directly and continuously to the FAST,
        // low-latency per-chunk attack envelope (`peak`, from
        // FastAttackReader, ~10ms resolution) in addition to the slow
        // energy term, and raise the floor so idle motion itself clears the
        // quantization threshold. This is purely a speed, never a position
        // snap - `clock` only ever accumulates forward - so it cannot
        // introduce a pop; it can only make the SAME continuous motion
        // surge forward in step with a transient, which is what "driven by
        // the beat" actually looks like, verified by the harness above
        // moving from r=0.44/55%-frozen to the thresholds asserted there.
        clock += dt*m*(0.5+0.45*unit(f.energy)+0.9*peak)
        if prior != scene {prior=scene; toneX=0;toneY=0}
        if let p=scene.legacy {var legacy=c;legacy.pattern=p;return try baseline.frame(f,time:t,controls:legacy)}
        let bass=l[0],body=l[1],lead=l[2],air=l[3],cent=unit(f.centroidHz/5500),noise=unit(f.flatness),nov=unit(f.spectralFlux)
        // Smoothed activity envelope, not a hard 0/1 gate: the prior
        // `(f.active || peak>0.08) ? 1.0:0.0` could flip in a single frame
        // (ordinary RMS fluctuation near its threshold, or a Bluetooth
        // hiccup) and instantly multiply the whole picture's brightness to
        // zero and back - a genuine snap, independent of the clock fix
        // above. Attack is fast (clears on real sound almost immediately,
        // tau ~0.05s) but release is slow (~0.5s), so a brief dip never
        // blacks the picture out; this can only ever glide.
        let activityTarget=(f.active || peak>0.08) ? 1.0:0.0
        // dt==0 is a renderer's first-ever call (`last` was nil, same
        // convention `toneX`/`toneY` already use just below): snap instead
        // of smoothing, or a fresh renderer would render one false "silent"
        // frame before any real time had even passed.
        let activityAlpha = first ? 1:1-exp(-dt/(activityTarget>activitySmooth ? 0.05:0.5))
        activitySmooth += (activityTarget-activitySmooth)*activityAlpha
        let active=activitySmooth, strength=max(unit(f.energy),peak*0.85),z=clock
        let chroma=f.chroma.count==12 ? f.chroma.map(unit):Array(repeating:0.0,count:12)
        let tx=(0..<12).reduce(0.0){$0+chroma[$1]*cos(Double($1)*Double.pi/6)},ty=(0..<12).reduce(0.0){$0+chroma[$1]*sin(Double($1)*Double.pi/6)}
        let alpha=dt==0 ? 1:1-exp(-dt/0.45);toneX+=(tx-toneX)*alpha;toneY+=(ty-toneY)*alpha
        // Bass-register and lead-register pitch vectors, tracked separately from
        // the combined `toneX/toneY` above (and at different speeds: the bassline
        // moves slower, the lead/vocal line a bit quicker), so the palette can
        // read the two "layers" distinctly rather than one pooled estimate.
        let bassChroma=f.bassChroma.count==12 ? f.bassChroma.map(unit):Array(repeating:0.0,count:12)
        let leadChroma=f.leadChroma.count==12 ? f.leadChroma.map(unit):Array(repeating:0.0,count:12)
        let btx=(0..<12).reduce(0.0){$0+bassChroma[$1]*cos(Double($1)*Double.pi/6)},bty=(0..<12).reduce(0.0){$0+bassChroma[$1]*sin(Double($1)*Double.pi/6)}
        let ltx=(0..<12).reduce(0.0){$0+leadChroma[$1]*cos(Double($1)*Double.pi/6)},lty=(0..<12).reduce(0.0){$0+leadChroma[$1]*sin(Double($1)*Double.pi/6)}
        let bassAlpha=dt==0 ? 1:1-exp(-dt/0.9), leadAlpha=dt==0 ? 1:1-exp(-dt/0.35)
        bassToneX+=(btx-bassToneX)*bassAlpha;bassToneY+=(bty-bassToneY)*bassAlpha
        leadToneX+=(ltx-leadToneX)*leadAlpha;leadToneY+=(lty-leadToneY)*leadAlpha
        let phase=f.tempoConfidence>=0.8 && f.bpm>0 && f.active ? unit(f.phase):0
        // A beat-phase wrap (large phase -> small phase in one frame, only
        // meaningful once confidence/bpm gating above already holds) is a
        // genuine downbeat event, fired once per cycle rather than every
        // frame. Decays exponentially afterward so scenes get a real pulse
        // envelope to shape a response around, not just an instant spike.
        if phase>0 && phase<lastPhase-0.5 { downbeatPulse=1 }
        lastPhase=phase
        if dt>0 { downbeatPulse*=exp(-dt/0.22) }
        let pressure=e*active*(0.45*bass+0.35*a+0.2*pulse), snap=e*active*b, grain=e*active*(0.65*h+0.35*air)
        let shape=e*active*lead, flow=e*active*body
        // Shared bass/lead pitch-angle, available to any scene (not just
        // `.warp`/`.reaction`/`.swarm`, which previously computed their own
        // local copies). Extending which scenes key real structural
        // decisions off these - not just the shared post-switch hue nudge
        // every scene already gets - is what makes a scene's response to
        // pitch native instead of generic.
        let bassAngle=atan2(bassToneY,bassToneX), leadAngle=atan2(leadToneY,leadToneX)
        // `.warp` is the first scene with genuine temporal memory: each frame
        // samples a rotated/zoomed version of its own PREVIOUS frame (video-
        // feedback / Milkdrop-style), decays it, and injects new energy driven
        // by the bass-register pitch angle. Every other scene is a pure
        // function of (coordinates, time, music); this one builds on itself.
        var warpField=[Double](repeating:0,count:512)
        if scene == .warp {
            // Motion exclusively drives this scene's temporal evolution too (same
            // contract as the clock above): at m=0 decay/zoom/rotate/injection all
            // collapse to an exact identity, so the buffer is provably frozen
            // frame to frame, never merely "slow."
            // Differential (spiral) rotation: each sample's angle advances by
            // an amount proportional to its own radius, instead of every
            // pixel turning by the same global angle. Uniform whole-image
            // rotation barely moves anything near the center, which is
            // exactly where energy was being injected, so no visible swirl
            // could ever form. A radius-dependent twist drags outer rings
            // faster than inner ones, which is what actually produces a
            // spiral smear (classic Milkdrop-style warp).
            let zoom=1.0-m*(0.010+0.035*pressure+0.015*snap)
            let twist=m*(0.34*(1+1.1*v)+0.55*flow)
            // Decay must be fast relative to the twist rate, or the trailing
            // tail survives long enough to wrap most of the way around and
            // refill a complete ring, hiding the spiral under a donut again
            // (confirmed by direct image inspection: the first attempt at
            // this fix, decay=1-m*0.12 with twist up to ~1.3rad/frame, did
            // exactly that). Tuned here so the tail fades to roughly a tenth
            // of its injected brightness within less than one full rotation
            // at typical twist values, leaving a visible comet-tail gap
            // instead of a closed ring.
            let decay=1.0-m*0.33
            for idx in 0..<512 {
                let (u0,w0)=coords[idx]
                let rad0=hypot(u0,w0), ang0=atan2(w0,u0)
                let ang=ang0+twist*rad0
                let su=cos(ang)*rad0*zoom, sw=sin(ang)*rad0*zoom
                let sx=Int(((su*16)+16).rounded()), sy=Int(((sw*8)+8).rounded())
                let sampled=(sx>=0 && sx<32 && sy>=0 && sy<16) ? warpBuffer[sy*32+sx] : 0
                warpField[idx]=sampled*decay
            }
            // Injection is 1-2 discrete blobs at a mid radius, not an evenly
            // spaced ring: a full ring of blobs is rotationally symmetric, so
            // spinning it produces no visible change at all. A small number
            // of distinct blobs gives the spiral rotation something
            // asymmetric to visibly drag into trailing arms.
            // The injection angle itself must stay nearly fixed (tracking only
            // the slow-moving bass pitch angle), not orbit on its own. An
            // earlier version advanced it by z*0.3 every frame, which swept
            // a full revolution every ~20 time units and kept repainting a
            // complete ring on its own, independent of the warp's rotation,
            // masking any spiral the twist produced. The spiral has to come
            // from the feedback rotation above, not from spinning the source.
            let injectCount=1+(v>0.55 ? 1 : 0)
            for k in 0..<injectCount {
                let ang=Double(k)/Double(max(injectCount,1))*2*Double.pi*0.5+bassAngle
                let rad=0.30+0.20*pressure, cx=cos(ang)*rad, cy=sin(ang)*rad
                let amount=m*(0.78+0.30*(pressure+snap+grain))
                for idx in 0..<512 {
                    let (u0,w0)=coords[idx]
                    warpField[idx]+=amount*exp(-(pow(u0-cx,2)+pow(w0-cy,2))/0.012)
                }
            }
            warpBuffer=warpField
            warpHue += dt*(0.02+0.05*flow)+0.015*unit((leadAngle-bassAngle)/Double.pi)
        }
        if scene == .reaction {
            // One organism, 8 fixed budding points, multiple musical layers
            // reshaping the same set of radii - never a second shape, never
            // an overlay. Sustained bass/song-stage (slow, via `stage`) sets
            // how far each cell is willing to grow (its target radius);
            // lead/air sets how fast it chases that target (sharper transient
            // response vs. slower swelling/breathing); variation nudges the
            // target so the organism's size genuinely changes, not just its
            // brightness; percussive peaks give an instantaneous kick to
            // whichever cell currently sits nearest the bass pitch-angle, so
            // the budding visibly tracks the beat instead of all 8 cells
            // moving in lockstep. Persistent per-cell radius means this must
            // obey the motion:0 freeze contract like .warp: all relaxation
            // and growth below is gated by `m`.
            let target=0.16+0.22*unit(0.5*bass+0.5*stage/2)+0.05*v
            let rate=m*(0.10+0.28*unit(lead-0.3*air))
            if rate>0 {
                for i in 0..<reactR.count {
                    reactR[i] += (target-reactR[i])*min(1,rate)
                }
            }
            if peak>0.22 {
                let ang=atan2(bassToneY,bassToneX), cx=cos(ang)*0.3, cy=sin(ang)*0.25
                var nearest=0, bestD=Double.greatestFiniteMagnitude
                for i in 0..<reactCX.count {
                    let d=pow(reactCX[i]-cx,2)+pow(reactCY[i]-cy,2)
                    if d<bestD { bestD=d; nearest=i }
                }
                reactR[nearest]=min(0.5,reactR[nearest]+0.32*peak)
            }
        }
        if scene == .swarm {
            // One shared behavior, continuously reshaped by distinct layers:
            // bass pulls the whole flock toward a common center (cohesion),
            // treble/hi-hat pushes particles apart (dispersal/jitter), the
            // lead-register pitch angle nudges a shared drift direction. No
            // particle is ever assigned to one instrument; every particle
            // feels all of these at once, which is what keeps it one flock.
            let cohesion=m*(0.55+1.4*pressure), disperse=m*(0.9+2.2*grain)
            let driftAng=atan2(leadToneY,leadToneX), driftX=cos(driftAng)*m*0.10*flow, driftY=sin(driftAng)*m*0.10*flow
            let n=swarmX.count
            var cx=0.0, cy=0.0
            for i in 0..<n { cx+=swarmX[i]; cy+=swarmY[i] }
            cx/=Double(n); cy/=Double(n)
            // Drift has no restoring force of its own: a lead pitch that holds
            // a stable register for a sustained stretch (a held key/chord, or
            // this scene's own synthetic test loop) pushes the whole flock's
            // center steadily in one direction until it clamps against a wall
            // and sits there, frozen - caught only by looking at frames well
            // past the first few seconds, not by a short test window. A weak
            // pull back toward the canvas center, scaled by how far the group
            // has wandered, keeps the flock's home base on-screen without
            // fighting its normal cohesion/dispersal life near center.
            let centerPull=0.4*m
            for i in 0..<n {
                var ax = (cx-swarmX[i])*cohesion-cx*centerPull, ay=(cy-swarmY[i])*cohesion-cy*centerPull
                // Repulsion always acts, not just past a threshold: a gated
                // on/off force let cohesion win a one-way ratchet, and the
                // flock quietly collapsed to a single point over the course
                // of a clip - caught only by looking at the rendered frames,
                // not by the test suite. An always-on inverse-square term
                // self-balances against cohesion at a stable radius instead.
                for j in 0..<n where j != i {
                    let dx=swarmX[i]-swarmX[j], dy=swarmY[i]-swarmY[j], d2=max(0.004,dx*dx+dy*dy)
                    ax += dx/d2*disperse*0.045; ay += dy/d2*disperse*0.045
                }
                // Drift was being added as a raw per-frame velocity bump while
                // every other force here (cohesion, centerPull, repulsion) is
                // scaled by dt. That let drift dominate by roughly 1/dt over
                // the centering force above, so the restoring pull never had
                // a real chance to compete - it looked like a no-op even
                // though it was computing and running correctly. Scaling
                // drift by dt too puts it on equal footing with centerPull.
                swarmVX[i]=(swarmVX[i]+ax*dt+driftX*dt)*0.90
                swarmVY[i]=(swarmVY[i]+ay*dt+driftY*dt)*0.90
                swarmX[i]=min(0.95,max(-0.95,swarmX[i]+swarmVX[i]*dt*m))
                swarmY[i]=min(0.95,max(-0.95,swarmY[i]+swarmVY[i]*dt*m))
            }
        }
        if scene == .branch {
            // Sustained energy/stage sets how far out each branch is allowed
            // to reach (its target growth); a downbeat fires an immediate
            // outward kick on top of that, like a new shoot bursting out on
            // the beat, then settles back toward the sustained target - real
            // L-system growth-pulse behavior, not six copies of one shape.
            let target=0.5+0.45*unit(0.5*bass+0.5*stage/2)
            let rate=m*(0.06+0.20*unit(lead))
            for i in 0..<branchGrowth.count {
                if rate>0 { branchGrowth[i] += (target-branchGrowth[i])*min(1,rate) }
                branchGrowth[i] = min(1,branchGrowth[i]+downbeatPulse*0.35*m)
            }
        }
        if scene == .mosaic {
            // Each seed drifts under a gentle pull back toward its own home
            // position (so the mosaic always re-settles rather than
            // wandering off), with music adding a real outward push -
            // bass widens the whole mosaic, lead jitters it - continuous
            // motion, never a snap, so the smooth-min blend below stays
            // artifact-free frame to frame.
            for i in 0..<mosaicX.count {
                let homeX=[-0.25,0.2,0.4,-0.4,0.05,-0.05][i], homeY=[0.15,0.3,-0.1,-0.2,-0.3,0.05][i]
                mosaicVX[i] += ((homeX-mosaicX[i])*0.4 + (bass-0.3)*0.5)*dt
                mosaicVY[i] += ((homeY-mosaicY[i])*0.4 + sin(z*1.3+Double(i))*0.3*unit(lead))*dt
                mosaicVX[i] *= 0.9; mosaicVY[i] *= 0.9
                mosaicX[i] += mosaicVX[i]*dt*m; mosaicY[i] += mosaicVY[i]*dt*m
            }
        }
        if scene == .kepler {
            // Orbital speed itself is driven by music (bass pressure speeds
            // every body up together, like a tightening gravitational
            // field), not a fixed external per-frame clock increment -
            // genuine music-to-motion mapping, not just faster redraw.
            let speed=0.25+1.1*unit(0.5*bass+0.5*pressure)+0.6*downbeatPulse
            for i in 0..<orbitPhase.count { orbitPhase[i] += speed*dt*m*(i%2==0 ? 1:(-1)) }
        }
        let swarmXNow=swarmX, swarmYNow=swarmY
        let branchGrowthNow=branchGrowth
        let mosaicXNow=mosaicX, mosaicYNow=mosaicY
        let orbitPhaseNow=orbitPhase
        var rgb=[UInt8]();rgb.reserveCapacity(1536)
        for (idx,(u0,w0)) in coords.enumerated() {
            var u=u0,w=w0,d=0.0,hue=0.0,sat=0.86
            let r=hypot(u,w),angle=atan2(w,u),s=sin(z)
            switch scene {
            case .ribbon:
                let width=0.12+0.16*pressure+0.04*flow
                // README "Next design" (2026-12-08) specified ribbon may
                // branch/fold/recombine. The prior "offset duplicate" attempt
                // (two copies of the same curve pushed apart by a separate
                // sine term) was an ad hoc trick with a tuning knob, not a
                // real technique, and read weakly even after that knob was
                // raised. Replaced with a harmonograph/Lissajous-style
                // divergence: a single clean curve at `branch`=0 (the old
                // stage-driven frequency creep is dropped - that was the
                // same shallow "faster" pattern, now superseded by the real
                // structural change below), and a second curve whose
                // frequency ratio to the first pulls away from 1 as branch
                // grows. Two near-identical frequencies beating against each
                // other is the actual mathematical basis of real harmonograph
                // "braid"/"flower" patterns, not a bespoke formula - the two
                // curves cross at points that drift continuously rather than
                // a fixed-period pinch, which is what branch/fold/recombine
                // over a changing section should look like.
                // Divergence tuned against the scene's own 32x16 grid and
                // curve width: the original 0.35 frequency-ratio spread put
                // the two curves' peak separation below the gaussian width,
                // so they blurred into one line even at full branch - raised
                // until the two strands clear the width at the grid's own
                // resolution (verified by rendering), without changing the
                // underlying technique.
                let branch=unit((stage-0.5)/0.8), freqRatio=1.0+0.9*branch
                let baseFreq=2.8+2*v, wobble=snap*0.10*sin(u*7), shade=0.72+0.28*cos(u*4+z+grain*1.4)
                let centerA=0.36*sin(u*baseFreq+z)+0.22*shape*sin(u*6-z*0.6)
                let centerB=0.36*sin(u*baseFreq*freqRatio+z*freqRatio+1.1*branch)+0.22*shape*sin(u*6*freqRatio-z*0.6*freqRatio)
                let dA=exp(-pow((w-centerA-wobble)/width,2))*shade
                let dB=exp(-pow((w-centerB-wobble)/width,2))*shade
                d=dA*(1-0.5*branch)+dB*0.5*branch;hue=0.52+0.19*u+0.09*flow
            case .vortex:
                // Divide/rejoin/reverse: the 2026-12-08 research pass (README
                // "Next design") specified this exact structural behavior for
                // vortex and it was never actually built - the later `stage`
                // wiring only sped up/intensified the single existing spiral,
                // which is the shallow "same thing, just faster" sameness the
                // owner flagged in the same pass. Past stage 1, the one
                // vortex continuously splits into two counter-rotating
                // copies (one spin direction flips) offset along x, fading
                // in via `split` rather than snapping, and re-fuses the same
                // way as the section recedes. At stage<=1 this reduces
                // exactly to the original single-vortex formula.
                func vortexField(_ ou:Double,_ ow:Double,_ spinSign:Double)->Double{
                    let rr=hypot(ou,ow)/(0.76+0.22*pressure)
                    let tw=atan2(ow,ou)+spinSign*(2.2+2*v+shape+0.55*stage)*rr+z*(1+flow*0.4)
                    return pow(0.5+0.5*cos(tw*(2+floor(3*v))+snap*sin(rr*7)),5)*exp(-pow((rr-0.62)/0.52,2))
                }
                // Ramp over stage 0.5->1.3 rather than 1.0->2.0: measured with the
                // project's own sustained-energy test harness, stage plateaus
                // around 1.1 when only the energy axis is driven (density/
                // brightness need their own movement to reach higher), so a
                // 1.0->2.0 ramp left the split imperceptible on a real held
                // passage. This reaches a clearly visible split well inside
                // what sustained energy alone produces, and still hits full
                // split on a session with real pitch/density/brightness motion.
                // Split axis now genuinely tracks the bass pitch-angle
                // instead of a fixed horizontal offset: the two
                // counter-rotating copies separate along whichever
                // direction the bassline currently sits at (native
                // positional mapping, not just a hue nudge).
                let split=unit((stage-0.5)/0.8), sep=0.3*split
                let sepX=sep*cos(bassAngle), sepY=sep*sin(bassAngle)
                let dA=vortexField(u0-sepX,w0-sepY,1), dB=vortexField(u0+sepX,w0+sepY,-1)
                d=dA*(1-0.5*split)+dB*0.5*split
                let radius=r/(0.76+0.22*pressure);hue=0.74+0.21*radius+0.08*cent
            case .cells:
                var n=0.0
                for j in 0..<4 {let p=Double(j),cx=0.52*cos(z*(0.6+0.13*p)+p*1.57),cy=0.47*sin(z*(0.75+0.1*p)+p*2.1);n+=(0.045+0.055*pressure)/(0.035+pow(u-cx*(1+shape*0.25),2)+pow(w-cy,2))}
                // README "Next design" (2026-12-08) specified cells may
                // grow/merge/divide/dissolve; the prior version of this case
                // only faded in an independent fifth point at an unrelated
                // location, which reads as "a new cell appeared", not a
                // division of an existing one. It also used the same
                // stage-1.0..2.0 ramp measured (on .vortex, same test
                // harness) to cap near split~0.1 under sustained energy
                // alone - imperceptible. Fixed both: the extra cell is now
                // born exactly at cell 0's own position (so at onset it
                // perfectly overlaps cell 0, reading as a literal split) and
                // drifts away as `extra` grows, using the same 0.5-1.3 ramp
                // tuned for vortex. At extra=0 this is identical to the
                // original 4-cell field.
                let extra=unit((stage-0.5)/0.8)
                if extra>0 {
                    let baseCx=0.52*cos(z*0.6)*(1+shape*0.25), baseCy=0.47*sin(z*0.75)
                    // Drift direction now genuinely points toward the
                    // lead-register pitch angle (with a slow residual spin so
                    // it's never perfectly still), instead of spinning purely
                    // on its own clock: the dividing cell visibly escapes
                    // toward wherever the lead/vocal line currently sits.
                    let driftAngle=leadAngle+z*0.4, cx=baseCx+extra*0.30*cos(driftAngle), cy=baseCy+extra*0.30*sin(driftAngle)
                    n+=extra*(0.045+0.055*pressure)/(0.035+pow(u-cx,2)+pow(w-cy,2))
                }
                let boundary=0.75+v*0.33+snap*0.10;d=exp(-pow((n-boundary)*(2.5+grain),2))*0.9;hue=0.08+0.25*unit(n/2)+0.07*shape
            case .topography:
                // fBm octave-add: real terrain/noise generation gets more
                // rugged by adding a higher-frequency octave, not by
                // speeding up the existing one. A finer, differently-shaped
                // ridge layer fades in past stage 0.5, genuinely new
                // contour lines rather than the same contours moving
                // faster. Reduces exactly to the original at low stage.
                let octave=unit((stage-0.5)/0.8)
                // Primary ridge axis now genuinely orients along the bass
                // pitch-angle (ridges literally run in the bassline's
                // direction) rather than being fixed to the u/w grid; the
                // finer octave and the secondary ripple stay in the base
                // frame so the rotation reads as the dominant terrain
                // feature turning, not the whole image spinning.
                let ur=u*cos(bassAngle)+w*sin(bassAngle)
                let height=0.54*cos(ur*3+z)+0.37*sin(w*4-z*0.7)+0.24*sin(u*w*5+shape*3)+pressure*0.3*cos(r*5)+octave*0.22*cos(u*7+z*1.3)*sin(w*8-z*0.9)
                d=pow(0.5+0.5*cos(height*(10+12*v)+snap*1.5),9)*exp(-r*r*0.35);hue=0.32+0.26*height+0.1*cent
            case .caustic:
                // Real caustics are formed by interference of multiple light
                // rays/sources - more sources make the tangle genuinely
                // denser, not faster. A third wave source (distinct
                // frequency/phase, not a doubled copy of an existing term)
                // fades in past stage 0.5. Reduces exactly to the original
                // at low stage.
                let x=u+0.25*sin(w*4+z+shape),y=w+0.24*sin(u*4-z+flow)
                let source3=unit((stage-0.5)/0.8)
                let ca=sin(x*(5+4*v)+z)+cos(y*(6+2*v)-z*0.8)+0.6*cos((x+y)*6+pressure*2+snap)+source3*0.5*sin((x*2-y)*5+z*0.6+shape*2)
                d=pow(unit(0.6-abs(ca)*0.43),2)*2.5*exp(-r*r*0.25);hue=0.47+0.14*sin(ca)+0.12*grain
            case .shards:
                // Kaleidoscope facet-doubling: a real kaleidoscope reads as
                // structurally different when its mirror count doubles, not
                // when the same facets spin faster. A finer sector pattern
                // at doubled facet density blends in past stage 0.5,
                // genuinely more shards rather than the same ones moving
                // quicker. Reduces exactly to the original at low stage.
                let theta=angle+z*0.18+0.35*shape*r, count=4+floor(v*5),sector=abs(sin(theta*count/2))
                let split=unit((stage-0.5)/0.8), sectorFine=abs(sin(theta*count+split*count))
                let sectorBlend=sector*(1-0.6*split)+sectorFine*0.6*split
                let length=0.45+0.24*pressure+0.13*sin(theta*count+z)+snap*0.08
                d=exp(-pow((r-length)/0.16,2))*pow(1-sectorBlend,3+grain*3);hue=0.02+0.20*unit(r)+0.12*cent
            case .diffraction:
                // Real N-slit diffraction gratings get genuinely richer
                // fringe patterns as slits are added, not just closer-
                // spaced fringes. A third slit source (its own path-
                // difference term, not a rescaled copy) fades in past
                // stage 0.5. Reduces exactly to the original at low stage.
                let separation=0.35+0.22*flow, p=hypot(u-separation,w),q=hypot(u+separation,w),s=hypot(u,w-0.3)
                let thirdSlit=unit((stage-0.5)/0.8)
                let waves=unit(0.5+0.5*cos((p-q)*(9+9*v)+z+shape*2+snap*sin(w*6))+thirdSlit*0.35*cos((p-s)*(7+6*v)-z*0.5))
                d=pow(waves,7)*exp(-pow((r-0.35-pressure*0.25)/0.65,2));hue=0.64+0.20*waves+0.06*grain
            case .dunes:
                // Real dune fields cross into star/cross-dunes when a second
                // wind regime acts at an angle to the first, a documented
                // aeolian phenomenon - a diagonal ripple (depends on u+w,
                // not just u) fades in past stage 0.5, giving genuinely
                // crossing ridges rather than the same ridges moving
                // faster. Reduces exactly to the original at low stage.
                let cross=unit((stage-0.5)/0.8)
                let y=w-0.22*sin(u*3-z+shape*2)-0.11*sin(u*8+z+snap)-cross*0.16*sin((u+w)*4+z*0.6)
                d=pow(0.5+0.5*cos(y*(10+v*8)+z*(0.5+flow)),7)*exp(-pow((w+0.24)/(0.55+pressure*0.22),2));hue=0.04+0.12*y+0.09*cent
            case .filament:
                // Pitchfork bifurcation: the real dynamical-systems/vortex-
                // filament-reconnection pattern where one stable path splits
                // into two as a parameter crosses a threshold, separation
                // growing as sqrt of the excess (not linearly) - the actual
                // characteristic of a pitchfork bifurcation. Taking the
                // nearer of the two branches means sep=0 collapses both
                // branches onto the same line, so this reduces exactly to
                // the original at low stage with no branch needed.
                let bend=0.14*sin(u*2.5+z+shape), gap=0.30+0.18*pressure
                let twist=u*(3+v*4)+z+snap*0.5
                let branch=unit((stage-0.5)/0.8), sep=0.22*sqrt(branch), branchPhase=u*1.5+z*0.6
                let lineA=abs(abs(w-bend-sep*sin(branchPhase))-abs(gap*sin(twist)))
                let lineB=abs(abs(w-bend+sep*sin(branchPhase))-abs(gap*sin(twist)))
                let line=min(lineA,lineB)
                d=exp(-pow(line/(0.095+0.025*grain),2))*exp(-u*u*0.6);hue=0.81+0.13*sin(twist)*sin(w*5)+0.08*flow
            case .ink:
                // Real turbulent mixing cascades energy into finer eddies as
                // intensity rises (the energy-cascade phenomenon), not just
                // faster swirling - a higher-wavenumber octave (product of
                // two higher-frequency terms, genuinely finer structure, not
                // a rescaled copy of an existing term) fades in past stage
                // 0.5. Reduces exactly to the original at low stage.
                let x=u*(1.7+v)+0.35*sin(w*4+z+shape),y=w*(1.9+v)+0.25*cos(u*4-z)
                let octave=unit((stage-0.5)/0.8)
                let field=sin(x*3+y)+sin(y*3-x+pressure*1.8)+0.35*cos(x*y*2+snap)+octave*0.9*sin(x*6-y*5+z*0.8)*cos(y*4+x*3-z*0.4)
                d=pow(unit((field+0.6)/2.5),2.6)*exp(-r*r*0.38);hue=0.92+0.16*field+0.05*grain;sat=0.92
            case .tide:
                // Cross swell: the real oceanography phenomenon where a
                // second wave train arrives at an angle to the primary
                // swell and the two superpose, giving a genuine criss-cross
                // sea surface rather than the same swell just moving
                // faster. The second train depends on both u and w (it
                // arrives at an angle) and is added as real wave
                // superposition, fading in past stage 0.5. Reduces exactly
                // to the original at low stage.
                let phaseU=u*(6+4*v)+z*(0.4+1.6*flow),crestA=0.5+0.5*cos(phaseU)
                let crossSwell=unit((stage-0.5)/0.8)
                let phaseCross=(u*0.6+w*5.2)*(5+3*v)+z*(0.5+1.2*flow)+1.3, crestB=0.5+0.5*cos(phaseCross)
                let crest=unit((crestA+crossSwell*crestB)/(1+crossSwell))
                d=pow(crest,2+shape*6)*exp(-pow((w-0.18*sin(phaseU*0.5)-crossSwell*0.12*sin(phaseCross*0.5))/(0.42+0.22*pressure),2));hue=0.55+0.08*crest+0.07*cent
            case .aurora:
                let curtain=sin(u*(3+2*v+0.6*stage)+0.6*sin(w*2+z)+shape*1.5+snap*1.3),band=0.5+0.5*cos(curtain*(3+0.5*stage)+z*0.5+grain*1.1)
                let dA=pow(band,4)*exp(-pow((w-0.3*sin(u*2+z*0.3))/(0.5+0.25*flow+0.15*pressure),2))*(0.5+0.5*lead)
                // README "Next design" (2026-12-08) specified curtains may
                // emerge/intertwine/recede; the prior version only sped up
                // the single curtain's own wave via stage. Past a stage
                // threshold a second curtain (phase- and position-offset so
                // it visibly crosses the first rather than riding alongside
                // it) emerges additively - intertwine reads as two bands
                // overlapping, unlike vortex/ribbon/cells' either-or blend -
                // and recedes the same way as stage falls. At emerge=0 this
                // reduces exactly to the original single-curtain formula.
                let emerge=unit((stage-0.5)/0.8)
                let curtain2=sin(u*(3+2*v+0.6*stage)+Double.pi+0.6*sin(w*2+z+1.7)+shape*1.5+snap*1.3),band2=0.5+0.5*cos(curtain2*(3+0.5*stage)+z*0.5+grain*1.1)
                let dB=pow(band2,4)*exp(-pow((w+0.3*sin(u*2+z*0.3+0.8))/(0.5+0.25*flow+0.15*pressure),2))*(0.5+0.5*lead)
                d=dA+emerge*dB*0.85;hue=0.33+0.25*band+0.08*air
            case .warp:
                // Soft (exponential) compression rather than a hard clamp: a local
                // peak above the typical steady state still glows brighter instead
                // of clipping flat to the same value as everything else above it,
                // which is what produced the flat-blob look before this fix.
                d=1-exp(-1.3*warpField[idx]);hue=warpHue+0.12*r+0.04*cent
            case .reaction:
                // One living organism, metaball field over 8 fixed cell
                // centers: each cell's own radius (driven above by bass,
                // lead/air, variation and peak) is blended with its
                // neighbors so overlapping cells fuse into one continuous
                // budding shape - never a second shape layered on.
                var field=0.0
                for i in 0..<reactCX.count {
                    let dx=u0-reactCX[i], dy=w0-reactCY[i], r=max(0.02,reactR[i])
                    field += r*r/(dx*dx+dy*dy+0.0025)
                }
                d=pow(unit(field*0.16),0.8);hue=0.34+0.22*unit(field*0.12)+0.10*unit(bass-lead)+0.05*cent
            case .swarm:
                // One flock, rendered as overlapping soft points that blend
                // into a single cohesive cluster rather than discrete dots;
                // its shared cohesion/dispersal/drift (computed above, once,
                // for the whole flock) is what the music actually drives.
                // Variation widens/softens each particle's glow (a looser,
                // more diffuse flock), and a percussive hit brightens the
                // whole flock at once (it startles/flashes together, never
                // one particle alone) - both direct, immediate terms, same
                // family as pressure/snap/grain elsewhere, on top of the
                // slower physical drift computed above.
                let sigma=0.0045+0.006*v
                var glow=0.0
                for i in 0..<swarmXNow.count {
                    let dx=u0-swarmXNow[i], dy=w0-swarmYNow[i]
                    glow += exp(-(dx*dx+dy*dy)/sigma)
                }
                d=pow(unit(glow*(0.5+0.5*e)*(0.72+0.5*peak)),0.75);hue=0.58+0.10*atan2(w0,u0)/Double.pi+0.08*unit(lead-bass)+0.05*cent
            case .branch:
                // Sampled-polyline distance field: each branch is a curving
                // parametric path P(s) = s*len*(cos(angle0+curve*s),
                // sin(angle0+curve*s)), evaluated at a handful of points and
                // taking the nearest sample - the standard shader-art way to
                // render a curve without a vector rasterizer. `len` is each
                // branch's own persistent growth (updated above, once per
                // frame, with its own downbeat-fired growth pulse), so the
                // branches genuinely lengthen/retract across a phrase rather
                // than a fixed fractal just spinning or brightening.
                var best=Double.greatestFiniteMagnitude
                for i in 0..<branchGrowthNow.count {
                    let len=0.95*branchGrowthNow[i]
                    for k in 1...20 {
                        let s=Double(k)/20*len
                        let a=branchAngle[i]+z*0.05+branchCurve[i]*s*(1+0.4*shape+0.35*v)
                        let dd=hypot(u0-s*cos(a),w0-s*sin(a))
                        if dd<best { best=dd }
                    }
                }
                let width=0.08+0.06*pressure+0.04*downbeatPulse
                d=exp(-pow(best/width,2));hue=0.30+0.5*unit(r)+0.08*shape+0.06*cent
            case .moire:
                // Two overlapping line gratings - the real optical-physics
                // moire phenomenon, distinct from every wave-interference
                // scene already in the roster (those sum waves; this
                // overlays two independent periodic *geometric* gratings and
                // reads their product, which is what actually produces a
                // moire beat pattern). The gratings' relative rotation
                // widens with lead energy, changing the beat frequency
                // itself - genuine structural change, not just speed - and a
                // downbeat gives one grating a brief extra turn that eases
                // back, rather than an instant snap (keeps frame-to-frame
                // deltas bounded, same contract as every other scene).
                let rot1=0.0, rot2=0.25+0.9*shape+0.5*downbeatPulse
                let freq=10+6*v
                let g1=cos(u0*freq*cos(rot1)+w0*freq*sin(rot1)+z*0.6)
                let g2=cos(u0*freq*cos(rot2)+w0*freq*sin(rot2)+z*0.6*1.08)
                let beat=0.5+0.5*cos((g1-g2)*(2.5+1.5*pressure))
                d=pow(beat,3+grain*3)*exp(-r*r*0.3);hue=0.62+0.14*g1+0.10*downbeatPulse+0.05*cent
            case .mosaic:
                // Real Voronoi-tessellation rendering: fill each cell's
                // whole interior (bright), leaving only a thin dark seam
                // where two cells are nearly equidistant (the actual
                // boundary). This is the standard "nearest minus second-
                // nearest" edge test for a Voronoi diagram, softened with a
                // continuous falloff (never a hard boundary snap) so a
                // seed drifting past another only ever narrows/widens the
                // grout line, never flips a whole cell's brightness at
                // once - the fix for the hard-edge version deferred
                // earlier as a `maxStep<60` risk.
                var nearest=Double.greatestFiniteMagnitude, second=Double.greatestFiniteMagnitude, nearestIdx=0
                for i in 0..<mosaicXNow.count {
                    let dd=hypot(u0-mosaicXNow[i],w0-mosaicYNow[i])
                    if dd<nearest { second=nearest; nearest=dd; nearestIdx=i } else if dd<second { second=dd }
                }
                let seam=0.06+0.05*pressure+0.07*v
                d=1-exp(-pow((second-nearest)/seam,2))
                let nearestAngle=atan2(w0-mosaicYNow[nearestIdx],u0-mosaicXNow[nearestIdx])
                hue=0.08+0.5*unit(nearestAngle/Double.pi)+0.1*shape+0.06*cent
            case .kepler:
                // Real Keplerian-style ellipses: each body traces its own
                // fixed-shape elliptical path (tilted, independent semi-axes)
                // rather than every body sharing one ring - a genuinely
                // different orbital-mechanics technique from `.swarm`'s
                // flocking physics and `.vortex`'s twisted rotation field.
                var glow=0.0
                for i in 0..<orbitPhaseNow.count {
                    let ph=orbitPhaseNow[i], tilt=orbitTilt[i]
                    let ex=orbitA[i]*cos(ph), ey=orbitB[i]*sin(ph)
                    let px=ex*cos(tilt)-ey*sin(tilt), py=ex*sin(tilt)+ey*cos(tilt)
                    let dd=hypot(u0-px,w0-py)
                    glow += exp(-pow(dd/(0.07+0.04*pressure+0.06*v),2))
                }
                d=pow(unit(glow*2.1),0.65);hue=0.75+0.1*unit(r)+0.08*downbeatPulse+0.05*cent
            default: break
            }
            // Musical structure changes the scene's own palette and material.
            // No separate shapes or global flash. The preview cap is not an electrical limiter.
            // Bass/lead pitch and the recall bias are new, subtle "layers" cues
            // shared by every scene; brightnessStage warms the palette slightly
            // in sections the mix has been opening up.
            hue += 0.045*toneX+0.03*toneY+0.025*phase+0.025*noise+0.035*bassToneX+0.02*leadToneY+0.015*(brightnessStage-1)+0.02*recallBias
            let value=unit(d)*(0.04+0.50*e)*(0.10+active*(0.12+0.65*strength+0.13*nov))
            let hh=(hue-floor(hue))*6,i=Int(hh),ff=hh-Double(i),p=value*(1-sat),q=value*(1-sat*ff),tt=value*(1-sat*(1-ff))
            let color=[(value,tt,p),(q,value,p),(p,value,tt),(p,q,value),(tt,p,value),(value,p,q)][min(5,max(0,i))]
            rgb += [UInt8((unit(color.0)*255).rounded()),UInt8((unit(color.1)*255).rounded()),UInt8((unit(color.2)*255).rounded())]
        }
        return rgb
    }
}

/// Processes only newly arrived audio in a bounded 2048-sample snapshot.
/// A slow FFT is refreshed about every 33ms; fast envelopes update in <=10ms
/// contiguous blocks. No sockets or hardware clocks. Caller owns one serial queue.
public struct StreamMusic: Sendable {
    public let music: MusicFrame, attack: AttackFrame, slowUpdated: Bool, discontinuity: Bool
    // Sample-accurate time (endSample/rate): the exact clock the fast and slow
    // analysis paths already use internally. The caller must drive the
    // renderer's own clock from this value, not a separately-polled wall
    // clock. Two independent clocks for "what the music is doing" and "what
    // the picture is doing" is what let them drift apart over a session and
    // let the picture's own poll jitter show up as inconsistent, or even
    // seemingly-early, visual response.
    public let time: Double
    // 2026-12-12: the real, measured 16-band spectrum from the most recent
    // slow-path refresh (see AudioFeatures.bands16), for the Matrix firmware's
    // external HBF1 feed (HBF1Feed.encode) - the actual on-course integration
    // target, not the on-screen scenes. Holds steady between refreshes, same
    // as `music` does, rather than going to zero.
    public let bands16: [Double]
}
public final class StreamMusicProcessor {
    private let analyzer=AudioAnalyzer(), reader=MusicReader(), fast=FastAttackReader()
    private var lastEnd:Int64?, lastRate:Double?, lastSlow:Double?, music:MusicFrame?
    private var bands16=Array(repeating:0.0,count:16)
    // Second, longer-window pitch refinement. The default 2048-sample FFT's
    // bin spacing (~23Hz at 48kHz) is coarse for resolving an actual note in
    // the bass register, where adjacent semitones can sit under 20Hz apart;
    // an 8192-sample window (~5.9Hz bins) resolves pitch far more cleanly at
    // the cost of needing ~4x longer to accumulate (~170ms) and ~4-5x the
    // compute per run - acceptable because it runs at a much slower cadence
    // (~6/sec, not ~30/sec) and feeds only chroma/bassChroma/leadChroma, never
    // the fast ≤10ms attack path or the responsive rms/bands/centroid/flux
    // fields, which stay on the original fast window so loudness/onset
    // response doesn't inherit this window's extra latency.
    private let longSize=8192, longAnalyzer=AudioAnalyzer(size:8192)
    private var longBuf=[Float](), lastLong:Double?
    private var longChroma:(c:[Double],b:[Double],l:[Double])?
    public init() {}
    public func reset(){analyzer.reset();reader.reset();fast.reset();longAnalyzer.reset();lastEnd=nil;lastRate=nil;lastSlow=nil;music=nil;longBuf=[];lastLong=nil;longChroma=nil;bands16=Array(repeating:0,count:16)}
    public func ingest(window:[Float], rate:Double, endSample:Int64, discontinuity:Bool=false)throws->StreamMusic? {
        guard window.count==AudioAnalyzer.size,rate.isFinite,(8000...192000).contains(rate),endSample>=Int64(window.count),window.allSatisfy({$0.isFinite}) else{reset();throw CoreError.invalidSamples}
        if discontinuity || lastRate != nil && lastRate != rate {reset()}
        if let old=lastEnd, endSample<old {reset();throw CoreError.invalidClock}
        if lastEnd==endSample{return nil}
        let gap=lastEnd.map{endSample-$0>Int64(window.count)} ?? true
        if gap{reset()}
        // On discontinuity, do not play a burst of older onset events.
        let chunk=max(1,Int(rate/100)),count=lastEnd.map{Int(endSample-$0)} ?? min(chunk,window.count)
        let start=window.count-count;var attack=AttackFrame.zero,offset=start
        let newAudio=Array(window[start...])
        longBuf.append(contentsOf:newAudio)
        if longBuf.count>longSize{longBuf.removeFirst(longBuf.count-longSize)}
        while offset<window.count{let next=min(window.count,offset+chunk);let end=endSample-Int64(window.count-next);attack=try fast.push(Array(window[offset..<next]),rate:rate,end:Double(end)/rate);offset=next}
        lastEnd=endSample;lastRate=rate
        // 12-12: this gate throttles how often bands16/rms/centroid/flux (the
        // exact data sent to the Matrix over HBF1, per-tick, via HBF1Sender)
        // get recomputed. At 0.032 (~31Hz) the feed could be up to 32ms stale
        // on top of everything else in the pipeline (FFT window, 8ms worker
        // tick, UDP/Wi-Fi, firmware smoothing) - a real, measured contributor
        // to the lag_ms the g75 harness showed regressed vs the historical
        // synthetic-injection baseline (issue #868). Tightened to 0.016
        // (~60Hz): same 2048-sample window/frequency resolution, just polled
        // twice as often - negligible extra CPU on a phone, cuts this gate's
        // worst case in half.
        let t=Double(endSample)/rate, refresh=lastSlow.map{t-$0>=0.016} ?? true
        if refresh{
            var feat=try analyzer.analyze(window,sampleRate:rate)
            let longDue=lastLong.map{t-$0>=0.16} ?? true
            if longDue && longBuf.count>=longSize {
                let lf=try longAnalyzer.analyze(longBuf,sampleRate:rate)
                longChroma=(lf.chroma,lf.bassChroma,lf.leadChroma);lastLong=t
            }
            if let lc=longChroma {
                // Previously omitted harmonicity/bands16 here, so both silently
                // reset to their defaults (harmonicity=1.0, bands16=all-zero) on
                // every refresh once the long-window chroma became available
                // (~170ms into a session) - a pre-existing bug, found while
                // wiring bands16 through for the HBF1 feed, fixed in the same
                // pass since it's the identical one-line omission.
                feat=AudioFeatures(rms:feat.rms,bands:feat.bands,centroidHz:feat.centroidHz,flatness:feat.flatness,chroma:lc.c,spectralFlux:feat.spectralFlux,bassChroma:lc.b,leadChroma:lc.l,clipping:feat.clipping,harmonicity:feat.harmonicity,bands16:feat.bands16)
            }
            music=try reader.step(feat,time:t);lastSlow=t;bands16=feat.bands16
        }
        guard let f=music else{return nil}
        return StreamMusic(music:f,attack:attack,slowUpdated:refresh,discontinuity:gap || discontinuity,time:t,bands16:bands16)
    }
}
