// Mission 2, the Envoy (src/m2story.js), with the night's three groups and the envoy that can be lost (src/m2groups.js, src/m2lose.js): can it be won, can it be lost, how long does it last? Three players fly it in node,
// on the page's configuration (every switch as the table has it, the battle made at the player's pace, as the flight scene makes it), over a row of seeds:
//   careless   presses nothing at all (the burn still carries the cruiser and the wing to her: the story's own)
//   middling   flies and shoots by hand at whatever is nearest the President's ship (the raiders at the claim before that), and orders nobody
//   good       plays it with the night's keys: at the claim Q then 1; when the fight on her road is his, the cruiser clicked then 1 (the cruiser to the goal: her guns reach the ships on the Envoy), 0, the backslash to the Envoy, Enter (Noor guards her),
//              9, the backslash, Enter (Pim attacks the enemy held), again when his target is down; flies Hale by hand at the ships on her;
//              hurt, 7 then 2 (Hale flies home by himself to mend) until he is whole
// Run: node tools/m2bot.mjs [seeds=6] [who=all|careless|middling|good] [-v] ["tune=<js run before the battle is made>"] ["addr=&m2groups=0"] [tough] [hard] [restless] [wary]     (about 15 s a seed and player)
//   hard: WINNING TAKES THE PLAYER (CAMP.flags.hardfight, src/camphardfight.js; Troy, 21 Dec 2026), as the page has it; without the word the pirates are killed as easily as before. With `tough hard`, seeds 1 to 16 (21 Dec 2026): careless 1, middling 8, good 13 of 16 (with `tough` alone, seeds 1 to 8: 8, 6, 8 of 8).
//   wary: THE PIRATES WEIGH THE CRUISER'S GUNS (CAMP.flags.wary, src/campwary.js; Troy, 22 Dec 2026), as the page has it; without the word the pirates fly into her reach as before. Every run prints the seconds the pirate fighters spent inside her reach and how many her guns killed (tools/wary-stat.mjs).
// Each line: wins of seeds, the mission's seconds, the fight's seconds (from Hale's "Shoot the ones shooting." to the last hostile or the loss), hostiles made, the most alive at once, her lowest hull (percent), who killed what.
import { nodeGame, NODEGAME_PAGE } from '../tests/nodegame.mjs';
import { WARY_STAT, waryStatLine } from './wary-stat.mjs';
import { PRESSURE_STAT, pressureStatLine } from './pressure-stat.mjs';
export function m2botPlay(seed, who, opt = {}) {
  const g = nodeGame(Object.assign({}, NODEGAME_PAGE, { store: new Map() }, opt.tough ? { toughpirates: 'table' } : {}, opt.hard ? { hardfight: 'table' } : {}, opt.restless ? { restless: 'table' } : {}, opt.wary ? { wary: 'table' } : {}, opt.harder ? { harderhits: 'table' } : {}, opt.press ? { press: 'table' } : {}, opt.quick ? { quickroad: 'table' } : {}));   // (tough: the pirates as his equals, src/camptoughpirates.js, as the page has them since 21 Dec 2026; without the word the bot meets the pirates as they were)
  const out = JSON.parse(g.run(`{ (() => {
    location = { search: '?lab=1&preview=1${opt.addr || ''}', pathname: '/play/index.html' }; CAMP.cockpit.fleetq = 1; ${opt.tune || ''}
    campFleetQInstall(false); campWeInstall(false); campNumKeysInstall(false); campFriKeysInstall(false);
    const C = campNew(1, [], { seed: ${seed}, mission: 1, found: [], rank: 0, power: campPowerLoad(), pace: CAMP.pace.start, credits: 0 }); campCockpitStartPilot(C);
    const who = ${JSON.stringify(who)}, good = who === 'good', mid = who === 'middling', c = C.carrier;
    const me = () => (C.cockpit ? C.by[C.cockpit.id] : null), env = () => { const p = C.by['freighter-p1']; return p && p.hp > 0 ? p : null; };
    const foes = () => C.ships.filter(u => u.team === 'alien' && u.hp > 0 && !u.farContact && !u.untargetable && !u.sfQuiet && !(u.m2 && u.m2.runner));
    const near = (list, p) => list.slice().sort((a, b) => campDist(a, p) - campDist(b, p))[0] || null;
    const key = code => { const a = campNumKey(C, code, false); return a.used ? a : campFriKey(C, code, false); };
    const X = { scenes: [], seen: {}, made: 0, most: 0, envMin: 100, meMin: 100, kills: {}, groups: [], fight0: null, fight1: null, keys: [], guard: '', attacks: 0, hints: [] };
    ${WARY_STAT.pre} ${PRESSURE_STAT.pre}
    let sc = '', flying = false, mend = false, byHand = false, pimSet = false, noorAt = -1e9, hintWas = '';
    const fly = (h, r, boost) => { const I = C.cockpit.input, d = campDist(h, r), lead = Math.min(1.2, d / 700), ax = r.x + (r.vx || 0) * lead, ay = r.y + (r.vy || 0) * lead, want = Math.atan2(ay - h.y, ax - h.x), da = Math.atan2(Math.sin(want - h.rot), Math.cos(want - h.rot));
      I.turn = Math.max(-1, Math.min(1, da * 4)); I.thrust = Math.abs(da) < 1.2 && d > 260 ? 1 : 0.3; I.brake = false; I.boost = !!boost && d > 700 && Math.abs(da) < 0.5; I.fire = d < 620 && Math.abs(da) < 0.2; flying = true; };
    const rest = () => { const I = C.cockpit && C.cockpit.input; if (I && flying) { I.turn = 0; I.thrust = 0; I.boost = false; I.fire = false; } flying = false; };
    for (let i = 0; i < 60 * 900 && !C.result; i++) {
      if (i === 120 && good) campFleetQDo(C, 'go', 'key');
      campStep(C, 1 / 60);
      const P = env(), h = me(), M = C.m1;
      C.ships.forEach(u => { if (u.team === 'alien' && !X.seen[u.id]) { X.seen[u.id] = 1; X.made++; } });
      X.most = Math.max(X.most, C.ships.filter(u => u.team === 'alien' && u.hp > 0).length);
      if (P && (M.lose || (M.stood && !m2loseOn(C)))) X.envMin = Math.min(X.envMin, Math.round(100 * P.hp / P.maxHp)); if (h) X.meMin = Math.min(X.meMin, Math.round(100 * h.hp / h.maxHp));
      C.events.forEach(e => { if (e.type === 'boom' && e.team === 'alien') { const k = C.by[e.by], w = !e.by ? 'none' : !k ? 'gone' : k.kind === 'carrier' ? 'cruiser' : C.cockpit && k.id === C.cockpit.id ? 'hale' : k.kind === 'fighter' ? 'wing' : k.kind; X.kills[w] = (X.kills[w] | 0) + 1; }
        if (e.type === 'm1group') X.groups.push(e.n + '@' + Math.round(C.t / 1000) + (e.left ? '' : '!')); });
      ${WARY_STAT.each} ${PRESSURE_STAT.each}
      { const H = typeof m1deployHint === 'function' ? m1deployHint(C) : null, id = H ? H.id : ''; if (id !== hintWas) { hintWas = id; if (id) X.hints.push(id + '@' + Math.round(C.t / 1000)); } }
      C.events.length = 0;
      const id = C.m1scene && !C.m1scene.done ? C.m1scene.id : ''; if (id && id !== sc) { sc = id; X.scenes.push(id + '@' + Math.round(C.t / 1000)); }
      if (M.stood && X.fight0 == null) X.fight0 = C.t / 1000;
      if (X.fight0 != null && X.fight1 == null && !C.ships.some(u => u.team === 'alien' && u.hp > 0 && !u.farContact && !(u.m2 && u.m2.runner))) X.fight1 = C.t / 1000;
      const busy = !h || (C.m1cine && C.m1cine.on) || (M.act && M.act !== 'done') || (C.fq && C.fq.docked);
      if (who === 'careless' || busy) { if (busy) rest(); continue; }
      const F = foes(), raid = C.ships.filter(u => u.team === 'alien' && u.hp > 0 && u.m2 && u.m2.raider), hp = h.hp / (h.maxHp || h.hp);
      if (mid) { const t = P && F.length ? near(F, P) : near(raid, h); if (t) fly(h, t, false); else rest(); continue; }
      // the good player
      if (hp < 0.4) mend = true; else if (hp > 0.8) mend = false;
      if (mend && M.stood) { if (byHand) fly(h, { x: c.x + 150, y: c.y + 150, vx: c.vx || 0, vy: c.vy || 0 }, true); else if (!(C.clickord && C.clickord.hale)) { rest(); key('Digit8'); const r = key('Digit2'); X.keys.push('8,2@' + Math.round(C.t / 1000) + (r.ok ? '' : '?')); key('Digit8'); if (!r.ok) byHand = true; } continue; }   // (8 then 2, Hale's key since 22 Dec 2026, is refused since 20 Dec 2026, CAMPNUMKEYS.haleAuto false: the bot pressed it for ever and sat still, hurt. Refused once, he flies home by hand)
      if (M.stood && P && i % 30 === 0) {
        if (!pimSet) { pimSet = true; const sec = '@' + Math.round(C.t / 1000);
          campNumPick(C, 'cruiser'); const r0 = key('Digit1'); X.keys.push('click,1' + sec + (r0.ok ? '' : '?')); campNumPick(C, 'cruiser'); // (the cruiser has no key since 22 Dec 2026: a click picks her, which is this pick)
          key('Digit0'); let e = null; for (let k = 0; k < 8 && !(e && e.unit === P); k++) { key('Backslash'); e = campFriKeysAt(C); } const r = e && e.unit === P ? key('Enter') : { ok: false }; X.guard = r.ok ? r.say : 'no'; X.keys.push('0,backslash,Enter' + sec + (r.ok ? '' : '?')); key('Digit0'); C.frikeys.id = ''; C.fsel = ''; }
        const pim = C.ships.find(u => u.team === 'earth' && u.kind === 'fighter' && u.squad === CAMPNUMKEYS.squads.pim && u.hp > 0 && !u.docked);
        if (pim && F.length && !(pim.order && pim.order.type === 'attack' && C.by[pim.order.target] && C.by[pim.order.target].hp > 0) && C.t - noorAt > 3000) { noorAt = C.t; key('Digit9'); C.tgt = ''; campTgtCycle(C); const r = C.tgt ? campWeOrder(C, null, 1, 'key') : { ok: false }; if (r.ok) X.attacks++; key('Digit9'); C.tgt = ''; }
      }
      const t = M.stood && P ? near(F, P) : near(raid.filter(u => !(u.m2hold && u.m2hold.st === 'run' && campDist(u, h) > 1500)), h);
      if (t) { if (C.clickord && C.clickord.hale) campClickOrdEnd(C, 'hale', 'replaced'); fly(h, t, true); } else rest();
    }
    const P = env();
    return JSON.stringify({ seed: ${seed}, who, result: C.result || 'timeout', why: C.why || '', t: Math.round(C.t / 1000), fight: X.fight0 == null ? 0 : Math.round((X.fight1 != null ? X.fight1 : C.t / 1000) - X.fight0), made: X.made, most: X.most, env: P ? X.envMin : (C.result === 'won' ? X.envMin : 0), me: X.meMin, kills: X.kills, groups: X.groups.join(' '), scenes: X.scenes.join(' '), keys: X.keys.join(' '), guard: X.guard, attacks: X.attacks, hints: X.hints.join(' '), ore: Math.round(C.ore), reach: ${WARY_STAT.out}, press: ${PRESSURE_STAT.out} });
  })() }`));
  out.errors = g.errors.slice(0, 3);
  return out;
}
if (process.argv[1] && process.argv[1].endsWith('m2bot.mjs')) {
  const n = parseInt(process.argv[2], 10) || 6, who = process.argv[3] || 'all', v = process.argv.includes('-v'), arg = k => { const a = process.argv.find(x => x.startsWith(k + '=')); return a ? a.slice(k.length + 1) : ''; };
  for (const p of who === 'all' ? ['careless', 'middling', 'good'] : who.split(',')) {
    const rows = []; for (let s = 1; s <= n; s++) { const r = m2botPlay(s, p, { tune: arg('tune'), addr: arg('addr'), tough: process.argv.includes('tough'), hard: process.argv.includes('hard'), restless: process.argv.includes('restless'), wary: process.argv.includes('wary'), harder: process.argv.includes('harder'), press: process.argv.includes('press'), quick: process.argv.includes('quick') }); rows.push(r); if (v) console.log(JSON.stringify(r)); }
    const won = rows.filter(r => r.result === 'won'), avg = (list, f) => (list.length ? Math.round(list.reduce((a, r) => a + f(r), 0) / list.length) : 0), kills = {}; rows.forEach(r => Object.keys(r.kills).forEach(k => { kills[k] = (kills[k] | 0) + r.kills[k]; }));
    console.log(`${p}: won ${won.length} of ${n}   mission ${avg(won, r => r.t)} s (wins)   fight ${avg(rows, r => r.fight)} s   hostiles ${avg(rows, r => r.made)}, most at once ${Math.max(...rows.map(r => r.most))}   her lowest hull ${Math.min(...rows.map(r => r.env))}%   kills ${JSON.stringify(kills)}   ends ${rows.map(r => r.result[0] + r.t).join(' ')}${rows.some(r => r.errors.length) ? '   ERRORS ' + rows.find(r => r.errors.length).errors[0] : ''}`);
    console.log(waryStatLine(rows));
    console.log(pressureStatLine(rows));
  }
}
