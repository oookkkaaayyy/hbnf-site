import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as mc from './mocks/mc.mjs';
import * as arc from './mocks/arcade.mjs';
import * as hb from './mocks/hbnf.mjs';
import * as live from './mocks/live.mjs';
import * as studio from './mocks/studio.mjs';
import * as owner from './mocks/owner.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
export const REPO = path.resolve(here, '../..');
export const SIB = path.resolve(REPO, '..');
const ALL_MC = mc.scenarioNames;
// Two Bluetooth controllers, faked through navigator.getGamepads (standard mapping, button 0 pressed then released).
const pads = [{ eval: "(function(){var P=[0,1].map(function(i){return{index:i,id:'Stadia Controller',connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},function(){return{pressed:false,value:0}})}});navigator.getGamepads=function(){return P};window.__gp=P;P.forEach(function(g){var e=new Event('gamepadconnected');e.gamepad=g;window.dispatchEvent(e)})})()" }, { wait: 100 },
  { eval: "__gp[0].buttons[0]={pressed:true,value:1}" }, { wait: 120 }, { eval: "__gp[0].buttons[0]={pressed:false,value:0}" }, { wait: 120 },
  { eval: "__gp[1].buttons[0]={pressed:true,value:1}" }, { wait: 120 }, { eval: "__gp[1].buttons[0]={pressed:false,value:0}" }, { wait: 200 }];
