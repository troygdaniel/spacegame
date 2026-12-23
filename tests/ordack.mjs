// smoke: order confirmations (Troy, 19 Dec 2026; src/campordack.js, switch CAMP.flags.ordack): the pilot who took an order of the number keys, of Enter on a friendly or of a right click says a short line of his own on the fight radio (what he guards, that he attacks, that he is on his way), the wing's plain Copy that is held back for it, and a thin line runs from each ordered ship to what it guards or attacks for a few seconds; off: none of it
// Run: node tests/ordack.mjs   (exit code 1 on a failed check)
import { nodeGame } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(detail).slice(0, 700) + ')' : ''}`); } };
function mk(addr = '?preview=1&chatter=1&fightradio=1') {
  const g = nodeGame({ m1story: 'table', store: new Map() });
  const J = e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`));
  g.run(`{ location = { search: '${addr}', pathname: '/night-all/index.html' }; CAMP.cockpit.fleetq = 1;
    campFleetQInstall(false); campWeInstall(false); campNumKeysInstall(false); campFriKeysInstall(false);
    const C = window.C = campNew(1, [], { seed: 3, mission: 0 }); campCockpitStartPilot(C);
    window.R = campFrNew();
    window.__tick = k => { for (let i = 0; i < k; i++) { campStep(C, 1 / 60); C.events.forEach(e => campOrdAckHear(R, C, e)); C.events.length = 0; campFrTick(R, C, 0); } };
    __tick(360); window.F = campCockpitFlown(C); window.c = C.carrier;
    window.P = sq => C.ships.find(u => u.team === 'earth' && u.kind === 'fighter' && u.squad === sq && u.hp > 0 && !u.docked);
    window.D = d => campNumKey(C, 'Digit' + d, false); window.CRU = () => campNumPick(C, 'cruiser'); /* (8 9 0 are Hale, Pim, Noor since 22 Dec 2026; the cruiser has no key, a click picks her: this same pick) */ window.K = (code, shift) => campFriKey(C, code, false, !!shift);
    window.heard = () => R.log.map(l => l.who + ':' + l.call + ':' + l.text); }`);
  return { g, J };
}
console.log('A. what an order means');
{ const { J } = mk();
  check('1 on in the table; every pilot has two lines for each answer, of two to five words, with no digit and no placeholder; Noor never shouts and Pim always does', J(`(() => { const bad = []; ['noor', 'pim'].forEach(w => CAMPORDACK.calls.forEach(c => { const p = campFrPool(w, c, ''); if (p.length < 2) bad.push(w + c); p.forEach(k => { const t = uiText(k), n = t.trim().split(/\\s+/).length; if (n < 2 || n > 5 || /[\\d{}]/.test(t) || (w === 'pim') !== /!/.test(t)) bad.push(k); }); })); return [CAMP.flags.ordack, campOrdAckOn(), bad.join(' ')]; })()`).join() === 'true,true,');
  const m = J(`(() => { const w = campFriKeysList(C).filter(e => !e.own).map(e => e.unit), miner = w.find(u => u.kind === 'miner'), fr = w.find(u => u.kind === 'freighter'), py = P('yellow');
    const call = (verb, target, what) => { const A = campOrdAckCall(C, { type: 'numord', ids: [py.id], verb, target: target || '', what: what || '', x: 5, y: 6 }); return A ? A.call + '>' + A.verb + '>' + (A.target === (target || (verb === 'guard' ? c.id : ''))) : 'none'; };
    return [miner ? call('guard', miner.id) : 'ackminer>guard>true', fr ? call('guard', fr.id) : 'acktransport>guard>true', call('guard', '', 'cruiser'), call('guard', F.id), call('guard', P('green').id), call('go', ''), call('hold', ''), call('dock', ''), call('guard', 'nobody-9')]; })()`);
  check('2 the answer fits the order: the miner, the transport, the cruiser, Hale, another ship, a place; a dock or a ship that is gone has none', m.join() === 'ackminer>guard>true,acktransport>guard>true,ackcruiser>guard>true,ackhale>guard>true,ackfriend>guard>true,ackgo>go>true,ackgo>go>true,none,none', m.join());
  check('3 a right click\'s order is read too (a pilot\'s, Hale\'s, the cruiser\'s), and an attack', J(`(() => { const foe = campSpawn(C, 'raider', F.x + 900, F.y), py = P('yellow'); const a = campOrdAckCall(C, { type: 'clickord', who: 'pilot', id: py.id, stage: 'give', verb: 'attack', target: foe.id }), b = campOrdAckCall(C, { type: 'clickord', who: 'hale', stage: 'give', verb: 'guard', target: c.id }), d = campOrdAckCall(C, { type: 'clickord', who: 'cruiser', stage: 'give', verb: 'go', target: '' }), e = campOrdAckCall(C, { type: 'clickord', who: 'hale', stage: 'end' }); foe.hp = 0; return [a.call, a.ids[0] === py.id, b.call, b.ids[0] === F.id, d.call, d.ids[0] === c.id, e]; })()`).join() === 'ackattack,true,ackcruiser,true,ackgo,true,');
  check('4 the line is whole, then fades over its last part, then is gone', J(`[campOrdAckAlpha(0), campOrdAckAlpha(CAMPORDACK.ms - CAMPORDACK.fade), campOrdAckAlpha(CAMPORDACK.ms - CAMPORDACK.fade / 2), campOrdAckAlpha(CAMPORDACK.ms), campOrdAckAlpha(-1)]`).join() === '1,1,0.5,0,0');
}
console.log('B. said, in the game');
{ const { J } = mk();
  const a = J(`(() => { D(9); K('Backslash', true); const w = campFriKeysAt(C).unit, r = K('Enter'); const mute = [campOrdAckMutes(C)]; __tick(60); mute.push(campOrdAckMutes(C)); const h = heard(); __tick(120); mute.push(campOrdAckMutes(C)); return [r.ok, w.kind, h.length, h[0] || '', mute.join('/')]; })()`);
  check('1 9, Shift+backslash (from nothing: the farthest ship you protect; it was [), Enter: Pim says he has it, within a second, and Copy that is held back meanwhile', a[0] && a[2] === 1 && new RegExp('^pim:' + (a[1] === 'miner' ? 'ackminer' : a[1] === 'freighter' ? 'acktransport' : 'ackfriend') + ':').test(a[3]) && /!/.test(a[3]) && a[4] === 'true/true/false', a.join());
  const b = J(`(() => { D(9); R.log.length = 0; const r = D(2); __tick(150); const h = heard(); R.log.length = 0; D(0); D(3); __tick(150); return [r.who, h.join(' + '), heard().join(' + ')]; })()`);
  check('2 nobody picked, 2: one of the two says he guards the cruiser; 0 then 3: Noor says she is coming to Hale', b[0] === '' && /^(pim|noor):ackcruiser:/.test(b[1]) && b[1].indexOf(' + ') < 0 && /^noor:ackhale:/.test(b[2]), b.join(' / '));
  const d = J(`(() => { R.log.length = 0; D(3); __tick(150); const one = heard().length; D(0); CAMPNUMKEYS.haleAuto = true; D(8); D(2); CAMPNUMKEYS.haleAuto = false; __tick(150); return [one, heard().length, R.dropped >= 0]; })()`);
  check('3 the same order again is answered again; Hale\'s own order (8 then 2) is not spoken: he is the player', d[0] === 1 && d[1] === 1, d.join());
}
console.log('C. the line, and off');
{ const { J } = mk();
  const a = J(`(() => { const drawn = [], g = { lineStyle(w, c, a) { this.c = c; this.a = a; }, lineBetween(x0, y0, x1, y1) { drawn.push([this.c, Math.round(this.a * 100), Math.round(x0), Math.round(y0), Math.round(x1), Math.round(y1)]); } };
    const part = CAMPJUICE.parts.find(p => p.id === 'ordack'), s = { camp: C, juice: {}, cameras: { main: { zoom: 1 } } }; part.reset(s);
    D(9); K('Backslash', true); const w = campFriKeysAt(C).unit; K('Enter'); C.events.forEach(e => part.event(s, e, F)); C.events.length = 0; part.frame(s, 16, F, g);
    const py = P('yellow'), n1 = s.juice.ordack.lines.length, d1 = drawn.length, first = drawn[0], toward = first && Math.hypot(first[4] - w.x, first[5] - w.y) < Math.hypot(first[2] - w.x, first[3] - w.y) && Math.hypot(first[2] - py.x, first[3] - py.y) < 60;
    D(9); D(2); C.events.forEach(e => part.event(s, e, F)); C.events.length = 0; const n2 = s.juice.ordack.lines.length;
    __tick(Math.ceil(CAMPORDACK.ms / 1000 * 60) + 5); drawn.length = 0; part.frame(s, 16, F, g);
    return [n1, d1, first && first[0] === CAMPORDACK.colors.guard, toward, n2, s.juice.ordack.lines.length, drawn.length]; })()`);
  check('1 a thin green line with a small head runs from Pim to the ship he guards; a new order replaces a ship\'s line; after a few seconds it is gone', a.join() === '1,3,true,true,2,0,0', a.join());
}
{ const off = mk('?preview=1&chatter=1&fightradio=1&ordack=0');
  check('2 ?ordack=0: nothing is said, Copy that is not held back', off.J(`(() => { D(9); D(2); const m = campOrdAckMutes(C); __tick(150); return [campOrdAckOn(), heard().length, m]; })()`).join() === 'false,0,false');
}
console.log(`\n${n - failed} of ${n} checks passed`);
process.exit(failed ? 1 : 0);
