// smoke: the pirates never look parked (Troy, 21 Dec 2026): a group that waits its turn in Mission 1 or Mission 2 flies a slow loop about its place and turns its nose on a fighter of his that is near, and still comes only on its cue; ?restless=0 is the waiting ship kept at its one point, the battle ship for ship as it was
// The rule is src/camprestless.js (campRestlessOn, campRestlessHold, campRestlessFoe), asked by src/m1groups.js m1groupsHold, src/m2groups.js m2groupsHold and src/m1story.js m1storyHold (the back of the mercenaries' wedge);
// the numbers are CAMP.restless (r, secs, stagger, look); the switch is CAMP.flags.restless.
// Run: node tests/restless.mjs   (exit code 1 on a failed check; about 40 s: five whole Mission 1s are flown by tools/m1deploy-bot.mjs)
// The real rules on the lane's Mission 1 and Mission 2, on the page's configuration. Pure: no browser.
import { nodeGame, NODEGAME_PAGE } from './nodegame.mjs';
import { m1deployPlay } from '../tools/m1deploy-bot.mjs';

let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(detail).slice(0, 700) + ')' : ''}`); } };
const PARK = 8, SECS = 2;   // parked: within PARK px of where it was for SECS s or more (the samples are half a second apart)
// the longest stretch (s) a track [{ t (ms), x, y }] stays within PARK px of the point the stretch began at
function parked(L) { let a = 0, worst = 0; for (let b = 1; b <= L.length; b++) if (b === L.length || L[b].t - L[b - 1].t > 600 || Math.hypot(L[b].x - L[a].x, L[b].y - L[a].y) > PARK) { worst = Math.max(worst, (L[b - 1].t - L[a].t) / 1000); a = b; } return worst; }

// ---- Mission 2 on the page's configuration, put at the swoop (the ambush is on her, the two groups wait, Hale's line is still to come: tests/m2night.mjs has the same start) ----
function mk2(restless = 'table', addr = '') {
  const g = nodeGame(Object.assign({}, NODEGAME_PAGE, { restless, store: new Map() }));
  const J = e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`));
  g.run(`{ location = { search: '?lab=1&preview=1${addr}', pathname: '/play/index.html' }; CAMP.cockpit.fleetq = 1;
    campFleetQInstall(false); campWeInstall(false); campNumKeysInstall(false); campFriKeysInstall(false);
    const C = window.C = campNew(1, [], { seed: 3, mission: 1, found: [], rank: 0, power: campPowerLoad(), pace: CAMP.pace.start, credits: 0 }); campCockpitStartPilot(C);
    window.__tick = k => { for (let i = 0; i < k && !C.result; i++) { campStep(C, 1 / 60); C.events.length = 0; } };
    __tick(120); m2storyJump(C, 'm2swoop'); __tick(30);
    window.waiting = () => C.ships.filter(u => u.team === 'alien' && u.hp > 0 && u.m2hold && u.m2hold.kind === 'grp');
    /* the waiting ships watched for secs s, the fighter he flies kept where it is: each one's track, how far it went from its place, its shots */
    window.watch = secs => { const me = C.by[C.cockpit.id], hold = { x: me.x, y: me.y }, w = waiting(), tr = {}, far = {}, ns = w.map(u => u.nextShot); w.forEach(u => { tr[u.id] = []; far[u.id] = 0; });
      for (let i = 0; i <= secs * 60; i++) { if (i % 30 === 0) w.forEach(u => tr[u.id].push({ t: Math.round(C.t), x: u.x, y: u.y })); w.forEach(u => { if (u.m2hold) far[u.id] = Math.max(far[u.id], Math.hypot(u.x - u.m2hold.x, u.y - u.m2hold.y)); }); me.x = hold.x; me.y = hold.y; __tick(1); }
      return { tr, far: Math.max(...Object.keys(far).map(k => far[k])), still: waiting().length, quiet: waiting().every(u => u.sfQuiet), shots: w.filter((u, i) => u.nextShot !== ns[i]).length, bullets: C.bullets.filter(b => w.some(u => u.id === b.from)).length, stood: !!C.m1.stood, near: Math.round(Math.min(...w.map(u => campDist(u, me)))) }; }; }`);
  return { g, J };
}
const on = mk2('table'), off = mk2(false), addr = mk2('table', '&restless=0');

