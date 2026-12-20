export function playbackEvidence(result) {
  if(result?.status!=="descriptive-only") return {mode:"replay-only",markers:[]};
  return {mode:"comparison",referenceId:result.referenceId,markers:result.frames.map(frame=>({frame,feature:result.feature}))};
}