const mcReady = "document.querySelector('#conn.good,#st.good')";
// A page entry: { path, name, scenarios, steps, ready }   steps: [{name, click, close} | {name, clickEach}]
// (clicks open sheets / tabs so those states are checked too)
export const SITES = {
  mc: {
    mustBeDark: true,
    id: 'mc', root: path.join(REPO, 'mc_v3/site'), mount: '/mission-control-local/', handler: mc.handler, ready: mcReady,
    pages: [
      { path: 'index.html', name: 'dashboard', fit: true, scenarios: [...ALL_MC, 'named'], steps: [{ name: 'base' }, { name: 'more', click: '#advBtn', scope: '.sheet.open .sp', close: '.sx' }, { name: 'text', click: '#txBtn', scope: '.sheet.open .sp', close: '.sx' }] },
      { path: 'round/index.html', name: 'round', scenarios: ['live', 'rounddone', 'named', 'none'], steps: [{ name: 'base' }, { name: 'quick-start', only: ['none'], actions: [{ click: '.qr-toggle' }] }, { name: 'map-full', click: '.hmp-ex:not(.hmp-ed)', scope: '.hmp.full', close: '.hmp-ex:not(.hmp-ed)' }, { name: 'map-hole', scope: '.hmp.full', actions: [{ click: '.hmp-ex:not(.hmp-ed)' }, { wait: 900 }, { click: '.hmp-c:nth-child(4)' }, { wait: 500 }], close: '.hmp-ex:not(.hmp-ed)' }] },
      { path: 'messages.html', name: 'messages', scenarios: ['live', 'none'], steps: [{ name: 'base' }, { name: 'tab', clickEach: '.tabs .t' }] },
      { path: 'play/index.html', name: 'arcade', scenarios: ['live', 'nocart'], steps: [{ name: 'gate' }, { name: 'pick', actions: [{ click: '#wc' }, { wait: 600 }] }, { name: 'leaderboard', actions: [{ click: '.hbmp-x' }, { click: '#lbb' }, { wait: 600 }] }, { name: 'launch', actions: [{ click: '#lbk' }, { wait: 400 }, { click: '.cab[data-k="putt"]' }, { wait: 900 }] }] },
      { path: 'play/index.html', name: 'arcade-controllers', scenarios: ['live'], steps: [{ name: 'menu', actions: pads }, { name: 'launch', actions: [{ click: '.cab[data-k="tetris"]' }, { wait: 900 }] }] },
      { path: 'play/index.html', name: 'arcade-cartguide', scenarios: ['live'], steps: [{ name: 'closed', actions: [{ eval: "if(getComputedStyle(document.getElementById('gdS')).display!=='none')throw Error('Cart guide visible while closed')" }] }, { name: 'status', scope: '#gdS', actions: [{ click: '#gdB' }, { wait: 2800 }, { eval: "if(getComputedStyle(document.getElementById('gdS')).display==='none'||document.querySelectorAll('#gdL .r').length!==5)throw Error('Cart guide failed to open or show five rows')" }] }, { name: 'closed-again', actions: [{ click: '#gdS .sx' }, { eval: "if(getComputedStyle(document.getElementById('gdS')).display!=='none')throw Error('Cart guide failed to close')" }] }] },
      { path: 'index.html', name: 'dashboard-cartguide', scenarios: ['live'], steps: [{ name: 'closed', scope: '#gdB', actions: [{ eval: "if(getComputedStyle(document.getElementById('gdS')).display!=='none')throw Error('Cart guide visible while closed')" }] }, { name: 'status', scope: '#gdS', actions: [{ click: '#gdB' }, { wait: 2800 }, { eval: "if(getComputedStyle(document.getElementById('gdS')).display==='none'||document.querySelectorAll('#gdL .r').length!==5)throw Error('Cart guide failed to open or show five rows')" }] }, { name: 'closed-again', scope: '#gdB', actions: [{ click: '#gdS .sx' }, { eval: "if(getComputedStyle(document.getElementById('gdS')).display!=='none')throw Error('Cart guide failed to close')" }] }] },
      { path: 'play/index.html', name: 'arcade-gamebridge', scenarios: ['live'], steps: [{ name: 'menu', actions: [{ wait: 600 }] }, { name: 'launch-2p', actions: [{ click: '.cab[data-k="tetris"]' }, { wait: 900 }] }, { name: 'launch-cpu', actions: [{ click: '#pop [data-x]' }, { wait: 300 }, { click: '.cab[data-k="pong"]' }, { wait: 900 }] }, { name: 'launch-solo-game', actions: [{ click: '#pop [data-x]' }, { wait: 300 }, { click: '.cab[data-k="racer"]' }, { wait: 900 }] }] },
      { path: 'admin/index.html', name: 'admin-nokey', scenarios: ['live'] },
      { path: 'admin/index.html', query: '?guardkey=1', name: 'admin', scenarios: ['live', 'nointernet'] },
      { path: 'classic.html', name: 'classic-redirect', scenarios: ['live'], noLarge: true },
      { path: 'games.html', name: 'games-redirect', scenarios: ['live'], noLarge: true },
      { path: 'v2/index.html', name: 'v2-redirect', scenarios: ['live'], noLarge: true },
    ],
  },
};

