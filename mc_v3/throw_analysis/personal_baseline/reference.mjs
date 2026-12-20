// No automatic selection of good throws or invented performance thresholds.
export function buildReference(records, spec) {
  if (!spec?.id || !spec.player || !spec.throwType || !spec.viewId || !spec.poseVersion) throw Error("reference provenance required");
  const seen=new Set();
  for(const r of records) {
    if (!r.id || seen.has(r.id) || !r.sessionId || !r.videoId || !r.techDiscId || r.pairReviewed!==true || r.referenceApproved!==true || ["player","throwType","viewId","poseVersion"].some(k=>r[k]!==spec[k])) throw Error("unqualified reference record");
    seen.add(r.id);
  }
  if (!records.length) throw Error("no reference records");
  return {...spec,records:structuredClone(records),status:"unvalidated"};
}
