import * as api from './core.mjs';
function runTests(api){
  const results=[];const assert=(name,fn)=>{try{if(!fn())throw Error("assertion false");results.push({name,pass:true})}catch(e){results.push({name,pass:false,error:String(e)})}};
  const near=(a,b,t)=>typeof a==="number"&&Math.abs(a-b)<=t;
  const cal={source:"measured-plane",stationary:true,planeVerified:true,scaleRelativeError:.01,projectionRelativeError:.01};
  const track=Array.from({length:17},(_,i)=>({t:1+i/240,x:26*i/240,y:2*i/240,confidence:.98}));
  assert("speed calibrated vector",()=>near(api.speed(track,cal,1).value,Math.hypot(26,2)*2.2369362920544,.001));
  assert("speed rejects moving camera",()=>api.speed(track,{...cal,stationary:false},1).value===null);
  assert("speed rejects unverified depth plane",()=>api.speed(track,{...cal,planeVerified:false},1).value===null);
  assert("speed rejects imprecise calibration",()=>api.speed(track,{...cal,scaleRelativeError:.07},1).value===null);
  assert("speed rejects nonmonotonic timestamps",()=>api.speed([track[1],track[0],...track.slice(2)],cal,1).value===null);
  assert("speed rejects missing interval",()=>api.speed(track.filter((_,i)=>i<3||i>7),cal,1).value===null);
  assert("speed rejects low confidence",()=>api.speed(track.map((p,i)=>i===4?{...p,confidence:.1}:p),cal,1).value===null);
  assert("speed rejects inconsistent track",()=>api.speed(track.map((p,i)=>i===5?{...p,x:p.x+.3}:p),cal,1).value===null);
  assert("speed rejects late observations",()=>api.speed(track.slice(5),cal,1).value===null);
  const img=(theta,kind="unique",radius=22)=>{
    const width=64,height=64,pixels=new Uint8Array(width*height);
    for(let y=0;y<height;y++)for(let x=0;x<width;x++){
      const u=x-31.5,v=y-31.5,r=Math.hypot(u,v),a=Math.atan2(v,u)-theta;
      const val=kind==="blank"?125:kind==="symmetric"?125+65*Math.cos(4*a):125+28*Math.cos(a+.8)+25*Math.sin(3*a+1)+35*Math.cos(5*a-.4)+20*Math.sin(7*a+r*.15)+13*Math.cos(11*a);
      pixels[y*width+x]=r<=radius?Math.max(0,Math.min(255,Math.round(val))):15;
    }return {width,height,pixels}
  };
  const spinCal={stationary:true,faceGeometryVerified:true,maxRpm:3000};
  const frames=(rpm,kind="unique",fps=240,radius=22)=>Array.from({length:13},(_,i)=>({t:2+i/fps,image:img(i/fps*rpm*2*Math.PI/60,kind,radius),disc:{x:31.5,y:31.5,radius,confidence:.99,rectified:true}}));
  for(const rpm of [350,850,1450,-1100])assert(`image spin ${rpm} rpm`,()=>near(api.spin(frames(rpm),spinCal).value,Math.abs(rpm),25));
  assert("spin rejects unmarked disc",()=>api.spin(frames(850,"blank"),spinCal).value===null);
  assert("spin rejects rotational symmetry",()=>api.spin(frames(850,"symmetric"),spinCal).value===null);
  assert("spin rejects inadequate resolution",()=>api.spin(frames(850,"unique",240,9),spinCal).value===null);
  assert("spin rejects unverified face rectification",()=>api.spin(frames(850),{...spinCal,faceGeometryVerified:false}).value===null);
  assert("spin rejects low frame rate alias",()=>api.spin(frames(850,"unique",60),spinCal).value===null);
  assert("spin rejects dropped frames",()=>api.spin(frames(850).filter((_,i)=>i<3||i>6),spinCal).value===null);
  const pt=(x,y,confidence=.99)=>({x,y,confidence});
  const pose=Array.from({length:81},(_,i)=>({t:3+i/240,joints:{rightShoulder:pt(.3,.4),rightElbow:pt(.4,.4),rightWrist:pt(.4,.5)}}));
  const events={reachback:{t:3.025,confidence:.99,source:"human-annotated"},plant:{t:3.1,confidence:.99,source:"human-annotated"},release:{t:3.2,confidence:.99,source:"human-annotated"}},setup={stationary:true,view:"side",hand:"R"};
  assert("form timing and projected elbow",()=>{const r=api.form(pose,events,setup);return near(r.metrics.plantToRelease.value,100,.001)&&near(r.metrics.projectedElbowAtRelease.value,90,.001)&&!Object.keys(r.publicMetrics).length&&!r.coaching.length});
  assert("form rejects unsupported angle",()=>!api.form(pose,events,{...setup,view:"rear"}).metrics.projectedElbowAtRelease);
  assert("form rejects low confidence release",()=>!Object.keys(api.form(pose,{...events,release:{...events.release,confidence:.5}},setup).metrics).length);
  assert("form rejects reversed timing",()=>!api.form(pose,{...events,plant:{...events.plant,t:3.25}},setup).metrics.plantToRelease);
  assert("form rejects missing joints",()=>!api.form(pose.map(f=>({...f,joints:{}})),events,setup).metrics.projectedElbowAtRelease);
  const releaseTrack=[.04,.05,.07,.36,.49,.65].map((v,i)=>({t:4+i/240,wrist:pt(0,0),disc:pt(v,0)}));
  assert("release candidate brackets separation",()=>{const r=api.releaseCandidate(releaseTrack,1);return near(r.value,4+2.5/240,.00001)&&r.evidence.uncertaintyMs<3});
  assert("release rejects occlusion",()=>api.releaseCandidate(releaseTrack.map((f,i)=>i===2?{...f,disc:pt(.07,0,.1)}:f),1).value===null);
  assert("release rejects no separation",()=>api.releaseCandidate(releaseTrack.map(f=>({...f,disc:pt(.03,0)})),1).value===null);
  const rows=Array.from({length:30},(_,i)=>({id:"s"+i,player:"p"+(i%3),group:"g"+(i%3),source:"paired-real-holdout",metric:"speed",reference:50,estimate:51}));
  assert("validation computes metrics without public authorization",()=>{const r=api.validate(rows,"speed");return r.eligibleForHumanReview&&r.mae===1&&r.p95===1&&r.publicReleaseAuthorized===false});
  assert("validation rejects synthetic provenance",()=>!api.validate(rows.map(r=>({...r,source:"synthetic"})),"speed").eligibleForHumanReview);
  assert("validation rejects training leakage",()=>!api.validate(rows,"speed",["g0"]).eligibleForHumanReview);
  assert("validation rejects poor coverage",()=>!api.validate(rows.map((r,i)=>i<10?{...r,estimate:null}:r),"speed").eligibleForHumanReview);
  assert("validation rejects outlier tail",()=>!api.validate(rows.map((r,i)=>i<3?{...r,estimate:60}:r),"speed").eligibleForHumanReview);
  assert("validation rejects duplicate IDs",()=>!api.validate([...rows,rows[0]],"speed").eligibleForHumanReview);
  assert("empty input safe, all public values withheld",()=>{const r=api.analyze({});return r.speed.value===null&&r.spin.value===null&&Object.keys(r.publicMetrics).length===0&&r.coaching.length===0});
  const example={speed:api.speed(track,cal,1),spin:api.spin(frames(850),spinCal),form:api.form(pose,events,setup),release:api.releaseCandidate(releaseTrack,1)};
  return {kind:"synthetic-only; no real field qualification",total:results.length,passed:results.filter(x=>x.pass).length,results,example};
}
const report=runTests(api);console.log(JSON.stringify(report,null,2));if(report.passed!==report.total)process.exitCode=1;
