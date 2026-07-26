export const MAX_UDISC_PAGE_BYTES = 1_500_000;
const MAX_SCORECARD_HOLES = 36;
const MAX_SCORECARD_PLAYERS = 100;
export const UDISC_FETCH_TIMEOUT_MS = 20_000;
const UDISC_HOSTS = new Set(["udisc.com", "www.udisc.com"]);

export type UDiscTarget =
  | { kind: "event"; url: URL }
  | { kind: "scorecard"; url: URL };

export interface ScorecardPlayer {
  name: string;
  username: string;
  position: string;
  scores: Array<number | "">;
  total: number;
  relativeToPar: number | null;
}

export interface ScorecardImport {
  sourceType: "scorecard";
  date: string;
  courseName: string;
  layoutName: string;
  holes: Array<{ number: number; distance: number; par: number }>;
  coursePar: number;
  players: ScorecardPlayer[];
}

export function normalizedUDiscTarget(rawValue: string): UDiscTarget {
  let supplied: URL;
  try {
    supplied = new URL(rawValue);
  } catch {
    throw new Error("Enter a complete UDisc event or shared scorecard URL.");
  }
  if (supplied.protocol !== "https:" || !UDISC_HOSTS.has(supplied.hostname.toLowerCase())) {
    throw new Error("Only public https://udisc.com links are supported.");
  }
  const parts = supplied.pathname.split("/").filter(Boolean);
  if (
    parts[0] === "events" &&
    /^[a-z0-9-]+$/i.test(parts[1] || "") &&
    (parts.length === 2 || (parts.length === 3 && parts[2] === "leaderboard"))
  ) {
    const output = new URL(`https://udisc.com/events/${parts[1]}/leaderboard`);
    const round = supplied.searchParams.get("round");
    if (round && /^\d{1,3}$/.test(round)) output.searchParams.set("round", round);
    return { kind: "event", url: output };
  }
  if (
    parts.length === 2 &&
    parts[0] === "scorecards" &&
    /^scorecard_[a-z0-9]{16,80}$/i.test(parts[1])
  ) {
    return {
      kind: "scorecard",
      url: new URL(`https://udisc.com/scorecards/${parts[1]}`),
    };
  }
  throw new Error("The link must point to a public UDisc event or shared scorecard.");
}

export function normalizedLeaderboardUrl(rawValue: string): URL {
  const target = normalizedUDiscTarget(rawValue);
  if (target.kind !== "event") throw new Error("The link must point to a UDisc event.");
  return target.url;
}

export function normalizedScorecardUrl(rawValue: string): URL {
  const target = normalizedUDiscTarget(rawValue);
  if (target.kind !== "scorecard") {
    throw new Error("The link must point to a shared UDisc scorecard.");
  }
  return target.url;
}

export async function readTextLimited(response: Response, limit: number): Promise<string> {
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

function compactTextFromHtml(html: string): string {
  return plainTextFromHtml(html).replace(/\s+/g, " ").trim();
}

function anchorText(html: string, pattern: RegExp): string {
  const match = pattern.exec(html);
  return match ? decodeHtml(match[1]).replace(/<[^>]+>/g, "").trim() : "";
}

export function parseCoursePage(html: string): {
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

function tagBlocks(html: string, tagName: string): string[] {
  const blocks: string[] = [];
  const pattern = new RegExp(`<${tagName}\\b[^>]*>([\\s\\S]*?)<\\/${tagName}>`, "gi");
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(html)) !== null) blocks.push(match[1]);
  return blocks;
}

function parseScorecardDate(html: string): string {
  const match =
    /<span\b[^>]*>([A-Z][a-z]{2})\s+(\d{1,2}),\s+(\d{4})(?:\s+\d{1,2}:\d{2}\s+(?:AM|PM))?<\/span>/i.exec(
      html,
    ) ||
    /content="[^"]*\son\s([A-Z][a-z]{2})\s+(\d{1,2}),\s+(\d{4})"/i.exec(html);
  if (!match) return "";
  const months: Record<string, string> = {
    jan: "01",
    feb: "02",
    mar: "03",
    apr: "04",
    may: "05",
    jun: "06",
    jul: "07",
    aug: "08",
    sep: "09",
    oct: "10",
    nov: "11",
    dec: "12",
  };
  const month = months[match[1].toLowerCase()];
  if (!month) return "";
  return `${match[3]}-${month}-${String(Number(match[2])).padStart(2, "0")}`;
}

