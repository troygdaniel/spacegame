// smoke: the orbital station model: the faces, the anchors, the scale against the carrier, the camera path's ends, the painter's list (plain Node, no Chrome)
// Card space-game-station-and-opening (Troy, 2 Dec 2026): the station has real volume, one docking bay with a lit slot, rows of lit windows, and the opening's camera ends on the ready room's own window.
import { nodeGame } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name + (detail ? '  ' + String(detail).slice(0, 160) : '')); else { failed++; console.log('  FAIL ' + name + (detail ? '  ' + detail : '')); } };
const g = nodeGame({ store: new Map() });
g.run('campSizeAll(22, 27.5, 32);'); // the sizes of 2 Dec 2026: the ships' sizes are live numbers now (card space-game-ship-sizes-live-tuning, 3 Dec: first cut 27, 40, 54, under tuning); this suite's numbers are the 2 Dec ones
const J = e => JSON.parse(g.run(`(() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })()`));
const A = J('orbStAnchors()');
for (const k of ['slotMouth', 'bayCentre', 'bayBack', 'readyWindow', 'ringCentre']) check('anchor ' + k + ' is a point with a facing', Array.isArray(A[k].p) && A[k].p.length === 3 && Array.isArray(A[k].n));
check('the carrier goes through the slot (98 long, 34 wide, 14 high; the slot 100 by 40, 70 deep)', J('orbStShipFits()') === true && A.slot.w >= 34 * 2 && A.slot.h >= 14 * 2, JSON.stringify(A.slot));
check('the carrier is 98 units, the sim\'s own length', J('ORBST.shipLen') === J('CAMP.size.carrier.len'));
check('the bay and the ready room window are different places on the hull', Math.hypot(A.slotMouth.p[0] - A.readyWindow.p[0], A.slotMouth.p[1] - A.readyWindow.p[1]) > 150);
const M = J('(() => { const m = orbStModel(); let kids = 0, lit = 0, bad = 0; m.forEach(f => { if (f.p.some(q => q.some(v => !isFinite(v)))) bad++; f.kids.forEach(k => { kids++; if (k.em > 0.4) lit++; }); }); return { faces: m.length, kids, lit, bad, ring: m.filter(f => f.ring).length }; })()');
check('a model with volume: hundreds of faces, rows of lit windows, a ring that turns, no bad number', M.faces > 300 && M.lit > 100 && M.ring > 50 && M.bad === 0, JSON.stringify(M));
// the camera's path: wide at the start, the window filling the view at the end
const c0 = J('orbStCamAt(0, 0)'), c1 = J('orbStCamAt(1, 0)');
check('the wide shot: far off and the whole station in view', Math.hypot(...c0.pos) > 1200);
check('the push ends right at the ready room window, looking at it', Math.hypot(c1.target[0] - A.readyWindow.p[0], c1.target[1] - A.readyWindow.p[1], c1.target[2] - A.readyWindow.p[2]) < 2 && c1.pos[2] - A.readyWindow.p[2] < 40 && c1.pos[2] - A.readyWindow.p[2] > 5, JSON.stringify(c1));
check('at the end the window is wider than the view (it fills it)', J(`(() => { const B = orbStBasis(orbStCamAt(1, 0)), w = orbStAnchors().readyWindow, a = orbStProject(B, [w.p[0] - w.w / 2, w.p[1], w.p[2]]), b = orbStProject(B, [w.p[0] + w.w / 2, w.p[1], w.p[2]]); return b.x - a.x; })()`) > 1280);
// the path passes the docking bay (the player sees it): somewhere in the glide the slot is in the middle third of the view and not tiny
const pass = J(`(() => { let best = 0; for (let i = 0; i <= 100; i++) { const cam = orbStCamAt(i / 100, 0), B = orbStBasis(cam), s = orbStAnchors().slotMouth, a = orbStProject(B, [s.p[0] - 50, 0, s.p[2]]), b = orbStProject(B, [s.p[0] + 50, 0, s.p[2]]); if (a.z > 0 && b.z > 0 && a.x > 213 && b.x < 1067) best = Math.max(best, b.x - a.x); } return best; })()`);
check('the camera passes the docking bay: the slot is shown at least 150 px wide inside the view', pass > 150, pass);
check('the camera never goes inside the station: every key stays outside the hull blocks', J(`(() => { for (let i = 0; i <= 200; i++) { const p = orbStCamAt(i / 200, 0).pos; if (p[0] > -60 && p[0] < 460 && Math.abs(p[1]) < 80 && p[2] < 104) return false; } return true; })()`));
// the painter's list
const L = J('(() => { const l = orbStList(orbStCamAt(0, 0), 1000); return { n: l.length, bad: l.filter(i => i.pts.length < 6 || i.pts.some(v => !isFinite(v)) || !(i.col >= 0)).length }; })()');
check('the wide shot gives a list of hundreds of polygons with no bad point', L.n > 150 && L.bad === 0, JSON.stringify(L));
const L1 = J('(() => { const l = orbStList(orbStCamAt(1, 0), 0); return { n: l.length, bad: l.filter(i => i.pts.some(v => !isFinite(v))).length }; })()');
check('at the window (a hair from a face) the near plane cuts cleanly: no bad point', L1.n > 0 && L1.bad === 0, JSON.stringify(L1));
const lit = J('[orbStShade([0, 1, 0], 0x808080) >> 16 & 255, orbStShade([0, -1, 0], 0x808080) >> 16 & 255]');
check('a face towards the sun is brighter than one away from it (light has a direction)', lit[0] > lit[1] + 40, JSON.stringify(lit));
check('the ring turns: the list differs a few seconds later', J('(() => { const a = JSON.stringify(orbStList(orbStCamAt(0, 0), 0).slice(0, 80)), b = JSON.stringify(orbStList(orbStCamAt(0, 0), 5000).slice(0, 80)); return a !== b; })()'));
check('the path is about 8 seconds', J('ORBCAM.dur') >= 7500 && J('ORBCAM.dur') <= 8500);
console.log(failed ? `\n${failed} of ${n} failed` : `\nall ${n} checks passed`); process.exit(failed ? 1 : 0);
