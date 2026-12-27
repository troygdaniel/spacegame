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
  check('every file of the batch has its tag in the page', ['rvb', 'rvbmark', 'rvbaim'].every(f => read('index.html').indexOf('<script src="src/' + f + '.js"></script>') > 0));
}

console.log('B1. find your own ship');
{
  const g = page(), J = mkJ(g);
  check('the mark is never under 14 px across: a 2 px ship (a far view) and a 0 px one have a 7 px half; a 40 px ship has more, clear of the hull', J('[rvbMarkHalf(2) === 7, rvbMarkHalf(0) === 7, rvbMarkHalf(40) > 20, rvbMarkHalf(40) < 40]').every(Boolean));
  check('the same size on the screen at any zoom: at zoom 0.28 the brackets are 1 / 0.28 times as wide in the world', J('(() => { const a = rvbMarkSegs(100, 50, 7, 1), b = rvbMarkSegs(100, 50, 7, 0.28); return [a.length === 6, Math.abs((a[3][0] - a[0][0]) - 14) < 1e-9, Math.abs((b[3][0] - b[0][0]) * 0.28 - 14) < 1e-9, a[0][0] === a[0][2]]; })()').every(Boolean));
  check('the colour is nearly white with a little cyan: not the sparks\' gold, not a warm colour, not the wing\'s pale blue', J('(() => { const c = RVBMARK.color, r = c >> 16, gg = (c >> 8) & 255, b = c & 255; return [r >= 220 && gg >= 240 && b >= 250, b >= r, c !== CAMPSPD.gold, c !== 0x6fd6ff]; })()').every(Boolean));
  check('the piece is the feel hook\'s, behind its own switch; it reads no state of the fight (no order, target or hull in its file) and asks nothing of the quiet screen', J('CAMPJUICE.parts.some(p => p.id === "rvbmark" && p.flag === "rvbmark")') && !/campQuiet|\.tgt|clickord|\.hp \/|hurtAt/.test(read('src/rvbmark.js').replace(/^\/\/.*$/gm, '')));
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

console.log(failed ? `${failed} of ${n} checks FAILED` : `all ${n} checks passed`);
process.exit(failed ? 1 : 0);