// Phone arcade (worker hbnf-arcade). Build first: python3 mc_v3/games/worker.py
const play = (k) => [{ click: `.cab[data-k="${k}"]` }, { wait: 400 }, { click: '.cabpop [data-pm=play]' }, { wait: 1200 }];
SITES.arcade = {
  id: 'arcade', optional: true, mustBeDark: true, root: path.join(REPO, 'mc_v3/games/dist/public'), mount: '/', handler: arc.handler, ready: "!!document.querySelector('.cabs')",
  pages: [{ path: 'arcade/index.html', name: 'phone-arcade', scenarios: arc.scenarioNames, steps: [{ name: 'menu' },
    { name: 'leaderboard', actions: [{ click: '#lbb' }, { wait: 900 }, { click: '#lbk' }] },
    { name: 'countdown', actions: play('snake') }, { name: 'playing', actions: [{ wait: 2600 }] },
    { name: 'over', actions: [{ wait: 100 }] }] },
    { path: 'arcade/index.html', name: 'controllers', scenarios: arc.scenarioNames.slice(0, 2), steps: [{ name: 'menu', actions: pads },
      { name: 'launch', actions: [{ click: '.cab[data-k="tetris"]' }, { wait: 800 }] }, { name: 'ready', actions: [{ click: '.cabpop [data-pm=two]' }, { wait: 1200 }] }] },
    { path: 'arcade/index.html', name: 'sites-popup', scenarios: arc.scenarioNames.slice(0, 1), steps: [{ name: 'sites', actions: [{ click: '.hbms-b' }, { wait: 500 }] }] },
    { path: 'arcade/index.html', name: 'cabinet', scenarios: arc.scenarioNames, steps: [{ name: 'launch', actions: [{ click: '.cab[data-k="racer"]' }, { wait: 900 }] }] },
    { path: 'arcade/index.html', name: 'guide-snake', scenarios: ['long'], steps: [{ name: 'launch', actions: [{ eval: "localStorage.setItem('hbstar',JSON.stringify(['Bartholomew W','Maximiliano Fern','Jason']))" }, { click: '.cab[data-k="snake"]' }, { wait: 900 }] }] },
    { path: 'arcade/index.html', name: 'guide-putt', scenarios: ['long'], steps: [{ name: 'launch', actions: [{ eval: "localStorage.setItem('hbstar',JSON.stringify(['Bartholomew W','Maximiliano Fern','Jason']))" }, { click: '.cab[data-k="putt"]' }, { wait: 900 }] }] },
    { path: 'arcade/index.html', name: 'guide-lander', scenarios: ['long'], steps: [{ name: 'launch', actions: [{ eval: "localStorage.setItem('hbstar',JSON.stringify(['Bartholomew W','Maximiliano Fern','Jason']))" }, { click: '.cab[data-k="lander"]' }, { wait: 900 }] }] },
    { path: 'arcade/index.html', name: 'guide-frogger', scenarios: ['long'], steps: [{ name: 'launch', actions: [{ eval: "localStorage.setItem('hbstar',JSON.stringify(['Bartholomew W','Maximiliano Fern','Jason']))" }, { click: '.cab[data-k="frogger"]' }, { wait: 900 }] }] },
    { path: 'arcade/index.html', name: 'guide-breakout', scenarios: ['long'], steps: [{ name: 'launch', actions: [{ eval: "localStorage.setItem('hbstar',JSON.stringify(['Bartholomew W','Maximiliano Fern','Jason']))" }, { click: '.cab[data-k="breakout"]' }, { wait: 900 }] }] },
    { path: 'arcade/index.html', name: 'guide-four', scenarios: ['long'], steps: [{ name: 'launch', actions: [{ eval: "localStorage.setItem('hbstar',JSON.stringify(['Bartholomew W','Maximiliano Fern','Jason']))" }, { click: '.cab[data-k="four"]' }, { wait: 900 }] }] },
    { path: 'arcade/index.html', name: 'guide-pong', scenarios: ['long'], steps: [{ name: 'launch', actions: [{ eval: "localStorage.setItem('hbstar',JSON.stringify(['Bartholomew W','Maximiliano Fern','Jason']))" }, { click: '.cab[data-k="pong"]' }, { wait: 900 }] }] },
    { path: 'arcade/index.html', name: 'guide-tetris', scenarios: ['long'], steps: [{ name: 'launch', actions: [{ eval: "localStorage.setItem('hbstar',JSON.stringify(['Bartholomew W','Maximiliano Fern','Jason']))" }, { click: '.cab[data-k="tetris"]' }, { wait: 900 }] }] },
    { path: 'arcade/index.html', name: 'guide-invaders', scenarios: ['long'], steps: [{ name: 'launch', actions: [{ eval: "localStorage.setItem('hbstar',JSON.stringify(['Bartholomew W','Maximiliano Fern','Jason']))" }, { click: '.cab[data-k="invaders"]' }, { wait: 900 }] }] },
    { path: 'arcade/index.html', name: 'guide-maze', scenarios: ['long'], steps: [{ name: 'launch', actions: [{ eval: "localStorage.setItem('hbstar',JSON.stringify(['Bartholomew W','Maximiliano Fern','Jason']))" }, { click: '.cab[data-k="maze"]' }, { wait: 900 }] }] },
    { path: 'arcade/index.html', name: 'guide-racer', scenarios: ['long'], steps: [{ name: 'launch', actions: [{ eval: "localStorage.setItem('hbstar',JSON.stringify(['Bartholomew W','Maximiliano Fern','Jason']))" }, { click: '.cab[data-k="racer"]' }, { wait: 900 }] }] },
    { path: 'arcade/index.html', name: 'guide-flappy', scenarios: ['long'], steps: [{ name: 'launch', actions: [{ eval: "localStorage.setItem('hbstar',JSON.stringify(['Bartholomew W','Maximiliano Fern','Jason']))" }, { click: '.cab[data-k="flappy"]' }, { wait: 900 }] }] },
    { path: 'arcade/index.html', name: 'guide-dino', scenarios: ['long'], steps: [{ name: 'launch', actions: [{ eval: "localStorage.setItem('hbstar',JSON.stringify(['Bartholomew W','Maximiliano Fern','Jason']))" }, { click: '.cab[data-k="dino"]' }, { wait: 900 }] }] },
    { path: 'arcade/index.html', name: 'guide-tron', scenarios: ['long'], steps: [{ name: 'launch', actions: [{ eval: "localStorage.setItem('hbstar',JSON.stringify(['Bartholomew W','Maximiliano Fern','Jason']))" }, { click: '.cab[data-k="tron"]' }, { wait: 900 }] }] },
    { path: 'arcade/index.html', name: 'guide-hockey', scenarios: ['long'], steps: [{ name: 'launch', actions: [{ eval: "localStorage.setItem('hbstar',JSON.stringify(['Bartholomew W','Maximiliano Fern','Jason']))" }, { click: '.cab[data-k="hockey"]' }, { wait: 900 }] }] },
    { path: 'arcade/index.html', name: 'ready', scenarios: ['named'], steps: [{ name: 'ready', actions: [{ click: '#chb' }, { wait: 900 }, { click: '#chnew' }, { wait: 900 }, { click: '#oany' }, { wait: 500 }, { click: '[data-g="putt"]' }, { wait: 500 }] }] },
    { path: 'arcade/index.html', name: 'challenges', scenarios: arc.scenarioNames, steps: [{ name: 'list', actions: [{ click: '#chb' }, { wait: 900 }] }] },
    { path: 'arcade/index.html', name: 'challenge-new', scenarios: arc.scenarioNames.filter((n) => n !== 'guest'), steps: [{ name: 'opponent', actions: [{ click: '#chb' }, { wait: 900 }, { click: '#chnew' }, { wait: 900 }] }, { name: 'game', actions: [{ click: '#oany' }, { wait: 500 }] }] },
    { path: 'arcade/index.html', name: 'pad-tetris', scenarios: arc.scenarioNames.slice(0, 1), steps: [{ name: 'playing', actions: [...play('tetris'), { wait: 3200 }] }] },
    { path: 'arcade/index.html', name: 'pad-pong', scenarios: arc.scenarioNames.slice(0, 1), steps: [{ name: 'playing', actions: [...play('pong'), { wait: 3200 }] }] },
    { path: 'arcade/index.html', name: 'pad-breakout-serve', scenarios: arc.scenarioNames.slice(0, 1), steps: [{ name: 'playing', actions: [...play('breakout'), { wait: 5000 }] }] },
    { path: 'arcade/index.html', name: 'pause-sheet', scenarios: arc.scenarioNames.slice(0, 1), steps: [{ name: 'paused', actions: [...play('snake'), { wait: 3200 }, { click: '#qx' }, { wait: 400 }] }] },
    { path: 'arcade/index.html', name: 'pad-flappy', scenarios: arc.scenarioNames.slice(0, 1), steps: [{ name: 'playing', actions: [...play('flappy'), { wait: 3200 }] }] },
    { path: 'arcade/index.html', name: 'pad-racer', scenarios: arc.scenarioNames.slice(0, 1), steps: [{ name: 'playing', actions: [...play('racer'), { wait: 3200 }] }] },
    { path: 'arcade/index.html', name: 'pad-maze', scenarios: arc.scenarioNames.slice(0, 1), steps: [{ name: 'playing', actions: [...play('maze'), { wait: 3200 }] }] },
    { path: 'arcade/index.html', name: 'pad-four', scenarios: arc.scenarioNames.slice(0, 1), steps: [{ name: 'playing', actions: [...play('four'), { wait: 3200 }] }] },
    { path: 'arcade/index.html', name: 'pad-dino', scenarios: arc.scenarioNames.slice(0, 1), steps: [{ name: 'playing', actions: [...play('dino'), { wait: 3200 }] }] },
    { path: 'arcade/index.html', name: 'pad-tron', scenarios: arc.scenarioNames.slice(0, 1), steps: [{ name: 'playing', actions: [...play('tron'), { wait: 3200 }] }] },
    { path: 'arcade/index.html', name: 'pad-hockey', scenarios: arc.scenarioNames.slice(0, 1), steps: [{ name: 'playing', actions: [...play('hockey'), { wait: 3200 }] }] },
    { path: 'arcade/index.html', name: 'pad-putt', scenarios: arc.scenarioNames.slice(0, 1), steps: [{ name: 'playing', actions: [...play('putt'), { wait: 3200 }] }] },
    { path: 'arcade/index.html', name: 'pad-lander', scenarios: arc.scenarioNames.slice(0, 1), steps: [{ name: 'playing', actions: [...play('lander'), { wait: 3200 }] }] },
    { path: 'arcade/index.html', name: 'picker', scenarios: arc.scenarioNames.slice(0, 1), steps: [{ name: 'picker', actions: [{ eval: 'window.HBMe.pick()' }, { wait: 700 }] }] }],
};

