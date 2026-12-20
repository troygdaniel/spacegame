// smoke: a torpedo boat of Mission 1's nest flashes and sounds before it fires (src/m1warn.js, switch CAMP.flags.m1warn; Troy, 19 Dec 2026, night change 18): every torpedo of the nest is told 0.9 s before by the boat arming (the game's own 'arming' event and u.arming), the boat holds still while it does, a boat killed while it flashes fires nothing, the flash is a piece of the feel hook; ?m1warn=0 and a battle at pace 1 are as before
// Run: node tests/m1warn.mjs   (exit code 1 on a failed check; about 25 s: flights to the ambush with nobody at the stick)
import { nodeGame, NODEGAME_PAGE } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(detail).slice(0, 900) + ')' : ''}`); } };
const fly = (page, addr = '', kill = false) => { const g = nodeGame(page ? Object.assign({}, NODEGAME_PAGE, { store: new Map() }) : { m1story: 'table', store: new Map() }); return JSON.parse(g.run(`{ (() => {
  location = { search: '?${page ? 'lab=1&' : ''}preview=1${addr}', pathname: '/play/index.html' }; CAMP.cockpit.fleetq = 1;
  campFleetQInstall(false); campWeInstall(false);
  const C = campNew(1, [], ${page ? '{ seed: 2, found: [], rank: 0, power: campPowerLoad(), pace: CAMP.pace.start, credits: 0 }' : '{ seed: 2 }'}); campCockpitStartPilot(C);
  const out = { on: typeof m1warnOn === 'function' && m1warnOn(C), part: CAMPJUICE.parts.some(p => p.id === 'm1warn' && p.flag === 'm1warn'), arms: [], launches: [], gaps: [], moved: 0, flash: [], killed: null, K: M1WARN }, armAt = {}, pos = {};
  for (let i = 0; i < 60 * 130 && !C.result; i++) { campStep(C, 1 / 60); const D = C.m1.dep || {};
    C.events.forEach(e => { if (e.type !== 'torpedo') return; const lurk = (D.lurk || []).indexOf(e.from) >= 0; if (!lurk) return;
      if (e.stage === 'arming') { out.arms.push({ id: e.from, t: C.t, warn: !!e.warn }); armAt[e.from] = C.t; const u = C.by[e.from]; pos[e.from] = { x: u.x, y: u.y };
        out.flash.push([m1warnFlash(C, u, 0), m1warnFlash(C, u, 100)]);
        if (${kill} && !out.killed) { out.killed = { id: e.from, t: C.t, n0: C.torpedoes.filter(t => t.from === e.from).length, launched0: out.launches.filter(l => l.id === e.from).length }; u.killer = ''; campKill(C, u); } }
      if (e.stage === 'launch') { out.launches.push({ id: e.from, t: C.t }); out.gaps.push(armAt[e.from] == null ? -1 : Math.round(C.t - armAt[e.from])); const u = C.by[e.from], p = pos[e.from]; if (u && p) out.moved = Math.max(out.moved, Math.hypot(u.x - p.x, u.y - p.y)); delete armAt[e.from]; } });
    C.events.length = 0; if (D.raidAt != null && C.t - D.raidAt > 30000) break; }
  if (out.killed) out.killed.after = out.launches.filter(l => l.id === out.killed.id).length;
  out.quiet = m1warnFlash(C, C.ships.find(u => u.boat && u.hp > 0 && !(u.arming > C.t)) || null, 0);
  return JSON.stringify(out); })() }`)); };
const on = fly(true), off = fly(true, '&m1warn=0'), p1 = fly(false), kill = fly(true, '', true);
console.log('   on: ' + on.launches.length + ' torpedoes from the nest, told ' + JSON.stringify(on.gaps) + ' ms before; off: ' + off.launches.length + ' torpedoes, ' + off.arms.length + ' warnings');
check('the switch is on in the battle the page makes, and the flash is a piece of the feel hook with that switch', on.on === true && on.part === true);
check('the nest fires in the first 30 s, and every torpedo was told by its boat arming', on.launches.length >= 3 && on.gaps.every(g => g >= 0), JSON.stringify(on.gaps));
check('the warning is 0.9 s, never shorter (a boat that had just been dodging takes a little longer to bring its nose round: at most 1.5 s)', on.gaps.every(g => g >= on.K.ms - 20 && g <= 1500) && on.gaps.filter(g => Math.abs(g - on.K.ms) <= 40).length >= 3, JSON.stringify(on.gaps));
check('the warning is the game\'s own arming event, marked as this file\'s', on.arms.length >= on.launches.length && on.arms.every(a => a.warn === true));
check('the boat stops while it flashes (it comes to rest within 70 px, from a dodge)', on.moved < 70, on.moved);
check('the flash is bright, then dim, while the boat arms; nothing on a boat that does not', on.flash.every(f => f[0] === 1 && f[1] === 0.25) && on.quiet === 0, JSON.stringify(on.flash.slice(0, 3)) + ' ' + on.quiet);
check('a boat killed while it flashes fires nothing', kill.killed && kill.killed.after === kill.killed.launched0, JSON.stringify(kill.killed));
check('the nest fires at the same beat: within two torpedoes in 30 s of the flight with the switch off (the two fights are not the same fight)', Math.abs(on.launches.length - off.launches.length) <= 2, on.launches.length + ' against ' + off.launches.length);
check('?m1warn=0: the nest fires with no warning, as before', off.on === false && off.launches.length >= 3 && off.arms.length === 0);
check('a battle at pace 1 (the bots, the suites) is as it was', p1.on === false && p1.arms.length === 0 && p1.launches.length >= 3);
console.log(failed ? `m1warn: ${failed} of ${n} FAILED` : `m1warn: all ${n} ok`);
process.exit(failed ? 1 : 0);
