// smoke: what flying missions 1.2 and 1.3 by hand found (card space-game-hunt-l1-pacing): a torpedo boat leaves your mining fighters alone, and the last raid of 1.2 is not called the third (plain Node, no Chrome)
// Missions 1.2 and 1.3 were rebuilt as beats (card l1-pacing) and then flown by hand in the real game (tests/huntl1pacing-boot.mjs; what was seen: docs/night/hunt-l1-pacing.md). Each bug found there is pinned here.
//   A. the torpedo boats of 1.2 and the wing on a Mine order: a boat's prey is the miners, the haulers and the cruiser, never a fighter, whatever the wing's order is (a skiff still hunts a mining fighter)
//   C. a beat's hint (the line with the keys) waits a few seconds after the beat's radio line: the screen has one message box, and the hint was replaced on the frame it was put up
//   E. a sale over the store: credits are kept apart from ore now (tests/campcredits.mjs), nothing is left behind, and the three warnings of it are gone
//   B. the words: the radio never names a ship by a bare kind id ("fighter"), and the heavy raid of 1.2, the fifth wave, is not announced as "a third raid"
// Run: node tests/camphuntpacing.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
process.argv.length = 2; // the bot tool reads its options from the command line: none
const bot = await import('../tools/campaign-bot.mjs');
const g = typeof bot.botGame === 'function' ? bot.botGame() : bot.botGame;
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 500) + ')' : ''}`); } };

console.log('A. torpedo boats and the wing that mines');
{
  // A wing ship on a Mine order is "a mining ship" to a pirate skiff (campPreyKind, src/camppirates.js). A torpedo boat is not a skiff: its prey is the haulers, the miners and the cruiser, never a fighter or an escort
  // (src/camptorpedo.js says so at its top), whatever the wing's order. In 1.2 the boats come "for the miners" at 175 s, when the wing is mining: a boat armed on a fighter ("Torpedo boat arming on fighter."), and
  // Tuck in, what the hint says to do, cannot cover a fighter (cards space-game-hunt-l1-pacing, finding A, and space-game-l1-pacing-bugs).
  const r = J(`(() => { const out = [];
    for (const seed of [1, 2, 3]) { const C = campNew(1, [], { seed, mission: 1 }); const seen = {}, fired = {}; let mined = false, cut = false, miningThen = 0;
      for (let i = 0; i < 235 * 30 && !C.result; i++) { campStep(C, 1 / 30); const s = campMissionClock(C);
        if (i === 30) campOrder(C, 'launch');
        if (s >= 8 && !mined) { mined = campWingOrder(C, 'fighters', 'mine', '').ok; }
        if (s >= 170 && !cut) { cut = true; C.ships.forEach(u => { if (u.kind === 'miner') u.hp = 0; }); if (!C.pickups.length && !C.rocks.some(k => k.hp > 0)) C.pickups.push({ id: 'chunk-t', kind: 'chunk', x: C.carrier.x + 1500, y: C.carrier.y, ore: 20, born: C.t }); campWingOrder(C, 'fighters', 'mine', ''); /* eight fighters cut the rocks of 1.2 before 170 s now (card space-game-cut-escorts): a chunk of ore keeps the Mine order alive */ miningThen = campWing(C, 'fighter').filter(u => u.order && u.order.type === 'mine').length; } // the miners are gone before the boats come: the only "mining ships" left are your own fighters
        campTorpedoBoats(C).forEach(b => { const t = C.by[b.tgt]; if (t) seen[t.kind] = 1; });
        C.events.forEach(e => { if (e.type === 'torpedo' && e.stage === 'launch') { const t = C.by[e.target]; fired[t ? t.kind : '?'] = 1; } });
        C.events.length = 0; }
      out.push({ seed, mined, miningThen, seen: Object.keys(seen), fired: Object.keys(fired) }); }
    return out; })()`);
  check('the flights are the case: fighters were on Mine ore when the boats came, and the boats picked a target', r.every(x => x.mined && x.miningThen >= 2 && x.seen.length > 0), JSON.stringify(r));
  check('a torpedo boat never goes for a fighter, even one on a Mine order: with the miners gone it goes for the cruiser', r.every(x => x.seen.join() === 'carrier'), JSON.stringify(r.map(x => x.seen)));
  check('no torpedo is launched at a fighter', r.every(x => x.fired.indexOf('fighter') < 0 && x.fired.indexOf('escort') < 0), JSON.stringify(r.map(x => x.fired)));
  const lone = J(`(() => { const C = campNew(1, [], { seed: 1, mission: 1 }); for (let i = 0; i < 60; i++) campStep(C, 1 / 30); campOrder(C, 'launch'); for (let i = 0; i < 300; i++) campStep(C, 1 / 30); campWingOrder(C, 'fighters', 'mine', '');
    C.ships.forEach(u => { if (u.kind === 'miner') u.hp = 0; }); const f = campWing(C, 'fighter').sort((a, b) => campDist(b, C.carrier) - campDist(a, C.carrier))[0]; const t = { x: f.x + 30, y: f.y, from: '' }; const hit = campTorpedoRetarget(C, t);
    const e = campWing(C, 'fighter')[1]; e.order = { type: 'mine' }; const b = { kind: 'tboat', x: e.x + 200, y: e.y, prey: 'miners' };
    return { order: f.order && f.order.type, far: Math.round(campDist(f, C.carrier)), hit: hit ? hit.kind : null, boat: campTorpedoTarget(C, b).kind, skiff: campPreyKind(f) }; })()`);
  check('a torpedo that lost its target does not turn on a mining fighter 30 px from it', lone.order === 'mine' && lone.hit !== 'fighter', JSON.stringify(lone));
  check('a boat sent for the miners, with a second fighter on a Mine order 200 px off and no miner left, goes for the cruiser', lone.boat === 'carrier', JSON.stringify(lone));
  check('the pirates\' skiffs are unchanged: to them a fighter on a Mine order is still a mining ship', lone.skiff === 'miner', JSON.stringify(lone));
}

console.log('B. the words');
{
  const names = J(`(() => { const C = campNew(1, [], { seed: 1, mission: 1 }); for (let i = 0; i < 60; i++) campStep(C, 1 / 30); campOrder(C, 'launch'); for (let i = 0; i < 300; i++) campStep(C, 1 / 30);
    return C.ships.filter(u => u.hp > 0 && (u.team === 'earth' || u.team === 'neutral')).map(u => [u.kind, campTorpName(u)]); })()`);
  check('every ship of yours and every neutral has a name in words for the torpedo lines', names.length >= 5 && names.every(([k, nm]) => nm && nm !== k), JSON.stringify(names.filter(([k, nm]) => nm === k)));
  const mine = J(`CAMP.levels[1].missions[1].waves.map(w => uiText(w.say))`);
  check('1.2 has five waves and the heavy raid is the last', mine.length === 5, String(mine.length));
  check('the heavy raid, the fifth wave, is not announced as a third raid (it was the third of three before card l1-pacing)', !/third/i.test(mine[4]) && /heav/i.test(mine[4]), mine[4]);
  check('no line of 1.2 counts the raids wrongly: "second" is only said of the second group', mine.every((s, i) => !/\b(third|fourth|fifth)\b/i.test(s) && (i === 2 || !/second/i.test(s))), JSON.stringify(mine));
  check('the lines are curt: 12 words at most', mine.every(s => s.split(/\s+/).length <= 12), JSON.stringify(mine));
}
console.log('C. a hint is not put up in the same breath as the radio line of its beat');
{
  // The screen has ONE message box (toast, src/common.js): a new message takes the place of the one that is up. The hint of a beat ("Two groups, two sides. One squad each: E red, R green.") was due on the very step its wave
  // came, and the wave's own radio line ("A second group, north-east. Split the squads.") was put up after it on the same frame: the hint, the line with the KEYS in it, was never on the screen (seen flying 1.2: the picture at 113 s).
  g.run(`(() => { const step0 = campStep; window.__H = null; campStep = function (C, dt) { const r = step0.apply(null, arguments); if (window.__H) { const t = campNudge(C, window.__shown); if (t) window.__H.push([campMissionClock(C), t, C.waves.map(w => (w && w.started ? w.at : null))]); } return r; }; })()`);
  const hints = (mission, name) => { g.run('window.__H = []; window.__shown = {}'); bot.run(1, 1, name, 'steady', [], 420, mission); const h = J('window.__H'); g.run('window.__H = null'); return h; };
  const a = hints(1, 'guard'), b = hints(2, 'guard'), wait = J('CAMPL1HINT_WAIT');
  const gap = (h, re, wave) => { const x = h.find(x => re.test(x[1])); return x ? x[0] - x[2][wave] : null; };
  const gaps = [gap(a, /Two groups/, 2), gap(a, /Torpedo boats!/, 3), gap(b, /A torpedo boat!/, 1), gap(b, /last hauler/, 2), gap(b, /Not pirates/, 5)];
  check('the wait is a few seconds: long enough for the radio line and the sensors\' "Contact" line (2 s after a wave) to be read, short enough to be of use', wait >= 3 && wait <= 6, String(wait));
  check('each hint of a beat comes that long after its wave\'s own line, not on the same step (1.2: two groups, the boats; 1.3: the boat, the last hauler, first contact)', gaps.every(d => d != null && d >= wait && d < wait + 1.5), JSON.stringify(gaps));
}
console.log('E. a sale over the store: nothing is left behind any more, and nothing warns of it');
{
  // Flying 1.2: "Sold 464 ore for 1392.", and 1.3 began with ORE 500/500: a save held CAMP.ore.cap of the cash and the ore together. Card space-game-l1-pacing-bugs made the game SAY so in three places; then Troy chose to
  // keep credits apart from ore (card space-game-credits-apart-from-ore: the rules are tests/campcredits.mjs), so nothing is lost and the three warnings are gone.
  const r = J(`(() => { const C = campNew(1, [], { seed: 1, mission: 1 }); for (let i = 0; i < 30; i++) campStep(C, 1 / 30); C.events.length = 0; C.ore = 464; const sold = campSell(C, campOutposts(C.level).find(o => o.market));
    const P = campCarryOut(campProgressNew(), C); return { sold, says: C.events.filter(e => e.type === 'say').map(e => uiText(e.key, e.vars)), P: [P.ore, P.credits] }; })()`);
  check('with 464 ore aboard 364 sell for 1,092 credits and 100 stay for the shield (PIN MOVED 17 Dec 2026: it sold all 464 for 1,392), the radio says the one line of the sale, and all of it goes on to the save', r.sold.cash === 1092 && r.says.length === 1 && r.says[0] === 'Sold 364 ore for 1092 credits. 100 kept for the shield.' && r.P[0] === 100 && r.P[1] === 1092, JSON.stringify(r));
  const src = ['src/campoutpost.js', 'src/campdock.js', 'src/campaignscene.js', 'src/contenttables.js'].map(f => readFileSync(join(ROOT, f), 'utf8')).join('\n');
  check('the three over-the-store warnings and their words are gone (the radio at the sale, the dock room, the debrief)', !/campStoreOver|campOverLine|camp\.say\.soldover|camp\.hub\.build\.over|camp\.ui\.over\b/.test(src));
}
check('the game made no error', g.errors.length === 0, g.errors.join(' | '));
console.log(failed ? `\nHUNT L1 PACING FAIL (${failed} of ${n})` : `\nHUNT L1 PACING PASS (${n} checks)`);
process.exit(failed ? 1 : 0);
