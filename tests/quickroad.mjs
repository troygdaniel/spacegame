// smoke: the road to the fight is quick (Troy, 22 Dec 2026): until the first hostile is near her an escorted ship flies twice her own speed and the waits between the opening's scenes are shorter, then everything is as it was; no scene starts before the one before it has ended and the ambush never comes over a scene; Mission 1's first contact and Mission 2's road to the ambush come sooner; ?quickroad=0 is her own speed and the old waits, the battle ship for ship
// The rule is src/campquickroad.js (campQuickRoadOn, campQuickRoadK, campQuickRoadGap, campQuickRoadDone), asked by src/campaign.js campConvoyAI, src/campconvoy.js campConvoyStep and src/m1flow.js m1flowDue;
// the numbers are CAMP.quickroad (k, gap, near, slow, ease); the switch is CAMP.flags.quickroad.
// Run: node tests/quickroad.mjs   (exit code 1 on a failed check; about 2 minutes: Mission 1 and Mission 2 are each flown twice by the mission bots)
import { nodeGame } from './nodegame.mjs';
import { m1deployPlay } from '../tools/m1deploy-bot.mjs';
import { m2botPlay } from '../tools/m2bot.mjs';

let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(detail).slice(0, 900) + ')' : ''}`); } };
const near = (a, b, eps = 1e-6) => Math.abs(a - b) <= eps;
function mk(quickroad = 'table', addr = '?preview=1') {
  const g = nodeGame({ m1story: 'table', quickroad, store: new Map() });
  const J = e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`));
  g.run(`{ location = { search: '${addr}', pathname: '/night-all/index.html' }; CAMP.flags.m1deploy = false;
    const C = window.C = campNew(1, [], { seed: 3, mission: 0 }); campCockpitStartPilot(C);
    window.T = () => C.ships.find(u => u.kind === 'freighter' && u.hp > 0); window.sp = () => { const f = T(); return Math.round(Math.hypot(f.vx, f.vy) * 100) / 100; };
    window.tick = k => { for (let i = 0; i < k; i++) campStep(C, 1 / 60); C.events.length = 0; }; }`);
  return { g, J };
}
const on = mk('table'), off = mk(false), addr = mk('table', '?preview=1&quickroad=0'), K = on.J('CAMP.quickroad');

console.log('A. the numbers and the switch');
check('1 the table: twice her speed, about a third of a wait, first contact at 1500 px, her own speed again from 3600 px, eased back over 3 s', K.k === 2 && K.gap > 0 && K.gap < 1 && K.near === 1500 && K.slow === 3600 && K.ease === 3, JSON.stringify(K));
check('2 ON in the table, and the rule says so; ?quickroad=0 turns it off with the flag still on; the harness with no word of it has the flag off', on.J('[CAMP.flags.quickroad, campQuickRoadOn()]').join() === 'true,true' && addr.J('[CAMP.flags.quickroad, campQuickRoadOn()]').join() === 'true,false' && off.J('[CAMP.flags.quickroad, campQuickRoadOn()]').join() === 'false,false' && nodeGame({ store: new Map() }).run('CAMP.flags.quickroad') === false);

