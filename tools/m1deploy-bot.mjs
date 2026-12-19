// Mission 1's deploying (src/m1deploy.js): how hard is it? Two players fly the story's Mission 1 in node, as the lane page plays it, over a row of seeds:
//   careless   presses nothing at all (the escort flies itself: the fleet's own Fly to the goal)
//   good       deploys his four pieces by the game's own orders: sends Pim to the miner, goes for the torpedo boats in the rocks himself, puts Noor on the transport, leaves the cruiser on her job,
//              catches the runner, mends near the cruiser when he is hurt
// Run: node tools/m1deploy-bot.mjs [seeds=12] [who=both|careless|good] [-v] [chatter]     Each line: the result, the second it ended, the transport's hull, Hale's lowest hull, what became of the runner.
// tests/m1deploy-fights.mjs pins what the two do on a few seeds.
import { nodeGame } from '../tests/nodegame.mjs';
// THE CHATTER OF THE DEAD AIR (src/camplull.js) ticked beside the battle, as the flight scene ticks it: opt for m1deployPlay. The result then carries x: { log (what was said and what was cut), text (the words), bad (ticks on which a line was up though the calm was broken: must be 0) }.
// `chatter` on the command line plays every seed with it; the wins and the ends must be what they are without (it only reads the battle).
export const M1DEPLOY_CHATTER = {
  pre: `CAMP.flags.chatter = true; const LL = campLullNew(); X = { log: LL.log, text: {}, bad: 0 };`,
  each: `C.events.forEach(e => campLullHear(LL, C, e)); { const v = campLullTick(LL, C, false); if (v) { X.text[v.id.slice(5) + ':' + v.i] = v.name + ': ' + v.text; if (campLullCalm(LL, C, false)) X.bad++; } }`
};
export function m1deployPlay(seed, who, opt = {}) {
  const g = nodeGame({ m1story: 'table', store: new Map() });
  return JSON.parse(g.run(`{ (() => {
    location = { search: '?preview=1${opt.addr || ''}', pathname: '/night-all/index.html' }; CAMP.cockpit.fleetq = 1; ${opt.tune || ''}
    campFleetQInstall(false); campWeInstall(false);
    const C = campNew(1, [], { seed: ${seed} }); campCockpitStartPilot(C);
    const good = ${JSON.stringify(who)} === 'good', c = C.carrier, S = campClickOrdState(C), log = [];
    const me = () => (C.cockpit ? C.by[C.cockpit.id] : null), wing = () => C.ships.filter(u => u.team === 'earth' && u.kind === 'fighter' && u.hp > 0 && !u.docked && u !== me());
    const foes = () => C.ships.filter(u => u.team === 'alien' && u.hp > 0 && !u.farContact && !u.untargetable);
    const rc = (sel, x, y) => { if (sel === 'hale' || sel === 'cruiser') { campSelClear(C); S.sel = sel; } else { S.sel = ''; campSelHold(C, sel); } const r = campRClickClick(C, x, y, 1, 'right'); S.sel = ''; campSelClear(C); return r; };
    const near = (list, p) => list.slice().sort((a, b) => campDist(a, p) - campDist(b, p))[0] || null;
    let chased = false, keyWas = '', hailWas = '', fLast = null, minMe = 1e9, minF = 1e9, next = 0, mend = false, haleOn = '', noorOn = '', lost = 0;
    const st = { pim: '', run: '', rock: 0, torps: 0, exposed: 0 };
    let X = null; ${opt.pre || ''}
    for (let i = 0; i < 60 * 900 && !C.result; i++) {
      campStep(C, 1 / 60); ${opt.each || ''} C.events.length = 0;
      const f = C.by['freighter-t1'] || fLast; if (!f) continue; fLast = f; const h = me(), D = C.m1.dep || {}; if (h) minMe = Math.min(minMe, h.hp / (h.maxHp || h.hp)); if (f.hp > 0) minF = Math.min(minF, f.hp); if (C.m1.hail !== hailWas) { hailWas = C.m1.hail; log.push(hailWas + '@' + Math.round(C.t / 1000) + ':' + Math.round(f.hp)); }
      { const lk = (D.lurk || []).filter(id => C.by[id] && C.by[id].hp > 0).length, key = [lk, D.run ? D.run.st : '', D.rearAt != null ? 'rear' : '', D.lurkOut != null ? 'out' : ''].join('/'); if (D.raidAt != null && key !== keyWas) { keyWas = key; log.push('[' + key + '@' + Math.round(C.t / 1000) + ':' + Math.round(f.hp) + ' d' + (h && D.nest ? Math.round(Math.hypot(h.x - D.nest.x, h.y - D.nest.y)) : '') + ']'); } }
      if (good && h && D.run && D.run.st === 'run' && C.by[D.run.id] && !(C.fq && C.fq.docked)) {   // THE CHASE is flown by hand (no order can catch him): nose on a point ahead of him, the boost while he is far, the gun when he is in front
        const r = C.by[D.run.id], I = C.cockpit.input, d = campDist(h, r), lead = Math.min(1.2, d / 700), ax = r.x + (r.vx || 0) * lead, ay = r.y + (r.vy || 0) * lead, want = Math.atan2(ay - h.y, ax - h.x), da = Math.atan2(Math.sin(want - h.rot), Math.cos(want - h.rot));
        if (C.clickord && C.clickord.hale) campClickOrdEnd(C, 'hale', 'replaced'); haleOn = 'chase';
        I.turn = Math.max(-1, Math.min(1, da * 4)); I.thrust = Math.abs(da) < 1.2 ? 1 : 0.3; I.brake = false; I.boost = d > 500 && Math.abs(da) < 0.5; I.fire = d < 620 && Math.abs(da) < 0.2; chased = true; continue;
      } else if (chased) { const I = C.cockpit && C.cockpit.input; if (I) { I.turn = 0; I.thrust = 0; I.boost = false; I.fire = false; } chased = false; haleOn = ''; }
      if (!good || C.t < next || !h || (C.m1cine && C.m1cine.on) || (C.fq && C.fq.docked)) continue; next = C.t + 500;
      const w = wing(), F = foes(), R = D.run && D.run.st === 'run' ? C.by[D.run.id] : null;
      if (D.pimAsk != null && D.pimSent == null && w[1]) { const mf = m1storyMinerFoes(C)[0], mn = m1storyMinerOf(C), t = mf || mn; if (t) rc(w[1].squad, t.x, t.y); }   // send Pim (his tab, a right click on the miner's pirate)
      const hp = h.hp / (h.maxHp || h.hp); if (hp < 0.4) mend = true; else if (hp > 0.8) mend = false;
      let tgt = null;
      if (mend && !R) { if (haleOn !== 'mend') { rc('hale', c.x + 150, c.y + 150); haleOn = 'mend'; } }   // hurt: back beside the cruiser until mended
      else {
        const boats = (D.lurk || []).map(id => C.by[id]).filter(u => u && u.hp > 0);
        tgt = near(boats, h) || near(F.filter(u => campDist(u, f) < 2600), f);
        if (tgt && haleOn !== tgt.id) { const r = rc('hale', tgt.x, tgt.y); if (r && r.ok) haleOn = tgt.id; }
        else if (!tgt && haleOn !== 'home' && haleOn !== '') { rc('hale', f.x + 200, f.y - 200); haleOn = 'home'; }
      }
      const noor = w[0]; if (noor && !campWeStory(C, noor) && F.length && noorOn !== 'f' + noor.id) { const r = rc(noor.squad, f.x, f.y); if (r && r.ok) noorOn = 'f' + noor.id; }   // Noor on the transport
      if (!F.length) noorOn = '';
    }
    const f = fLast || { hp: 0 }, D = C.m1.dep || {}; st.pim = D.pimBy || ''; st.run = D.run ? D.run.st : ''; st.rock = D.rockHits | 0; st.torps = D.torps | 0; st.exposed = Math.round(D.awayT || 0);
    return JSON.stringify({ seed: ${seed}, who: ${JSON.stringify(who)}, result: C.result || 'timeout', why: C.why || C.lostWhy || '', t: Math.round(C.t / 1000), log: log.join(' '), frMin: Math.round(minF), me: Math.round(minMe * 100), wing: C.ships.filter(u => u.team === 'earth' && u.kind === 'fighter' && u.hp > 0).length + (C.bay ? C.bay.fighters | 0 : 0), st , x: X });
  })() }`));
}
if (process.argv[1] && process.argv[1].endsWith('m1deploy-bot.mjs')) {
  const n = parseInt(process.argv[2], 10) || 12, who = process.argv[3] || 'both', v = process.argv.includes('-v'), chat = process.argv.includes('chatter');
  for (const p of who === 'both' ? ['careless', 'good'] : [who]) {
    let won = 0; const rows = [];
    for (let s = 1; s <= n; s++) { const r = m1deployPlay(s, p, chat ? M1DEPLOY_CHATTER : {}); if (r.result === 'won') won++; rows.push(r); if (v) console.log(JSON.stringify(r)); }
    console.log(`${p}: won ${won} of ${n}   (ends ${rows.map(r => r.result[0] + r.t).join(' ')})`);
    if (chat) console.log(`   chatter: ${rows.map(r => r.x.log.filter(l => l.id && l.i === 0).length + '/' + r.x.log.filter(l => l.cut).length).join(' ')}   (rows said / cut, each seed)`);
  }
}
