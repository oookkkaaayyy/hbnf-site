// Frame times come from the matching pose artifact, never from the TechDisc timestamp.
export function reviewedEvents(pose, review) {
 const reject=reason=>({status:"withheld",reason});
 if(!review?.videoId||!review.reviewer||review.reviewed!==true||!review.videoSHA256||pose?.sourceSHA256!==review.videoSHA256||!Array.isArray(pose.frames))return reject("missing event provenance");
 const frames=new Map();
 for(const f of pose.frames){if(!Number.isInteger(f.frameIndex)||f.frameIndex<0||frames.has(f.frameIndex)||!Number.isFinite(f.t)||f.t<0)return reject("invalid frame timeline");frames.set(f.frameIndex,f);}
 const events={};
 for(const [name,frame] of Object.entries(review.frames??{})){
  if(!["plant","release","reachback","forwardStart","finish"].includes(name))return reject("unknown event");
  const f=frames.get(frame);if(!f||f.status!=="single-person")return reject("unusable event frame");
  events[name]={frame,t:f.t,reviewed:true,videoId:review.videoId,videoSHA256:review.videoSHA256,reviewer:review.reviewer};
 }
 if(!Object.keys(events).length)return reject("no reviewed events");
 return {status:"reviewed",events};
}
