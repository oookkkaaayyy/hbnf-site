import {
  MAX_UDISC_PAGE_BYTES,
  UDISC_FETCH_TIMEOUT_MS,
  normalizedLeaderboardUrl,
  normalizedScorecardUrl,
  parseCoursePage,
  parseScorecardPage,
  readTextLimited,
} from "./udisc";

function json(data: unknown, init: ResponseInit = {}): Response {
  const headers = new Headers(init.headers);
  headers.set("Content-Type", "application/json; charset=utf-8");
  headers.set("Cache-Control", "private, no-store");
  return new Response(JSON.stringify(data), { ...init, headers });
}

async function proxyExport(leaderboardUrl: URL): Promise<Response> {
  const exportUrl = new URL(`${leaderboardUrl.origin}${leaderboardUrl.pathname}/export`);
  const round = leaderboardUrl.searchParams.get("round");
  if (round) exportUrl.searchParams.set("round", round);
  const upstream = await fetch(exportUrl, {
    redirect: "follow",
    headers: {
      Accept:
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv;q=0.8",
      "User-Agent": "HB-Night-Flyers-Tag-Challenge/1.0",
    },
    signal: AbortSignal.timeout(UDISC_FETCH_TIMEOUT_MS),
  });
  if (!upstream.ok || !upstream.body) {
    throw new Error(`UDisc export returned HTTP ${upstream.status}.`);
  }
  const contentType = upstream.headers.get("Content-Type") || "";
  if (!/spreadsheet|excel|csv|octet-stream/i.test(contentType)) {
    throw new Error("UDisc did not return a scorecard export. Confirm the event is public.");
  }
  const headers = new Headers();
  headers.set("Content-Type", contentType);
  headers.set("Cache-Control", "private, no-store");
  const disposition = upstream.headers.get("Content-Disposition");
  if (disposition) headers.set("Content-Disposition", disposition);
  return new Response(upstream.body, { status: 200, headers });
}

async function fetchCourse(leaderboardUrl: URL): Promise<Response> {
  const courseUrl = new URL(leaderboardUrl);
  courseUrl.searchParams.set("view", "course-stats");
  courseUrl.searchParams.set("distanceUnit", "us");
  if (!courseUrl.searchParams.has("round")) courseUrl.searchParams.set("round", "1");
  const upstream = await fetch(courseUrl, {
    redirect: "follow",
    headers: {
      Accept: "text/html",
      "User-Agent": "HB-Night-Flyers-Tag-Challenge/1.0",
    },
    signal: AbortSignal.timeout(UDISC_FETCH_TIMEOUT_MS),
  });
  if (!upstream.ok) throw new Error(`UDisc course page returned HTTP ${upstream.status}.`);
  const html = await readTextLimited(upstream, MAX_UDISC_PAGE_BYTES);
  const metadata = parseCoursePage(html);
  if (!metadata.holes.length) {
    throw new Error("UDisc did not expose per-hole pars for this event.");
  }
  return json(metadata);
}

async function fetchScorecard(scorecardUrl: URL): Promise<Response> {
  const upstream = await fetch(scorecardUrl, {
    redirect: "follow",
    headers: {
      Accept: "text/html",
      "User-Agent": "HB-Night-Flyers-Tag-Challenge/1.0",
    },
    signal: AbortSignal.timeout(UDISC_FETCH_TIMEOUT_MS),
  });
  if (!upstream.ok) throw new Error(`UDisc scorecard returned HTTP ${upstream.status}.`);
  const html = await readTextLimited(upstream, MAX_UDISC_PAGE_BYTES);
  return json(parseScorecardPage(html));
}

export default {
  async fetch(request, env): Promise<Response> {
    const url = new URL(request.url);
    if (!url.pathname.startsWith("/api/udisc/")) return env.ASSETS.fetch(request);
    if (request.method !== "GET") {
      return json({ error: "Method not allowed." }, { status: 405, headers: { Allow: "GET" } });
    }
    try {
      const supplied = url.searchParams.get("url") || "";
      if (url.pathname === "/api/udisc/scorecard") {
        return await fetchScorecard(normalizedScorecardUrl(supplied));
      }
      if (url.pathname === "/api/udisc/export") {
        return await proxyExport(normalizedLeaderboardUrl(supplied));
      }
      if (url.pathname === "/api/udisc/course") {
        return await fetchCourse(normalizedLeaderboardUrl(supplied));
      }
      return json({ error: "Not found." }, { status: 404 });
    } catch (error) {
      const message = error instanceof Error ? error.message : "UDisc import failed.";
      console.error(
        JSON.stringify({
          message: "UDisc import request failed",
          error: message,
          path: url.pathname,
        }),
      );
      return json({ error: message }, { status: 400 });
    }
  },
} satisfies ExportedHandler<Env>;
