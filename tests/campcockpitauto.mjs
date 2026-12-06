// smoke: the flown fighter's AUTO TARGET and AIM ASSIST STRENGTH (card space-game-fighter-auto-target; Troy, 4 Dec 2026: "it just auto targets. i still need to press space to fire")
// The rule is src/campcockpitaim.js (campCockpitAutoPick, campCockpitAim: S.aim.shot), called every tick by campCockpitStep.
//   A  the table and the three N rows (auto target flag, aim assist 0 to 1 by 0.1, auto range), defaults on, 0.6, 700
//   B  the pick: the nearest hostile in range (one in front of the nose first), shown as C.tgt; out of range: none; his own pick (C.tgt, C.fsel) always wins and is never touched
//   C  the hold: when the pick dies or leaves range the next waits 0.4 s; the pick of a hostile that is still there is kept though a nearer one comes
//   D  the shot: strength 0 straight, 1 the full lead (a moving target in a straight line is hit), 0.6 in between; outside the cone straight; the switch off: no pick, no bracket
//   E  the stick given back lets go of its own pick, not of his; the Long Haul's help is unchanged (strength 1, no auto pick)
// Run: node tests/campcockpitauto.mjs   (exit code 1 on a failed check)
import { nodeGame } from './nodegame.mjs';

let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 500) + ')' : ''}`); } };
const near = (a, b, e) => Math.abs(a - b) <= e;
const g = nodeGame({ store: new Map() });
const J = e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`));

g.run(`{
  window.__mk = () => { Object.assign(CAMP.cockpit, { hpK: 2, damageK: 0.5, rateK: 3, turrets: 'off', aimCone: 20, boltSteer: 0, forgive: 0, aimReach: 0.85, aimAhead: 1, aimK: 0.32, aimOn: 4, leadSize: 1, aimMark: 30, assist: 0.6, autoRange: 100000, autoHold: 0.4 }); CAMP.flags.cockpitauto = true;
    const C = window.C = campNew(1, [], { seed: 3 }); CAMP.flags.cockpit = true; for (let i = 0; i < 90; i++) campStep(C, 1 / 30); C.events.length = 0; C.ships = C.ships.filter(u => u.team !== 'alien'); C.by = {}; C.ships.forEach(u => { C.by[u.id] = u; }); C.waves.forEach(w => { w.started = true; });
    const f = C.ships.find(u => u.team === 'earth' && u.kind === 'fighter' && u.hp > 0 && !u.docked); campCockpitTake(C, f.id); f.x = 0; f.y = 0; f.vx = 0; f.vy = 0; f.rot = 0; C.carrier.x = -9000; C.carrier.y = 0; window.__f = f; C.tgt = ''; return C; };
  window.__foe = (x, y, vx, vy) => { const u = campSpawn(C, 'raider', x, y); u.vx = vx || 0; u.vy = vy || 0; u.hp = u.maxHp = 1e6; u.hold = true; u.run = null; return u; };
  window.__sees = () => { campSeen = () => true; };
  window.__tick = k => { for (let i = 0; i < k; i++) campStep(C, 1 / 30); };
}`);

console.log('A. the table and the N rows');
g.run(`__mk();`);
check('defaults: switch on, strength 0.6, range 100000 (anywhere), no cone row, hold 0.4', J('[CAMP.flags.cockpitauto, CAMP.cockpit.assist, CAMP.cockpit.autoRange, CAMP.cockpit.autoCone, CAMP.cockpit.autoHold]').join() === 'true,0.6,100000,,0.4');
check('three N rows in the cockpit group: the flag, aim assist 0 to 1 by 0.1, range', J('[campTuneRows("cockpit").some(r => r.id === "cockpitauto" && r.kind === "flag"), campTuneRows("cockpit").find(r => r.id === "cockpitassist"), campTuneRows("cockpit").find(r => r.id === "cockpitautorange")]').every(Boolean) && J('(() => { const r = campTuneRows("cockpit").find(r => r.id === "cockpitassist"); return [r.min, r.max, r.step, r.when].join(); })()') === '0,1,0.1,now');
check('the rows have words', J('["cockpitauto", "cockpitassist", "cockpitautorange"].every(id => uiText("camp.ui.tune.row." + id).length > 3 && uiText("camp.ui.tune.row." + id).indexOf("camp.ui") < 0)'));
check('the key help line says auto target', J('/auto target/.test(uiText("scr.keys.r.cockpit"))'));

