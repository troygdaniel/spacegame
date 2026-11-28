// smoke: the 3D-from-above look, the pure half (plain Node, no Chrome): the switch is the address ?look3d=1 and nothing else, the Lance and the Sloop are the mock-ups' tables, what a ship is doing (turn, roll, thrust, height) is maths, the canvas holds the longest exhaust, the shadow is fixed on the screen, the mouth and the turrets are on the Sloop
// card space-game-look3d-build (PROMPT 24, the cloud's mock-ups docs/look3d-mockups.html; Troy picked fighter A and cruiser A, 28 Nov 2026). src/look3d.js. The painter and the scene's hook are src/look3dpaint.js (tests/look3dpaint.mjs).
//   A  the switch: off by default, on for ?look3d=1 (also true and on, a bare ?look3d), off for 0 and for no address, the last one counts, a test's look3dSet; the others of Troy's ships and the enemies have no design
//   B  the designs: every point inside the hull's length and nose at +x, the Lance has two engine pods and the Sloop one engine and a deck with three berths on the centre line, the deck's berths are inside it; the colours are the Campaign's (no pink, amber or gold)
//   C  the step: a turn to the left (the nose's angle falling) is a negative turn and roll, to the right positive; it eases and never overshoots; an angle that wraps round is not a spin; the stick's own turn wins; the thrust is idle at rest, eases to the speed's share, 1 with the stick and the boost
//   D  the canvas: it holds the longest exhaust the painter draws at full thrust and the bend of a hard turn, for both ships; the middle of the hull is where the size says
//   E  height and shadow: a launched fighter climbs off the deck and is up after its climb, one that was out at the start is up; a landing one comes down over the last stretch; the shadow's offset is the screen's whatever the heading, softer and farther when high
//   H  the least size on the screen: a pilot at least 40 px long and the cruiser at least 110, whatever the zoom; true size when zoomed in; other kinds have none; the berth's size follows the factors
//   G  the landing path: it starts where the fighter vanished, goes round to a point astern of the deck's stern end, then forward along the centre line onto the berth; it comes down on the way and is level with the cruiser on the berth
//   F  the cruiser: the mouth is the third berth on the centre line; the eight turrets are on the Sloop's hull (inside its width, outside nothing); berths are the stern's first
// Run: node tests/look3d.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';