console.log('A. the numbers and the switch');
{ const { g, J } = on;
  check('1 the table: a loop of 60 px, once round in 7 s, 0.9 rad between the ships, a look of 650 px', J('[CAMP.restless.r, CAMP.restless.secs, CAMP.restless.stagger, CAMP.restless.look]').join('|') === '60|7|0.9|650');
  check('2 ON in the table (CAMP.flags.restless), and the rule says so', J('[CAMP.flags.restless, campRestlessOn()]').join() === 'true,true');
  check('3 the address ?restless=0 turns it off with the flag still on; the harness with no word of it has the flag off', addr.J('[CAMP.flags.restless, campRestlessOn()]').join() === 'true,false' && off.J('[CAMP.flags.restless, campRestlessOn()]').join() === 'false,false');
  check('4 the look is wider than the reach at which a waiting group comes (Mission 1: 300 and 420 px; Mission 2: 300), so it looks at him before it comes', J('CAMP.restless.look > Math.max(M1GROUPS.amb.near, M1GROUPS.merc.near, M2GROUPS.near)') === true);
  check('5 the loop does not carry a ship of Mission 2\'s groups to within its own waking reach of her ship (they stand more than 300 px from her)', J('[M2GROUPS.g2, M2GROUPS.g3].every(G => Math.hypot(G.at[0], G.at[1]) - CAMP.restless.r > M2GROUPS.near)') === true);
}

console.log('B. the rule by itself: one ship that waits at a point, far from everything');
{ const { g, J } = on;
  g.run(`{ window.sk = campSpawn(C, 'skiff', 90000, 90000); sk.vx = 0; sk.vy = 0; window.rn = 0; const r0 = C.rng; C.rng = () => { rn++; return r0(); };
    /* secs s of the rule alone on sk (the battle's clock is moved by hand, as tests/toughpirates.mjs does): [flew it every tick, least and most px from the point after the first 2 s, least speed after them, the worst angle between its nose and its way, its nose off the point a fighter of his is at] */
    window.fly = (secs, foe) => { const t0 = C.t, T = C.t; let all = true, lo = 1e9, hi = 0, vmin = 1e9, off = 0; for (let i = 0; i < secs * 60; i++) { if (!campRestlessHold(C, sk, 90000, 90000, 1 / 60, t0)) all = false; C.t += 1000 / 60;
        if (i >= 120) { const d = Math.hypot(sk.x - 90000, sk.y - 90000), v = Math.hypot(sk.vx, sk.vy); lo = Math.min(lo, d); hi = Math.max(hi, d); vmin = Math.min(vmin, v); off = Math.max(off, Math.abs(campWrap((foe ? Math.atan2(foe.y - sk.y, foe.x - sk.x) : Math.atan2(sk.vy, sk.vx)) - sk.rot))); } }
      C.t = T; return [all, Math.round(lo), Math.round(hi), Math.round(vmin), Math.round(off * 100) / 100]; }; }`);
  const a = J('fly(14)');
  check('1 it flies a loop about its point: between 40 and 62 px from it, never slower than 30 px a second, its nose along its way', a[0] === true && a[1] >= 40 && a[2] <= 62 && a[3] >= 30 && a[4] <= 0.25, a.join(' | '));
  check('2 it asks the battle for no drawn number (the fight that follows is made of the same numbers)', J('rn') === 0);
  check('3 nobody of his within the look: it looks at nobody', J('campRestlessFoe(C, sk)') === null);
  const b = J(`(() => { const F = C.by[C.cockpit.id], p = [F.x, F.y]; F.x = 90500; F.y = 90000; const who = campRestlessFoe(C, sk), r = fly(8, F); F.x = p[0]; F.y = p[1]; return [who && who.id === F.id].concat(r); })()`);
  check('4 the fighter he flies 500 px off: it keeps its nose on him, and still flies its loop', b[0] === true && b[1] === true && b[5] <= 0.15 && b[2] >= 40 && b[4] >= 30, b.join(' | '));
  const c = J(`(() => { const F = C.by[C.cockpit.id], p = [F.x, F.y]; F.x = 90700; F.y = 90000; const far = campRestlessFoe(C, sk); F.x = 90500; const was = F.docked; F.docked = true; const dk = campRestlessFoe(C, sk); F.docked = was; const k = CAMP.restless.look; CAMP.restless.look = 0; const no = campRestlessFoe(C, sk); CAMP.restless.look = k; F.x = p[0]; F.y = p[1]; return [far, dk, no]; })()`);
  check('5 not at 700 px, not a docked fighter, and never with the look at 0', c.every(x => x === null), JSON.stringify(c));
  const d = [off, addr].map(m => { m.g.run(`{ window.sk = campSpawn(C, 'skiff', 90000, 90000); }`); return m.J('[campRestlessHold(C, sk, 90000, 90000, 1 / 60, C.t), sk.x, sk.y]').join(); });
  check('6 off (the flag, or the address): the rule flies nothing and the caller flies the ship as before', d[0] === 'false,90000,90000' && d[1] === d[0], d.join(' / '));
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}

