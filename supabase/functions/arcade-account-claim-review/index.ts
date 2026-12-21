import { hbnfSubjectFromLocalUser, isHbnfAccountReviewer, parseClaimReview, parseLocalClaimRequest } from "./policy.mjs";

const LOCAL_ROOTS_URL = "https://wtymjxscneufjlkkywyg.supabase.co";
const LOCAL_ROOTS_PUBLISHABLE_KEY = "sb_publishable_rimiZU1rSfq1nCEOUBw3ew_1j_GuZUx";
const corsHeaders = {
  "access-control-allow-origin": "*",
  "access-control-allow-headers": "authorization, apikey, content-type",
  "access-control-allow-methods": "GET, POST, OPTIONS",
  "cache-control": "no-store",
};
const json = (status, value) => new Response(JSON.stringify(value), {
  status,
  headers: { ...corsHeaders, "content-type": "application/json; charset=utf-8" },
});
const serviceHeaders = (key) => ({ apikey: key, authorization: "Bearer " + key });
function authToken(request) {
  return (request.headers.get("authorization") || "").match(/^Bearer\s+(.+)$/i)?.[1] || null;
}
async function getAuthUser(url, key, token) {
  const response = await fetch(new URL("/auth/v1/user", url), {
    headers: { apikey: key, authorization: "Bearer " + token },
  });
  return response.ok ? await response.json() : null;
}
async function readClaim(supabaseUrl, serviceKey, subject) {
  const endpoint = new URL("/rest/v1/arcade_account_claims", supabaseUrl);
  endpoint.searchParams.set("select", "auth_user_id,player_id,status,requested_at,arcade_players(name)");
  endpoint.searchParams.set("auth_user_id", "eq." + subject);
  const response = await fetch(endpoint, { headers: serviceHeaders(serviceKey) });
  if (!response.ok) throw new Error("claim_read_failed");
  const rows = await response.json();
  const row = rows[0];
  if (!row) return { status: "unclaimed" };
  const relation = row.arcade_players;
  const name = Array.isArray(relation) ? relation[0] && relation[0].name : relation && relation.name;
  return { status: row.status, player_id: row.player_id, player_name: name || null };
}
async function localClaimAction(action, subject, supabaseUrl, serviceKey) {
  if (action.action === "status") return await readClaim(supabaseUrl, serviceKey, subject);
  const playerUrl = new URL("/rest/v1/arcade_players", supabaseUrl);
  playerUrl.searchParams.set("select", "id");
  playerUrl.searchParams.set("id", "eq." + action.playerId);
  playerUrl.searchParams.set("merged_into", "is.null");
  const player = await fetch(playerUrl, { headers: serviceHeaders(serviceKey) });
  if (!player.ok) return json(503, { error: "player_check_failed" });
  const players = await player.json();
  if (!players.length) return json(400, { error: "player_record_unavailable" });

  const claimsUrl = new URL("/rest/v1/arcade_account_claims", supabaseUrl);
  const response = await fetch(claimsUrl, {
    method: "POST",
    headers: { ...serviceHeaders(serviceKey), "content-type": "application/json", prefer: "return=minimal" },
    body: JSON.stringify({ auth_user_id: subject, player_id: action.playerId, status: "pending" }),
  });
  if (response.status === 409) return await readClaim(supabaseUrl, serviceKey, subject);
  if (!response.ok) return json(503, { error: "claim_submit_failed" });
  return await readClaim(supabaseUrl, serviceKey, subject);
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: corsHeaders });
  if (request.method !== "GET" && request.method !== "POST") return json(405, { error: "method_not_allowed" });
  const token = authToken(request);
  if (!token) return json(401, { error: "sign_in_required" });

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !anonKey || !serviceKey) return json(503, { error: "review_service_unavailable" });

  if (request.method === "POST") {
    let body;
    try { body = await request.json(); } catch { return json(400, { error: "invalid_request" }); }
    const localAction = parseLocalClaimRequest(body);
    if (localAction) {
      const localUser = await getAuthUser(LOCAL_ROOTS_URL, LOCAL_ROOTS_PUBLISHABLE_KEY, token);
      if (!localUser) return json(401, { error: "invalid_local_session" });
      const subject = hbnfSubjectFromLocalUser(localUser);
      if (!subject) return json(403, { error: "hbnf_identity_required" });
      try { return json(200, await localClaimAction(localAction, subject, supabaseUrl, serviceKey)); }
      catch { return json(503, { error: "claim_service_unavailable" }); }
    }

    const hbnfUser = await getAuthUser(supabaseUrl, anonKey, token);
    if (!hbnfUser) return json(401, { error: "invalid_session" });
    if (!isHbnfAccountReviewer(hbnfUser)) return json(403, { error: "reviewer_role_required" });
    const review = parseClaimReview(body);
    if (!review) return json(400, { error: "invalid_request" });
    const endpoint = new URL("/rest/v1/arcade_account_claims", supabaseUrl);
    endpoint.searchParams.set("auth_user_id", "eq." + review.claimAuthUserId);
    endpoint.searchParams.set("status", "eq.pending");
    const updateResponse = await fetch(endpoint, {
      method: "PATCH",
      headers: { ...serviceHeaders(serviceKey), "content-type": "application/json", prefer: "return=representation" },
      body: JSON.stringify({
        status: review.decision === "approve" ? "approved" : "rejected",
        reviewed_at: new Date().toISOString(),
        reviewed_by: hbnfUser.id,
      }),
    });
    if (updateResponse.status === 409) return json(409, { error: "player_already_linked" });
    if (!updateResponse.ok) return json(503, { error: "review_update_failed" });
    const rows = await updateResponse.json();
    if (!Array.isArray(rows) || rows.length !== 1) return json(409, { error: "claim_not_pending" });
    return json(200, { status: rows[0].status });
  }

  const reviewer = await getAuthUser(supabaseUrl, anonKey, token);
  if (!reviewer) return json(401, { error: "invalid_session" });
  if (!isHbnfAccountReviewer(reviewer)) return json(403, { error: "reviewer_role_required" });
  const endpoint = new URL("/rest/v1/arcade_account_claims", supabaseUrl);
  endpoint.searchParams.set("select", "auth_user_id,player_id,requested_at,arcade_players(name)");
  endpoint.searchParams.set("status", "eq.pending");
  endpoint.searchParams.set("order", "requested_at.asc");
  endpoint.searchParams.set("limit", "100");
  const listResponse = await fetch(endpoint, { headers: serviceHeaders(serviceKey) });
  if (!listResponse.ok) return json(503, { error: "review_list_failed" });
  return json(200, { claims: await listResponse.json() });
});
