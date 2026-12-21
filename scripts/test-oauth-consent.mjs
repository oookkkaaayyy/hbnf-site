import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const source = await readFile(new URL("../oauth-consent.js", import.meta.url), "utf8");
function el() {
  return { hidden: true, disabled: false, value: "", textContent: "", attributes: {}, handlers: {},
    addEventListener(name, fn) { this.handlers[name] = fn; },
    setAttribute(name, value) { this.attributes[name] = value; } };
}
function harness({ session = null, details = { authorization_id: "auth-1", client: { name: "Local Roots" }, scopes: ["openid", "email"] } = {}, approve = { redirect_url: "https://localrootsdg.com/auth/callback?code=ok" }, deny = { redirect_url: "https://localrootsdg.com/auth/callback?error=access_denied" } = {}) {
  const ids = ["loginView", "consentView", "status", "loginForm", "email", "sendLink", "approve", "deny", "clientName", "scopeNames"];
  const elements = Object.fromEntries(ids.map((id) => [id, el()]));
  const calls = { otp: [], details: [], approve: [], deny: [] };
  const client = { auth: {
    getSession: async () => ({ data: { session }, error: null }),
    signInWithOtp: async (arg) => { calls.otp.push(arg); return { data: {}, error: null }; },
    oauth: {
      getAuthorizationDetails: async (id) => { calls.details.push(id); return { data: details, error: null }; },
      approveAuthorization: async (id) => { calls.approve.push(id); return { data: approve, error: null }; },
      denyAuthorization: async (id) => { calls.deny.push(id); return { data: deny, error: null }; },
    },
  } };
  const win = { location: { search: "?authorization_id=auth-1", href: "https://hbnightflyers.com/oauth-consent.html?authorization_id=auth-1" } };
  win.document = { getElementById: (id) => elements[id] };
  win.supabase = { createClient: () => client };
  win.APP_CONFIG = { SUPABASE_URL: "https://example.supabase.co", SUPABASE_ANON_KEY: "public-test-key" };
  vm.runInNewContext(source, { window: win, URLSearchParams, Promise });
  return { elements, calls, win };
}
const tick = () => new Promise((resolve) => setTimeout(resolve, 0));

const login = harness({});
await tick();
assert.equal(login.elements.loginView.hidden, false, "signed-out player sees email sign-in");
assert.equal(login.elements.consentView.hidden, true);
login.elements.email.value = "player@example.test";
login.elements.loginForm.handlers.submit({ preventDefault() {} });
await tick();
assert.equal(login.calls.otp[0].email, "player@example.test");
assert.equal(login.calls.otp[0].options.emailRedirectTo, login.win.location.href);
assert.match(login.elements.status.textContent, /Check your email/);

const consent = harness({ session: { user: { id: "user-1" } } });
await tick();
assert.equal(consent.elements.consentView.hidden, false, "signed-in player sees consent");
assert.equal(consent.elements.clientName.textContent, "Local Roots");
assert.equal(consent.elements.scopeNames.textContent, "openid, email");
consent.elements.approve.handlers.click();
await tick();
assert.deepEqual(consent.calls.approve, ["auth-1"]);
assert.equal(consent.win.location.href, "https://localrootsdg.com/auth/callback?code=ok");

const canceled = harness({ session: { user: { id: "user-1" } } });
await tick();
canceled.elements.deny.handlers.click();
await tick();
assert.deepEqual(canceled.calls.deny, ["auth-1"]);
assert.equal(canceled.win.location.href, "https://localrootsdg.com/auth/callback?error=access_denied");

const alreadyApproved = harness({ session: { user: { id: "user-1" } }, details: { redirect_url: "https://localrootsdg.com/auth/callback?code=reused" } });
await tick();
assert.equal(alreadyApproved.win.location.href, "https://localrootsdg.com/auth/callback?code=reused");

console.log("HBNF OAuth consent and persistent sign-in flow tests passed.");