console.log('C. Mission 2: the two groups that wait, for 20 s before Hale\'s line');
{ const w1 = on.J('watch(20)'), w0 = off.J('watch(20)'), wa = addr.J('watch(20)');
  const p1 = Object.keys(w1.tr).map(id => parked(w1.tr[id])), p0 = Object.keys(w0.tr).map(id => parked(w0.tr[id]));
  check('1 THE CAUSE, measured (off): all eight are kept at their one point the whole 20 s', p0.length === 8 && Math.min(...p0) >= 19.5 && w0.still === 8, p0.join());
  check('2 ON: none of the eight stays within 8 px for 2 s', p1.length === 8 && Math.max(...p1) < SECS, p1.join());
  check('3 they keep to their places: never more than 90 px from them (the loop and the swing into it; 78 measured)', w1.far <= 90 && w1.far >= 40, w1.far);
  check('4 THE CUE IS KEPT: all eight still wait, the guns and the pilots still leave them, none of them has shot', w1.still === 8 && w1.quiet === true && w1.shots === 0 && w1.bullets === 0 && !w1.stood, JSON.stringify([w1.still, w1.quiet, w1.shots, w1.bullets, w1.stood]));
  check('5 the address ?restless=0 is the harness\'s off, ship for ship', JSON.stringify(wa.tr) === JSON.stringify(w0.tr) && Object.keys(wa.tr).length === 8);
  const k = on.J(`(() => { const me = C.by[C.cockpit.id], w = waiting(), u = w[0], g = u.m2hold.g, n0 = w.length; me.x = u.x + 250; me.y = u.y; me.vx = 0; me.vy = 0; for (let i = 0; i < 600 && !C.m1.stood; i++) { me.x = u.x + 250; me.y = u.y; __tick(1); } const t = !!C.m1.stood; for (let i = 0; i < 5; i++) { me.x = u.x + 250; me.y = u.y; __tick(1); } return [n0, t, waiting().length, waiting().every(x => x.m2hold.g !== g), u.m2hold == null, u.sfQuiet === false]; })()`);
  check('6 he flies within 300 px of one that waits (after Hale\'s line): its group comes, as before', k[0] === 8 && k[1] === true && k[2] <= 4 && k[3] && k[4] && k[5], k.join());
  check('nothing was thrown', on.g.errors.length + off.g.errors.length + addr.g.errors.length === 0, on.g.errors.concat(off.g.errors, addr.g.errors).join(' | '));
}

// ---- Mission 1, whole, flown by the good player and the middling one of tools/m1deploy-bot.mjs as the page has it (duel, the pirates as his equals) ----
// every half second: each ship that waits its turn (a group's hold, or the back of the wedge held in the fight), where it is beside the transport and in the world, and how far the fighter he flies is; every 5 s a line of every ship of the battle
const PRE = `X = { rows: [], dig: [] };`;
const EACH = `if (i % 30 === 0) { const h0 = C.cockpit ? C.by[C.cockpit.id] : null, f0 = C.by['freighter-t1']; X.rows.push({ t: Math.round(C.t), s: C.ships.filter(u => u.team === 'alien' && u.hp > 0 && u.m1hold && (u.m1hold.kind === 'grp' || (u.m1hold.kind === 'merc' && u.m1hold.t0 != null))).map(u => [u.id, Math.round((u.x - (f0 ? f0.x : 0)) * 10) / 10, Math.round((u.y - (f0 ? f0.y : 0)) * 10) / 10, Math.round(u.x * 10) / 10, Math.round(u.y * 10) / 10, h0 && h0.hp > 0 && !h0.docked ? Math.round(campDist(u, h0)) : 99999, u.farContact ? 1 : 0, u.nextShot]) }); }
  if (i % 300 === 0) X.dig.push(C.ships.map(u => u.id + ':' + Math.round(u.x * 100) + ':' + Math.round(u.y * 100) + ':' + Math.round(u.hp * 100)).join(' '));`;