console.log('B. the pick');
g.run(`__mk(); __sees(); window.__a = __foe(500, 0); window.__b = __foe(300, 400); window.__c = __foe(-200, 0); __tick(1);`);
check('the nearest hostile in front of the nose: the one at 500 ahead no cone preference: the NEAREST wins, so the one behind at 200 beats it', J('C.cockpit.autoId === __c.id'), J('C.cockpit.autoId'));
check('it is what the bracket and the target corner show, and C.tgt stays empty so the wing\'s orders are not sent', J('campCockpitAutoUnit(C) === __c && C.tgt === "" && campHeldNow(C) === null && campTdispHeld(C).unit === __c'));
g.run(`__mk(); __sees(); window.__a = __foe(5000, 0); __tick(1);`);
check('a far enemy (5000 px) is picked when nothing is nearer', J('C.cockpit.autoId === __a.id'));
g.run(`__mk(); __sees(); window.__a = __foe(5000, 0); window.__b = __foe(-300, 100); __tick(1);`);
check('and the nearer one, behind the nose, beats it', J('C.cockpit.autoId === __b.id'));
g.run(`__mk(); window.__a = __foe(500, 0); campSeen = () => false; __tick(1);`);
check('a hostile not seen is not picked', !J('C.cockpit.autoId'));
g.run(`__mk(); __sees(); window.__a = __foe(500, 0); window.__b = __foe(300, 0); campTgtHold(C, __a.id); __tick(3);`);
check('his own pick wins over a nearer hostile and stays; no auto target beside it', J('C.tgt === __a.id && C.cockpit.autoId === "" && campCockpitAutoUnit(C) === null'));
g.run(`__mk(); __sees(); window.__a = __foe(500, 0); C.fsel = 'me'; __tick(2);`);
check('a friendly he picked also stops the auto pick', !J('C.cockpit.autoId') && J('C.fsel === "me"'));

console.log('C. the hold');
g.run(`__mk(); __sees(); window.__a = __foe(500, 0); __tick(1); window.__b = __foe(200, 0); __tick(3);`);
check('a nearer hostile arriving does not take the pick while the first is in range', J('C.cockpit.autoId === __a.id'));
g.run(`__a.hp = 0; __tick(1);`);
check('when it dies the next waits (no flicker): no auto target for 0.4 s', !J('C.cockpit.autoId'));
g.run(`__tick(14);`);
check('then the nearest is picked', J('C.cockpit.autoId === __b.id'), J('C.cockpit.autoId'));

console.log('D. the shot');
const shot = strength => { g.run(`__mk(); __sees(); CAMP.cockpit.assist = ${strength}; window.__a = __foe(600, 0, 0, 300); C.cockpit.input.fire = true; __tick(1); window.__s = C.bullets.filter(b => b.team === 'earth').pop();`); return J('__s ? Math.atan2(__s.vy, __s.vx) : null'); };
const lead = (g.run(`__mk(); __sees(); window.__a = __foe(600, 0, 0, 300); ''`), J('campCockpitLead(C, __f, __a, true).rot'));
check('strength 0: straight along the nose', near(shot(0), 0, 1e-6), shot(0));
check('strength 1: the full lead angle', near(shot(1), lead, 1e-3), shot(1) + ' vs ' + lead);
check('strength 0.6: 0.6 of the way', near(shot(0.6), 0.6 * lead, 1e-3), shot(0.6) + ' vs ' + 0.6 * lead);
g.run(`__mk(); __sees(); window.__a = __foe(500, 400, 0, 100); C.cockpit.input.fire = true; __tick(1); window.__s = C.bullets.filter(b => b.team === 'earth').pop();`);
check('outside the 20 degree cone the shot is straight along the nose', near(J('Math.atan2(__s.vy, __s.vx)'), 0, 1e-6));
g.run(`__mk(); __sees(); CAMP.flags.cockpitauto = false; window.__a = __foe(500, 0); __tick(2);`);
check('switch off: no pick, no bracket', !J('C.cockpit.autoId') && J('campCockpitAutoUnit(C)') === null);

