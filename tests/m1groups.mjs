// smoke: Mission 1 has twice as many enemies, in three groups that are all there when a fight begins and come one after another (src/m1groups.js, switch CAMP.flags.m1groups; Troy, 19 Dec 2026, night change 12): the ambush is 24 ships in three groups of eight at three places and nothing comes out of the dark after it began; a waiting group holds, is left alone by the automatic guns, and comes when the fighter he flies is near; the mercenaries are 18 in three groups of six; the cost waits for the last group; ?m1groups=0 and a battle at pace 1 are the mission as it was
// Run: node tests/m1groups.mjs   (exit code 1 on a failed check; about 40 s: four flights of Mission 1 with nobody at the stick)
import { nodeGame, NODEGAME_PAGE } from './nodegame.mjs';
// (land1221, 21 Dec 2026: the page's flights here are flown with CAMP.flags.foedog OFF. The hostile dogfight went ON in the table on 20 Dec, night change 27, and moved these flights; this suite pins the old wave of Mission 1 (the page's own ambush is the duel now, which NODEGAME_PAGE leaves out), so it flies the old ring steer its numbers were measured with, as tests/nodegame.mjs does for every suite that does not ask (night change 37). The wave WITH the dogfight on, the address ?duel=0, is not measured by this suite.)
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(detail).slice(0, 900) + ')' : ''}`); } };
const fly = (page, addr = '', poke = '') => { const g = nodeGame(page ? Object.assign({}, NODEGAME_PAGE, { foedog: false, store: new Map() }) : { m1story: 'table', store: new Map() }); return JSON.parse(g.run(`{ (() => {
  location = { search: '?${page ? 'lab=1&' : ''}preview=1${addr}', pathname: '${page ? '/play/index.html' : '/night-all/index.html'}' }; CAMP.cockpit.fleetq = 1;
  campFleetQInstall(false); campWeInstall(false);
  const C = campNew(1, [], ${page ? '{ seed: 2, found: [], rank: 0, power: campPowerLoad(), pace: CAMP.pace.start, credits: 0 }' : '{ seed: 2 }'}); campCockpitStartPilot(C);
  const out = { on: typeof m1groupsOn === 'function' && m1groupsOn(C), lurk: M1DEPLOY.raid.lurk, reload: M1DEPLOY.raid.reload, costAt: M1LONG.mercs.costAt, capT: M1STORY.night.capT, amb: null, ambEver: {}, mercEver: {}, came: {}, down: {}, quietHit: 0, act: null, fight: null, poked: null, fleet0: null };
  const cen = L => { const a = L.map(id => C.by[id]).filter(Boolean); return { x: a.reduce((s, u) => s + u.x, 0) / a.length, y: a.reduce((s, u) => s + u.y, 0) / a.length }; };
  for (let i = 0; i < 60 * 520 && !C.result; i++) { campStep(C, 1 / 60); const D = C.m1.dep || {}, M = C.m1, t = Math.round(C.t / 100) / 10;
    C.ships.forEach(u => { if (u.team !== 'alien') return; if (u.wave === M.amb) out.ambEver[u.id] = 1; if (u.sfQuiet && u.m1hold && u.m1hold.kind === 'grp' && u.hurtAt !== undefined && u.hurtAt > u.m1hold.t0 && !(C.cockpit && u.hitBy === C.cockpit.id)) out.quietHit++; });
    if (D.raidAt != null && !out.amb) { const G = M.grp && M.grp.amb, all = C.ships.filter(u => u.team === 'alien' && u.hp > 0 && u.wave === M.amb);
      out.amb = { n: all.length, kinds: all.map(u => u.kind).sort().join(','), sizes: G ? G.ids.map(l => l.length) : null, waiting: all.filter(u => u.m1hold && u.m1hold.kind === 'grp' && u.sfQuiet).length, cen: G ? G.ids.map(cen) : null, lurk: (D.lurk || []).length, rear: D.rearAt != null, run: !!D.run };
      ${poke} }
    if (M.hail === 'scene' && M.fleet && out.fleet0 == null && M.grp && M.grp.merc) out.fleet0 = { wedge: M.fleet.length, flank: M.grp.merc.flank.length, quiet: M.grp.merc.flank.every(id => C.by[id].farContact && C.by[id].m1hold.kind === 'grp') };
    if (M.hail === 'scene' && M.fleet && out.nine == null) out.nine = C.ships.filter(u => u.team === 'alien' && u.hp > 0).length;
    if (M.hail === 'fight' && out.fight == null) out.fight = t;
    if (M.act && out.act == null) { out.act = t; out.leftAtAct = C.ships.filter(u => u.team === 'alien' && u.hp > 0 && u.kind !== 'torpedo').length; }
    (M.fleet || []).forEach(id => { out.mercEver[id] = 1; });
    if (typeof m1groupsList === 'function') m1groupsList(C).forEach(g => { const k = g.fight + g.n; if (g.came != null && out.came[k] == null) out.came[k] = t; if (!g.alive && out.down[k] == null) out.down[k] = t; if (g.fight === 'merc') out['size' + k] = g.ids.length; });
    C.events.length = 0; if (out.act != null && t > out.act + 2) break; }
  out.ambEver = Object.keys(out.ambEver).length; out.mercEver = Object.keys(out.mercEver).length; out.result = C.result || ''; out.t = Math.round(C.t / 1000);
  return JSON.stringify(out); })() }`)); };
const on = fly(true), off = fly(true, '&m1groups=0'), p1 = fly(false);
const poke = fly(true, '', `{ const me = C.by[C.cockpit.id], gd = C.by[G.guards[0]]; out.poked = { before: G.came[1] }; me.docked = false; me.x = gd.x + 120; me.y = gd.y; }`);
const d = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
console.log('   on:  ' + JSON.stringify({ amb: on.amb && { n: on.amb.n, sizes: on.amb.sizes, waiting: on.amb.waiting }, came: on.came, down: on.down, fight: on.fight, act: on.act, result: on.result }));
console.log('   off: ' + JSON.stringify({ amb: off.amb && { n: off.amb.n, kinds: off.amb.kinds }, ever: off.ambEver, mercs: off.mercEver, fight: off.fight, act: off.act }));
check('the switch is on in the battle the page makes', on.on === true);
check('the ambush is 24 ships the moment it begins (12 before): eight in each of three groups', on.amb && on.amb.n === 24 && String(on.amb.sizes) === '8,8,8', JSON.stringify(on.amb));
check('four torpedo boats in the nest (two before), each lobbing less than half as often', on.amb.lurk === 4 && on.lurk === 4 && on.reload === 16 && on.amb.kinds.split(',').filter(k => k === 'tboat').length === 6, on.amb.kinds);
check('nothing comes out of the dark after it began: 24 ships of the ambush in all, the spotter among them from the start', on.ambEver === 24 && on.amb.run === true && on.amb.rear === false, on.ambEver);
check('the three groups stand at three places, more than 500 px apart', on.amb.cen && d(on.amb.cen[0], on.amb.cen[1]) > 500 && d(on.amb.cen[0], on.amb.cen[2]) > 500 && d(on.amb.cen[1], on.amb.cen[2]) > 500, JSON.stringify(on.amb.cen));
check('group 1 comes at once; the skiffs of group 2 and all of group 3 wait (12 ships), quiet', on.amb.waiting === 12 && on.came.amb1 != null);
check('they come one after another: group 3 after group 1, group 2\'s skiffs after group 3', on.came.amb3 > on.came.amb1 + 3 && on.came.amb2 > on.came.amb3 + 3, JSON.stringify(on.came));
check('a waiting group comes when the fighter he flies is near it', poke.poked && poke.poked.before == null && poke.came.amb2 != null && poke.came.amb2 < poke.came.amb1 + 1.5, JSON.stringify([poke.poked, poke.came]));
check('the mercenaries are 18 (nine before): twelve in the wedge and six on the flank, there all through the hail', on.fleet0 && on.fleet0.wedge === 12 && on.fleet0.flank === 6 && on.fleet0.quiet === true && on.mercEver >= 18, JSON.stringify(on.fleet0) + ' ' + on.mercEver);
check('three groups of six; group 1 charges when the talking ends', on.sizemerc1 === 6 && on.sizemerc2 === 6 && on.sizemerc3 === 6 && on.came.merc1 != null && Math.abs(on.came.merc1 - on.fight) < 6, JSON.stringify(on.came));
check('the cost waits for the last group: every mercenary is down, or it is ' + on.costAt + ' s into the fight', on.costAt === 170 && on.capT === 330 && (on.result === 'lost' || (on.act != null && (on.leftAtAct === 0 || on.act - on.fight >= on.costAt - 1))), JSON.stringify({ act: on.act, fight: on.fight, left: on.leftAtAct, result: on.result }));
check('?m1groups=0: the ambush is the old twelve (two boats in the nest, three and the spotter from astern, later), the mercenaries nine, the tables\' own numbers', off.on === false && off.amb.n === 8 && off.ambEver === 12 && off.mercEver <= 13 && off.lurk === 2 && off.reload === 6 && off.costAt === 80 && off.capT === 150, JSON.stringify({ n: off.amb.n, ever: off.ambEver, mercs: off.mercEver, lurk: off.lurk }));
check('a battle at pace 1 (the bots, the suites) is as it was', p1.on === false && p1.amb.n === 8 && p1.ambEver === 12 && p1.lurk === 2 && p1.costAt === 80, JSON.stringify({ n: p1.amb.n, ever: p1.ambEver }));
console.log(failed ? `m1groups: ${failed} of ${n} FAILED` : `m1groups: all ${n} ok`);
process.exit(failed ? 1 : 0);
