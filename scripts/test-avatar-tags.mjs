// Player icons must carry the tag number on any page that only asks for an avatar (no profile opened, no setModel).
import fs from 'fs';
import assert from 'assert';
const drawn = [];
const el = () => ({ style: {}, setAttribute() {}, appendChild() {} });
const ctx = new Proxy({}, { get: (_, k) => (k.startsWith('create') ? () => ({ addColorStop() {} }) : () => {}), set: () => true });
globalThis.window = globalThis;
globalThis.document = { currentScript: null, head: el(), querySelectorAll: () => [], createElement: (t) => (t === 'canvas' ? { getContext: () => ctx, toDataURL: () => 'data:x' } : el()) };
globalThis.Image = class { set src(v) { this._s = v; setTimeout(() => this.onload && this.onload()); } };
globalThis.HBTagDigits = { draw: (x, tag) => drawn.push(tag) };
globalThis.HBStats = { load: () => Promise.resolve({ profiles: { Jason: { tag: 8 } } }) };
(0, eval)(fs.readFileSync(new URL('../mc_v3/site/stats/hbprofile.js', import.meta.url), 'utf8'));
globalThis.HBProfile.avatar('Jason');
await new Promise((r) => setTimeout(r, 20));
globalThis.HBProfile.avatar('Jason');
await new Promise((r) => setTimeout(r, 20));
globalThis.HBProfile.avatar('Jason');
assert.ok(drawn.includes('8'), 'tag number missing from player icon');
console.log('avatar tag numbers OK');
