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
  check('10 the box stands right at the foot of the window (its foot a small margin over it), for every height it has; where the key strip is too near for even its least width, over the pills\' row as on the first day', [96, 112, 137].every(h => on.J(`m1sceneFootY(sc(), ${h})`) + h / 2 === 720 - K.foot && on.J(`m1sceneFootY(sc({ pageKeyLeft: 760 }), ${h})`) + h / 2 === c.y0 - F.gap) && K.foot >= 4 && K.foot <= 16, String(y));
  check('11 that is lower than it stood over his bars, and wholly in the lower part of the screen', y + 48 > bars.y - F.gap && y - 48 > 720 * 0.6, `${y} ${bars.y}`);
  const off = mk('?preview=1&speechlow=0'), noTabs = mk('?preview=1&crewtabs=0');
  check('12 ?speechlow=0, and no tabs: over his bars, as on 17 Dec', off.J('m1sceneFootY(sc(), 96)') + 48 === bars.y - F.gap && noTabs.J('m1sceneFootY(sc(), 96)') + 48 === bars.y - F.gap && on.J('m1sceneFootY(null, 96)') + 48 === bars.y - F.gap); }
{ // every window: the safe area's offset under a tall window (oy), the key row's top where the page has measured it (from the canvas's top, less oy), and none
  const cases = [[0, 0], [0, 668], [0, 640], [60, 0], [60, 728], [140, 0], [140, 800], [300, 0], [300, 965]];
  const R = cases.map(([oy, kt]) => on.J(`(() => { const keep = FILL.now.oy; try { FILL.now.oy = ${oy}; const s = sc({ pageKeyTop: ${kt} }); return [96, 112, 137].map(h => { const y = m1sceneFootY(s, h), f = avbFoot(2000, 180, 3), L = avbLayout(W, H, y, null, { w: f.w, h }, (M1SCENE_FOOT.cam + M1LOOK.comm.gap) / 2), cam = m1lookCommRect(L.band, null, M1SCENE_FOOT.cam, H + ${oy}); return { oy: ${oy}, kt: ${kt}, h, y, band: L.band, cam, chip: campSpeechLowChip(H + ${oy}, ${kt}), sel: campSelPanelRect(0, ${oy}) }; }); } finally { FILL.now.oy = keep; } })()`)).flat();
  const box = r => ({ x0: Math.min(r.band.x - r.band.w / 2, r.cam.x), x1: r.band.x + r.band.w / 2, y0: r.band.y - r.band.h / 2, y1: r.band.y + r.band.h / 2 });
  const bad = (f) => R.filter(r => !f(r, box(r))).map(r => [r.oy, r.kt, r.h, r.y].join('/')).join(' ');
  check('13 the pills at the foot are put over the box while it is up (their floor is its top less a gap), in any window, and at the key row again when it is gone', R.every(r => { const b = box(r), fl = on.J(`campSpeechLowPillFloor(${JSON.stringify({ x: r.band.x, y: r.band.y, w: r.band.w, h: r.band.h })}, ${r.kt}, ${720 + r.oy})`); return fl === Math.round(b.y0 - K.pillGap) && fl < b.y0; }) && on.J('campSpeechLowPillFloor(null, 668, 720)') === 668 && on.J('campSpeechLowPillFloor(null, 0, 720)') === 0 && on.J('campSpeechLowPillFloor({ x: 640, y: 200, w: 300, h: 96 }, 668, 720)') === 668);
  check('14 the box is inside the window, its foot the margin over the window\'s foot', !bad((r, b) => Math.abs(b.y1 - (720 + r.oy - K.foot)) < 0.01), bad((r, b) => Math.abs(b.y1 - (720 + r.oy - K.foot)) < 0.01));
  check('15 the widest unit (the ship camera and the box) is clear of the "Hale selected" panel at the bottom left: it starts right of it', !bad((r, b) => b.x0 > r.sel.x + r.sel.w), bad((r, b) => b.x0 > r.sel.x + r.sel.w));
  { const G = on.J('campCrewTabsGeo(true, 0, 720)'); check('16 nor the crew tabs, grown: they end left of the ship camera', !bad((r, b) => b.x0 > G.x + G.w), JSON.stringify(G)); }
  check('17 the unit is in the middle and never pushed up into the goal panel', !bad((r, b) => Math.abs((b.x0 + b.x1) / 2 - 640) <= 1 && b.y0 >= F.top), bad((r, b) => Math.abs((b.x0 + b.x1) / 2 - 640) <= 1));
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
  check('24 over the flight the place is the foot\'s; with the switch off a cinematic keeps the place it had', on.J('m1sceneSubYNow(sc(), { low: false, sy: 134 }, 96)') === on.J('m1sceneFootY(sc(), 96)') && mk('?preview=1&speechlow=0').J('m1sceneSubYNow(sc(), { low: true, sy: 500 }, 96)') === 500); }

