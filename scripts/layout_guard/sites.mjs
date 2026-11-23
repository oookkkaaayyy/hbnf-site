import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as mc from './mocks/mc.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
export const REPO = path.resolve(here, '../..');
export const SIB = path.resolve(REPO, '..');
const ALL_MC = mc.scenarioNames;
const mcReady = "document.querySelector('#conn.good,#st.good')";
// A page entry: { path, name, scenarios, steps, ready }   steps: [{name, click, close} | {name, clickEach}]
// (clicks open sheets / tabs so those states are checked too)
export const SITES = {
  mc: {
    id: 'mc', root: path.join(REPO, 'mc_v3/site'), mount: '/mission-control-local/', handler: mc.handler, ready: mcReady,
    pages: [
      { path: 'index.html', name: 'dashboard', scenarios: ALL_MC, steps: [{ name: 'base' }, { name: 'more', click: '#advBtn', scope: '.sheet.open .sp', close: '.sx' }, { name: 'text', click: '#txBtn', scope: '.sheet.open .sp', close: '.sx' }, { name: 'round', click: '#rdBtn', scope: '.sheet.open .sp', close: '.sx' }] },
      { path: 'messages.html', name: 'messages', scenarios: ['live', 'none'], steps: [{ name: 'base' }, { name: 'tab', clickEach: '.tabs .t' }] },
      { path: 'play/index.html', name: 'arcade', scenarios: ['live', 'nocart'], steps: [{ name: 'gate' }, { name: 'pick', actions: [{ fill: '#gi', value: 'Maximiliano Fernandez' }, { press: 'Enter' }, { wait: 600 }] }, { name: 'leaderboard', actions: [{ click: '#lbb' }, { wait: 600 }] }] },
      { path: 'guest/index.html', name: 'guest', scenarios: ['live', 'nocart'], steps: [{ name: 'base' }, { name: 'tab', clickEach: '.tabs .t' }] },
      { path: 'stats/index.html', name: 'stats', scenarios: ['live', 'nointernet'], steps: [{ name: 'base' }, { name: 'hub', clickEach: 'button[data-h]' }, { name: 'tab', clickEach: 'button[data-t]' }] },
      { path: 'admin/index.html', name: 'admin', scenarios: ['live'] },
      { path: 'classic.html', name: 'classic-redirect', scenarios: ['live'], noLarge: true },
      { path: 'games.html', name: 'games-redirect', scenarios: ['live'], noLarge: true },
      { path: 'v2/index.html', name: 'v2-redirect', scenarios: ['live'], noLarge: true },
    ],
  },
};