function parseHoleHeader(headerHtml: string):
  | { number: number; distance: number; par: number }
  | null {
  const text = compactTextFromHtml(headerHtml);
  const match = /^(\d{1,2})\s+(\d{1,4})\s+([2-9])$/.exec(text);
  if (!match) return null;
  const number = Number(match[1]);
  if (number < 1 || number > MAX_SCORECARD_HOLES) return null;
  return { number, distance: Number(match[2]), par: Number(match[3]) };
}

function scoreFromCell(cellHtml: string): number | "" {
  const text = compactTextFromHtml(cellHtml);
  if (!/^\d{1,2}$/.test(text)) return "";
  const score = Number(text);
  return score >= 0 && score <= 99 ? score : "";
}

function relativeScore(value: string): number | null {
  const match = /^(E|[+-]?\d+)/i.exec(value);
  if (!match) return null;
  return match[1].toUpperCase() === "E" ? 0 : Number(match[1]);
}

function parseScorecardTable(tableHtml: string): {
  holes: ScorecardImport["holes"];
  players: ScorecardPlayer[];
} | null {
  const header = tagBlocks(tableHtml, "thead")[0];
  const body = tagBlocks(tableHtml, "tbody")[0];
  if (!header || !body) return null;
  const holes = tagBlocks(header, "th")
    .map(parseHoleHeader)
    .filter((hole): hole is NonNullable<ReturnType<typeof parseHoleHeader>> => Boolean(hole))
    .slice(0, MAX_SCORECARD_HOLES);
  if (!holes.length) return null;

  const players: ScorecardPlayer[] = [];
  for (const rowHtml of tagBlocks(body, "tr").slice(0, MAX_SCORECARD_PLAYERS)) {
    const cells = tagBlocks(rowHtml, "td");
    if (cells.length < holes.length + 3) continue;
    const position = compactTextFromHtml(cells[0]);
    const identity = compactTextFromHtml(cells[1]);
    const usernameMatch = /@\s*([a-z0-9._-]+)/i.exec(identity);
    const username = usernameMatch?.[1] || "";
    const name = decodeHtml(
      usernameMatch ? identity.slice(0, usernameMatch.index) : identity,
    ).trim();
    if (!name) continue;
    const scores = cells.slice(2, 2 + holes.length).map(scoreFromCell);
    const totalText = compactTextFromHtml(cells[2 + holes.length]);
    const totalMatch = /\(\s*(\d{1,4})\s*\)/.exec(totalText);
    const scoredTotal = scores.reduce<number>((sum, score) => sum + (Number(score) || 0), 0);
    players.push({
      name,
      username,
      position,
      scores,
      total: totalMatch ? Number(totalMatch[1]) : scoredTotal,
      relativeToPar: relativeScore(totalText),
    });
  }
  return players.length ? { holes, players } : null;
}

export function parseScorecardPage(html: string): ScorecardImport {
  const table = tagBlocks(html, "table")
    .map(parseScorecardTable)
    .find((candidate) => candidate?.players.length);
  if (!table) throw new Error("UDisc did not expose an importable public scorecard.");
  const courseName = anchorText(
    html,
    /<a[^>]+href="\/courses\/[^"/?#]+"[^>]*>([\s\S]*?)<\/a>/i,
  );
  const layoutName = anchorText(
    html,
    /<a[^>]+href="\/courses\/[^"]+\/layouts\/\d+\/caddie-book"[^>]*>([\s\S]*?)<\/a>/i,
  );
  return {
    sourceType: "scorecard",
    date: parseScorecardDate(html),
    courseName,
    layoutName,
    holes: table.holes,
    coursePar: table.holes.reduce((sum, hole) => sum + hole.par, 0),
    players: table.players,
  };
}
