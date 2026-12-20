// No corrective coaching until an independently reviewed evidence policy exists.
export function feedback(comparison) {
  if(comparison.status!=="descriptive-only") return {status:"withheld",reason:comparison.reason,corrections:[]};
  return {status:"descriptive-only",observation:comparison,corrections:[],performanceEstimate:null};
}
