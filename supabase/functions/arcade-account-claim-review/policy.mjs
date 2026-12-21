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
