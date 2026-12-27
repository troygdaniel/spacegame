// smoke: review batch B of 26 Dec 2026 (docs/night/review-b-26dec.md): the master row and its rows, B1 the mark on his own ship, B2 the flying prompts, B3 the text floor and the Text size, B4 the hull bar, B5 the gun's forward cone, B7 the steadier view, B8 the small screen fixes; master off is the game before
// Run: node tests/review-b.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame, NODEGAME_PAGE } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(detail).slice(0, 700) + ')' : ''}`); } };
const mkJ = g => e => JSON.parse(g.run(`(() => { try { return JSON.stringify((${e})); } catch (x) { return JSON.stringify('THROWS ' + x.message); } })()`));
const page = (more = {}) => nodeGame(Object.assign({}, NODEGAME_PAGE, { store: new Map(), quickroad: 'table', m11lean: 'table', duel: 'table', rvb: 'table' }, more));
const LANE = "location = { search: '?lab=1&preview=1', pathname: '/play/index.html' }; CAMP.cockpit.fleetq = 1; campFleetQInstall(false); campWeInstall(false);";
const NEW = LANE + ' window.C = campNew(1, [], { seed: 1, found: [], rank: 0, power: campPowerLoad(), pace: CAMP.pace.start, credits: 0 }); campCockpitStartPilot(C);';
const read = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');

console.log('The master and its rows');
{
  const g = page(), J = mkJ(g);
  check('the master and every row is a switch of the table, ON, and a row of the N panel in the group View with a name', J('RVB.rows.concat(["rvb"]).every(id => CAMP.flags[id] === true && CAMP_TUNE.rows.some(r => r.id === id && r.kind === "flag" && r.group === "view") && UI_TEXT["camp.ui.tune.row." + id])'));
  check('a row is on only with the master; ?rvb=0 turns every row off, ?rvb=1 on over the switch', J('(() => { const a = RVB.rows.every(id => rvbOn(id)); CAMP.flags.rvb = false; const b = RVB.rows.some(id => rvbOn(id)) || rvbOn(); location = { search: "?rvb=1" }; const c = rvbOn("rvbmark"); CAMP.flags.rvb = true; location = { search: "?rvb=0" }; const d = rvbOn("rvbmark") || rvbOn(); location = { search: "" }; CAMP.flags.rvbmark = false; const e = rvbOn("rvbmark"); CAMP.flags.rvbmark = true; return [a, !b, c, !d, !e]; })()').every(Boolean));
  const g0 = nodeGame(Object.assign({}, NODEGAME_PAGE, { store: new Map() })), J0 = mkJ(g0);
  check('a node suite that has no word of it runs with the master off', J0('[CAMP.flags.rvb === false, rvbOn() === false, rvbOn("aimcone") === false]').every(Boolean));
  check('every file of the batch has its tag in the page', ['rvb', 'rvbmark', 'rvbaim', 'rvbhull', 'rvbfly', 'rvbview'].every(f => read('index.html').indexOf('<script src="src/' + f + '.js"></script>') > 0));
}

console.log('B1. find your own ship');
{
  const g = page(), J = mkJ(g);
  check('the mark is never under 14 px across: a 2 px ship (a far view) and a 0 px one have a 7 px half; a 40 px ship has more, clear of the hull', J('[rvbMarkHalf(2) === 7, rvbMarkHalf(0) === 7, rvbMarkHalf(40) > 20, rvbMarkHalf(40) < 40]').every(Boolean));
  check('the same size on the screen at any zoom: at zoom 0.28 the brackets are 1 / 0.28 times as wide in the world', J('(() => { const a = rvbMarkSegs(100, 50, 7, 1), b = rvbMarkSegs(100, 50, 7, 0.28); return [a.length === 6, Math.abs((a[3][0] - a[0][0]) - 14) < 1e-9, Math.abs((b[3][0] - b[0][0]) * 0.28 - 14) < 1e-9, a[0][0] === a[0][2]]; })()').every(Boolean));
  check('the colour is nearly white with a little cyan: not the sparks\' gold, not a warm colour, not the wing\'s pale blue', J('(() => { const c = RVBMARK.color, r = c >> 16, gg = (c >> 8) & 255, b = c & 255; return [r >= 220 && gg >= 240 && b >= 250, b >= r, c !== CAMPSPD.gold, c !== 0x6fd6ff]; })()').every(Boolean));
  check('the piece is the feel hook\'s, behind its own switch; it reads no state of the fight (no order, target or hull in its file) and asks nothing of the quiet screen', J('CAMPJUICE.parts.some(p => p.id === "rvbmark" && p.flag === "rvbmark")') && !/campQuiet|\.tgt|clickord|\.hp \/|hurtAt/.test(read('src/rvbmark.js').replace(/^\/\/.*$/gm, '')));
}

