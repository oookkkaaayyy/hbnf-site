// Observable 2D form candidates only; no coaching or public metrics.
function poseCore(){
  const pt=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&Number.isFinite(p.confidence)&&p.confidence>=.85&&p.confidence<=1,dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),no=reason=>({status:"withheld",reason,value:null});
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
      const sm=r.map((x,i)=>i>0&&i<r.length-1?[r[i-1],x,r[i+1]].sort((a,b)=>a-b)[1]:x),peak=Math.max(...sm),i=sm.indexOf(peak),t=a[i].t,support=sm.map((x,k)=>({x,t:a[k].t})).filter(q=>Math.abs(q.t-t)>.055);
      if(i>1&&i<sm.length-3&&release-t>=.07&&peak>=.12&&peak-sm[0]>=.10&&peak-sm.at(-1)>=.18&&support.every(q=>q.x<peak-.015))reachback={status:"research-only",value:t,unit:"seconds",evidence:{source:"maximum projected shoulder-wrist separation opposite throw direction",interval:[a[i-1].t,a[i+1].t],notFull3D:true}};
    }
    const p=a.map(f=>(f.joints||{})[foot+"Ankle"]);if(p.every(pt)){
      const v=p.slice(1).map((q,i)=>dist(q,p[i])/scale/(a[i+1].t-a[i].t));
      for(let i=3;i<v.length-4;i++){if(release-a[i+1].t>.28||release-a[i+1].t<.025)continue;if(v.slice(i-3,i).every(x=>x>.45)&&v.slice(i,i+4).every(x=>x<.15)&&a[i+4].t-a[i].t>=.035){ankleSettling={status:"research-only",value:a[i].t,unit:"seconds",evidence:{source:"visible ankle movement settling",interval:[a[i-1].t,a[i+1].t],notGroundContact:true}};break}}
    }
    return {status:"research-only",reachback,ankleSettling,publicMetrics:{},coaching:[]};
  }
  return {normalizeJoints,candidates};
}
export const {normalizeJoints,candidates}=poseCore();