// HBNF public site (repo root pages). Served from the repo; league_state comes from fixtures/league_state.json.
SITES.hbnf = {
  id: 'hbnf', optional: true, root: REPO, mount: '/', handler: hb.handler, settle: 900,
  pages: [
    { path: 'index.html', name: 'home', scenarios: ['live', 'empty'] },
    { path: 'oauth-consent.html', query: '?authorization_id=layout-guard', name: 'oauth-login', scenarios: ['live'] },
    { path: 'player-account.html', name: 'player-account', scenarios: ['live'] },
    { path: 'glow.html', name: 'glow', scenarios: ['live', 'empty'], steps: [{ name: 'base' }, { name: 'page', clickEach: 'button[data-page]' }] },
    { path: 'skins.html', name: 'skins', scenarios: ['live', 'empty'], steps: [{ name: 'base' }, { name: 'page', clickEach: 'button[data-page]' }] },
    { path: 'skills.html', name: 'skills', scenarios: ['live'] },
    { path: 'random.html', name: 'random', scenarios: ['live'] },
    { path: 'admin.html', name: 'admin', scenarios: ['live'] },
    { path: 'tag-challenge.html', name: 'tag-challenge', scenarios: ['live'], steps: [{ name: 'base' }, { name: 'page', clickEach: 'button[data-page]' }] },
  ],
};