console.log('B2. teach flying');
{
  const store = new Map(), g = page({ store, quiet: 'table', cockpit: 'table' }), J = mkJ(g); g.run(NEW);
  check('the caps are the key table\'s: the arrows of CAMP_KEYS.fly and the boost key', J('[rvbFlyCaps("turn").join(""), rvbFlyCaps("thrust").join(""), rvbFlyCaps("brake").join(""), rvbFlyCaps("boost").join("") === String(CAMP_KEYS.boost.k)]').join('|') === '←→|↑|↓|true');
  const road = J('(() => { const F = rvbFlyNew(false), inp = C.cockpit.input, seen = []; let p = null; const run = (sec, f) => { for (let i = 0; i < sec * 60; i++) { if (f) f(inp); campStep(C, 1 / 60); C.events.length = 0; p = rvbFlyStep(F, C, inp, 1000 / 60); if (p && seen[seen.length - 1] !== p.id) seen.push(p.id); } }; run(1.2); const early = !!p; run(1.5); const first = p && p.id, caps = p && p.caps.join(""); run(0.6, i => { i.turn = 1; }); const afterTurn = p && p.id; inp.turn = 0; run(0.8); const second = p && p.id, two = p && p.label2; run(0.8, i => { i.thrust = 1; }); inp.thrust = 0; run(0.8); const third = p && p.id; run(0.5, i => { i.brake = true; }); inp.brake = false; run(1); return { early, first, caps, afterTurn, second, two, third, done: F.done, last: p, seen, t: Math.round(C.t / 1000), foes: rvbFlyFight(C) }; })()');
  check('the lean Mission 1.1, from the launch: nothing in the first second and a half, then Turn; turning clears it; then Thrust with Boost beside it; thrust clears it; then Brake; braking clears it; all before the rocks', !road.early && road.first === 'turn' && road.caps === '←→' && road.afterTurn === null && road.second === 'thrust' && road.two === 'Boost' && road.third === 'brake' && road.done && road.last === null && road.seen.join() === 'turn,thrust,brake' && road.t < 20 && !road.foes, JSON.stringify(road));
  check('once a save: it is kept in the browser, and a new flight starts with nothing to show', J('[rvbFlySeen(), rvbFlyNew(rvbFlySeen()).done, rvbFlyStep(rvbFlyNew(rvbFlySeen()), C, C.cockpit.input, 16) === null]').every(Boolean) && store.get('longhaul.fly.teach') === '1', JSON.stringify([...store.keys()]));
  const g2 = page({ store: new Map(), quiet: 'table', cockpit: 'table' }), J2 = mkJ(g2); g2.run(NEW);
  const idle = J2('(() => { const F = rvbFlyNew(false), inp = C.cockpit.input, seen = []; let p = null; for (let i = 0; i < 32 * 60 && !F.done; i++) { campStep(C, 1 / 60); C.events.length = 0; p = rvbFlyStep(F, C, inp, 1000 / 60); if (p && seen[seen.length - 1] !== p.id) seen.push(p.id); } return { seen, done: F.done, t: Math.round(C.t / 1000), kept: rvbFlySeen() }; })()');
  check('a player who does nothing sees each for 8.5 s and they are over, and remembered, before the ambush (about 34 s)', idle.seen.join() === 'turn,thrust,brake' && idle.done && idle.t <= 30 && idle.kept, JSON.stringify(idle));
  const g3 = page({ store: new Map(), quiet: 'table', cockpit: 'table' }), J3 = mkJ(g3); g3.run(NEW);
  const fight = J3('(() => { const F = rvbFlyNew(false), inp = C.cockpit.input; for (let i = 0; i < 3 * 60; i++) { campStep(C, 1 / 60); C.events.length = 0; rvbFlyStep(F, C, inp, 16); } const f = C.by[C.cockpit.id], a = !!rvbFlyStep(F, C, inp, 16); f.hurtAt = C.t; const b = rvbFlyStep(F, C, inp, 16); f.hurtAt = -1e9; const c = rvbFlyStep(F, C, inp, 16); return [a, b === null, c === null, F.over, !F.done, !rvbFlySeen()]; })()');
  check('never in a fight: a hit on him ends them for this flight, and nothing is marked as seen', fight.every(Boolean), JSON.stringify(fight));
  check('not in Mission 1.2, not with the row or the master off, not in a cinematic', J3('(() => { const F = () => rvbFlyNew(false), inp = C.cockpit.input, f = C.by[C.cockpit.id]; C.t = Math.max(C.t, 5000); const a = rvbFlyCan(C); C.m1.m2 = true; const b = rvbFlyCan(C); C.m1.m2 = false; CAMP.flags.rvbfly = false; const c = rvbFlyCan(C); CAMP.flags.rvbfly = true; CAMP.flags.rvb = false; const d = rvbFlyCan(C); CAMP.flags.rvb = true; C.m1cine = { on: true }; const e = rvbFlyCan(C); C.m1cine = null; return [a, !b, !c, !d, !e]; })()').every(Boolean));
  const qd = read('src/campquietdraw.js');
  check('with the quiet screen: its start line is not painted while a flying prompt is up (the prompts first, then "Q  Fly to the goal"), and the prompt is an element the quiet screen does not know', /campQuietStartPaint\(s, V, R, typeof rvbFlyShowing === 'function' && rvbFlyShowing\(s\) \? null : st, r, k\)/.test(qd) && !/rvb-fly|rvb-hull/.test(qd) && /\.rvb-fly \{[^}]*position: absolute/.test(read('src/rvb.css')));
}

