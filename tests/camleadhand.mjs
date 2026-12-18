// smoke: the ships do not wiggle (17 Dec 2026; Troy: "the ships are wiggling"): in a fight beside the cruiser with Hale on a click order the view does not lead his jinks (src/campcamlead.js campCamLeadHand), by hand it still leads, and tonight's flying switches leave the pilots' own flying as it was
// Run: node tests/camleadhand.mjs   (exit code 1 on a failed check)
// The fight: the lane's mission 1.1, four raiders that cannot die put round the cruiser, Hale sent at one by a click (he stays on auto, src/campclickord.js), 30 s at 60 steps a second. The view's lead is the game's own sum:
// campCamLeadAdd's target, eased as src/campfeel.js eases it (CAMPFEEL.lead.rate). Before the fix the eased lead moved 289 world px a second on average and reversed twice a second; the evening's build (no camlead) moved 0.
import { nodeGame } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(detail).slice(0, 500) + ')' : ''}`); } };
function fight(tune = '') {
  const T = 'table', g = nodeGame({ m1story: T, nosegrip: T, boostkick: T, camlead: T, launchac: T, docksharp: T, store: new Map() });
  const r = JSON.parse(g.run(`{ (() => { location = { search: '?preview=1', pathname: '/night-all/index.html' }; CAMP.cockpit.fleetq = 1; CAMP.flags.aceflight = true; ${tune}
    const C = campNew(1, [], { seed: 3 }); campCockpitStartPilot(C); const c = C.carrier; for (let i = 0; i < 360; i++) campStep(C, 1 / 60);
    const F = C.by[C.cockpit.id], foes = [0, 1, 2, 3].map(i => { const u = campSpawn(C, 'raider', c.x + 600 * Math.cos(i * 1.7), c.y + 600 * Math.sin(i * 1.7)); u.hp = u.maxHp = 1e6; u.goal = 'carrier'; return u; });
    C.ships.filter(s => s.team === 'earth').forEach(s => { s.hp = s.maxHp = 1e6; });
    const gave = campClickOrdGive(C, 'hale', { kind: 'hostile', id: foes[0].id, unit: foes[0], x: foes[0].x, y: foes[0].y, name: 'x' }).ok;
    const st = {}, wrap = d => Math.atan2(Math.sin(d), Math.cos(d)), L = { x: 0, y: 0 }, k = 1 - Math.exp(-CAMPFEEL.lead.rate / 60); let n = 0, auto = 0, flips = 0, px = 0, pdx = 0, pdy = 0;
    for (let i = 0; i < 60 * 30; i++) { n++; campStep(C, 1 / 60); C.result = null; if (campClickOrdFlying(C)) auto++;
      const t = { x: 0, y: 0 }; campCamLeadAdd(t, C, campEye(C), 0, 1280, 720, 0.12); const dx = (t.x - L.x) * k, dy = (t.y - L.y) * k; L.x += dx; L.y += dy; px += Math.hypot(dx, dy);
      if (Math.abs(dx) > 0.05) { if (dx * pdx < 0) flips++; pdx = dx; } if (Math.abs(dy) > 0.05) { if (dy * pdy < 0) flips++; pdy = dy; }
      C.ships.forEach(u => { if (u.kind !== 'fighter' || u.team !== 'earth' || !(u.hp > 0) || u.docked) return; const s = st[u.id] || (st[u.id] = { pr: u.rot, pd: 0, flips: 0, sum: 0 }), d = wrap(u.rot - s.pr); s.pr = u.rot; s.sum += Math.abs(d); if (Math.abs(d) > 1e-5) { if (s.pd && d * s.pd < 0) s.flips++; s.pd = d; } }); }
    return JSON.stringify({ gave, auto: auto / n, eye: !!(campEye(C) && campEye(C).cockpit), lead: { flips: flips / (n / 60), px: px / n * 60 }, ships: Object.keys(st).sort().map(id => [id, st[id].flips, Math.round(st[id].sum * 1e6)]) }); })() }`));
  r.errors = g.errors; r.g = g; return r;
}
const on = fight(), off = fight('CAMP.flags.nosegrip = false; CAMP.flags.boostkick = false; CAMP.flags.camlead = false; CAMP.flags.launchac = false; CAMP.flags.docksharp = false;');
check('1 the fight is the one meant: the click order took, Hale is flown by it the whole 30 s, three fighters fly, and he is the eye', on.gave === true && on.auto === 1 && on.ships.length === 3 && on.eye === true, JSON.stringify([on.gave, on.auto, on.ships.length, on.eye]));
check('2 THE WIGGLE: with Hale on a click order the view does not lead his jinks: its lead moves under 5 world px a second and reverses under 0.2 times a second (it was 289 and 2)', on.lead.px < 5 && on.lead.flips < 0.2, JSON.stringify(on.lead));
check('3 tonight\'s switches leave the pilots\' own flying as it was: every fighter turns the same, to the millionth of a radian, with them on as with them off', JSON.stringify(on.ships) === JSON.stringify(off.ships), JSON.stringify(on.ships) + ' / ' + JSON.stringify(off.ships));
check('4 and no fighter of his reverses its turn more than 3 times a second in that fight (the pilots\' own jinks; a tremble would be many more)', on.ships.every(s => s[1] / 30 < 3), JSON.stringify(on.ships.map(s => +(s[1] / 30).toFixed(2))));
const J = e => JSON.parse(on.g.run(`JSON.stringify(${e}) ?? 'null'`)), eye = '{ cockpit: true, vx: 480, vy: 0, rot: 0 }', add = C => J(`(() => { const t = { x: 0, y: 0 }; const did = campCamLeadAdd(t, ${C}, ${eye}, 0, 1280, 720, 0.12); return [did, Math.round(t.x)]; })()`);
check('5 by his own hand the view leads as it did tonight (a tenth of the screen and the lag, and a little to the nose)', add('{}')[0] === true && add('{}')[1] > 150 && add('{ fq: { wrote: "" }, clickord: { hale: null } }')[0] === true, JSON.stringify(add('{}')));
check('6 a stick the fleet orders write, and a click order that flies him, get no lead; a click order to dock (the Q list flies it) is the written stick\'s', add('{ fq: { wrote: "[1]" } }').join() === 'false,0' && add('{ cockpit: { id: "f" }, clickord: { hale: { id: "f", kind: "attack" } } }').join() === 'false,0' && add('{ cockpit: { id: "f" }, clickord: { hale: { id: "f", kind: "dock" } }, fq: { wrote: "" } }')[0] === true);
check('7 no error was logged', on.errors.length === 0 && off.errors.length === 0, JSON.stringify(on.errors.concat(off.errors)).slice(0, 300));
console.log(failed ? `\n${failed} of ${n} FAILED` : `\nall ${n} passed`);
process.exit(failed ? 1 : 0);
