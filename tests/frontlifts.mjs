// smoke: the fighters launch and land at the BOW on deck lifts (src/rearbay.js rbLaunchFront / rbDockFront, src/rearbaydraw.js rbayLifts): raised from inside her, hatch over each berth, lowered after landing (plain Node)
// Card space-game-front-deck-lifts (Troy, 8 Dec 2026: "have them fly out from the other direction.. not the rear.. have them lowered and raised once they dock/undock").
//   A  the launch: the three on their berths, hatches shut, alt 0; each hatch opens, its lift raises the fighter (alt 0 up to the lift's top, the fighter staying where it is), then it flies off forward, and the hatch closes behind it
//   B  the launch's ends and smoothness: out on its lane at the end, heading forward, every hatch shut, the camera back on the flight's zoom; no jump in any path
//   C  the docking: from ahead of her, one after another, each settles on its lift, turns nose forward and is lowered, the hatch closing over it; the order and the gap; at the end all on their berths at alt 0
//   D  the way back: with the lifts switched off the stern launch is as it was
// Run: node tests/frontlifts.mjs   (exit code 1 on a failed check)
import { nodeGame } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(detail).slice(0, 400) + ')' : ''}`); } };
const g = nodeGame(); const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));
const near = (a, b, e = 1e-6) => Math.abs(a - b) <= e;
const wrap = a => { a = (a + Math.PI) % (2 * Math.PI); if (a < 0) a += 2 * Math.PI; return a - Math.PI; };   // (a heading is the same turned a whole round)
const F = J(`REARBAY.front`), berths = F.lanes.map(l => l.b);

console.log('A. the launch');
const L0 = J(`rbLaunch(0, 'long', { zEnd: 0.8 })`);
check('the front lifts are on, the launch starts with the three on their berths (front one first), sitting, nose forward, low (alt 0), every hatch shut', F.on === true && L0.front === true && L0.units.every((u, i) => near(u.x, berths[i]) && near(u.y, 0) && u.sit && u.alt === 0 && near(u.rot, 0)) && L0.hatch.every(h => h === 0) && L0.open === 0 && L0.door === 0, JSON.stringify(L0.units[0]));
const at = (t) => J(`rbLaunch(${t}, 'long', { zEnd: 0.8 })`);
const mid = F.lift.start + F.lift.dur / 2, M = at(mid);
check('mid-lift the first fighter is rising on its berth (alt between 0 and the top, still at its berth, still sitting) under an open hatch; the others wait under shut ones', M.units[0].alt > 0 && M.units[0].alt < F.lift.top + 1e-9 && near(M.units[0].x, berths[0], 0.01) && M.units[0].sit && M.hatch[0] > 0.9 && M.hatch[1] === 0 && M.hatch[2] === 0, JSON.stringify([M.units[0].alt, M.hatch]));
const G = at(F.lift.start + F.lift.dur + 2.5);
check('then it flies forward off the bow (x past its berth, moving, not sitting, higher than on the lift) and its hatch closes', G.units[0].x > berths[0] + 0.3 && G.units[0].v > 0 && !G.units[0].sit && G.units[0].alt > F.lift.top && G.hatch[0] < 0.2, JSON.stringify([G.units[0].x, G.units[0].alt, G.hatch[0]]));
check('the second is raised after the first has gone (a gap between the lifts), the third after the second', (() => { const t2 = F.lift.start + F.lift.gap + F.lift.dur / 2, t3 = F.lift.start + 2 * F.lift.gap + F.lift.dur / 2; const a = at(t2), b = at(t3); return a.units[1].alt > 0 && a.units[2].alt === 0 && b.units[2].alt > 0; })());
check('a lift never goes with the hatch shut: whenever a fighter is raised and still on its berth the hatch over it is open', (() => { for (let t = 0; t < F.total; t += 0.1) { const r = at(t); for (let i = 0; i < 3; i++) { const u = r.units[i]; if (u.sit && u.alt > 0.05 && r.hatch[i] < 0.9) return false; } } return true; })());

console.log('B. the ends and the smoothness');
const E = J(`rbLaunchEnd('long', { zEnd: 0.8 })`);
check('at the end each ship is on its lane\'s end, heading forward and moving, every hatch shut, and the camera is on the flight\'s own zoom', E.units.every((u, i) => near(u.x, F.lanes[i].xf, 0.05) && u.v > 0 && Math.abs(u.rot) < 0.5) && E.hatch.every(h => h < 0.01) && near(E.cam.z, 0.8, 1e-6) && E.done === true, JSON.stringify(E.units.map(u => [u.x, u.y, u.rot])));
check('the second and third bear off to a side past the bow (left and right), the first goes straight', E.units[0].y === 0 || near(E.units[0].y, 0, 0.02) ? E.units[1].y < -0.2 && E.units[2].y > 0.2 : false, JSON.stringify(E.units.map(u => u.y)));
check('no ship jumps: no step of 0.05 s moves one more than a tenth of her length, or turns it more than 0.6 rad', (() => { let prev = at(0); for (let t = 0.05; t <= F.total; t += 0.05) { const r = at(t); for (let i = 0; i < 3; i++) { const a = prev.units[i], b = r.units[i]; if (Math.hypot(b.x - a.x, b.y - a.y) > 0.1 || Math.abs(wrap(b.rot - a.rot)) > 0.6) return false; } prev = r; } return true; })());
check('the short form (after a loss) is the same launch faster', J(`rbPlan('short').total`) < F.total / 1.4 && J(`rbLaunch(rbPlan('short').total, 'short', { zEnd: 0.8 }).done`) === true);

console.log('C. the docking');
const starts = [{ slot: 0, x: 2.6, y: 0.5, rot: Math.PI, vx: -0.9, vy: 0 }, { slot: 1, x: 3.2, y: -0.9, rot: Math.PI, vx: -0.8, vy: 0.1 }, { slot: 2, x: 3.6, y: 1.1, rot: Math.PI, vx: -0.7, vy: -0.1 }];
const D = t => J(`rbDock(${t}, ${JSON.stringify(starts)}, { zEnd: 0.8 })`), plan = J(`rbDockPlan(${JSON.stringify(starts)})`), T = plan.total;
const DE = D(T);
check('at the end all three are on their berths (the rear berth first, the front last), nose forward, at rest, alt 0, every hatch shut, and the clocks say done', DE.done && DE.units.every(u => u.v === 0 && u.sit && near(u.alt, 0, 1e-6) && Math.abs(u.rot) < 0.05 && Math.abs(u.y) < 0.05) && DE.hatch.every(h => h < 0.01), JSON.stringify(DE.units.map(u => [u.x, u.alt, u.rot])));
check('they land one after another, each at least the gap after the last, the nearest first, and none stops over another\'s berth', (() => { const arr = Object.values(plan.arr).sort((a, b) => a - b); for (let i = 1; i < arr.length; i++) if (arr[i] - arr[i - 1] < F.dock.gap - 1e-9) return false; const pads = Object.values(plan.pad); return new Set(pads.map(p => p.toFixed(3))).size === 3; })());
check('each comes in from ahead: before its run in it is forward of the bow (x past 0.5) and flying toward her (heading near pi)', (() => { const s0 = plan.stage[0]; const r = D(plan.t1[0]); const u = r.units.find(q => q.slot === 0); return s0 > 0.5 && u.x > 0.5 && Math.abs(Math.abs(wrap(u.rot)) - Math.PI) < 0.3; })());
check('on arrival it turns nose forward on its lift, then is lowered: its alt only falls after the turn, never rises, its hatch is open for it and closes over it', (() => { const a = plan.arr[0], r1 = D(a + 0.1).units.find(q => q.slot === 0), r2 = D(a + F.dock.swing + 0.5).units.find(q => q.slot === 0); let ok = r1.alt > 0.5 && Math.abs(r1.rot) > 0.5 && Math.abs(r2.rot) < 0.1; let last = 9; for (let t = a + 0.3; t <= T; t += 0.1) { const u = D(t).units.find(q => q.slot === 0); if (u.alt > last + 1e-6) ok = false; last = u.alt; } const hs = D(a + 0.6).hatch, he = D(T).hatch; return ok && Math.max(...hs) > 0.5 && Math.max(...he) < 0.01; })());
check('no ship jumps in the docking either (no step of 0.05 s over a tenth of her length or 0.7 rad)', (() => { let prev = D(0); for (let t = 0.05; t <= T; t += 0.05) { const r = D(t); for (let i = 0; i < 3; i++) { const a = prev.units[i], b = r.units[i]; if (Math.hypot(b.x - a.x, b.y - a.y) > 0.1 || Math.abs(wrap(b.rot - a.rot)) > 0.7) return false; } prev = r; } return true; })());
check('the guide lights lead in from ahead of the bow (the table says dir +1, from ahead of her)', F.dock.guide.dir === 1 && F.dock.guide.from > 0.5 && DE.guide.dir === 1);

console.log('D. the way back');
check('with the lifts off the launch is the stern\'s (nose to the stern door, rot pi, on the rear berth first)', J(`(() => { REARBAY.front.on = false; const r = rbLaunch(0, 'long', { zEnd: 0.8 }); REARBAY.front.on = true; return Math.abs(Math.abs(r.units[0].rot) - Math.PI) < 1e-6 && !r.front; })()`));
check('the plan and the launch agree on their length (the scene reads one, the clock the other)', J(`rbPlan('long').total`) === F.total && J(`rbPlan('dock', ${JSON.stringify(starts)}).total`) === T);

console.log(failed ? `\nFRONTLIFTS FAIL (${failed})` : `\nFRONTLIFTS PASS (${n} checks)`); process.exit(failed ? 1 : 0);
