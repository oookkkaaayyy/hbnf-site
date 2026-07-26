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

console.log("Tag Challenge unit tests passed.");
