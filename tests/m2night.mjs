// smoke: Mission 2's night changes (Troy, 19 Dec 2026, change 22; src/m2groups.js, src/m2lose.js, src/m2hints.js): the ambush on the President is 14 ships in three groups and two of them wait; a group comes when the one before is down or he flies up to it; the counter says a group is down; the Envoy can be lost from Hale's line on and not before; the key hints with the night's keys, and the keys do what the hints say; each switch off is the mission as it was; Mission 2 follows Mission 1; a bot wins it and a bot loses it
// Run: node tests/m2night.mjs   (exit code 1 on a failed check; about a minute: two whole missions are flown by tools/m2bot.mjs)
import { nodeGame, NODEGAME_PAGE } from './nodegame.mjs';
import { m2botPlay } from '../tools/m2bot.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(detail).slice(0, 700) + ')' : ''}`); } };
// a battle of Mission 2 on the page's configuration, put at the swoop (the burn is done, the ambush is on her; Hale's line is still to come)
function mk(addr = '', page = true) {
  const g = nodeGame(page ? Object.assign({}, NODEGAME_PAGE, { store: new Map() }) : { m1story: 'table', storyfix: 'table', store: new Map() });
  const J = e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`));
  g.run(`{ location = { search: '?${page ? 'lab=1&' : ''}preview=1${addr}', pathname: '${page ? '/play/index.html' : '/x'}' }; CAMP.cockpit.fleetq = 1;
    campFleetQInstall(false); campWeInstall(false); campNumKeysInstall(false); campFriKeysInstall(false);
    const C = window.C = campNew(1, [], ${page ? '{ seed: 3, mission: 1, found: [], rank: 0, power: campPowerLoad(), pace: CAMP.pace.start, credits: 0 }' : '{ seed: 3, mission: 1 }'}); campCockpitStartPilot(C);
    window.__tick = k => { for (let i = 0; i < k && !C.result; i++) { campStep(C, 1 / 60); C.events.length = 0; } };
    window.__ev = []; window.__run = (k, stop) => { for (let i = 0; i < k && !C.result; i++) { campStep(C, 1 / 60); C.events.forEach(e => { if (e.type === 'm1group') __ev.push(e); }); C.events.length = 0; if (stop && stop()) return i; } return -1; };
    __tick(120); m2storyJump(C, 'm2swoop'); __tick(30);
    window.P = () => C.by['freighter-p1']; window.amb = () => C.ships.filter(u => u.team === 'alien' && u.hp > 0 && u.m2 && u.m2.ambusher);
    window.waiting = () => C.ships.filter(u => u.team === 'alien' && u.hp > 0 && u.m2hold && u.m2hold.kind === 'grp');
    window.K = code => { const a = campNumKey(C, code, false); return a.used ? a : campFriKey(C, code, false); };
    window.sq = w => C.ships.find(u => u.team === 'earth' && u.kind === 'fighter' && u.squad === CAMPNUMKEYS.squads[w] && u.hp > 0 && !u.docked);
    window.stood = () => __run(60 * 60, () => C.m1.stood && C.m1.lose) >= 0 || !!C.m1.stood; }`);
  return { g, J };
}
console.log('A. the three groups');
{ const { g, J } = mk();
  const a = J(`[m2groupsOn(C), m2loseOn(C), amb().length, m2groupsList(C).map(x => x.ids.length + ':' + x.alive + ':' + (x.came == null ? 'waits' : 'came')).join(' '), waiting().length, waiting().every(u => u.sfQuiet), campFoes(C).length, amb().filter(u => u.m2.runner).length]`);
  check('1 on the page: the ambush is 14 ships, 5 and the runner on her, 4 and 4 that wait', a[0] && a[1] && a[2] === 14 && a[3] === '5:5:waits 4:4:waits 4:4:waits' && a[4] === 8 && a[5] === true && a[7] === 1, a.join(' | '));
  check('2 the ones that wait are not in the fight (the guns and the pilots leave them)', a[6] === 5 || a[6] === 6, a[6]);
  const b = J(`(() => { const w = waiting(), p0 = w.map(u => [u.x, u.y]), ns = w.map(u => u.nextShot), p = P(), far = Math.min(...w.map(u => campDist(u, p))); const me = C.by[C.cockpit.id]; const hold = { x: me.x, y: me.y }; let d = 0; for (let i = 0; i < 180; i++) { me.x = hold.x; me.y = hold.y; __tick(1); } waiting().forEach((u, i) => { d = Math.max(d, Math.hypot(u.x - p0[i][0], u.y - p0[i][1])); }); return [waiting().length, Math.round(d), Math.round(far), P().deathless === true, !C.m1.stood, new Set(w.map(u => u.m2hold.g)).size]; })()`);
  check('3 before Hale\'s line they hold their places, at two spots off her ship, and she cannot be lost yet', b[0] === 8 && b[1] < 60 && b[2] > 200 && b[3] && b[4] && b[5] === 2, b.join());
  const c = J(`(() => { stood(); const p = P(); return [!!C.m1.stood, !!C.m1.lose, p.deathless === false, p.hp >= p.maxHp * M2LOSE.floor - 1 || p.hp === C.m1.lose.hp0, m2groupsList(C)[0].came != null, m2groupsList(C)[1].came == null || waiting().length < 8]; })()`);
  check('4 on Hale\'s line the fight is his: her hull is made up to the floor, she can be lost, the groups\' clock starts', c.every(Boolean), c.join());
  const d = J(`(() => { const L = m2groupsList(C), w0 = waiting().length; L[0].ids.forEach(id => { const u = C.by[id]; if (u && u.hp > 0) { u.deathless = false; campHurt(C, u, 1e6, null); } });
    const me = C.by[C.cockpit.id], c = C.carrier; me.x = c.x; me.y = c.y; const t0 = C.t; const i = __run(60 * 40, () => { me.x = c.x; me.y = c.y; me.vx = me.vy = 0; return m2groupsList(C)[1].came != null; });
    return [w0, m2groupsList(C)[0].alive, i >= 0, Math.round((C.t - t0) / 1000), __ev.map(e => m1groupSayText(e)).join(' / '), m2groupsList(C)[2].came == null, waiting().length]; })()`);
  check('5 group 1 down: the counter says so, and group 2 comes after the breath (8 s), group 3 still waits', d[1] === 0 && d[2] && d[3] >= 7 && d[3] <= 12 && /^Group 1 down, 2 left/.test(d[4]) && d[5] && d[6] === 4, d.join(' | '));
  const e = J(`(() => { const w = waiting(), me = C.by[C.cockpit.id]; me.x = w[0].x + 100; me.y = w[0].y; me.vx = me.vy = 0; __run(3); return [w.length, waiting().length, m2groupsList(C)[2].came != null, w.every(u => !u.sfQuiet)]; })()`);
  check('6 he flies up to group 3: it comes at once', e[0] === 4 && e[1] === 0 && e[2] && e[3], e.join());
  check('7 nothing was thrown', g.errors.length === 0, g.errors.slice(0, 2).join(' | '));
}
{ // night fix 6 (19 Dec 2026): at Hale's line 7 of the 14 were on the screen; group 2 stood off the top of it. The screen is the pilot's view about the fighter he flies (16 to 9: the least any window shows)
  const { J } = mk();
  const v = J(`(() => { stood(); const me = campCockpitFlown(C), z = campZoomDefault() * campFeelCockpitK(1), hw = 1280 / z / 2 - 40, hh = 720 / z / 2 - 40, W = waiting(), A = amb().filter(u => !u.m2.runner);
    const on = u => Math.abs(u.x - me.x) <= hw && Math.abs(u.y - me.y) <= hh; return [W.length, W.filter(on).length, A.length, A.filter(on).length, W.map(u => Math.round(u.x - me.x) + ',' + Math.round(u.y - me.y)).join(' '), Math.round(hw), Math.round(hh)]; })()`);
  check('5 at Hale\'s line both waiting groups are on the screen of the pilot\'s view (40 px clear of its edge), and at least 10 of the 13 to kill (was 11 until the hostile dogfight came on in night change 27: one more of them is off chasing; ORCH 21 Dec 2026)', v[0] === 8 && v[1] === 8 && v[3] >= 10, v.join(' | '));
}
console.log('B. the Envoy can be lost');
{ const { g, J } = mk();
  const a = J(`(() => { stood(); const p = P(); campHurt(C, p, 1e6, null); __tick(5); return [C.result, C.why, campLoseLines(C, C.why).join(' | ')]; })()`);
  check('1 after Hale\'s line her ship at nothing is the mission lost, and the card\'s tip is the guard order', a[0] === 'lost' && /^convoy/.test(a[1]) && /9, then \] to the Envoy, then Enter/.test(a[2]), a.join(' | '));
  const head = J(`(() => { const l = campLoseLines(C, C.why), was = C.m1.lose; C.m1.lose = null; const other = campLoseLines(C, C.why)[0]; C.m1.lose = was; return [l[0], l[l.length - 1], other]; })()`); // night fix 2: the card read "The haulers are lost." over the Envoy's tip
  check('1b the card\'s headline is her own ("The Envoy is lost."), no word of haulers, the tip does not say it twice; a loss that is not hers keeps the campaign\'s words', head[0] === 'The Envoy is lost.' && !/hauler/i.test(head[0] + head[1]) && !/lost/i.test(head[1]) && /^9, then/.test(head[1]) && head[2] !== head[0], head.join(' | '));
  const { J: J2 } = mk();
  const b = J2(`(() => { const p = P(); campHurt(C, p, 1e6, null); __tick(5); return [C.result || '', p.hp >= 1, !C.m1.stood]; })()`);
  check('2 before it she takes the hit and stays (the minute of the burn and the talk is not in his hands)', b[0] === '' && b[1] && b[2], b.join());
  const { J: J3 } = mk('&m2lose=0');
  const c = J3(`(() => { stood(); const p = P(); campHurt(C, p, 1e6, null); __tick(5); return [m2loseOn(C), C.result || '', p.hp >= 1, m2groupsOn(C)]; })()`);
  check('3 ?m2lose=0: she cannot be lost, as before (the groups stay)', c[0] === false && c[1] === '' && c[2] && c[3] === true, c.join());
  check('4 nothing was thrown', g.errors.length === 0, g.errors.slice(0, 2).join(' | '));
}
console.log('C. the switches off: the mission as it was');
{ const { J } = mk('&m2groups=0');
  const a = J(`[m2groupsOn(C), amb().length, waiting().length, !C.m1.grp2, amb().every(u => u.hp <= u.maxHp && !u.grp)]`);
  check('1 ?m2groups=0: the six, none waits', a[0] === false && a[1] === 6 && a[2] === 0 && a[3] && a[4], a.join());
  const { J: J2 } = mk('', false);
  const b = J2(`(() => { const r = [m2groupsOn(C), m2loseOn(C), amb().length, waiting().length]; stood(); const p = P(); campHurt(C, p, 1e6, null); __tick(5); return r.concat([C.result || '', p.hp >= 1]); })()`);
  check('2 a battle at pace 1 (the bots, the pinned suites): the six, and she cannot be lost', b[0] === false && b[1] === false && b[2] === 6 && b[3] === 0 && b[4] === '' && b[5], b.join());
  const f = J(`[CAMP.flags.m2groups, CAMP.flags.m2lose, CAMP.flags.m2hints]`);
  check('3 the three switches are on in the table', f.join() === 'true,true,true', f.join());
}
console.log('D. the hints, and the keys they name');
{ const { g, J } = mk();
  const a = J(`(() => { const pre = m1deployHint(C); stood(); __run(60 * 30, () => !!m1deployHint(C)); const h = m1deployHint(C); return [pre === null, h && h.id, h && h.chips.map(c => c.k + ' ' + c.t).join(', '), hintChipList('m2guard').map(c => c.k + ' ' + c.t).join(', '), Object.keys(M2HINTS.list).every(id => M2HINTS.list[id].every(c => uiText('camp.dep.chip.' + c[1]).split(' ').length <= HINTCHIP.words && !/^camp\\./.test(uiText('camp.dep.chip.' + c[1]))))]; })()`);
  check('1 no hint while the story talks; when the fight is his: 0 Noor (her key since 22 Dec 2026; it was 9), ] to the Envoy, Enter guard her (the chips say the same, three words at most; 23 Dec 2026: the friendly cap is ] again, the backslash still works)', a[0] && a[1] === 'm2guard' && a[2] === '0 Noor, ] to the Envoy, Enter guard her' && a[3] === a[2] && a[4], a.join(' | '));
  const b = J(`(() => { K('Digit0'); let e = null; for (let k = 0; k < 8 && !(e && e.unit === P()); k++) { K('Backslash'); e = campFriKeysAt(C); } const r = K('Enter'), o = sq('noor').order; __tick(2); const h = m1deployHint(C); return [e && e.unit === P(), r.ok, r.say, o && o.type, JSON.stringify(o).indexOf(P().id) >= 0, h === null, C.m1.hint2.done.m2guard === true]; })()`);
  check('2 0, the backslash to the Envoy, Enter: Noor guards her, and the hint is gone', b[0] && b[1] && /Noor/.test(b[2]) && /Envoy/.test(b[2]) && b[4] && b[5] && b[6], b.join(' | '));
  const c = J(`(() => { K('Digit0'); C.frikeys.id = ''; C.fsel = ''; __run(60 * 10, () => !!m1deployHint(C)); const h = m1deployHint(C); C.nav = null; campNumPick(C, 'cruiser'); const r = K('Digit1'); const nav = !!(C.nav && C.nav.on); campNumPick(C, 'cruiser'); __tick(2); return [h && h.id, h && h.chips.map(c => c.k + ' ' + c.t).join(', '), r.ok, nav, C.m1.hint2.done.m2cruiser === true]; })()`);
  check('3 next: Click the cruiser, 1 to the Envoy (she has no key since 22 Dec 2026); and the cruiser clicked then 1 sends her autopilot to the goal, which is the Envoy', c[0] === 'm2cruiser' && c[1] === 'Click the cruiser, 1 to the Envoy' && c[2] && c[3] && c[4], c.join(' | '));
  const d = J(`(() => { const me = C.by[C.cockpit.id], w = waiting(); if (w.length) { me.x = w[0].x + 100; me.y = w[0].y; } __run(60 * 10, () => { const h = m1deployHint(C); return !!h && h.id === 'm2group'; }); const h = m1deployHint(C); K('Digit9'); C.tgt = ''; campTgtCycle(C); const t = C.tgt, r = campWeOrder(C, null, 1, 'key'), o = sq('pim').order; return [h && h.id, h && h.chips.map(c => c.k + ' ' + c.t).join(', '), !!t, r.ok, o && o.type, o && o.target === t]; })()`);
  check('4 a group that waited comes: 9 Pim, Tab nearest enemy, Enter attack it (21 Dec 2026: the enemy key is Tab; the chip said the backslash); and Pim attacks the enemy held', d[0] === 'm2group' && d[1] === '9 Pim, Tab nearest enemy, Enter attack it' && d[2] && d[3] && d[4] === 'attack' && d[5], d.join(' | '));
  const { J: J2 } = mk('&m2hints=0');
  const e = J2(`(() => { stood(); let seen = 0; __run(60 * 20, () => { if (m1deployHint(C)) seen++; return false; }); return [m2hintsOn(C), seen]; })()`);
  check('5 ?m2hints=0: no hint in Mission 2, as before', e[0] === false && e[1] === 0, e.join());
  check('6 nothing was thrown', g.errors.length === 0, g.errors.slice(0, 2).join(' | '));
}
console.log('E. the way from Mission 1, and whole missions flown by the bots');
{ const { J } = mk();
  const a = J(`(() => { const ms = campMissions(1), P = campProgressNew(); const C1 = campNew(1, [], { seed: 1, mission: 0 }); campMissionDone(P, 1, 0, campScore(C1)); return [ms[0].id, ms[1].id, !!ms[1].m2, P.level, P.mission, uiText('camp.m.1.2.title'), C.L.id, !!C.m1.m2]; })()`);
  check('1 Mission 1 won: the save stands on the next mission of level 1, which is the Envoy, and a battle of it is Mission 2\'s story', a[0] === 'escort' && a[1] === 'envoy' && a[2] && a[3] === 1 && a[4] === 1 && a[5] === 'The Envoy' && a[6] === 'envoy' && a[7], a.join());
  const w = m2botPlay(1, 'good');
  check('2 the good player, with the night\'s keys, wins it: Noor guards the Envoy, the cruiser goes to her, Pim is sent at the enemy held, three groups are counted down', w.result === 'won' && /Noor: guard Envoy/.test(w.guard) && /click,1@\d+ 0,backslash,Enter@\d+$/.test(w.keys.split(' ').slice(0, 2).join(' ')) && w.attacks >= 1 && w.groups.split(' ').length === 3 && /!$/.test(w.groups) && w.made === 18 && w.most === 14 && w.errors.length === 0, JSON.stringify(w));
  const l = m2botPlay(1, 'careless', { tune: 'M2LOSE.floor = 0.1;' });
  check('3 pressing nothing, with her hull made up to a tenth only: the Envoy is lost and the mission with her', l.result === 'lost' && /^convoy/.test(l.why) && l.errors.length === 0, JSON.stringify(l));
}
console.log(`M2NIGHT ${failed ? 'FAIL' : 'OK'} (${failed ? failed + ' of ' : ''}${n})`); process.exit(failed ? 1 : 0);
