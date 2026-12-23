// smoke: the bay's countdown (src/campbaycount.js): aboard the cruiser the docking panel's line counts the seconds down from the battle's own clocks (landing, the crew's turn-round, the lift out), the number shown matches the real time left at every tick and is gone the tick he is ready or away; nothing timed shows how to launch; the repair that holds him keeps its own counted line; ?baycount=0 is the panel as it was
// Troy, 22 Dec 2026: "while "in the bay" .. a countdown would be good". Run: node tests/baycount.mjs   (exit code 1 on a failed check). The real rules (campStep at 60 a second) on the lane's mission 1.1.
import { readFileSync } from 'node:fs';
import { nodeGame } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(typeof detail === 'string' ? detail : JSON.stringify(detail)).slice(0, 900) + ')' : ''}`); } };
const src = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
function mk(addr = '?preview=1', opts = {}, tune = '') {
  const g = nodeGame(Object.assign({ m1story: 'table', store: new Map() }, opts));
  const J = e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`));
  g.run(`{ location = { search: '${addr}', pathname: '/night-all/index.html' }; CAMP.cockpit.fleetq = 1; CAMP.flags.m1deploy = false; CAMP.flags.dockone = true; ${tune}
    const C = window.C = campNew(1, [], { seed: 3, mission: 0 }); campCockpitStartPilot(C);
    window.__tick = k => { for (let i = 0; i < k; i++) campStep(C, 1 / 60); };
    window.St = () => campDock0State(C); window.K = code => campDock0KeyCode(C, code); window.Fl = () => campCockpitFlown(C);
    window.until = (f, max) => { let i = 0; for (; i < max && !f(); i++) __tick(1); return i; };
    __tick(360); window.c = C.carrier;
    window.calm = () => { C.ships.filter(u => u.team === 'alien').forEach(u => { u.hp = 0; }); C.waves.forEach(w => { w.at = 1e12; }); };
    window.far = d => { const f = Fl(); f.x = c.x + d; f.y = c.y + 60; f.vx = c.vx || 0; f.vy = c.vy || 0; };
    // dock, and write down every tick aboard: the clock, the state, what the countdown says; done(): the moment the counted thing is over
    window.ride = (done, max) => { const log = []; far(700); K('Digit0'); until(() => St() === 'landing', 3600); let i = 0; for (; i < max; i++) { const M = campBayCount(C), P = campDock0Panel(C); log.push({ t: C.t, st: St(), id: M ? M.id : '', ms: M ? M.ms : 0, secs: M ? M.secs : 0, free: M ? M.free : null, hint: P ? P.hint : '' }); if (done()) break; __tick(1); } return log; };
    window.ready = () => St() === 'deck' && C.dock0.svc === ''; }`);
  return { g, J, run: s => g.run(`{ ${s} }`) };
}
// the number against the real clock: at every tick the ms shown is the ms really left until `end` (the last row's clock), within a few ticks (each change of stage takes the step one tick)
const fits = (log, id, slack = 150) => { const end = log[log.length - 1].t, rows = log.slice(0, -1).filter(r => r.id === id); const worst = rows.reduce((a, r) => Math.max(a, Math.abs(r.ms - (end - r.t))), 0); return { ok: rows.length > 0 && worst <= slack, worst: Math.round(worst), rows: rows.length }; };
const falls = (log, id) => { const s = log.filter(r => r.id === id).map(r => r.secs); return s.length > 0 && s.every((v, i) => !i || v === s[i - 1] || v === s[i - 1] - 1) && s[s.length - 1] === 1; };

