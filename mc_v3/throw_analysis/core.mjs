// HBNF throw analysis experimental measurement core; no dependencies or networking.
function createCore(){
  const finite=Number.isFinite, num=(x)=>typeof x==="number"&&finite(x), rad=Math.PI/180, mph=2.2369362920544, TAU=Math.PI*2;
  const fail=(reason)=>({status:"withheld",reason,value:null});
  const candidate=(value,unit,evidence)=>({status:"research-only",value,unit,evidence});
  function ordered(a){return Array.isArray(a)&&a.length>0&&a.every((p,i)=>p&&num(p.t)&&(i===0||p.t>a[i-1].t))}
  function point(p){return p&&num(p.x)&&num(p.y)&&num(p.confidence)&&p.confidence>=.85&&p.confidence<=1}
  function dist(a,b){return Math.hypot(a.x-b.x,a.y-b.y)}
  function median(a){const x=[...a].sort((a,b)=>a-b);return (x[Math.floor((x.length-1)/2)]+x[Math.ceil((x.length-1)/2)])/2}
  function fit(t,y){
    const n=t.length, mt=t.reduce((a,b)=>a+b,0)/n,my=y.reduce((a,b)=>a+b,0)/n;
    let cov=0,v=0;for(let i=0;i<n;i++){cov+=(t[i]-mt)*(y[i]-my);v+=(t[i]-mt)**2}
    if(v<=0)return null;const slope=cov/v,intercept=my-slope*mt;
    const residual=Math.sqrt(y.reduce((s,p,i)=>s+(p-(intercept+slope*t[i]))**2,0)/n);
    return {slope,residual,intercept}
  }
  // Time in actual capture seconds; world-plane point x/y in metres. The adapter
  // must validate camera geometry, scale and the early-flight motion plane.
  function speed(track,cal,release){
    if(!cal||cal.source!=="measured-plane"||cal.stationary!==true||cal.planeVerified!==true||!num(cal.scaleRelativeError)||cal.scaleRelativeError<0||cal.scaleRelativeError>.03||!num(cal.projectionRelativeError)||cal.projectionRelativeError<0||cal.projectionRelativeError>.03)return fail("unverified calibration or flight plane");
    if(!num(release)||!ordered(track))return fail("invalid capture timestamps or release");
    const a=track.filter(p=>p.t>=release&&p.t<=release+.085);
    if(a.length<6||a.some(p=>!point(p))||a[0].t-release>.012||a.at(-1).t-a[0].t<.035||a.some((p,i)=>i>0&&p.t-a[i-1].t>.012))return fail("insufficient contiguous early-flight observations");
    const t=a.map(p=>p.t-a[0].t),fx=fit(t,a.map(p=>p.x)),fy=fit(t,a.map(p=>p.y));
    const v=Math.hypot(fx.slope,fy.slope),err=Math.hypot(fx.residual,fy.residual);
    if(v<1||v>45||err>.012||err/Math.max(.001,v*t.at(-1))>.035)return fail("nonlinear or inconsistent track");
    const split=Math.floor(a.length/2);const vfit=(b)=>Math.hypot(fit(b.map(p=>p.t),b.map(p=>p.x)).slope,fit(b.map(p=>p.t),b.map(p=>p.y)).slope);
    const v1=vfit(a.slice(0,split+1)),v2=vfit(a.slice(split));
    if(Math.abs(v1-v2)>Math.max(.7,v*.06))return fail("early-flight speed not stable");
    return candidate(v*mph,"mph",{samples:a.length,spanMs:t.at(-1)*1000,residualMeters:err,scaleRelativeError:cal.scaleRelativeError,projectionRelativeError:cal.projectionRelativeError,firstObservedTime:a[0].t,releaseTime:release});
  }
  // Sample a *rectified* greyscale disc face. Require an independently tracked
  // center/radius and sufficiently resolvable printed texture. No perspective
  // inference or raw-video segmentation is implied.
  function annulus(image,c){
    if(!image||!Number.isInteger(image.width)||!Number.isInteger(image.height)||!image.pixels||image.pixels.length!==image.width*image.height||!c||!point(c)||!num(c.radius)||c.radius<12||c.rectified!==true||c.x-c.radius<1||c.y-c.radius<1||c.x+c.radius>=image.width-1||c.y+c.radius>=image.height-1)return null;
    const sample=(x,y)=>{let i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,w=image.width,p=image.pixels;return (1-b)*((1-a)*p[j*w+i]+a*p[j*w+i+1])+b*((1-a)*p[(j+1)*w+i]+a*p[(j+1)*w+i+1])};
    const bands=[];for(const r of [.43,.62,.78]){
      const a=Array.from({length:120},(_,i)=>sample(c.x+c.radius*r*Math.cos(i*TAU/120),c.y+c.radius*r*Math.sin(i*TAU/120)));
      if(a.some(v=>!num(v)))return null;
      const m=a.reduce((s,x)=>s+x,0)/a.length, sd=Math.sqrt(a.reduce((s,x)=>s+(x-m)**2,0)/a.length);
      if(sd<8)continue;bands.push(a.map(x=>(x-m)/sd));
    }
    return bands.length===3?bands:null;
  }
  function stepRotation(a,b,maxAngle){
    if(!a||!b||a.length!==3||b.length!==3||!num(maxAngle)||maxAngle<=0||maxAngle>=Math.PI)return null;
    // Compare all rotations (including those outside the plausible direction/rate);
    // a symmetric pattern must not be accepted just because one peak is plausible.
    const n=120, scores=Array.from({length:n},(_,s)=>{
      let v=0;for(let r=0;r<3;r++)for(let k=0;k<n;k++)v+=a[r][k]*b[r][(k+s)%n];return v/(3*n)
    });
    const k=scores.indexOf(Math.max(...scores)), best=scores[k];
    const circular=(j)=>Math.min(Math.abs(j-k),n-Math.abs(j-k));
    const alt=Math.max(...scores.filter((_,j)=>circular(j)>5));
    if(best<.82||best-alt<.13)return null;
    const l=scores[(k+n-1)%n],r=scores[(k+1)%n],den=l-2*best+r,offset=den< -1e-9?Math.max(-.5,Math.min(.5,.5*(l-r)/den)):0;
    let angle=(k+offset)*TAU/n;if(angle>Math.PI)angle-=TAU;if(angle< -Math.PI)angle+=TAU;
    return Math.abs(angle)<=maxAngle?{angle,best,margin:best-alt}:null;
  }
  function spin(frames,cal){
    if(!cal||cal.stationary!==true||cal.faceGeometryVerified!==true||!num(cal.maxRpm)||cal.maxRpm<1500||cal.maxRpm>3000)return fail("unverified face geometry or spin search bound");
    if(!ordered(frames)||frames.length<7||frames.at(-1).t-frames[0].t<.035||frames.at(-1).t-frames[0].t>.18)return fail("insufficient timestamped rotation observations");
    const a=frames.map(f=>annulus(f.image,f.disc));if(a.some(x=>!x))return fail("disc texture, crop or resolution insufficient");
    const angles=[0],steps=[];for(let i=1;i<frames.length;i++){
      const dt=frames[i].t-frames[i-1].t, bound=cal.maxRpm*TAU*dt/60;
      if(dt>.012||bound>=Math.PI*.92)return fail("spin aliasing or dropped frames");
      const s=stepRotation(a[i-1],a[i],bound);if(!s)return fail("ambiguous or unstable rotating texture");
      steps.push(s);angles.push(angles.at(-1)+s.angle);
    }
    const t=frames.map(f=>f.t-frames[0].t),f=fit(t,angles),rpm=Math.abs(f.slope)*60/TAU;
    if(rpm<100||rpm>cal.maxRpm||f.residual>8*rad||steps.some(s=>Math.sign(s.angle)!==Math.sign(f.slope)))return fail("inconsistent angular progression");
    const rates=steps.map((s,i)=>Math.abs(s.angle)*60/(TAU*(t[i+1]-t[i])));
    if(rates.some(v=>Math.abs(v-rpm)>Math.max(110,rpm*.18)))return fail("inconsistent angular velocity");
    return candidate(rpm,"rpm",{samples:frames.length,spanMs:t.at(-1)*1000,residualDegrees:f.residual/rad,minCorrelation:Math.min(...steps.map(s=>s.best)),minUniqueness:Math.min(...steps.map(s=>s.margin))});
  }
  // Observation-only form analysis: timings from confidence-qualified event
  // annotations, and projected (not 3D) angles from tracked joints. No coaching
  // assessment is inferred until independently labelled/validated.
  function form(frames,events,setup){
    if(!setup||setup.stationary!==true||!["side","rear"].includes(setup.view)||!["R","L"].includes(setup.hand)||!ordered(frames)||!events)return {status:"withheld",reason:"invalid view or timestamps",metrics:{},publicMetrics:{}};
    const metrics={},event=(name)=>{const e=events[name];if(!e||!num(e.t)||!num(e.confidence)||e.confidence<.9||e.confidence>1||!["human-annotated","detector"].includes(e.source)||e.t<frames[0].t||e.t>frames.at(-1).t)return null;const f=frames.reduce((a,b)=>Math.abs(b.t-e.t)<Math.abs(a.t-e.t)?b:a);return Math.abs(f.t-e.t)<=.012?{...e,frame:f}:null};
    const release=event("release"),plant=event("plant"),reach=event("reachback");
    if(release&&plant&&release.t>plant.t&&release.t-plant.t<1)metrics.plantToRelease=candidate((release.t-plant.t)*1000,"ms",{start:plant.t,end:release.t,sources:[plant.source,release.source]});
    if(release&&reach&&release.t>reach.t&&release.t-reach.t<2)metrics.reachbackToRelease=candidate((release.t-reach.t)*1000,"ms",{start:reach.t,end:release.t,sources:[reach.source,release.source]});
    if(release&&setup.view==="side"){
      const j=release.frame.joints||{},p=setup.hand==="R"?"right":"left",a=j[p+"Shoulder"],b=j[p+"Elbow"],c=j[p+"Wrist"];
      if([a,b,c].every(point)&&dist(a,b)>=.035&&dist(b,c)>=.035){
        let u={x:a.x-b.x,y:a.y-b.y},v={x:c.x-b.x,y:c.y-b.y};const cos=(u.x*v.x+u.y*v.y)/(Math.hypot(u.x,u.y)*Math.hypot(v.x,v.y));
        metrics.projectedElbowAtRelease=candidate(Math.acos(Math.max(-1,Math.min(1,cos)))/rad,"deg",{at:release.frame.t,view:setup.view,hand:setup.hand,projected2D:true});
      }
    }
    return {status:"research-only",metrics,publicMetrics:{},coaching:[],reason:"No coaching or player-facing measurements authorized before real validation"};
  }
  // Detect a candidate release from two consecutive separations after two
  // adjacent hand-held observations. Never substitutes wrist speed for release.
  function releaseCandidate(frames,scale){
    if(!ordered(frames)||!num(scale)||scale<=0)return fail("invalid release input");
    let near=0;for(let i=0;i<frames.length-1;i++){
      const f=frames[i],g=frames[i+1];if(!point(f.disc)||!point(f.wrist)||!point(g.disc)||!point(g.wrist)||g.t-f.t>.012){near=0;continue}
      if(dist(f.disc,f.wrist)<=.20*scale){near++;continue}
      if(near>=2&&dist(f.disc,f.wrist)>=.32*scale&&dist(g.disc,g.wrist)>dist(f.disc,f.wrist)+.05*scale&&i>0){
        const last=frames[i-1];if(f.t-last.t>.012)return fail("release gap");
        return candidate((last.t+f.t)/2,"seconds",{interval:[last.t,f.t],uncertaintyMs:(f.t-last.t)*500,source:"disc-hand separation"});
      }near=0;
    }return fail("release not observable");
  }
  // Predeclared held-out field-validation report. Synthetic fixtures are never
  // treated as empirical evidence; no function promotes metrics to public use.
  function validate(records,metric,trainingGroups=[]){
    const gate=metric==="speed"?{mae:2,p95:4}:metric==="spin"?{mae:75,p95:150}:metric==="phase"?{mae:10,p95:20}:null;
    if(!gate||!Array.isArray(records)||!Array.isArray(trainingGroups))return {eligibleForHumanReview:false,reason:"invalid validation request"};
    const seen=new Set(),groups=new Set(),players=new Set(),errors=[];let invalid=0;
    for(const r of records){
      if(!r||r.metric!==metric||r.source!=="paired-real-holdout"||!r.group||!r.player||!r.id||seen.has(r.id)||trainingGroups.includes(r.group)||!num(r.reference)){invalid++;continue}
      seen.add(r.id);groups.add(r.group);players.add(r.player);if(num(r.estimate))errors.push(r.estimate-r.reference);
    }
    const n=seen.size,coverage=n?errors.length/n:0,abs=errors.map(Math.abs).sort((a,b)=>a-b),mae=abs.length?abs.reduce((s,x)=>s+x,0)/abs.length:null,p95=abs.length?abs[Math.ceil(.95*abs.length)-1]:null,bias=errors.length?errors.reduce((s,x)=>s+x,0)/errors.length:null;
    return {metric,attempts:n,valid:errors.length,invalid,groups:groups.size,players:players.size,coverage,mae,p95,bias,thresholds:gate,eligibleForHumanReview:invalid===0&&n>=30&&groups.size>=3&&players.size>=3&&coverage>=.8&&mae!==null&&mae<=gate.mae&&p95<=gate.p95,publicReleaseAuthorized:false};
  }
  function analyze(input){
    const x=input||{};return {schema:"hbnf-throw-research-v1",status:"research-only",release:releaseCandidate(x.releaseTrack,x.bodyScale),speed:speed(x.speedTrack,x.speedCalibration,x.releaseTime),spin:spin(x.spinFrames,x.spinCalibration),form:form(x.poseFrames,x.events,x.poseSetup),publicMetrics:{},coaching:[]};
  }
  return {speed,spin,form,releaseCandidate,validate,annulus,stepRotation,analyze};
}
export const {speed,spin,form,releaseCandidate,validate,annulus,stepRotation,analyze}=createCore();
