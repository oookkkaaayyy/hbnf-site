import * as api from './tracking.mjs';
import * as core from './core.mjs';
function runTests(api,core){
  const w=320,h=128,pixels=Uint8Array.from({length:w*h},(_,i)=>35+(i%17)+(Math.floor(i/w)%7)),bg={width:w,height:h,pixels};
  const seed={x:45,y:62,major:11},setup={stationary:true,fixedExposure:true,seedConfirmed:true,seed,maxPixelsPerSecond:2500,threshold:30};
  const disc=(p,cx,cy,a=11,b=7,theta=.2)=>{
    for(let y=Math.max(0,Math.floor(cy-a-2));y<Math.min(h,cy+a+2);y++)for(let x=Math.max(0,Math.floor(cx-a-2));x<Math.min(w,cx+a+2);x++){const u=(x-cx)*Math.cos(theta)+(y-cy)*Math.sin(theta),v=-(x-cx)*Math.sin(theta)+(y-cy)*Math.cos(theta);if((u/a)**2+(v/b)**2<=1)p[y*w+x]=180+Math.round(20*Math.sin(u*.7)+17*Math.cos(v*.5));}
  };
  const frames=(type="normal",n=15)=>Array.from({length:n},(_,i)=>{const p=new Uint8Array(pixels),x=45+i*7,y=62+i*.6;
    if(!(type==="lost"&&i===6)){disc(p,type==="jump"&&i>=6?x+20:x,y,type==="scale"&&i>=6?18:11,7)}
    if(type==="ambiguous"&&i===1)disc(p,45-7,62,11,7); // separate two components instead below
    if(type==="distractor")disc(p,250,30,10,6);
    if(type==="edge"&&i===6){for(let k=0;k<p.length;k++)p[k]=pixels[k];disc(p,2,y)}
    return {t:1+i/240,image:{width:w,height:h,pixels:p}};
  });
  const rows=[];function check(name,fn){try{if(!fn())throw Error("false");rows.push({name,pass:true})}catch(e){rows.push({name,pass:false,error:String(e)})}}
  const a=api.track(frames(),bg,setup);
  check("seeded moving textured image track",()=>a.status==="research-only"&&a.observations.length===15&&a.observations.every((o,i)=>Math.hypot(o.x-(45+i*7),o.y-(62+i*.6))<.6));
  check("no invented confidence or verified identity",()=>a.observations.every(o=>o.identityVerified===false&&!Object.hasOwn(o,"confidence"))&&!Object.keys(a.publicMetrics).length);
  check("irrelevant distant foreground ignored",()=>api.track(frames("distractor"),bg,setup).status==="research-only");
  check("occlusion withheld without interpolation",()=>{const r=api.track(frames("lost"),bg,setup);return r.status==="withheld"&&r.observations.length===6});
  check("sudden displacement rejected",()=>api.track(frames("jump"),bg,setup).status==="withheld");
  check("shape change rejected",()=>api.track(frames("scale"),bg,setup).status==="withheld");
  check("edge clipping rejected",()=>api.track(frames("edge"),bg,setup).status==="withheld");
  check("stationarity required",()=>api.track(frames(),bg,{...setup,stationary:false}).status==="withheld");
  check("fixed exposure required",()=>api.track(frames(),bg,{...setup,fixedExposure:false}).status==="withheld");
  check("manual initial identity required",()=>api.track(frames(),bg,{...setup,seedConfirmed:false}).status==="withheld");
  check("dropped frames rejected",()=>api.track(frames().filter((_,i)=>i<3||i>6),bg,setup).status==="withheld");
  check("insufficient duration rejected",()=>api.track(frames("normal",7),bg,setup).status==="withheld");
  // A seed frame with two equally plausible blobs within the seed gate:
  // smaller seed and opposing centers, sufficiently separated via vertical axis.
  const ambiguous=frames();const p=new Uint8Array(pixels);disc(p,45,56,11,4);disc(p,45,68,11,4);ambiguous[0]={...ambiguous[0],image:{width:w,height:h,pixels:p}};
  check("two equally plausible identities rejected",()=>api.track(ambiguous,bg,setup).status==="withheld");
  const clip=api.patch(frames()[0].image,a.observations[0]);
  check("diagnostic ellipse crop",()=>clip&&clip.image.pixels.length===4096&&clip.disc.rectified===false&&clip.status==="diagnostic-only");
  check("edge-on crop rejected",()=>api.patch(frames()[0].image,{...a.observations[0],minor:2})===null);
  check("crop cannot pass spin gate",()=>{const f=frames().map((x,i)=>({t:x.t,...api.patch(x.image,a.observations[i])}));return core.spin(f,{stationary:true,faceGeometryVerified:true,maxRpm:3000}).status==="withheld"});
  check("raw track cannot pass speed gate",()=>core.speed(a.observations,{source:"measured-plane",stationary:true,planeVerified:true,scaleRelativeError:.01,projectionRelativeError:.01},1).status==="withheld");
  return {kind:"generated grayscale frames; no real disc footage",total:rows.length,passed:rows.filter(r=>r.pass).length,results:rows,example:{status:a.status,observations:a.observations,publicMetrics:a.publicMetrics}};
}
const report=runTests(api,core);console.log(JSON.stringify(report,null,2));if(report.passed!==report.total)process.exitCode=1;
