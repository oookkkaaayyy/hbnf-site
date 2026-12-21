import { isHbnfAccountReviewer, parseClaimReview } from "./policy.mjs";

const corsHeaders = {
  "access-control-allow-origin": "*",
  "access-control-allow-headers": "authorization, apikey, content-type",
  "access-control-allow-methods": "GET, POST, OPTIONS",
  "cache-control": "no-store",
};
const json = (status: number, value: unknown) => new Response(JSON.stringify(value), {
  status,
  headers: { ...corsHeaders, "content-type": "application/json; charset=utf-8" },
});

Deno.serve(async (request: Request) => {
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: corsHeaders });
  if (request.method !== "GET" && request.method !== "POST") return json(405, { error: "method_not_allowed" });
  const authorization = request.headers.get("authorization") || "";
  const token = authorization.match(/^Bearer\s+(.+)$/i)?.[1];
  if (!token) return json(401, { error: "sign_in_required" });

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !anonKey || !serviceKey) return json(503, { error: "review_service_unavailable" });

  const userResponse = await fetch(new URL("/auth/v1/user", supabaseUrl), {
    headers: { apikey: anonKey, authorization: "Bearer " + token },
  });
  if (!userResponse.ok) return json(401, { error: "invalid_session" });
  const user = await userResponse.json();
  if (!isHbnfAccountReviewer(user)) return json(403, { error: "reviewer_role_required" });

  const endpoint = new URL("/rest/v1/arcade_account_claims", supabaseUrl);
  const serviceHeaders = { apikey: serviceKey, authorization: "Bearer " + serviceKey };
  if (request.method === "GET") {
    endpoint.searchParams.set("select", "auth_user_id,player_id,requested_at,arcade_players(name)");
    endpoint.searchParams.set("status", "eq.pending");
    endpoint.searchParams.set("order", "requested_at.asc");
    endpoint.searchParams.set("limit", "100");
    const listResponse = await fetch(endpoint, { headers: serviceHeaders });
    if (!listResponse.ok) return json(503, { error: "review_list_failed" });
    return json(200, { claims: await listResponse.json() });
  }

  let body;
  try { body = await request.json(); } catch { return json(400, { error: "invalid_request" }); }
  const review = parseClaimReview(body);
  if (!review) return json(400, { error: "invalid_request" });
  endpoint.searchParams.set("auth_user_id", "eq." + review.claimAuthUserId);
  endpoint.searchParams.set("status", "eq.pending");
  const updateResponse = await fetch(endpoint, {
    method: "PATCH",
    headers: { ...serviceHeaders, "content-type": "application/json", prefer: "return=representation" },
    body: JSON.stringify({
      status: review.decision === "approve" ? "approved" : "rejected",
      reviewed_at: new Date().toISOString(),
      reviewed_by: user.id,
    }),
  });
  if (updateResponse.status === 409) return json(409, { error: "player_already_linked" });
  if (!updateResponse.ok) return json(503, { error: "review_update_failed" });
  const rows = await updateResponse.json();
  if (!Array.isArray(rows) || rows.length !== 1) return json(409, { error: "claim_not_pending" });
  return json(200, { status: rows[0].status });
});
