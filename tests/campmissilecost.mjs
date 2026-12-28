// smoke: missiles cost ore (20 each): the magazine does not fill itself, the ship builds ONE at 0 when the ore allows, the count joins the status block; and R is gone (27 Dec 2026): no key, no row, no order, no words name it (plain Node, no Chrome). The rack's own rebuild of 17 Dec 2026 is off here: tests/orelife.mjs has it
// Card space-game-missiles-cost-ore (Troy, 24 Nov 2026: "building missiles takes ore. Automatic, but only when down to 0 missiles; and a key to build when not at 0 so he can reload in calm times: R, shown as a row on the S list").
// The rule is src/campmissilebuild.js (CAMP.missile.cost and .reload), called from campMissiles in src/campaign.js; the block is src/campcruiserhud.js; the key and the row are src/data_controls.js and src/camppanel.js.
//   A. the table and the words: the price, the build time, the texts, the script loaded once, the order's name
//   B. no free reload: a magazine below its full stays where it is (no ore, no build) however long the battle runs; loot still adds to it with no ore spent
//   C. at zero: the ship builds one by itself, the ore is paid when the build starts, the missile lands after a build time, and it builds no second while there is one; with too little ore it builds nothing
//   D. R IS GONE (Troy, 27 Dec 2026: "do not require 'r' to reload.. auto reload the missiles"): 'reload' is no order, nothing is queued; a build under way still lands while loot comes in or missiles are fired
//   E. state: building with the seconds, no ore, ready, full (what the block and the row say)
//   F. the block: the MISSILES line at the top right (MISSILES n/cap, building s, no ore; no key chip after the words any more), the corners stay level and inside the screen, the old bottom-left count is gone from the scene
//   G. no way in: the Q list has no row Reload missiles, plain R is not a battle key, the strip's words "reload missiles" are no order and do not fire a missile, the ship computer has no act for it, and no shown text names R for missiles
// Run: node tests/campmissilecost.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';

let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 400) + ')' : ''}`); } };
const g = nodeGame();
const DEF17 = JSON.parse(g.run('JSON.stringify([CAMP.missile.auto, CAMP.ore.reserve])')); // the game's own numbers, read before the line below
g.run('CAMP.missile.auto = false; CAMP.ore.reserve = 0;'); // THE RULE OF 24 NOV, as this suite pins it: one build at zero, the whole store pays (R queued the rest until 27 Dec 2026: gone). Since Troy's decision of 17 Dec 2026 the game rebuilds the rack by itself (CAMP.missile.auto) from the ore over the shield's reserve (CAMP.ore.reserve: 100); both are switched off here, so the build at zero and its block are tested as they were. The new rule: tests/orelife.mjs
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));
const src = f => readFileSync(ROOT + '/' + f, 'utf8');
g.run(`
  window.__m = (ore, missiles) => { window.C = campNew('home', [], { seed: 1, god: true }); C.waves.forEach(w => { w.started = true; }); C.convoys.forEach(c => { c.started = true; }); C.ore = ore == null ? 0 : ore; if (missiles != null) C.missiles = missiles; return C; };
  window.__run = sec => { for (let i = 0; i < Math.round(sec * 30) && !C.result; i++) campStep(C, 1 / 30); };
  window.__ev = type => C.events.filter(e => e.type === type).length;
