import {excludedClip,verifiedHand} from "./handedness.mjs";
import {quality} from "./quality.mjs";
export function compare(clip, reference, feature) {
  const reason=quality(clip,reference);
  if(reason) return {status:"withheld",reason};
  const x=clip.features?.[feature];
  if (!x || !Number.isFinite(x.value) || !["observed timing","observed projection","estimated angle"].includes(x.kind) || !x.unit || !Array.isArray(x.frames) || !x.frames.length) return {status:"withheld",reason:"feature unavailable"};
  const rows=reference.records.filter(r=>!excludedClip(r) && verifiedHand(r)===reference.hand && r.identityReviewed===true && r.viewReviewed===true && r.pairReviewed===true && r.referenceApproved===true && r.id!==clip.id && r.videoId!==clip.videoId && r.sessionId!==clip.sessionId).map(r=>r.features?.[feature]).filter(y=>y?.kind===x.kind && y.unit===x.unit && Number.isFinite(y.value));
  if(!rows.length) return {status:"withheld",reason:"no independent comparable reference"};
  const values=rows.map(y=>y.value).sort((a,b)=>a-b);
  const mid=(values[Math.floor((values.length-1)/2)]+values[Math.floor(values.length/2)])/2;
  return {status:"descriptive-only",feature,kind:x.kind,unit:x.unit,value:x.value,referenceMedian:mid,referenceRange:[values[0],values.at(-1)],difference:x.value-mid,referenceCount:values.length,referenceId:reference.id,frames:x.frames};
}