console.log('B. her speed: mission 1.1, the transport on her road');
{ const { g, J } = on;
  g.run('tick(600)');
  const v0 = J('T().vmax'), s0 = J('sp()');
  check('3 before any hostile is near she flies twice her own speed; her speed NUMBER is not written', near(s0, 2 * v0, 0.01) && J('campQuickRoadDone(C)') === null && near(J('campQuickRoadK(C, T())'), 2) && J('campQuickRoadGap(C)') === K.gap, JSON.stringify([s0, v0]));
  check('4 with the switch off, and with ?quickroad=0, she flies her own speed and the waits are whole', (off.g.run('tick(600)'), near(off.J('sp()'), off.J('T().vmax'), 0.01)) && off.J('campQuickRoadK(C, T())') === 1 && off.J('campQuickRoadGap(C)') === 1 && (addr.g.run('tick(600)'), near(addr.J('sp()'), addr.J('T().vmax'), 0.01)) && addr.J('campQuickRoadGap(C)') === 1);
  check('5 the two off are the same battle ship for ship, and she has flown little more than half as far as with it on (she speeds up from the bay)', JSON.stringify(off.J('C.ships.map(u => [u.id, u.hp, u.x, u.y])')) === JSON.stringify(addr.J('C.ships.map(u => [u.id, u.hp, u.x, u.y])')) && J('campLane(C, T().cid)') / off.J('campLane(C, T().cid)') > 1.6 && J('campLane(C, T().cid)') / off.J('campLane(C, T().cid)') < 2.1, JSON.stringify([J('campLane(C, T().cid)'), off.J('campLane(C, T().cid)')]));
  g.run(`{ const f = T(); window.far = campSpawn(C, 'skiff', f.x + 4000, f.y); far.hold = true; far.hp = far.maxHp = 1e6; tick(1); }`);
  check('6 a hostile 4000 px off is not contact', J('campQuickRoadDone(C)') === null && near(J('sp()'), 2 * v0, 0.01));
  g.run(`{ const f = T(); window.hid = campSpawn(C, 'skiff', f.x + 600, f.y + 900); hid.farContact = true; hid.hold = true; tick(1); }`);
  check('7 nor is one the story still hides (far contact), however near', J('campQuickRoadDone(C)') === null);
  g.run(`{ hid.hp = 0; const f = T(); far.x = f.x + 1400; far.y = f.y; far.vx = far.vy = 0; window.t0 = C.t; tick(1); }`);
  check('8 a hostile within 1500 px of her: first contact, at that tick; the waits are whole again at once', J('campQuickRoadDone(C)') !== null && J('campQuickRoadDone(C) >= t0') && J('campQuickRoadGap(C)') === 1);
  const mid = (g.run('tick(90)'), J('sp()')), end = (g.run('tick(100)'), J('sp()'));
  check('9 she comes back to her own speed over 3 s (not at once), and stays there', mid < 2 * v0 - 1 && mid > v0 + 1 && near(end, v0, 0.01), JSON.stringify([mid, end, v0]));
  g.run(`{ far.hp = 0; C.ships = C.ships.filter(u => u.hp > 0); tick(600); }`);
  check('10 the hostile gone: it is not quick again (first contact is once a battle)', near(J('sp()'), v0, 0.01) && J('campQuickRoadK(C, T())') === 1);
  const slow = mk('table'); slow.g.run(`{ tick(600); const f = T(); window.far = campSpawn(C, 'skiff', f.x + 3000, f.y); far.hold = true; far.hp = far.maxHp = 1e6; tick(240); }`);
  check('10b a hostile 3000 px off (inside 3600, where her escorts go for it): she is back at her own speed, so they stay beside her; it is not first contact yet, so the waits are still short', near(slow.J('sp()'), slow.J('T().vmax'), 0.01) && slow.J('campQuickRoadDone(C)') === null && slow.J('campQuickRoadGap(C)') === K.gap, slow.J('[sp(), T().vmax, campQuickRoadGap(C)]'));
  const hit = mk('table'); hit.g.run(`{ tick(300); campHurt(C, T(), 1, ''); tick(1); }`);
  check('11 a hit on her is first contact too', hit.J('campQuickRoadDone(C)') !== null);
  const ord = mk('table'); ord.g.run(`{ tick(300); const f = T(); f.cord = 'run'; tick(300); }`);
  check('12 under an order (Run for it) she takes the order\'s share of the quick speed, and a held ship still stops', near(ord.J('sp()'), 2 * ord.J('T().vmax') * ord.J('CAMP.convoyOrders.run'), 0.5) && (ord.g.run(`{ T().cord = 'hold'; tick(300); }`), ord.J('sp()') === 0), ord.J('sp()'));
}

console.log('C. Mission 1 on the play page: the way to the first fight');
const PRE = `X = { sc: [], raid: null, over: '', v0: 0, v1: 0, sp: [] }; let scWas = '';`;
const EACH = `{ const id = C.m1scene && !C.m1scene.done ? C.m1scene.id : ''; if (id !== scWas) { X.sc.push([id || '-', Math.round(C.t / 100) / 10]); scWas = id; }
  const D = C.m1.dep || {}, f = C.by['freighter-t1']; if (X.raid == null && D.raidAt != null) { X.raid = Math.round(D.raidAt / 100) / 10; X.over = id; }
  if (f && X.raid == null && C.t > 5000) { const v = Math.hypot(f.vx, f.vy); if (v > X.v0) X.v0 = v; } if (f && Math.abs(C.t - 30000) < 9) X.v1 = f.vmax; }`;
