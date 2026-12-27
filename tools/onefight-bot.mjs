// A bot that flies the one-fight feel test like a person, in the logic sim (plain Node, no Chrome): for setting the test's numbers (the night of 25 Dec 2026; docs/night/onefight-25dec.md).
// It reads the game and changes nothing in it. It flies with the game's own stick (C.cockpit.input: turn, thrust, fire, zv), never by writing the ship.
//   node tools/onefight-bot.mjs                         the table: careless and careful flying, bare and with the cruiser, 6 seeds of 3 minutes each
//   node tools/onefight-bot.mjs --style careless --mode bare --seeds 10 --min 3
//   node tools/onefight-bot.mjs --set hurt.hull=8 --set gun.hits=10     what if: a number of the CAMPOF table for this run only (a name that starts with a table's own, CAMPSP.arc.gap=400, is that table's)
//   node tools/onefight-bot.mjs --tail seek            he goes for tails (ON HIS TAIL, src/camponefight.js): he steers for a spot behind the raider he is on, and shoots when his nose is on it from wherever he is; the row then also says how long he sits on a tail
//   node tools/onefight-bot.mjs --off oftail              a switch of the test off for this run (the fight before ON HIS TAIL)
//   node tools/onefight-bot.mjs --json
//   node tools/onefight-bot.mjs --sparks off            SPARKS (src/campsparks.js) off: the test page of before. Without the word the table's switches (on)
//   node tools/onefight-bot.mjs --play never|collect    never: the trigger is never let go (no spark is ever taken); collect: with a spark within 600 px he lets go and flies to it. Without the word he fires only with his nose on a raider
//                                                       each row then has a `sparks` block: taken of dropped, hull mended from sparks (in whole hulls), and with the seven waves on the runs (won, the wave reached, seconds)
// THE PERSON: sees the fight `react` ms late (aims at where the raider WAS), has a wandering aim error of up to `wobble` rad, changes target only every `retarget` ms, turns with the game's own stick (so he turns late and overshoots),
// fires when his nose is within `cone` of the raider inside `range` px. CARELESS: flies straight at the nearest raider and never breaks off. CAREFUL: with his shield gone he breaks across the raider's line for a moment, and under
// `home` of his hull he flies to the cruiser (when she is in the fight) and stays until whole.
import { nodeGame, NODEGAME_PAGE } from '../tests/nodegame.mjs';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]; };
const sets = process.argv.map((a, i) => (a === '--set' ? process.argv[i + 1] : null)).filter(Boolean);
const STYLES = arg('style', 'careless,careful').split(','), MODES = arg('mode', 'bare,cruiser').split(','), SEEDS = +arg('seeds', 6), MIN = +arg('min', 3), JSON_OUT = process.argv.includes('--json'), VOLLEY = arg('volley', 'some'), TAIL = arg('tail', 'none'), SPARKS = arg('sparks', 'on'), PLAY = arg('play', 'natural'), OFF = process.argv.map((a, i) => (a === '--off' ? process.argv[i + 1] : null)).filter(Boolean);
const P = { react: 260, wobble: 0.09, retarget: 900, cone: 0.13, range: 620, home: 0.45, dodgeMs: 700 };
function run(style, mode, seed) {
  const g = nodeGame(Object.assign({ store: new Map() }, NODEGAME_PAGE, SPARKS === 'off' ? {} : { sparks: 'table' }));
  const out = g.run(`(() => { try {
    campLabEnsure(); Object.assign(CAMP.flags, { ofcruiser: ${mode === 'cruiser' || mode === 'both'}, ofwing: ${mode === 'wing' || mode === 'both'} });
    ${OFF.map(k => 'CAMP.flags.' + k.replace(/[^a-z0-9]/gi, '') + ' = false;').join(' ')}
    ${sets.map(s => { const i = s.indexOf('='), k = s.slice(0, i), v = s.slice(i + 1); return (/^CAMP[A-Z]*\./.test(k) ? k : 'CAMPOF.' + k) + ' = ' + v + ';'; }).join(' ')}
    CAMPOF.force = true; const C = campNew('lab', [], { seed: ${seed}, pace: CAMP.pace.start }); CAMPOF.force = null;
    const P = ${JSON.stringify(P)}, careful = ${style === 'careful' || style === 'guard'}, guard = ${style === 'guard'}, volley = '${VOLLEY}', seek = ${TAIL === 'seek'}, play = '${PLAY}'; const runs = [];
    let s = ${seed} * 7919 + 13; const rnd = () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; };
    const hist = [], R = { ttk: [], first: {}, downs: 0, downAt: [], kills: 0, gunKills: 0, pulsesUsed: 0, dry: 0, waves: 0, hitsTaken: 0, mendTrips: 0, zvKills: 0, ch: [], onTail: 0, flown: 0, holds: [], arcs: { rear: 0, side: 0, nose: 0 }, tailKills: 0, warnS: 0, him: { rear: 0, side: 0, nose: 0 }, brakes: 0, passes: 0, car: { awayF: 0, pulls: 0, downsHere: 0, downsAway: 0, kills: 0, lowHull: 1, lowShield: 1 } }; let hold = 0;
    let tgt = null, tgtAt = -1e9, err = 0, errTo = 0, dodgeUntil = 0, dodgeSide = 1, homing = false, lastCh = null;
    const N = Math.round(${MIN} * 60 * 30);
    for (let i = 0; i < N; i++) {
      const me = campCockpitFlown(C), inp = C.cockpit && C.cockpit.input;
      if (me && inp) {
        const foes = campAliens(C).filter(u => u.hp > 0 && u.ofDieAt == null);
        hist.push({ t: C.t, pos: Object.fromEntries(foes.map(u => [u.id, [u.x, u.y]])) }); while (hist.length > 30) hist.shift();
        const old = hist.find(h => C.t - h.t <= P.react) || hist[0];
        if (!tgt || !(tgt.hp > 0) || !C.by[tgt.id] || C.t - tgtAt > P.retarget) { const hers = guard && C.carrier ? foes.filter(u => u.hitBy === C.carrier.id || (u.ofCarAt != null && C.t - u.ofCarAt < 4000)) : [], n = campNearest(hers.length ? hers : foes, me); if (n !== tgt) { tgt = n; } tgtAt = C.t; } // (guard: he protects the cruiser: the raiders on her first)
        if (i % 12 === 0) errTo = (rnd() * 2 - 1) * P.wobble; err += (errTo - err) * 0.15;
        const O = C.onefight, car = C.carrier, cruiser = O.cruiser && car && car.hp > 0;
        const shieldGone = me.fsh !== undefined && me.fsh < 1, low = me.hp < me.maxHp * P.home;
        if (careful && cruiser && low && !homing) { homing = true; R.mendTrips++; }
        if (homing && (me.hp >= me.maxHp * 0.98 || !cruiser)) homing = false;
        let aim = null, thrust = 0, fire = false, boost = false;
        if (homing) { aim = Math.atan2(car.y - me.y, car.x - me.x); const d = campDist(car, me); thrust = d > 180 ? 1 : 0; boost = d > 500; }
        else if (tgt) {
          const p = (old.pos[tgt.id]) || [tgt.x, tgt.y], d = campDist(tgt, me); aim = Math.atan2(p[1] - me.y, p[0] - me.x) + err;
          if (careful && shieldGone && C.t > dodgeUntil + 900 && d < 500) { dodgeUntil = C.t + P.dodgeMs; dodgeSide = -dodgeSide; }
          if (careful && C.t < dodgeUntil) { aim += dodgeSide * 1.3; thrust = 1; boost = true; }
          else { thrust = d > 240 ? 1 : 0; fire = d < P.range && Math.abs(campWrap(aim - me.rot)) < P.cone;
            if (seek && campOneFightArc(tgt, me, CAMPOF.tail.arc, CAMPOF.tail.nose) !== 'rear' && d > 150 && !fire) { // GOING FOR ITS TAIL: not behind it yet, and no shot on: he steers for a spot behind where he saw it (its heading read from how it moved, late like the rest)
              const vx = tgt.x - p[0], vy = tgt.y - p[1], vl = Math.hypot(vx, vy), hx = vl > 1 ? vx / vl : Math.cos(tgt.rot), hy = vl > 1 ? vy / vl : Math.sin(tgt.rot), back = Math.min(260, d * 0.7);
              aim = Math.atan2(p[1] - hy * back - me.y, p[0] - hx * back - me.x) + err; thrust = 1; }
          }
        }
        const SL = C.onefight.sp ? C.onefight.sp.list : [];
        if (play === 'never') fire = true; // the trigger is never let go
        if (play === 'collect' && SL.length && !homing && !(careful && C.t < dodgeUntil)) { const n = campNearest(SL, me), d = campDist(n, me); if (d < 600) { fire = false; boost = false; aim = Math.atan2(n.y - me.y, n.x - me.x); thrust = d > 150 ? 1 : 0; } } // a spark near: he lets go and flies to it
        const off = aim == null ? 0 : campWrap(aim - me.rot);
        inp.turn = aim == null ? 0 : Math.max(-1, Math.min(1, off * 4)); inp.thrust = thrust; inp.boost = boost; inp.fire = fire;
        const L = C.cockpit.lock; inp.zv = !!(volley !== 'none' && fire && L && (volley === 'spam' ? L.ch >= 1 : volley === 'all' ? L.ch >= 1 && (i % 45) < 12 : L.ch >= 4 && (i % 45) < 12)); // some: a volley when 4 or more are in; all: whenever one is in; spam: Z held down the whole fight
        if (L) { if (lastCh != null && L.ch < lastCh) R.pulsesUsed += lastCh - L.ch; lastCh = L.ch; if (i % 300 === 0) R.ch.push(Math.round(L.ch)); }
      }
      if (me) { R.flown++; const on = tgt && campOneFightOnTails(C, me).indexOf(tgt) >= 0; if (on) { R.onTail++; hold++; } else if (hold) { R.holds.push(hold / 30); hold = 0; } if (C.onefight.onTail) R.warnS++; }
      const d0 = C.onefight.downs, tk0 = C.onefight.run.tails | 0, hp0 = me ? me.hp + (me.fsh || 0) : 0;
      C.events.length = 0; campStep(C, 1 / 30);
      if (C.onefight.sp && C.onefight.sp.end) { const E = C.onefight.sp.end; runs.push({ won: E.won, wave: E.wave, s: E.s, score: E.score }); campSparksAgain(C); } // the seven waves' end screen: noted, and Enter
      if (me && me.hp + (me.fsh || 0) < hp0 - 0.01) { R.hitsTaken++; if (C.onefight.hitArc) R.him[C.onefight.hitArc]++; }
      if (C.onefight.downs > d0) { R.downs++; R.downAt.push(Math.round(C.t / 1000)); homing = false; if (typeof campOneFightAway === 'function' && campOneFightAway(C)) R.car.downsAway++; else R.car.downsHere++; }
      if (typeof campOneFightAway === 'function') { if (campOneFightAway(C)) R.car.awayF++; R.car.pulls = C.onefight.pull ? C.onefight.pull.n : 0; R.car.hits = C.onefight.carHits | 0; if (C.onefight.cruiser && C.carrier) { R.car.lowHull = Math.min(R.car.lowHull, C.carrier.hp / C.carrier.maxHp); R.car.lowShield = Math.min(R.car.lowShield, C.shield / campShieldMax(C)); } }
      C.events.forEach(e => {
        if (e.type === 'hit' && C.cockpit && e.by === C.cockpit.id && R.first[e.id] == null) R.first[e.id] = C.t;
        if (e.type === 'boom' && e.team === 'alien') { if (C.carrier && e.by === C.carrier.id) R.car.kills++; if (C.cockpit && e.by === C.cockpit.id) { R.kills++; if (R.first[e.id] != null) R.ttk.push((C.t - R.first[e.id]) / 1000); } }
        if (e.type === 'ofpulses') R.gunKills++;
        if (e.type === 'zvdry') R.dry++;
        if (e.type === 'oftail') R.arcs[e.arc]++;
        if (e.type === 'hit' && C.cockpit && e.by === C.cockpit.id && e.side === 'own') R.arcs.side++; // (every hit of his; the tail and nose ones are taken off below)
      });
      if ((C.onefight.run.tails | 0) > tk0) R.tailKills += (C.onefight.run.tails | 0) - tk0;
      R.waves = Math.max(R.waves, C.onefight.wave);
    }
    const SP = C.onefight.sp; R.sp = SP ? { got: SP.got, dropped: SP.dropped, hull: SP.hull, shield: SP.shield, runs } : null; const SX = C.onefight.sx; R.sx = SX ? { grazes: SX.grazes, banked: SX.banked, leads: SX.leads, bombs: SX.bombs, scat: SX.scat, wing: SX.wing } : null; // THE SIX (src/campsix.js): near misses, pulses charged by sparks, leaders and bombers met, wings scattered, sparks given to a wingman
    R.arcs.side = Math.max(0, R.arcs.side - R.arcs.rear - R.arcs.nose); delete R.first; R.best = C.onefight.best; R.score = Math.max(C.onefight.lastRun, C.onefight.run.score);
    return JSON.stringify(R);
  } catch (e) { return JSON.stringify({ err: String(e.stack).slice(0, 400) }); } })()`);
  return JSON.parse(out);
}
const med = a => { if (!a.length) return 0; const b = a.slice().sort((x, y) => x - y); return b[Math.floor(b.length / 2)]; }, r1 = x => Math.round(x * 10) / 10;
const rows = [];
for (const style of STYLES) for (const mode of MODES) {
  const all = []; for (let sd = 1; sd <= SEEDS; sd++) all.push(run(style, mode, sd));
  const bad = all.find(a => a.err); if (bad) { console.log('ERROR ' + bad.err); process.exit(1); }
  const ttk = all.flatMap(a => a.ttk), mins = SEEDS * MIN, downs = all.reduce((n, a) => n + a.downs, 0), kills = all.reduce((n, a) => n + a.kills, 0);
  rows.push({ style, mode, minutes: mins, ttkMedian: r1(med(ttk)), ttkP25: r1(ttk.slice().sort((a, b) => a - b)[Math.floor(ttk.length / 4)] || 0), ttkP75: r1(ttk.slice().sort((a, b) => a - b)[Math.floor(ttk.length * 3 / 4)] || 0), killsPerMin: r1(kills / mins), downs, minPerDown: downs ? r1(mins / downs) : 'never', hitsTakenPerMin: r1(all.reduce((n, a) => n + a.hitsTaken, 0) / mins), waves: r1(all.reduce((n, a) => n + a.waves, 0) / SEEDS), pulsesUsedPerMin: r1(all.reduce((n, a) => n + a.pulsesUsed, 0) / mins), dryPerMin: r1(all.reduce((n, a) => n + a.dry, 0) / mins), rackSeen: med(all.flatMap(a => a.ch)), mendTrips: all.reduce((n, a) => n + a.mendTrips, 0),
    cruiser: (() => { const S = k => all.reduce((n, a) => n + k(a), 0), fl = S(a => a.flown) || 1, aw = S(a => a.car.awayF), hereMin = (fl - aw) / 1800, awayMin = aw / 1800; return { presentShare: r1(100 * (fl - aw) / fl) + '%', pullsPer10Min: r1(S(a => a.car.pulls) / mins * 10), downsPerMinHere: hereMin ? r1(S(a => a.car.downsHere) / hereMin * 10) / 10 : 0, downsPerMinAway: awayMin ? r1(S(a => a.car.downsAway) / awayMin * 10) / 10 : 'never away', herKills: S(a => a.car.kills), hitsOnHerPerMin: r1(S(a => a.car.hits || 0) / mins), hisKills: kills, lowestHull: r1(100 * Math.min(...all.map(a => a.car.lowHull))) + '%', lowestShield: r1(100 * Math.min(...all.map(a => a.car.lowShield))) + '%' }; })(),
    six: (() => { const A = all.filter(a => a.sx); if (!A.length) return 'off'; const T = k => r1(A.reduce((n, a) => n + a.sx[k], 0)); return { grazesPerMin: r1(A.reduce((n, a) => n + a.sx.grazes, 0) / mins), pulsesFromSparks: T('banked'), leaders: T('leads'), bombers: T('bombs'), scatters: T('scat'), wingSparks: T('wing') }; })(),
    sparks: (() => { const A = all.filter(a => a.sp); if (!A.length) return 'off'; const S = k => A.reduce((n, a) => n + k(a), 0), rn = A.flatMap(a => a.sp.runs), won = rn.filter(x => x.won); return { play: PLAY, taken: S(a => a.sp.got), dropped: S(a => a.sp.dropped), share: Math.round(100 * S(a => a.sp.got) / (S(a => a.sp.dropped) || 1)) + '%', hullsMended: r1(S(a => a.sp.hull)), hullsMendedPer10Min: r1(S(a => a.sp.hull) / mins * 10), runs: rn.length, won: won.length, wonMedianS: med(won.map(x => x.s)), lostWaveMedian: med(rn.filter(x => !x.won).map(x => x.wave)), bestScore: Math.max(0, ...rn.map(x => x.score)) }; })(),
    tail: (() => { const S = k => all.reduce((n, a) => n + k(a), 0), holds = all.flatMap(a => a.holds), hits = S(a => a.arcs.rear + a.arcs.side + a.arcs.nose) || 1; return { seek: TAIL, onTailShare: r1(100 * S(a => a.onTail) / (S(a => a.flown) || 1)) + '%', holdsPerMin: r1(holds.length / mins), holdMedianS: r1(med(holds)), holdsOver1s: holds.filter(h => h >= 1).length, holdLongestS: r1(Math.max(0, ...holds)), hitsRear: Math.round(100 * S(a => a.arcs.rear) / hits) + '%', hitsNose: Math.round(100 * S(a => a.arcs.nose) / hits) + '%', himRear: S(a => a.him.rear), himSide: S(a => a.him.side), himNose: S(a => a.him.nose), tailKills: S(a => a.tailKills), kills, warnedShare: r1(100 * S(a => a.warnS) / (S(a => a.flown) || 1)) + '%' }; })() });
}
if (JSON_OUT) console.log(JSON.stringify(rows)); else rows.forEach(r => console.log(JSON.stringify(r)));