console.log('B4. a bigger hull bar');
{
  const g = page(), J = mkJ(g);
  check('calm and whole: nothing. A hit: the bar is up, stays 3 s after it, then fades over 0.6 s', J('(() => { const S = rvbHullNew(); return [rvbHullAlpha(S, 1000, 1, false) === 0, rvbHullAlpha(S, 2000, 0.9, true) === 1, rvbHullAlpha(S, 4900, 0.9, false) === 1, rvbHullAlpha(S, 5300, 0.9, false) === 0.5, rvbHullAlpha(S, 5700, 0.9, false) === 0]; })()').every(Boolean));
  check('under 60 percent hull it stays up with no hit, and goes 3 s after he is mended over it', J('(() => { const S = rvbHullNew(); return [rvbHullAlpha(S, 1000, 0.59, false) === 1, rvbHullAlpha(S, 90000, 0.59, false) === 1, rvbHullAlpha(S, 92000, 0.7, false) === 1, rvbHullAlpha(S, 93700, 0.7, false) === 0, rvbHullAlpha(S, 100, 1, false) === 0]; })()').every(Boolean));
  check('the hull is green over 60 percent, amber under it, red under 30', J('[rvbHullBand(1), rvbHullBand(0.6), rvbHullBand(0.59), rvbHullBand(0.3), rvbHullBand(0.29)]').join() === 'good,good,warn,warn,foe');
  const css = read('src/rvb.css'), qd = read('src/campquietdraw.js');
  check('the bar is a panel of its own near the bottom centre with a shield row and a hull row; the quiet screen never hides it; its words are the content\'s', /\.rvb-hull \{[^}]*translateX\(-50%\)/.test(css) && /rvb-hshield/.test(css) && !/rvb-hull|rvbhull/.test(qd) && J('[UI_TEXT["rvb.hull.hull"], UI_TEXT["rvb.hull.shield"]]').join() === 'Hull,Shield' && J('CAMPJUICE.parts.some(p => p.id === "rvbhull" && p.flag === "rvbhull")'));
}

