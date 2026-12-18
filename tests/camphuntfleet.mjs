// smoke: the fixes of the hunt on the new Level 1 flown start to finish (card space-game-hunt-l1-fleet, docs/night/hunt-l1-fleet.md), each pinned; the lost card's tip names the key of the list the escort row is in (W, the all-squads list) and the row (cards one-list-keys, list-shortcuts) (plain Node, no Chrome)
// Run: node tests/camphuntfleet.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame } from './nodegame.mjs';

let failed = 0;
const check = (name, cond, detail = '') => { if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 400) + ')' : ''}`); } };
const g = nodeGame();
g.run('CAMP.bay.startOut = false; // this suite\'s set-up is the old start: the pilots begin in the bay (the game starts them out beside the cruiser: card space-game-keys-orders; tests/campkeysorders.mjs has the new start)');
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));

// ---- 1. the map has no V key (the scout-escort was cut, card space-game-cut-escorts) and no T key (the fork was cut, card space-game-cut-lane-fork) ----
g.run(`window.__mapkeys = (sel, set) => { const mp = { rows: [{ id: 'goal', kind: 'convoy', group: 'goal' }, { id: 'convoy:freighter-t1', kind: 'convoy', group: 'convoys' }, { id: 'lane:short', kind: 'lane', group: 'route' }, { id: 'lane:long', kind: 'lane', group: 'route' }], selId: sel, setId: set, flewId: set, userSel: true };
  const s = { mp, camp: {} }; return { v: campMapKey(s, 'KeyV'), t: campMapKey(s, 'KeyT') }; };`);
const a = J(`__mapkeys('lane:long', 'convoy:freighter-t1')`);
check('V and T are no keys of the map: neither is claimed (V scouted before the escort ship was cut, T took a lane before the fork was cut)', a.v === false && a.t === false, JSON.stringify(a));
check('the map has no Scout button and no Scout function any more', !/btnScout|campMapScout|KeyV/.test(readFileSync(new URL('../src/campmapdraw.js', import.meta.url), 'utf8')));

// ---- 2. a toast that came after a long one does not show the tail of it ----
// A message that wraps on two lines used to be remembered by its LAST LINE: a toast within 1.5 s of it was "paired" with that fragment, and the box showed the fragment on top. 1.1's own hints
// were cut: "The leader blocks the way. Send the transport past it: Q, CONVOY, 3 is Run for it." then "Pirate leader ahead. Heavy ship." showed "Q, CONVOY, 3 is Run for it." over the second line.
// (Those were the keys of the old panels. Since card one-list-keys the hint reads "Q, then Convoy: run for it": the fleet list's key and the row's own words; the rule pinned here is the toast's, whatever the words.)
g.run(`window.__toastShows = (first, second) => { const shown = [], mk = () => new Proxy(function () {}, { get: (t, k) => (k === 'then' ? undefined : mk()), apply: () => mk() });
  const s = { time: { now: 1000 }, add: { text: (x, y, txt) => { shown.push(txt); return mk(); }, rectangle: () => mk() }, tweens: { add: () => {} }, toasts: [] };
  toast(s, first); s.time.now = 1300; toast(s, second); return shown; };`);
const t1 = J(`__toastShows('The leader blocks the way. Send the transport past it: Q, CONVOY, 3 is Run for it.', 'Pirate leader ahead. Heavy ship.')`);
check('a short toast after a two-line one stands alone (the tail of the long one is not on top of it)', t1.length === 2 && t1[1] === 'Pirate leader ahead. Heavy ship.', JSON.stringify(t1));
const t2 = J(`__toastShows('Fighters, attack.', 'Missile away.')`);
check('two short toasts a moment apart still share the box, the first on top', t2.length === 2 && t2[1] === 'Fighters, attack.\nMissile away.', JSON.stringify(t2));
const t3 = J(`(() => { const shown = [], mk = () => new Proxy(function () {}, { get: (t, k) => (k === 'then' ? undefined : mk()), apply: () => mk() }); const s = { time: { now: 1000 }, add: { text: (x, y, txt) => { shown.push(txt); return mk(); }, rectangle: () => mk() }, tweens: { add: () => {} }, toasts: [] };
  toast(s, 'Fighters, attack.'); s.time.now = 1200; toast(s, 'Missile away.'); s.time.now = 1400; toast(s, 'Power to shields.'); return shown; })()`);
check('three short toasts in a row: the box holds the last two, as before', t3[2] === 'Missile away.\nPower to shields.', JSON.stringify(t3));

// ---- 3. 1.1 has one Transport: its goal does not say "Haulers" ----
// The HUD line, the briefing's goal (and the ship computer's summary, which reads the HUD line) said "Haulers delivered: 0 of 1." in a mission of one Transport that the rest of the game
// calls "the transport" ("Transport is under way.", "Transport has arrived."). A deliver row may say `word: 'transport'`; 1.3's three haulers keep the old words.
const g11 = J(`(() => { const C = campNew(1, [], { seed: 1, mission: 0 }); campStep(C, 1 / 30); return { hud: campObjective(C), brief: campHubBrief(campProgressNew(), 1, 0).objectives, sum: campSummary(C) }; })()`);
check('1.1: the HUD goal says "Transport arrived: 0 of 1."', g11.hud === 'Transport arrived: 0 of 1.', g11.hud);
check('1.1: the briefing\'s goal says the same, and the ship computer is told it', g11.brief.length === 1 && g11.brief[0] === 'Transport arrived: 0 of 1.' && g11.sum.indexOf('Goal: Transport arrived: 0 of 1.') >= 0, JSON.stringify([g11.brief, g11.sum.slice(0, 120)]));
const g13 = J(`(() => { const C = campNew(1, [], { seed: 1, mission: 2 }); campStep(C, 1 / 30); return { hud: campObjective(C), brief: campHubBrief(campProgressNew(), 1, 2).objectives }; })()`);
check('1.3: the three haulers keep "Haulers delivered", and say both numbers (card space-game-b3-d-panel-cap-pill-goal: three fly, one must arrive: "0 of 3, need 1", not "0 of 1"); the briefing says the same', g13.hud === 'Haulers delivered: 0 of 3, need 1.' && g13.brief[0] === 'Haulers delivered: 0 of 3, need 1.', JSON.stringify(g13));
const g13r = J(`(() => { const C = campNew(1, [], { seed: 1, mission: 2 }); const need = campObjectives(C).find(o => o.type === 'deliver').need, hud = campPageHudGoal(C); C.delivered = 1; for (let i = 0; i < 2; i++) campStep(C, 1 / 30); return { need, flying: C.L.convoys.length, hud, after: campObjective(C), win: C.L.objectives[0].n }; })()`);
check('1.3: only how the goal is written changed: it still needs 1 (the row\'s n and the objective\'s need), three fly; the goal panel reads "0 / 3, need 1" (label "Haulers delivered"); with one counted home (none of the other two has left yet) it is "Haulers home: 1. Still flying: 3."', g13r.need === 1 && g13r.win === 1 && g13r.flying === 3 && g13r.hud.label === 'Haulers delivered' && g13r.hud.value === '0 / 3, need 1' && g13r.after === 'Haulers home: 1. Still flying: 3.', JSON.stringify(g13r));
const g11b = J(`(() => { const C = campNew(1, [], { seed: 1, mission: 0 }); campStep(C, 1 / 30); return { hud: campObjective(C), flying: C.L.convoys.length }; })()`);
check('1.1: one transport and one needed: the words are as they were (no "of 3, need 1")', g11b.flying === 1 && g11b.hud === 'Transport arrived: 0 of 1.', JSON.stringify(g11b));

const l11 = J(`(() => { const C = campNew(1, [], { seed: 1, mission: 0 }); return campLoseLines(C, 'convoy'); })()`), l13 = J(`(() => { const C = campNew(1, [], { seed: 1, mission: 2 }); return campLoseLines(C, 'convoy'); })()`);
check('1.1: the lost card says the transport is lost; 1.3 says the haulers', l11[0] === 'The transport is lost.' && l13[0] === 'The haulers are lost.', JSON.stringify([l11[0], l13[0]]));
check('1.1\'s lost card tip names the transport, the pick keys and the order key from the key table ("pick it (E), then Enter": the friendly key and the one order key), 1.3\'s the haulers; no brace and no digit is left in either; and E then its digit, then Enter, is the guard order (card space-game-keys8-e-digit: E steps in number order, a digit jumps)', (() => { const way = J(`'(' + campKeyVar('keyfriendlies') + '), then ' + campKeyVar('keyorder')`); return l11.length === 3 && way === '(E), then Enter' && l11[2] === 'Guard the transport: pick it ' + way + '.' && l13[2] === 'Guard the haulers: pick one ' + way + '.' && l11[2].replace('transport', 'haulers').replace('it', 'one') === l13[2].replace('pick one', 'pick one') && !/[{}]|\d/.test(l11[2] + l13[2]) && J(`campKeyIs('order', 'Enter') && campKeyIs('friendlies', 'KeyE') && !campKeyIs('friendlies', 'KeyO')`)
  && J(`(() => { const C = campNew(1, [], { seed: 1, mission: 0 }), P = campPanelNew(); const t = campSpawn(C, 'freighter', C.carrier.x + 500, C.carrier.y); t.id = 'freighter-tt'; C.by[t.id] = t; t.cname = 'Transport'; t.named = true; t.dest = { x: C.carrier.x + 9000, y: C.carrier.y }; const k = campPanelKey(P, C, 'KeyE', 0), n = campFriNumbered(C).find(e => e.id === 'freighter-tt').number, k2 = campPanelKey(P, C, 'Digit' + n, 0), r = campPanelKey(P, C, 'Enter', 0); return k.used && k.open === 'friends' && k2.ok && C.fsel === 'freighter-tt' && r.ran && r.ok && r.row === 'guard'; })()`); })(), JSON.stringify([l11[2], l13[2]]));

const dl = J(`['camp.o.deliver', 'camp.o.deliver.transport'].map(k => uiText(k, { got: 0, need: 1 }).length)`);
check('both deliver goals fit one line of the map\'s column (15 px type, 246 px: 27 letters): "Transport delivered: 0 of 1." wrapped its "1." alone', dl.every(n => n <= 27), JSON.stringify(dl));
const dw = J(`toastWrap(uiText('camp.o.deliver.of', { got: 0, total: 3, need: 1 }), 27)`);
check('the "of 3, need 1" goal (34 letters) wraps in the map\'s column at the comma, the need on its own second line ("need 1."), not a figure alone', dw.length === 2 && dw[0] === 'Haulers delivered: 0 of 3,' && dw[1] === 'need 1.', JSON.stringify(dw));

// ---- 4. there is no Scout order any more (the scout-escort was cut, card space-game-cut-escorts): no function, no act, no words ----
check('no Scout order: campScoutDo is gone and "scout Mars" is no order', J(`typeof campScoutDo`) === 'undefined' && J(`campIntent('scout mars')`) === null && J(`campOrder(campNew(1, [], { seed: 1 }), 'scout', 'mars').ok`) === false);

// ---- 5. the briefing counts every pirate 1.1 sends: the leader brings two skiffs ----
// "Expect 6 pirate skiffs, 2 pirate torpedo boats, the pirate leader": the flight met 8 skiffs (the distress call's 2, the ambush's 4 and the 2 that come with the leader).
const en = J(`campBriefEnemies(1, 0)`), seen = J(`(() => { const C = campNew(1, [], { seed: 1, mission: 0 }), L = C.L, k = {}; (L.waves || []).forEach(w => { if (w.lane && w.lane !== 'short') return; Object.keys(w.ships || {}).forEach(s => { k[s] = (k[s] || 0) + w.ships[s]; }); });
  (L.rivals || []).forEach(r => Object.keys(r.escorts || {}).forEach(s => { k[s] = (k[s] || 0) + r.escorts[s]; })); return k; })()`);
const sk = en.list.find(e => e.kind === 'skiff'), tb = en.list.find(e => e.kind === 'tboat');
check('1.1\'s briefing says 12 skiffs and 5 torpedo boats (the distress call, the group that goes for the transport after it, the ambush, the leader\'s two and the probe\'s two: card space-game-b7-level1; 10 before it)', sk && sk.n === 12 && tb && tb.n === 5 && /12 pirate skiffs/.test(en.line), en.line);
check('and that is what the mission\'s rows send down the default lane (the count is read from them)', seen.skiff === 12 && seen.tboat === 5, JSON.stringify(seen));

// ---- 6. the briefing's mining goal starts from the ore you carry, as the HUD does ----
// 1.2's HUD says "Mine ore: 60 of 450." from the first second (the store holds what the ready room's pocket held); the briefing said "0 of 450." whatever you carried (the goal was 190 until card space-game-tune-l1-notes).
const ob = J(`(() => { const P = campProgressNew(); P.ore = 60; const a = campHubBrief(P, 1, 1).objectives[0]; P.ore = 142; const b = campHubBrief(P, 1, 1).objectives[0]; P.ore = 500; const c = campHubBrief(P, 1, 1).objectives[0];
  const C = campNew(1, [], { seed: 1, mission: 1, ore: 60 }); campStep(C, 1 / 30); return [a, b, c, campObjective(C)]; })()`);
check('1.2: the briefing says "Mine ore: 0 of 450." whatever is carried in (60, 142 or 500), and the HUD says the same at the start: the goal counts this mission\'s ore (PIN MOVED 17 Dec 2026: the cruiser starts with 300 ore, which would have begun the goal two thirds done; it read 60, 142 and 450 of 450)', ob[0] === 'Mine ore: 0 of 450.' && ob[1] === 'Mine ore: 0 of 450.' && ob[2] === 'Mine ore: 0 of 450.' && ob[3] === 'Mine ore: 0 of 450.', JSON.stringify(ob));

// ---- 7. a wing order names the ship by its words, not its id ----
// "Fighters, attack the tboat." and "Fighters, attack the pirateleader." were the toasts of 1.1's two key targets (the walkthrough says shoot the torpedo boats first).
const nm = J(`(() => { const C = campNew(1, [], { seed: 1, mission: 0 }); const out = {}; ['skiff', 'tboat', 'pirateleader', 'raider', 'gunship'].forEach(k => { const u = campSpawn(C, k === 'pirateleader' ? 'skiff' : k, C.carrier.x + 900, C.carrier.y); if (k === 'pirateleader') u.kind = 'pirateleader'; out[k] = campWingShipName(C, u); });
  const f = campSpawn(C, 'fighter', C.carrier.x + 100, C.carrier.y); out.fighter = campWingShipName(C, f); return out; })()`);
check('a wing order names an enemy by its kind\'s words: the skiff, the torpedo boat, the pirate leader, the raider, the gunship; one of ours "our fighter"', nm.skiff === 'the skiff' && nm.tboat === 'the torpedo boat' && nm.pirateleader === 'the pirate leader' && nm.raider === 'the raider' && nm.gunship === 'the gunship' && nm.fighter === 'our fighter', JSON.stringify(nm));

if (failed) { console.log(`\nHUNT FLEET: ${failed} FAILED`); process.exit(1); }
console.log('\nHUNT FLEET: all passed');
