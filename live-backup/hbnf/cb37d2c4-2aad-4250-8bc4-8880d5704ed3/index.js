var __defProp = Object.defineProperty;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
var __esm = (fn, res, err) => function __init() {
  if (err) throw err[0];
  try {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  } catch (e) {
    throw err = [e], e;
  }
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// src/udisc-glow-event-bindings.mjs
function isHbnfGlowDoublesEventId(value) {
  return typeof value === "string" && (NEW_HBNF_GLOW_EVENT_ID.test(value) || /^hb-night-flyers-hb-glow-doubles(?:-[a-z0-9]+)*-[A-Za-z0-9]{6}$/.test(value));
}
function isHbnfGlowEventId(value) {
  return isHbnfGlowDoublesEventId(value) || typeof value === "string" && /^hb-night-flyers-hb-glow-monthly-[A-Za-z0-9]{6}$/.test(value);
}
function isDate(value) {
  if (typeof value !== "string" || !DATE.test(value)) return false;
  const parsed = /* @__PURE__ */ new Date(`${value}T12:00:00.000Z`);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}
function localDate(instant) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Los_Angeles",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).format(new Date(instant));
}
function validateGlowEventBinding(row) {
  if (!row || typeof row !== "object" || Array.isArray(row)) throw new Error("Glow event binding is invalid.");
  const eventId = String(row.event_id ?? row.eventId ?? "");
  const weekDate = String(row.event_date ?? row.weekDate ?? "");
  const windowStart = String(row.window_start ?? row.windowStart ?? "");
  const windowEnd = String(row.window_end ?? row.windowEnd ?? "");
  const startMs = Date.parse(windowStart);
  const endMs = Date.parse(windowEnd);
  if (!isHbnfGlowDoublesEventId(eventId) || !isDate(weekDate) || (/* @__PURE__ */ new Date(`${weekDate}T12:00:00.000Z`)).getUTCDay() !== 2 || !ISO_INSTANT.test(windowStart) || !ISO_INSTANT.test(windowEnd) || !Number.isFinite(startMs) || !Number.isFinite(endMs) || endMs <= startMs || endMs - startMs > MAX_WINDOW_MS || localDate(startMs) !== weekDate || localDate(endMs) !== weekDate) {
    throw new Error("Glow event binding identity, Tuesday date, or local event window is invalid.");
  }
  return { eventId, weekDate, windowStart: new Date(startMs).toISOString(), windowEnd: new Date(endMs).toISOString() };
}
function selectGlowEventBinding(rows, now = /* @__PURE__ */ new Date()) {
  if (!Array.isArray(rows)) throw new Error("Glow event binding read is invalid.");
  if (rows.length === 0) return null;
  if (rows.length !== 1) throw new Error("More than one HBNF Glow event is bound to the active window.");
  const binding = validateGlowEventBinding(rows[0]);
  const instant = now instanceof Date ? now.getTime() : Date.parse(now);
  if (!Number.isFinite(instant) || instant < Date.parse(binding.windowStart) || instant > Date.parse(binding.windowEnd)) return null;
  return binding;
}
var NEW_HBNF_GLOW_EVENT_ID, DATE, ISO_INSTANT, MAX_WINDOW_MS;
var init_udisc_glow_event_bindings = __esm({
  "src/udisc-glow-event-bindings.mjs"() {
    NEW_HBNF_GLOW_EVENT_ID = /^hb-glow-doubles-[A-Za-z0-9]{6}$/;
    DATE = /^20\d{2}-\d{2}-\d{2}$/;
    ISO_INSTANT = /^20\d{2}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,6})?(?:Z|[+-]\d{2}:\d{2})$/;
    MAX_WINDOW_MS = 12 * 60 * 60 * 1e3;
    __name(isHbnfGlowDoublesEventId, "isHbnfGlowDoublesEventId");
    __name(isHbnfGlowEventId, "isHbnfGlowEventId");
    __name(isDate, "isDate");
    __name(localDate, "localDate");
    __name(validateGlowEventBinding, "validateGlowEventBinding");
    __name(selectGlowEventBinding, "selectGlowEventBinding");
  }
});

