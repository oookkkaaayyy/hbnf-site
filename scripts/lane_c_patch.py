PM = 'PROJECT_MEMORY/'


def rd(p):
    return open(p, encoding='utf-8').read()


def wr(p, s):
    open(p, 'w', encoding='utf-8').write(s)


ENTRY = ('2026-11-29 05:15 PT | lane C | Local Roots audit and Layout Builder light guide route rebuild | '
         'local-roots PRs 386-392 merged (386 d400c6c, 387 56a8208, 388 4af4028, 389 a695ab5, 390 8b534c2, '
         '391 124e2b5, 392 11f7a85); hbnf-site studio_regress.mjs light guide checks | '
         'rollback: revert those squash commits | next: aspect-ratio, :has, :where iOS 12 fallbacks; owner review of guide routes')

p = 'scripts/layout_guard/studio_regress.mjs'
s = rd(p)
marker = "ok(errors.length === 0, 'page errors ' + errors.slice(0, 3));"
print('marker count', s.count(marker))
if s.count(marker) == 1:
    add = (
        "const LG = await device(); await LG.fill('#ptt', 'Regress layout');\n"
        "const lgDoc = async (a) => { const [pop] = await Promise.all([LG.context().waitForEvent('page'), LG.locator('[data-a=' + a + ']').first().click({ timeout: 5000 })]); await pop.waitForLoadState().catch(() => {}); await sleep(300); const r = await pop.evaluate(() => ({ back: document.querySelector('a.nb') ? document.querySelector('a.nb').getAttribute('href') : null, rows: [...document.querySelectorAll('table.g tr')].map((tr) => [...tr.children].map((c) => c.textContent.trim())) })); await pop.close(); return r; };\n"
        "const lgNames = (r) => r.rows.map((x) => x[2] || '').filter((x) => /^(PAD|BASKET) /.test(x));\n"
        "const g1 = await lgDoc('plg1'), g2 = await lgDoc('plg2');\n"
        "ok(g1.back === '/hbnf-holes/studio/' && g2.back === '/hbnf-holes/studio/', 'opened light guides link back to the builder');\n"
        "ok(lgNames(g1).length > 0 && JSON.stringify(lgNames(g1).sort()) === JSON.stringify(lgNames(g2).sort()), 'two-person light guide places every light exactly once');\n"
        "const lgFt = (r) => r.rows.reduce((t, x) => t + (parseInt(String(x[3] || '').replace(/[^0-9]/g, ''), 10) || 0), 0);\n"
        "ok(lgFt(g1) > 0 && lgFt(g1) < 6000, 'one-person light route stays on the walking graph and under 6000 ft of legs');\n")
    wr(p, s.replace(marker, add + marker))

p = PM + 'course_geometry/LAYOUT_PLANNING_PROTOCOL.md'
s = rd(p)
wr(p, s.rstrip('\n') + '\n\n## Light route rule (Andrew 2026-11-29)\n\nTrigger: any light-placement guide. Rule: the recommended route is computed on the walking graph (not straight lines), starts and ends at the parking lot, treats the round play order as the baseline, and replaces it with an optimized tour only when that tour is at least 15% faster; two-person splits use the same comparison. Pass condition: studio_regress.mjs light guide checks (Back link, exact one-time coverage, leg total bound). Superseded: straight-line open-path optimizer in studio.js lightPlan.\n')

p = PM + 'DECISIONS.md'
wr(p, rd(p).rstrip('\n') + '\n\n- ' + ENTRY.replace(' | next:', ' | Andrew 2026-11-29 03:31 and 03:36 PT: light placement guide route was nonsense; no way back from guide files on iPhone | next:') + '\n')
p = PM + 'SESSION_LOG.md'
wr(p, rd(p).rstrip('\n') + '\n\n- ' + ENTRY + '\n')
p = PM + 'INVENTORY.md'
wr(p, rd(p).rstrip('\n') + '\n\n- local-roots app/src/audit-fixes.css and app/src/ios12-fallbacks.css (imported in main.tsx, 2026-11-29); studio CSP hash for the inline flex-gap script in app/public/_headers.\n')
p = PM + 'LEDGER.md'
s = rd(p)
i = s.index('\n## ')
blk = '\n## 2026-11-29 Lane C Local Roots audit, Layout Builder light guide route (DONE)\n- Guard clean on all LR pages (production) and the Layout Builder (isolated data); studio_regress passes. iOS 12 fallbacks for clamp, min, max and inset in place; :has, :where and aspect-ratio on legacy pieces remain. Light guide routes now use walking-graph times, return to the lot, and keep play order unless an optimized tour is 15% faster; opened guides have a Back link. Detail: LANE_C_LR_20261129.md.\n'
wr(p, s[:i] + blk + s[i:])
p = PM + 'LANE_C_LR_20261129.md'
s = rd(p)
print('leftovers count', s.count('## Leftovers'))
add2 = '## Later 2026-11-29\n- PR 391: weather text line-heights, .dd-img padding fallback when aspect-ratio is unsupported.\n- PR 392: Layout Builder light guide routes rebuilt (walking graph, loop to lot, play order baseline with 15% rule, two-person split compared the same way) and a Back link in opened guides. Studio regressions extended in hbnf-site studio_regress.mjs.\n\n'
if '## Leftovers' in s:
    s = s.replace('## Leftovers', add2 + '## Leftovers')
else:
    s = s.rstrip('\n') + '\n\n' + add2
wr(p, s)
print('ok')
