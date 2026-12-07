// Exercise the production Arcade poll functions with delayed/failing requests.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const source = fs.readFileSync(new URL('../site/arcade.js', import.meta.url), 'utf8');
const settle = () => new Promise(resolve => setImmediate(resolve));

function timers() {
  let id = 0;
  const pending = new Map();
  return {
    setTimeout(fn, ms) { const key = ++id; pending.set(key, {fn, ms}); return key; },
    clearTimeout(key) { pending.delete(key); },
    latest() { return [...pending.values()].at(-1); },
  };
}

function extract(start, end, bind) {
  const a = source.indexOf(start), b = source.indexOf(end, a);
  assert.ok(a >= 0 && b > a, `production function found: ${start}`);
  return source.slice(a, b) + `\nthis.pollRef=${bind};`;
}

async function cartPollChecks() {
  const clock = timers();
  let calls = 0, resolveRequest;
  const ctx = vm.createContext({
    L: null, AbortController, setTimeout: clock.setTimeout,
    clearTimeout: clock.clearTimeout, q: () => '/hbnf/g?o=st',
    fetch: () => { calls++; return new Promise(resolve => { resolveRequest = resolve; }); },
    fails: 0, link() {}, S: {}, draw() {}, console,
  });
  vm.runInContext(extract('var cartPollBusy=false;', '\nfunction h(t)', 'poll'), ctx);
  ctx.pollRef(); ctx.pollRef();
  assert.equal(calls, 1, 'cart status poll allows only one in-flight request');
  assert.equal(ctx.cartPollBusy, true);
  assert.equal(clock.latest().ms, 4500, 'cart poll timeout exceeds measured 2.24s route latency');
  resolveRequest({json: async () => ({s: 0})});
  await settle(); await settle();
  assert.equal(ctx.cartPollBusy, false);
  assert.equal(ctx.fails, 0);

  const failures = [new TypeError('offline'), new TypeError('offline')];
  const calls2 = [], links = [];
  const badCtx = vm.createContext({
    L: null, AbortController, setTimeout: clock.setTimeout,
    clearTimeout: clock.clearTimeout, q: () => '/hbnf/g?o=st',
    fetch: () => { calls2.push(1); return Promise.reject(failures.shift()); },
    fails: 0, links, link(value) { links.push(value); }, S: {}, draw() {}, console,
  });
  vm.runInContext(extract('var cartPollBusy=false;', '\nfunction h(t)', 'poll'), badCtx);
  badCtx.pollRef(); await settle(); await settle();
  assert.deepEqual(badCtx.links, [], 'one failed status request does not show Offline');
  badCtx.pollRef(); await settle(); await settle();
  assert.deepEqual(badCtx.links, [0], 'two consecutive failed requests show Offline');
}

async function bridgePollChecks() {
  const clock = timers();
  const replies = [
    () => Promise.reject(new TypeError('temporary timeout')),
    () => Promise.reject(new TypeError('temporary timeout')),
    () => Promise.resolve({ok: true, json: async () => ({c: [1,1], ids: [770301,770302], nav: false})}),
  ];
  let changes = 0;
  const ctx = vm.createContext({
    L: null, GBU: '/gb', GB: {on: true, c: [1,1], ids: [770301,770302]},
    GBN: {id: 1, boot: null, seq: 0, owned: false, busy: false, timer: 0, polling: false, misses: 0},
    AbortController, setTimeout: clock.setTimeout, clearTimeout: clock.clearTimeout,
    document: {hidden: false}, window: {__arcadeActive: true}, gbMenuVisible: () => true,
    gbChanged() { changes++; }, gbMenuRead() {},
    fetch: () => replies.shift()(),
  });
  vm.runInContext(extract('function gbPoll(){', '\nfunction gbChanged()', 'gbPoll'), ctx);
  ctx.pollRef(); await settle(); await settle();
  assert.equal(ctx.GB.on, true, 'one transient status failure preserves known controller state');
  assert.equal(ctx.GBN.misses, 1);
  assert.equal(clock.latest().ms, 120, 'menu status retries without the old one-second gap');
  clock.latest().fn(); await settle(); await settle();
  assert.equal(ctx.GB.on, false, 'two consecutive failed reads mark the bridge offline');
  assert.equal(ctx.GBN.misses, 2);
  assert.equal(changes, 1, 'UI updates once when the bridge is actually marked offline');
  assert.equal(clock.latest().ms, 120);
  clock.latest().fn(); await settle(); await settle(); await settle();
  assert.equal(ctx.GB.on, true, 'successful read restores the bridge');
  assert.equal(ctx.GBN.misses, 0);
  assert.equal(ctx.GB.c.join(','), '1,1');
  assert.equal(changes, 2, 'UI updates when the bridge recovers');
}

await cartPollChecks();
await bridgePollChecks();
console.log('PASS: production Arcade polling handles slow replies, single-flight cart status, transient failures, retry cadence, and controller-state recovery');
