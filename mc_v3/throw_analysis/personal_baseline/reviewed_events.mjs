// Frame times come from the matching pose artifact, never from the TechDisc timestamp.
export function reviewedEvents(pose, review) {
 const reject=reason=>({status:"withheld",reason});
 if(!review?.videoId||!review.reviewer||review.reviewed!==true||!review.videoSHA256||pose?.sourceSHA256!==review.videoSHA256||!Array.isArray(pose.frames))return reject("missing event provenance");
 const frames=new Map(); let previous=-Infinity;
 for(const f of pose.frames){if(!Number.isInteger(f.frameIndex)||f.frameIndex<0||frames.has(f.frameIndex)||!Number.isFinite(f.t)||f.t<0||f.t<=previous)return reject("invalid frame timeline");frames.set(f.frameIndex,f);previous=f.t;}
 const events={};
 for(const [name,frame] of Object.entries(review.frames??{})){
  if(!["plant","release","reachback","forwardStart","finish"].includes(name))return reject("unknown event");
  const f=frames.get(frame);if(!f||f.status!=="single-person")return reject("unusable event frame");
  events[name]={frame,t:f.t,reviewed:true,videoId:review.videoId,videoSHA256:review.videoSHA256,reviewer:review.reviewer};
 }
 for(const [name,range] of Object.entries(review.intervals??{})){
  if(!["plant","release","reachback","forwardStart","finish"].includes(name)||events[name])return reject("invalid interval event");
  if(!Array.isArray(range)||range.length!==2||!range.every(Number.isInteger)||range[0]<0||range[1]<range[0]||range[1]-range[0]>=frames.size)return reject("invalid interval");
  const [startFrame,endFrame]=range;
  for(let i=startFrame;i<=endFrame;i++){if(frames.get(i)?.status!=="single-person")return reject("unusable interval frame");}
  const startT=frames.get(startFrame).t,endT=frames.get(endFrame).t;
  events[name]={startFrame,endFrame,startT,endT,uncertaintySeconds:endT-startT,reviewed:true,videoId:review.videoId,videoSHA256:review.videoSHA256,reviewer:review.reviewer};
 }
 if(!Object.keys(events).length)return reject("no reviewed events");
 return {status:"reviewed",events};
}
