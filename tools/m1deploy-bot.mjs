// Mission 1's deploying (src/m1deploy.js): how hard is it? Two players fly the story's Mission 1 in node, as the lane page plays it, over a row of seeds:
//   careless   presses nothing at all (the escort flies itself: the fleet's own Fly to the goal)
//   middling   flies and shoots by hand at whatever is near the transport, and orders nobody (no tab, no right click, no Q, no mending)
//   good       deploys his four pieces by the game's own orders: sends Pim to the miner, goes for the torpedo boats in the rocks himself, puts Noor on the transport, leaves the cruiser on her job,
//              catches the runner, mends near the cruiser when he is hurt
// Run: node tools/m1deploy-bot.mjs [seeds=12] [who=both|all|careless|middling|good] [-v] [chatter] [page] [duel] [tough] [hard] [restless] [wary] ["tune=<js run before the battle is made>"] [with=<switch,switch: each at the table's own value, with page>]
//   hard (with page): WINNING TAKES THE PLAYER (CAMP.flags.hardfight, src/camphardfight.js; Troy, 21 Dec 2026). The page has it on; the bot and the suites kill the pirates as easily as before unless this word is given.
//   WITH IT (21 Dec 2026, seeds 1 to 16, `all page duel tough hard`): careless 1, middling 13, good 14 of 16 (without `hard`, seeds 1 to 8: 8, 8, 8 of 8).
//   opt.foedog === false (with page; a suite's word, not a word of the command line): the hostile dogfight OFF (CAMP.flags.foedog, on in the table since 20 Dec 2026), for a suite whose numbers were measured with the old ring steer (tests/m1deploy-teeth.mjs).
//   tough (with page): THE PIRATES AS HIS EQUALS (CAMP.flags.toughpirates, src/camptoughpirates.js; Troy, 21 Dec 2026). The page has it on; the bot and the suites meet the pirates as they were unless this word is given.
//   restless (with page): THE PIRATES NEVER LOOK PARKED (CAMP.flags.restless, src/camprestless.js; Troy, 21 Dec 2026): a waiting group flies a slow loop. The page has it on; the bot and the suites meet the waiting groups at their one point unless this word is given.
//   wary (with page): THE PIRATES WEIGH THE CRUISER'S GUNS (CAMP.flags.wary, src/campwary.js; Troy, 22 Dec 2026): they stay outside her reach, bait, and dive in together. The page has it on; the bot and the suites meet pirates that fly into her reach unless this word is given. Every run prints the seconds the pirate fighters spent inside her reach and how many her guns killed (tools/wary-stat.mjs).
//   duel (with page): THE DUEL ON (CAMP.flags.duel, src/campduel.js; Troy's test of 20 Dec 2026: the ambush is three fighters). The page has it on; the bot and the suites meet the wave unless this word is given.
//   WITH THE DUEL (20 Dec 2026, seeds 1 to 12, `all page duel`): careless 12, middling 9, good 12 of 12 (the careless player is shot down by the duel, and then the cruiser and the pilots finish the three).
//   page: THE PAGE'S CONFIGURATION (every switch as the table has it, the fighter's gun modes, and the battle made at the player's pace, as the flight scene makes it). Without it the bot flies at pace 1 with the page's
//   switches off, which is NOT what a player meets: at the player's pace the small ships close more slowly and the cruiser's guns (not paced) do more of the work.     Each line: the result, the second it ended, the transport's hull, Hale's lowest hull, what became of the runner.
// tests/m1deploy-fights.mjs pins what the two do on a few seeds (pace 1); tests/m1deploy-teeth.mjs pins the page's configuration.
// THE PAGE'S NUMBERS AFTER THE NIGHT OF 19 DEC 2026 (the fight on one screen, twice the enemies in three groups, the boats that move and warn; seeds 1 to 12, `all page`; tools/m1measure.mjs has the times): careless 0, middling 4, good 12 of 12.
// THE PAGE'S NUMBERS BEFORE IT (19 Dec 2026, seeds 1 to 12, `all page`): careless 2, middling 5, good 12 of 12 (the warned wave: four cutters with the nine when the runner got away; before it, a hidden x3 on the transport's hits: 2, 4, 12). With ?m1teeth=0 (the mission before src/m1deploy.js m1deployTeeth): 12, 12, 12.
import { nodeGame, NODEGAME_PAGE } from '../tests/nodegame.mjs';
import { WARY_STAT, waryStatLine } from './wary-stat.mjs';
import { PRESSURE_STAT, pressureStatLine } from './pressure-stat.mjs';
// THE CHATTER OF THE DEAD AIR (src/camplull.js) ticked beside the battle, as the flight scene ticks it: opt for m1deployPlay. The result then carries x: { log (what was said and what was cut), text (the words), bad (ticks on which a line was up though the calm was broken: must be 0) }.
// `chatter` on the command line plays every seed with it; the wins and the ends must be what they are without (it only reads the battle).
export const M1DEPLOY_CHATTER = {
  pre: `CAMP.flags.chatter = true; const LL = campLullNew(); X = { log: LL.log, text: {}, bad: 0 };`,
  each: `C.events.forEach(e => campLullHear(LL, C, e)); { const v = campLullTick(LL, C, false); if (v) { X.text[v.id.slice(5) + ':' + v.i] = v.name + ': ' + v.text; if (campLullCalm(LL, C, false)) X.bad++; } }`
};
export function m1deployPlay(seed, who, opt = {}) {
  const g = nodeGame(opt.page ? Object.assign({}, NODEGAME_PAGE, { store: new Map() }, opt.duel ? { duel: 'table' } : {}, opt.tough ? { toughpirates: 'table' } : {}, opt.hard ? { hardfight: 'table' } : {}, opt.restless ? { restless: 'table' } : {}, opt.wary ? { wary: 'table' } : {}, opt.harder ? { harderhits: 'table' } : {}, opt.press ? { press: 'table' } : {}, opt.quick ? { quickroad: 'table' } : {}, opt.foedog === false ? { foedog: false } : {}, opt.game || {}) : { m1story: 'table', store: new Map() });   // (duel: the ambush as three fighters that duel him, src/campduel.js, as the page has it since 20 Dec 2026; without the word the bot meets the wave, which is what the suites pin)
  return JSON.parse(g.run(`{ (() => {
    location = { search: '?${opt.page ? 'lab=1&' : ''}preview=1${opt.addr || ''}', pathname: '${opt.page ? '/play/index.html' : '/night-all/index.html'}' }; CAMP.cockpit.fleetq = 1; ${opt.tune || ''}
    campFleetQInstall(false); campWeInstall(false);
    const C = campNew(1, [], ${opt.page ? `{ seed: ${seed}, found: [], rank: 0, power: campPowerLoad(), pace: CAMP.pace.start, credits: 0 }` : `{ seed: ${seed} }`}); campCockpitStartPilot(C);
    const good = ${JSON.stringify(who)} === 'good', mid = ${JSON.stringify(who)} === 'middling', c = C.carrier, S = campClickOrdState(C), log = [];
    const me = () => (C.cockpit ? C.by[C.cockpit.id] : null), wing = () => C.ships.filter(u => u.team === 'earth' && u.kind === 'fighter' && u.hp > 0 && !u.docked && u !== me());
    const foes = () => C.ships.filter(u => u.team === 'alien' && u.hp > 0 && !u.farContact && !u.untargetable);
    const rc = (sel, x, y) => { if (sel === 'hale' || sel === 'cruiser') { campSelClear(C); S.sel = sel; } else { S.sel = ''; campSelHold(C, sel); } const r = campRClickClick(C, x, y, 1, 'right'); S.sel = ''; campSelClear(C); return r; };
    const near = (list, p) => list.slice().sort((a, b) => campDist(a, p) - campDist(b, p))[0] || null;
    const aim = (h, ax, ay) => {   // the way to point the nose at a spot. On the page's configuration he flies ROUND a rock of the nest that lies on his line, as a player does (pace 1's pinned flights keep the straight line)
      const dx = ax - h.x, dy = ay - h.y, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d; let tx = ax, ty = ay, best = 1e9;
      if (${!!opt.page}) for (const q of ((C.m1.dep || {}).rocks || [])) { const along = (q.x - h.x) * ux + (q.y - h.y) * uy, side = (q.x - h.x) * -uy + (q.y - h.y) * ux, need = q.r + 70; if (along < -q.r || along > Math.min(d, 520) + q.r || Math.abs(side) > need || along > best) continue; best = along; const sg = side > 0 ? -1 : 1; tx = q.x + -uy * sg * (q.r + 150); ty = q.y + ux * sg * (q.r + 150); }
      return Math.atan2(ty - h.y, tx - h.x);
    };
    let chased = false, keyWas = '', hailWas = '', fLast = null, minMe = 1e9, minF = 1e9, next = 0, mend = false, haleOn = '', noorOn = '', lost = 0;
    const st = { pim: '', run: '', rock: 0, torps: 0, exposed: 0 };
    let X = null; ${opt.pre || ''} ${WARY_STAT.pre} ${PRESSURE_STAT.pre}
    for (let i = 0; i < 60 * 900 && !C.result; i++) {
      campStep(C, 1 / 60); ${opt.each || ''} ${WARY_STAT.each} ${PRESSURE_STAT.each} C.events.length = 0;
      const f = C.by['freighter-t1'] || fLast; if (!f) continue; fLast = f; const h = me(), D = C.m1.dep || {}; if (h) minMe = Math.min(minMe, h.hp / (h.maxHp || h.hp)); if (f.hp > 0) minF = Math.min(minF, f.hp); if (C.m1.hail !== hailWas) { hailWas = C.m1.hail; log.push(hailWas + '@' + Math.round(C.t / 1000) + ':' + Math.round(f.hp)); }
      { const lk = (D.lurk || []).filter(id => C.by[id] && C.by[id].hp > 0).length, key = [lk, D.run ? D.run.st : '', D.rearAt != null ? 'rear' : '', D.lurkOut != null ? 'out' : ''].join('/'); if (D.raidAt != null && key !== keyWas) { keyWas = key; log.push('[' + key + '@' + Math.round(C.t / 1000) + ':' + Math.round(f.hp) + ' d' + (h && D.nest ? Math.round(Math.hypot(h.x - D.nest.x, h.y - D.nest.y)) : '') + ']'); } }
      if (good && h && D.run && D.run.st === 'run' && C.by[D.run.id] && !(C.fq && C.fq.docked)) {   // THE CHASE is flown by hand (no order can catch him): nose on a point ahead of him, the boost while he is far, the gun when he is in front
        const r = C.by[D.run.id], I = C.cockpit.input, d = campDist(h, r), lead = Math.min(1.2, d / 700), ax = r.x + (r.vx || 0) * lead, ay = r.y + (r.vy || 0) * lead, want = aim(h, ax, ay), da = Math.atan2(Math.sin(want - h.rot), Math.cos(want - h.rot));
        if (C.clickord && C.clickord.hale) campClickOrdEnd(C, 'hale', 'replaced'); haleOn = 'chase';
        I.turn = Math.max(-1, Math.min(1, da * 4)); I.thrust = Math.abs(da) < 1.2 ? 1 : 0.3; I.brake = false; I.boost = d > 500 && Math.abs(da) < 0.5; I.fire = d < 620 && Math.abs(da) < 0.2; chased = true; continue;
      } else if (chased) { const I = C.cockpit && C.cockpit.input; if (I) { I.turn = 0; I.thrust = 0; I.boost = false; I.fire = false; } chased = false; haleOn = ''; }
      if (mid && h && !(C.m1cine && C.m1cine.on) && !(C.fq && C.fq.docked)) {   // THE MIDDLING PLAYER flies and shoots by hand and orders nobody: nose on the nearest hostile within 2600 px of the transport (the runner too, without the boost), the gun when it is in front; he never mends
        const I = C.cockpit.input, r = near(foes().filter(u => campDist(u, f) < 2600), h);
        if (r) { const d = campDist(h, r), lead = Math.min(1.2, d / 700), ax = r.x + (r.vx || 0) * lead, ay = r.y + (r.vy || 0) * lead, want = aim(h, ax, ay), da = Math.atan2(Math.sin(want - h.rot), Math.cos(want - h.rot));
          I.turn = Math.max(-1, Math.min(1, da * 4)); I.thrust = Math.abs(da) < 1.2 && d > 260 ? 1 : 0.3; I.brake = false; I.boost = false; I.fire = d < 620 && Math.abs(da) < 0.2; chased = true; }
        else if (chased) { I.turn = 0; I.thrust = 0; I.fire = false; chased = false; }
        continue;
      }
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
    const f = fLast || { hp: 0 }, D = C.m1.dep || {}; st.pim = D.pimBy || ''; st.run = D.run ? D.run.st : ''; st.rock = D.rockHits | 0; st.torps = D.torps | 0; st.exposed = Math.round(D.awayT || 0); if (D.keen || D.more) { st.keen = D.keen | 0; st.more = D.more | 0; } st.said = ['deprun', 'depcaught', 'depgone', 'depwarned'].filter(k => C.cues && C.cues[k] != null).join(',');
    return JSON.stringify({ seed: ${seed}, who: ${JSON.stringify(who)}, result: C.result || 'timeout', why: C.why || C.lostWhy || '', t: Math.round(C.t / 1000), log: log.join(' '), frMin: Math.round(minF), me: Math.round(minMe * 100), wing: C.ships.filter(u => u.team === 'earth' && u.kind === 'fighter' && u.hp > 0).length + (C.bay ? C.bay.fighters | 0 : 0), st , x: X, reach: ${WARY_STAT.out}, press: ${PRESSURE_STAT.out} });
  })() }`));
}
if (process.argv[1] && process.argv[1].endsWith('m1deploy-bot.mjs')) {
  const n = parseInt(process.argv[2], 10) || 12, who = process.argv[3] || 'both', v = process.argv.includes('-v'), chat = process.argv.includes('chatter'), page = process.argv.includes('page'), duel = process.argv.includes('duel'), tough = process.argv.includes('tough'), hard = process.argv.includes('hard'), restless = process.argv.includes('restless'), wary = process.argv.includes('wary'), harder = process.argv.includes('harder'), press = process.argv.includes('press'), quick = process.argv.includes('quick'), tune = (process.argv.find(x => x.startsWith('tune=')) || '').slice(5);
  const game = {}; (process.argv.find(x => x.startsWith('with=')) || '').slice(5).split(',').filter(Boolean).forEach(k => { game[k] = 'table'; });   // with=m11lean,fightfeel,features : more switches at the table's own value (tests/nodegame.mjs), so the bot can fly the mission a player meets
  for (const p of who === 'both' ? ['careless', 'good'] : who === 'all' ? ['careless', 'middling', 'good'] : [who]) {
    let won = 0; const rows = [];
    for (let s = 1; s <= n; s++) { const r = m1deployPlay(s, p, Object.assign({ page, duel, tough, hard, restless, wary, harder, press, quick, tune, game }, chat ? M1DEPLOY_CHATTER : {})); if (r.result === 'won') won++; rows.push(r); if (v) console.log(JSON.stringify(r)); }
    console.log(`${page ? 'page ' : ''}${p}: won ${won} of ${n}   (ends ${rows.map(r => r.result[0] + r.t).join(' ')})`);
    console.log(waryStatLine(rows));
    console.log(pressureStatLine(rows));
    if (chat) console.log(`   chatter: ${rows.map(r => r.x.log.filter(l => l.id && l.i === 0).length + '/' + r.x.log.filter(l => l.cut).length).join(' ')}   (rows said / cut, each seed)`);
  }
}