// Local Roots + Dyed & Unattached: the React app is built by the local-roots repo, so this site runs against a deployed URL
// (production by default; pass --base-url https://<branch>.local-roots.pages.dev/ to check a Cloudflare Pages preview before merging).
const LRP = (p, name, extra = {}) => ({ path: p, name, scenarios: ['live'], ...extra });
SITES.lr = {
  id: 'lr', base: 'https://localrootsdg.com/', handler: live.handler, optional: true, settle: 1500,
  pages: [LRP('', 'home'), LRP('events', 'events'), LRP('hb-night-flyers', 'hbnf'), LRP('weather', 'weather'), LRP('hbnf-season/', 'season'), LRP('hbnf-holes/', 'holes'), LRP('hbnf-holes/studio/', 'studio', { steps: [{ name: 'base' }, { name: 'stats', click: '[data-a=more]', scope: '#pop' }, { name: 'stats-off', click: '#popb [data-a=back]' }, { name: 'print', click: '[data-a=pm]' }, { name: 'print-off', click: '[data-a=pm]' }, { name: 'more-menu', click: '#more', scope: '#menu', close: '#more' }, { name: 'map-key', click: '#layb', scope: '#lay', close: '#layb' }, { name: 'hole', click: '[data-i="2"]' }, { name: 'inline-preview', actions: [{ select: '#ibsk', index: 1 }] }, { name: 'inline-edit', click: '[data-it=edit]' }, { name: 'auto-home', click: '#layoutTab' }, { name: 'auto', click: '#auto', scope: '#pop' }, { name: 'built', click: '[data-ag=easier]' }, { name: 'starts', click: '[data-a=starts]', scope: '#pop' }, { name: 'starts-3', click: '[data-sn="3"]', scope: '#pop' }, { name: 'starts-close', click: '#popb [data-a=back]' }, { name: 'course', click: '#pinsBtn' }, { name: 'bsk', click: '[data-tk=bsk]' }, { name: 'pin', click: '#sheet [data-t]', optional: true }, { name: 'pinback', click: '#sheet [data-a=list]', optional: true }, { name: 'marks', actions: [{ click: '#pinsBtn' }, { select: '#pfs', value: 'marks' }] }, { name: 'newpt', actions: [{ click: '#pinsBtn' }, { select: '#pfs', value: 'new' }] }, { name: 'sugg', actions: [{ click: '#pinsBtn' }, { select: '#pfs', value: 'sugg' }] }, { name: 'dups', actions: [{ click: '#pinsBtn' }, { select: '#pfs', value: 'dup' }] }, { name: 'dups-keep', click: '[data-dk=a]', optional: true }, { name: 'retired', actions: [{ click: '#pinsBtn' }, { select: '#pfs', value: 'ret' }] }, { name: 'layoutback', click: '#layoutTab' }, { name: 'new-menu', click: '[data-a=newl]', scope: '#pop' }, { name: 'newl', click: '[data-a=blank]' }, { name: 'newl-pick', click: '[data-bt=pick]' }, { name: 'newpad', click: '[data-a=newpad]' }, { name: 'hist', click: '#histBtn' }, { name: 'histdetail', click: '#sheet [data-h]' }, { name: 'quick', click: '#quickBtn' }, { name: 'quick-addhole', click: '[data-a=addhole]', optional: true }, { name: 'quickback', click: '#layoutTab' }] }),
    LRP('dyed-and-unattached', 'du'), LRP('dyed-and-unattached/stencil', 'du-stencil'), LRP('events/hbnf-glow-2026-07-18', 'event-detail')],
};

