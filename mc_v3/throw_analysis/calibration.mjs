// Planar calibration; no physical flight-plane certification.
function geometry(){
  const point=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),fail=reason=>({status:"withheld",reason});
  const normal=p=>{const x=p.reduce((s,q)=>s+q.x,0)/p.length,y=p.reduce((s,q)=>s+q.y,0)/p.length,d=Math.sqrt(p.reduce((s,q)=>s+(q.x-x)**2+(q.y-y)**2,0)/p.length);return d>1e-8?{x,y,s:Math.SQRT2/d}:null};
  const norm=(p,n)=>({x:(p.x-n.x)*n.s,y:(p.y-n.y)*n.s});
  function solve(rows,ys){
    const a=Array.from({length:8},(_,i)=>Array.from({length:9},(_,j)=>rows.reduce((s,r,k)=>s+r[i]*(j===8?ys[k]:r[j]),0)));
    let hi=0,lo=Infinity;for(let i=0;i<8;i++){let p=i;for(let j=i+1;j<8;j++)if(Math.abs(a[j][i])>Math.abs(a[p][i]))p=j;[a[i],a[p]]=[a[p],a[i]];const v=a[i][i];hi=Math.max(hi,Math.abs(v));lo=Math.min(lo,Math.abs(v));if(Math.abs(v)<1e-9||hi/lo>1e8)return null;for(let j=i;j<9;j++)a[i][j]/=v;for(let k=0;k<8;k++)if(k!==i){const q=a[k][i];for(let j=i;j<9;j++)a[k][j]-=q*a[i][j]}}
    return a.map(r=>r[8]);
  }
  function hull(points){const p=[...points].sort((a,b)=>a.x-b.x||a.y-b.y),cross=(a,b,c)=>(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x);const half=q=>{const h=[];for(const v of q){while(h.length>1&&cross(h.at(-2),h.at(-1),v)<=0)h.pop();h.push(v)}return h.slice(0,-1)};return [...half(p),...half([...p].reverse())]}
  function inside(p,h){return point(p)&&Array.isArray(h)&&h.length>=3&&h.every((a,i)=>{const b=h[(i+1)%h.length];return (b.x-a.x)*(p.y-a.y)-(b.y-a.y)*(p.x-a.x)>=-1e-6})}
  function map(cal,p){
    if(!cal||cal.status!=="research-only"||!inside(p,cal.imageHull))return null;
    const {x,y}=norm(p,cal.imageNorm),h=cal.h,d=h[6]*x+h[7]*y+1;if(Math.abs(d)<1e-6)return null;
    const q={x:(h[0]*x+h[1]*y+h[2])/d/cal.worldNorm.s+cal.worldNorm.x,y:(h[3]*x+h[4]*y+h[5])/d/cal.worldNorm.s+cal.worldNorm.y};return point(q)?q:null;
  }
  function fitPlane(fit,checks,setup){
    if(!setup||setup.stationary!==true||!Number.isFinite(setup.referenceScaleRelativeError)||setup.referenceScaleRelativeError<0||setup.referenceScaleRelativeError>.015)return fail("uncertain camera or reference scale");
    const pair=p=>p&&point(p.image)&&point(p.world);if(!Array.isArray(fit)||!Array.isArray(checks)||fit.length<4||checks.length<4||![...fit,...checks].every(pair))return fail("need separate fit and check points");
    const all=[...fit,...checks];if(all.some((p,i)=>all.slice(0,i).some(q=>dist(p.image,q.image)<1||dist(p.world,q.world)<.02)))return fail("duplicate fit/check point");
    const imageHull=hull(fit.map(p=>p.image)),worldHull=hull(fit.map(p=>p.world));if(imageHull.length<3||worldHull.length<3||checks.some(p=>!inside(p.image,imageHull)||!inside(p.world,worldHull)))return fail("degenerate plane or extrapolated check");
    const bounds=p=>({w:Math.max(...p.map(x=>x.x))-Math.min(...p.map(x=>x.x)),h:Math.max(...p.map(x=>x.y))-Math.min(...p.map(x=>x.y))}),a=bounds(worldHull),b=bounds(checks.map(p=>p.world));if(a.w<.5||a.h<.3||b.w<a.w*.35||b.h<a.h*.35)return fail("insufficient reference spread");
    const imageNorm=normal(fit.map(p=>p.image)),worldNorm=normal(fit.map(p=>p.world));if(!imageNorm||!worldNorm)return fail("degenerate normalization");
    const rows=[],ys=[];for(const p of fit){const {x,y}=norm(p.image,imageNorm),q=norm(p.world,worldNorm);rows.push([x,y,1,0,0,0,-q.x*x,-q.x*y],[0,0,0,x,y,1,-q.y*x,-q.y*y]);ys.push(q.x,q.y)}
    const h=solve(rows,ys);if(!h)return fail("ill-conditioned plane");
    const cal={status:"research-only",h,imageNorm,worldNorm,imageHull,planeVerified:false};
    const mapped=checks.map(p=>map(cal,p.image));if(mapped.some(p=>!p))return fail("invalid projection");
    let rel=0,pairs=0;for(let i=0;i<mapped.length;i++)for(let j=0;j<i;j++){const d=dist(checks[i].world,checks[j].world);if(d>=.3){pairs++;rel=Math.max(rel,Math.abs(dist(mapped[i],mapped[j])/d-1))}}
    const maxCheckErrorMeters=Math.max(...mapped.map((p,i)=>dist(p,checks[i].world))),maxFitErrorMeters=Math.max(...fit.map(p=>{const q=map(cal,p.image);return q?dist(q,p.world):Infinity})),scaleRelativeError=rel+setup.referenceScaleRelativeError;
    if(pairs<3||maxCheckErrorMeters>.025||maxFitErrorMeters>.015||scaleRelativeError>.03)return fail("independent check failed");
    return {...cal,maxCheckErrorMeters,maxFitErrorMeters,scaleRelativeError,fitCount:fit.length,checkCount:checks.length};
  }
  function projectTrack(cal,track,e){
    if(!cal||cal.status!=="research-only"||!e||e.verified!==true||typeof e.reference!=="string"||!e.reference.trim()||!Number.isFinite(e.projectionRelativeError)||e.projectionRelativeError<0||e.projectionRelativeError>.03)return fail("actual flight plane not independently qualified");
    if(!Array.isArray(track)||!track.length)return fail("no observations");const out=[];
    for(let i=0;i<track.length;i++){const p=track[i];if(!point(p)||!Number.isFinite(p.t)||(i&&p.t<=track[i-1].t)||!Number.isFinite(p.confidence)||p.confidence<.85||p.confidence>1)return fail("invalid observation");const q=map(cal,p);if(!q)return fail("outside calibrated area");out.push({...q,t:p.t,confidence:p.confidence})}
    return {status:"research-only",track:out,calibration:{source:"measured-plane",stationary:true,planeVerified:true,scaleRelativeError:cal.scaleRelativeError,projectionRelativeError:e.projectionRelativeError},planeReference:e.reference};
  }
  return {fitPlane,map,projectTrack};
}
export const {fitPlane,map,projectTrack}=geometry();
