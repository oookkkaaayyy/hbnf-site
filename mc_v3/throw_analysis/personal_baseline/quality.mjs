export function quality(clip, reference) {
  if (!clip || !reference || !clip.id || !clip.player || !clip.throwType || !clip.viewId || !clip.poseVersion) return "missing provenance";
  if (["player","throwType","viewId","poseVersion"].some(k=>clip[k]!==reference[k])) return "reference mismatch";
  if (clip.viewReviewed!==true || clip.identityReviewed!==true) return "capture not reviewed";
  return null;
}
