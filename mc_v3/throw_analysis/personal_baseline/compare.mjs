import {excludedClip,verifiedHand} from "./handedness.mjs";
import {buildReference} from "./reference.mjs";
import {quality} from "./quality.mjs";
import {confidentFrame} from "./confidence.mjs";
function range(x,r){
 if(!x||!["observed timing","observed projection","estimated angle"].includes(x.kind)||!x.unit||!Array.isArray(x.frames)||!x.frames.length||!x.frames.every(n=>Number.isInteger(n)&&n>=0))return null;
 if(x.kind!=="observed timing"){
  const e=x.poseEvidence;
  if(!e||!Array.isArray(e.requiredJoints)||!Array.isArray(r.pose?.frames)||! /^[a-f0-9]{64}$/.test(r.videoSHA256??'')||r.pose.sourceSHA256!==r.videoSHA256)return null;
  const map=new Map(r.pose.frames.map(f=>[f.frameIndex,f]));
  if(map.size!==r.pose.frames.length||r.pose.frames.some((f,i)=>!Number.isInteger(f.frameIndex)||f.frameIndex<0||!Number.isFinite(f.t)||f.t<0||(i>0&&(f.t<=r.pose.frames[i-1].t||f.frameIndex<=r.pose.frames[i-1].frameIndex))))return null;
  const lo=Math.min(...x.frames),hi=Math.max(...x.frames);
  if(hi-lo>=map.size)return null;
  for(let i=lo;i<=hi;i++)if(!confidentFrame(map.get(i),e.requiredJoints,e.threshold))return null;
 }
 if(Array.isArray(x.range)&&x.range.length===2&&x.range.every(Number.isFinite)&&x.range[0]<=x.range[1]&&x.value===undefined)return x.range;
 return Number.isFinite(x.value)&&x.range===undefined?[x.value,x.value]:null;
}
const median=a=>{a.sort((x,y)=>x-y);return (a[Math.floor((a.length-1)/2)]+a[Math.floor(a.length/2)])/2;};
export function compare(clip,reference,feature){
 try{reference=buildReference(reference.records,reference);}catch{return {status:'withheld',reason:'invalid reference provenance'};}
 const reason=quality(clip,reference);if(reason)return {status:"withheld",reason};
 const x=clip.features?.[feature],a=range(x,clip);
 if(!a)return {status:"withheld",reason:"feature unavailable or insufficient confidence"};
 const rows=reference.records.filter(r=>!excludedClip(r)&&verifiedHand(r)===reference.hand&&r.identityReviewed===true&&r.viewReviewed===true&&r.pairReviewed===true&&r.referenceApproved===true&&r.id!==clip.id&&r.videoId!==clip.videoId&&r.sessionId!==clip.sessionId&&r.videoSHA256!==clip.videoSHA256&&String(r.techDiscId)!==String(clip.techDiscId)).map(r=>{const y=r.features?.[feature];return y?.kind===x.kind&&y.unit===x.unit?range(y,r):null;}).filter(Boolean);
 if(!rows.length)return {status:"withheld",reason:"no independent comparable reference"};
 const m=[median(rows.map(y=>y[0])),median(rows.map(y=>y[1]))];
 const exact=a[0]===a[1]&&rows.every(y=>y[0]===y[1]);
 return {status:"descriptive-only",feature,kind:x.kind,unit:x.unit,...(exact?{value:a[0],referenceMedian:m[0],difference:a[0]-m[0]}:{valueRange:a,referenceMedianRange:m,differenceRange:[a[0]-m[1],a[1]-m[0]]}),referenceRange:[Math.min(...rows.map(y=>y[0])),Math.max(...rows.map(y=>y[1]))],referenceCount:rows.length,referenceId:reference.id,frames:x.frames};
}
