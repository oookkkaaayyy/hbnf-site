// Explicit caller-selected confidence threshold; no interpolation or inferred identity.
export function confidentFrame(frame, requiredJoints, threshold) {
 if(frame?.status!=="single-person"||!Array.isArray(requiredJoints)||!requiredJoints.length||!Number.isFinite(threshold)||threshold<=0||threshold>1)return false;
 return requiredJoints.every(name=>{
  const j=frame.joints?.[name];
  return j&&Number.isFinite(j.x)&&Number.isFinite(j.y)&&Number.isFinite(j.confidence)&&j.confidence>=threshold&&j.confidence<=1;
 });
}
