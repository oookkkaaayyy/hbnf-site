(function (global) {
  "use strict";

  const DEFAULT_TAGS = [
    { tag: 1, name: "Carlos" },
    { tag: 2, name: "Dylan" },
    { tag: 3, name: "Matt" },
    { tag: 4, name: "Andrew" },
    { tag: 5, name: "Rusty" },
    { tag: 6, name: "Quiotee" },
    { tag: 7, name: "Karl" },
    { tag: 8, name: "Kyle" },
    { tag: 9, name: "Jayden" },
    { tag: 10, name: "Marc" },
    { tag: 13, name: "Jason" },
    { tag: 14, name: "Fox" },
    { tag: 15, name: "Erik" },
  ];
  const DEFAULT_HOLE_COUNT = 18;
  const MAX_HOLE_COUNT = 36;

  const clone = (value) => {
    try {
      return JSON.parse(JSON.stringify(value ?? {}));
    } catch {
      return {};
    }
  };
  const cleanName = (value) => String(value ?? "").trim().replace(/\s+/g, " ");
  const nameKey = (value) => cleanName(value).toLowerCase();
  const esc = (value) =>
    String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  const numberOrNull = (value) => {
    if (value === "" || value === null || typeof value === "undefined") return null;
    const number = Number(value);
    return Number.isFinite(number) ? number : null;
  };
  const prettyDate = (value) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(value ?? ""))) return String(value || "Undated");
    const [year, month, day] = String(value).split("-").map(Number);
    return new Date(year, month - 1, day).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };
  const relativeLabel = (value) => {
    const score = numberOrNull(value);
    if (score === null) return "—";
    if (score === 0) return "E";
    return score > 0 ? `+${score}` : String(score);
  };

  function normalizeHoleCount(value, fallback) {
    const count = Number(value);
    if (Number.isInteger(count) && count > 0) return Math.min(count, MAX_HOLE_COUNT);
    return fallback;
  }

  function normalizeParticipant(input, index, requestedHoleCount) {
    const inferredCount = Array.isArray(input?.scores) && input.scores.length
      ? input.scores.length
      : DEFAULT_HOLE_COUNT;
    const holeCount = normalizeHoleCount(requestedHoleCount, normalizeHoleCount(inferredCount, DEFAULT_HOLE_COUNT));
    const scores = Array.from({ length: holeCount }, (_, hole) => {
      const value = Array.isArray(input?.scores) ? input.scores[hole] : "";
      const parsed = numberOrNull(value);
      return parsed === null ? "" : parsed;
    });
    const totalFromHoles = scores.reduce((sum, value) => sum + (Number(value) || 0), 0);
    const total = numberOrNull(input?.total);
    const relativeToPar = numberOrNull(input?.relativeToPar);
    return {
      id: String(input?.id || `participant-${index + 1}`),
      name: cleanName(input?.name),
      rawName: cleanName(input?.rawName || input?.name),
      username: cleanName(input?.username),
      scores,
      total: total === null ? totalFromHoles : total,
      relativeToPar,
      position: String(input?.position || ""),
      place: numberOrNull(input?.place),
      status: String(input?.status || "active"),
      tagBefore: numberOrNull(input?.tagBefore),
      tagAfter: numberOrNull(input?.tagAfter),
    };
  }

  function normalizeRound(input) {
    const holeCount = normalizeHoleCount(
      Array.isArray(input?.holes) ? input.holes.length : 0,
      DEFAULT_HOLE_COUNT,
    );
    const holes = Array.from({ length: holeCount }, (_, index) => {
      const source = Array.isArray(input?.holes) ? input.holes[index] || {} : {};
      return {
        number: index + 1,
        par: numberOrNull(source.par),
        distance: numberOrNull(source.distance),
        label: String(source.label || ""),
      };
    });
    return {
      id: String(input?.id || ""),
      title: String(input?.title || "Tag Challenge"),
      date: String(input?.date || ""),
      udiscUrl: String(input?.udiscUrl || ""),
      courseName: String(input?.courseName || ""),
      layoutName: String(input?.layoutName || ""),
      status: String(input?.status || "draft"),
      holes,
      participants: (Array.isArray(input?.participants) ? input.participants : [])
        .map((participant, index) => normalizeParticipant(participant, index, holes.length))
        .filter((participant) => participant.name),
      createdAt: String(input?.createdAt || ""),
      updatedAt: String(input?.updatedAt || ""),
      importedAt: String(input?.importedAt || ""),
      finalizedAt: String(input?.finalizedAt || ""),
      tagsApplied: Boolean(input?.tagsApplied),
    };
  }

  function normalizeStore(rootState) {
    const source = rootState?.tagChallenges && typeof rootState.tagChallenges === "object"
      ? rootState.tagChallenges
      : {};
    const rounds = {};
    Object.entries(source.rounds && typeof source.rounds === "object" ? source.rounds : {}).forEach(
      ([id, round]) => {
        const normalized = normalizeRound({ ...round, id: round?.id || id });
        if (normalized.id) rounds[normalized.id] = normalized;
      },
    );
    return {
      activeRoundId: String(source.activeRoundId || ""),
      rounds,
      aliases:
        source.aliases && typeof source.aliases === "object" && !Array.isArray(source.aliases)
          ? { ...source.aliases }
          : {},
    };
  }

  function normalizeTagConfig(rootState) {
    const source = rootState?.bagTags && typeof rootState.bagTags === "object"
      ? clone(rootState.bagTags)
      : {};
    if (!Array.isArray(source.players)) source.players = [];
    if (!source.manual || typeof source.manual !== "object") source.manual = {};
    if (!source.manualEventBlockers || typeof source.manualEventBlockers !== "object") {
      source.manualEventBlockers = {};
    }
    const seen = new Set();
    source.players = source.players
      .map((player) => ({ name: cleanName(player?.name), tag: Number(player?.tag) || null }))
      .filter((player) => player.name && player.tag > 0)
      .filter((player) => {
        const key = nameKey(player.name);
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
    if (!source.players.length) {
      DEFAULT_TAGS.forEach((player) => source.players.push({ ...player }));
    }
    return source;
  }

  const parseLines = (value) =>
    String(value || "")
      .split(/\n+/)
      .map(cleanName)
      .filter(Boolean);

  function skinsCardRows(card, type) {
    if (type === "front") {
      return parseLines(card?.playersText).map((name, index) => ({
        id: `${card?.id || "card"}_p_${index}`,
        players: [name],
      }));
    }
    return parseLines(card?.teamsText).map((line, index) => ({
      id: `${card?.id || "card"}_team_${index}`,
      players: line
        .split("/")
        .map(cleanName)
        .filter(Boolean),
    }));
  }

  function calculateSkinsCard(card, type, startHole) {
    const rows = skinsCardRows(card, type);
    const skinTotals = {};
    rows.forEach((row) => {
      skinTotals[row.id] = 0;
    });
    let carry = 1;
    let hadWinner = false;
    for (let offset = 0; offset < 9; offset += 1) {
      const winnerId = card?.winners?.[String(startHole + offset)];
      if (rows.some((row) => row.id === winnerId)) {
        skinTotals[winnerId] += carry;
        carry = 1;
        hadWinner = true;
      } else {
        carry += 1;
      }
    }
    const tiebreakerWinner = card?.winners?.tb;
    if (carry > 1 && rows.some((row) => row.id === tiebreakerWinner)) {
      skinTotals[tiebreakerWinner] += carry - 1;
      hadWinner = true;
    }
    return { rows, skinTotals, hadWinner };
  }

  function skinsEvents(skinsState) {
    const events = [];
    Object.keys(skinsState?.weeks || {})
      .sort()
      .forEach((date) => {
        const week = skinsState.weeks[date] || {};
        const scores = {};
        const participants = new Set();
        let hadResult = false;
        const scan = (roundName, type, startHole) => {
          (week?.[roundName]?.cards || []).forEach((card) => {
            const result = calculateSkinsCard(card, type, startHole);
            result.rows.forEach((row) => row.players.forEach((name) => participants.add(cleanName(name))));
            Object.entries(result.skinTotals).forEach(([winnerId, skins]) => {
              const row = result.rows.find((candidate) => candidate.id === winnerId);
              if (!row || !(skins > 0)) return;
              row.players.forEach((name) => {
                const clean = cleanName(name);
                scores[clean] = (scores[clean] || 0) + Number(skins);
              });
              hadResult = true;
            });
            if (result.hadWinner) hadResult = true;
          });
          const aceWinner = cleanName(week?.[roundName]?.aceWinner);
          if (aceWinner) {
            hadResult = true;
            aceWinner
              .split("/")
              .map(cleanName)
              .filter(Boolean)
              .forEach((name) => participants.add(name));
          }
        };
        scan("front", "front", 1);
        scan("back", "back", 10);
        const names = Array.from(participants).filter(Boolean);
        if (!hadResult && !(week.finalized && names.length)) return;
        events.push({
          type: "skins-week",
          date,
          order: 1,
          rows: names.map((name) => ({ name, score: Number(scores[name] || 0) })),
          compare: (a, b, current) =>
            b.score - a.score ||
            (current[a.name] || 9999) - (current[b.name] || 9999) ||
            a.name.localeCompare(b.name),
        });
      });
    return events;
  }

  const glowParts = (player) => {
    if (Array.isArray(player?.partners)) return player.partners.map(cleanName).filter(Boolean);
    if (player && ("partner1" in player || "partner2" in player)) {
      return [player.partner1, player.partner2].map(cleanName).filter(Boolean);
    }
    return String(player?.name || "")
      .split("/")
      .map(cleanName)
      .filter(Boolean);
  };

  function glowMetric(week, player) {
    const scores = Array.isArray(player?.scores) ? player.scores : [];
    const scored = scores
      .map((value, index) => ({ value: numberOrNull(value), index }))
      .filter((entry) => entry.value !== null);
    if (!scored.length) return null;
    const total = scored.reduce((sum, entry) => sum + entry.value, 0);
    const pars = week?.scorecardText?.holePars || {};
    const hasPar = Object.values(pars).some((value) => numberOrNull(value) !== null);
    const tagPar = scored.reduce((sum, entry) => {
      const configured = numberOrNull(pars[String(entry.index + 1)]);
      return sum + (hasPar && configured !== null ? configured : 0);
    }, 0);
    const standingsPar = scored.reduce((sum, entry) => {
      const configured = numberOrNull(pars[String(entry.index + 1)]);
      return sum + (configured === null ? 3 : configured);
    }, 0);
    return {
      total,
      tagMetric: hasPar ? total - tagPar : total,
      relative: total - standingsPar,
    };
  }

  function glowEvents(glowState) {
    const events = [];
    Object.keys(glowState?.weeks || {})
      .sort()
      .forEach((date) => {
        const week = glowState.weeks[date] || {};
        const rows = [];
        (week.players || []).forEach((player) => {
          const metric = glowMetric(week, player);
          if (!metric) return;
          glowParts(player).forEach((name) => {
            rows.push({ name, score: metric.tagMetric, raw: metric.total });
          });
        });
        if (!rows.length) return;
        events.push({
          type: "glow",
          date,
          order: 1,
          rows,
          compare: (a, b, current) =>
            a.score - b.score ||
            (current[a.name] || 9999) - (current[b.name] || 9999) ||
            a.name.localeCompare(b.name),
        });
      });
    return events;
  }

  const eventKey = (event) =>
    [String(event?.type || ""), String(event?.date || ""), String(event?.order || 0)].join("|");
  const eventSignature = (event) => {
    const rows = (Array.isArray(event?.rows) ? event.rows : [])
      .map((row) => ({ name: cleanName(row?.name), score: Number(row?.score) || 0 }))
      .sort((a, b) => a.name.localeCompare(b.name) || a.score - b.score);
    return JSON.stringify({
      type: String(event?.type || ""),
      date: String(event?.date || ""),
      order: Number(event?.order) || 0,
      rows,
    });
  };

  function tagEventsToApply(events) {
    if (!events.length) return [];
    const sorted = [...events].sort(
      (a, b) =>
        String(a.date).localeCompare(String(b.date)) ||
        (a.order || 0) - (b.order || 0) ||
        String(a.type).localeCompare(String(b.type)),
    );
    const latest = sorted[sorted.length - 1];
    const sameDate = sorted.filter((event) => String(event.date) === String(latest.date));
    if (String(latest.type).startsWith("skins-")) {
      return sameDate
        .filter((event) => String(event.type).startsWith("skins-"))
        .sort((a, b) => (a.order || 0) - (b.order || 0));
    }
    return [latest];
  }

  function lookupTag(current, name) {
    const key = nameKey(name);
    const matched = Object.keys(current || {}).find((candidate) => nameKey(candidate) === key);
    return matched ? Number(current[matched]) || null : null;
  }

  function redistributeTags(current, event) {
    const currentByKey = {};
    Object.entries(current).forEach(([name, tag]) => {
      if (Number(tag) > 0) currentByKey[nameKey(name)] = { name, tag: Number(tag) };
    });
    const participantKeys = new Set((event.rows || []).map((row) => nameKey(row.name)).filter(Boolean));
    const lockedTags = new Set(
      Object.entries(currentByKey)
        .filter(([key]) => !participantKeys.has(key))
        .map(([, holder]) => holder.tag),
    );
    const byName = {};
    (event.rows || []).forEach((row) => {
      const holder = currentByKey[nameKey(row.name)];
      if (!holder) return;
      const entry = { name: holder.name, score: Number(row.score) || 0, raw: row.raw };
      const existing = byName[holder.name];
      if (!existing || event.compare(entry, existing, current) < 0) byName[holder.name] = entry;
    });
    const people = Object.values(byName);
    if (people.length < 2) return;
    const available = people
      .map((person) => Number(current[person.name]) || 0)
      .filter((tag) => tag > 0 && !lockedTags.has(tag))
      .sort((a, b) => a - b);
    people.sort((a, b) => event.compare(a, b, current));
    people.forEach((person, index) => {
      if (available[index]) current[person.name] = available[index];
    });
  }

  function computeCurrentTags(rootState) {
    const config = normalizeTagConfig(rootState);
    const current = {};
    config.players.forEach((player) => {
      current[player.name] = Number(player.tag);
    });
    const events = [...skinsEvents(rootState?.skins || {}), ...glowEvents(rootState?.glow || {})].sort(
      (a, b) =>
        String(a.date).localeCompare(String(b.date)) ||
        (a.order || 0) - (b.order || 0) ||
        String(a.type).localeCompare(String(b.type)),
    );
    const blockers = config.manualEventBlockers || {};
    const appliedEvents = tagEventsToApply(events).filter(
      (event) => blockers[eventKey(event)] !== eventSignature(event),
    );
    appliedEvents.forEach((event) => redistributeTags(current, event));
    return { current, config, events, appliedEvents };
  }

  function roundMetric(participant) {
    if (String(participant?.status || "").toLowerCase() === "dnf") return Number.POSITIVE_INFINITY;
    const relative = numberOrNull(participant?.relativeToPar);
    if (relative !== null) return relative;
    const hasHoleScores = (participant?.scores || []).some(
      (value) => value !== "" && value !== null && typeof value !== "undefined",
    );
    const total = numberOrNull(participant?.total);
    return total !== null && (hasHoleScores || total > 0) ? total : Number.POSITIVE_INFINITY;
  }

  function sortedParticipants(round, currentTags) {
    return (round.participants || [])
      .map((participant) => ({
        ...participant,
        currentTag: lookupTag(currentTags, participant.name),
      }))
      .sort(
        (a, b) =>
          roundMetric(a) - roundMetric(b) ||
          (a.currentTag || 9999) - (b.currentTag || 9999) ||
          a.name.localeCompare(b.name),
      );
  }

  function finalizeRound(rootState, roundInput) {
    const outputRoot = clone(rootState);
    const round = normalizeRound(roundInput);
    const tagData = computeCurrentTags(outputRoot);
    const ranked = sortedParticipants(round, tagData.current);
    const tagged = ranked.filter((participant) => participant.currentTag > 0);
    const availableTags = tagged.map((participant) => participant.currentTag).sort((a, b) => a - b);
    const nextByKey = {};
    tagged.forEach((participant, index) => {
      nextByKey[nameKey(participant.name)] = availableTags[index] || participant.currentTag;
    });

    round.participants = ranked.map((participant, index) => ({
      ...participant,
      place: index + 1,
      tagBefore: participant.currentTag,
      tagAfter: nextByKey[nameKey(participant.name)] || participant.currentTag,
    }));
    round.status = "finalized";
    round.tagsApplied = true;
    round.finalizedAt = new Date().toISOString();
    round.updatedAt = round.finalizedAt;

    const config = tagData.config;
    const byKey = {};
    config.players.forEach((player) => {
      byKey[nameKey(player.name)] = player;
    });
    Object.entries(tagData.current).forEach(([name, tag]) => {
      const key = nameKey(name);
      if (!byKey[key]) {
        const player = { name: cleanName(name), tag: Number(tag) };
        config.players.push(player);
        byKey[key] = player;
      } else {
        byKey[key].tag = Number(tag);
      }
    });
    Object.entries(nextByKey).forEach(([key, tag]) => {
      if (byKey[key]) byKey[key].tag = Number(tag);
    });
    tagData.appliedEvents.forEach((event) => {
      config.manualEventBlockers[eventKey(event)] = eventSignature(event);
    });
    config.lastManualSaveAt = round.finalizedAt;
    outputRoot.bagTags = config;

    const store = normalizeStore(outputRoot);
    store.rounds[round.id] = round;
    store.activeRoundId = round.id;
    outputRoot.tagChallenges = store;
    return { rootState: outputRoot, round, tagData };
  }

  function allTimeStats(rootState) {
    const skins = {};
    Object.entries(rootState?.skins?.weeks || {}).forEach(([, week]) => {
      const participants = new Set();
      const scan = (roundName, type, startHole) => {
        (week?.[roundName]?.cards || []).forEach((card) => {
          const result = calculateSkinsCard(card, type, startHole);
          result.rows.forEach((row) => row.players.forEach((name) => participants.add(cleanName(name))));
          Object.entries(result.skinTotals).forEach(([winnerId, skinCount]) => {
            const winner = result.rows.find((row) => row.id === winnerId);
            if (!winner) return;
            winner.players.forEach((name) => {
              const key = nameKey(name);
              if (!skins[key]) skins[key] = { name: cleanName(name), skins: 0, rounds: 0 };
              skins[key].skins += Number(skinCount) || 0;
            });
          });
        });
      };
      scan("front", "front", 1);
      scan("back", "back", 10);
      participants.forEach((name) => {
        const key = nameKey(name);
        if (!skins[key]) skins[key] = { name, skins: 0, rounds: 0 };
        skins[key].rounds += 1;
      });
    });

    const glow = {};
    const seenGlowRows = new Set();
    const addGlow = (date, name, relative, raw) => {
      const clean = cleanName(name);
      if (!clean) return;
      const unique = `${date}|${nameKey(clean)}|${Number(relative)}|${Number(raw)}`;
      if (seenGlowRows.has(unique)) return;
      seenGlowRows.add(unique);
      const key = nameKey(clean);
      if (!glow[key]) {
        glow[key] = { name: clean, relative: 0, rounds: 0, best: null };
      }
      glow[key].relative += Number(relative) || 0;
      glow[key].rounds += 1;
      glow[key].best =
        glow[key].best === null ? Number(relative) || 0 : Math.min(glow[key].best, Number(relative) || 0);
    };
    Object.entries(rootState?.glow?.weeks || {}).forEach(([date, week]) => {
      (week?.players || []).forEach((player) => {
        const metric = glowMetric(week, player);
        if (!metric) return;
        glowParts(player).forEach((name) => addGlow(date, name, metric.relative, metric.total));
      });
    });
    Object.entries(rootState?.glow?.trophyHistory || {}).forEach(([date, rows]) => {
      (Array.isArray(rows) ? rows : []).forEach((row) => {
        (row?.partners || []).forEach((name) => addGlow(date, name, row.rel, row.raw));
      });
    });
    return { skins, glow };
  }

  function historyHtml(rootState, options) {
    const limit = Number(options?.limit) || 100;
    const rounds = Object.values(normalizeStore(rootState).rounds)
      .filter((round) => round.status === "finalized")
      .sort(
        (a, b) =>
          String(b.date).localeCompare(String(a.date)) ||
          String(b.finalizedAt).localeCompare(String(a.finalizedAt)),
      )
      .slice(0, limit);
    if (!rounds.length) {
      return '<p class="helper empty">No finalized Tag Challenge rounds yet.</p>';
    }
    const rows = [];
    rounds.forEach((round) => {
      (round.participants || [])
        .slice()
        .sort((a, b) => (a.place || 9999) - (b.place || 9999))
        .forEach((participant, index) => {
          const score =
            participant.relativeToPar !== null
              ? relativeLabel(participant.relativeToPar)
              : participant.total ?? "—";
          const before = participant.tagBefore ? `#${participant.tagBefore}` : "—";
          const after = participant.tagAfter ? `#${participant.tagAfter}` : "—";
          rows.push(`<tr>
            <td>${index === 0 ? `<strong>${esc(prettyDate(round.date))}</strong><br><span class="helper">${esc(round.title)}</span>` : ""}</td>
            <td>${index === 0 ? `${esc(round.courseName || "Course not set")}${round.layoutName ? `<br><span class="helper">${esc(round.layoutName)}</span>` : ""}` : ""}</td>
            <td>${participant.place ? `#${participant.place}` : esc(participant.position || "—")}</td>
            <td>${esc(participant.name)}</td>
            <td><strong>${esc(score)}</strong>${participant.total !== null ? `<br><span class="helper">${participant.total} raw</span>` : ""}</td>
            <td>${before === after ? after : `${before} → <strong>${after}</strong>`}</td>
          </tr>`);
        });
    });
    return `<p class="helper">On phones, swipe left/right to see every result column.</p>
    <div class="responsive-table-wrap"><table class="standings-table tag-challenge-results-table">
      <thead><tr><th>Round</th><th>Course</th><th>Finish</th><th>Player</th><th>Score</th><th>Tag</th></tr></thead>
      <tbody>${rows.join("")}</tbody>
    </table></div>`;
  }

  function comparisonHtml(rootState, roundInput) {
    const round = normalizeRound(roundInput);
    if (!round.participants.length) {
      return '<p class="helper empty">Import or enter participants to build the comparison.</p>';
    }
    const stats = allTimeStats(rootState);
    const currentTags = computeCurrentTags(rootState).current;
    const rows = sortedParticipants(round, currentTags)
      .map((participant, index) => {
        const skins = stats.skins[nameKey(participant.name)] || { skins: 0, rounds: 0 };
        const glow = stats.glow[nameKey(participant.name)] || { relative: 0, rounds: 0, best: null };
        const tag = participant.tagAfter || participant.tagBefore || lookupTag(currentTags, participant.name);
        const score =
          participant.relativeToPar !== null
            ? relativeLabel(participant.relativeToPar)
            : participant.total ?? "—";
        return `<tr>
          <td>${participant.place ? `#${participant.place}` : `#${index + 1}`}</td>
          <td><strong>${tag ? `#${tag}` : "—"}</strong></td>
          <td>${esc(participant.name)}</td>
          <td><strong>${esc(score)}</strong>${participant.total !== null ? `<br><span class="helper">${participant.total} raw</span>` : ""}</td>
          <td>${skins.skins} skins<br><span class="helper">${skins.rounds} event${skins.rounds === 1 ? "" : "s"}</span></td>
          <td>${glow.rounds ? relativeLabel(glow.relative) : "—"}<br><span class="helper">${glow.rounds} round${glow.rounds === 1 ? "" : "s"}${glow.best !== null ? ` • best ${relativeLabel(glow.best)}` : ""}</span></td>
        </tr>`;
      });
    return `<p class="helper">On phones, swipe left/right to compare this round with all-time Skins and Glow.</p>
    <div class="responsive-table-wrap"><table class="standings-table tag-challenge-comparison-table">
      <thead><tr><th>Finish</th><th>Tag</th><th>Player</th><th>This Round</th><th>All-time Skins</th><th>All-time Glow</th></tr></thead>
      <tbody>${rows.join("")}</tbody>
    </table></div>`;
  }

  function renderHistory(target, rootState, options) {
    const element = typeof target === "string" ? document.querySelector(target) : target;
    if (element) element.innerHTML = historyHtml(rootState, options);
  }

  global.HBNFTagChallenge = {
    allTimeStats,
    cleanName,
    clone,
    comparisonHtml,
    computeCurrentTags,
    finalizeRound,
    historyHtml,
    lookupTag,
    nameKey,
    normalizeParticipant,
    normalizeRound,
    normalizeStore,
    prettyDate,
    relativeLabel,
    renderHistory,
    roundMetric,
    sortedParticipants,
  };
})(typeof window !== "undefined" ? window : globalThis);
