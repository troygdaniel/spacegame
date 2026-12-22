// not in the smoke: the plain-Node game context the node-only tests import
// The game's own scripts in a plain Node context: no Chrome, no Phaser, no waiting for a turn at the test lock (card space-game-tests-node-only).
//
// Chrome is the slow, shared thing in the test suite (tests/lock.mjs: one Chrome at a time across every worktree). A test that only calls the
// game's functions and reads its tables (the save, the fleet, the content merge, the prices) does not need a browser: it needs the scripts of
// index.html run in order and a localStorage. This file does that, so such a test runs in a second, on its own, in parallel with anything.
//
//   const g = nodeGame();           // loads every script of index.html except phaser.min.js and src/main.js, then does what the page does
//                                   // first (loadGame(), then contentApply()): g is a game at the start, on a clean storage
//   g.ev(expr)                      // what t.ev(expr) does in tests/cdp.mjs: a plain value, array or plain object comes back, anything else null
//   g.run(expr)                     // the raw value, for a test that wants to look at it from the inside
//   g.errors                        // console.error calls and uncaught errors, like t.errors; [] when the game was quiet
//   g.waitFor(expr, ms)             like t.waitFor: polls until the expression is true, so a promise a mock fetch answers can finish
//   g.close() / g.shot()            there so a test written for t = launch(...) needs no more change than its first line
//
// A test is for this file when it never needs a scene to run: no game.scene, no stepped frames, no key presses, no screenshot. A scene is
// Phaser's (drawing, input, the loop), and the stub below has none of it: it answers every Phaser call with nothing. If a test reaches Phaser
// by mistake it fails (a value that should be a number is not) or it is quiet and wrong, so the rule is the first line of this paragraph.
//
// Options: { root, replace, boot }
//   root     the folder of the game (default: this checkout). The script list is read from its index.html, so it follows a new script by itself.
//   replace  { 'content.generated.js': 'var CONTENT = ...' }: use this text for a script instead of the file (a test of the content merge)
//   boot     false: load the scripts and stop (no loadGame, no contentApply)
//   store    a Map to use as localStorage: pass the same one to a second nodeGame() and it is a reload of the page (the saved game, the settings)
import { readFileSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

// the scripts the page loads, in its order. Phaser itself and main.js (which makes the Phaser game) are the two that a browser is for.
export function pageScripts(root = ROOT) {
  const html = readFileSync(join(root, 'index.html'), 'utf8');
  return [...html.matchAll(/<script src="([^"]+)"/g)].map(m => m[1]).filter(f => f !== 'phaser.min.js' && f !== 'src/main.js');
}

// The names a browser has and Node has not that the game's scripts name at load or in a function a test may call: each is a stand-in that accepts
// anything (calling it gives it back, reading from it gives it back, it is 0 as a number). A name that is not here and not a JavaScript built-in
// is a ReferenceError: a test that reaches something a browser is for fails loudly, it does not pass on a stand-in nobody listed.
const BROWSER = ['Phaser', 'document', 'navigator', 'location', 'history', 'screen', 'AudioContext', 'webkitAudioContext', 'Image', 'Audio', 'Element', 'HTMLElement',
  'HTMLCanvasElement', 'MediaRecorder', 'FileReader', 'XMLHttpRequest', 'indexedDB', 'requestAnimationFrame', 'cancelAnimationFrame', 'getComputedStyle',
  'matchMedia', 'Worker', 'WebSocket', 'Notification', 'speechSynthesis', 'SpeechSynthesisUtterance', 'Event', 'CustomEvent', 'KeyboardEvent', 'MouseEvent',
  'ResizeObserver', 'MutationObserver', 'DOMParser', 'Path2D', 'createImageBitmap', 'alert', 'prompt', 'confirm'];

// shiplook: the new ship look has been ON in the table since card space-game-ship-look-default-on (25 Nov 2026), and a node test that has no word of it asks about today's pictures, which are still in the code: the game is made with
// the flag OFF (the node twin of the address ?shiplook=0). A test of the look sets the flag itself (CAMP.flags.shiplook = true), and one that wants the table's own value asks for nodeGame({ shiplook: 'table' }).
// pagehud: the page HUD has been ON in the table since card space-game-page-hud-default-on (25 Nov 2026), and a node test that has no word of it asks about the canvas HUD, which is still in the code: the game
// is made with the flag OFF (the node twin of the address ?pagehud=0). A test of the page HUD sets the flag itself (CAMP.flags.pagehud = true), and one that wants the table's own value asks for nodeGame({ pagehud: 'table' }).
// THE PAGE'S OWN CONFIGURATION (night helper H, 19 Dec 2026): every switch as the table has it and the fighter's gun modes as the table has them, for a bot that must measure what a player meets
// (tools/m1deploy-bot.mjs page mode). The battle must also be MADE as the flight scene makes it (campNew with pace: CAMP.pace.start): the pace is not a switch, and it is what changes a fight most.
export const NODEGAME_PAGE = { pagehud: 'table', keysshort: 'table', hintchip: 'table', cardflavour: 'table', keylaunch: 'table', shiplook: 'table', screens: 'table', worldlook: 'table', feel: 'table', fill: 'table', chatter: 'table', look3d: 'table', m1story: 'table', storyfix: 'table', norank: 'table', ceresfar: 'table', open13: 'table', station3d: 'table', gates: 'table', walkin: 'table', opening: true, hangar: true, intro: 'table', slipdock: 'table', briefwide: 'table', m2refuse: 'table', docksharp: 'table', launchac: 'table', tabterritories: 'table', nosegrip: 'table', boostkick: 'table', camlead: 'table', flipburn: 'table', cockpit: 'table', hurtguns: 'table', foedog: 'table', spares: 'table', slowmend: 'table' };   // (NOT the duel, CAMP.flags.duel, src/campduel.js, though the page has it on: it is Troy's TEST of 20 Dec 2026 and it replaces Mission 1's ambush, which a dozen page suites pin as the wave; a suite or a bot that wants the page's duel adds duel: 'table', as tests/duel.mjs and `tools/m1deploy-bot.mjs page duel` do)
export function nodeGame({ root = ROOT, replace = {}, boot = true, store = new Map(), hurtguns = false, spares = false, slowmend = false, toughpirates = false, hardfight = false, restless = false, nicefoes = false, pagehud = false, keysshort = false, hintchip = false, cardflavour = false, keylaunch = false, shiplook = false, screens = false, worldlook = false, feel = false, fill = false, chatter = false, look3d = false, m1story = false, storyfix = false, norank = false, ceresfar = false, open13 = false, station3d = false, gates = false, walkin = false, opening = false, hangar = false, intro = false, slipdock = false, briefwide = false, m2refuse = false, docksharp = false, launchac = false, tabterritories = false, nosegrip = false, boostkick = false, camlead = false, flipburn = false, cockpit = false, foedog = false, duel = false } = {}) {
  const noop = new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => 0 : k === 'then' ? undefined : noop), apply: () => noop, construct: () => noop });
  const errors = [], box = {};
  BROWSER.forEach(k => { box[k] = noop; });
  box.localStorage = { getItem: k => (store.has(String(k)) ? store.get(String(k)) : null), setItem: (k, v) => { store.set(String(k), String(v)); }, removeItem: k => { store.delete(String(k)); }, clear: () => store.clear(), key: i => [...store.keys()][i] ?? null, get length() { return store.size; } };
  box.console = { log() {}, table() {}, info() {}, debug() {}, warn() {}, error: (...a) => { errors.push('console.error: ' + a.map(String).join(' ')); } };
  box.addEventListener = () => {}; box.removeEventListener = () => {};
  // setTimeout is Node's (a test's mocked fetch may wait on one) but never keeps the process alive; setInterval never fires: the autosave
  // and the other repeating jobs of a scene must not run in the middle of a test
  box.setTimeout = (fn, ms, ...a) => { const h = setTimeout(fn, ms, ...a); if (h && h.unref) h.unref(); return h; }; box.clearTimeout = h => clearTimeout(h);
  box.setInterval = () => 0; box.clearInterval = () => {};
  // no network: a test that wants a fetch installs its own mock (tests/chat.mjs, tests/voice.mjs)
  box.fetch = () => Promise.reject(new Error('nodeGame: there is no network here; install a mock fetch'));
  box.performance = { now: () => Date.now() };
  // the web APIs a browser has and Node has too, as Node's own: a test can build a File, read a Response, encode text
  Object.assign(box, { File, Blob, Response, Request, Headers, TextEncoder, TextDecoder, URL, URLSearchParams, AbortController, structuredClone, atob, btoa });
  // a script written for both Node and the page (src/content.js) tests `typeof module`: here it is the page, so these are not defined
  box.module = undefined; box.exports = undefined; box.require = undefined;
  box.window = box; box.self = box; box.globalThis = box; // src/content.js puts ContentLib on `self`
  const ctx = vm.createContext(box); // a plain sandbox: the built-ins (Object, Array, Promise, JSON) are this context's own, as in a page
  const run = code => vm.runInContext(code, ctx);
  for (const f of pageScripts(root)) {
    const text = f in replace ? replace[f] : readFileSync(join(root, f), 'utf8');
    try { vm.runInContext(text, ctx, { filename: f }); } catch (e) { throw new Error('nodeGame: ' + f + ' did not load: ' + String(e && e.message).split('\n')[0]); }
  }
  if (typeof run('ContentLib') !== 'object') throw new Error('nodeGame: src/content.js did not put ContentLib in place, so no content would be applied');
  if (cockpit !== 'table') run("if (typeof CAMP === 'object' && CAMP && CAMP.cockpit) CAMP.cockpit.lockMode = 0, CAMP.cockpit.turretArc = 0, CAMP.cockpit.faceTarget = 0, CAMP.cockpit.fleetq = 0"); // the night fighter modes (src/camplockon.js, src/campautofight.js) may ship on in a lane: the suites test the plain gun unless they set the mode
  if (foedog !== 'table') run("if (typeof CAMP === 'object' && CAMP && CAMP.flags) CAMP.flags.foedog = false"); // the hostile fighters dogfight the ship he flies (CAMP.flags.foedog, src/campdogfight.js; Troy turned it ON in the table on 20 Dec 2026, night change 27): a node test that has no word of it flies the old ring steer its numbers were measured with (some thirty suites pin fights, bot wins and end states); tests/campfoedog.mjs flies the dogfight, and tests/m1deploy-fights.mjs check C 3b a whole Mission 1 with it. NOT YET RE-MEASURED WITH IT ON: the plain bot loses 1.2 on most seeds and the good player loses Mission 1 on seed 3
  if (duel !== 'table') run("if (typeof CAMP === 'object' && CAMP && CAMP.flags) CAMP.flags.duel = false"); // the duel (src/campduel.js; Troy, 20 Dec 2026): ON in the table; a node test that has no word of it meets Mission 1's ambush as the wave it was (the node twin of ?duel=0). tests/duel.mjs asks for the table's own
  if ((arguments[0] || {}).hurtcues !== 'table') run("if (typeof CAMP === 'object' && CAMP && CAMP.flags) CAMP.flags.hurtcues = false"); // every hit on his fighter is felt (src/camphurtcues.js, src/camphurtcuesdraw.js; Troy, 21 Dec 2026): ON in the table; a node test that has no word of it sees a hit's flash, shake and edge as they were (the node twin of ?hurtcues=0). tests/hurtcues.mjs asks for 'table'. (Read off the first argument, so the long line of names above is not touched)
  if (hurtguns !== 'table') run("if (typeof CAMP === 'object' && CAMP && CAMP.flags) CAMP.flags.hurtguns = false"); // a hurt fighter's gun fails (src/camphurt.js; Troy, 20 Dec 2026): ON in the table; a node test that has no word of it flies a hurt fighter whose gun is as good as new, as before (the node twin of ?hurtguns=0). tests/hurtguns.mjs asks for the table's own
  if (spares !== 'table') run("if (typeof CAMP === 'object' && CAMP && CAMP.flags) CAMP.flags.spares = false"); // the spare fighters (src/camphurt.js; Troy, 20 Dec 2026): ON in the table; a node test that has no word of them is shot down as often as it likes, as before (the node twin of ?spares=0). tests/hurtguns.mjs asks for the table's own
  if (slowmend !== 'table') run("if (typeof CAMP === 'object' && CAMP && CAMP.flags) CAMP.flags.slowmend = false"); // the slow mend and the hangar's timed repair (src/campcockpitmend.js, src/campdock0.js; Troy, 21 Dec 2026): ON in the table; a node test that has no word of it has the mend beside the cruiser and the quick checks as before (the node twin of ?slowmend=0). tests/slowmend.mjs asks for the table's own
  if (toughpirates !== 'table') run("if (typeof CAMP === 'object' && CAMP && CAMP.flags) { CAMP.flags.toughpirates = false; if (typeof campSizeApply === 'function') campSizeApply(); }"); // the pirates as his equals (src/camptoughpirates.js; Troy, 21 Dec 2026): ON in the table; a node test that has no word of it meets the pirates at the size and with the guns they had (the node twin of ?toughpirates=0; the sizes are worked out again, as the page works them out at its start). NOT in NODEGAME_PAGE either: the page suites pin fights. tests/toughpirates.mjs and the bots' word `tough` ask for the table's own
  if (hardfight !== 'table') run("if (typeof CAMP === 'object' && CAMP && CAMP.flags) CAMP.flags.hardfight = false"); // winning takes the player (src/camphardfight.js; Troy, 21 Dec 2026): ON in the table; a node test that has no word of it kills the pirates as easily as before (the node twin of ?hardfight=0). tests/hardfight.mjs asks for the table's own
  if (restless !== 'table') run("if (typeof CAMP === 'object' && CAMP && CAMP.flags) CAMP.flags.restless = false"); // the pirates that never look parked (src/camprestless.js; Troy, 21 Dec 2026): ON in the table; a node test that has no word of it has a waiting group kept at its one point, as before (the node twin of ?restless=0). NOT in NODEGAME_PAGE either: the page suites pin fights and places. tests/restless.mjs and the bots' word `restless` ask for the table's own
  if (nicefoes !== 'table') run("if (typeof CAMP === 'object' && CAMP && CAMP.flags) CAMP.flags.nicefoes = false"); // the pirates as small solid ships (src/campnicefoes.js; Troy, 21 Dec 2026): ON in the table; a node test that has no word of it has the flat-cut pictures, as before (the node twin of ?nicefoes=0). Look only. tests/nicefoes.mjs asks for the table's own
  if (pagehud !== 'table') run("if (typeof CAMP === 'object' && CAMP && CAMP.flags) CAMP.flags.pagehud = false");
  if (hintchip !== 'table') run("if (typeof CAMP === 'object' && CAMP && CAMP.flags) CAMP.flags.hintchip = false"); // the hint chips (src/hintchip.js; Troy, 18 Dec 2026): ON in the table; a node test that has no word of them sees the hint row and the right click's toast, which are still in the code (the node twin of ?hintchip=0); tests/hintchip.mjs asks for the table's own
  if (keysshort !== 'table') run("if (typeof CAMP === 'object' && CAMP && CAMP.flags) CAMP.flags.keysshort = false"); // the short key row (src/campkeysshort.js; Troy, 18 Dec 2026): ON in the table; a node test that has no word of it sees the full bottom key row, which is still in the code (the node twin of ?keysshort=0); tests/keysshort.mjs asks for the table's own
  if (keylaunch !== 'table') run("if (typeof CAMP === 'object' && CAMP && CAMP.flags) CAMP.flags.keylaunch = false"); // he launches by his own key (src/campkeylaunch.js; Troy, 18 Dec 2026): ON in the table; a node test that has no word of it sees the launch play by itself, which is still in the code (the node twin of ?keylaunch=0). tests/keylaunch.mjs asks for the table's
  if (shiplook !== 'table') run("if (typeof CAMP === 'object' && CAMP && CAMP.flags) CAMP.flags.shiplook = false");
  if (worldlook !== 'table') run("if (typeof CAMP === 'object' && CAMP && CAMP.flags) CAMP.flags.worldlook = false"); // the new world look (card space-game-world-w1-backdrop): ON in the table; a node test that has no word of it asks about today's world, which is still in the code (the node twin of ?worldlook=0); a test of the look sets the flag itself or asks for nodeGame({ worldlook: 'table' })
  if (feel !== 'table') run("if (typeof CAMP === 'object' && CAMP && CAMP.flags) CAMP.flags.feel = false"); // the cruiser's flight feel (card space-game-cruiser-long-haul-feel): ON in the table; a node test that has no word of it asks about today's flames and camera; the test of the feel asks for the table's own value (feel: 'table')
  if (fill !== 'table') run("if (typeof CAMP === 'object' && CAMP && CAMP.flags) CAMP.flags.fill = false"); // fill the window: ON in the table since card space-game-screens-fill-default-on (26 Nov 2026); the node twin of ?fill=0, so a node test that has no word of it keeps the game at 1280 by 720. A test of it sets the flag itself, or asks for nodeGame({ fill: 'table' })
  if (screens !== 'table') run("if (typeof CAMP === 'object' && CAMP && CAMP.flags) CAMP.flags.screens = false"); // the new screens (card space-game-screens-f-foundation): off in the table too, so a test of today's screens stays today's when the table's value changes; a test of the new ones sets CAMP.flags.screens itself
  if (chatter !== 'table') run("if (typeof CAMP === 'object' && CAMP && CAMP.flags) CAMP.flags.chatter = false"); // the characters' exchanges (card space-game-chatter-look3d-default-on): ON in the table; a node test that has no word of it asks about the game without them (the node twin of ?chatter=0); a test of them calls chatxSet(true) or asks for nodeGame({ chatter: 'table' })
  if (station3d !== 'table') run("if (typeof CAMP === 'object' && CAMP && CAMP.flags) CAMP.flags.station3d = false"); // the 3D station (card space-game-stations-are-the-3d-model): ON in the table; a node test that has no word of it sees the flat-cut steel stations
  if (m1story !== 'table') run("if (typeof CAMP === 'object' && CAMP && CAMP.flags) CAMP.flags.m1story = false"); // the new Mission 1 story (src/m1story.js, play lane only): ON in the table of the play lane; a node test that has no word of it sees the mission as shipped
  if (m1story !== 'table') run("if (typeof CAMP === 'object' && CAMP && CAMP.flags) CAMP.flags.m2story = false"); // the new Mission 2 story (src/m2story.js, play lane only): off in a node test that does not ask for it, so mission 1.2 is as shipped (a test of it sets CAMP.flags.m2story = true)
  if (ceresfar !== 'table') run("if (typeof CAMP === 'object' && CAMP && CAMP.flags) { CAMP.flags.ceresfar = false; if (typeof ceresfarSet === 'function') ceresfarSet(false); }"); // Ceres far from Earth (src/ceresfar.js): ON in the table; a node test that has no word of it sees level 1's places and roads as they were (the node twin of ?ceresfar=0); tests/ceresfar.mjs asks for the table's own
  if (norank !== 'table') run("if (typeof CAMP === 'object' && CAMP && CAMP.flags) CAMP.flags.norank = false"); // no rank on the screen (src/norank.js, play lane only): ON in the table; a node test that has no word of it sees the rank on every screen as before (the node twin of ?norank=0)
  if (storyfix !== 'table') run("if (typeof CAMP === 'object' && CAMP && CAMP.flags) CAMP.flags.storyfix = false"); // the story fixes of 13 Dec (src/storyfix.js, play lane only): ON in the table; a node test that has no word of them sees every old line and behaviour (the node twin of ?storyfix=0); tests/storyfix.mjs asks for the table's own
  if (open13 !== 'table') run("if (typeof CAMP === 'object' && CAMP && CAMP.flags) CAMP.flags.open13 = false"); // the opening of 13 Dec (src/open13.js, play lane only): ON in the table; a node test that has no word of it sees the opening as the hook's and the panel's suites pin it (the node twin of ?open13=0); tests/open13.mjs asks for the table's own
  if (cardflavour !== 'table') run("if (typeof CAMP === 'object' && CAMP && CAMP.flags) CAMP.flags.cardflavour = false"); // the crew's cards with more flavour (src/cardflavour.js, play lane only): ON in the table; a node test that has no word of it sees the intro film's cards as its suite pins them (the node twin of ?cardflavour=0); tests/cardflavour.mjs asks for the table's own
  if (intro !== 'table') run("if (typeof CAMP === 'object' && CAMP && CAMP.flags) CAMP.flags.intro = false"); // the intro film (src/introfilm.js, play lane only): ON in the table; a node test that has no word of it sees the start as it was, the map intro and the opening (the node twin of ?intro=0); tests/introfilm.mjs asks for the table's own
  if (m2refuse !== 'table') run("if (typeof CAMP === 'object' && CAMP && CAMP.flags) CAMP.flags.m2refuse = false"); // Hale says no to Vance's ship (src/m2refuse.js, play lane's story): ON in the table; a node test that has no word of it sees Mission 2 with the new ship from its start, as before (the node twin of ?m2refuse=0). tests/m2refuse.mjs sets the flag itself
  if (slipdock !== 'table') run("if (typeof CAMP === 'object' && CAMP && CAMP.flags) CAMP.flags.slipdock = false"); // the fighters go aboard before the slip (src/slipdock.js, play lane's story): ON in the table; a node test that has no word of it sees the wing fly beside the cruiser through the slip, as before (the node twin of ?slipdock=0). tests/slipdock.mjs asks for 'table'
  if (launchac !== 'table') run("if (typeof CAMP === 'object' && CAMP && CAMP.flags) CAMP.flags.launchac = false"); // the launch from each pilot's own hatch (src/launchac.js): ON in the table; a node test that has no word of it sees the launch as it was (the node twin of ?launchac=0). tests/launchac.mjs asks for 'table'
  if (docksharp !== 'table') run("if (typeof CAMP === 'object' && CAMP && CAMP.flags) CAMP.flags.docksharp = false"); // the close docking, sharp and tidy (src/docksharp.js): ON in the table; a node test that has no word of it sees the docking as it was (the node twin of ?docksharp=0). tests/docksharp.mjs asks for 'table'
  if (boostkick !== 'table') run("if (typeof CAMP === 'object' && CAMP && CAMP.flags) CAMP.flags.boostkick = false"); // the boost kicks (src/campboostkick.js): ON in the table; a node test that has no word of it boosts the lab's fighter as before (the node twin of ?boostkick=0). tests/boostkick.mjs asks for 'table'
  if ((arguments[0] || {}).hitbar !== 'table') run("if (typeof CAMP === 'object' && CAMP && CAMP.flags) CAMP.flags.hitbar = false"); // he sees an enemy going down as he hits it (src/camphitbar.js, src/camphitbardraw.js; Troy, 22 Dec 2026): ON in the table; a node test that has no word of it sees no bar over a hostile and no rocking picture (the node twin of ?hitbar=0). tests/hitbar.mjs asks for the table's. (Read off the first argument, so the long line of names above is not touched)
  if ((arguments[0] || {}).punch !== 'table') run("if (typeof CAMP === 'object' && CAMP && CAMP.flags) CAMP.flags.punch = false"); // shooting and killing have weight (src/camppunch.js, src/camppunchdraw.js; Troy, 21 Dec 2026): ON in the table; a node test that has no word of it sees a shot, a hit and a kill as they were (the node twin of ?punch=0). tests/punch.mjs asks for the table's
  if (camlead !== 'table') run("if (typeof CAMP === 'object' && CAMP && CAMP.flags) CAMP.flags.camlead = false"); // the view leads where he flies (src/campcamlead.js): ON in the table; a node test that has no word of it sees the view lead only a boosting ship, as before (the node twin of ?camlead=0). tests/camlead.mjs asks for 'table'
  if (flipburn !== 'table') run("if (typeof CAMP === 'object' && CAMP && CAMP.flags) CAMP.flags.flipburn = false"); // flip and burn (src/campflipburn.js): ON in the table; a node test that has no word of it brakes the lab's fighter as before (the node twin of ?flipburn=0)
  if (nosegrip !== 'table') run("if (typeof CAMP === 'object' && CAMP && CAMP.flags) CAMP.flags.nosegrip = false"); // the path follows the nose (src/campnosegrip.js): ON in the table; a node test that has no word of it flies the lab's fighter as before (the node twin of ?nosegrip=0). tests/nosegrip.mjs asks for 'table'
  if (tabterritories !== 'table') run("if (typeof CAMP === 'object' && CAMP && CAMP.flags) CAMP.flags.tabterritories = false"); // the territories on the Tab map (src/tabterritories.js): ON in the table; a node test that has no word of them sees the Tab map as it was (the node twin of ?tabterritories=0). tests/tabterritories.mjs asks for the table's own value
  if (briefwide !== 'table') run("if (typeof CAMP === 'object' && CAMP && CAMP.flags) CAMP.flags.briefwide = false"); // the briefing's map opens on the whole system (src/briefwide.js): ON in the table; a node test that has no word of it sees the briefing open close in, as before (the node twin of ?briefwide=0). tests/briefwide.mjs asks for 'table'
  if (look3d !== 'table') run("if (typeof CAMP === 'object' && CAMP && CAMP.flags) CAMP.flags.look3d = false"); // the 3D look (the same card): ON in the table; a node test that has no word of it sees today's pictures and turret places (the node twin of ?look3d=0); a test of the look calls look3dSet(true) or asks for nodeGame({ look3d: 'table' })
  if (gates !== 'table') run("if (typeof CAMP === 'object' && CAMP && CAMP.flags) CAMP.flags.gates = false"); // the ancient gates (card space-game-ancient-gates-quiet-zone): ON in the table; a node test that has no word of it plays the levels without a quiet ring (a test of the gates sets CAMP.flags.gates = true itself, or asks for nodeGame({ gates: 'table' }))
  if (walkin !== 'table') run("if (typeof CAMP === 'object' && CAMP && CAMP.flags) CAMP.flags.walkin = false"); // the walk-in (card space-game-walkin-spine): ON in the table for a player; a node test that has no word of it sees today's flow from the title to the flight
  if (!opening) run("if (typeof CAMP === 'object' && CAMP && CAMP.flags) CAMP.flags.opening = false"); // the opening (card space-game-amazing-opening, play lane only): ON in the table for a player; a node test that has no word of it sees the title and the walk as they were
  if (!hangar) run("if (typeof CAMP === 'object' && CAMP && CAMP.flags) CAMP.flags.hangar = false"); // the hangar before the launch (card space-game-undocking-polish, play lane only): a node test that has no word of it sees the launch as it was
  if (boot) { run('loadGame()'); run('contentApply()'); } // main.js and Boot.create, in the page: the saved game, then the content merge before anything reads a table
  // like t.ev in tests/cdp.mjs: a plain value, an array or a plain object by value; a Phaser sprite or a class instance comes back as null
  const ev = expr => {
    const r = run(`(() => { const r = (${expr}); return (r && typeof r === 'object' && !Array.isArray(r) && Object.getPrototypeOf(r) !== Object.prototype) ? null : r; })()`);
    return Promise.resolve(r && typeof r === 'object' ? JSON.parse(JSON.stringify(r)) : r);
  };
  // like t.waitFor: look every millisecond until the expression is true (a promise a mock fetch answers, a timer)
  const waitFor = async (expr, ms = 8000, what = expr) => {
    const t0 = Date.now();
    while (Date.now() - t0 < ms) { let ok = false; try { ok = !!run(expr); } catch (e) { /* not there yet */ } if (ok) return true; await new Promise(r => setTimeout(r, 1)); }
    throw new Error('timed out waiting for: ' + what);
  };
  return { ctx, run, ev, errors, store, root, close: async () => {}, waitFor, shot: async () => false };
}