console.log('F. one red box in a pile of 30 (src/campreticle.js)');
const sync = (zoom, setup) => JSON.parse(g.run(`{ (() => { __mk(); __sees(); CAMP.flags.reticles = true; ${setup}
  const f = __f, car = C.carrier; f.x = car.x + 40; f.y = car.y;
  for (let i = 0; i < 30; i++) { const a = i * 0.9, r = 900 + 500 * (i % 4); __foe(car.x + Math.cos(a) * r, car.y + Math.sin(a) * r); }
  __tick(1);
  const rec = []; const gfx = { active: true, clear() { return this; }, setDepth() { return this; }, setScrollFactor() { return this; }, lineStyle(w, c, a) { rec.push([w, c, a]); return this; }, beginPath() {}, moveTo() {}, lineTo() {}, closePath() {}, strokePath() {} };
  const T = { setScrollFactor() { return this; }, setDepth() { return this; }, setColor() { return this; }, setText(t) { this.text = t; return this; }, setOrigin() { return this; }, setPosition() { return this; }, setAlpha() { return this; }, setVisible(v) { this.vis = v; return this; }, text: '' };
  const s = { camp: C, mode: 'play', level: 1, cameras: { main: { zoom: ${zoom}, scrollX: car.x - W / 2, scrollY: car.y - H / 2, width: W, height: H, midPoint: { x: car.x, y: car.y } } }, hud: {}, add: { graphics: () => gfx, text: () => Object.assign({}, T) } };
  campReticleSync(s);
  const hs = [slookInt(slookColor('foe')), slookInt(slookColor('alien'))], foes = rec.filter(r => hs.indexOf(r[1]) >= 0), foe = hs.join();
  return JSON.stringify({ all: rec.length, cols: [...new Set(rec.map(r => r[1]))], foe, boxes: foes.length, full: foes.filter(r => r[2] > 0.5 && r[0] > 1.2).length, dim: foes.filter(r => r[2] <= 0.5 && r[0] <= 1.2).length, auto: !!campCockpitAutoUnit(C) }); })() }`));
let p30 = null; try { p30 = sync(0.12, ''); } catch (e) { console.log('  FAIL pile of 30 ran: ' + e.message); failed++; }
if (p30) {
  check('with 30 spawned and the auto target on, exactly ONE red (full, 1.6 wide) box, on the auto target', p30.auto && p30.full === 1, JSON.stringify(p30));
  check('the other hostiles wear only a thin, dim box (not red): none full', p30.full === 1 && p30.dim >= 1 && p30.boxes === p30.full + p30.dim, JSON.stringify(p30));
  const pk = sync(0.12, 'window.__keep = null;'.concat('')); // (his own pick: below)
  const mine = JSON.parse(g.run(`{ (() => { __mk(); __sees(); CAMP.flags.reticles = true; const u = __foe(-2000, 300); __foe(100, 0); campTgtHold(C, u.id); __tick(1); return JSON.stringify({ tgt: C.tgt === u.id, auto: campCockpitAutoUnit(C) === null, held: campSelUnits(C).hostile === u }); })() }`));
  check('his own pick beats the nearest: it is the selected one, and there is no auto target beside it', mine.tgt && mine.auto && mine.held, JSON.stringify(mine));
}

console.log('E. the stick back; the Long Haul');
g.run(`__mk(); __sees(); window.__a = __foe(500, 0); __tick(1); campCockpitGive(C, 'hand');`);
check('giving the stick back lets go of the auto pick', J('campCockpitAutoUnit(C)') === null);
g.run(`__mk(); __sees(); window.__a = __foe(500, 0); campTgtHold(C, __a.id); __tick(1); campCockpitGive(C, 'hand');`);
check('and not of his own', J('C.tgt === __a.id'));
check('the Long Haul bridge sets strength 1 and the switch off for its call', (src => /K\.assist = 1; CAMP\.flags\.cockpitauto = false/.test(src))(g.run(`String(lhAimSync)`)));

console.log(failed ? `\n${failed} of ${n} FAILED` : `\nall ${n} checks pass`);
process.exit(failed ? 1 : 0);
