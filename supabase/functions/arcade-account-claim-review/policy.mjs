const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isHbnfAccountReviewer(user) {
  const roles = user?.app_metadata?.roles;
  return Array.isArray(roles) && roles.includes("hbnf_account_reviewer");
}

export function parseClaimReview(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) return null;
  const keys = Object.keys(body).sort();
  if (keys.length !== 2 || keys[0] !== "claim_auth_user_id" || keys[1] !== "decision") return null;
  if (!UUID.test(body.claim_auth_user_id)) return null;
  if (body.decision !== "approve" && body.decision !== "reject") return null;
  return { claimAuthUserId: body.claim_auth_user_id.toLowerCase(), decision: body.decision };
}

export function hbnfSubjectFromLocalUser(user) {
  if (!Array.isArray(user?.identities)) return null;
  const identity = user.identities.find((item) => item && item.provider === "custom:hbnf-player");
  const subject = identity && identity.identity_data && identity.identity_data.sub;
  return typeof subject === "string" && UUID.test(subject) ? subject.toLowerCase() : null;
}

export function parseLocalClaimRequest(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) return null;
  if (body.action === "status" && Object.keys(body).length === 1) return { action: "status" };
  if (body.action === "submit" && Object.keys(body).length === 2 && typeof body.player_id === "string" && UUID.test(body.player_id)) {
    return { action: "submit", playerId: body.player_id.toLowerCase() };
  }
  return null;
}
