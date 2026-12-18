// smoke: wing spots (src/wingspots.js, card orch-wingspots): a pilot's place in a formation never lies on the cruiser's drawn hull or on another fighter's, half a fighter's length is kept clear, a place that was clear does not move, and with the switch off every place and the whole sim is what it was (plain Node)
// Troy, 18 Dec 2026, of a picture of Pim and Noor on the cruiser's bow: "move their formation spots out a little so they sit beside her and apart". Positions only.
//   A  the switch: off in the table, on where he plays, the address wins
//   B  the hulls it measures with are the drawn ones (the cruiser's design, the pilots' long ship, the ship of before)
//   C  the places that were clear do not move, to the px: the V on her, the screen round her, a guard's place beside her, the echelon on Hale away from her
//   D  "With me" with Hale close to her (the picture): off, the echelon lies on her; on, every pilot holds beside her with the gap, apart from each other and from Hale
//   E  off is today exactly: the places and a whole flown minute are those of a game without the file
// Run: node tests/wingspots.mjs   (exit code 1 on a failed check; about 40 s)
import { readFileSync } from 'node:fs';
import { nodeGame } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(detail).slice(0, 600) + ')' : ''}`); } };
const src = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8'), code = f => src(f).split('\n').map(l => l.replace(/(^|\s)\/\/.*$/, '')).join('\n');
const SETUP = `CAMP.enemyFly.on = 1; CAMP.flags.aceflight = true; CAMP.flags.cockpit = true; CAMP.cockpit.fleetq = 1; CAMP.cockpit.fqShip = 1; if (typeof fighters4Set === 'function') fighters4Set(true);
  window.wsW = C => C.ships.filter(u => u.kind === 'fighter' && u.team === 'earth' && u.hp > 0 && !u.docked);
  window.box = (C, u, at) => { const car = u === C.carrier, L = car ? CAMP.size.carrier.len : CAMP.size.fighter.len, x0 = car ? -0.5 * L : -0.7 * L, x1 = car ? 0.5 * L : 0.6 * L, hw = (car ? 0.269 : 0.36) * L, p0 = at || u, r = at ? at.face : u.rot || 0, c = Math.cos(r), s = Math.sin(r);
    return [[x0, -hw], [x1, -hw], [x1, hw], [x0, hw]].map(p => [p0.x + c * p[0] - s * p[1], p0.y + s * p[0] + c * p[1]]); };   // the drawn hull as a box: the cruiser's design, the pilots' long ship (nose 0.6, stern -0.7, wings 0.36 of CAMP.size.fighter.len)
  window.segd = (p, a, b) => { const vx = b[0] - a[0], vy = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * vx + (p[1] - a[1]) * vy) / (vx * vx + vy * vy))); return Math.hypot(p[0] - a[0] - t * vx, p[1] - a[1] - t * vy); };
  window.inside = (p, P) => { let s = 0; for (let i = 0; i < 4; i++) { const a = P[i], b = P[(i + 1) % 4], cr = (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]); if (cr > 0) s++; else if (cr < 0) s--; } return Math.abs(s) === 4; };
  window.gap = (A, B) => { if (A.some(p => inside(p, B)) || B.some(p => inside(p, A))) return -1; let d = 1e9; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) d = Math.min(d, segd(A[i], B[j], B[(j + 1) % 4]), segd(B[j], A[i], A[(i + 1) % 4])); return d; };   // the clear space between two hulls, px; -1: one lies on the other
  window.mk = (on, mode) => { if (typeof wingspotsSet === 'function') wingspotsSet(on); const C = window.C = campNew(1, [], { seed: 3 }); for (let i = 0; i < 120; i++) campStep(C, 1 / 60); C.ships = C.ships.filter(u => u.team !== 'alien'); C.by = {}; C.ships.forEach(u => { C.by[u.id] = u; }); C.waves.forEach(w => { w.started = true; });
    window.f = C.ships.find(u => u.pilot === 'wedge'); campCockpitTake(C, f.id); if (mode && mode !== 'go') campFleetQDo(C, mode, 'key'); return C; };
  window.put = (ang, dist, head) => { const c = C.carrier; f.x = c.x + Math.cos(c.rot + ang) * dist; f.y = c.y + Math.sin(c.rot + ang) * dist; f.rot = c.rot + head; c.vx = c.vy = f.vx = f.vy = 0; };
  window.fly = s => { const c = C.carrier, k = [c.x, c.y, c.rot, f.x, f.y, f.rot]; for (let i = 0; i < s * 60; i++) { campStep(C, 1 / 60); C.events.length = 0; [c.x, c.y, c.rot, f.x, f.y, f.rot] = k; c.vx = c.vy = f.vx = f.vy = 0; } };   // she and Hale stand where they were put; the two pilots fly
  window.gaps = () => { const c = C.carrier, w = wsW(C), o = { c: 1e9, f: 1e9 }; w.forEach((u, i) => { if (u !== f) o.c = Math.min(o.c, gap(box(C, u), box(C, c))); w.slice(i + 1).forEach(v => { o.f = Math.min(o.f, gap(box(C, u), box(C, v))); }); }); return o; };
  window.places = () => wsW(C).filter(u => u !== f).map(u => { const P = u.order && u.order.at && u.order.at.kind === 'ship' ? C.by[u.order.at.id] : C.carrier, s = campFlightSlot(C, u, P); return [u.pilot, s.x, s.y, s.face].join(); }).join('|');
  window.sig = () => C.ships.map(u => [u.id, u.x, u.y, u.rot, u.hp].join()).join('|') + '#' + C.rng();`;
const mk = o => { const g = nodeGame(Object.assign({ m1story: 'table', storyfix: 'table', look3d: 'table' }, o)); g.J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`)); return g; };
const g = mk(), J = g.J;

