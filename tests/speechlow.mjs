// smoke: the speaker's box low on the screen and no bars of his own in the middle (Troy, 18 Dec 2026; src/campspeechlow.js): while the crew tabs are up the box stands at the foot of the window just over the row of the edge pills and the key row, and the bars of the ship he flies are not drawn; no tabs, or ?speechlow=0: as on 17 Dec (plain Node, no Chrome)
// Troy: "think we need to move the speech down.. and think we can remove the hale shield/hull.. since its on the left". Run: node tests/speechlow.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame } from './nodegame.mjs';

let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 700) + ')' : ''}`); } };
function mk(addr = '?preview=1', tune = '') { // the game page's mission 1.1 on a lane address (W and E order the wing: the crew tabs are on), as tests/crewtabs.mjs
  const g = nodeGame({ m1story: 'table', store: new Map() });
  const J = e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`));
  g.run(`{ location = { search: '${addr}', pathname: '/night-all/index.html' }; CAMP.cockpit.fleetq = 1; CAMP.flags.pagehud = true; ${tune} // (the page HUD is on for a player; the plain Node game has it off)
    campFleetQInstall(false); campWeInstall(false);
    const C = window.C = campNew(1, [], { seed: 3, mission: 0 }); campCockpitStartPilot(C);
    for (let i = 0; i < 120; i++) campStep(C, 1 / 60);
    window.sc = (extra) => Object.assign({ camp: C, mode: 'play', mp: null }, extra || {}); }`);
  return { g, J, run: s => g.run(`{ ${s} }`) };
}
const on = mk(), K = on.J('CAMPSPEECHLOW'), F = on.J('M1SCENE_FOOT'), bars = on.J('campHealthGeom(1, "left")'), A = on.J('AVBOX.foot');
const meet = (a, b) => a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;

console.log('A. the switch');
check('1 on in the table, and so in a battle with the crew tabs', on.J('[CAMP.flags.speechlow, campSpeechLowOn(), campCrewTabsOn(C), campSpeechLow(C)]').join() === 'true,true,true,true');
{ const off = mk('?preview=1&speechlow=0');
  check('2 ?speechlow=0: off (the tabs stay)', off.J('[campSpeechLowOn(), campCrewTabsOn(C), campSpeechLow(C)]').join() === 'false,true,false');
  check('3 the flag false: off', mk('?preview=1', 'CAMP.flags.speechlow = false;').J('campSpeechLow(C)') === false);
  check('4 no tabs (?crewtabs=0, the tabs\' flag off, ?juice=0, ?pagehud=0, no battle): not low, whatever the switch says', mk('?preview=1&crewtabs=0').J('[campSpeechLowOn(), campSpeechLow(C)]').join() === 'true,false'
    && mk('?preview=1', 'CAMP.flags.crewtabs = false;').J('campSpeechLow(C)') === false && mk('?preview=1&juice=0').J('campSpeechLow(C)') === false && mk('?preview=1&pagehud=0').J('campSpeechLow(C)') === false && on.J('campSpeechLow(null)') === false); }

