// smoke: winning takes the player (Troy, 21 Dec 2026): a pirate fighter takes twice the hits, and the cruiser's guns and the wing are worth a fifth on it while he is not in the fight, three quarters while he is; ?hardfight=0 is every hit exactly as it was
// The rule is src/camphardfight.js (campHardOn, campHardWith, campHardK, campHardHurt, campHardDmg), asked by src/campaign.js campHurt and campBullets; the numbers are CAMP.hardfight (kinds, hull, alone, with, withMs, dmg);
// the switch is CAMP.flags.hardfight.
// Run: node tests/hardfight.mjs   (exit code 1 on a failed check)
// The real rules on the lane's mission 1.1. Pure: no browser.
import { nodeGame } from './nodegame.mjs';

let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 700) + ')' : ''}`); } };
const near = (a, b, eps = 1e-9) => Math.abs(a - b) <= eps;
// hardfight: 'table' (the table's own: ON) or false (the harness's twin of ?hardfight=0); addr: the page's address
function mk(hardfight = 'table', addr = '?preview=1') {
  const g = nodeGame({ m1story: 'table', hardfight, store: new Map() });
  const J = e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`));
  g.run(`{ location = { search: '${addr}', pathname: '/night-all/index.html' }; CAMP.flags.m1deploy = false;
    const C = window.C = campNew(1, [], { seed: 3, mission: 0 }); campCockpitStartPilot(C); for (let i = 0; i < 360; i++) campStep(C, 1 / 60);
    const F = window.F = C.by[C.cockpit.id]; window.wing = C.ships.filter(u => u.team === 'earth' && u.kind === 'fighter' && u !== F && u.hp > 0 && !u.docked);
    const mkFoe = kind => { const u = campSpawn(C, kind, F.x + 4000, F.y + 4000); u.hp = u.maxHp = 1000; u.breakAt = 0; return u; };
    window.sk = mkFoe('skiff'); window.cu = mkFoe('cutter'); window.br = mkFoe('brute'); window.tb = mkFoe('tboat');
    /* what a hit of 10 from the ship 'by' takes off u's hull; out: he is out of the fight first (true), or as the battle stands (false) */
    window.hit = (u, by, out) => { if (out) C.hardAt = null; const h0 = u.hp; campHurt(C, u, 10, by ? by.id : undefined); const d = Math.round((h0 - u.hp) * 1e6) / 1e6; u.hp = h0; return d; }; }`);
  return { g, J, run: s => g.run(`{ ${s} }`) };
}
const on = mk('table'), off = mk(false), addr = mk('table', '?preview=1&hardfight=0');

console.log('A. the numbers and the switch');
{ const { g, J } = on, T = J('CAMP.hardfight');
  check('1 the table: the skiff, the cutter and the brute; twice the hits; the escort 0.4 of that without him, 1.5 with him; 5 s', [T.kinds.join(), T.hull, T.alone, T.with, T.withMs].join('|') === 'skiff,cutter,brute|2|0.4|1.5|5000', JSON.stringify(T));
  check('2 ON in the table (CAMP.flags.hardfight), and the rule says so', J('[CAMP.flags.hardfight, campHardOn()]').join() === 'true,true');
  check('3 the address ?hardfight=0 turns it off with the flag still on; the harness with no word of it has the flag off', addr.J('[CAMP.flags.hardfight, campHardOn()]').join() === 'true,false' && off.J('[CAMP.flags.hardfight, campHardOn()]').join() === 'false,false');
  check('4 the escort is never better on a pirate than it was, and worse without him than with him', T.with / T.hull <= 1 && T.alone < T.with && T.alone / T.hull > 0);
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}

