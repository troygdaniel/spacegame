// smoke: the edge pills keep clear of four more things on the flight's screen (night walk in a browser, 18 Dec 2026): the framed Q strip at the top left (the thin dim Q line is still no panel), the hint chips in the bottom right corner, the "DOWN ARROW  dock" prompt and "Orders go to" over the crew tabs; the Q strip is narrow enough to end before the goal panel in a 16 to 9 window; and a waypoint flag held puts no refused order on the screen (plain Node, no Chrome)
// Seen: "1 Transport . 363 km" lay on "3 With me (or W)  0 Dock"; a hostile's pill on "[Shift] catch him"; the Miner's pill on "DOWN ARROW  dock" at a mission's start; the cruiser's pill under "Orders go to: whole wing";
// and the strip's last 18 px lay on the goal panel's title at 1470 by 830 since "3 With me (or W)" came back to it.
// Run: node tests/nightdhud.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(detail).slice(0, 700) + ')' : ''}`); } };
const g = nodeGame();
const J = e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`));
const EL = `const el = (cls, l, t, w, h, disp) => ({ className: cls, style: { display: disp || '' }, getBoundingClientRect: () => ({ left: l, top: t, width: w, height: h, right: l + w, bottom: t + h }) }), r = { left: 0, top: 0, width: 1280, height: 720 };`;

console.log('A. which elements of the page are panels to the pills');
{ const P = J(`(() => { ${EL} const R = { root: { children: [el('ph-p ph-goal', 505, 18, 270, 76), el('ph-p ph-qamb', 16, 4, 420, 12), el('ph-p ph-qamb ph-qwe bright', 12, 16, 480, 29), el('ph-p ph-edge ph-fedge', 300, 6, 140, 30), el('ph-p ph-place', 400, 150, 50, 28), el('ph-p ph-stock', 1010, 18, 250, 68, 'none'), el('ph-p ph-qamb ph-qwe', 12, 16, 480, 29, 'none')] } }; return campPageHudPanelRects(R, r, 1); })()`);
  check('1 the goal panel is one, and so is the framed Q strip (ph-qamb ph-qwe); the thin dim Q line (ph-qamb alone), a pill, a place pill and a hidden panel or strip are not', P.length === 2 && P[0].w === 270 && P[1].w === 480 && P[1].x === 252 && P[1].y === 30.5, JSON.stringify(P));
  const F = J(`(() => { const strip = { x: 252, y: 30.5, w: 480, h: 29 }, pill = { x: 420, y: 24, w: 150, h: 30 }; const a = campPageHudEdgeFit([pill], [], 0)[0], b = campPageHudEdgeFit([pill], [strip], 0)[0]; const hit = p => Math.abs(p.x - strip.x) < (strip.w + pill.w) / 2 && Math.abs(p.y - strip.y) < (strip.h + pill.h) / 2; return { a, b, hitA: hit(a), hitB: hit(b) }; })()`);
  check('2 a pill at the top edge whose place is on the strip stays there when the strip is no panel, and slides along the border off it when it is', F.hitA === true && F.a.moved === false && F.hitB === false && F.b.moved === true, JSON.stringify(F)); }

console.log('B. the hint chips, the dock prompt and "Orders go to" give the pills their rectangles');
{ const H = J(`(() => { ${EL} const e = el('dep-chips', 1150, 580, 116, 96), s = { juice: { hintchip: { shown: true, el: e } } }; const on = hintChipPageRect(s, r, 1), k2 = hintChipPageRect(s, { left: 10, top: 20, width: 2560, height: 1440 }, 2); s.juice.hintchip.shown = false; return { on, k2, off: hintChipPageRect(s, r, 1), none: hintChipPageRect({ juice: {} }, r, 1), nok: hintChipPageRect({ juice: { hintchip: { shown: true, el: e } } }, r, 0), bare: hintChipPageRect({ juice: { hintchip: { shown: true, el: {} } } }, r, 1) }; })()`);
  check('3 the hint chips: their rectangle while shown, in game px whatever the page\'s scale; nothing when hidden, with no chips, no scale or a stand-in element', H.on && H.on.x === 1208 && H.on.y === 628 && H.on.w === 116 && H.on.h === 96 && H.k2.x === 599 && H.k2.w === 58 && H.off === null && H.none === null && H.nok === null && H.bare === null, JSON.stringify(H));
  const D = J(`(() => { const s = { juice: { keylaunch: { on: true, rect: { x: 640, y: 579, w: 198, h: 30 } } } }; const a = campKeyLaunchPageRect(s, 0, 0), b = campKeyLaunchPageRect(s, 20, 55); s.juice.keylaunch.on = false; return { a, b, off: campKeyLaunchPageRect(s, 0, 0), none: campKeyLaunchPageRect({ juice: {} }, 0, 0), bare: campKeyLaunchPageRect(null, 0, 0) }; })()`);
  check('4 the dock prompt: its chip\'s rectangle while it is up, moved by where the safe area starts; nothing when it is not', D.a && D.a.x === 640 && D.a.y === 579 && D.a.w === 198 && D.a.h === 30 && D.b.x === 660 && D.b.y === 634 && D.off === null && D.none === null && D.bare === null, JSON.stringify(D));
  const G = J(`(() => { ${EL} const e = el('crt-goto', 10, 143, 170, 25), s = { juice: { crewtabs: { shown: true, view: { goto: { el: e } } } } }; const on = campCrewTabsGotoRect(s, r, 1); s.juice.crewtabs.shown = false; const off = campCrewTabsGotoRect(s, r, 1); return { on, off, none: campCrewTabsGotoRect({ juice: {} }, r, 1), hid: campCrewTabsGotoRect({ juice: { crewtabs: { shown: true, view: { goto: { el: el('crt-goto', 10, 143, 170, 25, 'none') } } } } }, r, 1) }; })()`);
  check('5 "Orders go to": its rectangle while the tabs are shown; nothing when they are not, or it is hidden', G.on && G.on.x === 95 && G.on.y === 155.5 && G.on.w === 170 && G.on.h === 25 && G.off === null && G.none === null && G.hid === null, JSON.stringify(G));
  const src = readFileSync(ROOT + '/src/camppagehud.js', 'utf8');
  check('6 the page HUD hands all three to the pills\' fit with its panels', /hintChipPageRect\(s, r, k\)[^\n]*PR\.push/.test(src) && /campKeyLaunchPageRect\(s,[^\n]*PR\.push/.test(src) && /campCrewTabsGotoRect\(s, r, k\)[^\n]*PR\.push/.test(src) && src.indexOf('campKeyLaunchPageRect(s,') < src.indexOf('const PC = campPageHudEdgesClear(M, PR, pillFloor)'));
  const P = J(`(() => { const prompt = { x: 640, y: 579, w: 198, h: 30 }, pill = { x: 652, y: 590, w: 150, h: 30 }; const b = campPageHudEdgeFit([pill], [prompt], 640)[0]; return { b, hit: Math.abs(b.x - prompt.x) < (prompt.w + pill.w) / 2 && Math.abs(b.y - prompt.y) < (prompt.h + pill.h) / 2 }; })()`);
  check('7 a pill lifted over the speaker\'s box onto the dock prompt slides off it', P.hit === false && P.b.moved === true, JSON.stringify(P)); }

console.log('C. the Q strip ends before the goal panel');
{ const css = readFileSync(ROOT + '/src/camppagehud.css', 'utf8'), m = /\.ph-qamb\.ph-qwe \{ left: ([\d.]+)em; top: 1\.3em; gap: ([\d.]+)em; padding: \.5em ([\d.]+)em; font-size: ([\d.]+)em;/.exec(css);
  check('8 the framed strip starts .9em from the left with .7em between its rows and .7em of padding (it was 1.3, 1.1 and .9: 18 px too wide at 1470 by 830 with four rows; measured in Chrome it now ends 15 px before the goal panel)', !!m && +m[1] <= 0.9 && +m[2] <= 0.7 && +m[3] <= 0.7 && +m[4] <= 0.82, m ? m.slice(1).join() : 'no rule'); }

console.log('D. a waypoint flag held is no order to the pilots');
{ const g2 = nodeGame({ m1story: 'table', store: new Map() }), J2 = e => JSON.parse(g2.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`));
  const R = J2(`(() => { location = { search: '?preview=1', pathname: '/play/index.html' }; CAMP.cockpit.fleetq = 1; campFleetQInstall(false); campWeInstall(false); const C = campNew(1, [], { seed: 1 }); campCockpitStartPilot(C); for (let i = 0; i < 600; i++) { campStep(C, 1 / 60); C.events.length = 0; }
    const row = L => (L ? [L.who.t, L.ok ? L.verb.t : L.why, L.target.t, L.ok].join('|') : null), out = { on: campWpOn(), before: row(campOrderLineNow(C)) };
    campWpSet(C, C.carrier.x + 500, C.carrier.y); const h = campHeldNow(C); out.held = h && h.id; out.dry = row(campOrderLine(C)); out.now = row(campOrderLineNow(C));
    const f = C.by['freighter-t1'] || C.ships.find(u => u.team === 'earth' && u.kind !== 'fighter' && u !== C.carrier); C.fsel = f.id; C.tgt = null; const h2 = campHeldNow(C); out.held2 = h2 && h2.id === f.id; out.ship = row(campOrderLineNow(C)); return out; })()`);
  check('9 with the flag held the Enter is still refused (the dry run says so), but no sentence stands on the screen: it read "All pilots  I cannot find that target." after a right click that only moved the cruiser', R.on === true && R.before === null && R.held === 'wp:1' && /\|false$/.test(R.dry || '') && R.now === null, JSON.stringify(R));
  check('10 a ship of yours held: the sentence is there as ever ("All pilots  guard  Transport")', R.held2 === true && /\|guard\|.+\|true$/.test(R.ship || ''), JSON.stringify(R)); }