console.log('A. the switch');
check('off in the table (the plain tests and the bots fly the places they pin), and off the place is the formation\'s own object', /\n    wingspots: false,/.test(src('src/campaign.js')) && J('[CAMP.flags.wingspots, wingspotsOn()]').join() === 'false,false');
check('the flag turns it on, and a test can say it whatever the flag says', J('(() => { CAMP.flags.wingspots = true; const a = wingspotsOn(); CAMP.flags.wingspots = false; return [a, wingspotsOn(), wingspotsSet(true), wingspotsSet(false), wingspotsSet(null)]; })()').join() === 'true,false,true,false,false');
check('the address wins both ways: ?wingspots=0 and ?wingspots=1', J(`(() => { const keep = location, r = []; CAMP.flags.wingspots = true; location = { search: '?wingspots=0' }; r.push(wingspotsOn()); CAMP.flags.wingspots = false; location = { search: '?x=1&wingspots=1' }; r.push(wingspotsOn()); location = keep; return r; })()`).join() === 'false,true');
check('ON where he plays: the page sets it as it sets the pilots\' ships (campLanePage)', /if \(typeof campLanePage === 'function' && campLanePage\(\) && typeof CAMP === 'object' && CAMP && CAMP\.flags\) CAMP\.flags\.wingspots = true;/.test(src('src/wingspots.js')));
check('the page loads the file after the pilots\' ships, and the formation asks it', /<script src="src\/fighters4\.js"><\/script>\n<script src="src\/wingspots\.js"><\/script>/.test(src('index.html')) && /typeof wingspotsSlot === 'function' \? wingspotsSlot\(C, u, P, s\) : s/.test(src('src/campflight.js')));
check('no clock and no random number in it', !/Math\.random|Date\.now|performance\.now|\.rng\b|campBetween/.test(code('src/wingspots.js')));
g.run(SETUP);