console.log('E. centred as one unit, the lowest thing in the bottom centre, and the cinematic (Troy, 18 Dec 2026: "shouldnt it be more centered.. and closer to the bottom?")');
{ const WIN = [[0, 0], [88, 0], [0, 140], [320, 0]]; // three shapes of window and the plain one: the safe area's offsets (ox, oy)
  const at = (ox, oy, body) => on.J(`(() => { const k = [FILL.now.ox, FILL.now.oy]; try { FILL.now.ox = ${ox}; FILL.now.oy = ${oy}; ${body} } finally { FILL.now.ox = k[0]; FILL.now.oy = k[1]; } })()`);
  const camOn = `{ hud: { m1look: { comm: { on: true, rect: { x: 0, y: 0, w: M1SCENE_FOOT.cam, h: 96 } } } } }`;
  const U = WIN.map(([ox, oy]) => at(ox, oy, `const out = []; [[300, 96], [470, 96], [600, 112]].forEach(q => { [false, true].forEach(cam => { const s = sc(cam ? ${camOn} : {}), dx = campSpeechLowDx(s), y = m1sceneFootY(s, q[1]), L = avbLayout(W, H, y, null, { w: q[0], h: q[1] }, dx), c = cam ? m1lookCommRect(L.band, null, M1SCENE_FOOT.cam, H + ${oy}) : null;
      out.push({ cam, dx, x0: c ? c.x : L.band.x - L.band.w / 2, x1: L.band.x + L.band.w / 2, y1: L.band.y + L.band.h / 2, mid: (W + 2 * ${ox}) / 2 - ${ox} /* the window's middle in the safe area's numbers: the safe area stands in the middle of the window (src/fillwindow.js) */, foot: H + ${oy}, inBox: L.portrait.x - L.portrait.w / 2 >= L.band.x - L.band.w / 2 && L.words.x + L.words.w <= L.band.x + L.band.w / 2 + 0.01, hasCam: !!c }); }); }); return out;`)).flat();
  check('25 no ship camera: the box is centred on the window, within a pixel, at every window shape and every width it has', U.filter(u => !u.cam).every(u => Math.abs((u.x0 + u.x1) / 2 - u.mid) <= 1 && u.dx === 0), JSON.stringify(U.filter(u => !u.cam).map(u => [(u.x0 + u.x1) / 2, u.mid])));
  check('26 with the ship camera beside it: the UNIT (camera and box) is centred within a pixel; the box stands half the camera\'s width to the right', U.filter(u => u.cam).every(u => u.hasCam && Math.abs((u.x0 + u.x1) / 2 - u.mid) <= 1 && u.dx === (F.cam + on.J('M1LOOK.comm.gap')) / 2), JSON.stringify(U.filter(u => u.cam).map(u => [(u.x0 + u.x1) / 2, u.mid, u.hasCam])));
  check('27 and it is the lowest thing there: its foot the margin over the window\'s foot in every window; the portrait and the words are inside it', U.every(u => Math.abs(u.y1 - (u.foot - K.foot)) < 0.01 && u.inBox));
  const e = on.J('(() => { let x = 0; const a = []; for (let i = 0; i < 40; i++) { x = campSpeechLowEase(x, 64); a.push(x); } return [a[0], a[39], campSpeechLowEase(64, 64), campSpeechLowEase(undefined, 0)]; })()');
  check('28 the box makes room for the camera by a short ease, no jump: a quarter of the way a frame, there in well under a second, and still when there', e[0] === 16 && e[1] === 64 && e[2] === 64 && e[3] === 0, JSON.stringify(e));
  const cap = on.J(`[campSpeechLowCap(sc({ pageKeyLeft: 981 })), campSpeechLowCap(sc({ pageKeyLeft: 1152 })), campSpeechLowCap(sc()), campSpeechLowCap(sc({ pageKeyLeft: 760 })), campSpeechLowAtFoot(sc({ pageKeyLeft: 981 })), campSpeechLowAtFoot(sc({ pageKeyLeft: 760 })), avbFoot(2000, 180, 2, 534).w, avbFoot(2000, 180, 2, 5000).w, avbFoot(2000, 180, 2, 0).w, avbFoot(2000, 180, 2, 100).w, avbFootWords(534), avbFootWords()]`);
  check('29 it keeps clear of the key strip at the bottom right: a near strip makes the box narrower (never under its least width, never wider than its most), and its words are wrapped for that width', cap[0] === 2 * (981 - K.side - 640) - K.cam && cap[0] < 600 && cap[1] > 600 && cap[2] === null && cap[3] < 300 && cap[4] === true && cap[5] === false && cap[6] === 534 && cap[7] === 600 && cap[8] === 600 && cap[9] === 300 && cap[10] === 534 - 30 - 62 && cap[11] === 600 - 30 - 62, JSON.stringify(cap));
  check('29b the unit\'s right end is then left of the strip, camera up or not', [981, 1040, 1152].every(kl => on.J(`(() => { const s = sc({ pageKeyLeft: ${kl} }), f = avbFoot(2000, 180, 2, campSpeechLowCap(s)); return [0, (M1SCENE_FOOT.cam + M1LOOK.comm.gap) / 2].every(dx => avbLayout(W, H, 664, null, f, dx).band.x + f.w / 2 <= ${kl} - CAMPSPEECHLOW.side + 0.01); })()`) === true));
  const pf = on.J(`(() => { const y = m1sceneFootY(sc(), 96), talk = { x: 640, y, w: 400, h: 96 }, fl = campSpeechLowPillFloor(talk, 668, 720), it = { x: 640, y: 9999, w: ${pill.w}, h: ${pill.h} }; const up = campPageHudEdgeFit([it], [talk], fl)[0], down = campPageHudEdgeFit([it], [], campSpeechLowPillFloor(null, 668, 720))[0]; return { top: y - 48, fl, up: up.y + ${pill.h} / 2, upx: up.x, down: down.y + ${pill.h} / 2 }; })()`);
  check('30 while a line is up a pill at the bottom centre sits just over the box, on its own place sideways; when the line ends it is back down at the key row (the page\'s own fit; the stylesheet eases the way)', pf.up <= pf.top && pf.up > pf.top - 20 && pf.upx === 640 && pf.down > pf.top && pf.down <= 668, JSON.stringify(pf));
  const css = readFileSync(new URL('../src/camppagehud.css', import.meta.url), 'utf8'), ph = readFileSync(new URL('../src/camppagehud.js', import.meta.url), 'utf8');
  check('31 the page gives the pills that floor, tells the scene where the key strip starts, and the pills move by an ease', /campSpeechLowPillFloor\(TR, keyTop, campPageH\(\)\) : keyTop;/.test(ph) && /campPageHudEdgesClear\(M, PR, pillFloor\)/.test(ph) && /s\.pageKeyLeft = keyLeft > 0 \? keyLeft - /.test(ph) && /\.ph-edge \{[^}]*transition: left \.1s linear, top \.18s ease-out;/.test(css));
  const cy = WIN.map(([ox, oy]) => at(ox, oy, `return [96, 112].map(h => { const y = m1sceneSubYNow(sc(), { low: true, sy: 500 }, h), f = avbFoot(420, 180, 2), L = avbLayout(W, H, y, null, { w: f.w, h }); return { foot: y + h / 2, bar: H + ${oy} - M1SCENE.bar, mid: (L.band.x - L.band.w / 2 + L.band.x + L.band.w / 2) / 2, want: (W + 2 * ${ox}) / 2 - ${ox}, w: f.w }; });`)).flat();
  check('32 in a cinematic: the box is centred on the window within a pixel and its foot is a small gap over the lower black bar, where the bar is in that window (a taller window too), never on the bar and its "Space pauses  Enter skips"', cy.every(c => Math.abs(c.mid - c.want) <= 1 && c.foot === c.bar - K.cine && c.foot < c.bar && K.cine >= 4 && K.cine <= 16), JSON.stringify(cy));
  const ad = readFileSync(new URL('../src/avatarboxdraw.js', import.meta.url), 'utf8');
  check('33 and there it is as wide as its line (the portrait and the words centred as one, no wide band with the words at its left end); the box over the flight follows the camera every frame', /cine = S\.low === true && lowOn, atFoot = cine \|\| \(S\.low === false && /.test(ad) && /A\.dx = campSpeechLowEase\(A\.dx, campSpeechLowDx\(scene\)\);/.test(ad) && /avbLayout\(W, H, sy, room, F, A\.dx\)/.test(ad));
  const offc = mk('?preview=1&speechlow=0');
  check('34 ?speechlow=0: the box over the flight is in the middle by itself (no shift for the camera in the layout it is given), a cinematic and the pills as before', offc.J('m1sceneSubYNow(sc(), { low: true, sy: 500 }, 96)') === 500 && offc.J('avbLayout(W, H, 600, null, { w: 400, h: 96 }).band.x') === 640 && /if \(F && typeof campSpeechLow === 'function' && campSpeechLow\(scene\.camp\)\) A\.dx = [^;]*; else A\.dx = 0;/.test(ad) && /campSpeechLow\(C\) \? campSpeechLowPillFloor\(/.test(ph)); }

console.log(failed ? `\nSPEECHLOW FAIL: ${failed} of ${n} checks failed` : `\nall ${n} checks passed`);
process.exit(failed ? 1 : 0);