console.log('E. the pause card with the deploying keys fits the window');
{ const g3 = nodeGame({ m1story: 'table', store: new Map() }), J3 = e => JSON.parse(g3.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`));
  const R = J3(`(() => { location = { search: '?preview=1', pathname: '/play/index.html' }; CAMP.cockpit.fleetq = 1; campFleetQInstall(false); campWeInstall(false); const C = campNew(1, [], { seed: 1 }); campCockpitStartPilot(C); for (let i = 0; i < 60; i++) { campStep(C, 1 / 60); C.events.length = 0; } const n = m1deployKeys(C).length, m = scrPauseModel(C, { mission: true }), col = m.kids.filter(k => k.k === 'col'); const was = CAMP.flags.m1deploy; CAMP.flags.m1deploy = false; const m0 = scrPauseModel(campNew(1, [], { seed: 1 }), { mission: true }); CAMP.flags.m1deploy = was;
    return { n, top: m.top, cols: col.length, rows: col.length ? col[col.length - 1].kids.length : 0, gap: col.length ? col[col.length - 1].gap : null, kids: m.kids.length, top0: m0.top, kids0: m0.kids.length }; })()`);
  check('11 the eight key rows are one close column of the card (they were eight kids a card gap apart: the last three were under the foot of a 1470 by 830 window), and the card with the list begins near the top', R.n === 8 && R.rows === 8 && R.gap < 0.5 && R.top <= 10 && R.kids === R.kids0 + 2, JSON.stringify(R));
  check('12 with no list the pause card is where it was (30 percent down)', R.top0 === 30, JSON.stringify(R)); }

console.log(failed ? `\n${failed} of ${n} checks FAILED` : `\nNIGHT D HUD PASS (${n} checks)`);
process.exit(failed ? 1 : 0);