`);

// ---- A. the table and the words ----
{
  const K = J('CAMP.missile');
  check('the price is 20 ore a missile and the build time is 10 s (15 until card space-game-missile-build-10s); the rack is six', K.cost === 20 && K.reload === 10000 && K.magazine === 6, JSON.stringify(K));
  check('in the game the rack rebuilds by itself and the last 100 ore are the shield\'s (Troy, 17 Dec 2026; tests/orelife.mjs); this suite runs with both off', DEF17[0] === true && DEF17[1] === 100, JSON.stringify(DEF17));
  check('R is no key of the table any more (Troy, 27 Dec 2026): no CAMP_KEYS.reload, and no key of a battle has the code KeyR', J('typeof CAMP_KEYS.reload') === 'undefined' && J(`Object.keys(CAMP_KEYS).filter(id => CAMP_KEYS[id].codes.indexOf('KeyR') >= 0).join()`) === '');
  check('a battle starts with no build and an empty queue: reloadAt 0, queued 0', (g.run('__m(100)'), J('C.reloadAt') === 0 && J('C.queued') === 0 && J('C.rackOn') === null)); // (no flag of the old whole-rack run is left)
  const words = ['camp.cruiser.missiles', 'camp.cruiser.building', 'camp.cruiser.noore'], gone = ['camp.say.reload', 'camp.say.rackdry', 'camp.no.rackfull', 'camp.no.reloading', 'camp.no.orereserve'];
  check('the three words of the block are in the words file and in the table; the lines of the R order are retired from both (and from the built content)', words.every(k => src('content/text/campaign-missiles.md').includes('| ' + k + ' |') && src('src/contenttables.js').includes("'" + k + "'")) && gone.every(k => !src('content/text/campaign-missiles.md').includes('| ' + k + ' |') && !src('content/text/campaign-orelife.md').includes('| ' + k + ' |') && !src('src/contenttables.js').includes("'" + k + "'") && J('typeof UI_TEXT[' + JSON.stringify(k) + ']') === 'undefined'));
  check('the words fill their numbers: building {s} s', J(`uiText('camp.cruiser.building', { s: 12 })`) === 'building 12 s');
  check('"the magazine is empty" names no key (there is none: under the reserve the rack simply does not reload)', J(`uiText('camp.no.nomissiles')`) === 'The magazine is empty, pilot.');
  check('the old count\'s two words are gone (the count is in the block now)', !src('content/text/ui.md').includes('camp.ui.missilenext') && !src('src/contenttables.js').includes("'camp.ui.missiles'"));
  check('the script is loaded once, right after the campaign\'s rules', (src('index.html').match(/src\/campmissilebuild\.js/g) || []).length === 1 && src('index.html').indexOf('src/campmissilebuild.js') > src('index.html').indexOf('src/campaign.js'));
}

// ---- B. no free reload ----
{
  g.run('__m(100, 3); __run(120)');
  check('three missiles, 100 ore, two minutes of battle: still three, nothing building, no ore spent (the timer does not build above zero)', J('C.missiles') === 3 && J('C.reloadAt') === 0 && J('Math.floor(C.ore)') === 100, J('[C.missiles, C.reloadAt, C.ore]'));
  g.run('__m(0, 3); __run(60)');
  check('the same with no ore: still three', J('C.missiles') === 3 && J('C.reloadAt') === 0);
  g.run('__m(100, 3); campMissileAdd(C, 2)');
  check('loot goes straight into the rack and costs no ore', J('C.missiles') === 5 && J('Math.floor(C.ore)') === 100);
}

// ---- C. at zero ----
{
  g.run('__m(100, 0); __run(0.1)');
  check('at zero with 100 ore: a build starts at once, 20 ore are paid at its start, and none is in the rack yet', J('C.reloadAt') > 0 && J('Math.floor(C.ore)') === 80 && J('C.missiles') === 0, J('[C.reloadAt, C.ore, C.missiles]'));
  g.run('__run(9)');
  check('9 s later the missile is not done (the build takes 10 s)', J('C.missiles') === 0 && J('C.reloadAt') > 0);
  g.run('__run(2)');
  check('after 10 s it is in the rack: one missile, nothing building, 80 ore left', J('C.missiles') === 1 && J('C.reloadAt') === 0 && J('Math.floor(C.ore)') === 80 && J('__ev("mbuilt")') === 1, J('[C.missiles, C.reloadAt, C.ore]'));
  g.run('__run(60)');
  check('with one in the rack the ship builds no second one by itself, however long it waits', J('C.missiles') === 1 && J('C.reloadAt') === 0 && J('Math.floor(C.ore)') === 80);
  g.run('__m(100, 1); __fire = () => campOrder(C, "missiles", "", "key"); C.nextRocket = 0; campFire(C, null); __run(0.1)');
  check('firing the last missile (0 left) starts the build in the next frame', J('C.missiles') === 0 && J('C.reloadAt') > 0 && J('Math.floor(C.ore)') === 80);
  g.run('__m(19, 0); __run(30)');
  check('19 ore is not enough for a missile at 20: nothing builds, the ore stays', J('C.missiles') === 0 && J('C.reloadAt') === 0 && J('Math.floor(C.ore)') === 19);
  g.run('C.ore = 20; __run(0.1)');
  check('20 ore is enough: the build starts and takes all of it', J('C.reloadAt') > 0 && J('Math.floor(C.ore)') === 0);
  g.run('CAMP.missile.cost = 0; __m(0, 0); __run(16)');
  check('a price of 0 makes them free again: the one at zero is built with no ore at all', J('C.missiles') === 1 && J('Math.floor(C.ore)') === 0);
  g.run('CAMP.missile.cost = 20');
}

// ---- D. R is gone ----
{
  g.run('__m(100, 3)');
  const o = J('(() => { const r = campOrder(C, "reload", "", "key"); return { ok: r.ok, code: r.code }; })()'), dry = J('(() => { const r = campCheck(C, "reload", ""); return { ok: r.ok, code: r.code }; })()');
  check('"reload" is no order any more: given or asked dry it is refused as an order the game does not know, and nothing is queued, built or paid', o.ok === false && dry.ok === false && o.code === J('campOrder(C, "nosuchorder", "", "key").code') && J('C.queued') === 0 && J('C.reloadAt') === 0 && J('Math.floor(C.ore)') === 100 && J('C.missiles') === 3, JSON.stringify([o, dry]));
  check('the functions of the order are gone: campReloadDo and campReloadPlan', J('typeof campReloadDo') === 'undefined' && J('typeof campReloadPlan') === 'undefined');
  g.run('__run(120)');
  check('nothing ever queues one: two minutes on, the queue is still 0 (this suite has the rebuild off: the rack stays at three)', J('C.queued') === 0 && J('C.missiles') === 3 && J('Math.floor(C.ore)') === 100);
  g.run('__m(100, 0); __run(0.1); campMissileAdd(C, 2); __run(0.1)');
  check('loot while the ship builds its one: the two go straight into the rack and the build under way goes on', J('C.missiles') === 2 && J('C.queued') === 0 && J('C.reloadAt') > 0 && J('Math.floor(C.ore)') === 80, J('[C.missiles, C.queued, C.reloadAt]'));
  g.run('__run(10.2)');
  check('and it lands: three, nothing building, no more ore spent', J('C.missiles') === 3 && J('C.reloadAt') === 0 && J('Math.floor(C.ore)') === 80, J('[C.missiles, C.reloadAt, C.ore]'));
  check('a battle that is over takes no order', (g.run('__m(100, 3); C.result = "won"'), J('campOrder(C, "missiles", "", "key").code') === 'over'));
}

// ---- E. state ----
{
  g.run('__m(100, 6)');
  check('state: a full rack is "full"', J('campMissileState(C).state') === 'full');
  g.run('__m(100, 3)');
  check('state: below the full with nothing building is "ready", nothing on its way', J('campMissileState(C).state') === 'ready' && J('campMissileState(C).cap') === 6 && J('campMissileState(C).n') === 3 && J('campMissileState(C).pending') === 0 && J('campMissileState(C).queued') === 0);
  g.run('__m(100, 0); __run(0.1)');
  check('state: a build under way is "building" with the seconds left (10, rounded up)', J('campMissileState(C).state') === 'building' && J('campMissileState(C).secs') === 10, J('campMissileState(C)'));
  g.run('__m(5, 0); __run(0.1)');
  check('state: at zero with too little ore and nothing building is "noore"', J('campMissileState(C).state') === 'noore');
  g.run('__m(5, 2)');
  check('state: two left and no ore is only "ready" (nothing is wrong yet: it builds when it is at zero)', J('campMissileState(C).state') === 'ready');
}

// ---- F. the block ----
{
  g.run('__m(100, 3)');
  check('each block has two lines: shield and hull at the top left, ore and missiles at the top right (card space-game-ore-missiles-topright)', J('CAMPCRUISERHUD.lines') === 2);
  const S = J('campCruiserStatus(C)');
  check('the status has the missiles: three of six, ready', S.missiles && S.missiles.n === 3 && S.missiles.cap === 6 && S.missiles.state === 'ready', JSON.stringify(S.missiles));
  check('the line says "MISSILES  3/6"; ready says nothing on the right', J('campCruiserMissileLine(campCruiserStatus(C))') === 'MISSILES  3/6' && J('campCruiserMissileWhy(campCruiserStatus(C))') === '');
  g.run('__m(100, 0); __run(0.1)');
  check('building says "building 10 s" on the right', J('campCruiserMissileWhy(campCruiserStatus(C))') === 'building 10 s');
  g.run('__m(0, 0); __run(0.1)');
  check('at zero with no ore it says "no ore" on the right, and the line says 0/6', J('campCruiserMissileWhy(campCruiserStatus(C))') === 'no ore' && J('campCruiserMissileLine(campCruiserStatus(C))') === 'MISSILES  0/6');
  const Z = J('campCruiserHudGeom()'), T = J('CAMP.corner.at'), Th = J('CAMP.corner.title.h'), K = J('CAMPCRUISERHUD');
  const Rb = Z.right;
  check('the missiles line is the second of the top right block, one row under the ore line, the state at the right edge of the block', Rb.mis.y === Rb.ore.y + K.row && Rb.misWhy.y === Rb.mis.y && Rb.misWhy.x === Rb.x1 - K.pad && Rb.mis.x === Rb.ore.x, JSON.stringify([Rb.mis, Rb.ore, Rb.misWhy]));
  check('the blocks stand inside the screen (their plates start at y >= 0) and end 4 px above the S CRUISER and HOSTILES title rows', Z.plate.y >= 0 && Rb.plate.y >= 0 && Z.y1 + K.gap === T.tl.y && Z.bottom === T.tl.y && Rb.y1 + K.gap === T.tr.y && Rb.bottom === T.tr.y, JSON.stringify([Z.plate, Rb.plate, T.tl, T.tr]));
  check('the two top corners are still level (HOSTILES with Q CRUISER) and E FRIENDLIES is under the left one, so the two blocks are level (card space-game-layout-align kept; card space-game-keys6-layout moved FRIENDLIES to the left)', T.tl.y === T.tr.y && T.bl.y === T.tl.y + 26 + 6 && T.tl.y === 78 && Z.y0 === Rb.y0, JSON.stringify(T));
  check('the title row and the room under it are still on the screen (the S list is the tallest thing under it)', T.tl.y + Th + 4 + 200 < J('H'), T.tl.y);
  // NO CHIP beside the count any more (27 Dec 2026: R is gone; the chip's place, text and Graphics are still made, and stay empty). It was: the R chip beside the count (Troy, 24 Nov 2026: "show the R chip beside the missile count"; ORCH, card space-game-ore-missiles-topright: it showed as a blank cyan square: the letter was under the HUD graphics, and the rectangle over it)
  g.run(`window.__st = () => { const calls = [], rec = k => (...a) => { calls.push([k].concat(a)); return gg; }, gg = { calls, fillStyle: rec('fillStyle'), fillRect: rec('fillRect'), lineStyle: rec('lineStyle'), strokeRect: rec('strokeRect'), fillRoundedRect: rec('fillRoundedRect'), clear: rec('clear') }; return gg; };
    window.__tx = () => { const t = { text: '', color: '', x: 0, y: 0, setText(v) { t.text = String(v); return t; }, setColor(c) { t.color = c; return t; }, setPosition(x, y) { t.x = x; t.y = y; return t; } }; return t; };
    window.__H = () => ({ crShieldL: __tx(), crShieldN: __tx(), crHullL: __tx(), crHullN: __tx(), crOre: __tx(), crCash: __tx(), crMis: __tx(), crMisKey: __tx(), crMisWhy: __tx(), crChipG: __st() });`);
  const ch = J('CAMPCRUISERHUD.chip'), T2 = J('CAMP.corner.title'), cc = J('CAMP.corner.chip');
  check('the chip\'s place (kept, empty now) is on the missiles line, after the longest count (MISSILES  12/12) and before the state at the right', Rb.misKey.y === Rb.mis.y && Rb.misKey.x === Rb.mis.x + ch.x && Rb.misKey.x - T2.chipW / 2 > Rb.mis.x + 100 && Rb.misKey.x + T2.chipW / 2 < Rb.misWhy.x - 80, JSON.stringify([Rb.mis, Rb.misKey, Rb.misWhy]));
  check('the chip follows the words and keeps clear of the state: the design\'s longest line (MISSILES  6/12 +6, a magazine of twelve) with the longest state (building 15 s) leave the chip clear of both, and the state clear of the words; with no queue the chip keeps its own place', (() => { const Kf = J('CAMPCRUISERHUD'), line = 'MISSILES  6/12 +6', w = line.length * Kf.charW.caps * Kf.font.line, x = J(`campCruiserHudGeom()`), cx = J(`campCruiserChipX(campCruiserHudGeom(), ${w})`), short = J(`campCruiserChipX(campCruiserHudGeom(), ${'MISSILES  3/6'.length * Kf.charW.caps * Kf.font.line})`), why = 'building 15 s'.length * Kf.charW.low * Kf.font.side; return cx > x.right.misKey.x && cx - T2.chipW / 2 > x.right.mis.x + w && cx + T2.chipW / 2 + 4 < x.right.misWhy.x - why && short === x.right.misKey.x; })());
  g.run('__m(100, 3); window.__h1 = __H(); campCruiserHudPaint(__st(), __h1, C)');
  const rr = J(`__h1.crChipG.calls.filter(c => c[0] === 'fillRoundedRect')`), fs = J(`__h1.crChipG.calls.filter(c => c[0] === 'fillStyle')`);
  check('painted: no letter and no key cap beside the count (no key builds missiles: campCruiserMissileKey is empty)', J('__h1.crMisKey.text') === '' && J('campCruiserMissileKey()') === '' && rr.length === 0 && fs.length === 0, JSON.stringify([rr, fs]));
  check('the letter is dark and bold, with no stroke (a stroked dark letter on a cyan cap is a blob): its own text, in the dark ink of the corner chips', /crMisKey: sc\.add\.text\([^\n]*uiFontFn\(12, K\.ink\.chip, \{ fontStyle: 'bold' \}\)/.test(src('src/campcruiserhud.js')) && J('CAMPCRUISERHUD.ink.chip') === '#02101c');
  check('the chip, its letter and every word of the block are over the HUD\'s graphics (the plates and bars at depth 100): the words 101 and the chip 100.5; at 65 the rectangle hid the letter', J('CAMPCRUISERHUD.depth') === 101 && /crChipG: sc\.add\.graphics\(\)\.setScrollFactor\(0\)\.setDepth\(K\.depth - 0\.5\)/.test(src('src/campcruiserhud.js')) && /this\.hudG = this\.add\.graphics\(\)\.setScrollFactor\(0\)\.setDepth\(100\)/.test(src('src/campaignscene.js')));
  check('the HUD makes the letter\'s text (crMisKey) and the chip\'s Graphics (crChipG), and the scene\'s texts are in its HUD (hudShow hides them with the rest)', /crMisKey: sc\.add\.text\(/.test(src('src/campcruiserhud.js')) && /crChipG: sc\.add\.graphics\(\)/.test(src('src/campcruiserhud.js')));
  const scene = src('src/campaignscene.js');
  check('the scene has no bottom-left count any more: no hud.missiles text, none of the old words; the rockets\' own sprites are made on the first frame (this.msp)', !/hud\.missiles/.test(scene) && !/camp\.ui\.missiles|camp\.ui\.missilenext/.test(scene) && /if \(!this\.msp\)/.test(scene) && /this\.msp = null;/.test(scene));
  check('the HUD makes the two texts of the line (crMis, crMisWhy) and paints them', /crMis: mk\(/.test(src('src/campcruiserhud.js')) && /crMisWhy: mk\(/.test(src('src/campcruiserhud.js')) && /H\.crMis\.setText\(zvl \|\| campCruiserMissileLine\(S\)\)/.test(src('src/campcruiserhud.js')));
}

// ---- G. no way in ----
{
  g.run('__m(100, 3); window.P = campPanelNew();');
  check('the Q list has no row Reload missiles, shown or switched off: the table has no row of that id or that order, and no row shows a key of its own for it', J(`CAMP_PANELS.panels.every(p => p.rows.every(r => r && r.id !== 'sreload' && r.order !== 'reload' && r.cap !== 'reload'))`) && !J('campPanelRows(C, "cruiser")').some(r => r.id === 'sreload' || /reload/i.test(r.label)));
  g.run('window.__r = campPanelKey(P, C, "KeyR", 1234)');
  check('plain R is not a battle key: the lists do not take it, nothing runs, nothing is said, built, queued or paid', !J('__r.used') && !J('__r.ran') && !J('__r.say') && J('C.reloadAt') === 0 && J('C.queued') === 0 && J('Math.floor(C.ore)') === 100 && J('C.missiles') === 3 && J('!(C.keysUsed && C.keysUsed.reload)'), J('__r'));
  g.run('campPanelGo(P, C, "cruiser"); window.__r3 = campPanelKey(P, C, "KeyR", 10)');
  check('nor with the Q list open: nothing runs and the list stays open', !J('__r3.ran') && J('campPanelOpen(P)') === 'cruiser');
  const scene = src('src/campaignscene.js');
  check('the scene has no R of its own: it names neither the reload key nor the code KeyR (the old guard that left Shift+R to the browser went with the key: nothing in a battle reads R now), and the lists\' keys have no reload branch', !/campKeyIs\('reload'/.test(scene) && !/KeyR/.test(scene) && !/campKeyIs\('reload'/.test(src('src/camppanel.js')) && !/sreload/.test(src('src/camppanel.js')));
  const strip = t => JSON.parse(g.run(`JSON.stringify(typeof campIntent === 'function' ? campIntent(${JSON.stringify(t)}) : null)`));
  const w = ['reload', 'reload missiles', 'reload the missiles', 'rearm', 'build missiles', 'build more missiles', 'restock the rack'].map(t => [t, strip(t)]);
  check('the strip: "reload", "reload missiles", "build more missiles" and the like are no order (null), and above all not a missile fired', w.every(([t, r]) => r === null), JSON.stringify(w.filter(([t, r]) => r !== null)));
  check('and the words for the launcher are still the launcher: "fire missiles", "missiles at the mothership", "launch missiles"', ['fire missiles', 'missiles at the mothership', 'launch missiles'].every(t => (strip(t) || {}).act === 'fleet_missiles') && (strip('launch') || {}).act === 'fleet_launch');
  check('the ship computer has no act for it: neither its table nor the list the model is told', !/fleet_reload/.test(src('src/shipcomputer.js')) && !/act: 'fleet_reload'/.test(src('src/campaign.js')));
  // no shown text names R for missiles: every text of the built content, the key table's rows, the lists' rows and the refusals' short words
  const texts = J(`Object.keys(UI_TEXT).map(k => [k, String(UI_TEXT[k])])`);
  const named = texts.filter(([k, t]) => /\{keyreload\}/.test(t) || (/\bR\b/.test(t) && /missile|rack|magazine|reload/i.test(t)) || /\b(?:press|hit|tap)\s+R\b/i.test(t));
  check('no text of the game names the R key for missiles, and none asks for {keyreload}', named.length === 0, JSON.stringify(named.slice(0, 6)));
  check('no key row of the controls table (the H page, the Controls tab) shows R in a battle, and none speaks of queueing or building a missile', J(`CONTROLS.find(c => c.id === 'campaign').rows.filter(r => r.k.indexOf('R') >= 0 || /queue|build a missile|reload/i.test(r.t)).map(r => r.k.join() + ':' + r.t)`).filter(x => !/^R:(?:.*)(?:card|restart)/i.test(x)).length === 0, JSON.stringify(J(`CONTROLS.find(c => c.id === 'campaign').rows.filter(r => r.k.indexOf('R') >= 0 || /queue|build a missile|reload/i.test(r.t)).map(r => r.k.join() + ':' + r.t)`)));
  check('the keys page and the key map have no reload item, the teaching chips no R chip, and the refusals\' short words none of the order\'s', !J(`SCRKEYS.groups.some(gr => gr.rows.some(r => r[0] === 'reload'))`) && J(`typeof SCRKEYSMAP.place.reload`) === 'undefined' && J(`typeof SCRKEYSMAP.works.reload`) === 'undefined' && !J(`scrKeysDemoHas('reload')`) && !J(`CAMP_TEACH.some(r => r.cap === 'reload' || r.id === 'r')`) && J(`typeof CAMP_PANELS.why.rackfull`) === 'undefined' && J(`typeof CAMP_PANELS.shortWhy.reloading`) === 'undefined');
}


console.log(failed ? `\nFAIL: ${failed} of ${n} checks` : `\nMISSILE COST PASS (${n} checks)`);
process.exit(failed ? 1 : 0);
