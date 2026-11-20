// Exports the DEPLOYED code and routing of every worker behind hbnightflyers.com into ./live-backup.
// Uses the Cloudflare "Get Worker Version" API (include=modules), which returns the exact deployed code.
// Env: CLOUDFLARE_API_TOKEN, CLOUDFLARE_ACCOUNT_ID, optional ZONE_ID. Optional arg: --fixture file.json (offline test).
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { join } from "node:path";

const OUT = "live-backup";
const acct = process.env.CLOUDFLARE_ACCOUNT_ID || "e3bc6b78f1104fa0c2a01245084594cf";
const zone = process.env.ZONE_ID || "f126298df13dcb1d8b58b62b47f52a20";
const fixtureIdx = process.argv.indexOf("--fixture");
const fixture = fixtureIdx > 0 ? JSON.parse(readFileSync(process.argv[fixtureIdx + 1], "utf8")) : null;

async function cf(path, query = "") {
  if (fixture) { const r = fixture[path]; if (r === undefined) throw new Error("fixture missing " + path); return r; }
  const res = await fetch(`https://api.cloudflare.com/client/v4${path}${query}`, { headers: { Authorization: `Bearer ${process.env.CLOUDFLARE_API_TOKEN}` } });
  const j = await res.json();
  if (!j.success) throw new Error(`${path}: ${JSON.stringify(j.errors)}`);
  return j.result;
}
export function moduleText(m) {
  if (m.content_base64) return Buffer.from(m.content_base64, "base64");
  if (typeof m.content === "string") return Buffer.from(m.content, "utf8");
  throw new Error("module without content: " + m.name);
}
async function backupWorker(name, workers) {
  const w = workers.find((x) => x.name === name);
  if (!w) return { name, error: "worker not found" };
  const deps = await cf(`/accounts/${acct}/workers/scripts/${name}/deployments`);
  const active = deps.deployments[0].versions;
  const dir = join(OUT, name);
  mkdirSync(dir, { recursive: true });
  const info = { name, active, versions: [] };
  for (const { version_id, percentage } of active) {
    const v = await cf(`/accounts/${acct}/workers/workers/${w.id}/versions/${version_id}`, "?include=modules");
    const vdir = join(dir, version_id);
    mkdirSync(vdir, { recursive: true });
    for (const m of v.modules || []) writeFileSync(join(vdir, m.name), moduleText(m));
    const meta = { version_id, percentage, number: v.number, created_on: v.created_on, main_module: v.main_module, compatibility_date: v.compatibility_date, compatibility_flags: v.compatibility_flags, assets: v.assets, bindings: (v.bindings || []).map((b) => ({ name: b.name, type: b.type, ...(b.type === "plain_text" ? { text: b.text } : {}), ...(b.service ? { service: b.service } : {}) })) };
    writeFileSync(join(vdir, "version.json"), JSON.stringify(meta, null, 2) + "\n");
    info.versions.push({ version_id, modules: (v.modules || []).map((m) => m.name) });
  }
  return info;
}
const workers = await cf(`/accounts/${acct}/workers/workers`);
const soft = async (path) => { try { return await cf(path); } catch (e) { console.log("skipped (no token access):", path); return []; } };
const routes = await soft(`/zones/${zone}/workers/routes`);
const domains = await soft(`/accounts/${acct}/workers/domains`);
const names = [...new Set([...routes.map((r) => r.script), ...domains.filter((d) => d.zone_id === zone).map((d) => d.service), "hbnf", ...workers.map((w) => w.name).filter((n) => n.startsWith("hbnf"))])].filter(Boolean);
mkdirSync(OUT, { recursive: true });
const result = [];
for (const n of names) { try { result.push(await backupWorker(n, workers)); } catch (e) { result.push({ name: n, error: String(e.message || e) }); } }
const state = { snapshot_utc: new Date().toISOString(), routes: routes.map((r) => ({ pattern: r.pattern, script: r.script })), domains: domains.filter((d) => d.zone_id === zone).map((d) => ({ hostname: d.hostname, service: d.service })), workers: result };
writeFileSync(join(OUT, "STATE.json"), JSON.stringify(state, null, 2) + "\n");
console.log(JSON.stringify(state.workers.map((w) => ({ name: w.name, active: w.active?.map((a) => a.version_id), error: w.error })), null, 1));
