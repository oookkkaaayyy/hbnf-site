import assert from "node:assert/strict";

await import("../tag-challenge-shared.js");

const TC = globalThis.HBNFTagChallenge;
assert.ok(TC, "Tag Challenge helpers should load");

const baseRoot = {
  bagTags: {
    players: [
      { name: "A", tag: 1 },
      { name: "B", tag: 2 },
      { name: "C", tag: 3 },
    ],
    manualEventBlockers: {},
  },
};

const challenge = TC.normalizeRound({
  id: "challenge-1",
  date: "2026-07-25",
  participants: [
    { name: "A", relativeToPar: 2, total: 56 },
    { name: "B", relativeToPar: -1, total: 53 },
    { name: "Guest", relativeToPar: 0, total: 54 },
  ],
});
const finalized = TC.finalizeRound(baseRoot, challenge);
assert.equal(TC.lookupTag(finalized.rootState.bagTags.players.reduce((out, row) => ({ ...out, [row.name]: row.tag }), {}), "B"), 1);
assert.equal(TC.lookupTag(finalized.rootState.bagTags.players.reduce((out, row) => ({ ...out, [row.name]: row.tag }), {}), "A"), 2);
assert.equal(TC.lookupTag(finalized.rootState.bagTags.players.reduce((out, row) => ({ ...out, [row.name]: row.tag }), {}), "C"), 3);
assert.equal(finalized.round.participants.find((row) => row.name === "Guest").tagAfter, null);
assert.match(TC.historyHtml(finalized.rootState), /A/);
assert.match(TC.historyHtml(finalized.rootState), /B/);

const glowRoot = {
  bagTags: {
    players: [
      { name: "A", tag: 1 },
      { name: "B", tag: 2 },
    ],
    manualEventBlockers: {},
  },
  glow: {
    weeks: {
      "2026-07-24": {
        players: [
          { name: "A", scores: [4, 4] },
          { name: "B", scores: [3, 4] },
        ],
        scorecardText: { holePars: {} },
      },
    },
  },
};
const glowTags = TC.computeCurrentTags(glowRoot).current;
assert.equal(glowTags.B, 1, "A no-par Glow round must rank by raw score, matching the live site");
assert.equal(glowTags.A, 2);

const skinsRoot = {
  bagTags: {
    players: [
      { name: "A", tag: 2 },
      { name: "B", tag: 1 },
      { name: "C", tag: 3 },
    ],
    manualEventBlockers: {},
  },
  skins: {
    weeks: {
      "2026-07-24": {
        finalized: true,
        front: {
          cards: [
            {
              id: "C1",
              playersText: "A\nB",
              winners: { 1: "C1_p_0" },
            },
          ],
        },
        back: { cards: [] },
      },
    },
  },
};
const beforeChallenge = TC.computeCurrentTags(skinsRoot).current;
assert.deepEqual(beforeChallenge, { A: 1, B: 2, C: 3 });

const afterChallenge = TC.finalizeRound(
  skinsRoot,
  TC.normalizeRound({
    id: "challenge-2",
    date: "2026-07-25",
    participants: [
      { name: "A", relativeToPar: 1, total: 55 },
      { name: "B", relativeToPar: -2, total: 52 },
    ],
  }),
);
const savedTags = Object.fromEntries(afterChallenge.rootState.bagTags.players.map((row) => [row.name, row.tag]));
assert.deepEqual(savedTags, { A: 2, B: 1, C: 3 });
assert.equal(
  Object.keys(afterChallenge.rootState.bagTags.manualEventBlockers).length,
  1,
  "The already-applied league result must be blocked after committing the Tag Challenge baseline",
);

const emptyPlayer = TC.normalizeParticipant({ name: "No Score", scores: Array(18).fill("") }, 0);
assert.equal(TC.roundMetric(emptyPlayer), Number.POSITIVE_INFINITY);

const twentySevenHoleRound = TC.normalizeRound({
  id: "challenge-27",
  date: "2026-07-25",
  holes: Array.from({ length: 27 }, (_, index) => ({
    number: index + 1,
    par: index === 26 ? 4 : 3,
  })),
  participants: [
    {
      name: "Long Course Player",
      scores: Array.from({ length: 27 }, (_, index) => (index === 26 ? 5 : 3)),
    },
  ],
});
assert.equal(twentySevenHoleRound.holes.length, 27);
assert.equal(twentySevenHoleRound.participants[0].scores.length, 27);
assert.equal(twentySevenHoleRound.participants[0].scores[26], 5);

console.log("Tag Challenge unit tests passed.");

// Regression: Tuesday Glow tag confirmation is per-round and server-authoritative.
import { readFile } from "node:fs/promises";
const meSource = await readFile(new URL("../mc_v3/site/me.js", import.meta.url), "utf8");
assert.match(meSource, /\['Player Profile','https:\/\/hbnightflyers\.com\/player-account\.html'\]/, "shared site menu must expose the player account from every participating site");
const nudge = meSource.match(/function roundTagNudge\(\)[\s\S]*?\n\}/)?.[0] || "";
assert.ok(nudge.includes("hbnf_round_tag_status_v1"), "nudge must consult the authoritative round status RPC");
assert.ok(nudge.includes("!st.active") && nudge.includes("st.finalized"), "nudge must ignore inactive/finalized rounds");
assert.ok(nudge.includes("!row||(row.status!=='confirmed'&&row.status!=='untagged')"), "players with no row or an unconfirmed row must be prompted; confirmed/untagged players are suppressed");
assert.ok(!nudge.includes("hbme_tagasked_"), "a device-local dismissal must not suppress future round confirmations");
const tagDialog = meSource.match(/function tagIfKnown\(n\)[\s\S]*?\n\}/)?.[0] || "";
assert.ok((tagDialog.match(/r.status!=='saved'/g) || []).length === 2, "save and forgotten-tag RPC outcomes must remain visible unless server confirms saved");
console.log("Tuesday Glow round-tag confirmation regression tests passed.");


