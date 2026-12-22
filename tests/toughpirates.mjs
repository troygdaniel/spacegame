// smoke: the pirates as his equals (Troy, 21 Dec 2026): the skiff is drawn as long as the fighter he flies, and a pirate's shot takes 1.3 times as much off that fighter in 0.75 of the wait; ?toughpirates=0 is the sizes and the guns exactly as they were
// The rule is src/camptoughpirates.js (campToughOn, campToughSizeK, campToughDmg, campToughGap), asked by src/campsizes.js campSizeApply, src/campaign.js campBullets, src/camppirates.js campPirateAI and src/campduel.js;
// the numbers are CAMP.toughpirates (kinds, match, hitShare, dmg, gap); the switch is CAMP.flags.toughpirates.
// Run: node tests/toughpirates.mjs   (exit code 1 on a failed check)
// The real rules on the lane's mission 1.1. Pure: no browser.
import { nodeGame } from './nodegame.mjs';

let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 700) + ')' : ''}`); } };
const near = (a, b, eps = 1e-9) => Math.abs(a - b) <= eps;
// toughpirates: 'table' (the table's own: ON) or false (the harness's twin of ?toughpirates=0); addr: the page's address
function mk(toughpirates = 'table', addr = '?preview=1') {
  const g = nodeGame({ m1story: 'table', toughpirates, store: new Map() });
  const J = e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`));
  g.run(`{ location = { search: '${addr}', pathname: '/night-all/index.html' }; campSizeApply(); /* the page works the sizes out at its start, with its address */ CAMP.flags.m1deploy = false;
    const C = window.C = campNew(1, [], { seed: 3, mission: 0 }); campCockpitStartPilot(C); for (let i = 0; i < 360; i++) campStep(C, 1 / 60);
    const F = window.F = C.by[C.cockpit.id]; window.wing = C.ships.filter(u => u.team === 'earth' && u.kind === 'fighter' && u !== F && u.hp > 0 && !u.docked);
    const hurt0 = campHurt; window.got = []; campHurt = (C2, u, d, ...a) => { got.push([u.id, Math.round(d * 1e6) / 1e6]); return hurt0(C2, u, d, ...a); };   /* what a hit was worth, as campBullets handed it on */
    window.sk = campSpawn(C, 'skiff', F.x - 300, F.y);
    window.shoot = (tg, from, fac) => { C.bullets.length = 0; got.length = 0; campBullet(C, { x: tg.x - 40, y: tg.y, vx: 0, vy: 0, id: (from || sk).id }, 0, 600, 5, 1800, 'alien', 0, fac === null ? {} : { fac: 'pirate' }); for (let i = 0; i < 10 && !got.length; i++) campBullets(C, 1 / 60); return got.length ? got[0][1] : -1; };
    window.gapAt = tg => { sk.x = tg.x - 300; sk.y = tg.y; sk.rot = 0; sk.vx = tg.vx || 0; sk.vy = tg.vy || 0; sk.nextShot = 0; sk.goal = null; sk.prey = null; sk.hitBy = tg.id; sk.distractedUntil = C.t + 1e6; sk.hp = sk.maxHp;
      if (tg !== F) { F.x = sk.x - 5000; F.y = sk.y; } /* out of the bait's reach, so it shoots at the one that hit it */
      const r0 = C.rng; C.rng = () => 0.5; /* the same drawn number in every game: the wait is the middle of the gun's own, 750 ms */
      try { for (let i = 0; i < 600; i++) { C.bullets.length = 0; campPirateAI(C, sk, 1 / 60); if (sk.nextShot > C.t) return sk.nextShot - C.t; C.t += 1000 / 60; } return -1; } finally { C.rng = r0; } }; }`);
  return { g, J, run: s => g.run(`{ ${s} }`) };
}
const SIZES = 'JSON.stringify([CAMP.size, CAMP.pirateHit, Object.keys(SLOOK.K).map(k => [k, SLOOK.K[k].px]), Object.keys(CAMP_LOOK).map(k => [k, CAMP_LOOK[k].scale]), SLOOKDRAW.len])';

const on = mk('table'), off = mk(false), addr = mk('table', '?preview=1&toughpirates=0');

console.log('A. the numbers and the switch');
{ const { g, J } = on;
  check('1 the table: the skiff, the cutter and the brute; the skiff as long as his fighter; half the growth to the hit circle; 1.3 times the damage in 0.75 of the wait', J('[CAMP.toughpirates.kinds.join(), CAMP.toughpirates.match, CAMP.toughpirates.hitShare, CAMP.toughpirates.dmg, CAMP.toughpirates.gap]').join('|') === 'skiff,cutter,brute|1|0.5|1.3|0.75');
  check('2 ON in the table (CAMP.flags.toughpirates), and the rule says so', J('[CAMP.flags.toughpirates, campToughOn()]').join() === 'true,true');
  check('3 the address ?toughpirates=0 turns it off with the flag still on; the harness with no word of it has the flag off', addr.J('[CAMP.flags.toughpirates, campToughOn()]').join() === 'true,false' && off.J('[CAMP.flags.toughpirates, campToughOn()]').join() === 'false,false');
  check('4 together they are between 1.6 and 2 times the damage a second (1.73)', (() => { const k = J('CAMP.toughpirates.dmg / CAMP.toughpirates.gap'); return k >= 1.6 && k <= 2 && near(k, 1.3 / 0.75); })());
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}

