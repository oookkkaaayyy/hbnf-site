const MAX_COURSE_PAGE_BYTES = 1_500_000;
const UDISC_HOSTS = new Set(["udisc.com", "www.udisc.com"]);

interface Env {
  ASSETS: {
    fetch(request: Request): Promise<Response>;
  };
}

interface WorkerHandler {
  fetch(request: Request, env: Env): Promise<Response>;
}

function json(data: unknown, init: ResponseInit = {}): Response {
  const headers = new Headers(init.headers);
  headers.set("Content-Type", "application/json; charset=utf-8");
  headers.set("Cache-Control", "private, no-store");
  return new Response(JSON.stringify(data), { ...init, headers });
}

function normalizedLeaderboardUrl(rawValue: string): URL {
  let supplied: URL;
  try {
    supplied = new URL(rawValue);
  } catch {
    throw new Error("Enter a complete UDisc event URL.");
  }
  if (supplied.protocol !== "https:" || !UDISC_HOSTS.has(supplied.hostname.toLowerCase())) {
    throw new Error("Only public https://udisc.com event links are supported.");
  }
  const parts = supplied.pathname.split("/").filter(Boolean);
  if (parts[0] !== "events" || !parts[1] || !/^[a-z0-9-]+$/i.test(parts[1])) {
    throw new Error("The link must point to a UDisc event.");
  }
  const output = new URL(`https://udisc.com/events/${parts[1]}/leaderboard`);
  const round = supplied.searchParams.get("round");
  if (round && /^\d{1,3}$/.test(round)) output.searchParams.set("round", round);
  return output;
}

async function readTextLimited(response: Response, limit: number): Promise<string> {
  if (!response.body) return "";
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let total = 0;
  let text = "";
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > limit) throw new Error("UDisc returned an unexpectedly large course page.");
      text += decoder.decode(value, { stream: true });
    }
    text += decoder.decode();
    return text;
  } finally {
    reader.releaseLock();
  }
}

function decodeHtml(value: string): string {
  return String(value || "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#x27;|&#39;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&#(\d+);/g, (_, code: string) => String.fromCodePoint(Number(code)));
}

function plainTextFromHtml(html: string): string {
  return decodeHtml(
    html
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<[^>]+>/g, "\n"),
  )
    .replace(/[ \t]+/g, " ")
    .replace(/\n\s+/g, "\n")
    .replace(/\n{2,}/g, "\n")
    .trim();
}

function anchorText(html: string, pattern: RegExp): string {
  const match = pattern.exec(html);
  return match ? decodeHtml(match[1]).replace(/<[^>]+>/g, "").trim() : "";
}

function parseCoursePage(html: string): {
  eventName: string;
  eventDate: string;
  courseName: string;
  layoutName: string;
  holes: Array<{ number: number; distance: number; par: number }>;
  coursePar: number;
} {
  const text = plainTextFromHtml(html);
  const holesByNumber = new Map<number, { number: number; distance: number; par: number }>();
  const holePattern = /Hole\s+(\d{1,2})\s+(\d{2,4})\s*ft\s+([2-9])/gi;
  let holeMatch: RegExpExecArray | null;
  while ((holeMatch = holePattern.exec(text)) !== null) {
    const number = Number(holeMatch[1]);
    if (number < 1 || number > 36 || holesByNumber.has(number)) continue;
    holesByNumber.set(number, {
      number,
      distance: Number(holeMatch[2]),
      par: Number(holeMatch[3]),
    });
  }
  const holes = Array.from(holesByNumber.values()).sort((a, b) => a.number - b.number);
  const titleMatch = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html);
  const eventName = titleMatch
    ? decodeHtml(titleMatch[1])
        .replace(/\s*\|\s*UDisc Events\s*$/i, "")
        .replace(/^(?:League|Event)\s+Leaderboard\s*\|\s*/i, "")
        .trim()
    : "";
  const eventDate = /dateTime="(\d{4}-\d{2}-\d{2})/i.exec(html)?.[1] || "";
  const courseName = anchorText(
    html,
    /<a[^>]+href="\/courses\/[^"/?#]+"[^>]*>([\s\S]*?)<\/a>/i,
  ).replace(/\s*•.*$/, "");
  const layoutName = anchorText(
    html,
    /<a[^>]+href="\/courses\/[^"]+\/layouts\/\d+\/caddie-book"[^>]*>([\s\S]*?)<\/a>/i,
  );
  return {
    eventName,
    eventDate,
    courseName,
    layoutName,
    holes,
    coursePar: holes.reduce((sum, hole) => sum + hole.par, 0),
  };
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
  });
  if (!upstream.ok) throw new Error(`UDisc course page returned HTTP ${upstream.status}.`);
  const html = await readTextLimited(upstream, MAX_COURSE_PAGE_BYTES);
  const metadata = parseCoursePage(html);
  if (!metadata.holes.length) {
    throw new Error("UDisc did not expose per-hole pars for this event.");
  }
  return json(metadata);
}

export { normalizedLeaderboardUrl, parseCoursePage };

export default {
  async fetch(request, env): Promise<Response> {
    const url = new URL(request.url);
    if (!url.pathname.startsWith("/api/udisc/")) return env.ASSETS.fetch(request);
    if (request.method !== "GET") {
      return json({ error: "Method not allowed." }, { status: 405, headers: { Allow: "GET" } });
    }
    try {
      const supplied = url.searchParams.get("url") || "";
      const leaderboardUrl = normalizedLeaderboardUrl(supplied);
      if (url.pathname === "/api/udisc/export") return await proxyExport(leaderboardUrl);
      if (url.pathname === "/api/udisc/course") return await fetchCourse(leaderboardUrl);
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
} satisfies WorkerHandler;
