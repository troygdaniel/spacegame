// smoke: the auto target of the fighter he flies (Troy, 22 Dec 2026; src/campautotgt.js, switch CAMP.flags.autotgt): with no target the closest hostile in a 60 degree cone ahead, about twice gun range, is marked; it is held against a closer one; not firing and pointing at another takes that one; his shots landing on another take that one; a target HE picked (Tab, a click) is never moved; a marked one long out of his front is dropped; a friendly held is left alone; and the aim line's record of the last enemy hit (src/campaimline.js)
// Run: node tests/autotgt.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(detail).slice(0, 700) + ')' : ''}`); } };
function mk(addr = '?preview=1') {
  const g = nodeGame({ m1story: 'table', store: new Map() });
  const J = e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`));
  // a battle with Hale flown, and a stand-in scene for the piece's frame (it reads the battle, the hull bars' record of his hits and its own two words of state)
  g.run(`{ location = { search: '${addr}', pathname: '/night-all/index.html' }; CAMP.cockpit.fleetq = 1; campFleetQInstall(false); campWeInstall(false);
    const C = window.C = campNew(1, [], { seed: 3, mission: 0 }); campCockpitStartPilot(C);
    for (let i = 0; i < 120; i++) { campStep(C, 1 / 60); C.events.length = 0; }
    window.F = campCockpitFlown(C); F.rot = 0; C.cockpit.input = C.cockpit.input || {}; C.cockpit.input.fire = false;
    window.S = { camp: C, mode: 'play', juice: { hitbar: { S: { bars: [] } } } };
    window.part = CAMPJUICE.parts.find(p => p.id === 'autotgt');
    window.frame = () => part.frame(S);
    // a raider at a distance and an angle off his nose (degrees): made, seen, then put exactly there
    window.foe = (d, deg) => { const u = campSpawn(C, 'raider', F.x + d, F.y); campStep(C, 1 / 60); C.events.length = 0; put(u, d, deg); return u.id; };
    window.put = (u, d, deg) => { const a = F.rot + deg * Math.PI / 180; u.x = F.x + Math.cos(a) * d; u.y = F.y + Math.sin(a) * d; u.vx = 0; u.vy = 0; };
    window.hit = id => { S.juice.hitbar.S.bars = [{ id, hitAt: campHitBarClock(S), deadAt: -1e9 }]; }; }`);
  return { g, J };
}
console.log('A. the pick');
{ const { g, J } = mk();
  check('1 the piece is there, behind its switch, and the numbers are the card\'s: a 60 degree cone, about twice gun range', J(`[!!part, part.flag, CAMP.flags.autotgt, Math.round(CAMPAUTOTGT.cone * 180 / Math.PI), CAMPAUTOTGT.range]`).join() === 'true,autotgt,true,60,1240');
  check('2 nothing in sight: nothing is marked', J(`(() => { frame(); return C.tgt || ''; })()`) === '');
  const a = J(`(() => { const side = foe(300, 45), behind = foe(200, 180), far = foe(1500, 0), near = foe(500, 10), mid = foe(800, -20); frame(); return [C.tgt, near, S._autotgt.mine, side, behind, far, mid]; })()`);
  check('3 with no target the CLOSEST hostile inside the cone and the range is marked: not a nearer one off to the side or behind, not one dead ahead beyond the range', a[0] === a[1] && a[2] === a[1], a.join());
  check('4 it is the real target (the Tab marker), so Enter, F and E act on it', J(`[campTgtNow(C) && campTgtNow(C).id === C.tgt, campMeWhat('KeyE')]`).join() === 'true,target');
  const b = J(`(() => { const was = C.tgt; C.cockpit.input.fire = true; const closer = foe(250, -5); frame(); frame(); return [C.tgt === was, closer !== was]; })()`);
  check('5 it holds: a pirate that comes closer does not take the mark while he fires', b.join() === 'true,true', b.join());
  const c = J(`(() => { const was = C.tgt, t = C.by[was]; put(t, 500, 25); const other = campTgtList(C).find(u => u.id !== was && campAutoTgtFront(F, u) && campAutoTgtOff(F, u) < 0.2); C.cockpit.input.fire = true; frame(); const held = C.tgt === was; C.cockpit.input.fire = false; frame(); return [held, C.tgt === other.id, C.tgt !== was]; })()`);
  check('6 he stops firing and points at another: that one is taken (while he fires it is not)', c.join() === 'true,true,true', c.join());
  const d = J(`(() => { const was = C.tgt, t = C.by[was]; put(t, 400, 1); C.cockpit.input.fire = true; const o = campTgtList(C).find(u => u.id !== was && campAutoTgtFront(F, u)); hit(o.id); frame(); return [C.tgt === o.id, C.tgt !== was, S._autotgt.mine === o.id]; })()`);
  check('7 his shots land on another hostile: that one is taken, firing or not', d.join() === 'true,true,true', d.join());
  const e = J(`(() => { const was = C.tgt; put(C.by[was], 300, 2); C.cockpit.input.fire = false; S.juice.hitbar.S.bars = []; frame(); const same = C.tgt === was; put(C.by[was], 300, 28); frame(); return [same, C.tgt === was]; })()`);
  check('8 a small difference of angle does not flip it: the other must be clearly nearer the nose', e[0] === true, e.join());
  check('9 no error', g.errors.length === 0, g.errors.join(' | '));
}
console.log('B. his own pick, the drop, the friendly');
{ const { J } = mk();
  const a = J(`(() => { const mine = foe(700, 25), ahead = foe(400, 0); campTgtHold(C, mine); frame(); const s1 = [C.tgt === mine, S._autotgt.mine]; C.cockpit.input.fire = false; frame(); hit(ahead); frame(); return [s1[0], s1[1], C.tgt === mine, S._autotgt.mine]; })()`);
  check('1 a target HE picked (Tab, a click) is his: pointing elsewhere and hitting another never move it', a.join() === 'true,,true,', a.join());
  const b = J(`(() => { const mine = C.tgt; put(C.by[mine], 700, 170); for (let i = 0; i < 5; i++) { C.t += 1000; frame(); } return C.tgt === mine; })()`);
  check('2 and it is never dropped for being behind him', b === true);
  const c = J(`(() => { campTgtClear(C); S.juice.hitbar.S.bars = []; campTgtList(C).forEach(u => put(u, 900, 150)); const t = foe(500, 0); frame(); const got = C.tgt === t && S._autotgt.mine === t; put(C.by[t], 500, 120); frame(); const still = C.tgt === t; C.t += 1500; frame(); const yet = C.tgt === t; C.t += 700; frame(); return [got, still, yet, C.tgt || '']; })()`);
  check('3 a target the game marked is dropped once it has been out of his front for 2 s, not before', c.join() === 'true,true,true,', c.join());
  const d = J(`(() => { const t = campTgtList(C)[0]; put(t, 500, 0); frame(); const again = C.tgt === t.id; put(t, 500, 120); frame(); C.t += 1500; put(t, 500, 0); frame(); C.t += 1500; put(t, 500, 120); frame(); return [again, C.tgt === t.id]; })()`);
  check('4 with none marked the next frame marks again; coming back into his front starts the 2 s again', d.join() === 'true,true', d.join());
  const e = J(`(() => { campTgtClear(C); S._autotgt.mine = ''; put(campTgtList(C)[0], 500, 0); const fr = C.carrier.id; C.fsel = fr; frame(); const none = C.tgt || ''; C.fsel = ''; frame(); return [none, !!C.tgt]; })()`);
  check('5 a friendly held (the backslash, a click) is left alone: nothing is marked over it', e.join() === ',true', e.join());
  const f = J(`(() => { campTgtClear(C); S._autotgt.mine = ''; S.mode = 'pause'; frame(); const p = C.tgt || ''; S.mode = 'play'; C.result = 'won'; frame(); const w = C.tgt || ''; C.result = null; return [p, w]; })()`);
  check('6 only in play: not under a card or after the end', f.join() === ',', f.join());
}
console.log('C. the switch, and the aim line\'s record');
{ const off = mk('?preview=1&autotgt=0');
  check('1 ?autotgt=0: nothing is marked', off.J(`(() => { foe(400, 0); frame(); return C.tgt || ''; })()`) === '');
  const { J } = mk();
  check('2 the switch is one of the feel pieces\' (CAMP.flags.autotgt; ?juice=0 with the rest)', J(`(() => { const a = campJuiceOn('autotgt'); CAMP.flags.autotgt = false; const b = campJuiceOn('autotgt'); CAMP.flags.autotgt = true; return [a, b]; })()`).join() === 'true,false');
  const r = J(`(() => { const bars = [{ id: 'a', hitAt: 1000, deadAt: -1e9 }, { id: 'b', hitAt: 3000, deadAt: -1e9 }, { id: 'c', hitAt: 3500, deadAt: 3600 }, { id: '', hitAt: 3900, deadAt: -1e9 }]; const id = (now, hold) => { const b = campAimLineTarget({ bars }, now, hold); return b ? b.id : ''; }; return [id(3800, 4000), id(6000, 4000), id(8000, 4000), id(3200, 500), campAimLineTarget(null, 0, 1) === null]; })()`);
  check('3 the aim line points at the LAST enemy he hit that is alive and fresh: the newest live record, none once the hold has passed, a dead one never', r.join() === 'b,b,,b,true', r.join());
  check('4 the three try-outs are feel pieces with a switch each, on the page after the hull bars they read', (() => { const html = readFileSync(ROOT + '/index.html', 'utf8'), at = f => html.indexOf('src/' + f + '.js'); return ['campaimline', 'camphalelook', 'campautotgt'].every(f => at(f) > at('camphitbardraw')) && J(`['aimline', 'halelook', 'autotgt'].map(id => { const p = CAMPJUICE.parts.find(q => q.id === id); return !!p && p.flag === id && CAMP.flags[id] === true; })`).join() === 'true,true,true'; })());
  const before = J(`(() => { const snap = () => JSON.stringify(C.ships.map(u => [u.id, Math.round(u.x * 100), Math.round(u.y * 100), Math.round(u.hp * 100), JSON.stringify(u.order || null)])); foe(400, 0); const a = snap(); frame(); return [a === snap(), !!C.tgt]; })()`);
  check('5 it only moves the mark: no ship, hull or order is written by a frame', before.join() === 'true,true', before.join());
}
console.log(`\n${n - failed} of ${n} checks passed`);
process.exit(failed ? 1 : 0);