// src/udisc-glow-events.mjs
function decodeHtmlText(value) {
  return String(value || "").replace(/<[^>]*>/g, " ").replace(/&nbsp;|&#160;/gi, " ").replace(/&amp;/gi, "&").replace(/&quot;|&#34;/gi, '"').replace(/&#39;|&apos;/gi, "'").replace(/&lt;/gi, "<").replace(/&gt;/gi, ">").replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n))).replace(/\s+/g, " ").trim();
}
function parseUdiscGlowEvents(html) {
  if (typeof html !== "string" || !html.trim()) throw new Error("The UDisc schedule page is empty.");
  const months = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
  const events = /* @__PURE__ */ new Map();
  const anchors = /<a\b([^>]*?)href\s*=\s*(["'])(.*?)\2([^>]*)>([\s\S]*?)<\/a\s*>/gi;
  let match;
  while (match = anchors.exec(html)) {
    let link;
    try {
      link = new URL(match[3], "https://udisc.com");
    } catch {
      continue;
    }
    if (link.origin !== "https://udisc.com") continue;
    const eventMatch = link.pathname.match(/^\/events\/([^/]+)\/leaderboard\/?$/);
    if (!eventMatch) continue;
    const eventId = eventMatch[1];
    if (!isHbnfGlowEventId(eventId) || /test/i.test(eventId)) continue;
    const label = decodeHtmlText(match[5]);
    const dateMatch = label.match(/\b(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)\s+(\d{1,2})\b[\s\S]*?\b(20\d{2})\b/i);
    if (!dateMatch) continue;
    const month = months[dateMatch[1].toLowerCase()];
    const day = Number(dateMatch[2]);
    const year = Number(dateMatch[3]);
    const date = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    const title = eventId.replace(/-[A-Za-z0-9]{4,12}$/, "").split("-").map((word) => word ? word[0].toUpperCase() + word.slice(1) : "").join(" ");
    events.set(eventId, { eventId, date, title, url: `https://udisc.com/events/${eventId}/leaderboard` });
  }
  return [...events.values()].sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title)).slice(0, 25);
}
var init_udisc_glow_events = __esm({
  "src/udisc-glow-events.mjs"() {
    init_udisc_glow_event_bindings();
    __name(decodeHtmlText, "decodeHtmlText");
    __name(parseUdiscGlowEvents, "parseUdiscGlowEvents");
  }
});

// worker-private/udisc-glow-reconcile.mjs
function validateIdentityEvidence(evidence) {
  if (!evidence || typeof evidence !== "object" || Array.isArray(evidence)) throw Error("Load a private identity-evidence JSON object.");
  if (!evidence.aliases || typeof evidence.aliases !== "object" || Array.isArray(evidence.aliases)) throw Error("Identity evidence needs an aliases object from Glow state.");
  const aliases2 = {};
  for (const [alias, canonical2] of Object.entries(evidence.aliases)) {
    if (text(alias) && text(canonical2)) aliases2[text(alias)] = text(canonical2);
  }
  const historicalNames = [...new Set((Array.isArray(evidence.historicalNames) ? evidence.historicalNames : []).map(text).filter((name) => name && !/^fixture\b/i.test(name)))];
  const tagEvidence = (Array.isArray(evidence.tagEvidence) ? evidence.tagEvidence : []).filter((row) => text(row?.playerName)).map((row) => ({
    playerName: text(row.playerName),
    eventType: text(row.eventType)
    // player_key is deliberately discarded: it is name-derived tag data, not a person identity.
  }));
  const candidates = [.../* @__PURE__ */ new Set([...Object.values(aliases2), ...historicalNames])].sort((a, b) => a.localeCompare(b));
  return Object.freeze({ aliases: Object.freeze(aliases2), historicalNames: Object.freeze(historicalNames), tagEvidence: Object.freeze(tagEvidence), candidates: Object.freeze(candidates), provenance: evidence.provenance || {} });
}
function memberKey(member) {
  const username = norm(member?.username);
  return username ? `udisc:${username}` : `name:${norm(member?.name)}`;
}
function aliasCandidatesFor(name, evidence) {
  const sourceKey = norm(name);
  return [...new Set(Object.entries(evidence.aliases).filter(([alias]) => norm(alias) === sourceKey).map(([, canonical2]) => canonical2))];
}
function historyCandidatesFor(name, evidence) {
  const sourceKey = norm(name);
  return [...new Set(evidence.historicalNames.filter((candidate) => norm(candidate) === sourceKey))];
}
function buildReviewedCrosswalk(model, evidenceInput, decisions = {}) {
  const evidence = evidenceInput?.candidates ? evidenceInput : validateIdentityEvidence(evidenceInput);
  const observations = /* @__PURE__ */ new Map();
  for (const snapshot of model?.snapshots || []) for (const row of snapshot.rows || []) {
    row.members.forEach((name, index) => {
      const member = { name: text(name), username: row.memberAlignment ? text(row.usernames?.[index]) : "" };
      const key2 = memberKey(member);
      if (!observations.has(key2)) observations.set(key2, { key: key2, username: member.username, names: /* @__PURE__ */ new Set(), observations: [] });
      const item = observations.get(key2);
      if (member.name) item.names.add(member.name);
      item.observations.push({ sourceRow: row.sourceRow, sourceTeam: row.sourceTeam, sourceRank: row.sourceRank, eventId: snapshot.eventId });
    });
  }
  const crosswalk = [...observations.values()].map((item) => {
    const names = [...item.names];
    const aliasCandidates = [...new Set(names.flatMap((name) => aliasCandidatesFor(name, evidence)))];
    const historyCandidates = [...new Set(names.flatMap((name) => historyCandidatesFor(name, evidence)))];
    const tagNameEvidence = evidence.tagEvidence.filter((tag) => names.some((name) => norm(tag.playerName) === norm(name)));
    const evidenceCandidates = [.../* @__PURE__ */ new Set([...aliasCandidates, ...historyCandidates])];
    const firstNameOnly = names.some((name) => name.split(/[\s_]+/).filter(Boolean).length === 1);
    const conflict = evidenceCandidates.length > 1;
    const decision = decisions[item.key];
    let status, suggestedCanonicalNames = evidenceCandidates, canonicalName = null, matchMethod = null;
    if (decision?.canonicalName) {
      const chosen = evidence.candidates.find((candidate) => norm(candidate) === norm(decision.canonicalName));
      if (!chosen) throw Error(`Review decision for ${item.username || names[0]} selects a name outside the supplied Glow evidence.`);
      status = "reviewed";
      canonicalName = chosen;
      matchMethod = "explicit_owner_review";
    } else if (conflict) status = "conflict";
    else if (evidenceCandidates.length) status = firstNameOnly ? "first_name_review" : "suggested_review";
    else if (tagNameEvidence.length) status = "tag_only_review";
    else status = "unmatched";
    const evidenceKinds = [];
    if (aliasCandidates.length) evidenceKinds.push("exact_playerAliases_key");
    if (historyCandidates.length) evidenceKinds.push("exact_historical_Glow_partner_name");
    if (tagNameEvidence.length) evidenceKinds.push("exact_historical_tag_display_name_only");
    if (firstNameOnly) evidenceKinds.push("first_name_only_never_auto_confirmed");
    return Object.freeze({ key: item.key, username: item.username, sourceNames: Object.freeze(names), status, canonicalName, suggestedCanonicalNames: Object.freeze(suggestedCanonicalNames), aliasCandidates: Object.freeze(aliasCandidates), historyCandidates: Object.freeze(historyCandidates), tagNameEvidence: Object.freeze(tagNameEvidence.map((t) => ({ playerName: t.playerName, eventType: t.eventType }))), evidenceKinds: Object.freeze(evidenceKinds), observations: Object.freeze(item.observations) });
  });
  return Object.freeze(crosswalk);
}
function buildGlowProposal(model, evidenceInput, decisions = {}, options = {}) {
  const snapshot = model?.snapshots?.at(-1);
  if (!snapshot) throw Error("Load a UDisc snapshot before proposing a Glow week.");
  const weekDate = String(options.weekDate || snapshot.weekDate || snapshot.eventId || "").trim();
  const evidence = evidenceInput?.candidates ? evidenceInput : validateIdentityEvidence(evidenceInput);
  const crosswalk = buildReviewedCrosswalk(model, evidence, decisions);
  const byKey = new Map(crosswalk.map((item) => [item.key, item]));
  const canonicalRowUse = /* @__PURE__ */ new Map();
  snapshot.rows.forEach((row, rowIndex) => row.members.forEach((name, memberIndex) => {
    const key2 = memberKey({ name, username: row.memberAlignment ? row.usernames?.[memberIndex] : "" });
    const canonical2 = byKey.get(key2)?.canonicalName;
    if (!canonical2) return;
    if (!canonicalRowUse.has(norm(canonical2))) canonicalRowUse.set(norm(canonical2), /* @__PURE__ */ new Set());
    canonicalRowUse.get(norm(canonical2)).add(rowIndex);
  }));
  const duplicateCanonicalRows = new Set([...canonicalRowUse.values()].filter((rows) => rows.size > 1).flatMap((rows) => [...rows]));
  const proposalPlayers = snapshot.rows.map((row, index) => {
    const memberMappings = row.members.map((name, memberIndex) => {
      const key2 = memberKey({ name, username: row.memberAlignment ? row.usernames?.[memberIndex] : "" });
      const mapping = row.memberAlignment ? byKey.get(key2) : null;
      const status = mapping?.status || (row.memberAlignment ? "unmatched" : "conflict");
      return { ...mapping || { key: key2, status, canonicalName: null, suggestedCanonicalNames: [], evidenceKinds: row.memberAlignment ? [] : ["member_username_count_mismatch"], username: text(row.usernames?.[memberIndex]), sourceNames: [name] }, destinationName: mapping?.canonicalName || text(name), destinationNameSource: mapping?.canonicalName ? "reviewed_glow_name" : "preserved_udisc_name" };
    });
    const partner1 = memberMappings[0]?.destinationName || "";
    const partner2 = memberMappings[1]?.destinationName || "";
    const preservedNames = memberMappings.filter((item) => item.destinationNameSource === "preserved_udisc_name");
    const holesComplete = Boolean(row.holesComplete);
    const issues = preservedNames.map((item) => "identity_name_preserved_as_supplied:" + (item.sourceNames?.[0] || item.username || "unknown"));
    if (!row.memberAlignment) issues.push("source_name_username_member_count_mismatch");
    if (!holesComplete) issues.push(`incomplete_holes:${row.holesCompleted}/18`);
    if (duplicateCanonicalRows.has(index)) issues.push("canonical_name_reused_across_event_teams");
    const proposalId = `PROPOSED_${String(index + 1).padStart(2, "0")}`;
    const entry = Object.freeze({
      id: proposalId,
      name: partner1 && partner2 ? `${partner1} / ${partner2}` : partner1 || partner2,
      partner1,
      partner2,
      cardId: "C1",
      scores: Object.freeze(row.scores.map((score) => score == null ? "" : String(score))),
      removed: false
    });
    return Object.freeze({
      destinationEntry: entry,
      source: Object.freeze({ sourceRow: row.sourceRow, sourceTeam: row.sourceTeam, sourceRank: row.sourceRank, sourceRankRaw: row.sourceRankRaw, division: row.division, relativeScore: row.relativeScore, strokeTotal: row.strokeTotal, holeStrokesTotal: row.holeStrokesTotal, holeScores: Object.freeze([...row.scores]), holesCompleted: row.holesCompleted, holesComplete, memberMappings: Object.freeze(memberMappings), issues: Object.freeze(issues) })
    });
  });
  const identityIssues = crosswalk.filter((item) => item.status !== "reviewed").map((item) => ({ sourceNames: item.sourceNames, username: item.username, status: item.status, suggestedCanonicalNames: item.suggestedCanonicalNames, evidenceKinds: item.evidenceKinds, disposition: "preserved_source_name_for_later_review" }));
  const incompleteRows = proposalPlayers.filter((item) => !item.source.holesComplete).length;
  const unresolvedEntryCount = proposalPlayers.filter((item) => item.source.memberMappings.some((member) => !member.destinationName) || item.source.issues.includes("canonical_name_reused_across_event_teams")).length;
  const proposedPlayers = proposalPlayers.map((item) => item.destinationEntry);
  const snapshotHistory = (model.snapshots || []).map((item, historyIndex) => Object.freeze({
    localImportNumber: item.localImportNumber || historyIndex + 1,
    eventId: item.eventId,
    observedAtLocal: item.observedAtLocal,
    sourceUpdatedAt: item.sourceUpdatedAt,
    freshness: item.freshness || "upstream_freshness_unknown",
    contentSignature: item.contentSignature,
    rowCount: item.rows.length,
    rows: Object.freeze(item.rows.map((row) => Object.freeze({ sourceRow: row.sourceRow, sourceTeam: row.sourceTeam, sourceRank: row.sourceRank, sourceRankRaw: row.sourceRankRaw, usernames: Object.freeze([...row.usernames]), relativeScore: row.relativeScore, strokeTotal: row.strokeTotal, holeScores: Object.freeze([...row.scores]), holesCompleted: row.holesCompleted, holesComplete: row.holesComplete })))
  }));
  const correctionDiffs = [];
  for (let i = 1; i < snapshotHistory.length; i++) {
    const before = snapshotHistory[i - 1], after = snapshotHistory[i];
    const rowCount = Math.max(before.rows.length, after.rows.length);
    for (let rowIndex = 0; rowIndex < rowCount; rowIndex++) {
      const oldRow = before.rows[rowIndex], newRow = after.rows[rowIndex];
      if (!oldRow || !newRow) {
        correctionDiffs.push(Object.freeze({ fromImport: before.localImportNumber, toImport: after.localImportNumber, sourceRow: newRow?.sourceRow ?? oldRow?.sourceRow ?? rowIndex + 2, changedFields: Object.freeze({ row: [oldRow ? "present" : "absent", newRow ? "present" : "absent"] }) }));
        continue;
      }
      const changedFields = {};
      for (const field of ["sourceTeam", "sourceRank", "sourceRankRaw", "usernames", "relativeScore", "strokeTotal", "holeScores", "holesCompleted", "holesComplete"]) if (JSON.stringify(oldRow[field]) !== JSON.stringify(newRow[field])) changedFields[field] = [oldRow[field], newRow[field]];
      if (Object.keys(changedFields).length) correctionDiffs.push(Object.freeze({ fromImport: before.localImportNumber, toImport: after.localImportNumber, sourceRow: newRow.sourceRow, changedFields: Object.freeze(changedFields) }));
    }
  }
  const week = Object.freeze({
    date: weekDate,
    activeWeek: weekDate,
    cards: Object.freeze([Object.freeze({ id: "C1", finalized: false, players: Object.freeze(proposedPlayers) })]),
    players: Object.freeze(proposedPlayers),
    scoresLocked: false
  });
  return Object.freeze({
    schema: "hbnf.glow.proposed-week.v1",
    disposition: "PROPOSED_ONLY_NOT_DELIVERED",
    writeTarget: null,
    event: Object.freeze({ eventId: snapshot.eventId, weekDate, observedAtLocal: snapshot.observedAtLocal, sourceUpdatedAt: snapshot.sourceUpdatedAt, sourceFreshness: snapshot.freshness || "upstream_freshness_unknown", localImportNumber: snapshot.localImportNumber, contentSignature: snapshot.contentSignature }),
    destination: Object.freeze({ contract: "Glow week: cards[].players[] and players[] entries with id,name,partner1,partner2,cardId,scores[18],removed", week }),
    sourceProvenance: Object.freeze({ source: "local UDisc XLSX/CSV snapshot", rowOrderPreserved: true, snapshotHistory: Object.freeze(snapshotHistory), correctionDiffs: Object.freeze(correctionDiffs), udiscRanksPreserved: proposalPlayers.map((item) => ({ sourceRow: item.source.sourceRow, rank: item.source.sourceRank, rawRank: item.source.sourceRankRaw, division: item.source.division })), relativeVsStrokeScores: proposalPlayers.map((item) => ({ sourceRow: item.source.sourceRow, relativeScore: item.source.relativeScore, strokeTotal: item.source.strokeTotal, holeStrokesTotal: item.source.holeStrokesTotal })), rowEvidence: Object.freeze(proposalPlayers.map((item) => item.source)) }),
    identityReview: Object.freeze({ required: false, decisionDeferred: true, reviewedCrosswalk: crosswalk, unresolved: Object.freeze(identityIssues) }),
    issues: Object.freeze({ unresolvedIdentityCount: identityIssues.length, preservedSourceNameCount: proposalPlayers.reduce((n, item) => n + item.source.memberMappings.filter((member) => member.destinationNameSource === "preserved_udisc_name").length, 0), rowsWithUnresolvedIdentity: unresolvedEntryCount, incompleteRoundRows: incompleteRows, duplicateCanonicalTeamRows: proposalPlayers.filter((item) => item.source.issues.includes("canonical_name_reused_across_event_teams")).length }),
    readyForSeparateHumanIntegrationReview: incompleteRows === 0 && unresolvedEntryCount === 0
  });
}
var text, norm;
var init_udisc_glow_reconcile = __esm({
  "worker-private/udisc-glow-reconcile.mjs"() {
    text = /* @__PURE__ */ __name((value) => String(value ?? "").trim(), "text");
    norm = /* @__PURE__ */ __name((value) => text(value).normalize("NFKC").toLocaleLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim(), "norm");
    __name(validateIdentityEvidence, "validateIdentityEvidence");
    __name(memberKey, "memberKey");
    __name(aliasCandidatesFor, "aliasCandidatesFor");
    __name(historyCandidatesFor, "historyCandidatesFor");
    __name(buildReviewedCrosswalk, "buildReviewedCrosswalk");
    __name(buildGlowProposal, "buildGlowProposal");
  }
});

// src/udisc-glow-sync.mjs
function mappedName(value, aliases2) {
  const source = text2(value);
  const key2 = norm2(source);
  const match = Object.entries(aliases2 || {}).find(([alias]) => norm2(alias) === key2);
  return text2(match?.[1]) || source;
}
function pairKey(names) {
  return names.map(norm2).filter(Boolean).sort().join("\0");
}
function contentForSignature(proposal) {
  const rows = proposal.destination.week.players.map((player, index) => {
    const evidence = proposal.sourceProvenance.rowEvidence[index] || {};
    return {
      partner1: player.partner1,
      partner2: player.partner2,
      scores: player.scores,
      rank: evidence.sourceRank,
      rawRank: evidence.sourceRankRaw,
      relativeScore: evidence.relativeScore,
      strokeTotal: evidence.strokeTotal,
      sourceRow: evidence.sourceRow
    };
  });
  return JSON.stringify({ eventId: proposal.event.eventId, weekDate: proposal.event.weekDate, rows });
}
async function fingerprint(proposal) {
  const bytes = new TextEncoder().encode(contentForSignature(proposal));
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}
function cardEntryName(entry, aliases2) {
  return [mappedName(entry?.partner1, aliases2), mappedName(entry?.partner2, aliases2)].filter(Boolean);
}
async function prepareGlowWeekSync(currentWeek, proposal, options = {}) {
  if (!proposal || proposal.schema !== "hbnf.glow.proposed-week.v1" || proposal.disposition !== "PROPOSED_ONLY_NOT_DELIVERED") {
    throw Error("Expected a read-only Glow proposal.");
  }
  if ((proposal.issues?.duplicateCanonicalTeamRows || 0) > 0) throw Error("The proposal reuses a canonical Glow team identity.");
  const proposedWeek = proposal.destination?.week;
  const eventId = text2(proposal.event?.eventId);
  const weekDate = text2(proposal.event?.weekDate);
  if (!/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(weekDate) || proposedWeek?.date !== weekDate) throw Error("The proposal event date is invalid.");
  if (!eventId || proposedWeek?.activeWeek !== weekDate) throw Error("The proposal event identity is invalid.");
  if (currentWeek && currentWeek.date && currentWeek.date !== weekDate) throw Error("The selected Glow week does not match the UDisc event date.");
  const incoming = proposedWeek.players;
  const provenanceRows = proposal.sourceProvenance?.rowEvidence;
  if (!Array.isArray(incoming) || !incoming.length || !Array.isArray(provenanceRows) || provenanceRows.length !== incoming.length) {
    throw Error("The proposal team and provenance rows do not align.");
  }
  for (const [index, player] of incoming.entries()) {
    if (!text2(player.partner1) && !text2(player.partner2) || !Array.isArray(player.scores) || player.scores.length !== 18) {
      throw Error(`Proposal row ${index + 1} must have at least one name and exactly 18 scores.`);
    }
    if (player.scores.some((score) => score !== "" && !/^\d{1,2}$/.test(String(score)))) throw Error(`Proposal row ${index + 1} contains an invalid hole score.`);
  }
  const base = currentWeek ? clone(currentWeek) : {
    date: weekDate,
    activeWeek: weekDate,
    cards: [{ id: "C1", finalized: false, players: [] }],
    players: [],
    scoresLocked: false
  };
  base.date = weekDate;
  if (base.scoresLocked) throw Error("This Glow week is locked.");
  if (!Array.isArray(base.cards)) base.cards = [];
  if (!Array.isArray(base.players)) base.players = [];
  if (base.cards.some((card) => card.finalized)) throw Error("A Glow card is finalized; the event update was stopped.");
  if (!base.cards.length) base.cards.push({ id: "C1", finalized: false, players: [] });
  const aliases2 = options.aliases || {};
  const signature = await fingerprint(proposal);
  const prior = base.udiscSync;
  const namesCurrent = () => {
    const rows = prior?.latest?.rows;
    if (!Array.isArray(rows) || rows.length !== incoming.length) return true;
    const playersById = new Map((base.players || []).map((p) => [text2(p.id), p]));
    return incoming.every((entry, index) => {
      const player = playersById.get(text2(rows[index]?.glowTeamId));
      return !player || (text2(player.partner1) === mappedName(entry.partner1, aliases2) && text2(player.partner2) === mappedName(entry.partner2, aliases2));
    });
  };
  if (prior?.eventId === eventId && prior?.latest?.signature === signature && namesCurrent()) {
    return Object.freeze({ changed: false, reason: "same_snapshot", week: currentWeek, signature });
  }
  const entries = /* @__PURE__ */ new Map();
  const existingPlayers = new Map(base.players.map((player) => [text2(player.id), player]));
  const priorImportedRows = new Map((Array.isArray(prior?.latest?.rows) ? prior.latest.rows : []).map((row) => [text2(row.glowTeamId), row]));
  for (const card of base.cards) {
    for (const entry of card.players || []) {
      const id = text2(entry?.id);
      if (!id) throw Error("Glow contains a card entry without an ID.");
      if (entries.has(id)) throw Error("Glow contains a duplicate card-entry ID.");
      const names = cardEntryName(entry, aliases2);
      entries.set(id, { card, entry, names, key: pairKey(names) });
    }
  }
  const used = /* @__PURE__ */ new Set();
  const sourcePairs = /* @__PURE__ */ new Set();
  const incomingRecords = [];
  const newTeams = [];
  for (let index = 0; index < incoming.length; index++) {
    const player = incoming[index];
    const evidence = provenanceRows[index];
    const names = [mappedName(player.partner1, aliases2), mappedName(player.partner2, aliases2)];
    const key2 = pairKey(names);
    if (sourcePairs.has(key2)) throw Error("UDisc contains a duplicate team identity.");
    sourcePairs.add(key2);
    const exact = [...entries.entries()].filter(([id2, item]) => item.key === key2 && !used.has(id2));
    let id = "";
    let match = null;
    if (exact.length > 1) throw Error("The Glow team identity is ambiguous.");
    if (exact.length === 1) {
      [id, match] = exact[0];
    } else {
      const sourceNames = new Set(names.map(norm2).filter(Boolean));
      const overlaps = [...entries.entries()].filter(([candidateId, item]) => !used.has(candidateId) && item.names.some((name) => sourceNames.has(norm2(name))));
      if (overlaps.length > 1) throw Error("A changed UDisc partnership matches multiple Glow teams.");
      if (overlaps.length === 1) [id, match] = overlaps[0];
    }
    if (id) used.add(id);
    else {
      id = `UDISC_${weekDate.replaceAll("-", "")}_${String(index + 1).padStart(2, "0")}`;
      if (entries.has(id) || newTeams.some((item) => item.id === id)) throw Error("A generated Glow team ID collides with an existing entry.");
      newTeams.push({ id, names, sourceIndex: index });
    }
    incomingRecords.push({ id, player, names, evidence, sourceIndex: index, match });
  }
  if (newTeams.length && base.cards.every((card) => card.finalized)) throw Error("No editable Glow card is available for a new team.");
  const editableTarget = base.cards.find((card) => !card.finalized) || base.cards[0];
  for (const team of newTeams) {
    editableTarget.players.push({ id: team.id, partner1: team.names[0], partner2: team.names[1] });
    entries.set(team.id, { card: editableTarget, entry: editableTarget.players.at(-1), names: team.names, key: pairKey(team.names) });
  }
  const updates = /* @__PURE__ */ new Map();
  const manualOverrides = [];
  const acceptedScoresById = /* @__PURE__ */ new Map();
  for (const record of incomingRecords) {
    const item = entries.get(record.id);
    if (!item || item.card.finalized) throw Error("A source row maps to a finalized or missing Glow team.");
    item.entry.partner1 = record.names[0];
    item.entry.partner2 = record.names[1];
    const priorPlayer = existingPlayers.get(record.id) || {};
    const priorImported = priorImportedRows.get(record.id);
    const priorImportedScores = Array.isArray(priorImported?.acceptedHoleScores) ? priorImported.acceptedHoleScores : Array.isArray(priorImported?.holeScores) ? priorImported.holeScores : null;
    const acceptedScores = [];
    const scores = Array.from({ length: 18 }, (_, hole) => {
      const current = text2(priorPlayer.scores?.[hole]);
      const incomingScore = text2(record.player.scores[hole]);
      const previousSource = priorImportedScores ? text2(priorImportedScores[hole]) : "";
      if (!incomingScore) {
        acceptedScores.push(previousSource);
        return current;
      }
      if (!current || current === incomingScore) {
        acceptedScores.push(incomingScore);
        return incomingScore;
      }
      if (priorImportedScores && current === previousSource) {
        acceptedScores.push(incomingScore);
        return incomingScore;
      }
      manualOverrides.push({ glowTeamId: record.id, hole: hole + 1, keptScore: current, sourceScore: incomingScore });
      acceptedScores.push(previousSource);
      return current;
    });
    acceptedScoresById.set(record.id, acceptedScores);
    updates.set(record.id, {
      ...priorPlayer,
      id: record.id,
      name: [record.names[0], record.names[1]].filter(Boolean).join(" / "),
      partner1: record.names[0],
      partner2: record.names[1],
      cardId: item.card.id,
      scores,
      removed: false
    });
  }
  for (const team of newTeams) {
    const item = entries.get(team.id), record = incomingRecords[team.sourceIndex];
    updates.set(team.id, { id: team.id, name: team.names.filter(Boolean).join(" / "), partner1: team.names[0], partner2: team.names[1], cardId: item.card.id, scores: record.player.scores.map((score) => String(score ?? "")), removed: false });
  }
  const cardIds = new Set(base.cards.flatMap((card) => (card.players || []).map((entry) => text2(entry.id))));
  const players = [];
  const seen = /* @__PURE__ */ new Set();
  for (const card of base.cards) for (const entry of card.players || []) {
    const id = text2(entry.id);
    if (!text2(entry.partner1) && !text2(entry.partner2)) continue;
    if (!cardIds.has(id) || seen.has(id)) continue;
    seen.add(id);
    players.push(updates.get(id) || existingPlayers.get(id) || {
      id,
      name: [text2(entry.partner1), text2(entry.partner2)].filter(Boolean).join(" / "),
      partner1: text2(entry.partner1),
      partner2: text2(entry.partner2),
      cardId: card.id,
      scores: Array(18).fill(""),
      removed: false
    });
  }
  base.players = players;
  const latest = {
    signature,
    observedAt: proposal.event.observedAtLocal || null,
    sourceUpdatedAt: proposal.event.sourceUpdatedAt || null,
    rowOrderPreserved: true,
    rows: incomingRecords.map((record) => ({
      sourceRow: record.evidence.sourceRow,
      sourceTeam: record.evidence.sourceTeam,
      sourceRank: record.evidence.sourceRank,
      sourceRankRaw: record.evidence.sourceRankRaw,
      division: record.evidence.division,
      relativeScore: record.evidence.relativeScore,
      strokeTotal: record.evidence.strokeTotal,
      holeStrokesTotal: record.evidence.holeStrokesTotal,
      holeScores: [...record.player.scores],
      acceptedHoleScores: acceptedScoresById.get(record.id) || [...record.player.scores],
      glowTeamId: record.id
    })),
    manualOverrides
  };
  const priorHistory = Array.isArray(prior?.history) ? prior.history : [];
  const history = prior?.latest ? [...priorHistory, prior.latest].slice(-20) : priorHistory.slice(-20);
  base.udiscSync = { source: "UDisc event XLSX export", eventId, weekDate, lastUpdatedAt: latest.observedAt, latest, history };
  return Object.freeze({ changed: true, reason: prior?.latest ? "snapshot_changed" : "first_snapshot", week: base, signature });
}
var text2, norm2, clone;
var init_udisc_glow_sync = __esm({
  "src/udisc-glow-sync.mjs"() {
    text2 = /* @__PURE__ */ __name((value) => String(value ?? "").trim(), "text");
    norm2 = /* @__PURE__ */ __name((value) => text2(value).normalize("NFKC").toLocaleLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim(), "norm");
    clone = /* @__PURE__ */ __name((value) => JSON.parse(JSON.stringify(value)), "clone");
    __name(mappedName, "mappedName");
    __name(pairKey, "pairKey");
    __name(contentForSignature, "contentForSignature");
    __name(fingerprint, "fingerprint");
    __name(cardEntryName, "cardEntryName");
    __name(prepareGlowWeekSync, "prepareGlowWeekSync");
  }
});

// worker-private/udisc-glow-preview.mjs
var udisc_glow_preview_exports = {};
__export(udisc_glow_preview_exports, {
  eventDateFromUdiscFile: () => eventDateFromUdiscFile,
  parseUdiscAoA: () => parseUdiscAoA,
  publishSnapshot: () => publishSnapshot,
  renderStandings: () => renderStandings,
  standingsForPreview: () => standingsForPreview
});
function parseUdiscAoA(aoa, { eventId, observedAtLocal = (/* @__PURE__ */ new Date()).toISOString(), sourceUpdatedAt = null } = {}) {
  if (!Array.isArray(aoa) || aoa.length < 2) throw Error("Workbook has no standings rows.");
  if (!clean(eventId)) throw Error("Choose the event identity for this snapshot.");
  const headers = aoa[0].map(canonical), col = /* @__PURE__ */ __name((choices) => headers.findIndex((h) => choices.map(canonical).includes(h)), "col");
  const nameCol = col(aliases.names), rankCol = col(aliases.rank), userCol = col(aliases.usernames);
  const rawRankCol = col(["position_raw"]);
  if (nameCol < 0 || rankCol < 0) throw Error("Required UDisc team name or position column is missing.");
  const holeCols = scoreHeaders.map(col);
  const missing = holeCols.map((i, n) => i < 0 ? n + 1 : null).filter(Boolean);
  if (missing.length) throw Error(`Workbook is missing required hole columns: ${missing.join(", ")}.`);
  const getCol = /* @__PURE__ */ __name((field) => col(aliases[field]), "getCol");
  const relativeCol = getCol("eventRelative") >= 0 ? getCol("eventRelative") : getCol("roundRelative");
  const strokesCol = getCol("eventStrokes") >= 0 ? getCol("eventStrokes") : getCol("roundStrokes");
  const rows = aoa.slice(1).map((r, index) => ({ r, index })).filter(({ r }) => Array.isArray(r) && r.some((v) => clean(v) !== "")).map(({ r, index }) => {
    const sourceTeam = clean(r[nameCol]), sourceRank = clean(r[rankCol]);
    const rankIsNumeric = /^(?:T?\d+|T?\d+\s*[-–]\s*T?\d+)$/i.test(sourceRank);
    const rankIsUnfinished = /^(?:DNS|DNF|DQ|WD|NS)$/i.test(sourceRank);
    if (!rankIsNumeric && !rankIsUnfinished) throw Error(`Row ${index + 2} has an invalid UDisc position.`);
    if (!sourceTeam) throw Error(`Row ${index + 2} has scores/data but no team name.`);
    if (!sourceRank) throw Error(`Row ${index + 2} has no UDisc position.`);
    const scores = holeCols.map((c, i) => {
      const n = numeric(r[c], `Row ${index + 2}, hole ${i + 1}`, true);
      if (n !== null && (!Number.isInteger(n) || n < 1 || n > 99)) throw Error(`Row ${index + 2}, hole ${i + 1} must be an integer stroke count from 1 to 99.`);
      return n;
    });
    const complete = scores.every((n) => n !== null);
    const eventRelative = relativeCol < 0 ? null : numeric(r[relativeCol], `Row ${index + 2}, relative-to-par score`, true);
    const strokeTotal = strokesCol < 0 ? null : numeric(r[strokesCol], `Row ${index + 2}, absolute stroke total`, true);
    const noScoresYet = eventRelative === null && strokeTotal === null && scores.every((n) => n === null);
    if (eventRelative === null && strokeTotal === null && !noScoresYet) throw Error(`Row ${index + 2} has neither relative score nor absolute stroke total.`);
    if (complete && strokeTotal !== null && scores.reduce((a, n) => a + n, 0) !== strokeTotal) throw Error(`Row ${index + 2} hole scores do not match the absolute stroke total.`);
    const members = splitNames(sourceTeam), usernames = userCol < 0 ? [] : splitUsernames(r[userCol]);
    return Object.freeze({
      sourceRow: index + 2,
      division: getCol("division") < 0 ? "" : clean(r[getCol("division")]),
      sourceRank,
      sourceRankRaw: rawRankCol < 0 ? "" : clean(r[rawRankCol]),
      rankStatus: rankIsUnfinished ? sourceRank.toUpperCase() : null,
      sourceTeam,
      members: Object.freeze(members),
      usernames: Object.freeze(usernames),
      memberAlignment: members.length === usernames.length,
      relativeScore: eventRelative,
      strokeTotal,
      holeStrokesTotal: complete ? scores.reduce((a, n) => a + n, 0) : null,
      scores: Object.freeze(scores),
      holesComplete: complete,
      holesCompleted: scores.filter((n) => n !== null).length
    });
  });
  if (!rows.length) throw Error("Workbook has no recognizable UDisc teams.");
  const observed = new Date(observedAtLocal);
  if (!Number.isFinite(observed.getTime())) throw Error("Local observation time is invalid.");
  let sourceUpdated = null;
  if (sourceUpdatedAt !== null && sourceUpdatedAt !== void 0 && sourceUpdatedAt !== "") {
    sourceUpdated = new Date(sourceUpdatedAt);
    if (!Number.isFinite(sourceUpdated.getTime())) throw Error("Source-provided update time is invalid.");
    sourceUpdated = sourceUpdated.toISOString();
  }
  const content2 = rows.map(({ sourceRow, division, sourceRank, sourceRankRaw, sourceTeam, members, usernames, relativeScore, strokeTotal, scores }) => ({ sourceRow, division, sourceRank, sourceRankRaw, sourceTeam, members, usernames, relativeScore, strokeTotal, scores }));
  return Object.freeze({ eventId: clean(eventId), observedAtLocal: observed.toISOString(), sourceUpdatedAt: sourceUpdated, rows: Object.freeze(rows), contentSignature: JSON.stringify(content2) });
}
function publishSnapshot(model, snapshot) {
  if (!snapshot?.rows?.length) throw Error("Cannot add an empty snapshot.");
  if (model?.eventId && model.eventId !== snapshot.eventId) throw Error("Snapshot event does not match this read model.");
  const history = model?.snapshots || [];
  if (history.some((existing) => existing.contentSignature === snapshot.contentSignature)) return { model, disposition: "duplicate" };
  const previous = history.at(-1);
  if (previous?.sourceUpdatedAt && snapshot.sourceUpdatedAt && Date.parse(snapshot.sourceUpdatedAt) < Date.parse(previous.sourceUpdatedAt)) return { model, disposition: "stale" };
  const next = Object.freeze({ ...snapshot, localImportNumber: history.length + 1, freshness: previous?.sourceUpdatedAt && snapshot.sourceUpdatedAt ? "source_timestamp_checked" : "upstream_freshness_unknown" });
  return { disposition: "published", model: Object.freeze({ eventId: snapshot.eventId, snapshots: Object.freeze([...history, next]) }) };
}
function eventDateFromUdiscFile(filename, aoa) {
  const validDate = /* @__PURE__ */ __name((value) => {
    const d = /* @__PURE__ */ new Date(`${value}T00:00:00Z`);
    return Number.isFinite(d.getTime()) && d.toISOString().slice(0, 10) === value ? value : null;
  }, "validDate");
  const fromName = String(filename ?? "").match(/\b((?:19|20)\d{2}-\d{2}-\d{2})\b/);
  if (fromName) {
    const date = validDate(fromName[1]);
    if (date) return date;
  }
  if (!Array.isArray(aoa) || !Array.isArray(aoa[0])) return null;
  const headers = aoa[0].map((value) => key(value).replace(/\s+/g, "_"));
  const column = headers.findIndex((value) => ["start_time", "start_time_per_round", "event_date", "round_date", "date"].includes(value));
  if (column < 0) return null;
  for (const row of aoa.slice(1)) {
    const value = row?.[column];
    if (value == null || String(value).trim() === "") continue;
    if (typeof value === "number" && value > 2e4 && value < 8e4) return new Date(Date.UTC(1899, 11, 30) + value * 864e5).toISOString().slice(0, 10);
    const source = String(value).trim(), iso = source.match(/\b((?:19|20)\d{2}-\d{2}-\d{2})\b/);
    if (iso) {
      const date = validDate(iso[1]);
      if (date) return date;
    }
    const parsed = new Date(source);
    if (Number.isFinite(parsed.getTime())) return `${parsed.getFullYear()}-${String(parsed.getMonth() + 1).padStart(2, "0")}-${String(parsed.getDate()).padStart(2, "0")}`;
  }
  return null;
}
function standingsForPreview(model, playerAliases = {}) {
  const snap = model?.snapshots?.at(-1);
  if (!snap) return [];
  const map = new Map(Object.entries(playerAliases).map(([a, b]) => [key(a), clean(b)]));
  return snap.rows.map((row) => {
    const members = row.members.length ? row.members : row.usernames;
    const display = members.map((member, index) => map.get(key(member)) || map.get(key(row.usernames[index])) || member);
    return { rank: row.sourceRank, team: display.join(" / ") || row.sourceTeam, relativeScore: row.relativeScore, strokeTotal: row.strokeTotal, rankStatus: row.rankStatus, scores: row.scores, holesComplete: row.holesComplete, holesCompleted: row.holesCompleted, memberAlignment: row.memberAlignment };
  });
}
function renderStandings(container, model, playerAliases = {}) {
  const rows = standingsForPreview(model, playerAliases);
  if (!rows.length) {
    container.textContent = "No snapshot loaded.";
    return;
  }
  const table = document.createElement("table");
  table.className = "scorecard-table";
  const head = table.createTHead().insertRow();
  head.className = "scorecard-head";
  for (const label of ["UDisc rank", "Team", ...Array.from({ length: 18 }, (_, i) => String(i + 1)), "Total", "To par"]) {
    const th = document.createElement("th");
    th.textContent = label;
    if (/^\d+$/.test(label)) th.className = "sheet-hole";
    if (label === "Team") th.className = "sticky-col";
    if (label === "UDisc rank") th.className = "rank-cell";
    head.append(th);
  }
  const body = table.createTBody();
  for (const row of rows) {
    const tr = body.insertRow();
    tr.className = "scorecard-row";
    const cells = [row.rank, row.team, ...row.scores.map((value) => value == null ? "" : String(value)), row.strokeTotal ?? "\u2014", row.relativeScore == null ? "\u2014" : row.relativeScore > 0 ? `+${row.relativeScore}` : String(row.relativeScore)];
    cells.forEach((value, i) => {
      const td = tr.insertCell();
      td.textContent = String(value);
      if (i === 0) td.className = "rank-cell";
      if (i === 1) td.className = "sticky-col player-name-cell";
      if (i >= 2 && i < 20) td.className = "score-entry-cell";
      if (i >= 20) td.className = "total-cell";
    });
  }
  const wrap = document.createElement("div");
  wrap.className = "scorecard-wrap";
  wrap.setAttribute("role", "region");
  wrap.setAttribute("aria-label", "UDisc round scorecard");
  wrap.tabIndex = 0;
  wrap.append(table);
  container.replaceChildren(wrap);
}
var clean, key, scoreHeaders, aliases, canonical, numeric, splitNames, splitUsernames;
var init_udisc_glow_preview = __esm({
  "worker-private/udisc-glow-preview.mjs"() {
    clean = /* @__PURE__ */ __name((value) => String(value ?? "").trim(), "clean");
    key = /* @__PURE__ */ __name((value) => clean(value).toLocaleLowerCase().replace(/[^a-z0-9]+/g, " ").trim(), "key");
    scoreHeaders = Array.from({ length: 18 }, (_, i) => [`hole_${i + 1}`, `hole ${i + 1}`, `h${i + 1}`]);
    aliases = {
      names: ["name", "team", "team_name", "team name", "players"],
      rank: ["position", "position_raw", "rank", "place", "finish"],
      usernames: ["usernames", "username", "udisc_usernames", "udisc usernames"],
      eventRelative: ["event_relative_score", "event relative score"],
      eventStrokes: ["event_total_score", "event total score"],
      roundRelative: ["round_relative_score", "round relative score"],
      roundStrokes: ["round_total_score", "round total score"],
      division: ["division"]
    };
    canonical = /* @__PURE__ */ __name((header) => key(header).replace(/\s+/g, "_"), "canonical");
    numeric = /* @__PURE__ */ __name((value, label, allowBlank = false) => {
      if (value === "" || value == null) {
        if (allowBlank) return null;
        throw Error(`${label} is missing.`);
      }
      const n = Number(value);
      if (!Number.isFinite(n)) throw Error(`${label} must be numeric.`);
      return n;
    }, "numeric");
    splitNames = /* @__PURE__ */ __name((value) => clean(value).split(/\s*&\s*/).map(clean).filter(Boolean), "splitNames");
    splitUsernames = /* @__PURE__ */ __name((value) => clean(value).split(/\s*,\s*/).map(clean).filter(Boolean), "splitUsernames");
    __name(parseUdiscAoA, "parseUdiscAoA");
    __name(publishSnapshot, "publishSnapshot");
    __name(eventDateFromUdiscFile, "eventDateFromUdiscFile");
    __name(standingsForPreview, "standingsForPreview");
    __name(renderStandings, "renderStandings");
  }
});

// src/udisc-glow-sync-runner.mjs
var udisc_glow_sync_runner_exports = {};
__export(udisc_glow_sync_runner_exports, {
  buildGlowProposal: () => buildGlowProposal,
  exactAliasDecisions: () => exactAliasDecisions,
  parseUdiscGlowEvents: () => parseUdiscGlowEvents,
  parseUdiscWorkbook: () => parseUdiscWorkbook,
  prepareGlowWeekSync: () => prepareGlowWeekSync,
  validateIdentityEvidence: () => validateIdentityEvidence
});
function boundedZipReader(buffer) {
  const bytes = new Uint8Array(buffer), view = new DataView(buffer);
  let eocd = -1;
  for (let p = Math.max(0, bytes.length - 65557); p <= bytes.length - 22; p++) if (view.getUint32(p, true) === 101010256) eocd = p;
  if (eocd < 0) throw Error("UDisc export is not a valid XLSX archive.");
  const count = view.getUint16(eocd + 10, true), directory = view.getUint32(eocd + 16, true);
  if (count > 256 || directory === 4294967295) throw Error("UDisc workbook archive structure is unsupported.");
  let offset = directory, total = 0;
  const entries = /* @__PURE__ */ new Map();
  for (let i = 0; i < count; i++) {
    if (offset + 46 > bytes.length || view.getUint32(offset, true) !== 33639248) throw Error("UDisc workbook archive directory is malformed.");
    const compressed = view.getUint32(offset + 20, true), uncompressed = view.getUint32(offset + 24, true);
    const nameLength = view.getUint16(offset + 28, true), extraLength = view.getUint16(offset + 30, true), commentLength = view.getUint16(offset + 32, true);
    const method = view.getUint16(offset + 10, true), flags = view.getUint16(offset + 8, true);
    if (flags & 1 || compressed === 4294967295 || uncompressed === 4294967295 || uncompressed > 12 * 1024 * 1024) throw Error("UDisc workbook contains an unsupported or oversized entry.");
    total += uncompressed;
    if (total > 24 * 1024 * 1024) throw Error("UDisc workbook expands beyond the safe size limit.");
    const name = new TextDecoder("utf-8", { fatal: true }).decode(bytes.subarray(offset + 46, offset + 46 + nameLength));
    if (!name || name.startsWith("/") || name.split("/").includes("..") || entries.has(name)) throw Error("UDisc workbook contains an invalid archive path.");
    if (method !== 0 && method !== 8) throw Error("UDisc workbook uses an unsupported compression method.");
    entries.set(name, { method, compressed, uncompressed, localOffset: view.getUint32(offset + 42, true) });
    offset += 46 + nameLength + extraLength + commentLength;
  }
  if (offset > directory + view.getUint32(eocd + 12, true)) throw Error("UDisc workbook archive directory is malformed.");
  return async (name) => {
    const entry = entries.get(name);
    if (!entry) throw Error(`UDisc workbook is missing ${name}.`);
    const start = entry.localOffset;
    if (start + 30 > bytes.length || view.getUint32(start, true) !== 67324752) throw Error("UDisc workbook local entry is malformed.");
    const dataStart = start + 30 + view.getUint16(start + 26, true) + view.getUint16(start + 28, true);
    const end = dataStart + entry.compressed;
    if (end > bytes.length) throw Error("UDisc workbook entry exceeds its archive.");
    const compressed = bytes.slice(dataStart, end);
    if (entry.method === 0) {
      if (compressed.byteLength !== entry.uncompressed) throw Error("UDisc workbook entry size is invalid.");
      return compressed;
    }
    if (typeof DecompressionStream === "undefined") throw Error("This runtime cannot decompress UDisc score files.");
    let result;
    try {
      result = new Uint8Array(await new Response(new Blob([compressed]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer());
    } catch {
      throw Error("UDisc workbook could not be decompressed.");
    }
    if (result.byteLength !== entry.uncompressed) throw Error("UDisc workbook expanded entry size is invalid.");
    return result;
  };
}
function decodeXmlText(value) {
  return String(value).replace(/&([^;\s]+);/g, (_, entity) => {
    if (entity === "amp") return "&";
    if (entity === "lt") return "<";
    if (entity === "gt") return ">";
    if (entity === "quot") return '"';
    if (entity === "apos") return "'";
    if (!entity.startsWith("#")) throw Error("UDisc workbook contains an unsupported XML entity.");
    const point = entity[1]?.toLowerCase() === "x" ? parseInt(entity.slice(2), 16) : Number(entity.slice(1));
    if (!Number.isInteger(point) || point < 0 || point > 1114111 || point >= 55296 && point <= 57343) throw Error("UDisc workbook contains an invalid XML character reference.");
    return String.fromCodePoint(point);
  });
}
function parseXml(source, label) {
  if (source.length > 12 * 1024 * 1024 || /<!DOCTYPE|<!ENTITY/i.test(source)) throw Error(`UDisc workbook ${label} uses unsupported XML features.`);
  const root = { name: "#document", attrs: {}, children: [], text: "" }, stack = [root];
  let nodes = 0;
  const tokens = source.match(/<!--[\s\S]*?-->|<\?[\s\S]*?\?>|<!\[CDATA\[[\s\S]*?\]\]>|<[^>]*>|[^<]+/g) || [];
  for (const token of tokens) {
    if (token.startsWith("<!--") || token.startsWith("<?")) continue;
    if (token.startsWith("<![CDATA[")) {
      stack.at(-1).text += token.slice(9, -3);
      continue;
    }
    if (token.startsWith("<!")) throw Error(`UDisc workbook ${label} contains unsupported XML markup.`);
    if (token.startsWith("</")) {
      const name = token.slice(2, -1).trim();
      if (stack.length < 2 || stack.at(-1).qualifiedName !== name) throw Error(`UDisc workbook ${label} is malformed.`);
      stack.pop();
      continue;
    }
    if (token.startsWith("<")) {
      const match = token.match(/^<([^\s/>]+)([\s\S]*?)\s*(\/?)>$/);
      if (!match) throw Error(`UDisc workbook ${label} is malformed.`);
      const [, qualifiedName, rawAttrs, selfClose] = match, attrs = {};
      const attrText = rawAttrs.trim();
      let cursor = 0;
      while (cursor < attrText.length) {
        while (/\s/.test(attrText[cursor] || "")) cursor++;
        if (cursor >= attrText.length) break;
        const parsed = attrText.slice(cursor).match(/^([^\s=]+)\s*=\s*("([^"]*)"|'([^']*)')/);
        if (!parsed) throw Error(`UDisc workbook ${label} has malformed attributes.`);
        attrs[parsed[1]] = decodeXmlText(parsed[3] ?? parsed[4] ?? "");
        cursor += parsed[0].length;
      }
      const node = { name: qualifiedName.split(":").at(-1), qualifiedName, attrs, children: [], text: "" };
      stack.at(-1).children.push(node);
      if (++nodes > 5e5 || stack.length > 64) throw Error(`UDisc workbook ${label} exceeds the XML complexity limit.`);
      if (!selfClose) stack.push(node);
      continue;
    }
    stack.at(-1).text += decodeXmlText(token);
  }
  if (stack.length !== 1 || root.children.length !== 1) throw Error(`UDisc workbook ${label} is malformed.`);
  return root.children[0];
}
async function parseUdiscWorkbook(buffer, { eventId, weekDate, observedAt }) {
  const read = boundedZipReader(buffer);
  const xml = /* @__PURE__ */ __name(async (path) => parseXml(new TextDecoder("utf-8", { fatal: true }).decode(await read(path)), path), "xml");
  const workbook = await xml("xl/workbook.xml");
  const relDoc = await xml("xl/_rels/workbook.xml.rels");
  const sheet = children(children(workbook, "sheets")[0], "sheet")[0];
  const relId = attr(sheet, "r:id");
  if (!relId) throw Error("UDisc workbook has no result sheet.");
  const relationships = children(relDoc, "Relationship");
  const relationship = relationships.find((item) => attr(item, "Id") === relId);
  const target = attr(relationship, "Target");
  if (!target) throw Error("UDisc result sheet link is missing.");
  const sheetPath = target.startsWith("/") ? target.slice(1) : `xl/${target.replace(/^\.\//, "")}`;
  const sheetDoc = await xml(sheetPath);
  let shared = [];
  try {
    const sharedDoc = await xml("xl/sharedStrings.xml");
    shared = children(sharedDoc, "si").map((item) => children(item, "t").length ? children(item, "t").map(content).join("") : children(item, "r").flatMap((run) => children(run, "t").map(content)).join(""));
  } catch (error) {
    if (!/missing xl\/sharedStrings\.xml/.test(error.message)) throw error;
  }
  const sheetData = children(sheetDoc, "sheetData")[0];
  const rows = children(sheetData, "row").map((rowNode) => {
    const cells = children(rowNode, "c"), row = [];
    for (const cell of cells) {
      const index = colIndex(attr(cell, "r"));
      while (row.length <= index) row.push("");
      const type = attr(cell, "t"), value = content(children(cell, "v")[0]) || content(children(cell, "is")[0]) || "";
      if (type === "s") {
        const at = Number(value);
        if (!Number.isInteger(at) || at < 0 || at >= shared.length) throw Error("UDisc workbook contains an invalid text reference.");
        row[index] = shared[at];
      } else if (type === "inlineStr") row[index] = clean2(value);
      else {
        const number = Number(value);
        row[index] = value === "" ? "" : Number.isFinite(number) ? number : clean2(value);
      }
    }
    return row;
  });
  if (!rows.length) throw Error("UDisc workbook has no results.");
  const snapshot = sourceParser().parseUdiscAoA(rows, { eventId, observedAtLocal: observedAt });
  return Object.freeze({ ...snapshot, weekDate, sourceUpdatedAt: null });
}
function sourceParser() {
  return udisc_glow_preview_exports;
}
function exactAliasDecisions(model, evidence) {
  const rows = buildReviewedCrosswalk(model, evidence);
  const decisions = {};
  for (const row of rows) {
    const exact = [...new Set(row.aliasCandidates)];
    if (row.status !== "conflict" && exact.length === 1) decisions[row.key] = { canonicalName: exact[0] };
  }
  return decisions;
}
var attr, colIndex, clean2, children, content;
var init_udisc_glow_sync_runner = __esm({
  "src/udisc-glow-sync-runner.mjs"() {
    init_udisc_glow_events();
    init_udisc_glow_reconcile();
    init_udisc_glow_sync();
    init_udisc_glow_preview();
    attr = /* @__PURE__ */ __name((node, key2) => node?.attrs?.[key2], "attr");
    colIndex = /* @__PURE__ */ __name((cellRef) => {
      const letters = String(cellRef || "").match(/^[A-Z]+/i)?.[0];
      if (!letters) throw Error("UDisc workbook contains a malformed cell reference.");
      let n = 0;
      for (const letter of letters.toUpperCase()) n = n * 26 + letter.charCodeAt(0) - 64;
      return n - 1;
    }, "colIndex");
    clean2 = /* @__PURE__ */ __name((value) => String(value ?? "").trim(), "clean");
    __name(boundedZipReader, "boundedZipReader");
    __name(decodeXmlText, "decodeXmlText");
    __name(parseXml, "parseXml");
    children = /* @__PURE__ */ __name((node, name) => node?.children?.filter((item) => item.name === name) || [], "children");
    content = /* @__PURE__ */ __name((node) => node?.text + (node?.children || []).map(content).join(""), "content");
    __name(parseUdiscWorkbook, "parseUdiscWorkbook");
    __name(sourceParser, "sourceParser");
    __name(exactAliasDecisions, "exactAliasDecisions");
  }
});

// src/udisc-glow-auto-sync.mjs
var udisc_glow_auto_sync_exports = {};
__export(udisc_glow_auto_sync_exports, {
  runApprovedGlowSync: () => runApprovedGlowSync
});
async function __hbnfFetchUdiscExport(fetchImpl, eventId) {
  const XT = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
  const mk = (id) => "https://udisc.com/events/" + id + "/leaderboard/export";
  let url = mk(eventId);
  for (let hop = 0; hop < 2; hop++) {
    const response = await fetchImpl(url, { headers: { Accept: XT }, redirect: "manual" });
    if (response.status >= 300 && response.status < 400 && hop === 0) {
      let next = null;
      try {
        const target = new URL(response.headers.get("location") || "", url);
        const mm = /^\/events\/([^/]+)\/leaderboard\/export$/.exec(target.pathname);
        if (target.hostname === "udisc.com" && !target.username && !target.password && (!target.port || target.port === "443") && !target.search && mm && isHbnfGlowEventId(mm[1])) next = mk(mm[1]);
      } catch (e) {}
      if (!next) break;
      url = next;
      continue;
    }
    if (response.ok && (response.headers.get("content-type") || "").toLowerCase().includes(XT)) return response;
    break;
  }
  throw Object.assign(Error("UDisc score export unavailable."), { code: "SOURCE_UNAVAILABLE" });
}
function configFor(env) {
  if (env.UDISC_GLOW_ACCESS_APPROVED !== "true") return { blocked: "source_access_disabled" };
  const supabaseUrl = String(env.SUPABASE_URL || "").replace(/\/$/, "");
  const serviceKey = String(env.SUPABASE_SERVICE_ROLE_KEY || "");
  try {
    if (new URL(supabaseUrl).protocol !== "https:") return { blocked: "credentials_not_configured" };
  } catch {
    return { blocked: "credentials_not_configured" };
  }
  if (!serviceKey) return { blocked: "credentials_not_configured" };
  return { supabaseUrl, serviceKey };
}
function requestHeaders(serviceKey) {
  return { apikey: serviceKey, Authorization: `Bearer ${serviceKey}`, "Content-Type": "application/json", Accept: "application/json" };
}
async function readGlow(fetchImpl, config) {
  const response = await fetchImpl(`${config.supabaseUrl}/rest/v1/league_state?id=eq.1&select=state_json,updated_at`, {
    headers: requestHeaders(config.serviceKey),
    cache: "no-store"
  });
  if (!response.ok) throw Error(`Glow state read failed (${response.status}).`);
  const rows = await response.json();
  if (!Array.isArray(rows) || rows.length !== 1 || !rows[0]?.state_json?.glow || !rows[0]?.updated_at) {
    throw Error("Glow state is missing or ambiguous.");
  }
  return { row: rows[0], root: rows[0].state_json, glow: rows[0].state_json.glow };
}
async function readActiveEventBinding(fetchImpl, config, now) {
  const instant = now.toISOString();
  const url = new URL(`${config.supabaseUrl}/rest/v1/hbnf_udisc_glow_event_bindings`);
  url.searchParams.set("select", "event_id,event_date,window_start,window_end");
  url.searchParams.set("window_start", `lte.${instant}`);
  url.searchParams.set("window_end", `gte.${instant}`);
  const response = await fetchImpl(url, { headers: requestHeaders(config.serviceKey), cache: "no-store" });
  if (!response.ok) throw Error(`Glow event binding read failed (${response.status}).`);
  return selectGlowEventBinding(await response.json(), now);
}
async function recordFailure(fetchImpl, config, weekDate, code, attemptedAt) {
  try {
    const response = await fetchImpl(`${config.supabaseUrl}/rest/v1/rpc/hbnf_record_udisc_glow_sync_status`, {
      method: "POST",
      headers: requestHeaders(config.serviceKey),
      body: JSON.stringify({ p_week_date: weekDate, p_expected_active_week: weekDate, p_attempted_at: attemptedAt, p_error_code: code })
    });
    if (!response.ok) return false;
    const result = await response.json();
    if (result?.recorded !== true) return false;
    const verified = await readGlow(fetchImpl, config);
    const status = verified.glow.weeks?.[weekDate]?.udiscSync?.status;
    return status?.state === "failed" && Date.parse(status?.lastAttemptAt || "") === Date.parse(attemptedAt) && status?.errorCode === code;
  } catch {
    return false;
  }
}
async function readBounded(response, maxBytes = 12 * 1024 * 1024) {
  if (!response.body) throw Error("The score export has no body.");
  const reader = response.body.getReader();
  const chunks = [];
  let size = 0;
  for (; ; ) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > maxBytes) {
      await reader.cancel();
      throw Error("The score export exceeds the safe size limit.");
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return bytes;
}
async function runApprovedGlowSync(env, deps = {}) {
  const now = deps.now?.() || /* @__PURE__ */ new Date();
  const fetchImpl = deps.fetch || fetch;
  const config = configFor(env || {});
  if (config.blocked) return { disposition: config.blocked };
  const binding = await readActiveEventBinding(fetchImpl, config, now);
  if (!binding) return { disposition: "outside_event_window" };
  const { row, root, glow } = await readGlow(fetchImpl, config);
  if (glow.activeWeek !== binding.weekDate) return { disposition: "active_week_mismatch", date: binding.weekDate };
  const existingWeek = glow.weeks?.[binding.weekDate] || null;
  if (!existingWeek) return { disposition: "week_not_initialized", date: binding.weekDate };
  if (existingWeek.scoresLocked || (existingWeek.cards || []).some((card) => card.finalized)) {
    return { disposition: "week_locked", date: binding.weekDate };
  }
  if (now.getUTCMinutes() % 2 !== 0) return { disposition: "throttled", date: binding.weekDate };
  const attemptedAt = now.toISOString();
  try {
    const response = await __hbnfFetchUdiscExport(fetchImpl, binding.eventId);
    let bytes;
    try {
      bytes = await readBounded(response);
    } catch {
      throw Object.assign(Error("UDisc score export exceeds the safe size limit."), { code: "SOURCE_PARSE_FAILED" });
    }
    if (bytes.byteLength < 22 || bytes[0] !== 80 || bytes[1] !== 75) {
      throw Object.assign(Error("UDisc score export is invalid."), { code: "SOURCE_PARSE_FAILED" });
    }
    const source = deps.source || await Promise.resolve().then(() => (init_udisc_glow_sync_runner(), udisc_glow_sync_runner_exports));
    const workbook = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
    const snapshot = await source.parseUdiscWorkbook(workbook, { eventId: binding.eventId, weekDate: binding.weekDate, observedAt: attemptedAt });
    const history = Object.values(glow.weeks || {}).flatMap((week) => (week.players || []).flatMap((player) => [player.partner1, player.partner2])).filter(Boolean);
    const evidence = source.validateIdentityEvidence({ aliases: glow.playerAliases || {}, historicalNames: history, tagEvidence: [] });
    const model = { eventId: binding.eventId, snapshots: [snapshot] };
    const decisions = source.exactAliasDecisions(model, evidence);
    const proposal = source.buildGlowProposal(model, evidence, decisions, { weekDate: binding.weekDate });
    if (proposal.issues?.duplicateCanonicalTeamRows) {
      throw Object.assign(Error("Two UDisc teams map to the same Glow identity."), { code: "IDENTITY_REVIEW_REQUIRED" });
    }
    const nameReview = (proposal.identityReview?.reviewedCrosswalk || []).filter(item => !item.canonicalName).flatMap(item => item.sourceNames || []);
    const prepared = await prepareGlowWeekSync(existingWeek, proposal, { aliases: evidence.aliases });
    if (!prepared.changed) return { disposition: "unchanged", date: binding.weekDate, signature: prepared.signature };
    prepared.week.udiscSync.nameReview = nameReview;
    prepared.week.udiscSync.status = { state: "fresh", lastAttemptAt: attemptedAt, lastSuccessAt: attemptedAt, errorCode: null };
    const rpc = await fetchImpl(`${config.supabaseUrl}/rest/v1/rpc/hbnf_apply_udisc_glow_week`, {
      method: "POST",
      headers: requestHeaders(config.serviceKey),
      body: JSON.stringify({ p_week_date: binding.weekDate, p_expected_week: existingWeek, p_replacement_week: prepared.week, p_expected_active_week: glow.activeWeek ?? null })
    });
    if (!rpc.ok) throw Object.assign(Error(`Glow score save failed (${rpc.status}).`), { code: "SAVE_CONFLICT" });
    const applied = await rpc.json();
    if (applied !== true && applied?.applied !== true) throw Object.assign(Error("Glow score save conflicted."), { code: "SAVE_CONFLICT" });
    const verified = await readGlow(fetchImpl, config);
    const saved = verified.glow.weeks?.[binding.weekDate]?.udiscSync?.latest?.signature;
    if (saved !== prepared.signature) throw Object.assign(Error("Glow score save could not be independently verified."), { code: "SAVE_CONFLICT" });
    return { disposition: "updated", date: binding.weekDate, eventId: binding.eventId, signature: prepared.signature, teamCount: prepared.week.players.length, updatedAt: verified.row.updated_at };
  } catch (error) {
    if (error?.code === "EMPTY_EXPORT_NO_SCORES") return { disposition: "no_scores_yet", date: binding.weekDate };
    const recorded = await recordFailure(fetchImpl, config, binding.weekDate, error?.code || "SYNC_FAILED", attemptedAt);
    if (!recorded) console.error("UDisc Glow failure status was not independently verified.");
    throw error;
  }
}
var XLSX_TYPE;
var init_udisc_glow_auto_sync = __esm({
  "src/udisc-glow-auto-sync.mjs"() {
    init_udisc_glow_reconcile();
    init_udisc_glow_sync();
    init_udisc_glow_event_bindings();
    XLSX_TYPE = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
    __name(configFor, "configFor");
    __name(requestHeaders, "requestHeaders");
    __name(readGlow, "readGlow");
    __name(readActiveEventBinding, "readActiveEventBinding");
    __name(recordFailure, "recordFailure");
    __name(readBounded, "readBounded");
    __name(runApprovedGlowSync, "runApprovedGlowSync");
  }
});

// src/index.js
init_udisc_glow_events();
init_udisc_glow_event_bindings();
var EXPORT_PATH = "/api/udisc-glow/export";
var EVENTS_PATH = "/api/udisc-glow/events";
var SCHEDULE_URL = "https://udisc.com/leagues/hb-night-flyers-he7y5I/schedule";
var MAX_EXPORT_BYTES = 12 * 1024 * 1024;
var MAX_SCHEDULE_BYTES = 2 * 1024 * 1024;
var GLOW_SYNC_PATH = "/internal/udisc-glow-sync";
var errorResponse = /* @__PURE__ */ __name((status, message, extraHeaders = {}) => new Response(`${message}
`, {
  status,
  headers: {
    "Cache-Control": "no-store",
    "Content-Type": "text/plain; charset=utf-8",
    "X-Content-Type-Options": "nosniff",
    ...extraHeaders
  }
}), "errorResponse");
async function readBounded2(response, maxBytes = MAX_EXPORT_BYTES) {
  if (!response.body) throw new Error("The export response has no body.");
  const reader = response.body.getReader();
  const chunks = [];
  let size = 0;
  for (; ; ) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > maxBytes) {
      await reader.cancel();
      throw new Error("The export exceeds the response size limit.");
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return bytes;
}
__name(readBounded2, "readBounded");
async function handleUdiscGlowEvents(request, fetchImpl = fetch) {
  const url = new URL(request.url);
  if (request.method !== "GET") return errorResponse(405, "Method not allowed.", { "Allow": "GET" });
  if (url.pathname !== EVENTS_PATH) return errorResponse(404, "Not found.");
  if (url.search || [...url.searchParams.keys()].length) return errorResponse(400, "Invalid schedule request.");
  const origin = request.headers.get("origin");
  if (origin && origin !== url.origin) return errorResponse(403, "Request origin not allowed.");
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12e3);
  try {
    let upstream;
    try {
      upstream = await fetchImpl(SCHEDULE_URL, {
        method: "GET",
        headers: { Accept: "text/html" },
        redirect: "manual",
        signal: controller.signal,
        cf: { cacheTtl: 120, cacheEverything: true }
      });
    } catch {
      return errorResponse(502, "UDisc events are temporarily unavailable.");
    }
    if (upstream.status >= 300 && upstream.status < 400) return errorResponse(502, "UDisc redirected the schedule; request stopped.");
    if (!upstream.ok) return errorResponse(502, `UDisc schedule unavailable (${upstream.status}).`);
    if (!(upstream.headers.get("content-type") || "").toLowerCase().includes("text/html")) return errorResponse(502, "UDisc did not return a schedule page.");
    let bytes;
    try {
      bytes = await readBounded2(upstream, MAX_SCHEDULE_BYTES);
    } catch {
      return errorResponse(502, "UDisc schedule exceeds the size limit.");
    }
    let html;
    try {
      html = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    } catch {
      return errorResponse(502, "UDisc schedule text could not be read.");
    }
    let events;
    try {
      events = parseUdiscGlowEvents(html);
    } catch {
      return errorResponse(502, "UDisc schedule format was not recognized.");
    }
    return new Response(JSON.stringify({ events, observedAt: (/* @__PURE__ */ new Date()).toISOString() }), {
      status: 200,
      headers: { "Cache-Control": "public, max-age=120", "Content-Type": "application/json; charset=utf-8", "X-Content-Type-Options": "nosniff" }
    });
  } finally {
    clearTimeout(timeout);
  }
}
__name(handleUdiscGlowEvents, "handleUdiscGlowEvents");
function safeFilename(response, eventId) {
  const header = response.headers.get("content-disposition") || "";
  const raw = header.match(/filename\*?=(?:UTF-8''|\")?([^\";]+)/i)?.[1] || `${eventId}.xlsx`;
  const decoded = raw.replace(/%[0-9a-f]{2}/gi, (token) => {
    try {
      return decodeURIComponent(token);
    } catch {
      return "";
    }
  });
  return decoded.split(/[\\/]/).pop().replace(/[^A-Za-z0-9._-]/g, "_").slice(0, 160) || `${eventId}.xlsx`;
}
__name(safeFilename, "safeFilename");
async function handleUdiscExport(request, fetchImpl = fetch) {
  const requestUrl = new URL(request.url);
  if (request.method !== "GET") return errorResponse(405, "Method not allowed.", { "Allow": "GET" });
  if (requestUrl.pathname !== EXPORT_PATH) return errorResponse(404, "Not found.");
  if ([...requestUrl.searchParams.keys()].some((key2) => key2 !== "event") || requestUrl.searchParams.getAll("event").length !== 1) {
    return errorResponse(400, "Invalid event request.");
  }
  const eventId = requestUrl.searchParams.get("event") || "";
  if (!isHbnfGlowEventId(eventId)) return errorResponse(400, "Invalid HB Night Flyers Glow Doubles event.");
  const origin = request.headers.get("origin");
  if (origin && origin !== requestUrl.origin) return errorResponse(403, "Request origin not allowed.");
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15e3);
  let upstream;
  try {
    let networkError;
    for (let attempt = 0; attempt < 2; attempt += 1) {
      try {
        upstream = await fetchImpl(`https://udisc.com/events/${eventId}/leaderboard/export`, {
          method: "GET",
          headers: { Accept: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" },
          redirect: "manual",
          signal: controller.signal
        });
        networkError = null;
        break;
      } catch (error) {
        networkError = error;
        if (attempt === 0 && !controller.signal.aborted) await new Promise((resolve) => setTimeout(resolve, 350));
      }
    }
    if (networkError) return errorResponse(502, "UDisc is temporarily unavailable. Please try again.");
    if (upstream.status >= 300 && upstream.status < 400) return errorResponse(502, "UDisc redirected the export; request stopped.");
    if (!upstream.ok) return errorResponse(502, `UDisc export unavailable (${upstream.status}).`);
    if (!(upstream.headers.get("content-type") || "").toLowerCase().includes("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")) {
      return errorResponse(502, "UDisc did not return an XLSX export.");
    }
    let bytes;
    try {
      bytes = await readBounded2(upstream);
    } catch (error) {
      return errorResponse(502, error.message);
    }
    if (bytes.length < 22 || bytes[0] !== 80 || bytes[1] !== 75) return errorResponse(502, "UDisc export is not a valid XLSX archive.");
    const filename = safeFilename(upstream, eventId);
    return new Response(bytes, {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
        "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Content-Length": String(bytes.byteLength),
        "X-Content-Type-Options": "nosniff",
        "X-UDisc-Filename": filename,
        "X-Source-Observed-At": (/* @__PURE__ */ new Date()).toISOString(),
        "X-Source-Event": eventId
      }
    });
  } finally {
    clearTimeout(timeout);
  }
}
__name(handleUdiscExport, "handleUdiscExport");
async function runGlowSync(env, deps = {}) {
  const { runApprovedGlowSync: runApprovedGlowSync2 } = await Promise.resolve().then(() => (init_udisc_glow_auto_sync(), udisc_glow_auto_sync_exports));
  return runApprovedGlowSync2(env, deps);
}
__name(runGlowSync, "runGlowSync");
var glowSaveAckSource = "const PENDING_KEY = 'hbnf-glow-unsent-draft-v1';\nconst clone = value => JSON.parse(JSON.stringify(value));\nconst stable = value => {\n  if (Array.isArray(value)) return value.map(stable);\n  if (value && typeof value === 'object') {\n    return Object.fromEntries(Object.keys(value).sort().map(key => [key, stable(value[key])]));\n  }\n  return value;\n};\nconst same = (left, right) => JSON.stringify(stable(left)) === JSON.stringify(stable(right));\n\nexport function createGlowSaveCoordinator({storage, onStatus = () => {}, now = () => new Date().toISOString()}) {\n  let pending = null;\n  let saving = false;\n  let generation = 0;\n  try {\n    const parsed = JSON.parse(storage.getItem(PENDING_KEY) || 'null');\n    if (parsed?.schema === 1 && parsed.branch === 'glow' && parsed.branchState && typeof parsed.branchState === 'object') {\n      pending = parsed;\n      generation = Number(parsed.generation) || 1;\n    }\n  } catch {}\n\n  function status(value, details = {}) {\n    onStatus(value, details);\n  }\n\n  function persist(next) {\n    try {\n      storage.setItem(PENDING_KEY, JSON.stringify(next));\n      pending = next;\n      return true;\n    } catch {\n      status('local-failure');\n      return false;\n    }\n  }\n\n  function queue(branchState, baseUpdatedAt, baseBranchState = null) {\n    const next = {\n      schema: 1,\n      branch: 'glow',\n      generation: ++generation,\n      baseUpdatedAt: pending ? pending.baseUpdatedAt : (baseUpdatedAt || null),\n      baseBranchState: pending ? pending.baseBranchState : (baseBranchState ? clone(baseBranchState) : null),\n      queuedAt: pending?.queuedAt || now(),\n      branchState: clone(branchState),\n    };\n    if (!persist(next)) throw new Error('The unsent score draft could not be saved on this device.');\n    status('pending');\n    return next;\n  }\n\n  function clear() {\n    try { storage.removeItem(PENDING_KEY); }\n    catch { status('local-failure'); return false; }\n    pending = null;\n    status('saved');\n    return true;\n  }\n\n  // Acknowledging one generation does not acknowledge edits queued during its request.\n  function settleAcknowledged(submitted, current) {\n    if (pending?.generation === submitted.generation) {\n      if (!clear()) return {status: 'local-failure', current};\n      return {status: 'saved', current};\n    }\n    if (pending) {\n      const newer = {...pending, baseUpdatedAt: current.updatedAt, baseBranchState: clone(submitted.branchState)};\n      if (!persist(newer)) return {status: 'local-failure', current};\n      status('pending');\n      return {status: 'pending', current};\n    }\n    return {status: 'saved', current}; // Explicit user clear while a save was in flight.\n  }\n\n  async function flush({readCurrent, compareAndSwap}) {\n    if (!pending) return {status: 'saved'};\n    if (saving) return {status: 'pending'};\n    saving = true;\n    const submitted = pending;\n    status('pending');\n    try {\n      let current = await readCurrent();\n      if (!current || !current.root || !current.updatedAt) throw new Error('The shared score row could not be read.');\n      if (same(current.root.glow, submitted.branchState)) {\n        return settleAcknowledged(submitted, current);\n      }\n      if (!submitted.baseUpdatedAt || current.updatedAt !== submitted.baseUpdatedAt) {\n        if (submitted.baseBranchState && same(current.root.glow, submitted.baseBranchState)) {\n          submitted.baseUpdatedAt = current.updatedAt;\n          submitted.baseBranchState = clone(current.root.glow);\n          if (pending?.generation === submitted.generation) persist(submitted);\n        } else {\n          status('conflict');\n          return {status: 'conflict', current};\n        }\n      }\n\n      const nextRoot = {...clone(current.root), glow: clone(submitted.branchState)};\n      // A rejected transport promise can occur after the server committed.\n      // Handle it like an ambiguous response: one independent readback, never\n      // a second CAS within this flush.\n      let write;\n      try { write = await compareAndSwap(current.updatedAt, nextRoot); }\n      catch { write = {error: {message: 'ambiguous transport outcome'}}; }\n      const returnedRows = Array.isArray(write?.rows) ? write.rows : (write?.row ? [write.row] : []);\n      if (!write || write.error || returnedRows.length !== 1) {\n        current = await readCurrent();\n        if (current?.root && same(current.root.glow, submitted.branchState)) {\n          return settleAcknowledged(submitted, current);\n        }\n        // A zero-row/error acknowledgement can be ambiguous even when the next\n        // GET still shows the baseline. Never issue a second CAS inside this\n        // same flush. Keep the on-device draft; a later flush must perform its\n        // own fresh server preflight and conditional write.\n        status('conflict');\n        return {status: 'conflict', current};\n      }\n\n      // UPDATE RETURNING is necessary but not sufficient: independently GET the\n      // row again before telling the scorekeeper the save is complete.\n      current = await readCurrent();\n      if (!current?.root || !same(current.root.glow, submitted.branchState)) {\n        status('conflict');\n        return {status: 'conflict', current};\n      }\n      return settleAcknowledged(submitted, current);\n    } catch {\n      status('failed');\n      return {status: 'failed'};\n    } finally {\n      saving = false;\n    }\n  }\n\n  return {\n    queue,\n    flush,\n    clear,\n    markConflict() { status('conflict'); },\n    setBaseRevision(updatedAt) {\n      if (!pending) return false;\n      pending = {...pending, baseUpdatedAt: updatedAt || null};\n      return persist(pending);\n    },\n    get pending() { return pending ? clone(pending) : null; },\n    get hasPending() { return !!pending; },\n    get key() { return PENDING_KEY; },\n  };\n}\n\nexport const glowSaveStatusText = status => ({\n  local: 'Local only',\n  pending: 'Saving…',\n  failed: 'Save failed — changes kept on this device',\n  conflict: 'Conflict — your edits are kept on this device',\n  'local-failure': 'Could not save this draft on this device',\n  saved: 'Saved',\n})[status] || 'Save status unknown';\n";
var glowLiveSaveLocal = "const saveLocal=()=>{if(!ctx.remoteSyncing)hbnfMaybeAutoSnapshot('Auto backup before save');const raw=JSON.stringify(ctx.state);let queued=false;try{if(ctx.saveCoordinator&&!ctx.remoteSyncing&&ctx.syncReady){ctx.saveCoordinator.queue(ctx.state,ctx.remoteUpdatedAt,ctx.rootState?.glow||null);queued=true}}catch(e){setGlowSaveStatus('local-failure');throw e}try{localStorage.setItem(ctx.localKey,raw)}catch(e){if(queued){setGlowSaveStatus('pending');return}setGlowSaveStatus('local-failure');throw e}};ctx.saveLocal=saveLocal;";
var glowCorrectedSaveLocal = "const saveLocal=()=>{if(!ctx.remoteSyncing)hbnfMaybeAutoSnapshot('Auto backup before save');const raw=JSON.stringify(ctx.state);let queued=false;try{if(!ctx.remoteSyncing){if(ctx.saveCoordinator){ctx.saveCoordinator.queue(ctx.state,ctx.remoteUpdatedAt,ctx.rootState?.glow||null);queued=true}else ctx.earlyLocalDraft=true}}catch(e){setGlowSaveStatus('local-failure');throw e}try{localStorage.setItem(ctx.localKey,raw)}catch(e){if(queued){setGlowSaveStatus('pending');return}setGlowSaveStatus('local-failure');throw e}};ctx.saveLocal=saveLocal;";
var index_default = {
  fetch(request, env) {
    const path = new URL(request.url).pathname;
    if ((path === "/standings" || path === "/standings/") && (request.method === "GET" || request.method === "HEAD")) { return new Response(request.method === "HEAD" ? null : "<!doctype html>\n<html lang=\"en\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1,viewport-fit=cover\"><meta name=\"theme-color\" content=\"#292119\"><title>HBNF | Standings</title>\n<link rel=\"icon\" href=\"/hbnf-favicon-32.png\" type=\"image/png\"><link rel=\"stylesheet\" href=\"/hbnf-bone-ink-theme.css\">\n<style>\n@font-face{font-family:Cabin;src:url('/fonts/cabin-latin-400.woff2') format('woff2');font-weight:400;font-display:swap}\n@font-face{font-family:Cabin;src:url('/fonts/cabin-latin-700.woff2') format('woff2');font-weight:700;font-display:swap}\n:root{color-scheme:dark;--canvas:#292119;--panel:#352b20;--ink:#f4e9d6;--muted:#d9cebb;--accent:#b4c58f;--line:#6d7354}\n*{box-sizing:border-box}body.st{margin:0;background:var(--canvas);color:var(--ink);font:16px/1.45 Cabin,Arial,sans-serif}\n.st .wrap{max-width:1060px;margin:auto;padding:20px 18px 56px}.st h1{font-size:clamp(1.4rem,4vw,2rem);margin:0}\n.st .nav{display:flex;gap:8px;flex-wrap:wrap;margin:16px 0 14px}.st .nav a{min-height:44px;display:inline-flex;align-items:center;padding:9px 13px;border:1px solid var(--line);border-radius:7px;color:var(--ink);text-decoration:none;background:#3a3024;font-weight:700;font-size:.88rem}\n.st .tabs{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 16px}.st .tabs button{min-height:46px;padding:0 16px;border:1px solid var(--line);border-radius:9px;background:#3a3024;color:var(--ink);font:700 .95rem Cabin,Arial,sans-serif;cursor:pointer}\n.st .tabs button[aria-selected=true]{background:#4b5038;border-color:var(--accent)}.st button:focus-visible,.st a:focus-visible{outline:3px solid var(--accent);outline-offset:3px}\n.st [hidden]{display:none!important}.st h2{font-size:1.1rem;margin:0 0 10px}.st .panel{border:1px solid #6d735499;border-radius:10px;background:var(--panel);padding:14px;margin:0 0 14px;overflow-x:auto}\n.st table{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums;min-width:360px}.st th,.st td{text-align:left;padding:10px 8px;border-bottom:1px solid #6d735477}\n.st th{color:var(--accent);font-size:.75rem;text-transform:uppercase;letter-spacing:.04em}.st tbody tr:last-child td{border-bottom:0}.st .n{text-align:right}.st .pos{font-weight:700;color:var(--accent)}.st .small{font-size:.8rem;color:var(--muted)}\n.st .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:14px}\n@media(max-width:600px){.st .wrap{padding:14px 10px 36px}.st table{min-width:0;font-size:.82rem}.st th,.st td{padding:8px 4px}}\n</style></head><body class=\"st\"><main class=\"wrap\"><h1>HB Night Flyers</h1>\n<nav class=\"nav\" aria-label=\"HBNF sections\"><a href=\"/live\">Live Round</a><a href=\"/glow.html\">Glow Doubles</a><a href=\"/skins.html\">Skins</a><a href=\"/hbnf-cart.html\">Cart Control</a></nav>\n<div class=\"tabs\" role=\"tablist\" aria-label=\"Standings\"><button type=\"button\" role=\"tab\" data-t=\"all\" aria-selected=\"true\">Overall</button><button type=\"button\" role=\"tab\" data-t=\"glow\" aria-selected=\"false\">Glow</button><button type=\"button\" role=\"tab\" data-t=\"skins\" aria-selected=\"false\">Skins</button><button type=\"button\" role=\"tab\" data-t=\"tags\" aria-selected=\"false\">Tags</button></div>\n<div id=\"out\"></div><p class=\"small\" id=\"age\"></p></main>\n<script>\n(function(){'use strict';\nvar BASE='https://phcpbvuqibyarpfrftgx.supabase.co',KEY='sb_publishable_jc_iBS62kG9OeUNVJalpZQ_-BR9ikSC',tab='all',S=null;\nfunction esc(s){return String(s==null?'':s).replace(/[&<>\"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;'}[c]})}\nfunction played(p){return(p.scores||[]).filter(function(s){return s!==''&&s!=null&&!isNaN(Number(s))})}\nfunction total(p){return played(p).reduce(function(a,s){return a+Number(s)},0)}\nfunction alias(a){return function(n){n=String(n||'').trim();if(!n)return'';var k=Object.keys(a||{});for(var i=0;i<k.length;i++){if(k[i].toLowerCase()===n.toLowerCase())return String(a[k[i]]).trim()}return n}}\nfunction members(p){var l=(p.partner1||p.partner2)?[p.partner1,p.partner2]:String(p.name||'').split(/\\s*(?:\\/|&|\\band\\b)\\s*/i);return l.map(function(s){return String(s||'').trim()}).filter(Boolean)}\nfunction has(x,k){return Array.isArray(x)?x.indexOf(k)>=0:!!(x&&x[k])}\nfunction build(st){\n var g=st.glow||{},sk=st.skins||{},al=alias(g.playerAliases),P={};\n function pl(n){n=al(n);if(!n)return null;return P[n]||(P[n]={n:n,gw:0,gr:0,gbest:null,gsum:0,gh:0,sk:0,sf:0,sb:0,ace:0,wks:{}})}\n Object.keys(g.weeks||{}).forEach(function(k){var w=g.weeks[k];if(!w||has(g.deletedWeeks,k))return;if(w.aceWinner){String(w.aceWinner).split(/\\s*(?:\\/|,)\\s*/).forEach(function(nm){var x=pl(nm);if(x)x.ace++})}\n  var ps=(w.players||[]).filter(function(p){return!p.removed&&played(p).length>=18});if(!ps.length)return;\n  var best=Math.min.apply(null,ps.map(total));\n  ps.forEach(function(p){var t=total(p);members(p).forEach(function(m){var x=pl(m);if(!x)return;x.gr++;x.gsum+=t;if(x.gbest===null||t<x.gbest)x.gbest=t;if(w.scoresLocked&&t===best)x.gw++})})});\n var weeks=0;\n Object.keys(sk.weeks||{}).forEach(function(k){var w=sk.weeks[k];if(!w||has(sk.deletedWeeks,k)||!w.finalized)return;weeks++;\n  ['front','back'].forEach(function(side){var b=w[side];if(!b)return;(b.cards||[]).forEach(function(c){\n   var lines=String(side==='front'?c.playersText:c.teamsText||'').split('\\n').map(function(s){return s.trim()}).filter(Boolean);\n   Object.keys(c.winners||{}).forEach(function(h){if(h==='tb')return;var id=c.winners[h],m=/_(?:p|team)_(\\d+)$/.exec(id||'');if(!m)return;var ln=lines[+m[1]];if(!ln)return;\n    ln.split(/\\s*(?:\\/|&)\\s*/).forEach(function(nm){var x=pl(nm);if(x){x.sk++;if(side==='front')x.sf++;else x.sb++}})});\n  });if(b.aceWinner){String(b.aceWinner).split(/\\s*(?:\\/|,)\\s*/).forEach(function(nm){var x=pl(nm);if(x)x.ace++})}})});\n var tags={};((st.bagTags||{}).players||[]).forEach(function(p){tags[al(p.name)]=p.tag});\n Object.keys(tags).forEach(function(n){pl(n)});\n var rows=Object.keys(P).map(function(k){var x=P[k];x.tag=tags[k]==null?null:tags[k];return x});\n return{rows:rows,weeks:weeks};\n}\nfunction tbl(cols,rows){return'<table><thead><tr>'+cols.map(function(c){return'<th'+(c[2]?' class=\"n\"':'')+'>'+c[0]+'</th>'}).join('')+'</tr></thead><tbody>'+(rows.map(function(r,i){return'<tr><td class=\"pos\">'+(i+1)+'</td>'+cols.slice(1).map(function(c){return'<td'+(c[2]?' class=\"n\"':'')+'>'+esc(c[1](r))+'</td>'}).join('')+'</tr>'}).join('')||'<tr><td colspan=\"'+cols.length+'\">-</td></tr>')+'</tbody></table>'}\nfunction panel(t,cols,rows){return'<div class=\"panel\"><h2>'+t+'</h2>'+tbl(cols,rows)+'</div>'}\nfunction by(f,d){return function(a,b){return(d?f(b)-f(a):f(a)-f(b))||a.n.localeCompare(b.n)}}\nfunction render(){\n if(!S)return;var R=S.rows.slice(),h='';\n function top(f,d,filter){return R.filter(filter||function(){return true}).sort(by(f,d))}\n if(tab==='all'){\n  var o=R.slice().sort(function(a,b){return b.gw-a.gw||b.sk-a.sk||b.ace-a.ace||a.n.localeCompare(b.n)});\n  h=panel('Overall',[['#'],['Player',function(r){return r.n}],['Tag',function(r){return r.tag==null?'-':r.tag},1],['Glow wins',function(r){return r.gw},1],['Skins',function(r){return r.sk},1],['Aces',function(r){return r.ace},1]],o);\n }else if(tab==='glow'){\n  h='<div class=\"grid\">'+panel('Wins',[['#'],['Player',function(r){return r.n}],['Wins',function(r){return r.gw},1]],top(function(r){return r.gw},1,function(r){return r.gw>0}))\n  +panel('Best round',[['#'],['Player',function(r){return r.n}],['Strokes',function(r){return r.gbest},1]],top(function(r){return r.gbest},0,function(r){return r.gbest!==null}))\n  +panel('Average round',[['#'],['Player',function(r){return r.n}],['Avg',function(r){return(r.gsum/r.gr).toFixed(1)},1],['Rounds',function(r){return r.gr},1]],top(function(r){return r.gsum/r.gr},0,function(r){return r.gr>=3}))\n  +panel('Rounds played',[['#'],['Player',function(r){return r.n}],['Rounds',function(r){return r.gr},1]],top(function(r){return r.gr},1,function(r){return r.gr>0}))+'</div>';\n }else if(tab==='skins'){\n  h='<div class=\"grid\">'+panel('Skins',[['#'],['Player',function(r){return r.n}],['Skins',function(r){return r.sk},1]],top(function(r){return r.sk},1,function(r){return r.sk>0}))\n  +panel('Front nine',[['#'],['Player',function(r){return r.n}],['Skins',function(r){return r.sf},1]],top(function(r){return r.sf},1,function(r){return r.sf>0}))\n  +panel('Back nine',[['#'],['Player',function(r){return r.n}],['Skins',function(r){return r.sb},1]],top(function(r){return r.sb},1,function(r){return r.sb>0}))\n  +panel('Aces',[['#'],['Player',function(r){return r.n}],['Aces',function(r){return r.ace},1]],top(function(r){return r.ace},1,function(r){return r.ace>0}))+'</div>';\n }else{\n  h=panel('Bag tags',[['#'],['Player',function(r){return r.n}],['Tag',function(r){return r.tag},1]],top(function(r){return r.tag},0,function(r){return r.tag!=null}));\n }\n document.getElementById('out').innerHTML=h;\n}\nArray.prototype.forEach.call(document.querySelectorAll('[data-t]'),function(b){b.addEventListener('click',function(){tab=b.getAttribute('data-t');Array.prototype.forEach.call(document.querySelectorAll('[data-t]'),function(x){x.setAttribute('aria-selected',x===b?'true':'false')});location.hash=tab;render()})});\nvar hh=location.hash.slice(1);if(['all','glow','skins','tags'].indexOf(hh)>=0){tab=hh;Array.prototype.forEach.call(document.querySelectorAll('[data-t]'),function(x){x.setAttribute('aria-selected',x.getAttribute('data-t')===tab?'true':'false')})}\nfunction load(){fetch(BASE+'/rest/v1/league_state?select=state_json,updated_at&id=eq.1',{headers:{apikey:KEY,Authorization:'Bearer '+KEY},cache:'no-store'})\n .then(function(r){if(!r.ok)throw new Error(r.status);return r.json()}).then(function(a){S=build(a[0].state_json);render();document.getElementById('age').textContent=''})\n .catch(function(){document.getElementById('age').textContent='Offline'})}\nload();setInterval(load,60000);\n})();\n<\/script></body></html>\n", { status: 200, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } }); }
    if ((path === "/live" || path === "/live/" || path === "/hbnf-live-season.html") && (request.method === "GET" || request.method === "HEAD")) { return new Response(request.method === "HEAD" ? null : "<!doctype html>\n<html lang=\"en\">\n<head>\n<meta charset=\"utf-8\">\n<meta name=\"viewport\" content=\"width=device-width,initial-scale=1,viewport-fit=cover\">\n<meta name=\"theme-color\" content=\"#292119\">\n<title>HBNF | Live Round and Season</title>\n<link rel=\"icon\" href=\"/hbnf-favicon-32.png\" type=\"image/png\">\n<link rel=\"stylesheet\" href=\"/hbnf-bone-ink-theme.css\">\n<style>\n@font-face{font-family:Cabin;src:url('/fonts/cabin-latin-400.woff2') format('woff2');font-weight:400;font-display:swap}\n@font-face{font-family:Cabin;src:url('/fonts/cabin-latin-700.woff2') format('woff2');font-weight:700;font-display:swap}\n:root{color-scheme:dark;--canvas:#292119;--panel:#352b20;--ink:#f4e9d6;--muted:#d9cebb;--accent:#b4c58f;--line:#6d7354}\n*{box-sizing:border-box}\nbody.hbnf-live{margin:0;background:var(--canvas);color:var(--ink);font:16px/1.45 Cabin,Arial,sans-serif}\n.hbnf-live .wrap{max-width:1060px;margin:auto;padding:20px 18px 56px}\n.hbnf-live h1{font-size:clamp(1.4rem,4vw,2rem);margin:0}\n.hbnf-live .nav{display:flex;gap:8px;flex-wrap:wrap;margin:16px 0 20px}\n.hbnf-live .nav a{min-height:44px;display:inline-flex;align-items:center;padding:9px 13px;border:1px solid var(--line);border-radius:7px;color:var(--ink);text-decoration:none;background:#3a3024;font-weight:700;font-size:.88rem}\n.hbnf-live .tabs{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:0 0 18px}\n.hbnf-live .tabs button{min-height:48px;border:1px solid var(--line);border-radius:9px;background:#3a3024;color:var(--ink);font:700 .95rem Cabin,Arial,sans-serif;cursor:pointer}\n.hbnf-live .tabs button[aria-selected=\"true\"]{background:#4b5038;border-color:var(--accent)}\n.hbnf-live button:focus-visible,.hbnf-live a:focus-visible{outline:3px solid var(--accent);outline-offset:3px}\n.hbnf-live [hidden]{display:none!important}\n.hbnf-live h2{font-size:1.45rem;margin:0}\n.hbnf-live h3{font-size:1.06rem;margin:0 0 12px}\n.hbnf-live .small{font-size:.81rem;color:var(--muted)}\n.hbnf-live .heading{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;margin:0 0 14px}\n.hbnf-live .metrics{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:14px 0}\n.hbnf-live .metric,.hbnf-live .panel{border:1px solid #6d735499;border-radius:10px;background:var(--panel);padding:16px}\n.hbnf-live .metric small{display:block;color:var(--muted);font-size:.76rem}\n.hbnf-live .metric strong{display:block;font-size:1.35rem;margin-top:5px}\n.hbnf-live .panel{margin:14px 0 0;overflow-x:auto}\n.hbnf-live table{width:100%;border-collapse:collapse;min-width:420px;font-variant-numeric:tabular-nums}\n.hbnf-live th,.hbnf-live td{text-align:left;padding:12px 8px;border-bottom:1px solid #6d735477}\n.hbnf-live th{color:var(--accent);font-size:.77rem;text-transform:uppercase;letter-spacing:.04em}\n.hbnf-live tbody tr:last-child td{border-bottom:0}\n.hbnf-live td.n,.hbnf-live th.n{text-align:right}\n.hbnf-live .pos{font-weight:700;color:var(--accent)}\n.hbnf-live .ok{color:var(--accent);font-weight:700}\n.hbnf-live .warn{color:#e9d39b;font-weight:700}\n@media(max-width:600px){.hbnf-live .wrap{padding:14px 12px 36px}.hbnf-live .tabs{grid-template-columns:1fr 1fr}.hbnf-live .metrics{grid-template-columns:1fr 1fr}.hbnf-live .metrics .metric:last-child{grid-column:1/-1}.hbnf-live table{min-width:0;font-size:.8rem}.hbnf-live th,.hbnf-live td{padding:8px 4px}}\n</style>\n</head>\n<body class=\"hbnf-live\">\n<main class=\"wrap\">\n<h1>HB Night Flyers</h1>\n<nav class=\"nav\" aria-label=\"HBNF sections\"><a href=\"/standings\">Standings</a><a href=\"/glow.html\">Glow Doubles</a><a href=\"/skins.html\">Skins</a><a href=\"/hbnf-cart.html\">Cart Control</a></nav>\n<div class=\"tabs\" role=\"tablist\" aria-label=\"Statistics\">\n <button type=\"button\" id=\"tab-live\" role=\"tab\" aria-controls=\"pane-live\" aria-selected=\"true\" tabindex=\"0\">Live Round</button>\n <button type=\"button\" id=\"tab-trophy\" role=\"tab\" aria-controls=\"pane-trophy\" aria-selected=\"false\" tabindex=\"-1\">Trophy Race</button>\n <button type=\"button\" id=\"tab-awards\" role=\"tab\" aria-controls=\"pane-awards\" aria-selected=\"false\" tabindex=\"-1\">Awards</button>\n <button type=\"button\" id=\"tab-season\" role=\"tab\" aria-controls=\"pane-season\" aria-selected=\"false\" tabindex=\"-1\">Season Stats</button>\n</div>\n<section id=\"pane-live\" role=\"tabpanel\" aria-labelledby=\"tab-live\">\n <div class=\"heading\"><div><h2>Glow Doubles</h2><span class=\"small\" id=\"liveWeek\"></span></div></div>\n <div class=\"metrics\"><div class=\"metric\"><small>Round</small><strong id=\"mRound\">-</strong></div><div class=\"metric\"><small>Teams</small><strong id=\"mTeams\">-</strong></div><div class=\"metric\"><small>Score age</small><strong id=\"mAge\">-</strong></div></div>\n <div class=\"panel\"><h3>Teams</h3><table aria-label=\"Live standings\"><thead><tr><th>Rank</th><th>Team</th><th class=\"n\">Holes</th><th class=\"n\">Strokes</th><th class=\"n\">To par</th></tr></thead><tbody id=\"liveBody\"></tbody></table></div>\n</section>\n<section id=\"pane-trophy\" role=\"tabpanel\" aria-labelledby=\"tab-trophy\" hidden>\n <div class=\"heading\"><div><h2>Trophy Race</h2><span class=\"small\" id=\"trophyRounds\"></span></div></div>\n <div class=\"panel\"><table aria-label=\"Trophy Race\"><thead><tr><th>Rank</th><th>Player</th><th class=\"n\">Rounds</th><th class=\"n\">To par</th><th class=\"n\">Avg</th><th class=\"n\">Gap</th><th class=\"n\">Tonight</th></tr></thead><tbody id=\"trophyBody\"></tbody></table></div>\n</section>\n<section id=\"pane-awards\" role=\"tabpanel\" aria-labelledby=\"tab-awards\" hidden>\n <div class=\"heading\"><div><h2>Awards</h2></div></div>\n <div class=\"panel\"><table aria-label=\"Awards\"><thead><tr><th>Award</th><th>Leader</th><th class=\"n\">Value</th></tr></thead><tbody id=\"awardsBody\"></tbody></table></div>\n <div class=\"panel\"><h3>Finals field</h3><table aria-label=\"Finals field\"><thead><tr><th>Seed</th><th>Player</th><th class=\"n\">To par</th></tr></thead><tbody id=\"finalsBody\"></tbody></table></div>\n</section>\n<section id=\"pane-season\" role=\"tabpanel\" aria-labelledby=\"tab-season\" hidden>\n <div class=\"heading\"><div><h2 id=\"seasonTitle\">Season</h2><span class=\"small\">Locked rounds only</span></div></div>\n <div class=\"panel\"><h3>Glow wins</h3><table aria-label=\"Season Glow wins\"><thead><tr><th>Rank</th><th>Player</th><th class=\"n\">Wins</th></tr></thead><tbody id=\"seasonBody\"></tbody></table></div>\n</section>\n<script>\n(function(){\n 'use strict';\n var BASE='https://phcpbvuqibyarpfrftgx.supabase.co',KEY='sb_publishable_jc_iBS62kG9OeUNVJalpZQ_-BR9ikSC';\n var FINALS=4,YEAR='2026';\n var ids=['live','trophy','awards','season'];\n function $(i){return document.getElementById(i)}\n function select(v,focus){\n  if(ids.indexOf(v)<0)v='live';\n  ids.forEach(function(id){var c=id===v,t=$('tab-'+id);t.setAttribute('aria-selected',c?'true':'false');t.tabIndex=c?0:-1;$('pane-'+id).hidden=!c;if(c&&focus)t.focus()});\n }\n function hv(){var h=location.hash.replace('#','');return ids.indexOf(h)>=0?h:'live'}\n ids.forEach(function(id){var t=$('tab-'+id);\n  t.addEventListener('click',function(){location.hash=id;select(id,false)});\n  t.addEventListener('keydown',function(e){if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();var n=ids[(ids.indexOf(id)+(e.key==='ArrowRight'?1:ids.length-1))%ids.length];location.hash=n;select(n,true)}});\n });\n window.addEventListener('hashchange',function(){select(hv(),false)});\n select(hv(),false);\n function esc(s){return String(s==null?'':s).replace(/[&<>\"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;'}[c]})}\n function played(p){return(p.scores||[]).filter(function(s){return s!==''&&s!=null&&!isNaN(Number(s))})}\n function total(p){return played(p).reduce(function(a,s){return a+Number(s)},0)}\n function rank(rows){var last=null,pos=0;rows.forEach(function(r,i){if(last===null||r.key!==last){pos=i+1;last=r.key}r.pos=pos;r.tie=rows.filter(function(x){return x.key===r.key}).length>1});return rows}\n function par(week,p){\n  var rows=(((week||{}).udiscSync||{}).latest||{}).rows||[];\n  for(var i=0;i<rows.length;i++){var r=rows[i];if(r.sourceTeam&&p.name&&r.sourceTeam.replace(/\\s+/g,' ').toLowerCase()===p.name.replace(/\\s+/g,' ').toLowerCase()&&typeof r.relativeScore==='number')return r.relativeScore}\n  return null;\n }\n function fmt(n){return n===null||n===undefined?'-':(n>0?'+'+n:n<0?'−'+Math.abs(n):'E')}\n function members(p){\n  var list=(p.partner1||p.partner2)?[p.partner1,p.partner2]:String(p.name||'').split(/\\s*(?:\\/|&|\\band\\b)\\s*/i);\n  return list.map(function(s){return String(s||'').trim()}).filter(Boolean);\n }\n function alias(g,n){var a=g.playerAliases||{};n=String(n||'').trim();return a[n]||a[n.toLowerCase()]||n}\n function weekRel(w,p){\n  var hp=((w.scorecardText||{}).holePars)||{},rel=0,h=0;\n  (p.scores||[]).forEach(function(s,i){if(s===''||s==null||isNaN(Number(s)))return;var pr=Number(hp[i+1]);if(!pr||isNaN(pr))pr=3;rel+=Number(s)-pr;h++});\n  return{rel:rel,h:h};\n }\n function isTest(n){return /^test player/i.test(n)}\n // Rules: every dated round (history, plus scored weeks not in history) credits each partner with the team to-par.\n // Rank: lowest cumulative to par, then more rounds, then name. Live week is provisional until locked or 18 holes complete.\n function build(g){\n  var hist=g.trophyHistory||{},weeks=g.weeks||{},del=g.deletedWeeks||{},rounds=[],live=null;\n  Object.keys(hist).forEach(function(d){if(d.indexOf(YEAR)!==0||del[d])return;\n   (hist[d]||[]).forEach(function(t){rounds.push({d:d,rel:Number(t.rel),raw:Number(t.raw),names:(t.partners||[]).map(function(n){return alias(g,n)})})})});\n  Object.keys(weeks).forEach(function(d){\n   if(d.indexOf(YEAR)!==0||hist[d]||del[d])return;\n   var w=weeks[d],ps=(w.players||[]).filter(function(p){return!p.removed&&played(p).length>0});\n   var isLive=d===g.activeWeek&&!w.scoresLocked;\n   ps.forEach(function(p){var r=weekRel(w,p);\n    var names=members(p).map(function(n){return alias(g,n)}).filter(function(n){return!isTest(n)});\n    if(!names.length)return;\n    if(isLive){if(!live)live={};names.forEach(function(n){live[n]=r.rel});if(r.h<18)return}\n    else if(r.h<18)return;\n    rounds.push({d:d,rel:r.rel,raw:total(p),names:names,prov:isLive});\n   });\n  });\n  var tp={};\n  rounds.forEach(function(r){r.names.forEach(function(n){if(isTest(n))return;var t=tp[n]||(tp[n]={n:n,r:0,rel:0});t.r++;t.rel+=r.rel})});\n  var rows=Object.keys(tp).map(function(n){return tp[n]}).sort(function(a,b){return a.rel-b.rel||b.r-a.r||a.n.localeCompare(b.n)});\n  rows.forEach(function(r){r.key=r.rel+'|'+r.r;r.live=live&&live[r.n]!==undefined?live[r.n]:null});\n  rank(rows);\n  var dates={};rounds.forEach(function(r){dates[r.d]=1});\n  return{rows:rows,rounds:rounds,dates:Object.keys(dates).sort(),live:live};\n }\n function renderLive(root,updated){\n  var g=root.glow||{},wk=(g.weeks||{})[g.activeWeek]||{},players=(wk.players||[]).filter(function(p){return!p.removed});\n  $('liveWeek').textContent=g.activeWeek||'';\n  var rows=players.map(function(p){var h=played(p).length;return{p:p,h:h,s:total(p),key:h?String(total(p)):'x'}});\n  rows.sort(function(a,b){return a.s-b.s});\n  rank(rows);\n  var done=rows.length&&rows.every(function(r){return r.h>=18});\n  $('mRound').textContent=wk.scoresLocked?'Final':players.length?(done?'Complete':'Live'):'Waiting';\n  $('mRound').className=players.length&&!wk.scoresLocked?'ok':'';\n  $('mTeams').textContent=String(players.length);\n  var age=Math.max(0,Math.round((Date.now()-Date.parse(updated))/1000));\n  $('mAge').textContent=Math.floor(age/60)+':'+String(age%60).padStart(2,'0');\n  $('mAge').className=age>300?'warn':'ok';\n  $('liveBody').innerHTML=rows.map(function(r){var pr=par(wk,r.p);if(pr===null)pr=weekRel(wk,r.p).rel;return'<tr><td class=\"pos\">'+(r.tie?'T':'')+r.pos+'</td><td>'+esc(r.p.name)+'</td><td class=\"n\">'+r.h+'/18</td><td class=\"n\">'+r.s+'</td><td class=\"n\">'+fmt(pr)+'</td></tr>'}).join('')||'<tr><td colspan=\"5\">-</td></tr>';\n }\n function renderTrophy(b){\n  var lead=b.rows.length?b.rows[0].rel:0;\n  $('trophyRounds').textContent=b.dates.length+' rounds';\n  $('trophyBody').innerHTML=b.rows.map(function(r){\n   var avg=r.r?Math.round(r.rel/r.r*10)/10:0;\n   return'<tr><td class=\"pos\">'+(r.tie?'T':'')+r.pos+'</td><td>'+esc(r.n)+'</td><td class=\"n\">'+r.r+'</td><td class=\"n\">'+fmt(r.rel)+'</td><td class=\"n\">'+(avg>0?'+'+avg:avg<0?'−'+Math.abs(avg):'E')+'</td><td class=\"n\">'+(r.rel-lead===0?'-':'+'+(r.rel-lead))+'</td><td class=\"n\">'+fmt(r.live)+'</td></tr>'}).join('')||'<tr><td colspan=\"7\">-</td></tr>';\n }\n function renderAwards(b){\n  var rows=b.rows,out=[];\n  function top(label,list,val){if(list.length)out.push('<tr><td>'+label+'</td><td>'+list.map(esc).join(', ')+'</td><td class=\"n\">'+val+'</td></tr>')}\n  if(rows.length){\n   var lo=rows[0].rel;top('Trophy',rows.filter(function(r){return r.rel===lo}).map(function(r){return r.n}),fmt(lo));\n   if(rows[1]){var s=rows.filter(function(r){return r.rel===rows[1].rel&&r.rel>lo}).map(function(r){return r.n});top('Runner-up',s,fmt(rows[1].rel))}\n   var mx=Math.max.apply(null,rows.map(function(r){return r.r}));top('Most rounds',rows.filter(function(r){return r.r===mx}).map(function(r){return r.n}),mx);\n   var best=null;rows.forEach(function(r){if(best===null||r.rel/r.r<best)best=r.rel/r.r});\n   var bn=rows.filter(function(r){return r.r>=Math.ceil(mx/2)&&Math.abs(r.rel/r.r-best)<1e-9}).map(function(r){return r.n});\n   if(!bn.length){var m2=Math.min.apply(null,rows.filter(function(r){return r.r>=Math.ceil(mx/2)}).map(function(r){return r.rel/r.r}));bn=rows.filter(function(r){return r.r>=Math.ceil(mx/2)&&Math.abs(r.rel/r.r-m2)<1e-9}).map(function(r){return r.n});best=m2}\n   top('Best average',bn,(Math.round(best*10)/10));\n  }\n  var wins={},byDate={};\n  b.rounds.forEach(function(r){if(r.prov)return;var c=byDate[r.d];if(c===undefined||r.rel<c)byDate[r.d]=r.rel});\n  b.rounds.forEach(function(r){if(!r.prov&&byDate[r.d]===r.rel)r.names.forEach(function(n){wins[n]=(wins[n]||0)+1})});\n  var wm=0;Object.keys(wins).forEach(function(n){if(wins[n]>wm)wm=wins[n]});\n  top('Round wins',Object.keys(wins).filter(function(n){return wins[n]===wm}).sort(),wm);\n  var br=null;b.rounds.forEach(function(r){if(!r.prov&&(br===null||r.rel<br.rel))br=r});\n  if(br)top('Best round',[br.names.join(' / ')],fmt(br.rel)+' '+br.d);\n  var aces={};var g=window.__g||{};\n  Object.keys(g.weeks||{}).forEach(function(d){var w=g.weeks[d];if(d.indexOf(YEAR)!==0||!w)return;\n   var l=[];if(w.aceWinner)l.push(w.aceWinner);if(Array.isArray(w.aceWinners))w.aceWinners.forEach(function(x){l.push(typeof x==='string'?x:(x&&x.name)||'')});\n   l.filter(Boolean).forEach(function(n){n=alias(g,n);aces[n]=(aces[n]||0)+1})});\n  var am=0;Object.keys(aces).forEach(function(n){if(aces[n]>am)am=aces[n]});\n  top('Aces',Object.keys(aces).filter(function(n){return aces[n]===am}).sort(),am);\n  $('awardsBody').innerHTML=out.join('')||'<tr><td colspan=\"3\">-</td></tr>';\n  $('finalsBody').innerHTML=rows.slice(0,FINALS).map(function(r,i){return'<tr><td class=\"pos\">'+(i+1)+'</td><td>'+esc(r.n)+'</td><td class=\"n\">'+fmt(r.rel)+'</td></tr>'}).join('')||'<tr><td colspan=\"3\">-</td></tr>';\n }\n function renderSeason(root){\n  var g=root.glow||{},wins={};\n  Object.keys(g.weeks||{}).forEach(function(k){var w=g.weeks[k];if(!w||!w.scoresLocked)return;\n   var ps=(w.players||[]).filter(function(p){return!p.removed&&played(p).length>=18});\n   if(!ps.length)return;var best=Math.min.apply(null,ps.map(total));\n   ps.filter(function(p){return total(p)===best}).forEach(function(p){members(p).forEach(function(n){wins[n]=(wins[n]||0)+1})});\n  });\n  var rows=Object.keys(wins).map(function(n){return{n:n,w:wins[n],key:String(wins[n])}}).sort(function(a,b){return b.w-a.w||a.n.localeCompare(b.n)});\n  rank(rows);\n  $('seasonTitle').textContent=(new Date().getFullYear())+' Season';\n  $('seasonBody').innerHTML=rows.map(function(r){return'<tr><td class=\"pos\">'+(r.tie?'T':'')+r.pos+'</td><td>'+esc(r.n)+'</td><td class=\"n\">'+r.w+'</td></tr>'}).join('')||'<tr><td colspan=\"3\">-</td></tr>';\n }\n function load(){\n  fetch(BASE+'/rest/v1/league_state?select=state_json,updated_at&id=eq.1',{headers:{apikey:KEY,Authorization:'Bearer '+KEY},cache:'no-store'})\n   .then(function(r){if(!r.ok)throw new Error(r.status);return r.json()})\n   .then(function(a){if(!a||!a[0])throw new Error('empty');var s=a[0].state_json;window.__g=s.glow||{};var b=build(window.__g);renderLive(s,a[0].updated_at);renderTrophy(b);renderAwards(b);renderSeason(s)})\n   .catch(function(){$('mAge').textContent='Offline';$('mAge').className='warn'});\n }\n load();setInterval(load,20000);\n})();\n<\/script>\n</main>\n</body>\n</html>\n", { status: 200, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } }); }
    if (path === "/glow" || path === "/glow.html") {
      if (request.method !== "GET") return env.ASSETS.fetch(request);
      return env.ASSETS.fetch(request).then(async response => {
      if (!response.ok || !(response.headers.get("content-type") || "").toLowerCase().includes("text/html")) return response;
      const html = await response.clone().text();
      if (html.includes(glowCorrectedSaveLocal)) return response;
      if (html.split(glowLiveSaveLocal).length !== 2) return new Response("Glow save path version mismatch", { status: 503, headers: { "Cache-Control": "no-store" } });
      const headers = new Headers(response.headers);
      for (const name of ["content-length", "content-encoding", "etag", "last-modified"]) headers.delete(name);
      headers.set("Cache-Control", "no-store");
      return new Response(html.replace(glowLiveSaveLocal, glowCorrectedSaveLocal), { status: response.status, statusText: response.statusText, headers });
      });
    }
    if (path === "/glow-save-sync.mjs") {
      if (request.method !== "GET" && request.method !== "HEAD") return errorResponse(405, "Method not allowed.", { "Allow": "GET, HEAD" });
      return new Response(request.method === "HEAD" ? null : glowSaveAckSource, { headers: { "Content-Type": "text/javascript; charset=utf-8", "Cache-Control": "no-cache", "X-Content-Type-Options": "nosniff" } });
    }
    if (path === EXPORT_PATH || path === EVENTS_PATH || path === GLOW_SYNC_PATH) return errorResponse(404, "Not found.");
    return env.ASSETS.fetch(request);
  },
  async scheduled(_controller, env, ctx) {
    ctx.waitUntil(runGlowSync(env).catch((error) => console.error("UDisc Glow sync skipped:", error?.message || "unexpected error")));
  }
};
var __hbnfPatches = {"glow":[["GLOW_ACE_RESERVE_STEP=100;const GLOW_REMOVED_WEEK_DATES","GLOW_ACE_RESERVE_STEP=100;const GLOW_ACE_ADJUSTMENTS={\"2026-11-03\":{main:369,reserve:0,note:\"Skins ace pot rolled into Glow main as of 2026-11-03\"}};const GLOW_REMOVED_WEEK_DATES"],["reserveTarget:Number(st.reserveTarget||GLOW_ACE_FIRST_RESERVE_TARGET)}}","reserveTarget:Number(st.reserveTarget||GLOW_ACE_FIRST_RESERVE_TARGET),v2:!!st.v2}}"],["function advanceAceRoute(st){if(st.mode==='reserve'){st.mode='main';st.mainTarget=Number(st.main||0)+GLOW_ACE_MAIN_STEP}else{st.mode='reserve';st.reserveTarget=Number(st.reserve||0)+GLOW_ACE_RESERVE_STEP}}","function advanceAceRoute(st){if(st.mode==='reserve'){st.mode='main';st.mainTarget=Number(st.main||0)+(st.v2?250:GLOW_ACE_MAIN_STEP)}else{st.mode='reserve';st.reserveTarget=Number(st.reserve||0)+(st.v2?100:GLOW_ACE_RESERVE_STEP)}}"],["st.main=Number(st.reserve||0);st.reserve=0;st.mode='reserve';st.mainTarget=Number(st.main||0);st.reserveTarget=GLOW_ACE_FIRST_RESERVE_TARGET}return{count,availableBefore:before.main,","st.main=Number(st.reserve||0);st.reserve=0;st.v2=true;st.mode='main';st.mainTarget=Number(st.main||0)+250;st.reserveTarget=0}{const _ad=GLOW_ACE_ADJUSTMENTS[key];if(hasScores&&_ad)routeAceMoney(st,Number(_ad.main||0)+Number(_ad.reserve||0))}return{count,availableBefore:before.main,"]],"index":[["GLOW_ACE_RESERVE_STEP=100;const GLOW_LEGACY_DATA","GLOW_ACE_RESERVE_STEP=100;const GLOW_ACE_ADJUSTMENTS={\"2026-11-03\":{main:369,reserve:0,note:\"Skins ace pot rolled into Glow main as of 2026-11-03\"}};const SKINS_ACE_ROLLED_OVER_AFTER={\"2026-10-27\":\"2026-11-03\"};const GLOW_LEGACY_DATA"],["function advanceAceRoute(st){if(st.mode==='reserve'){st.mode='main';st.mainTarget=Number(st.main||0)+GLOW_ACE_MAIN_STEP}else{st.mode='reserve';st.reserveTarget=Number(st.reserve||0)+GLOW_ACE_RESERVE_STEP}}","function advanceAceRoute(st){if(st.mode==='reserve'){st.mode='main';st.mainTarget=Number(st.main||0)+(st.v2?250:GLOW_ACE_MAIN_STEP)}else{st.mode='reserve';st.reserveTarget=Number(st.reserve||0)+(st.v2?100:GLOW_ACE_RESERVE_STEP)}}"],["st.main=Number(st.reserve||0);st.reserve=0;st.mode='reserve';st.mainTarget=Number(st.main||0);st.reserveTarget=GLOW_ACE_FIRST_RESERVE_TARGET}}","st.main=Number(st.reserve||0);st.reserve=0;st.v2=true;st.mode='main';st.mainTarget=Number(st.main||0)+250;st.reserveTarget=0}{const _ad=GLOW_ACE_ADJUSTMENTS[key];if(hasScores&&_ad)routeAceMoney(st,Number(_ad.main||0)+Number(_ad.reserve||0))}}"],["acePot=0}});const rows=Object.values(stats)","acePot=0}if(SKINS_ACE_ROLLED_OVER_AFTER[k])acePot=0});const rows=Object.values(stats)"],["<nav class=\"ecosystem-nav\" aria-label=\"Site navigation\"><a class=\"ecosystem-home-link\" href=\"https://localrootsdg.com/\"","<nav class=\"ecosystem-nav\" aria-label=\"Site navigation\"><a class=\"ecosystem-home-link\" href=\"/skins.html\">Skins</a><a class=\"ecosystem-home-link\" href=\"https://localrootsdg.com/\""],["</head>","<style id=\"hbnf-glow-focus\">#skinsPanel{display:none!important}.event-grid{grid-template-columns:minmax(0,680px)!important;justify-content:center!important}#glowPanel{width:100%;margin:0 auto}.ecosystem-nav{display:flex;gap:14px;align-items:center}</style></head>"]],"skins":[["function computeSeason(state){","const SKINS_ACE_ROLLED_OVER_AFTER={\"2026-10-27\":\"2026-11-03\"};function computeSeason(state){"],["weekPlayers.forEach(n=>{if(stats[n])stats[n].events++})","weekPlayers.forEach(n=>{if(stats[n])stats[n].events++});if(SKINS_ACE_ROLLED_OVER_AFTER[k])acePot=0"]]};
var __hbnfCart = {"/hbnf-cart-features.mjs":{"all":[["Number(live.acePot||0)","Number(__hbnfAceFor(live))"]],"one":[["const amount=Number(live.acePot);","const _aj=await window.__hbnfAce.load();const amount=Number(live&&live.event===\"glow\"?_aj.glow:_aj.skins);"]]},"/hbnf-cart-skins-score.mjs":{"all":[],"one":[["pot=Number(scoreState&&scoreState.ace&&scoreState.ace.pot||0);","pot=Number(window.__hbnfAce&&window.__hbnfAce.j&&Number.isFinite(window.__hbnfAce.j.skins)?window.__hbnfAce.j.skins:(scoreState&&scoreState.ace&&scoreState.ace.pot||0));"]]}};
var __hbnfSpans = {admin:[["function readHistory(){","function readHistory(){","function readHistory(){const local=readJSON(HISTORY_KEY,[]);const cloud=Array.isArray(rootState&&rootState.__backups)?rootState.__backups:[];const byId={};[...local,...cloud].forEach(x=>{if(x&&x.id)byId[x.id]=x});return Object.values(byId).sort((a,b)=>String(b.createdAt).localeCompare(String(a.createdAt))).slice(0,100)}"],["async function refreshRoot(){","async function refreshRoot(){","let rootBaseline=null,adminSaving=false,adminSaveAgain=false;const ADMIN_PENDING_KEY='hbnf-admin-root-pending';async function refreshRoot(){qs('#syncStatus').textContent='Syncing…';if(!supabaseClient){rootState=buildLocalRoot();qs('#syncStatus').textContent='Local only';render();return}try{const res=await supabaseClient.from('league_state').select('state_json,updated_at').eq('id',1).single();if(res.error)throw res.error;const current=(res.data&&res.data.state_json)||buildLocalRoot();rootBaseline=clone(current);let pending=null;try{pending=JSON.parse(localStorage.getItem(ADMIN_PENDING_KEY)||'null')}catch{};rootState=pending?.rootState?clone(pending.rootState):current;if(pending?.baselineRoot)rootBaseline=pending.baselineRoot;mergeLocalBackups();writeLocalBranches(rootState);qs('#syncStatus').textContent=pending?'Pending — saved device draft recovered':'Cloud sync connected';render()}catch(err){rootState=buildLocalRoot();qs('#syncStatus').textContent='Sync error / local view';render()}}"],["async function pushRoot(label){","async function pushRoot(label){","async function pushRoot(label){mergeLocalBackups();writeLocalBranches(rootState);if(adminSaving){adminSaveAgain=true;try{localStorage.setItem(ADMIN_PENDING_KEY,JSON.stringify({rootState,baselineRoot:rootBaseline}))}catch{}return}if(!supabaseClient){render();qs('#syncStatus').textContent='Local only';return}adminSaving=true;const {saveLeagueRootCAS}=await import('./league-state-cas.mjs');const submitted=JSON.stringify(rootState);try{const result=await saveLeagueRootCAS({client:supabaseClient,rootState,baselineRoot:rootBaseline,storage:localStorage,storageKey:ADMIN_PENDING_KEY,onStatus:t=>qs('#syncStatus').textContent=t});if(result.status==='saved'){rootBaseline=clone(result.current.root);if(JSON.stringify(rootState)===submitted)rootState=result.current.root;writeLocalBranches(rootState);render();if(JSON.stringify(rootState)===submitted)qs('#actionStatus').textContent=label||'Saved.';else adminSaveAgain=true}else if(result.status==='conflict'){rootState=result.current?.root?{...result.current.root,...rootState}:rootState;render();qs('#actionStatus').textContent='Not saved. Your restore/edit is retained for review.'}else throw result.error||new Error('The server did not confirm this change.')}finally{adminSaving=false;if(adminSaveAgain){adminSaveAgain=false;setTimeout(()=>pushRoot(label),0)}}}"]],random:[["function makeSyncHelpers(ctx){return{","async pushRoot(){","function makeSyncHelpers(ctx){const cloneSyncValue=value=>value==null?value:JSON.parse(JSON.stringify(value));return{\n  async initSync(){const {saveLeagueBranchCAS,recoverLeagueDraft}=await import('./league-state-cas.mjs');ctx.saveLeagueBranchCAS=saveLeagueBranchCAS;ctx.recoverLeagueDraft=recoverLeagueDraft;const pending=recoverLeagueDraft(localStorage,'hbnf-pending-'+ctx.branch);if(pending?.branchState)ctx.state=ctx.normalize(pending.branchState);const cfg=getConfiguredSupabase(), statusEl=document.querySelector('#syncStatus'); if(!cfg){if(statusEl)statusEl.textContent='Local only'; return;} if(!window.supabase||!window.supabase.createClient){if(statusEl)statusEl.textContent='Supabase load failed';return;} ctx.supabaseClient=window.supabase.createClient(cfg.SUPABASE_URL,cfg.SUPABASE_ANON_KEY); if(statusEl)statusEl.textContent='Connecting…'; await this.pullRoot(); if(ctx.supabaseClient){ctx.realtimeChannel=ctx.supabaseClient.channel(ctx.branch+'-live').on('postgres_changes',{event:'*',schema:'public',table:'league_state'},payload=>{const incoming=(payload.new&&payload.new.state_json)||{};if(ctx.recoverLeagueDraft(localStorage,'hbnf-pending-'+ctx.branch)||(ctx.lastLocalBaselineHash&&JSON.stringify(ctx.state)!==ctx.lastLocalBaselineHash)){let retained=false;try{localStorage.setItem('hbnf-pending-'+ctx.branch,JSON.stringify({branch:ctx.branch,branchState:ctx.state,baselineBranch:ctx.baselineBranch??null}));retained=true}catch{}const el=document.querySelector('#syncStatus');if(el)el.textContent=retained?'Conflict — newer shared data found; your edits are kept on this device':'Conflict — newer shared data found; keep this page open';return}ctx.rootState=incoming||{};ctx.baselineBranch=cloneSyncValue(ctx.rootState[ctx.branch]||null);ctx.state=ctx.normalize(cloneSyncValue(ctx.rootState[ctx.branch]||null));ctx.renderAll();}).subscribe();} if(pending){await this.pushRoot()}else if(statusEl)statusEl.textContent=ctx.syncConnected?'Cloud sync connected':'Cloud unavailable — local changes stay on this device';},\n  async pullRoot(){if(!ctx.supabaseClient)return; try{const res=await ctx.supabaseClient.from('league_state').select('state_json,updated_at').eq('id',1).single(); if(res.error&&!String(res.error.message||'').includes('0 rows'))throw res.error; const incoming=(res.data&&res.data.state_json)||{};ctx.rootState=incoming;const pending=ctx.recoverLeagueDraft(localStorage,'hbnf-pending-'+ctx.branch);ctx.baselineBranch=cloneSyncValue(pending?pending.baselineBranch:(ctx.rootState[ctx.branch]||null));if(pending?.branchState)ctx.state=ctx.normalize(cloneSyncValue(pending.branchState));else ctx.state=ctx.normalize(cloneSyncValue(ctx.baselineBranch));ctx.lastLocalBaselineHash=JSON.stringify(ctx.normalize(pending?.baselineBranch??ctx.rootState[ctx.branch]??null));ctx.syncConnected=true;ctx.renderAll();}catch(err){ctx.syncConnected=false;const el=document.querySelector('#syncStatus'); if(el)el.textContent='Cloud unavailable — local changes stay on this device';}},\n  async pushRoot(){if(ctx.syncing){try{localStorage.setItem('hbnf-pending-'+ctx.branch,JSON.stringify({branch:ctx.branch,branchState:ctx.state,baselineBranch:ctx.baselineBranch??null}))}catch{}return}if(!ctx.supabaseClient){let retained=false;try{localStorage.setItem('hbnf-pending-'+ctx.branch,JSON.stringify({branch:ctx.branch,branchState:ctx.state,baselineBranch:ctx.baselineBranch??null}));retained=true}catch{}const el=document.querySelector('#syncStatus');if(el)el.textContent=retained?'Pending — saved on this device':'Not saved — keep this page open';return}ctx.syncing=true;const submitted=JSON.stringify(ctx.state);try{const result=await ctx.saveLeagueBranchCAS({client:ctx.supabaseClient,branch:ctx.branch,branchState:ctx.state,baselineBranch:ctx.baselineBranch,storage:localStorage,storageKey:'hbnf-pending-'+ctx.branch,onStatus:t=>{const el=document.querySelector('#syncStatus');if(el)el.textContent=t}});if(result.current){ctx.rootState=result.current.root;ctx.baselineBranch=cloneSyncValue(ctx.rootState[ctx.branch]);if(result.status==='saved'){if(JSON.stringify(ctx.state)===submitted){ctx.state=ctx.normalize(cloneSyncValue(ctx.baselineBranch));ctx.lastLocalBaselineHash=JSON.stringify(ctx.state)}else setTimeout(()=>ctx.pushRoot(),0)}}}catch(err){const el=document.querySelector('#syncStatus');if(el)el.textContent='Not saved — edits kept on this device'}finally{ctx.syncing=false}}"]],skills:[["function makeSyncHelpers(ctx){return{","async pushRoot(){","function makeSyncHelpers(ctx){const cloneSyncValue=value=>value==null?value:JSON.parse(JSON.stringify(value));return{\n  async initSync(){const {saveLeagueBranchCAS,recoverLeagueDraft}=await import('./league-state-cas.mjs');ctx.saveLeagueBranchCAS=saveLeagueBranchCAS;ctx.recoverLeagueDraft=recoverLeagueDraft;const pending=recoverLeagueDraft(localStorage,'hbnf-pending-'+ctx.branch);if(pending?.branchState)ctx.state=ctx.normalize(pending.branchState);const cfg=getConfiguredSupabase(), statusEl=document.querySelector('#syncStatus'); if(!cfg){if(statusEl)statusEl.textContent='Local only'; return;} if(!window.supabase||!window.supabase.createClient){if(statusEl)statusEl.textContent='Supabase load failed';return;} ctx.supabaseClient=window.supabase.createClient(cfg.SUPABASE_URL,cfg.SUPABASE_ANON_KEY); if(statusEl)statusEl.textContent='Connecting…'; await this.pullRoot(); if(ctx.supabaseClient){ctx.realtimeChannel=ctx.supabaseClient.channel(ctx.branch+'-live').on('postgres_changes',{event:'*',schema:'public',table:'league_state'},payload=>{const incoming=(payload.new&&payload.new.state_json)||{};if(ctx.recoverLeagueDraft(localStorage,'hbnf-pending-'+ctx.branch)||(ctx.lastLocalBaselineHash&&JSON.stringify(ctx.state)!==ctx.lastLocalBaselineHash)){let retained=false;try{localStorage.setItem('hbnf-pending-'+ctx.branch,JSON.stringify({branch:ctx.branch,branchState:ctx.state,baselineBranch:ctx.baselineBranch??null}));retained=true}catch{}const el=document.querySelector('#syncStatus');if(el)el.textContent=retained?'Conflict — newer shared data found; your edits are kept on this device':'Conflict — newer shared data found; keep this page open';return}ctx.rootState=incoming||{};ctx.baselineBranch=cloneSyncValue(ctx.rootState[ctx.branch]||null);ctx.state=ctx.normalize(cloneSyncValue(ctx.rootState[ctx.branch]||null));if(!ctx.activeInput)ctx.renderAll();}).subscribe();} if(pending){await this.pushRoot()}else if(statusEl)statusEl.textContent=ctx.syncConnected?'Cloud sync connected':'Cloud unavailable — local changes stay on this device';},\n  async pullRoot(){if(!ctx.supabaseClient)return;try{const res=await ctx.supabaseClient.from('league_state').select('state_json,updated_at').eq('id',1).single();if(res.error)throw res.error;ctx.rootState=(res.data&&res.data.state_json)||{};const pending=ctx.recoverLeagueDraft(localStorage,'hbnf-pending-'+ctx.branch);ctx.baselineBranch=cloneSyncValue(ctx.rootState[ctx.branch]||null);if(pending?.branchState){ctx.state=ctx.normalize(cloneSyncValue(pending.branchState));ctx.baselineBranch=cloneSyncValue(pending.baselineBranch)}else ctx.state=ctx.normalize(cloneSyncValue(ctx.baselineBranch));ctx.lastLocalBaselineHash=JSON.stringify(ctx.normalize(cloneSyncValue(ctx.baselineBranch)));ctx.syncConnected=true;if(!ctx.activeInput)ctx.renderAll()}catch(err){ctx.syncConnected=false;const el=document.querySelector('#syncStatus');if(el)el.textContent='Cloud unavailable — local changes stay on this device'}},\n  async pushRoot(){if(ctx.syncing){try{localStorage.setItem('hbnf-pending-'+ctx.branch,JSON.stringify({branch:ctx.branch,branchState:ctx.state,baselineBranch:ctx.baselineBranch??null}))}catch{}return}if(!ctx.supabaseClient){let retained=false;try{localStorage.setItem('hbnf-pending-'+ctx.branch,JSON.stringify({branch:ctx.branch,branchState:ctx.state,baselineBranch:ctx.baselineBranch??null}));retained=true}catch{}const el=document.querySelector('#syncStatus');if(el)el.textContent=retained?'Pending — saved on this device':'Not saved — keep this page open';return}ctx.syncing=true;const submitted=JSON.stringify(ctx.state);try{const result=await ctx.saveLeagueBranchCAS({client:ctx.supabaseClient,branch:ctx.branch,branchState:ctx.state,baselineBranch:ctx.baselineBranch,storage:localStorage,storageKey:'hbnf-pending-'+ctx.branch,onStatus:t=>{const el=document.querySelector('#syncStatus');if(el)el.textContent=t}});if(result.current){ctx.rootState=result.current.root;ctx.baselineBranch=cloneSyncValue(ctx.rootState[ctx.branch]);if(result.status==='saved'){if(JSON.stringify(ctx.state)===submitted){ctx.state=ctx.normalize(cloneSyncValue(ctx.baselineBranch));ctx.lastLocalBaselineHash=JSON.stringify(ctx.state)}else setTimeout(()=>ctx.pushRoot(),0)}}}catch(err){const el=document.querySelector('#syncStatus');if(el)el.textContent='Not saved — edits kept on this device'}finally{ctx.syncing=false}}"]]};
__hbnfPatches.admin = []; __hbnfPatches.random = []; __hbnfPatches.skills = [];
__hbnfPatches.skins.push(["const res=await ctx.supabaseClient.from('league_state').update({state_json:ctx.rootState,updated_at:new Date().toISOString()}).eq('id',1).eq('updated_at',cur.data.updated_at).select('id,state_json,updated_at');","const res=await ctx.supabaseClient.rpc('hbnf_save_league_state_v1',{p_expected_updated_at:cur.data.updated_at,p_state_json:ctx.rootState});"]);

var __ACE_LEDGER_HTML = "<!doctype html><html lang=\"en\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>Ace ledger</title><style>\n:root{color-scheme:dark}body{margin:0;background:#07110a;color:#e9f5ea;font:16px/1.4 system-ui,sans-serif}\nmain{max-width:640px;margin:0 auto;padding:16px}\na.b{color:#9ad7a3;text-decoration:none;font-size:14px}\nh1{font-size:18px;margin:8px 0 16px;font-weight:600}\n.g{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}\n.c{background:#0e1d12;border:1px solid #1f3a26;border-radius:12px;padding:12px}\n.c small{display:block;color:#8fb597;font-size:12px;text-transform:uppercase;letter-spacing:.06em}\n.c b{display:block;font-size:26px;margin:4px 0 8px}\n.bar{height:4px;background:#1b2f20;border-radius:2px;overflow:hidden}.bar i{display:block;height:100%;background:#58c36e}\n.c em{display:block;font-style:normal;font-size:12px;color:#8fb597;margin-top:4px;min-height:16px}\ntable{width:100%;border-collapse:collapse;margin-top:16px;font-variant-numeric:tabular-nums}\nth{color:#8fb597;font-weight:500;font-size:12px;text-align:right;padding:6px 4px;border-bottom:1px solid #1f3a26}\ntd{padding:8px 4px;text-align:right;border-bottom:1px solid #132418}\nth:nth-child(-n+2),td:nth-child(-n+2){text-align:left}\n.up{color:#58c36e}.dn{color:#f0b86e}\n</style></head><body><main><a class=\"b\" href=\"/\">&larr; Back</a><h1>Ace ledger</h1><div class=\"g\" id=\"g\"></div><table><thead><tr><th>Date</th><th></th><th>Ace pot</th><th>Reserve</th><th>Retainer</th></tr></thead><tbody id=\"t\"></tbody></table></main><script>\n(function(){function m(v){return '$'+Math.round(v).toLocaleString('en-US')}\nfunction el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e}\nfetch('/ace-pot.json',{cache:'no-store'}).then(function(r){return r.json()}).then(function(j){\nvar at=j.mainTarget||Math.ceil((j.glow+200)/100)*100,rt=j.reserveTarget;\nvar cs=[['Ace pot',j.glow,at],['Reserve',j.reserve,rt],['Retainer',j.retainer,null]],g=document.getElementById('g');\ncs.forEach(function(c){var d=el('div','c');d.appendChild(el('small','',c[0]));d.appendChild(el('b','',m(c[1])));\nif(c[2]){var b=el('div','bar'),i=el('i');i.style.width=Math.min(100,Math.round(c[1]/c[2]*100))+'%';b.appendChild(i);d.appendChild(b);d.appendChild(el('em','',m(c[2])))}else{d.appendChild(el('em','',''))}\ng.appendChild(d)});\nvar t=document.getElementById('t');\n(j.ledger||[]).slice().reverse().forEach(function(e){var tr=el('tr');\nvar dt=new Date(e.d+'T12:00:00');tr.appendChild(el('td','',dt.toLocaleDateString('en-US',{month:'short',day:'numeric'})));\nvar ev=e.ev==='ACE'?'Ace '+'−'+m(-e.amt):e.ev==='ROUND'?'+'+m(e.amt):'Open';\ntr.appendChild(el('td',e.ev==='ACE'?'dn':e.ev==='ROUND'?'up':'',ev));\ntr.appendChild(el('td','',m(e.ace)));tr.appendChild(el('td','',m(e.reserve)));tr.appendChild(el('td','',m(e.retainer)));t.appendChild(tr)})\n}).catch(function(){document.getElementById('g').textContent='Offline'})})();\n</script></body></html>";
__hbnfPatches.glow.push(["function renderPayout(){","function aceUp(x,s){return Math.ceil((Number(x||0)+s)/100)*100}\nfunction cloneAceState(st){return{main:Number(st.main||0),reserve:Number(st.reserve||0),mode:st.mode||'reserve',mainTarget:Number(st.mainTarget||0),reserveTarget:Number(st.reserveTarget||GLOW_ACE_FIRST_RESERVE_TARGET),v2:!!st.v2,retainer:Number(st.retainer||0),n2:!!st.n2}}\nfunction advanceAceRoute(st){if(st.n2){if(st.mode==='reserve'){st.mode='main';st.mainTarget=aceUp(st.main,200)}else{st.mode='reserve';st.reserveTarget=aceUp(st.reserve,100)}return}if(st.mode==='reserve'){st.mode='main';st.mainTarget=Number(st.main||0)+(st.v2?250:GLOW_ACE_MAIN_STEP)}else{st.mode='reserve';st.reserveTarget=Number(st.reserve||0)+(st.v2?100:GLOW_ACE_RESERVE_STEP)}}\nfunction aceOpenSnap(st){st.main=400;st.reserve=107;st.retainer=100;st.mode='reserve';st.mainTarget=0;st.reserveTarget=200;st.v2=true;st.n2=true}\nfunction aceStateBeforeWeek(targetKey){const st=aceStateBase();const N='2026-11-10';Object.keys(ctx.state.weeks).sort().forEach(key=>{if(String(key)>=String(targetKey)||String(key)<=GLOW_ACE_RULE_BASE_AFTER)return;const w=ctx.state.weeks[key];if(!weekHasScores(w))return;if(String(key)>N&&!st.n2)aceOpenSnap(st);applyAceWeekToState(st,w,key)});if(String(targetKey)>N&&!st.n2)aceOpenSnap(st);return st}\nfunction applyAceWeekToState(st,w,key){if(key&&String(key)>'2026-11-10'&&!st.n2)aceOpenSnap(st);const count=playerCountForWeek(w),teams=scoredTeamsForWeek(w),hasScores=teams.length>0,before=cloneAceState(st),routesAceMoney=(!key||String(key)>GLOW_ACE_RULE_BASE_AFTER),addedToAcePot=hasScores&&routesAceMoney?count*GLOW_ACE_SHARE:0,route=routeAceMoney(st,addedToAcePot),afterContribution=cloneAceState(st),aceWinners=hasScores?aceWinnersForWeek(w):[];let acePayout=0,acePayoutEach=0;if(aceWinners.length){acePayout=Number(st.main||0);acePayoutEach=acePayout/aceWinners.length;if(st.n2){if(Number(st.reserve||0)>=200){st.main=Number(st.reserve)-100;st.reserve=100;st.retainer=100}else{st.main=Number(st.reserve||0);st.reserve=Number(st.retainer||0);st.retainer=0}st.mode='reserve';st.mainTarget=0;st.reserveTarget=200}else{st.main=Number(st.reserve||0);st.reserve=0;st.v2=true;st.mode='main';st.mainTarget=Number(st.main||0)+250;st.reserveTarget=0}}{const _ad=GLOW_ACE_ADJUSTMENTS[key];if(hasScores&&_ad)routeAceMoney(st,Number(_ad.main||0)+Number(_ad.reserve||0))}return{count,availableBefore:before.main,reserveBefore:before.reserve,addedToAcePot,addedToMain:route.toMain,addedToReserve:route.toReserve,availableAfterContribution:afterContribution.main,reserveAfterContribution:afterContribution.reserve,aceWinners,aceWinner:aceWinners.join(', '),acePayout,acePayoutEach,availableEnd:st.main,reserveEnd:st.reserve,routeModeEnd:st.mode}}\nfunction renderPayout(){"],["(reserve rolls into main after the ace)","" ]);
__hbnfPatches.glow.push(["return{winterMap,summer,availableAcePot:aceState.main", "if(!aceState.n2)aceOpenSnap(aceState);return{winterMap,summer,availableAcePot:aceState.main"]);
__hbnfPatches.glow.push(["function routeAceMoney(st,amount){let left=Math.max(0,Number(amount)||0),toMain=0,toReserve=0,guard=0;while(left>0&&guard++<20){","function routeAceMoney(st,amount){let left=Math.max(0,Number(amount)||0),toMain=0,toReserve=0,guard=0;while(left>0&&guard++<20){if(st.n2&&Number(st.retainer||0)<100){const rr=Math.min(left,100-Number(st.retainer||0));st.retainer=Number(st.retainer||0)+rr;left-=rr;continue}"]);
__hbnfPatches.index = [["<a href=\"/hbnf-cart.html\">Cart Control</a>","<a href=\"/ace-ledger\">Ace ledger</a><a href=\"/hbnf-cart.html\">Cart Control</a>"]];
__hbnfSpans.index = [[" /* ace ledger: mirrors the site's ace replay used by /ace-pot.json */"," var tagList=[];"," /* ace pots */\n var st={main:400,reserve:107,mode:\"reserve\",mt:0,rt:200,ret:100},ledger=[{date:\"2026-11-17\",label:\"Open\",add:0,main:400,reserve:107,retainer:100}];\n function up(x,s){return Math.ceil((x+s)/100)*100}\n function route(a){var left=Math.max(0,Number(a)||0),guard=0;while(left>0&&guard++<200){if(st.ret<100){var rr=Math.min(left,100-st.ret);st.ret+=rr;left-=rr;continue}if(st.mode===\"reserve\"){var need=st.rt-st.reserve;if(need<=0){st.mode=\"main\";st.mt=up(st.main,200);continue}var add=Math.min(left,need);st.reserve+=add;left-=add}else{var need2=st.mt-st.main;if(need2<=0){st.mode=\"reserve\";st.rt=up(st.reserve,100);continue}var add2=Math.min(left,need2);st.main+=add2;left-=add2}}}\n Object.keys(weeks).sort().forEach(function(d){\n  if(dead[d]||d<=\"2026-11-10\")return;var w=weeks[d]||{};\n  var has=(w.players||[]).some(function(p){return p&&!p.removed&&(p.scores||[]).some(function(v){return clean(v)!==\"\"})});if(!has)return;\n  var cnt=0;(w.players||[]).forEach(function(p){if(p.removed)return;var n=[p.partner1,p.partner2].map(clean).filter(Boolean).length;cnt+=n||(clean(p.name)?1:0)});\n  var add=cnt*3;route(add);\n  ledger.push({date:d,label:\"Round\",add:add,main:st.main,reserve:st.reserve,retainer:st.ret});\n  var aces=(w.aceWinners&&w.aceWinners.join?w.aceWinners.join(\",\"):clean(w.aceWinner)).split(/[,\\n;|\\/]+/).map(clean).filter(Boolean);\n  if(aces.length){var payout=st.main;if(st.reserve>=200){st.main=st.reserve-100;st.reserve=100;st.ret=100}else{st.main=st.reserve;st.reserve=st.ret;st.ret=0}st.mode=\"reserve\";st.rt=200;st.mt=0;ledger.push({date:d,label:\"Ace\",add:-payout,main:st.main,reserve:st.reserve,retainer:st.ret})}\n });\n var tagList=[];if(tags&&tags.players)tagList=tags.players.slice().sort(function(a,b){return a.tag-b.tag});"],["function aceCard(m){","usd(a.reserve)+'</div></div></div></div>'}","function aceCard(m){\n var a=m.ace,rt=a.ledger[a.ledger.length-1].retainer;\n return'<div class=\"card\"><h3>Ace Pot</h3><div class=\"pot\"><div><div class=\"lbl\">Ace pot</div><div class=\"amt\">'+usd(a.main)+'</div></div></div><div class=\"pot\"><div><div class=\"lbl\" style=\"margin-top:10px\">Reserve</div><div class=\"amt r\">'+usd(a.reserve)+'</div></div></div><div class=\"pot\"><div><div class=\"lbl\" style=\"margin-top:10px\">Retainer</div><div class=\"amt r\">'+usd(rt)+'</div></div></div></div>'}"],["function aceHtml(m){"," return h+\"</tbody></table></div></div>\"}","function aceHtml(m){return aceCard(m)}"]];
function __hbnfApplySpans(key, html) {
  const list = __hbnfSpans[key]; if (!list) return html;
  for (const [start, endp, nw] of list) {
    if (html.split("\n" + start).length !== 2) return null;
    const i = html.indexOf("\n" + start) + 1;
    const j = html.indexOf(endp, i); if (j < 0) return null;
    const k = html.indexOf("\n", j); html = html.slice(0, i) + nw + (k < 0 ? "" : html.slice(k));
  }
  return html;
}
var __hbnfPrelude = "window.__hbnfAce=window.__hbnfAce||{j:null,load(){return fetch('/ace-pot.json',{cache:'no-store'}).then(r=>r.ok?r.json():Promise.reject(new Error('ace-pot '+r.status))).then(j=>{this.j=j;return j})}};window.__hbnfAce.load().catch(()=>{});\nfunction __hbnfAceFor(live){const j=window.__hbnfAce.j;return j&&Number.isFinite(j.glow)?(live&&live.event==='glow'?j.glow:j.skins):Number(live&&live.acePot||0)}\n";
function hbnfAceReplay(g,rule){
 const clean=v=>String(v==null?'':v).trim();
 const count=w=>(Array.isArray(w&&w.players)?w.players:[]).reduce((s,p)=>{if(p&&p.removed)return s;const ns=[clean(p&&p.partner1),clean(p&&p.partner2)].filter(Boolean);return s+(ns.length||(clean(p&&p.name)?1:0))},0);
 const has=w=>(Array.isArray(w&&w.players)?w.players:[]).some(p=>p&&!p.removed&&Array.isArray(p.scores)&&p.scores.some(v=>clean(v)!==''));
 const aces=w=>(Array.isArray(w&&w.aceWinners)?w.aceWinners.join(','):clean(w&&w.aceWinner)).split(/[,\n;|\/]+/).map(clean).filter(Boolean);
 const ADJ={"2026-11-03":369},BASE='2026-06-20',dead=new Set(Array.isArray(g&&g.deletedWeeks)?g.deletedWeeks:Object.keys((g&&g.deletedWeeks)||{}));
 const st={main:500,reserve:79,mode:'reserve',v2:false,mt:500,rt:200};
 const adv=()=>{if(st.mode==='reserve'){st.mode='main';st.mt=st.main+(st.v2?250:200)}else{st.mode='reserve';st.rt=st.reserve+100}};
 const route=a=>{let left=Math.max(0,Number(a)||0),guard=0;while(left>0&&guard++<200){if(st.mode==='reserve'){const need=st.rt-st.reserve;if(need<=0){adv();continue}const add=Math.min(left,need);st.reserve+=add;left-=add}else{const need=st.mt-st.main;if(need<=0){adv();continue}const add=Math.min(left,need);st.main+=add;left-=add}}};
 const weeks=(g&&g.weeks)||{};
 Object.keys(weeks).sort().forEach(k=>{if(dead.has(k)||k<=BASE)return;const w=weeks[k]||{};if(!has(w))return;route(count(w)*3);if(aces(w).length){st.main=st.reserve;st.reserve=0;st.v2=true;if(k>'2026-11-10'){st.mode='reserve';st.rt=100;st.mt=st.main+250}else{st.mode='main';st.mt=st.main+250;st.rt=0}}if(ADJ[k])route(ADJ[k])});
 return st;
}
function hbnfSkinsPot(s){
 const clean=v=>String(v==null?'':v).trim();
 const cards=sec=>Array.isArray(sec&&sec.cards)?sec.cards:[];
 const cnt=(sec,team)=>{let n=0;for(const c of cards(sec)){const lines=String(team?(c&&c.teamsText)||'':(c&&c.playersText)||'').split(/\r?\n/).map(clean).filter(Boolean);n+=team?lines.reduce((a,l)=>a+Math.max(1,l.split('/').map(clean).filter(Boolean).length),0):lines.length}return n};
 let pot=0;const ROLL={"2026-10-27":1};const wk=(s&&s.weeks)||{};
 for(const k of Object.keys(wk).sort()){const w=wk[k]||{},f=cnt(w.front,false);if(f)pot+=f;if(f&&clean(w.front&&w.front.aceWinner))pot=0;const b=cnt(w.back,true);if(b)pot+=b;if(b&&clean(w.back&&w.back.aceWinner))pot=0;if(ROLL[k])pot=0}
 return pot;
}

async function __hbnfAceJson(env){
  const hdr = {apikey:env.SUPABASE_SERVICE_ROLE_KEY, Authorization:"Bearer " + env.SUPABASE_SERVICE_ROLE_KEY};
  const [r, r2] = await Promise.all([
    fetch(env.SUPABASE_URL + "/rest/v1/rpc/hbnf_ace_pots_v1", {method:"POST", headers:Object.assign({"content-type":"application/json"}, hdr), body:"{}"}),
    fetch(env.SUPABASE_URL + "/rest/v1/league_state?id=eq.1&select=skins:state_json->skins", {headers:hdr})
  ]);
  if (!r.ok) throw new Error("ace pots " + r.status);
  if (!r2.ok) throw new Error("state read " + r2.status);
  const p = await r.json(); const rows = await r2.json(); const s = rows[0] || {};
  return {glow:p.ace, reserve:p.reserve, retainer:p.retainer, mode:(p.mode==="ace"?"main":p.mode), mainTarget:p.aceTarget, reserveTarget:p.reserveTarget, skins:hbnfSkinsPot(s.skins || {}), ledger:p.ledger, asOf:new Date().toISOString()};
}
var __hbnfBaseFetch = index_default.fetch;
index_default.fetch = function(request, env) {
  const p = new URL(request.url).pathname;
  if (request.method === "GET" && p === "/ace-pot.json") {
    return __hbnfAceJson(env).then((o) => new Response(JSON.stringify(o), {headers:{"content-type":"application/json","cache-control":"no-store"}})).catch((e) => new Response(JSON.stringify({error:String(e && e.message || e)}), {status:502, headers:{"content-type":"application/json","cache-control":"no-store"}}));
  }
  if (request.method === "GET" && (p === "/ace-ledger" || p === "/ace")) { return new Response(__ACE_LEDGER_HTML, {headers:{"content-type":"text/html; charset=utf-8","cache-control":"no-store"}}); }
  return Promise.resolve(__hbnfBaseFetch.call(this, request, env)).then(async (response) => {
    try {
      if (request.method !== "GET" || !response || !response.ok) return response;
      const ct = (response.headers.get("content-type") || "").toLowerCase();
      if (__hbnfCart[p]) {
        let js = await response.clone().text(); const c = __hbnfCart[p];
        for (const pair of c.one) if (js.split(pair[0]).length !== 2) return response;
        for (const pair of c.all) if (js.split(pair[0]).length < 2) return response;
        for (const pair of c.all) js = js.split(pair[0]).join(pair[1]);
        for (const pair of c.one) js = js.replace(pair[0], () => pair[1]);
        const h2 = new Headers(response.headers); h2.delete("content-length"); h2.delete("etag"); h2.set("cache-control", "no-cache");
        return new Response(__hbnfPrelude + js, {status:response.status, headers:h2});
      }
      if (!ct.includes("text/html")) return response;
      const key = (p === "/glow" || p === "/glow.html") ? "glow" : (p === "/" || p === "/index.html") ? "index" : (p === "/skins" || p === "/skins.html") ? "skins" : (p === "/admin" || p === "/admin.html") ? "admin" : (p === "/random" || p === "/random.html") ? "random" : (p === "/skills" || p === "/skills.html") ? "skills" : null;
      if (!key) return response;
      let html = await response.clone().text();
      for (const pair of __hbnfPatches[key]) if (html.split(pair[0]).length !== 2) return response;
      for (const pair of __hbnfPatches[key]) html = html.replace(pair[0], () => pair[1]); html = __hbnfApplySpans(key, html); if (html === null) return response;
      const headers = new Headers(response.headers);
      headers.delete("content-length"); headers.delete("etag"); headers.set("cache-control", "no-cache");
      return new Response(html, { status: response.status, headers });
    } catch (e) { return response; }
  });
};

var __PAGE_B64 = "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";
var __pagePromise = null;
var __PAGE_RAW = "<!DOCTYPE html>\n<html lang=\"en\">\n<head>\n<meta charset=\"UTF-8\">\n<meta name=\"viewport\" content=\"width=device-width, initial-scale=1, viewport-fit=cover\">\n<title>HB Night Flyers | Glow Doubles</title>\n<meta name=\"description\" content=\"HB Night Flyers Tuesday Glow Doubles: live scores, season Trophy Race, Ace Pot and bag tags.\">\n<meta name=\"theme-color\" content=\"#292119\">\n<meta name=\"apple-mobile-web-app-capable\" content=\"yes\">\n<meta name=\"apple-mobile-web-app-status-bar-style\" content=\"black-translucent\">\n<meta name=\"apple-mobile-web-app-title\" content=\"HB Night Flyers\">\n<link rel=\"apple-touch-icon\" sizes=\"180x180\" href=\"/hbnf-main-icon-180.png?v=20261019-unified-1\">\n<link rel=\"icon\" type=\"image/png\" sizes=\"32x32\" href=\"/hbnf-favicon-32.png?v=20261019-unified-1\">\n<link rel=\"manifest\" href=\"/hbnf-main-manifest.webmanifest?v=20261019-unified-1\">\n<style>\n@font-face{font-family:\"Cabin\";src:url(\"/fonts/cabin-latin-400.woff2\") format(\"woff2\");font-weight:400;font-style:normal;font-display:swap}\n@font-face{font-family:\"Cabin\";src:url(\"/fonts/cabin-latin-700.woff2\") format(\"woff2\");font-weight:700;font-style:normal;font-display:swap}\n:root{--ink:#292119;--ink2:#32271d;--card:#3a2f23;--card2:#443829;--line:rgba(140,149,106,.34);--bone:#f4e9d6;--soft:#d9cebb;--dim:#b8ab95;--phos:#b4c58f;--sage:#8c956a;--gold:#e9d39b;--bad:#e8a69a}\n*{-webkit-box-sizing:border-box;box-sizing:border-box}\nhtml{-webkit-text-size-adjust:100%}\nbody{margin:0;background:#292119;background-image:-webkit-linear-gradient(top,#2f251b 0,#241c15 100%);background-image:linear-gradient(180deg,#2f251b 0,#241c15 100%);background-attachment:fixed;color:var(--bone);font-family:\"Cabin\",\"Trebuchet MS\",-apple-system,\"Helvetica Neue\",Arial,sans-serif;font-size:17px;line-height:1.4;min-height:100vh;padding-bottom:96px}\na{color:var(--phos)}\nbutton{font-family:inherit}\n.wrap{max-width:960px;margin:0 auto;padding:0 16px}\n.top{position:-webkit-sticky;position:sticky;top:0;z-index:30;background:#292119;border-bottom:1px solid var(--line)}\n.top .wrap{display:-webkit-box;display:-webkit-flex;display:flex;-webkit-align-items:center;align-items:center;padding-top:10px;padding-bottom:10px}\n.brand{display:-webkit-box;display:-webkit-flex;display:flex;-webkit-align-items:center;align-items:center;-webkit-flex:1;flex:1;min-width:0;text-decoration:none;color:var(--bone)}\n.brand img{width:44px;height:44px;border-radius:50%;margin-right:12px;-webkit-flex:none;flex:none}\n.brand b{display:block;font-size:19px;line-height:1.1;letter-spacing:.01em;white-space:nowrap}\n.brand span{display:block;white-space:nowrap;font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:var(--phos);margin-top:2px}\n.nav a{display:inline-block;margin-left:8px;padding:10px 14px;min-height:44px;line-height:24px;border:1px solid var(--line);border-radius:999px;color:var(--soft);text-decoration:none;font-size:15px;font-weight:700}\n.nav a:active{background:var(--card)}\n.status{margin:18px 0 14px;padding:14px 16px;border:1px solid var(--line);border-radius:16px;background:var(--card);display:-webkit-box;display:-webkit-flex;display:flex;-webkit-align-items:center;align-items:center}\n.status .dot{width:12px;height:12px;border-radius:50%;background:var(--sage);margin-right:12px;-webkit-flex:none;flex:none}\n.status.live .dot{background:#8fe05a;-webkit-animation:pulse 1.6s infinite;animation:pulse 1.6s infinite}\n@-webkit-keyframes pulse{0%{opacity:1}50%{opacity:.35}100%{opacity:1}}\n@keyframes pulse{0%{opacity:1}50%{opacity:.35}100%{opacity:1}}\n.status h2{margin:0;font-size:18px;line-height:1.2}\n.status p{margin:2px 0 0;color:var(--soft);font-size:15px}\n.tabs{display:-webkit-box;display:-webkit-flex;display:flex;margin:0 0 16px;padding:4px;border:1px solid var(--line);border-radius:14px;background:#241c15}\n.tabs button{-webkit-box-flex:1;-webkit-flex:1;flex:1;min-height:46px;border:0;border-radius:10px;background:transparent;color:var(--soft);font-size:16px;font-weight:700;cursor:pointer;padding:0 6px}\n.tabs button[aria-selected=\"true\"]{background:var(--sage);color:#1c160f}\n.tabs button:focus{outline:2px solid var(--phos);outline-offset:1px}\n.cols{display:block}\n.card{border:1px solid var(--line);border-radius:18px;background:var(--card);padding:18px;margin-bottom:16px}\n.card h3{margin:0 0 4px;font-size:13px;letter-spacing:.14em;text-transform:uppercase;color:var(--phos)}\n.sub{margin:0 0 12px;color:var(--soft);font-size:15px}\n.hero{background:-webkit-linear-gradient(top,#4a4a31,#3a3a28);background:linear-gradient(180deg,#4a4a31,#3a3a28);border-color:rgba(180,197,143,.55)}.hero .pill{font-size:16px;padding:4px 13px}\n.hero .big{font-size:40px;line-height:1.1;font-weight:700;margin:2px 0 6px}\n.hero .meta{color:var(--soft);font-size:19px}\n.pill{display:inline-block;padding:3px 10px;border-radius:999px;border:1px solid var(--line);font-size:13px;color:var(--soft);margin-right:6px;margin-top:6px}\n.sel{display:-webkit-box;display:-webkit-flex;display:flex;-webkit-align-items:center;align-items:center;margin-bottom:12px}\n.sel label{margin-right:10px;color:var(--soft);font-size:15px}\n.sel select{-webkit-appearance:none;appearance:none;min-height:46px;padding:0 38px 0 14px;border-radius:12px;border:1px solid var(--line);background:#241c15 url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='14' height='9'><path d='M1 1l6 6 6-6' fill='none' stroke='%23b4c58f' stroke-width='2'/></svg>\") no-repeat right 14px center;color:var(--bone);font:inherit;font-size:16px}\n.row{display:-webkit-box;display:-webkit-flex;display:flex;-webkit-align-items:center;align-items:center;width:100%;min-height:58px;padding:8px 6px;border:0;border-top:1px solid var(--line);background:transparent;color:var(--bone);text-align:left;cursor:pointer;font-size:17px}\n.row:first-child{border-top:0}\n.rk{width:40px;-webkit-flex:none;flex:none;font-size:20px;font-weight:700;color:var(--phos);text-align:center}\n.nm{-webkit-box-flex:1;-webkit-flex:1;flex:1;min-width:0;padding:0 8px}\n.nm b{display:block;font-size:18px;line-height:1.2;word-wrap:break-word}\n.nm small{display:block;color:var(--dim);font-size:13px;margin-top:2px}\n.sc{width:64px;-webkit-flex:none;flex:none;text-align:right;font-size:22px;font-weight:700;font-variant-numeric:tabular-nums}\n.sc.neg{color:var(--phos)}.sc.pos{color:var(--bad)}\n.sc2{width:62px;-webkit-flex:none;flex:none;text-align:right;color:var(--soft);font-variant-numeric:tabular-nums;font-size:16px}\n.chev{width:22px;-webkit-flex:none;flex:none;text-align:right;color:var(--dim);font-size:14px}\n.head{display:-webkit-box;display:-webkit-flex;display:flex;padding:0 6px 6px;color:var(--dim);font-size:12px;letter-spacing:.1em;text-transform:uppercase}\n.head .nm{padding-left:48px;font-size:12px}.head .sc,.head .sc2{font-size:12px;font-weight:400;color:var(--dim)}.head .sc{width:64px}\n.hl{padding:8px 6px 14px 6px;border-top:1px dashed var(--line)}\n.nine{margin-top:8px}\n.nine h4{margin:6px 0 4px;font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:var(--dim)}\n.holes{display:-webkit-box;display:-webkit-flex;display:flex;-webkit-flex-wrap:wrap;flex-wrap:wrap;margin:0 -3px}\n.h{width:11.11%;padding:0 3px;text-align:center;font-variant-numeric:tabular-nums}\n.h i{display:block;font-style:normal;font-size:11px;color:var(--dim);line-height:1.5}\n.h em{display:block;font-style:normal;font-size:12px;color:var(--dim);margin-top:2px}\n.h span{display:block;line-height:30px;height:32px;border-radius:50%;font-size:16px;font-weight:700}\n.h .bd{background:rgba(180,197,143,.28);color:var(--bone)}\n.h .eg{background:var(--phos);color:#1c160f}\n.h .bg{border-radius:6px;background:rgba(232,166,154,.25)}\n.h .db{border-radius:6px;background:rgba(232,166,154,.5)}\n.pot{display:-webkit-box;display:-webkit-flex;display:flex}\n.pot>div{-webkit-box-flex:1;-webkit-flex:1;flex:1}\n.pot .lbl{font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:var(--dim)}\n.pot .amt{font-size:44px;line-height:1.05;font-weight:700;color:var(--phos);font-variant-numeric:tabular-nums}\n.pot .amt.r{font-size:30px;color:var(--gold);margin-top:12px}\n.bar{height:10px;border-radius:6px;background:#241c15;overflow:hidden;margin:12px 0 6px}\n.bar i{display:block;height:100%;background:var(--sage)}\ntable{width:100%;border-collapse:collapse;font-size:15px;font-variant-numeric:tabular-nums}\nth{font-size:12px;letter-spacing:.1em;text-transform:uppercase;color:var(--dim);text-align:right;font-weight:400;padding:6px 4px}\ntd{padding:9px 4px;border-top:1px solid var(--line);text-align:right}\nth:first-child,td:first-child{text-align:left}\n.tw{overflow-x:auto;-webkit-overflow-scrolling:touch}\n.tags{display:-webkit-box;display:-webkit-flex;display:flex;-webkit-flex-wrap:wrap;flex-wrap:wrap;margin:0 -6px}\n.tg{width:50%;padding:0 6px 12px}\n.tg div{border:1px solid var(--line);border-radius:14px;background:var(--card2);padding:12px 14px;min-height:76px}\n.tg b{display:block;font-size:30px;line-height:1;color:var(--phos)}\n.tg span{display:block;margin-top:6px;font-size:18px;font-weight:700;word-wrap:break-word}\n.btn{display:inline-block;min-height:46px;padding:0 20px;border-radius:12px;border:1px solid var(--phos);background:transparent;color:var(--phos);font-size:16px;font-weight:700;cursor:pointer}\n.more{width:100%;margin-top:6px}\n.note{color:var(--dim);font-size:14px;margin:10px 0 0}\n.foot{margin:24px 0 8px;color:var(--dim);font-size:13px;text-align:center}\n.skel{height:58px;border-radius:12px;background:#33291f;margin-bottom:8px;-webkit-animation:pulse 1.4s infinite;animation:pulse 1.4s infinite}\n.err{border-color:rgba(232,166,154,.6)}\n.hide{display:none!important}\n.sr{position:absolute;left:-9999px}\n#hbnfCartOverlay{top:0;right:0;bottom:0;left:0}\n#hbnfCartLaunch{background:#33291f!important;border:1px solid var(--phos)!important;color:var(--bone)!important;box-shadow:0 6px 22px rgba(0,0,0,.5)!important}\n@media (min-width:860px){\n .wrap{padding:0 24px}\n .cols{display:-webkit-box;display:-webkit-flex;display:flex;-webkit-align-items:flex-start;align-items:flex-start}\n .cols>.main{-webkit-box-flex:1;-webkit-flex:1;flex:1;min-width:0;margin-right:20px}\n .cols>.side{width:320px;-webkit-flex:none;flex:none}\n .tabs.compact{display:none}\n body{font-size:18px}\n}\n@media (max-width:420px){.nav a{margin-left:6px;padding:10px 11px;font-size:14px}.brand img{width:38px;height:38px;margin-right:9px}.brand b{font-size:17px}.brand span{font-size:11px;letter-spacing:.1em}.h em{font-size:11px}.sc{width:56px;font-size:20px}.sc2{display:none}.h span{font-size:15px}.tg b{font-size:26px}.pot .amt{font-size:38px}}\n@media (prefers-reduced-motion:reduce){.status.live .dot,.skel{-webkit-animation:none;animation:none}}\n</style>\n</head>\n<body>\n<header class=\"top\"><div class=\"wrap\">\n <a class=\"brand\" href=\"/\" aria-label=\"HB Night Flyers home\"><img src=\"/hbnf-bone-ink-logo.png?v=20261018-bone-ink-1\" alt=\"\"><div><b>HB Night Flyers</b><span>Glow Doubles</span></div></a>\n <nav class=\"nav\" aria-label=\"More events\"><a href=\"/skins.html\">Skins</a><a href=\"https://localrootsdg.com/\" target=\"_blank\" rel=\"noopener\">Local Roots</a></nav>\n</div></header>\n<main class=\"wrap\">\n <section class=\"status\" id=\"status\" aria-live=\"polite\"><span class=\"dot\"></span><div><h2 id=\"stT\">Loading league data</h2><p id=\"stS\">One moment.</p></div></section>\n <div class=\"tabs\" role=\"tablist\" id=\"tabs\">\n  <button type=\"button\" role=\"tab\" id=\"t-round\" data-tab=\"round\" aria-selected=\"true\">Round</button>\n  <button type=\"button\" role=\"tab\" id=\"t-season\" data-tab=\"season\" aria-selected=\"false\">Season</button>\n  <button type=\"button\" role=\"tab\" id=\"t-ace\" data-tab=\"ace\" aria-selected=\"false\">Ace Pot</button>\n  <button type=\"button\" role=\"tab\" id=\"t-tags\" data-tab=\"tags\" aria-selected=\"false\">Tags</button>\n </div>\n <div class=\"cols\" id=\"cols\">\n  <div class=\"main\" id=\"main\"><div class=\"skel\"></div><div class=\"skel\"></div><div class=\"skel\"></div></div>\n  <aside class=\"side\" id=\"side\"></aside>\n </div>\n <p class=\"foot\" id=\"foot\"></p>\n</main>\n<script>\n(function(){\n\"use strict\";\nvar SUPA=\"https://phcpbvuqibyarpfrftgx.supabase.co\";\nvar KEY=\"sb_publishable_jc_iBS62kG9OeUNVJalpZQ_-BR9ikSC\";\nvar URL_=SUPA+\"/rest/v1/league_state?id=eq.1&select=glow:state_json->glow,tags:state_json->bagTags,updated_at\";\nvar MON=[\"Jan\",\"Feb\",\"Mar\",\"Apr\",\"May\",\"Jun\",\"Jul\",\"Aug\",\"Sep\",\"Oct\",\"Nov\",\"Dec\"];\nvar MONL=[\"January\",\"February\",\"March\",\"April\",\"May\",\"June\",\"July\",\"August\",\"September\",\"October\",\"November\",\"December\"];\nvar DOW=[\"Sun\",\"Mon\",\"Tue\",\"Wed\",\"Thu\",\"Fri\",\"Sat\"];\nvar BASE_AFTER=\"2026-06-20\";\nvar S={data:null,tab:\"round\",week:null,open:{},seasonAll:false,fetched:0,error:null,aceSrv:null};\nfunction $(id){return document.getElementById(id)}\nfunction esc(s){return String(s==null?\"\":s).replace(/[&<>\"']/g,function(c){return{\"&\":\"&amp;\",\"<\":\"&lt;\",\">\":\"&gt;\",'\"':\"&quot;\",\"'\":\"&#39;\"}[c]})}\nfunction pd(k){var m=/^(\\d{4})-(\\d\\d)-(\\d\\d)/.exec(k);return m?new Date(Date.UTC(+m[1],+m[2]-1,+m[3])):null}\nfunction fmtD(k,long){var d=pd(k);if(!d)return k;return (long?DOW[d.getUTCDay()]+\", \"+MONL[d.getUTCMonth()]:DOW[d.getUTCDay()]+\", \"+MON[d.getUTCMonth()])+\" \"+d.getUTCDate()}\nfunction fmtShort(k){var d=pd(k);return d?MON[d.getUTCMonth()]+\" \"+d.getUTCDate():k}\nfunction usd(n){n=Math.round(Number(n)||0);return\"$\"+String(n).replace(/\\B(?=(\\d{3})+(?!\\d))/g,\",\")}\nfunction rel(n){return n===0?\"E\":(n>0?\"+\"+n:\"−\"+Math.abs(n))}\nfunction todayLA(){try{var s=new Date().toLocaleString(\"en-US\",{timeZone:\"America/Los_Angeles\",year:\"numeric\",month:\"2-digit\",day:\"2-digit\",hour:\"2-digit\",minute:\"2-digit\",hour12:false});var m=/(\\d\\d)\\/(\\d\\d)\\/(\\d{4}),?\\s+(\\d\\d):(\\d\\d)/.exec(s);if(m)return{date:m[3]+\"-\"+m[1]+\"-\"+m[2],min:(+m[4]%24)*60+ +m[5]}}catch(e){}var n=new Date();return{date:n.getFullYear()+\"-\"+(\"0\"+(n.getMonth()+1)).slice(-2)+\"-\"+(\"0\"+n.getDate()).slice(-2),min:n.getHours()*60+n.getMinutes()}}\nfunction addDays(k,n){var d=pd(k);d.setUTCDate(d.getUTCDate()+n);return d.getUTCFullYear()+\"-\"+(\"0\"+(d.getUTCMonth()+1)).slice(-2)+\"-\"+(\"0\"+d.getUTCDate()).slice(-2)}\n/* ---------- data model ---------- */\nfunction clean(v){return String(v==null?\"\":v).replace(/\\s+/g,\" \").trim()}\nfunction buildModel(g,tags){\n var alias={},k;for(k in (g.playerAliases||{}))alias[k.toLowerCase()]=g.playerAliases[k];\n function canon(n){n=clean(n);return n?(alias[n.toLowerCase()]||n):\"\"}\n function parts(p){var a=[p.partner1,p.partner2].map(clean).filter(Boolean);if(!a.length&&p.name)a=String(p.name).split(/\\s*[\\/&]\\s*/).map(clean).filter(Boolean);return a.map(canon)}\n var dead=g.deletedWeeks||{};if(dead.length!=null&&typeof dead!==\"string\"&&dead.forEach){var dd={};dead.forEach(function(x){dd[x]=1});dead=dd}\n var dates={},weeks=g.weeks||{},hist=g.trophyHistory||{};\n Object.keys(hist).forEach(function(d){dates[d]=1});Object.keys(weeks).forEach(function(d){dates[d]=1});\n var rounds=[];\n Object.keys(dates).sort().forEach(function(d){\n  if(dead[d])return;\n  var w=weeks[d]||null,teams=[],pars=(w&&w.scorecardText&&w.scorecardText.holePars)||{},parArr=[];\n  for(var i=1;i<=18;i++){var hp=parseInt(pars[i],10);parArr.push(isNaN(hp)?3:hp)}\n  var wt=[];\n  if(w)(w.players||[]).forEach(function(p){\n   if(p.removed)return;var sc=p.scores||[],tot=0,par=0,n=0,hs=[];\n   for(var j=0;j<18;j++){var s=parseInt(sc[j],10);if(isNaN(s)){hs.push(null);continue}hs.push(s);tot+=s;par+=parArr[j];n++}\n   var ur=null;try{((((w.udiscSync||{}).latest||{}).rows)||[]).forEach(function(q){if(ur===null&&q.glowTeamId&&q.glowTeamId===p.id&&typeof q.relativeScore==='number')ur=q.relativeScore})}catch(e){}wt.push({pid:p.id,names:parts(p),raw:tot,rel:ur===null?tot-par:ur,thru:n,holes:hs})});\n  var h=hist[d],useHist=h&&h.length&&(d<=BASE_AFTER||!wt.length);\n  if(useHist)teams=h.map(function(t){return{names:(t.partners||[]).map(canon),raw:t.raw,rel:t.rel,thru:18,holes:null}});else teams=wt;\n  if(!teams.length)return;\n  var cnt=0;teams.forEach(function(t){cnt+=t.names.length||1});\n  teams.sort(function(a,b){return a.rel-b.rel||a.raw-b.raw});\n  var r=0,prev=null;teams.forEach(function(t,ix){if(prev===null||t.rel!==prev.rel){r=ix+1}t.rank=r;t.tie=false;prev=t});\n  teams.forEach(function(t){var c=0;teams.forEach(function(u){if(u.rank===t.rank)c++});t.tie=c>1});\n  var thruMin=18;teams.forEach(function(t){if(t.thru<thruMin)thruMin=t.thru});\n  rounds.push({date:d,teams:teams,players:cnt,fee:Number(w&&w.entryFee)||10,par:parArr,locked:!!(w&&w.scoresLocked),finalized:!!(w&&w.cards&&w.cards.length&&w.cards.every(function(c){return c.finalized})),thru:thruMin,hasHoles:!useHist,ace:clean(w&&(w.aceWinners&&w.aceWinners.join?w.aceWinners.join(\", \"):w.aceWinner)),weekObj:w,evStart:w&&w.eventWindow&&w.eventWindow.start,evEnd:w&&w.eventWindow&&w.eventWindow.end,live:false});\n });\n /* season trophy race */\n var tot={};rounds.forEach(function(r){r.teams.forEach(function(t){t.names.forEach(function(n){var o=tot[n]||(tot[n]={name:n,rel:0,raw:0,rds:0,best:null,wins:0});o.rel+=t.rel;o.raw+=t.raw;o.rds++;if(o.best===null||t.rel<o.best)o.best=t.rel;if(t.rank===1)o.wins++})})});\n var season=Object.keys(tot).map(function(n){return tot[n]}).sort(function(a,b){return a.rel-b.rel||b.rds-a.rds||a.name.localeCompare(b.name)});\n var rk=0,pv=null;season.forEach(function(p,ix){if(pv===null||p.rel!==pv)rk=ix+1;p.rank=rk;pv=p.rel;p.avg=p.rds?p.rel/p.rds:0});\n /* ace ledger: mirrors the site's ace replay used by /ace-pot.json */\n var ADJ={\"2026-11-03\":369},st={main:500,reserve:79,mode:\"reserve\",v2:false,mt:500,rt:200},ledger=[];\n function adv(){if(st.mode===\"reserve\"){st.mode=\"main\";st.mt=st.main+(st.v2?250:200)}else{st.mode=\"reserve\";st.rt=st.reserve+100}}\n function route(a){var left=Math.max(0,Number(a)||0),guard=0;while(left>0&&guard++<200){if(st.mode===\"reserve\"){var need=st.rt-st.reserve;if(need<=0){adv();continue}var add=Math.min(left,need);st.reserve+=add;left-=add}else{var need2=st.mt-st.main;if(need2<=0){adv();continue}var add2=Math.min(left,need2);st.main+=add2;left-=add2}}}\n ledger.push({date:BASE_AFTER,label:\"Starting balance\",add:0,main:500,reserve:79,note:\"After the June 20 round\"});\n Object.keys(weeks).sort().forEach(function(d){\n  if(dead[d]||d<=BASE_AFTER)return;var w=weeks[d]||{};\n  var has=(w.players||[]).some(function(p){return p&&!p.removed&&(p.scores||[]).some(function(v){return clean(v)!==\"\"})});if(!has)return;\n  var cnt=0;(w.players||[]).forEach(function(p){if(p.removed)return;var n=[p.partner1,p.partner2].map(clean).filter(Boolean).length;cnt+=n||(clean(p.name)?1:0)});\n  var add=cnt*3;route(add);\n  var aces=(w.aceWinners&&w.aceWinners.join?w.aceWinners.join(\",\"):clean(w.aceWinner)).split(/[,\\n;|\\/]+/).map(clean).filter(Boolean),payout=null;\n  if(aces.length){payout=st.main;st.main=st.reserve;st.reserve=0;st.v2=true;if(d>\"2026-11-10\"){st.mode=\"reserve\";st.rt=100;st.mt=st.main+250}else{st.mode=\"main\";st.mt=st.main+250;st.rt=0}}\n  var note=cnt+\" players × $3\"+(payout!==null?\" · ACE by \"+aces.join(\" & \")+\": \"+usd(payout)+\" paid, reserve became main\":\"\");\n  ledger.push({date:d,label:\"Round\",add:add,main:st.main,reserve:st.reserve,note:note});\n  if(ADJ[d]){var b4m=st.main,b4r=st.reserve;route(ADJ[d]);ledger.push({date:d,label:\"Skins pot rolled in\",add:ADJ[d],main:st.main,reserve:st.reserve,note:\"Skins ace pot rolled into Glow: +\"+usd(st.main-b4m)+\" main, +\"+usd(st.reserve-b4r)+\" reserve\"})}\n });\n var tagList=[];if(tags&&tags.players)tagList=tags.players.slice().sort(function(a,b){return a.tag-b.tag});\n return{rounds:rounds,season:season,ace:{main:st.main,reserve:st.reserve,mode:st.mode,mt:st.mt,rt:st.rt,ledger:ledger},tags:tagList,tagSeason:tags&&tags.seasonStartDate}\n}\n/* ---------- status ---------- */\nfunction nextRound(){var t=todayLA(),d=t.date,dow=pd(d).getUTCDay(),add=(2-dow+7)%7;if(add===0&&t.min>=20*60+30)add=7;return addDays(d,add)}\nfunction liveRound(m){var t=todayLA();for(var i=m.rounds.length-1;i>=0;i--){var r=m.rounds[i];if(r.date===t.date&&(!r.locked||r.thru<18)&&!r.ace)return r}return null}\nfunction renderStatus(m){\n var s=$(\"status\"),lr=liveRound(m);s.className=\"status\"+(lr?\" live\":\"\");\n if(lr){$(\"stT\").textContent=\"Round in progress\";$(\"stS\").textContent=lr.players+\" players on the course · scores update automatically\"}\n else{var n=nextRound(),last=m.rounds.length?m.rounds[m.rounds.length-1]:null;$(\"stT\").textContent=\"Next round: \"+fmtD(n,true);$(\"stS\").textContent=\"Tuesday evenings, about 5:30 PM\"+(last?\" · last played \"+fmtShort(last.date):\"\")}\n}\n/* ---------- tab content ---------- */\nfunction holesHtml(r,t){\n if(!t.holes)return\"\";var out=\"\";\n [[0,9,\"Front 9\"],[9,18,\"Back 9\"]].forEach(function(b){\n  out+='<div class=\"nine\"><h4>'+b[2]+' <span style=\"text-transform:none;letter-spacing:0\">(par under each hole)</span></h4><div class=\"holes\">';\n  for(var i=b[0];i<b[1];i++){var v=t.holes[i],par=r.par[i],cls=\"\",lab=v===null?\"–\":v;if(v!==null){var d=v-par;cls=d<=-2?\"eg\":d===-1?\"bd\":d===1?\"bg\":d>=2?\"db\":\"\"}\n   out+='<div class=\"h\"><i>'+(i+1)+'</i><span class=\"'+cls+'\">'+lab+'</span><em>'+par+'</em></div>'}\n  out+=\"</div></div>\"});\n return out}\nfunction teamName(t){return t.names.join(\" &amp; \")}\nfunction roundHtml(m){\n var rs=m.rounds;if(!rs.length)return'<div class=\"card\"><h3>Round</h3><p class=\"sub\">No rounds have been recorded yet.</p></div>';\n var r=null,i;for(i=0;i<rs.length;i++)if(rs[i].date===S.week)r=rs[i];if(!r)r=rs[rs.length-1];S.week=r.date;\n var lr=liveRound(m),isLive=lr&&lr.date===r.date;\n var win=r.teams[0],winners=(function(w){var tb=r.weekObj&&r.weekObj.tiebreakerWinner,x=tb?w.filter(function(t){return t.pid===tb}):[];return x.length?x:w})(r.teams.filter(function(t){return t.rank===1})),pool=r.players*7;\n var sel='<div class=\"sel\"><label for=\"wk\">Round</label><select id=\"wk\">';for(i=rs.length-1;i>=0;i--)sel+='<option value=\"'+rs[i].date+'\"'+(rs[i].date===r.date?\" selected\":\"\")+\">\"+fmtD(rs[i].date)+\", \"+rs[i].date.slice(0,4)+\"</option>\";sel+=\"</select></div>\";\n var h='<div class=\"card hero\"><h3>'+(isLive?\"Leading now\":\"Winning team\")+'</h3><div class=\"big\">'+winners.map(teamName).join(\" / \")+'</div><div class=\"meta\">'+rel(win.rel)+\" vs par · \"+win.raw+\" strokes\"+(isLive&&r.thru<18?\" thru \"+r.thru:\"\")+'</div>'\n  +'<span class=\"pill\">'+r.players+' players</span><span class=\"pill\">Winner pool '+usd(pool)+'</span>'+(r.ace?'<span class=\"pill\">Ace: '+esc(r.ace)+'</span>':'')+'</div>';\n h+='<div class=\"card\"><h3>'+fmtD(r.date,true)+'</h3><p class=\"sub\">'+(r.hasHoles?\"Tap a team for its hole-by-hole card.\":\"Final results.\")+'</p>'+sel;\n h+='<div class=\"head\"><span class=\"rk\"></span><span class=\"nm\">Team</span><span class=\"sc\">Par</span><span class=\"sc2\">Strokes</span><span class=\"chev\"></span></div>';\n r.teams.forEach(function(t,ix){var key=r.date+\"#\"+ix,open=!!S.open[key],can=r.hasHoles;\n  h+='<button type=\"button\" class=\"row\" data-open=\"'+key+'\" aria-expanded=\"'+open+'\"'+(can?\"\":\" disabled\")+'><span class=\"rk\">'+(t.tie?\"T\":\"\")+t.rank+'</span><span class=\"nm\"><b>'+teamName(t)+\"</b>\"+(isLive&&t.thru<18?\"<small>thru \"+t.thru+\"</small>\":\"\")+'</span><span class=\"sc '+(t.rel<0?\"neg\":t.rel>0?\"pos\":\"\")+'\">'+rel(t.rel)+'</span><span class=\"sc2\">'+t.raw+'</span><span class=\"chev\">'+(can?(open?\"▲\":\"▼\"):\"\")+\"</span></button>\";\n  if(open&&can)h+='<div class=\"hl\">'+holesHtml(r,t)+\"</div>\"});\n h+=\"</div>\";return h}\nfunction seasonHtml(m){\n var s=m.season;if(!s.length)return'<div class=\"card\"><h3>Season</h3><p class=\"sub\">No season standings yet.</p></div>';\n var yr=m.rounds.length?m.rounds[m.rounds.length-1].date.slice(0,4):\"2026\",n=S.seasonAll?s.length:Math.min(10,s.length);\n var h='<div class=\"card\"><h3>'+yr+' Trophy Race</h3><p class=\"sub\">Total strokes vs par across all '+m.rounds.length+' rounds. Partners share their team score.</p>';\n h+='<div class=\"head\"><span class=\"rk\"></span><span class=\"nm\">Player</span><span class=\"sc\">Par</span><span class=\"sc2\">Rounds</span><span class=\"chev\"></span></div>';\n for(var i=0;i<n;i++){var p=s[i],tie=(i>0&&s[i-1].rank===p.rank)||(i<s.length-1&&s[i+1].rank===p.rank);\n  h+='<div class=\"row\" style=\"cursor:default\"><span class=\"rk\">'+(tie?\"T\":\"\")+p.rank+'</span><span class=\"nm\"><b>'+esc(p.name)+\"</b><small>avg \"+(p.avg<0?\"−\":\"+\")+Math.abs(p.avg).toFixed(1)+\" per round\"+(p.wins?\" · \"+p.wins+(p.wins===1?\" win\":\" wins\"):\"\")+'</small></span><span class=\"sc '+(p.rel<0?\"neg\":\"pos\")+'\">'+rel(p.rel)+'</span><span class=\"sc2\">'+p.rds+'</span><span class=\"chev\"></span></div>'}\n if(s.length>10)h+='<button type=\"button\" class=\"btn more\" id=\"moreS\">'+(S.seasonAll?\"Show top 10\":\"Show all \"+s.length+\" players\")+\"</button>\";\n return h+\"</div>\"}\nfunction aceCard(m){\n var a=m.ace,toMain=a.mode===\"main\",need=toMain?Math.max(0,a.mt-a.main):Math.max(0,a.rt-a.reserve);\n return'<div class=\"card\"><h3>Ace Pot</h3><div class=\"pot\"><div><div class=\"lbl\">Main pot</div><div class=\"amt\">'+usd(a.main)+'</div></div></div><div class=\"pot\"><div><div class=\"lbl\" style=\"margin-top:10px\">Reserve</div><div class=\"amt r\">'+usd(a.reserve)+'</div></div></div><p class=\"note\">$3 of every $10 entry builds the pot. Hit an ace and the main pot is yours.</p></div>'}\nfunction aceHtml(m){\n var a=m.ace,h=aceCard(m);\n h+='<div class=\"card\"><h3>How it works</h3><p class=\"sub\">Each $10 entry sends $7 to the winning team and $3 to the Ace Pot. Pot money fills in repeating steps: $250 to the main pot, then $100 to the reserve. When someone aces, the main pot is paid out, the reserve becomes the new main pot, and the next $100 rebuilds the reserve first.</p></div>';\n h+='<div class=\"card\"><h3>Ledger</h3><div class=\"tw\"><table><thead><tr><th>Date</th><th>Added</th><th>Main</th><th>Reserve</th></tr></thead><tbody>';\n a.ledger.slice().reverse().forEach(function(e){h+=\"<tr><td>\"+fmtShort(e.date)+\"<br><small style='color:var(--dim)'>\"+esc(e.note)+\"</small></td><td>\"+(e.add?\"+\"+usd(e.add):\"\")+\"</td><td>\"+usd(e.main)+\"</td><td>\"+usd(e.reserve)+\"</td></tr>\"});\n return h+\"</tbody></table></div></div>\"}\nfunction __tagsProj(m){try{var now=Date.now();if(!window.__hbnfProjT||now-window.__hbnfProjT>20000){window.__hbnfProjT=now;fetch('https://phcpbvuqibyarpfrftgx.supabase.co/rest/v1/rpc/hbnf_glow_tag_projection_v1',{method:'POST',headers:{'apikey':'sb_publishable_jc_iBS62kG9OeUNVJalpZQ_-BR9ikSC','Authorization':'Bearer sb_publishable_jc_iBS62kG9OeUNVJalpZQ_-BR9ikSC','Content-Type':'application/json'},body:'{}'}).then(function(r){return r.json()}).then(function(j){if(Array.isArray(j)){var o=JSON.stringify(j);if(o!==window.__hbnfProjS){window.__hbnfProjS=o;window.__hbnfProj=j;render()}}}).catch(function(){})}var P=window.__hbnfProj;if(!P||!P.length||!m||!m.tags||!m.tags.length)return null;var mp={};P.forEach(function(r){mp[String(r.player).toLowerCase()]=r.projected_tag});var rows=m.tags.map(function(x){var p=mp[String(x.name).toLowerCase()];return{n:x.name,c:x.tag,t:p||x.tag,ch:!!p&&p!==x.tag}}).sort(function(a,b){return a.t-b.t});var h='<div class=\"card\"><h3>Bag Tags</h3><div class=\"tags\">';rows.forEach(function(r){h+='<div class=\"tg\"><div><b>#'+r.t+'</b><span>'+esc(r.n)+(r.ch?' (was #'+r.c+')':'')+'</span></div></div>'});return h+'</div></div>'}catch(e){return null}}\nfunction tagsHtml(m){var __r=__tagsProj(m);if(__r!==null)return __r;\n var t=m.tags;if(!t.length)return'<div class=\"card\"><h3>Bag Tags</h3><p class=\"sub\">Tags will appear here once the season starts.</p></div>';\n var h='<div class=\"card\"><h3>Bag Tags</h3><p class=\"sub\">Current holders'+(m.tagSeason?\" · season began \"+fmtShort(m.tagSeason):\"\")+\". Beat a higher tag in a round to swap.</p><div class=\\\"tags\\\">\";\n t.forEach(function(x){h+='<div class=\"tg\"><div><b>#'+x.tag+\"</b><span>\"+esc(x.name)+\"</span></div></div>\"});return h+\"</div></div>\"}\nfunction render(){\n var m=S.model;if(!m)return;renderStatus(m);\n var big=window.innerWidth>=860,main=$(\"main\"),side=$(\"side\"),h=\"\",sh=\"\";\n if(big){\n  var tabs=$(\"tabs\");tabs.className=\"tabs compact\";\n  var ts=[[\"round\",\"Round\"],[\"season\",\"Season\"]];\n  h=(S.tab===\"season\"?seasonHtml(m):roundHtml(m));\n  sh=aceCard(m)+'<div class=\"card\"><h3>Standings</h3><p class=\"sub\">Trophy Race leaders</p>'+miniSeason(m)+'<button type=\"button\" class=\"btn more\" data-tab=\"season\">Full season</button></div>';\n  if(S.tab===\"ace\")h=aceHtml(m);if(S.tab===\"tags\")h=tagsHtml(m);\n }else{\n  $(\"tabs\").className=\"tabs\";\n  h=S.tab===\"season\"?seasonHtml(m):S.tab===\"ace\"?aceHtml(m):S.tab===\"tags\"?tagsHtml(m):roundHtml(m);sh=\"\";\n }\n /* on wide screens, all four views remain reachable via the tab bar */\n if(big)$(\"tabs\").className=\"tabs\";\n main.innerHTML=h;side.innerHTML=big&&(S.tab===\"round\"||S.tab===\"season\")?sh:\"\";\n var tb=document.querySelectorAll(\"#tabs button\"),i;for(i=0;i<tb.length;i++)tb[i].setAttribute(\"aria-selected\",tb[i].getAttribute(\"data-tab\")===S.tab?\"true\":\"false\");\n var f=$(\"foot\"),ago=S.fetched?Math.max(0,Math.round((Date.now()-S.fetched)/1000)):0;\n f.textContent=(S.error?\"Offline. Showing data saved earlier. \":\"Live data. \")+\"Updated \"+new Date(S.fetched||Date.now()).toLocaleTimeString([], {hour:\"numeric\",minute:\"2-digit\"})}\nfunction miniSeason(m){var h=\"\",n=Math.min(5,m.season.length);for(var i=0;i<n;i++){var p=m.season[i];h+='<div class=\"row\" style=\"cursor:default;min-height:48px\"><span class=\"rk\">'+p.rank+'</span><span class=\"nm\"><b style=\"font-size:17px\">'+esc(p.name)+'</b></span><span class=\"sc '+(p.rel<0?\"neg\":\"pos\")+'\" style=\"font-size:19px\">'+rel(p.rel)+\"</span></div>\"}return h}\n/* ---------- events ---------- */\ndocument.addEventListener(\"click\",function(e){\n var el=e.target;while(el&&el!==document&&!(el.getAttribute&&(el.getAttribute(\"data-tab\")||el.getAttribute(\"data-open\")||el.id===\"moreS\")))el=el.parentNode;\n if(!el||el===document)return;\n var t=el.getAttribute(\"data-tab\"),o=el.getAttribute(\"data-open\");\n if(t){S.tab=t;render();window.scrollTo(0,0)}else if(o){S.open[o]=!S.open[o];render()}else if(el.id===\"moreS\"){S.seasonAll=!S.seasonAll;render()}\n});\ndocument.addEventListener(\"change\",function(e){if(e.target&&e.target.id===\"wk\"){S.week=e.target.value;render()}});\nvar rz=null;window.addEventListener(\"resize\",function(){clearTimeout(rz);rz=setTimeout(render,150)});\n/* ---------- network ---------- */\nfunction load(first){\n var x=new XMLHttpRequest();x.open(\"GET\",URL_,true);x.setRequestHeader(\"apikey\",KEY);x.setRequestHeader(\"Authorization\",\"Bearer \"+KEY);x.timeout=15000;\n x.onload=function(){\n  if(x.status>=200&&x.status<300){try{var rows=JSON.parse(x.responseText);if(!rows.length||!rows[0].glow)throw new Error(\"empty\");S.model=buildModel(rows[0].glow,rows[0].tags);S.fetched=Date.now();S.error=null;try{localStorage.setItem(\"hbnf-public-v1\",x.responseText)}catch(e){}render();return}catch(err){}}\n  fail()};\n x.onerror=x.ontimeout=fail;x.send()}\nfunction fail(){S.error=true;if(!S.model){try{var c=localStorage.getItem(\"hbnf-public-v1\");if(c){var rows=JSON.parse(c);S.model=buildModel(rows[0].glow,rows[0].tags);render();return}}catch(e){}\n $(\"stT\").textContent=\"Can't reach league data\";$(\"stS\").textContent=\"Check your connection and try again.\";$(\"main\").innerHTML='<div class=\"card err\"><h3>Offline</h3><p class=\"sub\">The latest results could not be loaded.</p><button type=\"button\" class=\"btn\" id=\"retry\">Try again</button></div>';var rb=$(\"retry\");if(rb)rb.onclick=function(){load()}}else render()}\nfunction tick(){var vis=document.visibilityState!==\"hidden\";if(vis)load();setTimeout(tick,S.model&&liveRound(S.model)?15000:60000)}\nload(true);setTimeout(tick,20000);\ndocument.addEventListener(\"visibilitychange\",function(){if(document.visibilityState===\"visible\"&&Date.now()-S.fetched>10000)load()});\nwindow.__HBNF_PUBLIC={S:S,buildModel:buildModel};\n})();\n</script>\n<script src=\"/hbnf-main-cart-shell.js?v=20261022-ios12-compat-1\" defer></script>\n</body>\n</html>\n";
function __hbnfPageHtml() { return Promise.resolve(__hbnfScrub(__PAGE_RAW)); }
var __hbnfFetch2 = index_default.fetch;
var __ADJ_OLD = "st.v2=true;st.mode='main';st.mainTarget=Number(st.main||0)+250;st.reserveTarget=0}";
var __ADJ_NEW = "st.v2=true;if(String(key)>'2026-11-10'){st.mode='reserve';st.mainTarget=Number(st.main||0)+250;st.reserveTarget=100}else{st.mode='main';st.mainTarget=Number(st.main||0)+250;st.reserveTarget=0}}";
index_default.fetch = async function(request, env) {
  const url = new URL(request.url); const p = url.pathname;
  if ((request.method === "GET" || request.method === "HEAD") && p === "/index.html") return Response.redirect(url.origin + "/", 308);
  if ((request.method === "GET" || request.method === "HEAD") && p === "/") {
    try {
      let html = await __hbnfPageHtml(); try { const h2 = __hbnfApplySpans("index", html); if (h2 !== null) html = h2; } catch (e) {}
      return new Response(request.method === "HEAD" ? null : html, {headers: {"content-type": "text/html; charset=utf-8", "cache-control": "no-cache", "x-content-type-options": "nosniff"}});
    } catch (e) { /* fall through to previous home page */ }
  }
  const resp = await __hbnfFetch2.call(this, request, env);
  if (request.method === "GET" && (p === "/glow" || p === "/glow.html") && resp && resp.ok && (resp.headers.get("content-type") || "").toLowerCase().includes("text/html")) {
    try {
      const html = await resp.clone().text();
      if (html.split(__ADJ_OLD).length === 2) {
        const h2 = new Headers(resp.headers); h2.delete("content-length"); h2.delete("etag"); h2.set("cache-control", "no-store");
        return new Response(html.replace(__ADJ_OLD, () => __ADJ_NEW), {status: resp.status, headers: h2});
      }
    } catch (e) {}
  }
  return resp;
};


var __hbnfDown = function(s) {
  var ID = "[A-Za-z_$][\\w$]*";
  var CH = "(?:\\(" + ID + "(?:\\." + ID + "|\\[[^\\]\\[]*\\])*\\|\\|\\{\\}\\)|" + ID + ")(?:\\.[A-Za-z_$][\\w$]*|\\[[^\\]\\[]*\\])*";
  var CALL = ID + "(?:\\." + ID + ")*\\((?:[^()]|\\([^()]*\\))*\\)";
  var PAR = "\\((?:[^()]|\\((?:[^()]|\\((?:[^()]|\\([^()]*\\))*\\))*\\))*\\)";
  var reOpt = new RegExp("(^|[^\\w$.\\)\\]'\"\\x60])(" + ID + "(?:\\." + ID + "|\\[[^\\]\\[]*\\])*)\\?\\.([A-Za-z_$][\\w$]*)", "g");
  var reNul = new RegExp("(" + CALL + "|" + CH + ")\\s*\\?\\?\\s*(" + PAR + "|" + CH + "|null|0|\\[\\]|\\{\\}|'[^']*'|\"[^\"]*\")(?![\\w$.\\[]|\\s*\\?\\?)", "g");
  var p, n = 0;
  do { p = s; s = s.replace(reOpt, function(m, a, b, c) { return a + "(" + b + "||{})." + c; }); } while (s !== p && ++n < 8);
  n = 0;
  do { p = s; s = s.replace(reNul, function(m, a, b) { return "((" + a + ")!=null?(" + a + "):(" + b + "))"; }); } while (s !== p && ++n < 8);
  return s;
};

var __hbnfSkin = function(html) {
  var M = {"#031006":"#292119","#0b1710":"#3a2f23","#08120a":"#3a2f23","#102216":"#443829","#0f1b12":"#443829","#0a130d":"#32271d","#020403":"#292119","#030705":"#292119","#050908":"#292119","#090e0d":"#32271d","#101716":"#3a2f23","#151d1b":"#443829","#255d31":"#5d6647","#4c8c55":"#8c956a","#97e68e":"#b4c58f","#7dcd62":"#b4c58f","#a8db73":"#b4c58f","#39ff14":"#b4c58f","#ecffea":"#f4e9d6","#ecffe8":"#f4e9d6","#f4f6ef":"#f4e9d6","#f3f7ef":"#f4e9d6","#a8dca8":"#d9cebb","#a9c9a7":"#d9cebb","#b8d8b1":"#d9cebb","#a8b2a5":"#d9cebb","#7e887c":"#b8ab95","#d8ff88":"#b4c58f","#b8ff8a":"#b4c58f","#ffce56":"#e9d39b","#ffd27a":"#e9d39b","#ff6f7d":"#e8a69a","#ff9aa8":"#e8a69a","#071018":"#292119","#eaf4f7":"#f4e9d6","#24414c":"#5d6647","#0d1d25":"#3a2f23","#142c36":"#443829","#35606b":"#8c956a","#57e0c0":"#b4c58f","#c94c61":"#e8a69a","#a4bec6":"#d9cebb","#8ce3ad":"#b4c58f","#f2ca75":"#e9d39b"};
  html = html.replace(/<style[^>]*>[\s\S]*?<\/style>/gi, function(b) {
    b = b.replace(/#[0-9a-fA-F]{6}\b/g, function(h) { var v = M[h.toLowerCase()]; return v || h; });
    b = b.replace(/rgba\(\s*57\s*,\s*255\s*,\s*20\s*,/g, "rgba(180,197,143,").replace(/rgba\(\s*168\s*,\s*214\s*,\s*140\s*,/g, "rgba(140,149,106,");
    return b;
  });
  html = html.replace(/<meta name="theme-color" content="[^"]*"/i, '<meta name="theme-color" content="#292119"');
  var __hbnfNoteStrip = 1;
  html = html.replace(/<(p|div|span)\s+class="[^"]*\b(?:helper|ranking-note|mobile-scroll-note)\b[^"]*"(?![^>]*\b(?:role|id)=)[^>]*>[\s\S]*?<\/\1>/g, "");
  var extra = "<style>html,body{background:#292119;color:#f4e9d6}*{text-shadow:none!important}select,input[type=date],input[type=text],input[type=number],input[type=search],textarea{background-color:#32271d;color:#f4e9d6}input[type=range]{accent-color:#b4c58f}</style>";
  return html.indexOf("</head>") !== -1 ? html.replace("</head>", function() { return extra + "</head>"; }) : html + extra;
};

var __hbnfCompat = function(html0) {
  var __b64 = [];
  var html = html0.replace(/data:[A-Za-z\/+.\-]+;base64,[A-Za-z0-9+\/=]{1500,}/g, function(m) { __b64.push(m); return "__HBNFB64X" + (__b64.length - 1) + "__"; });
  var out = html.split("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2\"").join("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.50.0/dist/umd/supabase.js\"");
  var R = [
    ["ctx.rootState?.glow", "(ctx.rootState&&ctx.rootState.glow)"],
    ["ctx.saveCoordinator?.hasPending", "(ctx.saveCoordinator&&ctx.saveCoordinator.hasPending)"],
    ["ctx.state?.weeks?.[ctx.state?.activeWeek]", "((ctx.state&&ctx.state.weeks)||{})[ctx.state&&ctx.state.activeWeek]"],
    ["window.HBNFGlowSave?.glowSaveStatusText(shown)", "(window.HBNFGlowSave?window.HBNFGlowSave.glowSaveStatusText(shown):null)"],
    ["result.current?.root", "(result.current&&result.current.root)"],
    ["!remote.root?.glow", "!(remote.root&&remote.root.glow)"],
    ["payload?.extension", "(payload||{}).extension"],
    ["payload?.message", "(payload||{}).message"],
    ["payload?.status", "(payload||{}).status"],
    ["payload.new?.state_json", "(payload.new||{}).state_json"]
  ];
  for (var i = 0; i < R.length; i++) out = out.split(R[i][0]).join(R[i][1]);
  var __hbnfNoCopy = 1;
  out = out.replace(/<p class="helper">[\s\S]*?<\/p>/g, "").replace(/<div class="helper">[\s\S]*?<\/div>/g, "").replace(/<p class="dash-card-subtitle">[\s\S]*?<\/p>/g, "").replace(/<p class="dash-subtitle">[\s\S]*?<\/p>/g, "").replace(/<p class="muted">[\s\S]*?<\/p>/g, "");
  out = __hbnfDown(out);
  out = __hbnfSkin(out);
  if (__b64.length) out = out.replace(/__HBNFB64X(\d+)__/g, function(m, i) { return __b64[+i]; });
  return out;
};
var __hbnfFetch3 = index_default.fetch;
index_default.fetch = async function(request, env, ctx) {
  const resp = await __hbnfFetch3.call(this, request, env, ctx);
  try {
    if (request.method === "GET" && resp && resp.ok && (resp.headers.get("content-type") || "").toLowerCase().includes("text/html")) {
      const html = await resp.clone().text();
      if (true) {
        const h2 = new Headers(resp.headers); h2.delete("content-length"); h2.delete("etag"); h2.set("cache-control", "no-cache");
        return new Response(__hbnfCompat(html), { status: resp.status, headers: h2 });
      }
    }
  } catch (e) {}
  return resp;
};


var __hbnfMjs = function(t) {
  var R = [["parsed?.schema","(parsed&&parsed.schema)"],["pending?.queuedAt","(pending&&pending.queuedAt)"],["pending?.generation","(pending&&pending.generation)"],["write?.rows","(write&&write.rows)"],["write?.row","(write&&write.row)"],["current?.root","(current&&current.root)"]];
  for (var i = 0; i < R.length; i++) t = t.split(R[i][0]).join(R[i][1]);
  return __hbnfDown(t);
};
var __hbnfFetch4 = index_default.fetch;
index_default.fetch = async function(request, env, ctx) {
  const resp = await __hbnfFetch4.call(this, request, env, ctx);
  try {
    const p = new URL(request.url).pathname;
    if (request.method === "GET" && resp && resp.ok && /\.m?js$/.test(p)) {
      const t = await resp.clone().text();
      if (t.indexOf("?.") !== -1 || t.indexOf("??") !== -1) {
        const h2 = new Headers(resp.headers); h2.delete("content-length"); h2.delete("etag"); h2.set("cache-control", "no-cache");
        return new Response(__hbnfMjs(t), { status: resp.status, headers: h2 });
      }
    }
  } catch (e) {}
  return resp;
};


var __hbnfCartLocalStub = "export const LOCAL_CONTROL_ORIGIN = '';\nexport class LocalOwnerControl {\n  constructor(o) { this.o = o || {}; }\n  supports() { return false; }\n  snapshot() { return null; }\n  connect() { return Promise.reject(new Error('local control unavailable')); }\n  command() { return Promise.reject(new Error('local control unavailable')); }\n  revoke() { return Promise.resolve(); }\n  disconnectTransport() {}\n}\n";
var __hbnfFetch5 = index_default.fetch;
index_default.fetch = async function(request, env, ctx) {
  const resp = await __hbnfFetch5.call(this, request, env, ctx);
  try {
    if (request.method === "GET" && new URL(request.url).pathname === "/hbnf-cart-local.mjs" && resp && resp.status === 404) {
      return new Response(__hbnfCartLocalStub, { status: 200, headers: { "content-type": "text/javascript; charset=utf-8", "cache-control": "no-cache" } });
    }
  } catch (e) {}
  return resp;
};


var __hbnfCartRedirect = 1;
var __hbnfFetch6 = index_default.fetch;
index_default.fetch = async function(request, env, ctx) {
  try {
    const u = new URL(request.url);
    if ((request.method === "GET" || request.method === "HEAD") && (u.pathname === "/cart" || u.pathname === "/cart.html" || u.pathname === "/cart/")) return Response.redirect(u.origin + "/hbnf-cart.html", 302);
  } catch (e) {}
  return __hbnfFetch6.call(this, request, env, ctx);
};


var __hbnfQrSvg = "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"264\" height=\"264\" class=\"segno\"><g transform=\"scale(8)\"><path fill=\"#f4e9d6\" d=\"M0 0h33v33h-33z\"/><path class=\"qrline\" stroke=\"#292119\" d=\"M2 2.5h7m1 0h1m2 0h1m2 0h1m1 0h3m3 0h7m-29 1h1m5 0h1m1 0h1m2 0h3m3 0h4m1 0h1m5 0h1m-29 1h1m1 0h3m1 0h1m1 0h7m5 0h1m1 0h1m1 0h3m1 0h1m-29 1h1m1 0h3m1 0h1m2 0h2m2 0h1m2 0h2m1 0h2m1 0h1m1 0h3m1 0h1m-29 1h1m1 0h3m1 0h1m1 0h3m1 0h1m1 0h1m1 0h1m1 0h3m1 0h1m1 0h3m1 0h1m-29 1h1m5 0h1m2 0h5m2 0h1m3 0h1m1 0h1m5 0h1m-29 1h7m1 0h1m1 0h1m1 0h1m1 0h1m1 0h1m1 0h1m1 0h1m1 0h7m-20 1h1m3 0h1m1 0h2m3 0h1m-21 1h1m2 0h8m3 0h1m1 0h2m1 0h3m2 0h1m1 0h3m-29 1h1m1 0h3m2 0h6m1 0h2m1 0h3m3 0h2m1 0h2m-28 1h2m1 0h8m1 0h1m1 0h2m1 0h1m2 0h1m3 0h1m1 0h1m-27 1h1m1 0h1m1 0h2m1 0h1m3 0h1m2 0h4m1 0h1m1 0h1m1 0h1m1 0h1m2 0h1m-29 1h4m2 0h1m1 0h2m1 0h1m3 0h2m1 0h2m2 0h2m4 0h1m-28 1h2m5 0h2m1 0h3m1 0h4m3 0h7m-24 1h2m1 0h1m3 0h1m2 0h3m1 0h3m4 0h1m1 0h1m-27 1h4m1 0h2m5 0h1m1 0h1m5 0h2m2 0h1m1 0h1m-29 1h1m2 0h1m1 0h2m2 0h1m1 0h3m6 0h1m2 0h1m1 0h1m-26 1h4m1 0h1m1 0h1m3 0h2m1 0h2m1 0h5m2 0h1m1 0h2m-28 1h2m2 0h5m1 0h4m1 0h1m3 0h1m2 0h2m1 0h1m2 0h1m-29 1h4m1 0h1m1 0h3m2 0h5m2 0h2m3 0h3m-27 1h4m2 0h1m3 0h3m3 0h2m2 0h8m-20 1h3m1 0h5m2 0h2m3 0h2m-26 1h7m1 0h2m2 0h2m1 0h1m1 0h1m1 0h2m1 0h1m1 0h2m-26 1h1m5 0h1m1 0h3m1 0h1m1 0h1m2 0h1m1 0h2m3 0h1m-25 1h1m1 0h3m1 0h1m1 0h4m1 0h3m3 0h7m1 0h1m-28 1h1m1 0h3m1 0h1m1 0h1m2 0h2m1 0h3m1 0h4m6 0h1m-29 1h1m1 0h3m1 0h1m2 0h1m1 0h2m1 0h2m4 0h2m1 0h2m1 0h3m-29 1h1m5 0h1m2 0h1m3 0h1m1 0h2m4 0h2m1 0h3m1 0h1m-29 1h7m1 0h4m1 0h4m2 0h5\"/></g></svg>";
var __hbnfFetch7 = index_default.fetch;
index_default.fetch = async function(request, env, ctx) {
  let resp; try { resp = await __hbnfFetch7.call(this, request, env, ctx); } catch (e) { return new Response("DBG " + (e && e.stack || e) + " ASSETS=" + typeof env.ASSETS, {status: 599}); }
  try {
    if (request.method === "GET" && new URL(request.url).pathname === "/hbnf-guest-qr.png" && resp && resp.status === 404) {
      return new Response(__hbnfQrSvg, { status: 200, headers: { "content-type": "image/svg+xml", "cache-control": "no-cache" } });
    }
  } catch (e) {}
  return resp;
};


async function __hbnfEnsureWeek(env) {
  const key = env.SUPABASE_SERVICE_ROLE_KEY, base = String(env.SUPABASE_URL || "").replace(/\/$/, "");
  if (!key || !base || env.UDISC_GLOW_ACCESS_APPROVED !== "true") return "disabled";
  const H = { apikey: key, Authorization: "Bearer " + key, "Content-Type": "application/json", Accept: "application/json" };
  const now = new Date();
  const q = base + "/rest/v1/hbnf_udisc_glow_event_bindings?select=event_id,event_date,window_start,window_end&window_end=gte." + encodeURIComponent(now.toISOString()) + "&window_start=lte." + encodeURIComponent(new Date(now.getTime() + 6 * 3600 * 1000).toISOString()) + "&order=window_start.asc&limit=1";
  const br = await fetch(q, { headers: H, cache: "no-store" });
  if (!br.ok) return "binding_read_failed";
  const bs = await br.json();
  if (!Array.isArray(bs) || !bs.length) return "no_upcoming_binding";
  const b = bs[0], d = b.event_date;
  const sr = await fetch(base + "/rest/v1/league_state?id=eq.1&select=state_json,updated_at", { headers: H, cache: "no-store" });
  if (!sr.ok) return "state_read_failed";
  const rows = await sr.json();
  if (!Array.isArray(rows) || rows.length !== 1 || !rows[0].state_json || !rows[0].state_json.glow) return "state_missing";
  const root = rows[0].state_json, g = root.glow;
  g.weeks = g.weeks || {};
  if (g.activeWeek === d && g.weeks[d]) return "already_armed";
  if (g.weeks[d] && (g.weeks[d].scoresLocked || (g.weeks[d].cards || []).some(c => c.finalized))) return "week_locked";
  if (!g.weeks[d]) {
    const prevKey = Object.keys(g.weeks).filter(k => k < d).sort().pop();
    const prev = prevKey ? g.weeks[prevKey] : {};
    const pars = (prev.scorecardText && prev.scorecardText.holePars) || {};
    const w = { entryFee: Number(prev.entryFee) || 10, payoutPercent: Number(prev.payoutPercent) || 20, scoresLocked: false, aceWinner: "", tiebreakerWinner: "", cards: [{ id: "C1", players: [{ id: "E1_1", partner1: "", partner2: "" }], finalized: false }], players: [], scorecardText: { holeNotes: {}, holePars: JSON.parse(JSON.stringify(pars)) }, tagExchangeExceptions: {}, eventId: b.event_id, eventWindow: { start: new Date(b.window_start).toISOString().replace(".000Z", "Z"), end: new Date(b.window_end).toISOString().replace(".000Z", "Z") }, __autoArmedAt: now.toISOString() };
    if (prev.parLayout) w.parLayout = Object.assign({}, prev.parLayout, { provisional: true, authority: "Carried from the previous week automatically. Verify against UDisc." });
    g.weeks[d] = w;
  }
  g.activeWeek = d;
  if (g.deletedWeeks && typeof g.deletedWeeks === "object" && !Array.isArray(g.deletedWeeks)) delete g.deletedWeeks[d];
  const rp = await fetch(base + "/rest/v1/rpc/hbnf_save_league_state_v1", { method: "POST", headers: H, body: JSON.stringify({ p_expected_updated_at: rows[0].updated_at, p_state_json: root }) });
  if (!rp.ok) return "save_failed_" + rp.status;
  const out = await rp.json();
  return Array.isArray(out) && out.length ? "armed_" + d : "save_conflict_retry_next_minute";
}
var __hbnfSched2 = index_default.scheduled;
index_default.scheduled = async function(controller, env, ctx) {
  try { const res = await __hbnfEnsureWeek(env); if (res !== "no_upcoming_binding" && res !== "already_armed" && res !== "disabled") console.log("hbnf ensure week:", res); } catch (e) { console.error("hbnf ensure week failed:", e && e.message); }
  return __hbnfSched2.call(this, controller, env, ctx);
};


var __hbnfScrubPairs = [["<p class=\"note\">$3 of every $10 entry builds the pot. Hit an ace and the main pot is yours.</p>",""],["<p class=\"sub\">'+(r.hasHoles?\"Tap a team for its hole-by-hole card.\":\"Final results.\")+'</p>'+sel","'+sel"],["<p class=\"sub\">Total strokes vs par across all '+m.rounds.length+' rounds. Partners share their team score.</p>",""],["<h3>Standings</h3><p class=\"sub\">Trophy Race leaders</p>","<h3>Standings</h3>"],["<p class=\"sub\">Current holders'+(m.tagSeason?\" · season began \"+fmtShort(m.tagSeason):\"\")+\". Beat a higher tag in a round to swap.</p>",""],["<p class=\"sub\">Tags will appear here once the season starts.</p>","<p class=\"sub\">No tags yet.</p>"],["\"Tuesday evenings, about 5:30 PM\"+(last?\" · last played \"+fmtShort(last.date):\"\")","(last?\"Last played \"+fmtShort(last.date):\"\")"],["lr.players+\" players on the course · scores update automatically\"","lr.players+\" players on the course\""],["<p id=\"stS\">One moment.</p>","<p id=\"stS\"></p>"],["\"Skins ace pot rolled into Glow: +\"+usd(st.main-b4m)+\" main, +\"+usd(st.reserve-b4r)+\" reserve\"","\"Skins roll-in\""],[" paid, reserve became main\""," paid\""],["<meta name=\"description\" content=\"HB Night Flyers Tuesday Glow Doubles: live scores, season Trophy Race, Ace Pot and bag tags.\">","<meta name=\"description\" content=\"HB Night Flyers Glow Doubles\">"],[" <span style=\"text-transform:none;letter-spacing:0\">(par under each hole)</span>",""]];
var __hbnfScrubFix = 1;
__hbnfScrubPairs.push(["Bag Tags</h3><div class=\\\"tags\\\">\"","Bag Tags</h3>'+\"<div class=\\\"tags\\\">\""]);
var __hbnfScrubRe = [["h\\+='<div class=\"card\"><h3>How it works<\\/h3>[^\\n]*\\n",""]];
function __hbnfScrub(t) {
  for (var i = 0; i < __hbnfScrubPairs.length; i++) t = t.split(__hbnfScrubPairs[i][0]).join(__hbnfScrubPairs[i][1]);
  for (var j = 0; j < __hbnfScrubRe.length; j++) t = t.replace(new RegExp(__hbnfScrubRe[j][0]), __hbnfScrubRe[j][1]);
  return t;
}



var __hbnfPublicLeague = 1;
async function __hbnfLeagueApi(request, ctx) {
  const u = new URL(request.url);
  const key = new Request(u.origin + "/api/public-league");
  const cache = caches.default;
  const hit = await cache.match(key);
  const now = Date.now();
  if (hit && now - Number(hit.headers.get("x-cached-at") || 0) < 45000) {
    const h = new Headers(hit.headers); h.set("cache-control", "no-store"); h.set("x-league-cache", "fresh");
    return new Response(hit.body, { status: 200, headers: h });
  }
  try {
    if (hit) {
      try {
        const ac0 = new AbortController();
        const t0 = setTimeout(() => ac0.abort(), 4000);
        const pr = await fetch("https://phcpbvuqibyarpfrftgx.supabase.co/rest/v1/league_state?id=eq.1&select=updated_at", { headers: { apikey: "sb_publishable_jc_iBS62kG9OeUNVJalpZQ_-BR9ikSC", Authorization: "Bearer sb_publishable_jc_iBS62kG9OeUNVJalpZQ_-BR9ikSC" }, signal: ac0.signal });
        clearTimeout(t0);
        if (pr.ok) {
          const pj = await pr.json();
          const hb = await hit.clone().text();
          const cj = JSON.parse(hb);
          if (pj && pj[0] && cj && cj[0] && pj[0].updated_at && pj[0].updated_at === cj[0].updated_at) {
            const keep = new Response(hb, { status: 200, headers: { "content-type": "application/json", "cache-control": "public, max-age=86400", "x-cached-at": String(now) } });
            ctx.waitUntil(cache.put(key, keep));
            return new Response(hb, { status: 200, headers: { "content-type": "application/json", "cache-control": "no-store", "x-league-cache": "revalidated" } });
          }
        }
      } catch (e0) {}
    }
    const ac = new AbortController();
    const t = setTimeout(() => ac.abort(), 6000);
    const r = await fetch("https://phcpbvuqibyarpfrftgx.supabase.co/rest/v1/league_state?id=eq.1&select=glow:state_json->glow,tags:state_json->bagTags,updated_at", { headers: { apikey: "sb_publishable_jc_iBS62kG9OeUNVJalpZQ_-BR9ikSC", Authorization: "Bearer sb_publishable_jc_iBS62kG9OeUNVJalpZQ_-BR9ikSC" }, signal: ac.signal });
    clearTimeout(t);
    if (!r.ok) throw new Error("upstream " + r.status);
    const body = await r.text();
    JSON.parse(body);
    const store = new Response(body, { status: 200, headers: { "content-type": "application/json", "cache-control": "public, max-age=86400", "x-cached-at": String(now) } });
    ctx.waitUntil(cache.put(key, store));
    return new Response(body, { status: 200, headers: { "content-type": "application/json", "cache-control": "no-store", "x-league-cache": "miss" } });
  } catch (e) {
    if (hit) {
      const h = new Headers(hit.headers); h.set("cache-control", "no-store"); h.set("x-league-cache", "stale");
      return new Response(hit.body, { status: 200, headers: h });
    }
    return new Response("[]", { status: 503, headers: { "content-type": "application/json", "cache-control": "no-store" } });
  }
}

var __hbnfMenuPatch = 1;
var __hbnfMenuStyle = '<style>.top{padding-top:env(safe-area-inset-top,0px)}.top .wrap{position:relative}.mbtn{margin-left:8px;padding:10px 18px;min-height:44px;border:1px solid var(--line);border-radius:999px;background:transparent;color:var(--soft);font:inherit;font-size:15px;font-weight:700;cursor:pointer}.mbtn[aria-expanded=true]{background:var(--card)}.msheet{position:absolute;right:max(12px,env(safe-area-inset-right,0px));top:100%;min-width:220px;background:#32271d;border:1px solid var(--line);border-radius:16px;padding:6px;box-shadow:0 12px 32px rgba(0,0,0,.5);z-index:40}.msheet[hidden]{display:none}.msheet a{display:block;padding:13px 16px;min-height:48px;box-sizing:border-box;color:var(--bone);text-decoration:none;font-size:17px;border-radius:12px}.msheet a:active{background:var(--card)}.msheet hr{border:0;border-top:1px solid var(--line);margin:4px 8px}body{padding-bottom:140px!important}</style>';
var __hbnfMenuNav = '<nav class="nav" aria-label="Menu"><button type="button" class="mbtn" id="mbtn" aria-expanded="false" aria-controls="msheet">Menu</button></nav><div class="msheet" id="msheet" hidden><a href="/glow">Glow edit</a><a href="/skins">Skins edit</a><a href="/admin">Admin</a><a href="/admin#backups">Backups</a><hr><a href="/live">Live round</a><a href="/standings">Standings</a><a href="/ace-ledger">Ace ledger</a><a href="/hbnf-cart.html">Cart Control</a><a href="https://localrootsdg.com/" target="_blank" rel="noopener">Local Roots</a></div>';
var __hbnfMenuScript = '<script>(function(){var b=document.getElementById("mbtn"),s=document.getElementById("msheet");if(!b||!s)return;function set(o){s.hidden=!o;b.setAttribute("aria-expanded",o?"true":"false")}b.addEventListener("click",function(e){e.stopPropagation();set(s.hidden)});document.addEventListener("click",function(e){if(!s.hidden&&!s.contains(e.target))set(false)});document.addEventListener("keydown",function(e){if(e.key==="Escape")set(false)})})();</script>';
function __hbnfMenuApply(h) {
  return h.replace(/<nav class="nav"[\s\S]*?<\/nav>/, function(){return __hbnfMenuNav}).replace("</head>", function(){return __hbnfMenuStyle + "</head>"}).replace("</body>", function(){return __hbnfMenuScript + "</body>"});
}
var __hbnfIconPatch = 1;
var __hbnfIconCache = {};
async function __hbnfIconUri(fetcher, url) {
  if (__hbnfIconCache[url]) return __hbnfIconCache[url];
  const r = await fetcher(url);
  if (!r.ok) throw new Error("icon " + r.status);
  const b = new Uint8Array(await r.arrayBuffer());
  let s = "";
  for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode.apply(null, b.subarray(i, i + 8192));
  return __hbnfIconCache[url] = "data:image/png;base64," + btoa(s);
}
var __hbnfIconFetch = index_default.fetch;
async function __hbnfHealth(request) {
  const cache = caches.default; const lk = new Request(new URL(request.url).origin + "/api/health-log");
  let log = []; try { const h = await cache.match(lk); if (h) log = await h.json(); } catch (e) {}
  const t0 = Date.now(); let ok = false, status = 0, err = "";
  try {
    const ac = new AbortController(); const to = setTimeout(() => ac.abort(), 8000);
    const pr = await fetch("https://phcpbvuqibyarpfrftgx.supabase.co/rest/v1/league_state?id=eq.1&select=updated_at", { headers: { apikey: "sb_publishable_jc_iBS62kG9OeUNVJalpZQ_-BR9ikSC", Authorization: "Bearer sb_publishable_jc_iBS62kG9OeUNVJalpZQ_-BR9ikSC" }, signal: ac.signal });
    clearTimeout(to); status = pr.status; ok = pr.ok; await pr.text();
  } catch (e) { err = String(e && e.name || e); }
  const ms = Date.now() - t0; const slow = ms > 2000;
  const entry = { t: new Date().toISOString(), ok, status, ms, err };
  if (!ok || slow) { log.push(entry); log = log.slice(-50); console.warn("hbnf-db " + JSON.stringify(entry)); try { await cache.put(lk, new Response(JSON.stringify(log), { headers: { "content-type": "application/json", "cache-control": "max-age=604800" } })); } catch (e) {} }
  return new Response(JSON.stringify({ ok, status, ms, slow, err, incidents: log }), { status: ok ? 200 : 503, headers: { "content-type": "application/json", "cache-control": "no-store" } });
}
var __hbnfCartWait = async function(request) {
  let rev = 0;
  try { rev = Number((await request.json()).rev) || 0; } catch (e) {}
  const end = Date.now() + 12000;
  const K = "sb_publishable_jc_iBS62kG9OeUNVJalpZQ_-BR9ikSC";
  const h = { "content-type": "application/json", "cache-control": "no-store" };
  try {
    while (true) {
      const r = await fetch("https://phcpbvuqibyarpfrftgx.supabase.co/rest/v1/rpc/hbnf_cart_bridge_desired_v1", { method: "POST", headers: { apikey: K, Authorization: "Bearer " + K, "content-type": "application/json" }, body: "{}" });
      if (!r.ok) throw new Error("read");
      const d = await r.json();
      if (Number(d.revision) > rev) return new Response(JSON.stringify({ changed: true, revision: d.revision, state: d.state }), { status: 200, headers: h });
      if (Date.now() >= end) return new Response(JSON.stringify({ changed: false, revision: d.revision }), { status: 200, headers: h });
      await new Promise((res) => setTimeout(res, 500));
    }
  } catch (e) { return new Response(JSON.stringify({ changed: false, error: true }), { status: 200, headers: h }); }
};
index_default.fetch = async function(request, env, ctx) {
  try { if (request.method === "POST" && new URL(request.url).pathname === "/api/cart-wait") return await __hbnfCartWait(request); if (request.method === "GET" && new URL(request.url).pathname === "/api/health") return await __hbnfHealth(request); if (request.method === "GET" && new URL(request.url).pathname === "/api/public-league") return await __hbnfLeagueApi(request, ctx); } catch (e) {}
  const resp = await __hbnfIconFetch.call(this, request, env, ctx);
  try {
    if (request.method !== "GET" || !resp.ok) return resp;
    const u = new URL(request.url);
    const p = u.pathname;
    const hdrs = new Headers(resp.headers);
    hdrs.delete("content-length");
    hdrs.delete("etag");
    hdrs.set("cache-control", "no-cache");
    if (p === "/hbnf-main-manifest.webmanifest" || p === "/hbnf-cart-manifest.webmanifest") {
      const j = await resp.clone().json();
      delete j.icons;
      return new Response(JSON.stringify(j), { status: 200, headers: hdrs });
    }
    if (p === "/" || p === "/index.html") {
      const t = await resp.clone().text();
      if (t.indexOf('rel="apple-touch-icon"') < 0) return resp;
      const uri = await __hbnfIconUri((x) => env.ASSETS.fetch(new Request(u.origin + "/hbnf-main-icon-180.png?v=20261019-unified-1")), "main");
      const t2 = __hbnfMenuApply(t.replace(/var URL_=SUPA\+"[^"]*";/, 'var URL_="/api/public-league";'));
      return new Response(t2.replace(/<link rel="apple-touch-icon"[^>]*>/, '<link rel="apple-touch-icon" sizes="180x180" type="image/png" href="' + uri + '">'), { status: 200, headers: hdrs });
    }
    if (p === "/hbnf-cart.html") {
      let t = await resp.clone().text();
      t = t.split("http://192.168.77.1/mission-control-local/index.html").join("http://cart.hbnightflyers.com/mission-control-local/index.html");
      try {
        if (t.indexOf('rel="apple-touch-icon"') >= 0) {
          const uri = await __hbnfIconUri((x) => fetch("https://localrootsdg.com/brand/hbnf-cart-icon-180.png"), "cart");
          t = t.replace(/<link rel="apple-touch-icon"[^>]*>/, '<link rel="apple-touch-icon" sizes="180x180" type="image/png" href="' + uri + '">');
        }
      } catch (e2) {}
      return new Response(t, { status: 200, headers: hdrs });
    }
  } catch (e) {}
  return resp;
};

var __hbnfMem = new Map();
var __hbnfCachePaths = new Set(["/", "/index.html", "/glow", "/glow.html", "/skins", "/skins.html", "/random", "/random.html", "/skills", "/skills.html", "/admin", "/admin.html"]);
var __hbnfBuild = "v410-ace-1794942640543";
var __hbnfOrigFetch = index_default.fetch;
index_default.fetch = async function(request, env, ctx) {
  let key = null, edgeKey = null;
  try {
    if (request.method === "GET") {
      const u = new URL(request.url);
      if (!u.search && __hbnfCachePaths.has(u.pathname)) {
        key = u.pathname;
        const hit = __hbnfMem.get(key);
        if (hit) return new Response(hit.body, { status: 200, headers: hit.headers });
        edgeKey = new Request(u.origin + "/__hbnf_cache__/" + __hbnfBuild + key);
        const e = await caches.default.match(edgeKey);
        if (e) {
          const body = await e.arrayBuffer();
          const h = []; e.headers.forEach((v, k) => { if (k !== "content-length" && k !== "content-encoding" && k !== "cache-control") h.push([k, v]); });
          h.push(["cache-control", "no-store"]);
          if (__hbnfMem.size < 16) __hbnfMem.set(key, { body, headers: h });
          return new Response(body, { status: 200, headers: h });
        }
      }
    }
  } catch (err) { key = null; }
  const resp = await __hbnfOrigFetch.call(this, request, env, ctx);
  try {
    if (key && resp.status === 200 && (resp.headers.get("content-type") || "").toLowerCase().includes("text/html")) {
      const body = await resp.clone().arrayBuffer();
      const h = []; resp.headers.forEach((v, k) => { if (k !== "content-length" && k !== "content-encoding" && k !== "set-cookie") h.push([k, v]); });
      if (__hbnfMem.size < 16) __hbnfMem.set(key, { body, headers: h });
      if (edgeKey && ctx && ctx.waitUntil) {
        const eh = new Headers(h); eh.set("cache-control", "public, max-age=900");
        ctx.waitUntil(caches.default.put(edgeKey, new Response(body, { status: 200, headers: eh })).catch(() => {}));
      }
    }
  } catch (err) {}
  return resp;
};



var __ui192 = index_default.fetch;
index_default.fetch = async function(request, env, ctx) {
  var res = await __ui192.call(this, request, env, ctx);
  try {
    if (request.method !== "GET" || !res.ok) return res;
    var pn = new URL(request.url).pathname;
    var h = new Headers(res.headers); h.delete("content-length"); h.delete("etag");
    if (pn === "/hbnf-bone-ink-theme.css") { var t = await res.text(); return new Response(t + "\n/* ui192 */\n:root{--ui-canvas:#292119;--ui-surface:#352B20;--ui-surface-raised:#403427;--ui-text:#F4E9D6;--ui-text-muted:#D9CEBB;--ui-accent:#B4C58F;--ui-selected-bg:#4B5038;--ui-selected-text:var(--ui-text);--ui-disabled-bg:#32281F;--ui-disabled-text:#C5B8A3;--ui-font-body:\"Cabin\",\"Trebuchet MS\",Arial,sans-serif;--ui-font-heading:var(--ui-font-body)}\nbody.hbnf-score-page{--ui-focus:var(--ui-accent);--ui-focus-width:3px;--ui-focus-offset:3px;--ui-target-min:44px}\nbody.hbnf-score-page :focus{outline:var(--ui-focus-width) solid var(--ui-focus) !important;outline-offset:var(--ui-focus-offset) !important;box-shadow:0 0 0 3px rgba(41,33,25,.92) !important}\nbody.hbnf-score-page :focus:not(:focus-visible){outline:none !important;box-shadow:none !important}\nbody.hbnf-score-page :focus-visible{outline:var(--ui-focus-width) solid var(--ui-focus) !important;outline-offset:var(--ui-focus-offset) !important;box-shadow:0 0 0 3px rgba(41,33,25,.92) !important}\nbody.hbnf-score-page #weekSelect,body.hbnf-score-page .tools-menu-button{min-height:var(--ui-target-min) !important;min-width:var(--ui-target-min) !important}\n", {status: res.status, headers: h}); }
    if (pn === "/hbnf-cart-ui-v6.css") { var t2 = await res.text(); return new Response(t2 + "\n/* ui192 */\n:root{--ui-canvas:var(--cart-canvas);--ui-surface:var(--cart-cream);--ui-surface-raised:var(--cart-sand);--ui-text:var(--cart-root);--ui-text-muted:var(--cart-muted);--ui-accent:var(--cart-forest);--ui-selected-bg:var(--cart-sage-light);--ui-selected-text:var(--cart-root);--ui-disabled-bg:var(--cart-cream);--ui-disabled-text:var(--cart-muted);--ui-font-body:-apple-system,BlinkMacSystemFont,\"Segoe UI\",system-ui,sans-serif;--ui-font-heading:var(--ui-font-body)}\n", {status: res.status, headers: h}); }
    if ((pn === "/glow" || pn === "/glow.html" || pn === "/skins" || pn === "/skins.html") && (res.headers.get("content-type") || "").indexOf("text/html") >= 0) {
      var t3 = await res.text();
      if (t3.indexOf("<body>") < 0) return new Response(t3, {status: res.status, headers: h});
      var t4 = t3.replace("<body>", '<body class="hbnf-score-page">').split("payoutPercent:20,").join(""); if (t4.indexOf("</head>") >= 0) t4 = t4.replace("</head>", '<style id="ui192">' + "\n/* ui192 */\n:root{--ui-canvas:#292119;--ui-surface:#352B20;--ui-surface-raised:#403427;--ui-text:#F4E9D6;--ui-text-muted:#D9CEBB;--ui-accent:#B4C58F;--ui-selected-bg:#4B5038;--ui-selected-text:var(--ui-text);--ui-disabled-bg:#32281F;--ui-disabled-text:#C5B8A3;--ui-font-body:\"Cabin\",\"Trebuchet MS\",Arial,sans-serif;--ui-font-heading:var(--ui-font-body)}\nbody.hbnf-score-page{--ui-focus:var(--ui-accent);--ui-focus-width:3px;--ui-focus-offset:3px;--ui-target-min:44px}\nbody.hbnf-score-page :focus{outline:var(--ui-focus-width) solid var(--ui-focus) !important;outline-offset:var(--ui-focus-offset) !important;box-shadow:0 0 0 3px rgba(41,33,25,.92) !important}\nbody.hbnf-score-page :focus:not(:focus-visible){outline:none !important;box-shadow:none !important}\nbody.hbnf-score-page :focus-visible{outline:var(--ui-focus-width) solid var(--ui-focus) !important;outline-offset:var(--ui-focus-offset) !important;box-shadow:0 0 0 3px rgba(41,33,25,.92) !important}\nbody.hbnf-score-page #weekSelect,body.hbnf-score-page .tools-menu-button{min-height:var(--ui-target-min) !important;min-width:var(--ui-target-min) !important}\n" + "</style></head>"); return new Response(t4, {status: res.status, headers: h});
    }
  } catch (e) {}
  return res;
};

var __bind193 = index_default.scheduled;
async function __discoverBindings(env) {
  var base = String(env.SUPABASE_URL || "").replace(/\/$/, ""), key = env.SUPABASE_SERVICE_ROLE_KEY;
  if (!base || !key) return;
  var H = { apikey: key, Authorization: "Bearer " + key, "Content-Type": "application/json" };
  var r = await fetch("https://udisc.com/leagues/hb-night-flyers-he7y5I/schedule", { headers: { Accept: "text/html" }, redirect: "manual" });
  if (!r.ok) return;
  var html = await r.text(), evs = [], MO = { Jan: 1, Feb: 2, Mar: 3, Apr: 4, May: 5, Jun: 6, Jul: 7, Aug: 8, Sep: 9, Oct: 10, Nov: 11, Dec: 12 }, re = /<a\b[^>]*href="\/events\/(hb-glow-doubles-[A-Za-z0-9]+)[^"]*"[^>]*>([\s\S]*?)<\/a>/g, mm;
  while ((mm = re.exec(html))) { var tx = mm[2].replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim(), dm = /^([A-Z][a-z]{2}) ?(\d{1,2})/.exec(tx), ym = /(20\d\d)/.exec(tx); if (dm && ym && MO[dm[1]]) evs.push({ eventId: mm[1], date: ym[1] + "-" + String(MO[dm[1]]).padStart(2, "0") + "-" + String(dm[2]).padStart(2, "0") }); }
  var tz = "America/Los_Angeles", today = new Intl.DateTimeFormat("en-CA", { timeZone: tz }).format(new Date());
  var ex = await (await fetch(base + "/rest/v1/hbnf_udisc_glow_event_bindings?select=event_id,event_date", { headers: H })).json();
  function off(d) { var p = new Intl.DateTimeFormat("en-US", { timeZone: tz, timeZoneName: "shortOffset", hour: "numeric" }).formatToParts(new Date(d + "T12:00:00Z")).find(function (x) { return x.type === "timeZoneName"; }).value; var m = /GMT([+-]\d+)/.exec(p); return m ? Number(m[1]) : -8; }
  for (var i = 0; i < evs.length; i++) {
    var e = evs[i];
    if (!/^hb-glow-doubles-/.test(e.eventId) || e.date < today) continue;
    if (ex.some(function (x) { return x.event_id === e.eventId || x.event_date === e.date; })) continue;
    var o = off(e.date), st = new Date(Date.parse(e.date + "T16:00:00Z") - o * 3600000), en = new Date(Date.parse(e.date + "T23:30:00Z") - o * 3600000);
    await fetch(base + "/rest/v1/hbnf_udisc_glow_event_bindings", { method: "POST", headers: Object.assign({ Prefer: "resolution=ignore-duplicates,return=minimal" }, H), body: JSON.stringify({ event_id: e.eventId, event_date: e.date, window_start: st.toISOString(), window_end: en.toISOString() }) });
  }
}
index_default.scheduled = async function (c, env, ctx) {
  var m = new Date().getUTCMinutes();
  if (m % 15 === 0) ctx.waitUntil(__discoverBindings(env).catch(function (e) { console.error("binding discovery skipped:", e && e.message); }));
  return __bind193.call(this, c, env, ctx);
};
export {
  index_default as default,
  handleUdiscExport,
  handleUdiscGlowEvents,
  parseUdiscGlowEvents,
  runGlowSync
};