console.log('B. his own bars');
{ const off = mk('?preview=1&speechlow=0'), noTabs = mk('?preview=1&crewtabs=0');
  check('5 not drawn while the tabs have them; drawn with the switch off and with no tabs', on.J('campHealthMineShown(C)') === false && off.J('campHealthMineShown(C)') === true && noTabs.J('campHealthMineShown(C)') === true && on.J('campHealthMineShown(null)') === true);
  check('6 the bar code asks that before it draws his block', /if \(mr && campHealthMineShown\(C\)\) campHealthBars\(V\.g, V\.tl, /.test(readFileSync(new URL('../src/camphealth.js', import.meta.url), 'utf8')));
  const t = on.J(`(() => { const u = campCockpitFlown(C), T = id => campCrewTabsModel(C).tiles.find(t => t.id === id), a = T('hale'); u.hp = u.maxHp * 0.3; u.hurtAt = C.t; const b = T('hale'); u.hurtAt = C.t - 60000; u.fshHitAt = C.t - 60000; const c = T('hale'); return { self: a.self, sh: a.shield, hull: a.hull, fire: b.tone, hurt: c.tone, n: c.hull.n }; })()`);
  check('7 his tab has what the bars had: shield and hull with their numbers, a flash when he is hit, a pulse when the hull is low', t.self === true && t.sh && t.sh.frac === 1 && t.sh.n > 0 && t.hull && t.hull.frac === 1 && t.hull.n > 0 && t.fire === 'fire' && t.hurt === 'hurt' && t.n > 0, JSON.stringify(t));
  check('8 the page knows no bars are there (no fade for a ship "under" them, no pill kept off them); with the target\'s bars on, theirs alone', on.J('campPageHudBarsRect(sc(), 0, 0)') === null && off.J('campPageHudBarsRect(sc(), 0, 0)').h === bars.h
    && (() => { const R = mk('?preview=1', 'CAMP.flags.targetbars = true;').J('[campPageHudBarsRect(sc(), 0, 0), campTBarsGeom(1)]'); return R[0] && R[0].h === R[1].h && R[0].y === R[1].y + R[1].h / 2; })()); }

console.log('C. where the box stands');
const chip = (b, kt) => on.J(`campSpeechLowChip(${b}, ${kt})`), pill = on.J('campPageHudPillSize("2 Miner \\u00b7 543 km")');
{ const c = chip(720, 0), y = on.J('m1sceneFootY(sc(), 96)');
  check('9 the row of the edge pills is over the key row and inside the window', c.y1 <= 720 - K.keys - K.edge + 1 && c.y1 - c.y0 >= pill.h && c.y0 > 720 / 2, JSON.stringify(c));
  check('10 the box\'s foot is its own small gap over that row, for every height it has', [96, 112, 137].every(h => on.J(`m1sceneFootY(sc(), ${h})`) + h / 2 === c.y0 - F.gap) && F.gap >= 6 && F.gap <= 16, String(y));
  check('11 that is lower than it stood over his bars, and wholly in the lower part of the screen', y + 48 > bars.y - F.gap && y - 48 > 720 * 0.6, `${y} ${bars.y}`);
  const off = mk('?preview=1&speechlow=0'), noTabs = mk('?preview=1&crewtabs=0');
  check('12 ?speechlow=0, and no tabs: over his bars, as on 17 Dec', off.J('m1sceneFootY(sc(), 96)') + 48 === bars.y - F.gap && noTabs.J('m1sceneFootY(sc(), 96)') + 48 === bars.y - F.gap && on.J('m1sceneFootY(null, 96)') + 48 === bars.y - F.gap); }
{ // every window: the safe area's offset under a tall window (oy), the key row's top where the page has measured it (from the canvas's top, less oy), and none
  const cases = [[0, 0], [0, 668], [0, 640], [60, 0], [60, 728], [140, 0], [140, 800], [300, 0], [300, 965]];
  const R = cases.map(([oy, kt]) => on.J(`(() => { const keep = FILL.now.oy; try { FILL.now.oy = ${oy}; const s = sc({ pageKeyTop: ${kt} }); return [96, 112, 137].map(h => { const y = m1sceneFootY(s, h), f = avbFoot(2000, 180, 3), L = avbLayout(W, H, y, null, { w: f.w, h }), cam = m1lookCommRect(L.band, null, M1SCENE_FOOT.cam, H + ${oy}); return { oy: ${oy}, kt: ${kt}, h, y, band: L.band, cam, chip: campSpeechLowChip(H + ${oy}, ${kt}), sel: campSelPanelRect(0, ${oy}) }; }); } finally { FILL.now.oy = keep; } })()`)).flat();
  const box = r => ({ x0: Math.min(r.band.x - r.band.w / 2, r.cam.x), x1: r.band.x + r.band.w / 2, y0: r.band.y - r.band.h / 2, y1: r.band.y + r.band.h / 2 });
  const bad = (f) => R.filter(r => !f(r, box(r))).map(r => [r.oy, r.kt, r.h, r.y].join('/')).join(' ');
  check('13 the widest box and its ship camera never meet the row of the edge pills (a pill anywhere along the foot), in any window', !bad((r, b) => !meet(b, { x0: -4000, x1: 4000, y0: r.chip.y0, y1: r.chip.y1 }) && b.y1 <= r.chip.y0 - F.gap + 0.01), bad((r, b) => b.y1 <= r.chip.y0 - F.gap + 0.01));
  check('14 nor the key row, nor the window\'s foot', !bad((r, b) => b.y1 < (r.kt > 0 ? r.kt : 720 + r.oy - K.keys) && b.y1 < 720 + r.oy));
  check('15 nor the "Hale selected" panel at the bottom left (it starts under the box\'s foot)', !bad((r, b) => r.sel.y >= b.y1));
  { const G = on.J('campCrewTabsGeo(true, 0, 720)'); check('16 nor the crew tabs, grown: they end left of the ship camera', !bad((r, b) => b.x0 > G.x + G.w), JSON.stringify(G)); }
  check('17 it is in the middle and never pushed up into the goal panel', !bad((r, b) => r.band.x === 640 && b.y0 >= F.top));
  check('17b the ship camera is shown beside it in every window (it is not dropped for being low), level with it', R.every(r => r.cam && r.cam.y === r.band.y - r.band.h / 2 && r.cam.h === r.band.h) && /campSpeechLow\(C\) \? H \+ \(typeof fillOy === 'function' \? fillOy\(\) : 0\) : 0\)/.test(readFileSync(new URL('../src/m1look.js', import.meta.url), 'utf8')));
  check('18 a taller window: the box goes down with the window\'s foot (it is not left in the middle)', on.J(`(() => { const keep = FILL.now.oy; try { FILL.now.oy = 140; return m1sceneFootY(sc(), 96); } finally { FILL.now.oy = keep; } })()`) === on.J('m1sceneFootY(sc(), 96)') + 140);
  check('19 the page\'s own measure of the key row is used when it has one', chip(720, 640).y1 === 640 - K.edge && chip(720, 0).y1 !== chip(720, 640).y1 && chip(720, 9999).y1 === chip(720, 0).y1); }
{ const R = on.J(`(() => { const keep = campDock0Panel; try { campDock0Panel = () => ({ rows: [1, 2, 3] }); const P = campDock0PanelRect(3); return { y: m1sceneFootY(sc({ juice: { dock0: { on: true } } }), 112), P }; } finally { campDock0Panel = keep; } })()`);
  check('20 while the docking panel is up the box stands over the panel, as before', R.y + 56 === R.P.y - F.gap, JSON.stringify(R));
  const T = mk('?preview=1', 'CAMP.flags.targetbars = true;').J(`(() => { const keep = FILL.now.oy; try { FILL.now.oy = 200; return [m1sceneFootY(sc(), 96), campTBarsGeom(1).y]; } finally { FILL.now.oy = keep; } })()`);
  check('21 where a battle has the target\'s bars the box is never on them', T[0] + 48 <= T[1] - F.gap, JSON.stringify(T)); }
{ const st = mk('?preview=1').J(`(() => { const pills = campPageHudEdgeFit([{ x: 640, y: 9999, w: ${pill.w}, h: ${pill.h} }], [], 668); return pills[0]; })()`), c = chip(720, 668);
  check('22 a pill the page puts at the foot (its own fit, the key row its floor) is inside the row this file keeps clear', st.y - pill.h / 2 >= c.y0 - 0.01 && st.y + pill.h / 2 <= c.y1 + 0.01, JSON.stringify([st, c])); }

console.log('D. the wiring');
{ const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8'), ph = readFileSync(new URL('../src/camppagehud.js', import.meta.url), 'utf8');
  check('23 the file is on the page; the page HUD hands the scene the key row\'s top', /<script src="src\/campspeechlow\.js"><\/script>/.test(html) && /s\.pageKeyTop = keyTop > 0 \? keyTop - soy : 0;/.test(ph));
  check('24 a cinematic keeps its own place', on.J('m1sceneSubYNow(sc(), { low: true, sy: 500 }, 96)') === 500 && on.J('m1sceneSubYNow(sc(), { low: false, sy: 134 }, 96)') === on.J('m1sceneFootY(sc(), 96)')); }

console.log(failed ? `\nSPEECHLOW FAIL: ${failed} of ${n} checks failed` : `\nall ${n} checks passed`);
process.exit(failed ? 1 : 0);
