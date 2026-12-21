import {excludedClip,verifiedHand} from "./handedness.mjs";
// No automatic selection of good throws or invented performance thresholds.
export function buildReference(records, spec) {
  if (!spec?.id || !spec.player || !spec.throwType || !spec.viewId || !spec.poseVersion || !["left","right"].includes(spec.hand)) throw Error("reference provenance required");
  const seen=new Set(), videos=new Set(), hashes=new Set(), tech=new Set();
  for(const r of records) {
    if (excludedClip(r) || verifiedHand(r)!==spec.hand || r.identityReviewed!==true || r.viewReviewed!==true || !r.id || seen.has(r.id) || !r.sessionId || !r.videoId || videos.has(r.videoId) || !/^[a-f0-9]{64}$/.test(r.videoSHA256??'') || hashes.has(r.videoSHA256) || !r.techDiscId || tech.has(String(r.techDiscId)) || r.pairReviewed!==true || r.referenceApproved!==true || ["player","throwType","viewId","poseVersion"].some(k=>r[k]!==spec[k])) throw Error("unqualified reference record");
    seen.add(r.id); videos.add(r.videoId); hashes.add(r.videoSHA256); tech.add(String(r.techDiscId));
  }
  if (!records.length) throw Error("no reference records");
  return {...spec,records:structuredClone(records),status:"unvalidated"};
}
