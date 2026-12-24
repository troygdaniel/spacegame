// smoke: the wing's shields come back more slowly (Troy, 22 Dec 2026: "slow it to wait 5 seconds, fill in 6"): with the switch on a fighter's shield waits 5 s after the last hit and fills from empty in 6 s (2.5 a second), for the fighter he flies and the pilots' alike; off (the flag, ?slowshield=0) it is 4 s and 5 a second as before; the size and the deck's top-up are not changed
// A SIM NUMBER (src/campfshield.js, CAMP.slowshield). Run: node tests/slowshield.mjs   (exit code 1 on a failed check). The real rules (campStep at 60 a second).
import { readFileSync } from 'node:fs';
import { nodeGame, NODEGAME_PAGE } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(typeof detail === 'string' ? detail : JSON.stringify(detail)).slice(0, 900) + ')' : ''}`); } };
const src = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const mk = (slowshield, search = '?lab=1&preview=1') => { const g = nodeGame(Object.assign({}, NODEGAME_PAGE, { store: new Map(), slowshield }));
  const J = e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`));
  g.run(`{ location = { search: '${search}', pathname: '/play/index.html' }; campLabEnsure(); window.C = campNew('lab', [], { seed: 5 }); campCockpitStartPilot(C); for (let i = 0; i < 120; i++) campStep(C, 1 / 60); C.events.length = 0;
    window.me = campCockpitFlown(C); window.wing = C.ships.find(u => u.team === 'earth' && u.kind === 'fighter' && u.hp > 0 && !u.docked && u !== me);
    // the shield knocked to nothing by a real hit, then the seconds until it first rises and until it is full
    window.times = u => { const mx = campFShieldMax(C, u), left = campFShieldHurt(C, u, mx + 0.001), t0 = C.t;   // (mx: the size of THIS fighter's shield; his is CAMP.fshield.flownK times the table's since 23 Dec 2026, tests/haleshield.mjs)
      let rise = -1, full = -1; for (let i = 0; i < 60 * 20 && full < 0; i++) { campStep(C, 1 / 60); C.events.length = 0; if (rise < 0 && u.fsh > 0) rise = (C.t - t0) / 1000; if (u.fsh >= mx) full = (C.t - t0) / 1000; } return { left, rise, full, hp: u.hp }; }; }`);
  return { g, J }; };
const near = (a, b, e = 0.06) => Math.abs(a - b) <= e;
{ const { g, J } = mk('table');
  check('1 ON in the table: wait 5 s, fill in 6 s; the shield\'s size and the table\'s old numbers stand (15 points; 4 s and 5 a second are what the switch-off game uses)', J('[CAMP.flags.slowshield, campFShieldSlowOn(), CAMP.slowshield.delay, CAMP.slowshield.fill, CAMP.fshield.max, CAMP.fshield.delay, CAMP.fshield.rate]').join() === 'true,true,5,6,15,4,5');
  check('2 so it fills at 2.5 a second (15 points in 6 s), after 5 s', J('[campFShieldDelay(), campFShieldRate()]').join() === '5,2.5');
  const a = J('times(me)'), b = J('times(wing)');
  check('3 THE FIGHTER HE FLIES, in the real battle: knocked to nothing, the shield first rises 5 s after the hit and is full 6 s after that', J('campFShieldOn(C, me)') === true && near(a.rise, 5) && near(a.full, 11), a);
  check('4 ONE RULE FOR THE WING: a pilot\'s fighter the same (5 s, then 6 s)', J('!!wing && campFShieldOn(C, wing)') === true && near(b.rise, 5) && near(b.full, 11), b);
  check('5 a hit while it waits starts the wait again; a hit while it fills stops it for 5 s', J(`(() => { const run = s => { for (let i = 0; i < 60 * s; i++) { campStep(C, 1 / 60); C.events.length = 0; } }; campFShieldHurt(C, me, 99); run(3); campFShieldHurt(C, me, 0.001); run(4); const a = me.fsh; run(1.5); const b = me.fsh; campFShieldHurt(C, me, 0.5); const c = me.fsh; run(4.5); const d = me.fsh; run(1); return [a === 0, b > 0 && b < 3 * campFShieldK(C, me), d === c, me.fsh > d]; })()`).join() === 'true,true,true,true');
  check('6 not changed: the top-up on the flight deck is 5 times the table\'s rate with no wait, as before', J('(() => { me.fsh = 0; return campDock0DeckBenefit(C, me, 0.1); })()') === J('CAMP.fshield.rate * CAMPDOCK0.deck.shield * 0.1') && /was \+ K\.rate \* CAMPDOCK0\.deck\.shield \* dt/.test(src('src/campdock0.js')));
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}
{ const off = mk(false), a = off.J('times(me)'), b = off.J('times(wing)');
  check('7 OFF (the flag): 4 s, then 3 s to full, for both, as before', off.J('[campFShieldSlowOn(), campFShieldDelay(), campFShieldRate()]').join() === 'false,4,5' && near(a.rise, 4) && near(a.full, 7) && near(b.rise, 4) && near(b.full, 7), [a, b]);
  const addr = mk('table', '?lab=1&preview=1&slowshield=0'), c = addr.J('times(me)');
  check('8 OFF (?slowshield=0 in the address): the same 4 s and 3 s', addr.J('[CAMP.flags.slowshield, campFShieldSlowOn()]').join() === 'true,false' && near(c.rise, 4) && near(c.full, 7), c);
  check('9 a node test that has no word of it has it off (its fights were measured with the old numbers)', nodeGame({ store: new Map() }).run('campFShieldSlowOn()') === false && /slowshield !== 'table'/.test(src('tests/nodegame.mjs')));
}
check('10 the two readers of the wait and the rate in flight ask the one place: the refill step, and Mission 1\'s wait beside the cruiser', /campFShieldDelay\(\) \* 1000\) u\.fsh = Math\.min\(mx, u\.fsh \+ campFShieldRate\(C, u\) \* dt\)/.test(src('src/campfshield.js')) && /campFShieldDelay\(\)/.test(src('src/m1deploy.js')));
console.log(failed ? `\nSLOW SHIELD FAIL (${failed} of ${n})` : `\nSLOW SHIELD PASS (${n} checks)`);
process.exit(failed ? 1 : 0);