console.log('B. on: as big as the fighter he flies');
{ const { J } = on, s = J('[CAMP.size.fighter.len, CAMP.size.skiff.len, CAMP.size.cutter.len, CAMP.size.brute.len]'), h = J('[CAMP.size.fighter.hit, CAMP.size.skiff.hit, CAMP.size.cutter.hit, CAMP.size.brute.hit]'), o = off.J('[CAMP.size.skiff.len, CAMP.size.cutter.len, CAMP.size.brute.len, CAMP.size.skiff.hit, CAMP.size.cutter.hit, CAMP.size.brute.hit]');
  check('1 his fighter is 50 px long and the skiff is 50 (it was 17.1: a third of him); the cutter 51.75, the brute 55.26', s.join() === '50,50,51.75,55.26' && o.slice(0, 3).join() === '17.1,17.7,18.9', s.join() + ' / ' + o.join());
  check('2 the three keep their shares of one another', near(s[2] / s[1], o[1] / o[0], 0.002) && near(s[3] / s[1], o[2] / o[0], 0.002));
  check('3 the hit circles: 10.74, 12.21 and 13.68 (they were 5.48, 6.23 and 6.98); his own is 13.64', h.join() === '13.64,10.74,12.21,13.68' && o.slice(3).join() === '5.48,6.23,6.98', h.join());
  check('4 a circle grew by half of what its picture grew by, and no more', [0, 1, 2].every(i => { const lg = s[i + 1] / o[i] - 1, hg = h[i + 1] / o[i + 3] - 1; return hg <= lg * 0.5 + 0.005 && hg > lg * 0.49; }));
  check('5 the picture goes with the length: the skiff\'s picture scale is the fighter\'s share of length, and the flat look\'s play size grew by the same times', near(J('CAMP_LOOK.skiff.scale * CAMP_ART.skiff.len * CAMP_ART.skiff.k'), 50, 1e-6) && near(J('SLOOK.K.skiff.px') / off.J('SLOOK.K.skiff.px'), 50 / 17.1, 0.003));
  const rest = 'JSON.stringify([["carrier", "fighter", "pirateleader", "miner", "freighter", "patrol", "tboat", "lancer"].map(k => CAMP.size[k]), CAMP.pirateHit, ["carrier", "fighter", "pirateleader", "miner", "freighter", "patrol", "tboat", "lancer", "raider", "drone", "gunship"].map(k => SLOOK.K[k] && SLOOK.K[k].px), SLOOKDRAW.len, CAMP.carrier.mounts, CAMP.bay.mouth, CAMP.bay.dockAt])';
  check('6 nothing else moved: the cruiser, his fighters, the pirate leader, the miners, the haulers, the patrols, the torpedo boats and the aliens are the size they were', J(rest) === off.J(rest));
  check('7 a skiff made in a battle has the new circle', J('sk.r') === 10.74 && off.J('sk.r') === 5.48);
  check('8 the N panel\'s size rows still move them with him: his fighter at 40 px, the skiff is 40', J('(() => { campSizeSet("fighter", 40); const a = [CAMP.size.fighter.len, CAMP.size.skiff.len]; campSizeSet("fighter", 50); return a.concat([CAMP.size.skiff.len]); })()').join() === '40,40,50');
}

