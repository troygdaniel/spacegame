// A bot that flies the one-fight feel test like a person, in the logic sim (plain Node, no Chrome): for setting the test's numbers (the night of 25 Dec 2026; docs/night/onefight-25dec.md).
// It reads the game and changes nothing in it. It flies with the game's own stick (C.cockpit.input: turn, thrust, fire, zv), never by writing the ship.
//   node tools/onefight-bot.mjs                         the table: careless and careful flying, bare and with the cruiser, 6 seeds of 3 minutes each
//   node tools/onefight-bot.mjs --style careless --mode bare --seeds 10 --min 3
//   node tools/onefight-bot.mjs --set hurt.hull=8 --set gun.hits=10     what if: a number of the CAMPOF table for this run only
//   node tools/onefight-bot.mjs --json
// THE PERSON: sees the fight `react` ms late (aims at where the raider WAS), has a wandering aim error of up to `wobble` rad, changes target only every `retarget` ms, turns with the game's own stick (so he turns late and overshoots),
// fires when his nose is within `cone` of the raider inside `range` px. CARELESS: flies straight at the nearest raider and never breaks off. CAREFUL: with his shield gone he breaks across the raider's line for a moment, and under
// `home` of his hull he flies to the cruiser (when she is in the fight) and stays until whole.
import { nodeGame, NODEGAME_PAGE } from '../tests/nodegame.mjs';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]; };
const sets = process.argv.map((a, i) => (a === '--set' ? process.argv[i + 1] : null)).filter(Boolean);
const STYLES = arg('style', 'careless,careful').split(','), MODES = arg('mode', 'bare,cruiser').split(','), SEEDS = +arg('seeds', 6), MIN = +arg('min', 3), JSON_OUT = process.argv.includes('--json'), VOLLEY = arg('volley', 'some');
const P = { react: 260, wobble: 0.09, retarget: 900, cone: 0.13, range: 620, home: 0.45, dodgeMs: 700 };
function run(style, mode, seed) {
  const g = nodeGame(Object.assign({ store: new Map() }, NODEGAME_PAGE));
  const out = g.run(`(() => { try {
    campLabEnsure(); Object.assign(CAMP.flags, { ofcruiser: ${mode === 'cruiser' || mode === 'both'}, ofwing: ${mode === 'wing' || mode === 'both'} });
    ${sets.map(s => { const [k, v] = s.split('='); return 'CAMPOF.' + k + ' = ' + v + ';'; }).join(' ')}
    CAMPOF.force = true; const C = campNew('lab', [], { seed: ${seed}, pace: CAMP.pace.start }); CAMPOF.force = null;
    const P = ${JSON.stringify(P)}, careful = ${style === 'careful'}, volley = '${VOLLEY}';
    let s = ${seed} * 7919 + 13; const rnd = () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; };
    const hist = [], R = { ttk: [], first: {}, downs: 0, downAt: [], kills: 0, gunKills: 0, pulsesUsed: 0, dry: 0, waves: 0, hitsTaken: 0, mendTrips: 0, zvKills: 0, ch: [] };
    let tgt = null, tgtAt = -1e9, err = 0, errTo = 0, dodgeUntil = 0, dodgeSide = 1, homing = false, lastCh = null;
    const N = Math.round(${MIN} * 60 * 30);
    for (let i = 0; i < N; i++) {
      const me = campCockpitFlown(C), inp = C.cockpit && C.cockpit.input;
      if (me && inp) {
        const foes = campAliens(C).filter(u => u.hp > 0 && u.ofDieAt == null);
        hist.push({ t: C.t, pos: Object.fromEntries(foes.map(u => [u.id, [u.x, u.y]])) }); while (hist.length > 30) hist.shift();
        const old = hist.find(h => C.t - h.t <= P.react) || hist[0];
        if (!tgt || !(tgt.hp > 0) || !C.by[tgt.id] || C.t - tgtAt > P.retarget) { const n = campNearest(foes, me); if (n !== tgt) { tgt = n; } tgtAt = C.t; }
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
          else { thrust = d > 240 ? 1 : 0; fire = d < P.range && Math.abs(campWrap(aim - me.rot)) < P.cone; }
        }
        const off = aim == null ? 0 : campWrap(aim - me.rot);
        inp.turn = aim == null ? 0 : Math.max(-1, Math.min(1, off * 4)); inp.thrust = thrust; inp.boost = boost; inp.fire = fire;
        const L = C.cockpit.lock; inp.zv = !!(volley !== 'none' && fire && L && (volley === 'spam' ? L.ch >= 1 : volley === 'all' ? L.ch >= 1 && (i % 45) < 12 : L.ch >= 4 && (i % 45) < 12)); // some: a volley when 4 or more are in; all: whenever one is in; spam: Z held down the whole fight
        if (L) { if (lastCh != null && L.ch < lastCh) R.pulsesUsed += lastCh - L.ch; lastCh = L.ch; if (i % 300 === 0) R.ch.push(Math.round(L.ch)); }
      }
      const d0 = C.onefight.downs, hp0 = me ? me.hp + (me.fsh || 0) : 0;
      C.events.length = 0; campStep(C, 1 / 30);
      if (me && me.hp + (me.fsh || 0) < hp0 - 0.01) R.hitsTaken++;
      if (C.onefight.downs > d0) { R.downs++; R.downAt.push(Math.round(C.t / 1000)); homing = false; }
      C.events.forEach(e => {
        if (e.type === 'hit' && C.cockpit && e.by === C.cockpit.id && R.first[e.id] == null) R.first[e.id] = C.t;
        if (e.type === 'boom' && e.team === 'alien') { if (C.cockpit && e.by === C.cockpit.id) { R.kills++; if (R.first[e.id] != null) R.ttk.push((C.t - R.first[e.id]) / 1000); } }
        if (e.type === 'ofpulses') R.gunKills++;
        if (e.type === 'zvdry') R.dry++;
      });
      R.waves = Math.max(R.waves, C.onefight.wave);
    }
    delete R.first; R.best = C.onefight.best; R.score = Math.max(C.onefight.lastRun, C.onefight.run.score);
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
  rows.push({ style, mode, minutes: mins, ttkMedian: r1(med(ttk)), ttkP25: r1(ttk.slice().sort((a, b) => a - b)[Math.floor(ttk.length / 4)] || 0), ttkP75: r1(ttk.slice().sort((a, b) => a - b)[Math.floor(ttk.length * 3 / 4)] || 0), killsPerMin: r1(kills / mins), downs, minPerDown: downs ? r1(mins / downs) : 'never', hitsTakenPerMin: r1(all.reduce((n, a) => n + a.hitsTaken, 0) / mins), waves: r1(all.reduce((n, a) => n + a.waves, 0) / SEEDS), pulsesUsedPerMin: r1(all.reduce((n, a) => n + a.pulsesUsed, 0) / mins), dryPerMin: r1(all.reduce((n, a) => n + a.dry, 0) / mins), rackSeen: med(all.flatMap(a => a.ch)), mendTrips: all.reduce((n, a) => n + a.mendTrips, 0) });
}
if (JSON_OUT) console.log(JSON.stringify(rows)); else rows.forEach(r => console.log(JSON.stringify(r)));