function fly1(who, opt) {
  const r = m1deployPlay(1, who, Object.assign({ page: true, duel: true, tough: true, pre: PRE, each: EACH }, opt)), by = {}, ns = {};
  r.x.rows.forEach(R => R.s.forEach(s => { (by[s[0]] = by[s[0]] || []).push({ t: R.t, x: s[1], y: s[2], wx: s[3], wy: s[4], d: s[5], far: s[6] }); (ns[s[0]] = ns[s[0]] || new Set()).add(s[7]); }));
  const ids = Object.keys(by), beside = ids.map(id => parked(by[id])), world = ids.map(id => parked(by[id].map(p => ({ t: p.t, x: p.wx, y: p.wy }))));
  const seen = ids.map(id => { let a = 0, worst = 0; const L = by[id], ok = p => p.d < 900 && !p.far; for (let b = 1; b <= L.length; b++) if (b === L.length || !ok(L[b]) || !ok(L[a]) || L[b].t - L[b - 1].t > 600 || Math.hypot(L[b].x - L[a].x, L[b].y - L[a].y) > PARK) { if (ok(L[a])) worst = Math.max(worst, (L[b - 1].t - L[a].t) / 1000); a = b; } return worst; });   // the same, counted only while the fighter he flies is within 900 px of it and it is a ship he can see (not a far contact of the hail)
  return { r, ids, beside: Math.max(0, ...beside), world: Math.max(0, ...world), seen: Math.max(0, ...seen), waited: Math.max(0, ...ids.map(id => (by[id][by[id].length - 1].t - by[id][0].t) / 1000)), shots: ids.filter(id => ns[id].size > 1).length, dig: r.x.dig };
}
console.log('D. Mission 1, the switch off: the battle as it was, and the cause measured');
const m0 = fly1('good', {}), mAddr = fly1('good', { restless: true, addr: '&restless=0' }), mGone = fly1('good', { restless: true, tune: 'campRestlessHold = undefined;' });
{ check('1 the good player wins it, and ships waited their turn in it (twelve or more, for a minute or more)', m0.r.result === 'won' && m0.ids.length >= 12 && m0.waited >= 60, [m0.r.result, m0.ids.length, m0.waited].join());
  check('2 THE CAUSE, measured: a ship that waits keeps its place beside the transport to within 8 px for 20 s or more (58 measured, in the hail), and for 3 s or more with his fighter within 900 px of it in the fight (3.5 measured for this player and seed since his shield is 3 times the wing\'s, 23 Dec 2026, CAMP.fshield.flownK: the fight goes another way; 8 before it; 13 to 42 s over the seeds and players of the hand-in)', m0.beside >= 20 && m0.seen >= 3, [m0.beside, m0.seen].join());
  check('3 the address ?restless=0 (the flag on) is that battle ship for ship, every 5 s to its end', mAddr.dig.length === m0.dig.length && mAddr.dig.length > 60 && mAddr.dig.every((d, i) => d === m0.dig[i]) && mAddr.r.t === m0.r.t, [mAddr.dig.length, m0.dig.length, mAddr.dig.findIndex((d, i) => d !== m0.dig[i])].join());
  check('4 and both are the battle with the rule taken out of the game (the lines the game had before it), ship for ship', mGone.dig.length === m0.dig.length && mGone.dig.every((d, i) => d === m0.dig[i]) && mGone.r.t === m0.r.t, [mGone.dig.length, m0.dig.length, mGone.dig.findIndex((d, i) => d !== m0.dig[i])].join());
}
console.log('E. Mission 1, the switch on: no ship that waits looks parked');
[['good', fly1('good', { restless: true })], ['middling', fly1('middling', { restless: true })]].forEach(([who, m], k) => {
  check(`${k * 3 + 1} the ${who} player: ships waited their turn (twelve or more, for a minute or more), and he wins`, m.ids.length >= 12 && m.waited >= 60 && m.r.result === 'won', [m.ids.length, m.waited, m.r.result].join());
  check(`${k * 3 + 2} the ${who} player: none of them stays within 8 px for 2 s, beside the transport or in the world, seen by him or not`, m.beside < SECS && m.world < SECS && m.seen < SECS, [m.beside, m.world, m.seen].join());
  check(`${k * 3 + 3} the ${who} player: THE CUE IS KEPT: none of them shot while it waited`, m.shots === 0, m.shots);
});

console.log(failed ? `\n${failed} of ${n} checks FAILED` : `\nall ${n} checks passed`);
process.exit(failed ? 1 : 0);
