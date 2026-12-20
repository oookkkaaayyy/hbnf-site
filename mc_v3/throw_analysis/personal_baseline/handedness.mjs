// Owner-reviewed labels, not a trained classifier. Diagnostics never authorize a hand.
export const ownerExamples=Object.freeze({"1778038544":"left","1771716142":"right"});
const excluded=new Set(["1778965480","1778965585","1778970129","1778969014","1771716142","1768696146","1768696752","1768696904","1768696993"]);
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
  return candidate?.reviewed===true && Number.isFinite(candidate.t) && candidate.t>=0 && Number.isInteger(candidate.frame) && candidate.frame>=0
    ? {status:"reviewed",t:candidate.t,frame:candidate.frame}
    : {status:"withheld"};
}