console.log('B5. the gun aims forward');
{
  const g = page({ cockpit: 'table' }), J = mkJ(g); g.run(NEW);
  check('the cone: 70 degrees each side of the nose with the switch on; the table\'s own (157.5) with the row or the master off; never wider than it was given', J('(() => { const R = Math.PI / 180, a = rvbAimCone(157.5 * R); CAMP.flags.aimcone = false; const b = rvbAimCone(157.5 * R); CAMP.flags.aimcone = true; CAMP.flags.rvb = false; const c = rvbAimCone(157.5 * R); CAMP.flags.rvb = true; return [Math.abs(a - 70 * R) < 1e-9, b === 157.5 * R, c === 157.5 * R, rvbAimCone(30 * R) === 30 * R, rvbAimCone(0) === 0]; })()').every(Boolean));
  const shot = at => J(`(() => { const f = C.by[C.cockpit.id]; C.ships.filter(u => u.team === "alien").forEach(u => { u.hp = 0; }); f.rot = 0; f.vx = 0; f.vy = 0; const u = C.ships.find(x => x.team === "earth" && x.kind === "fighter" && x !== f); const foe = Object.assign({}, u, { id: "zz", team: "alien", kind: "skiff", hp: 50, maxHp: 50, squad: null, x: f.x + 300 * Math.cos(${at} * Math.PI / 180), y: f.y + 300 * Math.sin(${at} * Math.PI / 180), vx: 0, vy: 0, docked: false }); C.ships.push(foe); C.by.zz = foe; if (C.seen) C.seen.zz = true; const A = campCockpitAim(C, f); return A ? { id: A.id, steer: A.steer, turret: A.turret, on: A.on, help: !!campCockpitShotAim(A) } : null; })()`);
  const front = shot(40), side = shot(100), back = shot(150);
  check('a hostile 40 degrees off the nose: the gun aims at it by itself', front && front.id === 'zz' && front.steer && front.turret && front.help, JSON.stringify(front));
  check('one 100 degrees off, and one behind (150): still the hostile he is on (marked), but the shot gets no help and flies straight ahead', side && side.id === 'zz' && !side.steer && !side.turret && !side.help && back && back.id === 'zz' && !back.help, JSON.stringify([side, back]));
  g.run('CAMP.flags.aimcone = false;');
  const back0 = shot(150);
  check('the switch off: a hostile 150 degrees off is shot at, as before', back0 && back0.help && back0.turret, JSON.stringify(back0));
}

