import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";

execFileSync("python3", ["mc_v3/games/worker.py"], { stdio: "pipe" });
const mod = await import(new URL("../mc_v3/games/dist/worker.js?handoff=" + Date.now(), import.meta.url));
const worker = mod.default;
const env = { PUSH_SECRET: "test-only-handoff-secret" };
const device = "dprofiledevice12345";
const source = "https://localrootsdg.com";
const target = "https://hbnightflyers.com";

const issue = await worker.fetch(new Request("https://hbnightflyers.com/arcade/handoff", {
  method: "POST",
  headers: { Origin: source, "Content-Type": "application/json" },
  body: JSON.stringify({ origin: target, device }),
}), env, { waitUntil() {} });
assert.equal(issue.status, 200);
const issued = await issue.json();
assert.match(issued.t, /^[A-Za-z0-9_-]{40,}$/);
assert.equal(issued.expires_in, 60);
assert.equal(issued.t.includes(device), false);

const redeem = await worker.fetch(new Request("https://hbnightflyers.com/arcade/handoff?t=" + encodeURIComponent(issued.t), {
  headers: { Origin: target },
}), env, { waitUntil() {} });
assert.equal(redeem.status, 200);
assert.deepEqual(await redeem.json(), { d: device });
assert.equal(redeem.headers.get("access-control-allow-origin"), target);

const sameOriginRedeem = await worker.fetch(new Request("https://hbnightflyers.com/arcade/handoff?t=" + encodeURIComponent(issued.t)), env, { waitUntil() {} });
assert.equal(sameOriginRedeem.status, 200, "same-origin HBNF redemption must not require an Origin header");
assert.deepEqual(await sameOriginRedeem.json(), { d: device });

const wrongOrigin = await worker.fetch(new Request("https://hbnightflyers.com/arcade/handoff?t=" + encodeURIComponent(issued.t), {
  headers: { Origin: "https://www.localrootsdg.com" },
}), env, { waitUntil() {} });
assert.equal(wrongOrigin.status, 400);

const badSource = await worker.fetch(new Request("https://hbnightflyers.com/arcade/handoff", {
  method: "POST",
  headers: { Origin: "https://example.com", "Content-Type": "application/json" },
  body: JSON.stringify({ origin: target, device }),
}), env, { waitUntil() {} });
assert.equal(badSource.status, 403);

console.log("Profile handoff worker tests passed.");
