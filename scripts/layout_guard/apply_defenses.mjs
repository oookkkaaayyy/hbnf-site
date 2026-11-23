#!/usr/bin/env node
/* Inserts/refreshes the shared structural-defense stylesheet inside pages that carry their own inline CSS.
   usage: node apply_defenses.mjs <css-file> <html-file>...   (idempotent; the block is delimited by lg-defenses markers) */
import fs from 'node:fs';
const [css, ...files] = process.argv.slice(2);
const body = fs.readFileSync(css, 'utf8').trim();
const block = `<style id="lg-defenses">/*lg-defenses:start*/\n${body}\n/*lg-defenses:end*/</style>`;
for (const f of files) {
  let s = fs.readFileSync(f, 'utf8');
  s = s.replace(/<style id="lg-defenses">[\s\S]*?<\/style>/, '');
  const i = s.lastIndexOf('</head>');
  if (i < 0) { console.error('no </head> in ' + f); continue; }
  s = s.slice(0, i) + block + '\n' + s.slice(i);
  fs.writeFileSync(f, s);
  console.log('defenses applied: ' + f);
}
