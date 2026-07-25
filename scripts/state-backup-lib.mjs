import { createHash } from "node:crypto";
import { chmod, mkdir, readFile, rename, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const scriptsDir = path.dirname(fileURLToPath(import.meta.url));
export const projectRoot = path.resolve(scriptsDir, "..");
const workspaceRoot = path.resolve(projectRoot, "..", "..", "..");
export const backupRoot = path.join(
  workspaceRoot,
  "00 Project Documentation",
  "Backups",
  "HBNF State"
);
export const snapshotsDir = path.join(backupRoot, "snapshots");

const manifestPath = path.join(backupRoot, "manifest.json");
const latestPath = path.join(backupRoot, "latest.json");
const statusPath = path.join(backupRoot, "status.json");
const expectedStateKeys = ["bagTags", "glow", "skins"];
const recentWindowMs = 48 * 60 * 60 * 1000;
const dailyWindowMs = 30 * 24 * 60 * 60 * 1000;
const monthlyWindowMs = 365 * 24 * 60 * 60 * 1000;

const stableValue = (value) => {
  if (Array.isArray(value)) return value.map(stableValue);
  if (!value || typeof value !== "object") return value;
  return Object.fromEntries(
    Object.keys(value)
      .sort()
      .map((key) => [key, stableValue(value[key])])
  );
};

const stableJson = (value) => JSON.stringify(stableValue(value));
const hashState = (state) => createHash("sha256").update(stableJson(state)).digest("hex");
const safeTimestamp = (iso) => iso.replaceAll(":", "-").replaceAll(".", "-");

async function ensurePrivateDirectory(directory) {
  await mkdir(directory, { recursive: true, mode: 0o700 });
  await chmod(directory, 0o700);
}

async function writeJsonAtomic(filePath, value) {
  await ensurePrivateDirectory(path.dirname(filePath));
  const temporaryPath = `${filePath}.${process.pid}.tmp`;
  await writeFile(temporaryPath, `${JSON.stringify(value, null, 2)}\n`, { mode: 0o600 });
  await rename(temporaryPath, filePath);
  await chmod(filePath, 0o600);
}

async function readJson(filePath, fallback) {
  try {
    return JSON.parse(await readFile(filePath, "utf8"));
  } catch (error) {
    if (error?.code === "ENOENT") return fallback;
    throw error;
  }
}

function validateState(state) {
  if (!state || typeof state !== "object" || Array.isArray(state)) {
    throw new Error("league_state.state_json is not an object");
  }
  const missingKeys = expectedStateKeys.filter((key) => !(key in state));
  if (missingKeys.length) {
    throw new Error(`league_state is missing required keys: ${missingKeys.join(", ")}`);
  }
}

function browserConfigFromSource(source) {
  const url = source.match(/SUPABASE_URL\s*:\s*['"]([^'"]+)['"]/i)?.[1];
  const key = source.match(/SUPABASE_ANON_KEY\s*:\s*['"]([^'"]+)['"]/i)?.[1];
  if (!url || !key) throw new Error("config.js does not contain the browser-safe Supabase settings");
  if (!url.startsWith("https://") || !key.startsWith("sb_publishable_")) {
    throw new Error("config.js contains an unexpected Supabase configuration");
  }
  return { url: url.replace(/\/+$/, ""), key };
}

export async function getBrowserConfig() {
  return browserConfigFromSource(await readFile(path.join(projectRoot, "config.js"), "utf8"));
}

export async function fetchLiveState() {
  const config = await getBrowserConfig();
  const endpoint = new URL(`${config.url}/rest/v1/league_state`);
  endpoint.searchParams.set("id", "eq.1");
  endpoint.searchParams.set("select", "id,state_json,updated_at");
  const response = await fetch(endpoint, {
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${config.key}`,
      apikey: config.key
    },
    signal: AbortSignal.timeout(20_000)
  });
  if (!response.ok) {
    throw new Error(`Supabase backup read failed with HTTP ${response.status}`);
  }
  const rows = await response.json();
  if (!Array.isArray(rows) || rows.length !== 1 || Number(rows[0]?.id) !== 1) {
    throw new Error("Supabase did not return the expected league_state row");
  }
  validateState(rows[0].state_json);
  return { config, row: rows[0] };
}

export function snapshotState(fullState) {
  validateState(fullState);
  const { __backups: omittedEmbeddedHistory, ...liveState } = fullState;
  validateState(liveState);
  return stableValue(liveState);
}

export function validateSnapshot(snapshot) {
  if (!snapshot || snapshot.schema_version !== 1) throw new Error("Unsupported backup format");
  validateState(snapshot.state_json);
  const calculatedHash = hashState(snapshot.state_json);
  if (calculatedHash !== snapshot.state_hash_sha256) {
    throw new Error("Backup checksum does not match its saved state");
  }
  return snapshot;
}

async function loadManifest() {
  const manifest = await readJson(manifestPath, { schema_version: 1, snapshots: [] });
  if (manifest.schema_version !== 1 || !Array.isArray(manifest.snapshots)) {
    throw new Error("Backup manifest is invalid");
  }
  return manifest;
}

function selectRetainedSnapshots(snapshots, nowMs) {
  const sorted = [...snapshots].sort((a, b) => b.captured_at.localeCompare(a.captured_at));
  const kept = [];
  const seenDays = new Set();
  const seenMonths = new Set();

  for (const snapshot of sorted) {
    const capturedMs = Date.parse(snapshot.captured_at);
    const ageMs = nowMs - capturedMs;
    if (!Number.isFinite(capturedMs) || ageMs < 0) {
      kept.push(snapshot);
      continue;
    }
    if (ageMs <= recentWindowMs) {
      kept.push(snapshot);
      continue;
    }
    const day = snapshot.captured_at.slice(0, 10);
    if (ageMs <= dailyWindowMs && !seenDays.has(day)) {
      seenDays.add(day);
      kept.push(snapshot);
      continue;
    }
    const month = snapshot.captured_at.slice(0, 7);
    if (ageMs <= monthlyWindowMs && !seenMonths.has(month)) {
      seenMonths.add(month);
      kept.push(snapshot);
    }
  }
  if (!kept.length && sorted.length) kept.push(sorted[0]);
  return kept;
}

async function rotateSnapshots(manifest, nowMs) {
  const retained = selectRetainedSnapshots(manifest.snapshots, nowMs);
  const retainedFiles = new Set(retained.map((item) => item.file));
  let pruned = 0;
  for (const item of manifest.snapshots) {
    if (retainedFiles.has(item.file)) continue;
    const safeName = path.basename(item.file);
    if (safeName !== item.file || !safeName.endsWith(".json")) {
      throw new Error(`Refusing to prune unsafe backup path: ${item.file}`);
    }
    try {
      await unlink(path.join(snapshotsDir, safeName));
      pruned += 1;
    } catch (error) {
      if (error?.code !== "ENOENT") throw error;
    }
  }
  manifest.snapshots = retained;
  return pruned;
}

export async function createBackup({ force = false, label = "scheduled" } = {}) {
  await ensurePrivateDirectory(snapshotsDir);
  const { row } = await fetchLiveState();
  const state = snapshotState(row.state_json);
  const stateHash = hashState(state);
  const capturedAt = new Date().toISOString();
  const manifest = await loadManifest();
  const newest = [...manifest.snapshots].sort((a, b) =>
    b.captured_at.localeCompare(a.captured_at)
  )[0];

  if (!force && newest?.state_hash_sha256 === stateHash) {
    const status = {
      schema_version: 1,
      checked_at: capturedAt,
      result: "unchanged",
      latest_snapshot: newest.file,
      latest_snapshot_at: newest.captured_at,
      state_hash_sha256: stateHash
    };
    await writeJsonAtomic(statusPath, status);
    return { ...status, created: false, pruned: 0 };
  }

  const file = `${safeTimestamp(capturedAt)}_${stateHash.slice(0, 12)}.json`;
  const snapshot = {
    schema_version: 1,
    captured_at: capturedAt,
    label,
    source: {
      project_ref: "phcpbvuqibyarpfrftgx",
      table: "public.league_state",
      row_id: 1,
      updated_at: row.updated_at
    },
    state_hash_sha256: stateHash,
    state_json: state
  };
  validateSnapshot(snapshot);
  const snapshotText = `${JSON.stringify(snapshot, null, 2)}\n`;
  await writeJsonAtomic(path.join(snapshotsDir, file), snapshot);
  await writeJsonAtomic(latestPath, snapshot);

  manifest.snapshots.push({
    file,
    captured_at: capturedAt,
    source_updated_at: row.updated_at,
    state_hash_sha256: stateHash,
    bytes: Buffer.byteLength(snapshotText),
    label
  });
  const pruned = await rotateSnapshots(manifest, Date.parse(capturedAt));
  manifest.updated_at = capturedAt;
  manifest.retention = {
    recent: "all changed snapshots for 48 hours",
    daily: "one changed snapshot per UTC day through 30 days",
    monthly: "one changed snapshot per UTC month through 365 days"
  };
  await writeJsonAtomic(manifestPath, manifest);
  const status = {
    schema_version: 1,
    checked_at: capturedAt,
    result: "snapshot_created",
    latest_snapshot: file,
    latest_snapshot_at: capturedAt,
    state_hash_sha256: stateHash,
    snapshot_bytes: Buffer.byteLength(snapshotText),
    retained_snapshot_count: manifest.snapshots.length,
    pruned_snapshot_count: pruned
  };
  await writeJsonAtomic(statusPath, status);
  return { ...status, created: true, pruned };
}

export async function listBackups() {
  const manifest = await loadManifest();
  return [...manifest.snapshots].sort((a, b) => b.captured_at.localeCompare(a.captured_at));
}

export async function loadSnapshot(fileName) {
  const safeName = path.basename(fileName);
  if (safeName !== fileName || !safeName.endsWith(".json")) {
    throw new Error("Snapshot must be a filename from the backup manifest");
  }
  return validateSnapshot(await readJson(path.join(snapshotsDir, safeName), null));
}

export async function restoreSnapshot(snapshot, expectedUpdatedAt) {
  validateSnapshot(snapshot);
  const { config, row } = await fetchLiveState();
  const restoredState = {
    ...snapshot.state_json,
    __backups: Array.isArray(row.state_json?.__backups) ? row.state_json.__backups : []
  };
  const endpoint = new URL(`${config.url}/rest/v1/league_state`);
  endpoint.searchParams.set("id", "eq.1");
  endpoint.searchParams.set("updated_at", `eq.${expectedUpdatedAt}`);
  endpoint.searchParams.set("select", "id,updated_at");
  const response = await fetch(endpoint, {
    method: "PATCH",
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${config.key}`,
      "Content-Type": "application/json",
      Prefer: "return=representation",
      apikey: config.key
    },
    body: JSON.stringify({
      state_json: restoredState,
      updated_at: new Date().toISOString()
    }),
    signal: AbortSignal.timeout(20_000)
  });
  if (!response.ok) throw new Error(`Supabase restore failed with HTTP ${response.status}`);
  const rows = await response.json();
  if (!Array.isArray(rows) || rows.length !== 1) {
    throw new Error("Live data changed during restore; nothing was overwritten");
  }
  return rows[0];
}
