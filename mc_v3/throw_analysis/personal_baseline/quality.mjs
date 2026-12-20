import {excludedClip,verifiedHand} from "./handedness.mjs";
export function quality(clip, reference) {
  if (!clip || !reference || !clip.id || !clip.player || !clip.throwType || !clip.viewId || !clip.poseVersion) return "missing provenance";
  if (excludedClip(clip)) return "excluded clip";
  if (verifiedHand(clip)==="unknown" || verifiedHand(clip)!==reference.hand) return "hand unverified or mismatch";
  if (["player","throwType","viewId","poseVersion"].some(k=>clip[k]!==reference[k])) return "reference mismatch";
  if (clip.viewReviewed!==true || clip.identityReviewed!==true) return "capture not reviewed";
  return null;
}