console.log('B. on: a pirate fighter takes twice the hits, and the escort needs him');
{ const { g, J } = on;
  check('1 a hit of 10 from the fighter he flies takes 5 off a skiff, a cutter and a brute (10 with the switch off)', J('[hit(sk, F, true), hit(cu, F, true), hit(br, F, true)]').join() === '5,5,5' && off.J('[hit(sk, F, true), hit(cu, F, true), hit(br, F, true)]').join() === '10,10,10');
  check('2 he is not in the fight: the same hit from a wing pilot and from the cruiser takes 2 (a fifth)', J('[hit(sk, wing[0], true), hit(sk, C.carrier, true), campHardWith(C)]').join() === '2,2,false');
  check('3 his hit puts him in the fight: now a pilot\'s and the cruiser\'s take 7.5 (three quarters), on that pirate and on any other', J('(() => { hit(sk, F, true); return [campHardWith(C), hit(sk, wing[0]), hit(sk, C.carrier), hit(br, wing[0])]; })()').join() === 'true,7.5,7.5,7.5');
  check('4 for 5 s after his last hit, and not after', J('(() => { hit(sk, F, true); const t0 = C.t; C.t = t0 + 5000; const a = hit(sk, wing[0]); C.t = t0 + 5001; const b = hit(sk, wing[0]); C.t = t0; return [a, b]; })()').join() === '7.5,2');
  check('5 a hit of the escort\'s does not put him in the fight', J('(() => { hit(sk, wing[0], true); hit(sk, C.carrier); return [campHardWith(C), hit(sk, wing[0])]; })()').join() === 'false,2');
  check('6 a hit nobody is named for (a blast) takes 5: the hull, and no more', J('hit(sk, null, true)') === 5);
  check('7 a torpedo boat takes every hit whole, his and the escort\'s, and a hit of his on it does not put him in the fight', J('(() => { const a = hit(tb, F, true), w = campHardWith(C); return [a, hit(tb, wing[0]), hit(tb, C.carrier), w]; })()').join() === '10,10,10,false');
  check('8 what a pirate does to his side is not changed here: 10 off a pilot\'s fighter and off the fighter he flies, as with the switch off', J('[hit(wing[0], sk, true), hit(F, sk, true)]').join() === off.J('[hit(wing[0], sk, true), hit(F, sk, true)]').join());
  check('9 the hull numbers are the table\'s own (a skiff 16, a cutter 36, a brute 90): its bar is not changed, it empties more slowly', J('[CAMP.pirate.kinds.skiff.hp, CAMP.pirate.kinds.cutter.hp, CAMP.pirate.kinds.brute.hp, campSpawn(C, "skiff", F.x + 6000, F.y).maxHp]').join() === off.J('[CAMP.pirate.kinds.skiff.hp, CAMP.pirate.kinds.cutter.hp, CAMP.pirate.kinds.brute.hp, campSpawn(C, "skiff", F.x + 6000, F.y).maxHp]').join());
  check('10 the rule\'s own word: his 0.5; the escort 0.2 alone and 0.75 with him; a pirate\'s shot on anyone 1', J('(() => { C.hardAt = null; const a = [campHardK(C, sk, F.id), campHardK(C, sk, wing[0].id), campHardK(C, sk, C.carrier.id)]; C.hardAt = C.t; return a.concat([campHardK(C, sk, wing[0].id), campHardK(C, F, sk.id), campHardK(C, C.carrier, sk.id)]); })()').join() === '0.5,0.2,0.2,0.75,1,1');
  check('11 a kill is still a kill: 5 of his hits of 10 kill a skiff of this mission (24 of hull), where 3 did', J('(() => { const u = campSpawn(C, "skiff", F.x + 7000, F.y); u.breakAt = 0; let k = 0; while (u.hp > 0 && k < 20) { campHurt(C, u, 10, F.id); k++; } return k; })()') === 5 && off.J('(() => { const u = campSpawn(C, "skiff", F.x + 7000, F.y); u.breakAt = 0; let k = 0; while (u.hp > 0 && k < 20) { campHurt(C, u, 10, F.id); k++; } return k; })()') === 3);
  check('12 a pirate\'s shot on the fighter he flies is no harder than the pirates-as-equals made it (dmg 1); the number, moved to 2, doubles it on him and on nobody else, and not a torpedo boat\'s', J('(() => { const b = { fac: "pirate", from: sk.id }, a = [CAMP.hardfight.dmg, campHardDmg(C, b, F)]; CAMP.hardfight.dmg = 2; a.push(campHardDmg(C, b, F), campHardDmg(C, b, wing[0]), campHardDmg(C, b, C.carrier), campHardDmg(C, { fac: "pirate", from: tb.id }, F), campHardDmg(C, { from: sk.id }, F)); CAMP.hardfight.dmg = 1; return a; })()').join() === '1,1,2,1,1,1,1');
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}

console.log('C. off: exactly as it was');
{ check('1 with ?hardfight=0 every hit is whole: his, a pilot\'s, the cruiser\'s', addr.J('[hit(sk, F, true), hit(sk, wing[0], true), hit(sk, C.carrier), hit(br, wing[0]), campHardK(C, sk, wing[0].id), campHardWith(C), (() => { CAMP.hardfight.dmg = 2; const k = campHardDmg(C, { fac: "pirate", from: sk.id }, F); CAMP.hardfight.dmg = 1; return k; })()]').join() === '10,10,10,10,1,false,1');
  check('2 and nothing is written on the battle (no C.hardAt)', addr.J('(() => { delete C.hardAt; hit(sk, F, false); return C.hardAt === undefined; })()') === true && off.J('(() => { delete C.hardAt; hit(sk, F, false); return C.hardAt === undefined; })()') === true && on.J('(() => { delete C.hardAt; hit(sk, F, false); return C.hardAt === C.t; })()') === true);
  // a whole fight, the same seed: off by the address is the battle of the flag off, step for step; on, it is another battle
  const fight = m => { m.g.run(`{ location = { search: location.search, pathname: location.pathname }; const D = window.D = campNew(1, [], { seed: 5, mission: 0 }); campCockpitStartPilot(D); for (let i = 0; i < 60 * 150 && !D.result; i++) { const f = D.cockpit ? D.by[D.cockpit.id] : null, e = D.ships.filter(u => u.team === 'alien' && u.hp > 0)[0]; if (f && e && i > 600) { f.x = e.x + 200; f.y = e.y; } campStep(D, 1 / 60); } }`);
    return m.g.run('JSON.stringify([D.t, D.result || "", D.kills, D.ships.map(u => [u.id, Math.round(u.hp * 1000), Math.round(u.x), Math.round(u.y), u.r])])'); };
  const fo = fight(off), fa = fight(addr), fn = fight(on);
  check('3 150 s of Mission 1 with him held beside a pirate: ?hardfight=0 is the battle of the flag off, ship for ship', fa === fo, fa.slice(0, 300));
  check('4 and with the switch on it is a different battle (the pirates last longer)', fn !== fo);
  check('5 in that battle the escort killed pirates with the switch off (so the two were compared on a real fight)', JSON.parse(fo)[2] > 0, fo.slice(0, 80));
  check('nothing was thrown', on.g.errors.length + off.g.errors.length + addr.g.errors.length === 0, on.g.errors.concat(off.g.errors, addr.g.errors).join(' | '));
}

console.log(failed ? `\n${failed} of ${n} checks FAILED` : `\nall ${n} checks passed`);
process.exit(failed ? 1 : 0);
