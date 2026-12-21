import {bounds} from "./events.mjs";
// Owner-reviewed labels, not a trained classifier. Diagnostics never authorize a hand.
export const ownerExamples=Object.freeze({"1783195053":"left","1778038544":"left","1771716142":"right"});
const excluded=new Set(["1783195053","1778965480","1778965585","1778970129","1778969014","1771716142","1768696146","1768696752","1768696904","1768696993"]);
export function excludedClip(record) {
  return [record?.id,record?.techDiscId,record?.videoId].some(id=>excluded.has(String(id)));
}
export function verifiedHand(record) {
  const h=record?.handReview;
  if (!h || !["left","right"].includes(h.hand) || h.source!=="visual-review" || !h.reviewer || !record.videoId || h.videoId!==record.videoId) return "unknown";
  for(const id of [record.id,record.techDiscId,record.videoId]) {
    if(Object.hasOwn(ownerExamples,String(id)) && ownerExamples[String(id)]!==h.hand) return "unknown";
  }
  return h.hand;
}
// No fallback to a rejected candidate, and no automatic classification from pose.
export function releaseEvidence(candidate) {
  const b=bounds(candidate);
  if(!b)return {status:"withheld"};
  return b.lo===b.hi&&b.frames[0]===b.frames[1]?{status:"reviewed",t:b.lo,frame:b.frames[0]}:{status:"reviewed",startT:b.lo,endT:b.hi,startFrame:b.frames[0],endFrame:b.frames[1]};
}
