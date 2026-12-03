#!/usr/bin/env node
// Proves the guard still catches the defect classes: builds a page with one seeded defect of each kind and requires every check to fire.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
const here = path.dirname(new URL(import.meta.url).pathname);
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lgself-'));
fs.writeFileSync(path.join(dir, 'index.html'), `<!doctype html><meta name=viewport content="width=device-width,initial-scale=1">
<style>html,body{margin:0;background:#111;color:#eee;font:16px Arial}div{margin:12px}button{width:120px;height:48px;font:16px Arial;margin:0;padding:0}</style>
<div style="position:relative;height:60px"><button style="position:absolute;left:0;top:0">One</button><span style="position:absolute;left:10px;top:14px">over the button</span></div>
<div style="width:60px;overflow:hidden;white-space:nowrap">clipped sentence that is far too long</div>
<div style="font-size:8px">tiny text here</div>
<div><button style="width:24px;height:24px">s</button></div>
<div style="display:flex"><button>Left</button><button>Right</button></div>
<div><button style="width:70px">Wrapping label text</button></div>
<div style="border:1px solid #eee;width:100px;height:40px"><div style="margin:0;width:200px;height:20px;background:#333"></div></div>
<div style="color:#222">low contrast words</div>
<div style="width:2000px;height:4px;background:#444"></div>`);
const out = path.join(dir, 'out');
const r = spawnSync(process.execPath, [path.join(here, 'guard.mjs'), '--site', 'selftest', '--viewport', 'iphone-390', '--no-large', '--no-shots', '--no-cache', '--out', out], { env: { ...process.env, GUARD_SELFTEST_ROOT: dir }, encoding: 'utf8' });
const found = new Set(JSON.parse(fs.readFileSync(path.join(out, 'report.json'), 'utf8')).issues.map((i) => i.check));
const want = ['text-overlap', 'text-clipped', 'small-text', 'tap-target', 'controls-touching', 'label-wraps', 'escapes-panel', 'low-contrast', 'horizontal-scroll'];
const missing = want.filter((w) => !found.has(w));
fs.rmSync(dir, { recursive: true, force: true });
console.log(missing.length || r.status !== 1 ? 'selftest FAILED, missing: ' + missing.join(', ') + ' (exit ' + r.status + ')' : 'selftest OK: ' + want.length + ' seeded defect classes caught');
process.exit(missing.length || r.status !== 1 ? 1 : 0);