const m1 = quick => m1deployPlay(1, 'good', { page: true, duel: true, tough: true, hard: true, restless: true, wary: true, quick, pre: PRE, each: EACH });
{ const a = m1(false), b = m1(true), at = (r, id) => (r.x.sc.find(s => s[0] === id) || [0, -1])[1], order = r => r.x.sc.filter(s => s[0] !== '-').map(s => s[0]).slice(0, 4).join();
  console.log(`     first contact (the ambush comes): ${a.x.raid} s before, ${b.x.raid} s now; the scenes begin at ${JSON.stringify(b.x.sc.slice(0, 8))}`);
  check('13 as it was, the ambush comes about 84 s in; now at least 12 s sooner', a.x.raid > 80 && a.x.raid < 88 && b.x.raid <= a.x.raid - 12, JSON.stringify([a.x.raid, b.x.raid]));
  check('14 the same scenes in the same order (launch, the road, the miner, the ambush), each begun only after the one before it had ended: no line is cut or talked over', order(a) === 'launch,road,miner,ambush' && order(b) === order(a) && b.x.sc.every((s, i) => i === 0 || s[1] >= b.x.sc[i - 1][1]) && b.x.sc.slice(0, 8).every((s, i) => (i % 2 === 0) === (s[0] !== '-')), JSON.stringify(b.x.sc.slice(0, 8)));
  const len = (r, i) => r.x.sc[2 * i + 1][1] - r.x.sc[2 * i][1];
  check('15 each of the first three scenes is as long as it was, to the tenth of a second', [0, 1, 2].every(i => near(len(a, i), len(b, i), 0.11)), JSON.stringify([[0, 1, 2].map(i => len(a, i)), [0, 1, 2].map(i => len(b, i))]));
  check('16 the ambush comes with no scene on stage, in both', a.x.over === '' && b.x.over === '');
  check('17 before it the transport flew twice the speed she had (her speed number is the same in both)', near(b.x.v0, 2 * a.x.v0, 0.5) && a.x.v1 === b.x.v1 && a.x.v0 > 0, JSON.stringify([a.x.v0, b.x.v0, a.x.v1, b.x.v1]));
  check('18 the good player still wins this seed with it on', b.result === 'won', b.result + ' ' + b.why);
}

console.log('D. Mission 2 on the play page: the President\'s road to the ambush');
{ const PAGE2 = { tough: true, hard: true, restless: true, wary: true, harder: true, press: true };   // the page's battle (the pirates as his equals, the hard fight, restless, wary, the harder hits, the press), without and with the quick road
  const a = m2botPlay(1, 'good', PAGE2), b = m2botPlay(1, 'good', Object.assign({ quick: true }, PAGE2));
  const at = (r, id) => { const m = new RegExp('(?:^| )' + id + '@(\\d+)').exec(r.scenes); return m ? +m[1] : -1; };
  console.log(`     before: ${a.scenes}\n     now:    ${b.scenes}`);
  check('19 her road from "leaves" to the mayday is at least 15 s shorter, and the first raid (first contact: 59 s) comes at least 6 s sooner', at(a, 'mayday') - at(a, 'leaves') - (at(b, 'mayday') - at(b, 'leaves')) >= 15 && at(a, 'raid') === 59 && at(b, 'raid') <= at(a, 'raid') - 6, JSON.stringify([at(a, 'leaves'), at(a, 'mayday'), at(b, 'leaves'), at(b, 'mayday')]));
  check('20 the same scenes in the same order, and no error', a.scenes.replace(/@\d+/g, '') === b.scenes.replace(/@\d+/g, '') && !b.errors.length, b.errors.join());
  check('21 the good player still wins this seed with it on', b.result === 'won', b.result + ' ' + b.why);
}

console.log(failed ? `\n${failed} of ${n} checks FAILED` : `\nall ${n} checks passed`);
process.exit(failed ? 1 : 0);
