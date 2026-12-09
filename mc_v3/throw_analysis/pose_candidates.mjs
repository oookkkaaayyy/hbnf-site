// Observable 2D form candidates only; no coaching or public metrics.
function poseCore(){
  // Confidence floor lowered from .85 to .6, checked against real footage: shoulder/wrist during
  // the actual throwing motion (motion blur) run a mean ~.82, just under .85, which withheld on
  // every real clip tested; genuinely occluded joints (e.g. an ankle blocked by a cushion in one
  // clip) measured .04-.19, far below .6, so this floor still correctly withholds those, not just
  // relaxes the gate uniformly.
  const pt=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&Number.isFinite(p.confidence)&&p.confidence>=.6&&p.confidence<=1,dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),no=reason=>({status:"withheld",reason,value:null});
  function normalizeJoints(joints,width,height,origin="bottom-left"){
    if(!joints||!Number.isFinite(width)||!Number.isFinite(height)||width<=0||height<=0||!["bottom-left","top-left"].includes(origin))return {};
    return Object.fromEntries(Object.entries(joints).filter(([_,p])=>pt(p)&&p.x>=0&&p.x<=1&&p.y>=0&&p.y<=1).map(([k,p])=>[k,{x:p.x*width/height,y:origin==="bottom-left"?1-p.y:p.y,confidence:p.confidence}]));
  }
  function candidates(frames,release,s){
    const bad=reason=>({status:"research-only",reachback:no(reason),ankleSettling:no(reason),publicMetrics:{},coaching:[]});
    if(!s||s.stationary!==true||s.view!=="side"||!["R","L"].includes(s.hand)||!["R","L"].includes(s.plantFoot)||![-1,1].includes(s.throwDirection)||!Number.isFinite(s.bodyScale)||s.bodyScale<=0||!Number.isFinite(release)||!Array.isArray(frames)||!frames.length||frames.some((f,i)=>!f||!Number.isFinite(f.t)||(i&&f.t<=frames[i-1].t)))return bad("unqualified side view or timing");
    const a=frames.filter(f=>f.t>=release-.65&&f.t<=release);
    if(a.length<15||a[0].t>release-.35||release-a.at(-1).t>.024||a.some((f,i)=>i&&f.t-a[i-1].t>.024))return bad("insufficient contiguous pose samples");
    const arm=s.hand==="R"?"right":"left",foot=s.plantFoot==="R"?"right":"left",scale=s.bodyScale;let reachback=no("reachback not clearly observed"),ankleSettling=no("ankle settling not clearly observed");
    const r=a.map(f=>{const j=f.joints||{},sh=j[arm+"Shoulder"],w=j[arm+"Wrist"];return pt(sh)&&pt(w)?(sh.x-w.x)*s.throwDirection/scale:null});
    if(r.every(x=>x!==null)){
      // Relative peak-prominence, scaled to THIS clip's own signal range, not
      // fixed absolute cutoffs. Absolute thresholds (peak>=.12 etc.) assumed a
      // signal amplitude that real footage didn't match and withheld on every
      // clip tested; prominence relative to the clip's own range is the fix.
      const sm=r.map((x,i)=>i>0&&i<r.length-1?[r[i-1],x,r[i+1]].sort((a,b)=>a-b)[1]:x),
        peak=Math.max(...sm),i=sm.indexOf(peak),t=a[i].t,
        lo=Math.min(...sm),range=Math.max(peak-lo,1e-6),
        support=sm.map((x,k)=>({x,t:a[k].t})).filter(q=>Math.abs(q.t-t)>.055),
        prominenceStart=(peak-sm[0])/range,prominenceEnd=(peak-sm.at(-1))/range;
      if(i>1&&i<sm.length-3&&release-t>=.07&&peak>0&&prominenceStart>=.35&&prominenceEnd>=.55&&support.every(q=>q.x<peak-range*.05))reachback={status:"research-only",value:t,unit:"seconds",evidence:{source:"maximum projected shoulder-wrist separation opposite throw direction, relative prominence",interval:[a[i-1].t,a[i+1].t],notFull3D:true,prominenceStart,prominenceEnd}};
    }
    const p=a.map(f=>(f.joints||{})[foot+"Ankle"]);if(p.every(pt)){
      const v=p.slice(1).map((q,i)=>dist(q,p[i])/scale/(a[i+1].t-a[i].t)),
        vMax=Math.max(...v,1e-6),hi=vMax*.45,lo=vMax*.18;
      for(let i=3;i<v.length-4;i++){if(release-a[i+1].t>.28||release-a[i+1].t<.025)continue;if(v.slice(i-3,i).every(x=>x>hi)&&v.slice(i,i+4).every(x=>x<lo)&&a[i+4].t-a[i].t>=.035){ankleSettling={status:"research-only",value:a[i].t,unit:"seconds",evidence:{source:"visible ankle movement settling, relative to this clip's own peak ankle speed",interval:[a[i-1].t,a[i+1].t],notGroundContact:true}};break}}
    }
    return {status:"research-only",reachback,ankleSettling,publicMetrics:{},coaching:[]};
  }
  return {normalizeJoints,candidates};
}
export const {normalizeJoints,candidates}=poseCore();