const claimSql = await readFile(new URL("../mc_v3/sql/20261221_shared_account_claims_foundation.sql", import.meta.url), "utf8");
assert.match(claimSql, /enable row level security/i);
assert.match(claimSql, /revoke all on public\.arcade_account_claims from public, anon, authenticated/i);
assert.match(claimSql, /auth\.uid\(\)\s*=\s*auth_user_id/i);
assert.match(claimSql, /status\s*=\s*'pending'/i);
assert.match(claimSql, /where status\s*=\s*'approved'/i);
assert.doesNotMatch(claimSql, /grant\s+(?:all|update|delete)\s+on\s+public\.arcade_account_claims\s+to\s+authenticated/i);
console.log("Shared account claim authorization regression tests passed.");


const { hbnfSubjectFromLocalUser, isHbnfAccountReviewer, parseClaimReview, parseLocalClaimRequest } = await import("../supabase/functions/arcade-account-claim-review/policy.mjs");
assert.equal(isHbnfAccountReviewer({ app_metadata: { roles: ["hbnf_account_reviewer"] } }), true);
assert.equal(isHbnfAccountReviewer({ user_metadata: { roles: ["hbnf_account_reviewer"] } }), false);
assert.equal(isHbnfAccountReviewer({ app_metadata: { roles: ["admin"] } }), false);
const claimId = "2ce6ba6d-192f-4a6b-9d77-6216ee689123";
assert.deepEqual(parseClaimReview({ claim_auth_user_id: claimId, decision: "approve" }), { claimAuthUserId: claimId, decision: "approve" });
assert.equal(parseClaimReview({ claim_auth_user_id: claimId, player_id: "another-player", decision: "approve" }), null);
assert.equal(parseClaimReview({ claim_auth_user_id: claimId, decision: "overwrite" }), null);
assert.equal(parseClaimReview({ claim_auth_user_id: "not-a-uuid", decision: "reject" }), null);
const sharedSubject = "82a9ec12-5c44-4204-91bc-48c4c85f0312";
assert.equal(hbnfSubjectFromLocalUser({ identities: [{ provider: "custom:hbnf-player", identity_data: { sub: sharedSubject } }] }), sharedSubject);
assert.equal(hbnfSubjectFromLocalUser({ identities: [{ provider: "email", identity_data: { sub: sharedSubject } }] }), null);
assert.equal(hbnfSubjectFromLocalUser({ identities: [{ provider: "custom:hbnf-player", identity_data: { sub: "not-a-uuid" } }] }), null);
assert.deepEqual(parseLocalClaimRequest({ action: "status" }), { action: "status" });
assert.deepEqual(parseLocalClaimRequest({ action: "submit", player_id: claimId }), { action: "submit", playerId: claimId });
assert.equal(parseLocalClaimRequest({ action: "submit", player_id: claimId, auth_user_id: sharedSubject }), null);
assert.equal(parseLocalClaimRequest({ action: "submit", player_id: "not-a-uuid" }), null);
console.log("Account review authorization policy tests passed.");

assert.match(claimSql, /arcade_account_claim_candidates_v1/);
assert.match(claimSql, /returns table\(player_id uuid, display_name text\)/i);
assert.match(claimSql, /p\.merged_into is null/i);
assert.match(claimSql, /function public\.arcade_account_profile_v1\(\)/i);
assert.match(claimSql, /c\.auth_user_id=auth\.uid\(\) and c\.status='approved'/i);
assert.match(claimSql, /hbnf_current_tag_entries/i);
assert.match(claimSql, /function public\.arcade_account_profile_set_tag_v1/i);
assert.match(claimSql, /app_metadata'->'roles'\) \? 'hbnf_account_reviewer'/i);
assert.match(claimSql, /reason','tag_taken'/i);
assert.match(claimSql, /hbnf_set_current_tag_holder_v2/i);
assert.match(claimSql, /grant execute on function public\.arcade_account_profile_set_tag_v1\(integer,bigint,timestamptz\) to authenticated, service_role/i);
console.log("Account candidate RPC regression tests passed.");


// Regression: shared menu exposes the current player and opens the picker in place.
assert.match(meSource, /var label=x\[1\]\.indexOf\('player-account\.html'\)>=0\?\(NAME\?'Profile: '\+NAME:guest\?'Profile: Guest':'Player profile'\)/);
assert.match(meSource, /a\\[href\\*="player-account\\.html"\\];if\\(a\\)\\{e\\.preventDefault\\(\\);close\\(\\);pick\\(\\);return\\}/);
console.log("Shared menu profile overlay regression checks passed.");