console.log('B7. a steadier view');
{
  const g = page({ cockpit: 'table' }), J = mkJ(g); g.run(NEW);
  check('a jump from 1.51 to 0.28 is eased: no frame moves the zoom by more than 7 percent, it is 95 percent there in about 0.6 s and exactly there within 1.5 s; in and out take the same time', J('(() => { const run = (a, b) => { let z = a, worst = 0, at95 = -1, done = -1; for (let i = 1; i <= 120; i++) { const n = rvbViewNext(z, b, 1000 / 60, 0.6); worst = Math.max(worst, Math.abs(Math.log(n / z))); z = n; if (at95 < 0 && Math.abs(Math.log(b / z)) <= 0.05 * Math.abs(Math.log(b / a))) at95 = i / 60; if (done < 0 && z === b) done = i / 60; } return { worst, at95, done }; }; const o = run(1.51, 0.28), i = run(0.28, 1.51); return [o.worst < 0.07, o.at95 > 0.45 && o.at95 < 0.8, o.done > 0 && o.done < 1.5, Math.abs(o.at95 - i.at95) < 0.02, rvbViewNext(1, 1.001, 16, 0.6) === 1.001, rvbViewNext(1, 2, 0, 0.6) === 1]; })()').every(Boolean));
  check('the floor: 0.9 while it applies (0.7 becomes 0.9, 1.2 stays), nothing when it does not', J('[rvbViewFloor(0.7, 0.9, true), rvbViewFloor(1.2, 0.9, true), rvbViewFloor(0.28, 0.9, false)]').join() === '0.9,1.2,0.28');
  const S = "const s = { camp: C, mode: 'play', mp: null, _cz: {} }; RVBVIEW.handFree = false; RVBVIEW.handAt = -1e9;";
  check('the floor applies while he flies a fighter; not aboard, on the map, in a cinematic, during a glide, a peek, a pick or the drag\'s zoom, and not on the one-fight test page (in a mission with the fight feel it does)', J(`(() => { ${S} const a = rvbViewFloorOn(s); s.mp = {}; const b = rvbViewFloorOn(s); s.mp = null; C.m1cine = { on: true }; const c = rvbViewFloorOn(s); C.m1cine = null; s.focus = { zoom: { was: 1, set: 0.5 } }; const d = rvbViewFloorOn(s); s.focus = null; s.peek = { zoom: {} }; const e = rvbViewFloorOn(s); s.peek = null; s.pickZoom = {}; const f = rvbViewFloorOn(s); s.pickZoom = null; s._cz.anchor = {}; const h = rvbViewFloorOn(s); s._cz.anchor = null; C.onefight = {}; const i = rvbViewFloorOn(s); C.onefight = { game: true }; const j = rvbViewFloorOn(s); C.onefight = null; s.launchUnder = true; const k = rvbViewFloorOn(s); s.launchUnder = false; const ck = C.cockpit; C.cockpit = null; const l = rvbViewFloorOn(s); C.cockpit = ck; return [a, !b, !c, !d, !e, !f, !h, !i, j, !k, !l, rvbViewFloorOn(s)]; })()`).every(Boolean));
  check('his own wheel or zoom key: not slowed for half a second, and the floor is his until he boards', J(`(() => { ${S} const c = {}; rvbViewZoom(s, c, 1.5, 16); const eased = rvbViewZoom(s, c, 0.95, 16); rvbViewHand(); const cut = rvbViewZoom(s, c, 0.5, 16), free = !rvbViewFloorOn(s); const ck = C.cockpit; C.cockpit = null; rvbViewFloorOn(s); C.cockpit = ck; RVBVIEW.handAt = -1e9; return [eased > 0.95 && eased < 1.5, cut === 0.5, free, rvbViewFloorOn(s)]; })()`).every(Boolean));
  check('the zoom written: the first frame is where the game puts it (no ease from nothing), then eased with the floor; the row or the master off, or a scene that is not the Campaign: the zoom as composed', J(`(() => { ${S} const c = {}; const a = rvbViewZoom(s, c, 1.51, 16), b = rvbViewZoom(s, c, 0.28, 16); let z = b; for (let i = 0; i < 200; i++) z = rvbViewZoom(s, c, 0.28, 16); CAMP.flags.rvbview = false; const off = rvbViewZoom(s, c, 0.28, 16); CAMP.flags.rvbview = true; CAMP.flags.rvb = false; const off2 = rvbViewZoom(s, c, 0.28, 16); CAMP.flags.rvb = true; const lh = rvbViewZoom({ }, {}, 0.28, 16); return [a === 1.51, b < 1.51 && b > 1.3, z === 0.9, off === 0.28, off2 === 0.28, lh === 0.28]; })()`).every(Boolean));
  const cz = read('src/camzoom.js'), view = read('src/rvbview.js').replace(/^\/\/.*$/gm, '');
  check('the camera only: one question in camzoomFrame, the wheel and the zoom keys say when his hand moved it, and the file writes nothing to the battle', /main\.setZoom\(typeof rvbViewZoom === 'function' \? rvbViewZoom\(s, c, camzoomCompose\(c\.base, c\.cur\), s\.game\.loop\.delta\) : camzoomCompose\(c\.base, c\.cur\)\)/.test(cz) && /rvbViewHand\(\)/.test(cz) && /rvbViewHand\(\)/.test(read('src/campzoom.js')) && !/\bC\.[a-zA-Z0-9_.]+\s*=[^=]/.test(view) && !/campStep|campTick/.test(view));
}

console.log(failed ? `${failed} of ${n} checks FAILED` : `all ${n} checks passed`);
process.exit(failed ? 1 : 0);