console.log('B. the hulls');
const D = J(`(() => { const ext = d => { const xs = [].concat(...d.parts.map(q => q.p.map(p => p[0]))), ys = [].concat(...d.parts.map(q => q.p.map(p => Math.abs(p[1])))); return [Math.min(...xs), Math.max(...xs), Math.max(...ys)]; }; return { car: ext(L3D.designs.carrier), f4: ext(fighters4Designs().hale), old: ext(L3D.designs.fighter), K: WINGSPOTS }; })()`);
check('the cruiser\'s is her design\'s: half her length each way, her widest part', Math.abs(D.car[0]) <= D.K.cruiser.hl && D.car[1] <= D.K.cruiser.hl && D.car[2] <= D.K.cruiser.hw && D.K.cruiser.hw - D.car[2] < 0.01, JSON.stringify(D.car));
check('a pilot\'s is the long ship\'s (its longer end and its wings), the ship of before is its own', -D.f4[0] <= D.K.fighter.f4.hl && D.f4[1] <= D.K.fighter.f4.hl && D.f4[2] <= D.K.fighter.f4.hw && Math.abs(D.f4[1] - D.f4[0] - D.K.fighter.f4.len) < 0.01 && -D.old[0] <= D.K.fighter.old.hl && D.old[1] <= D.K.fighter.old.hl && D.old[2] <= D.K.fighter.old.hw && Math.abs(D.old[1] - D.old[0] - D.K.fighter.old.len) < 0.01, JSON.stringify([D.f4, D.old]));
g.run('mk(true)');
const HU = J('[wingspotsHull(C, C.carrier), wingspotsHull(C, f), (() => { fighters4Set(false); const h = wingspotsHull(C, f); fighters4Set(true); return h; })(), CAMP.size.carrier.len, CAMP.size.fighter.len]');
check('in px they follow the live sizes: her drawn length, a fighter\'s, and the long ship is a third longer than the old', HU[0].len === HU[3] && HU[0].hl === HU[3] / 2 && Math.abs(HU[1].len - 1.3 * HU[4]) < 1e-6 && HU[1].len / HU[2].len > 1.3 && HU[1].len / HU[2].len < 1.4, JSON.stringify(HU));
const GAP = HU[1].len * D.K.gap;
check('the gap kept is half a fighter\'s drawn length', D.K.gap === 0.5 && GAP > 30, GAP);

console.log('C. a place that was clear does not move');
for (const [mode, name] of [['go', 'the V on her (Fly to the goal)'], ['defend', 'the screen round her (Defend the cruiser)']]) {
  const r = J(`(() => { mk(false, '${mode}'); put(0, 600, 0); fly(1); const a = places(); mk(true, '${mode}'); put(0, 600, 0); fly(1); const b = places(); fly(12); return { same: a === b, a, g: gaps() }; })()`);
  check(name + ': the same places to the px, and they hold clear of her and of each other', r.same && r.a.split('|').length === 2 && r.g.c >= GAP && r.g.f >= GAP, JSON.stringify(r));
}
const far = J(`(() => { mk(false, 'with'); put(0.4, 900, 2); fly(1); const a = places(); mk(true, 'with'); put(0.4, 900, 2); fly(1); const b = places(); fly(12); return { same: a === b, a, g: gaps() }; })()`);
check('the echelon on Hale away from her ("With me"): the same places to the px, clear of Hale', far.same && far.g.f >= GAP, JSON.stringify(far));
const guard = J(`(() => { const one = on => { mk(on); CAMP.cockpit.fleetq = 0; const c = C.carrier, o = wsW(C).map(u => { const s = campFlightSlot(C, u, c); return [u.pilot, s.x, s.y].join(); }).join('|'); CAMP.cockpit.fleetq = 1; return o; }; return [one(false), one(true)]; })()`);
check('a guard\'s place beside her (the flights\' own, no fleet orders): the same places to the px', guard[0] === guard[1] && guard[0].split('|').length === 3, JSON.stringify(guard));
check('a place it did not move is the formation\'s own object, a moved one says so', J(`(() => { mk(true, 'with'); put(0.4, 900, 2); fly(0.2); const u = wsW(C).find(v => v !== f), a = campFlightSlot0(C, u, f), b = wingspotsSlot(C, u, f, a); put(0.5, 150, 0.5); const s0 = campFlightSlot0(C, u, f), s1 = wingspotsSlot(C, u, f, s0); return [a === b, !b.spot, s1 !== s0, s1.spot === true, s1.fly === true, s1.face === s0.face, s1.vx === s0.vx]; })()`).every(Boolean));

