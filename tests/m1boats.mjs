// smoke: the torpedo boats of Mission 1's nest move when he comes for them (src/m1boats.js, switch CAMP.flags.m1boats; Troy, 19 Dec 2026, night change 1): left alone a boat keeps its place out of the cruiser's reach and lobs its torpedoes; with the flown fighter close it moves away, changes side, stays inside its leash, fires nothing while it dodges and goes back when he leaves; it keeps off the cruiser; ?m1boats=0 and a battle at pace 1 leave the boats sitting still
// Run: node tests/m1boats.mjs   (exit code 1 on a failed check; about 25 s: three flights to the ambush, the fighter put beside a boat by hand)
import { nodeGame, NODEGAME_PAGE } from './nodegame.mjs';
// (land1221, 21 Dec 2026: the page's flights here are flown with CAMP.flags.foedog OFF. The hostile dogfight went ON in the table on 20 Dec, night change 27, and moved these flights; this suite pins the old wave of Mission 1 (the page's own ambush is the duel now, which NODEGAME_PAGE leaves out), so it flies the old ring steer its numbers were measured with, as tests/nodegame.mjs does for every suite that does not ask (night change 37). The wave WITH the dogfight on, the address ?duel=0, is not measured by this suite.)
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(detail).slice(0, 900) + ')' : ''}`); } };
// fly to the ambush; watch one boat for 12 s left alone, then hold the flown fighter 260 px from it for 14 s (put back there every tick, wherever the boat goes: a chaser that keeps up), then take him away for 10 s
const fly = (page, addr = '', pre = '') => { const g = nodeGame(page ? Object.assign({}, NODEGAME_PAGE, { foedog: false, store: new Map() }) : { m1story: 'table', store: new Map() }); return JSON.parse(g.run(`{ (() => {
  location = { search: '?${page ? 'lab=1&' : ''}preview=1${addr}', pathname: '${page ? '/play/index.html' : '/night-all/index.html'}' }; CAMP.cockpit.fleetq = 1; ${pre}
  campFleetQInstall(false); campWeInstall(false);
  const C = campNew(1, [], ${page ? '{ seed: 2, found: [], rank: 0, power: campPowerLoad(), pace: CAMP.pace.start, credits: 0 }' : '{ seed: 2 }'}); campCockpitStartPilot(C);
  const out = { on: typeof m1boatsOn === 'function' && m1boatsOn(C), reach: CAMP.carrier.pdRange, K: M1BOATS };
  let i = 0; for (; i < 60 * 200 && !(C.m1.dep && C.m1.dep.raidAt != null); i++) { campStep(C, 1 / 60); C.events.length = 0; }
  const D = C.m1.dep, b = C.by[D.lurk[0]], home = { x: b.m1hold.x, y: b.m1hold.y }, me = C.by[C.cockpit.id], c = C.carrier, wing = C.ships.filter(u => u.team === 'earth' && u.kind === 'fighter' && u !== me);
  const park = () => { wing.forEach((u, k) => { u.x = c.x - 3000 - k * 50; u.y = c.y; u.vx = u.vy = 0; }); };   // (the two pilots that fly themselves are kept out of it: this is about the boat and him)
  const run = (secs, each) => { const r = { moved: 0, far: 0, torps: 0, minC: 1e9, sides: 0, maxV: 0, dodge: 0, x0: b.x, y0: b.y }; let sg = 0;
    for (let k = 0; k < 60 * secs && b.hp > 0; k++) { park(); if (each) each(); const px = b.x, py = b.y, ta = b.tubeAt; campStep(C, 1 / 60); if (b.tubeAt !== ta) r.torps++; C.events.length = 0; b.hp = b.maxHp;
      r.moved += Math.hypot(b.x - px, b.y - py); r.far = Math.max(r.far, Math.hypot(b.x - home.x, b.y - home.y)); r.minC = Math.min(r.minC, campDist(b, c)); r.maxV = Math.max(r.maxV, Math.hypot(b.vx, b.vy)); if (b.m1dodge) r.dodge++;
      const cr = (b.vx * (b.y - me.y) - b.vy * (b.x - me.x)), s2 = Math.abs(cr) > 2000 ? Math.sign(cr) : 0; if (s2 && sg && s2 !== sg) r.sides++; if (s2) sg = s2; }
    r.end = Math.hypot(b.x - home.x, b.y - home.y); r.moved = Math.round(r.moved); r.far = Math.round(r.far); r.minC = Math.round(r.minC); r.maxV = Math.round(r.maxV); r.end = Math.round(r.end); r.endC = Math.round(campDist(b, c)); return r; };
  me.docked = false; const away = () => { me.x = home.x + 4000; me.y = home.y; me.vx = me.vy = 0; };
  away(); out.alone = run(14, away); out.homeC = Math.round(campDist(home, c)); out.v0 = Math.round(b.vmax);
  out.chased = run(14, () => { const a = Math.atan2(b.y - home.y, b.x - home.x) + Math.PI; me.x = b.x + Math.cos(a) * 260; me.y = b.y + Math.sin(a) * 260; me.vx = me.vy = 0; });
  out.after = run(18, away); out.vEnd = Math.round(b.vmax);
  // the cruiser put 300 px from the boat's place: it keeps off her
  c.x = home.x - 300; c.y = home.y; c.vx = c.vy = 0; const cx = c.x, cy = c.y; out.cruiser = run(8, () => { away(); c.x = cx; c.y = cy; c.vx = c.vy = 0; });
  return JSON.stringify(out); })() }`)); };
const on = fly(true), off = fly(true, '&m1boats=0'), p1 = fly(false);
console.log('   on:  ' + JSON.stringify({ alone: on.alone, chased: on.chased, after: on.after, cruiser: on.cruiser, homeC: on.homeC, v0: on.v0 }));
console.log('   off: ' + JSON.stringify({ chased: off.chased }));
check('the switch is on in the battle the page makes', on.on === true);
check('KEPT: left alone the boat keeps its place (within 30 px), out of the reach of the cruiser\'s turrets, and lobs its torpedoes', on.alone.far < 30 && on.alone.minC > on.reach + 60 && on.alone.torps >= 1, JSON.stringify(on.alone));
check('with the fighter 260 px from it the boat moves: more than 600 px of flying in 14 s', on.chased.moved > 600 && on.chased.dodge > 60 * 10, JSON.stringify(on.chased));
check('it changes the side it slides to at least twice', on.chased.sides >= 2, on.chased.sides);
check('it dodges faster than it cruises, and never as fast as a fighter', on.chased.maxV > on.v0 * 1.2 && on.chased.maxV <= on.v0 * on.K.fast + 1 && on.chased.maxV < 300, on.chased.maxV + ' against ' + on.v0);
check('it stays in the rocks: never more than its leash (and 90 px of drift) from its place, with a chaser that pushes it outward the whole time', on.chased.far <= on.K.leash + 90, on.chased.far);
check('it fires nothing while it dodges', on.chased.torps === 0, on.chased.torps);
check('left alone again it goes back to its place, at its own speed, and fires again', on.after.end < 40 && on.vEnd === on.v0 && on.after.torps >= 1, JSON.stringify(on.after) + ' v ' + on.vEnd);
check('it keeps off the cruiser when she comes at the nest: past the reach of her turrets within 8 s', on.cruiser.moved > 150 && on.cruiser.endC > on.reach + 60, JSON.stringify(on.cruiser));
check('?m1boats=0: the boat sits still with the fighter beside it, as before', off.on === false && off.chased.moved < 30 && off.chased.dodge === 0, JSON.stringify(off.chased));
check('a battle at pace 1 (the bots, the suites) is as it was', p1.on === false && p1.chased.moved < 30 && p1.chased.dodge === 0, JSON.stringify(p1.chased));
console.log(failed ? `m1boats: ${failed} of ${n} FAILED` : `m1boats: all ${n} ok`);
process.exit(failed ? 1 : 0);