console.log('C. on: harder on the fighter he flies, and on nobody else');
{ const { g, J } = on;
  check('1 a pirate\'s shot of 5 takes 6.5 off the fighter he flies; off, 5', J('shoot(F)') === 6.5 && off.J('shoot(F)') === 5, J('shoot(F)'));
  check('2 the same shot on a wing pilot\'s fighter and on the cruiser is 5, as it was', J('[wing.length > 0 ? shoot(wing[0]) : -1, shoot(C.carrier)]').join() === '5,5' && off.J('[shoot(wing[0]), shoot(C.carrier)]').join() === '5,5');
  check('3 a shot that is not a pirate fighter\'s (no mark, or a torpedo boat\'s) takes 5 off him', J('(() => { const a = shoot(F, sk, null), tb = campSpawn(C, "tboat", F.x + 3000, F.y), b = shoot(F, tb); tb.hp = 0; C.ships = C.ships.filter(u => u !== tb); return [a, b]; })()').join() === '5,5');
  const gOn = J('gapAt(F)'), gOff = off.J('gapAt(F)');
  check('4 shooting at him a skiff waits 0.75 of what it did for its next shot (the same seeded number, times 0.75)', gOff >= 550 && gOn > 0 && near(gOn / gOff, 0.75, 1e-9), gOn + ' / ' + gOff);
  const wOn = J('gapAt(wing[0])'), wOff = off.J('gapAt(wing[0])');
  check('5 shooting at a wing pilot it waits as long as it did', wOn > 0 && near(wOn, wOff, 1e-9), wOn + ' / ' + wOff);
  check('6 the rule\'s own word: his fighter 0.75 and 1.3; a pilot\'s, the cruiser 1 and 1; a torpedo boat at him 1', J('(() => { const b = { fac: "pirate", from: sk.id }; return [campToughGap(C, sk, F), campToughDmg(C, b, F), campToughGap(C, sk, wing[0]), campToughDmg(C, b, wing[0]), campToughGap(C, sk, C.carrier), campToughDmg(C, b, C.carrier), campToughGap(C, { faction: "pirate", kind: "tboat" }, F)]; })()').join() === '0.75,1.3,1,1,1,1,1');
  check('7 a second of a skiff\'s fire on him: 1.73 times what it was (6.5 a shot every 562 ms on average, against 5 every 750)', near((6.5 / (gOn / 1000)) / (5 / (gOff / 1000)), 1.3 / 0.75, 1e-9));
  check('8 the duel\'s fighters too: a hit is 3.9 percent of his hull (3 before) and the burst\'s shots come 105 to 165 ms apart (140 to 220)', J('(() => { const u = { faction: "pirate", kind: "skiff", id: sk.id }; return [CAMP.duel.hit, CAMP.duel.shot.join(), Math.round(CAMP.duel.hit * campToughDmg(C, { fac: "pirate", from: sk.id }, F) * 1e6) / 1e6, CAMP.duel.shot.map(v => v * campToughGap(C, u, F)).join()]; })()').join('|') === '0.03|140,220|0.039|105,165');
  check('9 the table\'s own guns are untouched (the skiff 5 a shot, 550 to 950 ms; the cutter 7; the brute 9)', J('[CAMP.pirate.kinds.skiff.dmg, CAMP.pirate.kinds.cutter.dmg, CAMP.pirate.kinds.brute.dmg, PIRATES.raider.shot.join(), CAMP.alien.damageScale]').join('|') === '5|7|9|550,950|1');
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}

console.log('D. off: exactly as it was');
{ check('1 with ?toughpirates=0 every size, hit circle and picture scale is the one of the flag off', addr.g.run(SIZES) === off.g.run(SIZES) && on.g.run(SIZES) !== off.g.run(SIZES));
  check('2 the old sizes by number: skiff 17.1 and 5.48, cutter 17.7 and 6.23, brute 18.9 and 6.98', addr.J('[CAMP.size.skiff, CAMP.size.cutter, CAMP.size.brute].map(r => r.len + "/" + r.hit)').join() === '17.1/5.48,17.7/6.23,18.9/6.98');
  check('3 with ?toughpirates=0 a pirate\'s shot takes 5 off him and the skiff waits as long as it did', addr.J('shoot(F)') === 5 && near(addr.J('gapAt(F)'), off.J('gapAt(F)'), 1e-9) && addr.J('campToughGap(C, sk, F) * campToughDmg(C, { fac: "pirate", from: sk.id }, F)') === 1);
  // a whole fight, the same seed: off by the address is the battle of the flag off, step for step; on, it is another battle
  const fight = m => { m.g.run(`{ location = { search: location.search, pathname: location.pathname }; const D = window.D = campNew(1, [], { seed: 5, mission: 0 }); campCockpitStartPilot(D); for (let i = 0; i < 60 * 150 && !D.result; i++) { const f = D.cockpit ? D.by[D.cockpit.id] : null, e = D.ships.filter(u => u.team === 'alien' && u.hp > 0)[0]; if (f && e && i > 600) { f.x = e.x + 200; f.y = e.y; } campStep(D, 1 / 60); } }`);
    return m.g.run('JSON.stringify([D.t, D.result || "", D.ships.map(u => [u.id, Math.round(u.hp * 1000), Math.round(u.x), Math.round(u.y), u.r])])'); };
  const fo = fight(off), fa = fight(addr), fn = fight(on);
  check('4 150 s of Mission 1 with him held beside a pirate: ?toughpirates=0 is the battle of the flag off, ship for ship', fa === fo, fa.slice(0, 300));
  check('5 and with the switch on it is a different battle (he is hit harder)', fn !== fo);
  check('nothing was thrown', on.g.errors.length + off.g.errors.length + addr.g.errors.length === 0, on.g.errors.concat(off.g.errors, addr.g.errors).join(' | '));
}

console.log(failed ? `\n${failed} of ${n} checks FAILED` : `\nall ${n} checks passed`);
process.exit(failed ? 1 : 0);