console.log('D. "With me" with Hale close to her');
const sweep = on => { const w = { c: 1e9, f: 1e9, n: 0, bad: 0 }; for (const dist of [70, 150, 207, 280]) for (let a = 0; a < 6; a++) for (let hd = 0; hd < 3; hd++) { const G = J(`(() => { mk(${on}, 'with'); put(${a * Math.PI / 3 + 0.2}, ${dist}, ${hd * 2.1 + 0.5}); fly(14); return gaps(); })()`); w.n++; if (G.c < GAP - 1.5 || G.f < GAP - 1.5) w.bad++; w.c = Math.min(w.c, G.c); w.f = Math.min(w.f, G.f); } return w; };
const off = sweep(false), on = sweep(true);
console.log(`     (72 places of Hale round her, the two pilots flown 14 s to rest: off ${off.bad} with a pilot on her or inside the gap, nearest ${Math.round(off.c)} px (-1: on her), fighters ${Math.round(off.f)} px apart; on ${on.bad}, nearest ${Math.round(on.c)} px, fighters ${Math.round(on.f)} px apart; the gap is ${GAP} px)`);
check('off, the echelon lies on her in many of them (the picture)', off.bad >= 10 && off.c === -1, JSON.stringify(off));
check('on, in every one of them no pilot\'s hull is on her or nearer than the gap (a px and a half of flying allowed)', on.bad === 0 && on.c >= GAP - 1.5, JSON.stringify(on));
check('and no fighter is on another or nearer than the gap: the two pilots, and each of them and Hale', on.f >= GAP - 1.5, JSON.stringify(on));
const pic = J(`(() => { const one = on => { mk(on, 'with'); put(0.5, 207, 1.57); fly(16); const c = C.carrier, ci = Math.cos(c.rot), si = Math.sin(c.rot); return { g: gaps(), at: wsW(C).filter(u => u !== f).map(u => [u.pilot, Math.round((u.x - c.x) * ci + (u.y - c.y) * si), Math.round(-(u.x - c.x) * si + (u.y - c.y) * ci), Math.round(Math.hypot(u.vx, u.vy))]) }; }; return [one(false), one(true)]; })()`);
console.log('     (Hale 207 px off her bow, flying across it: off ' + JSON.stringify(pic[0]) + '; on ' + JSON.stringify(pic[1]) + ')');
check('the picture\'s own case: off a pilot sits on her bow (under 5 px from her hull, Noor and Pim both over her); on both are beside her (past her widest part), at rest, still within 200 px of her hull: a tight formation', pic[0].g.c < 5 && pic[1].g.c >= GAP - 1.5 && pic[1].g.c < 200 && pic[1].at.every(p => p[3] < 12), JSON.stringify(pic));
check('the side is kept: the places do not hop from one side of her to the other from step to step', J(`(() => { mk(true, 'with'); put(0.02, 230, 3.1); fly(3); const c = C.carrier, side = () => wsW(C).filter(u => u !== f).map(u => { const s = campFlightSlot(C, u, f); return Math.sign(-(s.x - c.x) * Math.sin(c.rot) + (s.y - c.y) * Math.cos(c.rot)); }).join(); const a = side(); let ok = true; for (let i = 0; i < 120; i++) { f.rot += (i % 2 ? 0.09 : -0.09); campStep(C, 1 / 60); C.events.length = 0; c.vx = c.vy = f.vx = f.vy = 0; if (side() !== a) ok = false; } return ok; })()`) === true);
check('docking is not touched: a pilot called home still flies to her middle and lands (the recall never asks for a place)', J(`(() => { mk(true, 'go'); put(0, 400, 0); const u = wsW(C).find(v => v !== f); u.order = { type: 'recall' }; let docked = false; for (let i = 0; i < 1200 && !docked; i++) { campStep(C, 1 / 60); C.events.length = 0; docked = !!u.docked; } return docked; })()`) === true);

console.log('E. off is today exactly');
const none = mk({ replace: { 'src/wingspots.js': '' } }); none.run(SETUP);
const RUN = on => `(() => { mk(${on}, 'with'); put(0.5, 207, 1.57); const out = [places()]; for (let i = 0; i < 3600; i++) { campStep(C, 1 / 60); C.events.length = 0; if (i % 600 === 599) out.push(sig()); } return out; })()`;
const fresh = mk(); fresh.run(SETUP); const a = fresh.J(RUN(false)), b = none.J(RUN(false)), c = fresh.J(RUN(true));
check('switched off, the places and a minute of the sim (Hale close to her, "With me") are a game\'s that has no such file, to the last digit', JSON.stringify(a) === JSON.stringify(b) && a.length === 7);
check('switched on the same minute differs (it is doing something), and the game was quiet', JSON.stringify(a) !== JSON.stringify(c) && g.errors.length === 0 && none.errors.length === 0 && fresh.errors.length === 0, g.errors.concat(none.errors, fresh.errors).join(' / '));
check('off, no note is kept on a fighter', J(`(() => { mk(false, 'with'); put(0.5, 207, 2.6); fly(1); return wsW(C).every(u => u.ws === undefined); })()`) === true);

console.log(failed ? `\n${failed} of ${n} checks FAILED` : `\nall ${n} checks passed`);
process.exit(failed ? 1 : 0);