let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 500) + ')' : ''}`); } };
const g = nodeGame();
const J = e => JSON.parse(g.run(`(() => { try { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); } catch (e) { return JSON.stringify({ THROWS: e.message }); } })()`));
const src = f => readFileSync(ROOT + '/' + f, 'utf8');

console.log('A  the switch');
check('off with no address (a Node test has none)', J('look3dOn()') === false);
check('?look3d=1, ?look3d=true, ?look3d=on and a bare ?look3d are on, in any place among the parts and in any case', J(`['?look3d=1', '?a=2&look3d=1', '?LOOK3D=ON', '?look3d=true', '?look3d', '#look3d=1'].map(s => look3dAddr(s))`).every(x => x === true));
check('?look3d=0, ?look3d=off, ?look3d=2 and no word of it are off; the last one counts', J(`['?look3d=0', '?look3d=off', '?look3d=2', '?other=1', '', '?look3d=1&look3d=0'].map(s => look3dAddr(s))`).every(x => x === false) && J(`look3dAddr('?look3d=0&look3d=1')`) === true);
check('look3dSet forces it either way and null gives it back', J(`[look3dSet(true), look3dOn(), look3dSet(false), look3dOn(), look3dSet(null), look3dOn()]`).join() === 'true,true,false,false,false,false');
check('only the cruiser and the three pilots have a design; a pirate, a freighter, a patrol and an alien do not; look3dOwn is team earth and a carrier or a fighter', J(`['carrier', 'fighter', 'skiff', 'freighter', 'patrol', 'mother', 'miner'].map(k => !!look3dDesign(k))`).join() === 'true,true,false,false,false,false,false' && J(`[look3dOwn({ team: 'earth', kind: 'fighter' }), look3dOwn({ team: 'earth', kind: 'carrier' }), look3dOwn({ team: 'foe', kind: 'fighter' }), look3dOwn({ team: 'earth', kind: 'freighter' }), look3dOwn(null)]`).join() === 'true,true,false,false,false');

console.log('B  the designs');
const D = J('L3D.designs');
const pts = S => S.parts.flatMap(q => q.p);
check('every point of both is inside the hull\'s length (-0.5 to 0.5) and the wings are inside 0.31 of it', ['fighter', 'carrier'].every(k => pts(D[k]).every(([x, y]) => x >= -0.5 - 1e-9 && x <= 0.5 + 1e-9 && Math.abs(y) <= 0.31)));
check('the nose is at +x: the longest reach forward is the nose and the engines are at the stern', ['fighter', 'carrier'].every(k => Math.max(...pts(D[k]).map(p => p[0])) === 0.5 && D[k].engines.every(e => e[0] < -0.4)));
check('the Lance: twin engine pods (one mirrored nozzle), a canopy, flaps on the wings; the Sloop: one engine, a bridge aft, no flaps, a deck with three berths', D.fighter.engines.length === 1 && D.fighter.engines[0][1] > 0 && !!D.fighter.canopy && D.fighter.flaps.length === 1 && D.carrier.engines.length === 1 && !!D.carrier.bridge && D.carrier.bridge[0] < -0.3 && D.carrier.flaps.length === 0 && D.carrier.deck.spots.length === 3);
check('the three berths are in a row on the centre line, inside the deck, the stern\'s first', D.carrier.deck.spots.every(s => s[1] === 0 && s[0] >= D.carrier.deck.x0 && s[0] <= D.carrier.deck.x1) && D.carrier.deck.spots[0][0] < D.carrier.deck.spots[1][0] && D.carrier.deck.spots[1][0] < D.carrier.deck.spots[2][0]);
const hex = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16));
check('the colours are the Campaign\'s pale blue and greys with a blue glow: no pink, amber or gold (red never above blue; no colour with more red than blue)', Object.values(J('L3D.C')).every(c => { const [r, gr, b] = hex(c); return b >= r; }), JSON.stringify(J('L3D.C')));

console.log('C  the step');
g.run(`window.stp = (v, dt, st) => { st = st || {}; return look3dStep(st, Object.assign({ rot: 0, turnMax: 3.6, speed: 0, vmax: 400, push: null, steer: null, boost: false }, v), dt); };
  window.run = (frames, f, dt) => { const st = {}; for (let i = 0; i < frames; i++) look3dStep(st, f(i), dt || 16.7); return st; };`);
const left = J(`run(40, i => ({ rot: -0.06 * i, turnMax: 3.6, speed: 300, vmax: 400 }))`), right = J(`run(40, i => ({ rot: 0.06 * i, turnMax: 3.6, speed: 300, vmax: 400 }))`);
check('a turn to the left (the nose\'s angle falling) is a negative turn and roll; to the right a positive one', left.turn < -0.3 && left.roll < -0.2 && right.turn > 0.3 && right.roll > 0.2 && Math.abs(left.turn + right.turn) < 1e-9, JSON.stringify([left.turn, right.turn]));
check('the roll is the turn times the most (0.7), and a turn at the ship\'s own best rate reaches all of it, never more', J(`(() => { const st = run(200, i => ({ rot: 3.6 * 0.0167 * i, turnMax: 3.6 })); return [Math.abs(st.turn - 1) < 1e-3, Math.abs(st.roll - L3D.rollMax) < 1e-3, st.turn <= 1 + 1e-9]; })()`).join() === 'true,true,true');
check('it eases (the first frame of a hard turn is not the whole turn) and a ship that stops turning rolls back level', J(`(() => { const a = {}; look3dStep(a, { rot: 0, turnMax: 3 }, 16.7); look3dStep(a, { rot: 0.05, turnMax: 3 }, 16.7); const st = run(60, i => ({ rot: 0.05 * i, turnMax: 3 })); const b = st.roll; for (let i = 0; i < 80; i++) look3dStep(st, { rot: st.rot, turnMax: 3 }, 16.7); return [Math.abs(a.roll) < 0.3 * L3D.rollMax, Math.abs(b) > 0.3, Math.abs(st.roll) < 0.01]; })()`).join() === 'true,true,true');
check('an angle that wraps round (3.1 to -3.1) is a small turn, not a spin', J(`(() => { const st = {}; look3dStep(st, { rot: 3.1, turnMax: 3.6 }, 16.7); look3dStep(st, { rot: -3.1, turnMax: 3.6 }, 16.7); return Math.abs(st.turn) < 0.2 * 1 && Math.abs(st.turn) <= 1; })()`) === true);
check('the stick\'s own turn wins over the nose\'s (a held key shows its roll before the nose has moved)', J(`(() => { const st = {}; for (let i = 0; i < 60; i++) look3dStep(st, { rot: 0, turnMax: 3.6, steer: -1 }, 16.7); return [st.turn < -0.95, st.roll < -0.65]; })()`).join() === 'true,true');
check('the thrust is idle at rest, eases to the speed\'s share, and is full with the stick and the boost', J(`(() => { const r = stp({}, 16.7), a = run(200, () => ({ speed: 400, vmax: 400 })), b = run(200, () => ({ push: 1, boost: true })), c = run(200, () => ({ speed: 200, vmax: 400 })); return [Math.abs(r.thrust - L3D.idle) < 1e-9, a.thrust > 0.8 && a.thrust < 1, b.thrust > 0.99, c.thrust > L3D.idle && c.thrust < a.thrust]; })()`).join() === 'true,true,true,true');
check('a long frame (a stalled tab) is cut to 250 ms, and a frame of 0 or less is a normal one', J(`(() => { const a = {}, b = {}; look3dStep(a, { rot: 0 }, 5000); look3dStep(a, { rot: 0.5, turnMax: 3 }, 5000); look3dStep(b, { rot: 0 }, 250); look3dStep(b, { rot: 0.5, turnMax: 3 }, 250); const z = {}; look3dStep(z, { rot: 0 }, 0); return [Math.abs(a.turn - b.turn) < 1e-12, isFinite(z.turn)]; })()`).join() === 'true,true');

console.log('D  the canvas');
// the painter's longest exhaust at full thrust and the bend of a hard turn: the mock's own formulae (the trail is len x 1.6 behind a nozzle, bent by -turn x len x 0.45 x a^2 x 2.2 at its end)
const reach = (kind, e) => { const big = kind === 'carrier' ? 0.5 : 1, len = (0.1 + 0.75) * big * 1.0 /* flicker at most 1 */, tail = e[0] - len * 1.6, bend = len * 0.45 * 2.2; return { x: tail, y: Math.abs(e[1]) + bend }; };
check('the canvas of each ship holds the longest exhaust at full thrust and the bend of a hard turn', ['fighter', 'carrier'].every(k => { const b = J(`look3dBox('${k}')`); return D[k].engines.every(e => { const r = reach(k, e); return r.x >= b.x0 && r.y <= b.y1 + 1e-9 && b.x1 >= 0.5; }); }), JSON.stringify([J(`look3dBox('fighter')`), J(`look3dBox('carrier')`)]));
check('the size is the box times the hull\'s baked length, and the middle of the hull is at (px, py)', J(`(() => { const s = look3dSize('fighter', 88), b = look3dBox('fighter'); return [s.w === Math.ceil((b.x1 - b.x0) * 88), s.h === Math.ceil((b.y1 - b.y0) * 88), Math.abs(s.px - (-b.x0 * 88)) < 1e-9, Math.abs(s.py - s.h / 2) < 1]; })()`).join() === 'true,true,true,true');
check('the baked length is the sim\'s own length times 3 (the cruiser: 98 gives 294) and 4 (a pilot: 22 gives 88); the canvases are small enough (under 300 by 200 for a pilot, under 600 by 300 for the cruiser)', J(`[look3dBakeL('carrier'), look3dBakeL('fighter')]`).join() === '294,88' && J(`(() => { const a = look3dSize('fighter'), c = look3dSize('carrier'); return [a.w < 300 && a.h < 200, c.w < 600 && c.h < 300]; })()`).join() === 'true,true', JSON.stringify([J(`look3dSize('fighter')`), J(`look3dSize('carrier')`)]));

console.log('E  height and shadow');
const alt = v => J(`look3dAlt(${JSON.stringify(v)})`);
check('a launched fighter starts on the deck (0), climbs and is up (1) after its climb; one with no age (it was out at the start) is up', alt({ age: 0 }) === 0 && alt({ age: 450 }) > 0.3 && alt({ age: 450 }) < 0.7 && alt({ age: 900 }) === 1 && alt({ age: 5000 }) === 1 && alt({ age: null }) === 1);
check('a recalled fighter comes down over the last 80 px before it lands (dockAt 63): 1 at 143 and more, 0 at 63', alt({ age: null, recall: true, dist: 200, dock: 63 }) === 1 && alt({ age: null, recall: true, dist: 143, dock: 63 }) === 1 && alt({ age: null, recall: true, dist: 103, dock: 63 }) > 0.3 && alt({ age: null, recall: true, dist: 103, dock: 63 }) < 0.7 && alt({ age: null, recall: true, dist: 63, dock: 63 }) === 0 && alt({ age: null, recall: true, dist: 40, dock: 63 }) === 0 && alt({ age: null, recall: false, dist: 40, dock: 63 }) === 1);
check('the shadow is the screen\'s: turned by the heading, its offset in the ship\'s frame comes back to (0.7, 1) times the distance on the screen', [0, 0.7, 2, -1.9, 3.1].every(rot => J(`(() => { const s = look3dShadow(${rot}, 0.5, 88, false), c = Math.cos(${rot}), si = Math.sin(${rot}); const x = s.x * c - s.y * si, y = s.x * si + s.y * c; return Math.abs(x - 0.7 * s.off) < 1e-9 && Math.abs(y - s.off) < 1e-9; })()`) === true));
check('farther, softer and lighter when high; a cruiser\'s is nearer the hull than a fighter\'s of the same height; nothing under 2 px of blur', J(`(() => { const a = look3dShadow(0, 0, 88, false), b = look3dShadow(0, 1, 88, false), c = look3dShadow(0, 1, 294, true); return [b.off > a.off, b.blur > a.blur, b.alpha < a.alpha, a.blur >= 2, c.off < 60]; })()`).join() === 'true,true,true,true,true');

console.log('F  the cruiser');
const sloop = D.carrier.parts[1].p, halfAt = x => { for (let i = 0; i < sloop.length - 1; i++) { const a = sloop[i], b = sloop[i + 1]; if ((a[0] - x) * (b[0] - x) <= 0 && a[0] !== b[0]) return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); } return 0; };
check('the mouth is the third berth on the centre line: 0.11 of the hull ahead of the middle (10.8 px of 98), y 0', J('look3dMouth()').join() === '10.78,0');
const mounts = J('look3dMounts()'), L = 98;
check('eight turrets, in pairs one each side, every one inside the Sloop\'s hull at its place (not floating out where the old pods were)', mounts.length === 8 && mounts.every((m, i) => (i % 2 ? m[1] > 0 : m[1] < 0) && Math.abs(m[1]) < halfAt(m[0] / L) * L * 0.95 + 1e-9 && Math.abs(m[1]) > 0) && mounts.every((m, i) => i % 2 === 0 || Math.abs(m[1] + mounts[i - 1][1]) < 1e-9), JSON.stringify(mounts));
check('the berths are the stern\'s first: one parked is the stern berth, three fill the deck, more than three or fewer than none is clamped', J('look3dBerths(1)').join('|') === '-0.19,0' && J('look3dBerths(3)').length === 3 && J('look3dBerths(9)').length === 3 && J('look3dBerths(-2)').length === 0 && J('look3dBerths(0)').length === 0);
check('with the switch off nothing changes in the sim\'s own tables (the mouth, the mounts and the dock radius are the table\'s)', J('CAMP.bay.mouth').join() === '9,20' && J('CAMP.carrier.mounts.length') === 8 && J('CAMP.bay.dockAt') === 63);
console.log('G  the landing path');
{
  const path = (p, from, berth) => J(`look3dLandPath(${p}, ${JSON.stringify(from)}, ${JSON.stringify(berth)}, 98)`);
  const from = { x: 50, y: -40, rot: 1.2 }, berth = [-4, 0], astern = -0.25 * 98 - 70;
  const a = path(0, from, berth), b = path(0.5, from, berth), c = path(1, from, berth);
  check('it starts where the fighter vanished (its place in the cruiser\'s frame), at its height (1) and heading', Math.abs(a.x - 50) < 1e-9 && Math.abs(a.y + 40) < 1e-9 && a.alt === 1 && Math.abs(a.rot - 1.2) < 0.2, JSON.stringify(a));
  check('half way it is round the stern: 70 px astern of the deck\'s stern end, on the centre line, lower (0.4)', Math.abs(b.x - astern) < 1e-6 && Math.abs(b.y) < 1e-6 && Math.abs(b.alt - 0.4) < 1e-6, JSON.stringify(b));
  check('it ends on the berth (x -4, y 0), down (0) and level with the cruiser (heading 0)', Math.abs(c.x + 4) < 1e-9 && Math.abs(c.y) < 1e-9 && c.alt === 0 && Math.abs(c.rot) < 1e-6, JSON.stringify(c));
  check('it never goes up (the height only falls) and never jumps (a step of 1/60 of the way is under 12 px) from any starting side', [{ x: 50, y: -40, rot: 1.2 }, { x: -63, y: 3, rot: 3 }, { x: 0, y: 63, rot: -1.5 }, { x: 63, y: 0, rot: 0 }].every(f => { let prev = path(0, f, berth), ok = true; for (let i = 1; i <= 60; i++) { const q = path(i / 60, f, berth); if (q.alt > prev.alt + 1e-9 || Math.hypot(q.x - prev.x, q.y - prev.y) > 12) ok = false; prev = q; } return ok; }));
  check('a fighter that vanished astern goes straight in (no loop through the bow): its x never goes ahead of where it began', (() => { const f = { x: -63, y: 3, rot: 3 }; let max = -1e9; for (let i = 0; i <= 60; i++) max = Math.max(max, path(i / 60, f, berth).x); return max <= -4 + 1e-6; })());
  check('p outside 0 and 1 is clamped', path(-3, from, berth).x === a.x && path(9, from, berth).x === c.x);
}

console.log('H  the least size');
{
  const k = (kind, z) => J(`look3dLeastK('${kind}', ${z})`);
  check('a pilot at zoom 0.335 is drawn up 5.43 times (22 x 5.43 x 0.335 = 40 px) and the cruiser 3.35 times (98 x 3.35 x 0.335 = 110 px)', Math.abs(k('fighter', 0.335) - 40 / (22 * 0.335)) < 1e-9 && Math.abs(k('carrier', 0.335) - 110 / (98 * 0.335)) < 1e-9);
  check('at every zoom under the point where it is big enough the hull on the screen is exactly 40 and 110 px; over it the factor is 1 (a pilot from zoom 1.82 in, the cruiser from 1.12)', [0.02, 0.05, 0.1, 0.2, 0.335, 0.7, 1.0].every(z => Math.abs(22 * k('fighter', z) * z - 40) < 1e-6 && Math.abs(98 * k('carrier', z) * z - 110) < 1e-6) && k('fighter', 1.82) === 1 && k('fighter', 3) === 1 && k('carrier', 1.2) === 1 && k('carrier', 1.6) === 1 && k('carrier', 1.1) > 1);
  check('other kinds and no zoom: a kind with no least size is 1; zoom 0 or nothing is taken as 1', k('skiff', 0.1) === 1 && k('freighter', 0.1) === 1 && Math.abs(k('fighter', 0) - 40 / 22) < 1e-9 && Math.abs(J(`look3dLeastK('fighter')`) - 40 / 22) < 1e-9);
  check('the berth\'s size follows the factors: 0.38 of a pilot\'s flying size at true size, and (kc x 8.3) over (kf x 22) at 0.335 (the cruiser drawn up 3.35 times, the pilot 5.43)', Math.abs(J('look3dBerthK()') - 0.0850 * 98 / 22) < 1e-9 && Math.abs(J('look3dBerthK(3.35, 5.427)') - 0.085 * 98 * 3.35 / (22 * 5.427)) < 1e-9 && J('look3dBerthK(0.5, 0.5)') === J('look3dBerthK()'));
  check('the least sizes are the two numbers of the table (L3D.least: 40 and 110), drawing only: the sim\'s own table is not read or changed (CAMP.size carrier 98 / 25, fighter 22 / 6)', J('[L3D.least.fighter, L3D.least.carrier]').join() === '40,110' && J('[CAMP.size.carrier.len, CAMP.size.carrier.hit, CAMP.size.fighter.len, CAMP.size.fighter.hit]').join() === '98,25,22,6');
}

check('look3dSpriteLen: for a sprite that wears the look it is the hull\'s length plus the flat look\'s margin (22 + 6 for a pilot, 98 + 6 for the cruiser) times the far view\'s factor; for any other sprite it is the larger of its displayed width and height (as the Campaign always sized its rings and bars)', J(`[look3dSpriteLen({ _l3: true, _k: 1 }, { kind: 'fighter' }), look3dSpriteLen({ _l3: true, _k: 2.5 }, { kind: 'fighter' }), look3dSpriteLen({ _l3: true }, { kind: 'carrier' }), look3dSpriteLen({ displayWidth: 31, displayHeight: 40 }, { kind: 'fighter' }), look3dSpriteLen({ _l3: false, displayWidth: 50, displayHeight: 20 }, { kind: 'carrier' }), look3dSpriteLen(null, null)]`).join() === '28,70,104,40,50,0');
check('the file asks the web for nothing; the ship look\'s table has no word of the look, and the files that draw the Campaign\'s engine effects or size a ring by the sprite mention it only to ask look3dQuiet or look3dSpriteLen', !/https?:\/\/|fetch\(|XMLHttpRequest|new Image/.test(src('src/look3d.js')) && !/look3d/i.test(src('src/shiplook.js')) && ['src/campfeel.js', 'src/campfeelfx.js', 'src/shiplookfx.js', 'src/shiplookmarks.js', 'src/campchargescene.js', 'src/camptargetdraw.js', 'src/campcockpitcam.js'].every(f => src(f).split('\n').filter(l => /look3d/i.test(l)).every(l => /look3dQuiet|look3dSpriteLen|quiet|look3d=1|look3d\.js|src\/look3d/.test(l))));
check('the game was quiet', g.errors.length === 0, g.errors.join(' | '));

console.log(failed ? `\nLOOK3D FAIL: ${failed} of ${n} checks failed` : `\nLOOK3D PASS (${n} checks)`);
process.exit(failed ? 1 : 0);