// Layout Builder served from the local-roots checkout with isolated data (STUDIO_ROOT overrides the path).
// Live public home Stats sections (former /standings and /live). Run after an hbnf-edge or hbmore.js change: --site hbstats
SITES.hbstats = { id: 'hbstats', base: 'https://hbnightflyers.com/', ignoreConsole: 'cart-control\\.hbnightflyers\\.com:9443|ERR_CONNECTION_RESET', /* cart is reachable only near the cart */ handler: live.handler, optional: true, settle: 4000,
  pages: [LRP('#stats', 'stats', { steps: [{ name: 'base' }, { name: 'section', clickEach: '#hbx [data-hbx]' }] })] };
SITES.studio = { id: 'studio', optional: true, root: process.env.STUDIO_ROOT || path.join(SIB, 'local-roots/app/public'), mount: '/', handler: studio.handler, settle: 1500,
  pages: [{ ...SITES.lr.pages.find((p) => p.name === 'studio'), path: 'hbnf-holes/studio/index.html' }] };

// Disc Dye Optical Path Studio preview (separate repo oookkkaaayyy/hbnf-disc-dye-preview, static dist/). Run with
// DYE_ROOT=/path/to/hbnf-disc-dye-preview/dist  node scripts/layout_guard/guard.mjs --site dye
SITES.dye = {
  id: 'dye', root: process.env.DYE_ROOT || '/home/claude/hbnf-disc-dye-preview/dist', mount: '/', handler: live.handler, settle: 900, optional: true,
  pages: [{ path: 'index.html', name: 'studio', scenarios: ['live'], steps: [
    { name: 'layers' },
    { name: 'tab', clickEach: '#tabs button' },
    { name: 'tab-disc-champion', actions: [{ click: '#tabs button[data-t=disc]' }, { click: 'button[data-act=plastic][data-id=champion]' }, { click: 'button[data-act=light][data-id=back]' }] },
    { name: 'add-menu', actions: [{ click: '#tabs button[data-t=layers]' }, { click: 'button[data-act=addtoggle]' }] },
    { name: 'add-ice', actions: [{ click: 'button[data-act=addlayer][data-t=ice]' }] },
    { name: 'picker', actions: [{ click: 'button[data-act=dyeadd]' }], scope: '#sheet', close: '#px' },
  ] }],
};