console.log('A. the switch');
{ const { J } = mk();
  check('1 on in the table and on the page; ?baycount=0 turns it off', J('[CAMP.flags.baycount, campBayCountOn()]').join() === 'true,true' && mk('?preview=1&baycount=0').J('campBayCountOn()') === false);
  check('2 in flight nothing is counted', J('[campBayCount(C), campBayCountLine(C)]').join('|') === '|');
}
console.log('B. hurt, with ore: landing, the turn-round, ready');
{ const { g, J, run } = mk();
  run('calm(); C.ore = 500; Fl().hp = Fl().maxHp * 0.4; window.__log = ride(ready, 3600);');
  const log = J('__log'), f = fits(log, 'ready'), last = log[log.length - 1];
  check('1 the stages he went through: landing, the deck, the lift, the hangar, the lift, the deck', log.map(r => r.st).filter((s, i, a) => !i || s !== a[i - 1]).join('>') === 'landing>deck>lowering>hangar>raising>deck');
  check('2 a number is shown on EVERY tick from the landing until he is ready, and none on the tick he is', log.slice(0, -1).every(r => r.id === 'ready' && r.secs >= 1) && last.id === '' && last.secs === 0, log.filter(r => !r.id).length);
  check('3 the number is the real time left, at every tick (within 150 ms: the step takes a tick at each change of stage)', f.ok, f);
  check('4 it starts at the clocks\' own sum (landing 0.9 + deck 0.35 + lift 1.1 + two checks 0.45 + lift 1.1 = 4.35 s: "5 s") and falls a second at a time to 1', log[0].ms === J('CAMPDOCK0.landMs + CAMPDOCK0.readyMs + 2 * CAMPDOCK0.sinkMs + 2 * CAMPDOCK0.stepMs') && log[0].secs === 5 && falls(log, 'ready'), [log[0].ms, log[0].secs]);
  check('5 the words: while landing he cannot leave ("Ready in 5 s"); after it the line says he can ("Ready in 3 s   0 or Up: launch now")', log[0].hint === 'Ready in 5 s' && log.some(r => r.hint === 'Ready in 3 s   0 or Up: launch now') && log.filter(r => r.st !== 'landing' && r.id).every(r => r.free === true && /^Ready in \d s {3}0 or Up: launch now$/.test(r.hint)), log.filter((r, i) => i % 40 === 0).map(r => r.hint));
  check('6 nothing timed: the deck, ready, shows how to launch and no number', last.hint === '0 or Up: launch' && J('[campBayCount(C), campDock0Panel(C).hint]').join('|') === '|0 or Up: launch');
  check('7 the panel redraws as the number changes (its key holds the line)', /key = M\.key \+ '\|' \+ M\.hint/.test(src('src/campdock0draw.js')));
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}
console.log('C. whole and full: only the landing is timed');
{ const { g, J, run } = mk();
  run('calm(); C.ore = 500; C.missiles = Math.min(C.magazine | 0, CAMP.missile.max); if (C.cockpit.lock) C.cockpit.lock.ch = 24; window.__log = ride(() => St() === "deck", 3600);');
  const log = J('__log'), f = fits(log, 'land', 40), last = log[log.length - 1];
  check('1 "Landing: 1 s" for the 0.9 s of it, the real time left at every tick, then how to launch', J('C.dock0.svc') === '' && f.ok && log.slice(0, -1).every(r => r.hint === 'Landing: 1 s') && last.hint === '0 or Up: launch' && last.id === '', [f, log[0], last]);
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}
console.log('D. no ore to spare: the slow checks are counted as they will really run');
{ const { g, J, run } = mk();
  run('calm(); C.ore = 0; Fl().hp = Fl().maxHp * 0.4; window.__log = ride(ready, 3600);');
  const log = J('__log'), f = fits(log, 'ready');
  check('1 the turn-round is the slow one (two checks of 8 s), the number says so from the landing on, and it is the real time left at every tick', J('C.dock0.paid') !== true && log[0].ms === J('CAMPDOCK0.landMs + CAMPDOCK0.readyMs + 2 * CAMPDOCK0.sinkMs + campRepairMs(false)') && log[0].secs === 20 && f.ok && falls(log, 'ready'), [log[0].ms, log[0].secs, f, J('C.dock0.paid')]);
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}
console.log('E. leaving: the lift out');
{ const { g, J, run } = mk();
  run('calm(); C.ore = 500; Fl().hp = Fl().maxHp * 0.4; far(700); K("Digit0"); until(() => St() === "hangar", 3600); __tick(3); window.__r = K("Digit0"); window.__log = []; for (let i = 0; i < 600; i++) { const M = campBayCount(C), P = campDock0Panel(C); __log.push({ t: C.t, st: St(), id: M ? M.id : "", ms: M ? M.ms : 0, secs: M ? M.secs : 0, hint: P ? P.hint : "" }); if (St() === "out") break; __tick(1); }');
  const log = J('__log'), f = fits(log, 'launch', 60), last = log[log.length - 1];
  check('1 0 in the hangar: he comes up and goes; "Launch in 2 s", then 1, the real time left until he is off the deck, and nothing once he is', J('__r.ok') === true && log[0].st === 'raising' && log[0].hint === 'Launch in 2 s' && f.ok && falls(log, 'launch') && last.st === 'out' && last.id === '', [f, log[0], last]);
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}
console.log('F. the repair that holds him keeps its own counted line');
{ const { g, J, run } = mk('?preview=1', { slowmend: 'table' });
  run('calm(); C.ore = 500; Fl().hp = Fl().maxHp * 0.5; far(700); K("Digit0"); until(() => campDock0FixHolds(C), 3600); __tick(3);');
  check('1 held below for his hull: the line is the repair\'s own ("Repairing your fighter: n s"), counted by the game already; this file adds nothing', J('campSlowMendOn()') === true && /^Repairing your fighter: \d+ s$/.test(J('campDock0Panel(C).hint')) && J('campBayCount(C)') === null, J('campDock0Panel(C).hint'));
  run('window.__a = campDock0FixWait(C); until(() => !campDock0FixHolds(C), 3600); __tick(2); window.__M = campBayCount(C); window.__log = []; for (let i = 0; i < 600; i++) { const M = campBayCount(C); __log.push({ t: C.t, st: St(), id: M ? M.id : "", ms: M ? M.ms : 0, secs: M ? M.secs : 0 }); if (ready()) break; __tick(1); }');
  const log = J('__log'), f = fits(log, 'ready', 60);
  check('2 released: the lift up is counted ("Ready in 2 s" then 1) until he is on the deck', J('__a') >= 7 && f.ok && falls(log, 'ready') && log[log.length - 1].id === '', [J('__a'), f, log[0]]);
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}
console.log('G. off: the panel as it was');
{ const { g, J, run } = mk('?preview=1&baycount=0');
  run('calm(); C.ore = 500; Fl().hp = Fl().maxHp * 0.4; window.__log = ride(ready, 3600);');
  const hints = [...new Set(J('__log').map(r => r.hint))];
  check('1 ?baycount=0: no number anywhere; the lines of before ("Landing on the flight deck", "0 or Up: launch")', J('__log').every(r => r.id === '') && hints.join('|') === 'Landing on the flight deck|0 or Up: launch', hints);
  check('2 the old menu way (?dockone=0) is not counted: the countdown is the one button way\'s only', J('(() => { CAMP.flags.dockone = false; const r = campBayCountOn() || true; const m = campBayCount(C); CAMP.flags.dockone = true; return m; })()') === null && /!campDock0One\(C\)\) return null/.test(src('src/campbaycount.js')));
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}
console.log('H. the words and the wiring');
check('the clocks are read from the game\'s tables, never copied: no number of ms is written in the file (but the 1000 that makes seconds of them)', !/\b\d{3,5}\b/.test(src('src/campbaycount.js').split('\n').filter(l => !/^\s*\/\//.test(l)).join('\n').replace('ms / 1000', '')));
check('the four lines are content strings with a silent voice rule, and the file is on the page before the panel is drawn', ['baycount.land', 'baycount.ready', 'baycount.ready.free', 'baycount.launch'].every(k => src('content/text/baycount.md').includes('| ' + k + ' |') && src('src/contenttables.js').includes("'" + k + "'")) && /\{ re: \/\^baycount\\\.\//.test(src('src/voicepack.js')) && src('index.html').includes('src="src/campbaycount.js"'));
console.log(failed ? `\nBAY COUNT FAIL (${failed} of ${n})` : `\nBAY COUNT PASS (${n} checks)`);
process.exit(failed ? 1 : 0);