// What hbnightflyers.com actually serves (live-snapshot/ is the recorded live asset set; the repo-root pages are NOT what is deployed).
// Fixes for these pages are committed to live-snapshot/ and are "ready, not deployed" until the owner deploys the worker.
SITES.hblive = {
  id: 'hblive', ignoreConsole: 'Cloud baseline unavailable', fallback: 'https://hbnightflyers.com', root: path.join(REPO, 'live-snapshot'), mount: '/', handler: hb.handler, settle: 900,
  pages: [
    { path: 'index.html', name: 'home', scenarios: ['live', 'empty'] },
    { path: 'glow.html', name: 'glow', scenarios: ['live', 'empty'], steps: [{ name: 'base' }, { name: 'page', clickEach: 'button[data-page]' }] },
    { path: 'skins.html', name: 'skins', scenarios: ['live', 'empty'], steps: [{ name: 'base' }, { name: 'page', clickEach: 'button[data-page]' }] },
    { path: 'skills.html', name: 'skills', scenarios: ['live'] },
    { path: 'random.html', name: 'random', scenarios: ['live'] },
    { path: 'admin.html', name: 'admin', scenarios: ['live'] },
    { path: 'standings.html', name: 'standings', scenarios: ['live', 'empty'] },
    { path: 'live.html', name: 'live', scenarios: ['live', 'empty'] },
    { path: 'ace-ledger.html', name: 'ace-ledger', scenarios: ['live'], needsLive: true },
    { path: 'hbnf-cart.html', name: 'cart', scenarios: ['live'], needsLive: true },
  ],
};

// Owner dashboard inside Local Roots /admin. Needs local-roots/app built beside this checkout (OWNER_ROOT overrides).
SITES.owner = { id: 'owner', optional: true, mustFit: true, root: process.env.OWNER_ROOT || path.join(SIB, 'local-roots/app/dist'), mount: '/', rewrites: { '/admin/': '/index.html' }, handler: owner.handler, init: owner.init, settle: 1200,
  pages: [{ path: 'admin/', name: 'dashboard', fit: true, scenarios: owner.scenarioNames, steps: [{ name: 'overview' }, { name: 'traffic', click: '.od-bar button:nth-child(2)' }, { name: 'health', click: '.od-bar button:nth-child(3)' }] }] };

// Seeded-defect fixture used only by selftest.mjs.
if (process.env.GUARD_SELFTEST_ROOT) SITES.selftest = { id: 'selftest', optional: true, root: process.env.GUARD_SELFTEST_ROOT, mount: '/', pages: [{ path: 'index.html', name: 'defects' }] };
