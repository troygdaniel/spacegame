// smoke: the pirates look like ships (Troy, 21 Dec 2026): the skiff, the cutter and the brute wear a small solid ship of flat plates, the torpedo boats, the leader, the aliens and every ship of his keep their pictures, ?nicefoes=0 is the flat pictures exactly, and the battle is the same ship for ship
// The look is src/campnicefoes.js (niceFoesOn, niceFoesPick, niceFoesWears, niceFoesMesh, niceFoesStep, niceFoesSig, niceFoesSize, niceFoesPaint, niceFoesSync, niceFoesSweep); the switch is CAMP.flags.nicefoes.
// Run: node tests/nicefoes.mjs   (exit code 1 on a failed check)
// Pure: no browser. The sprite is a stand-in that remembers what it was given; the canvas is a stand-in that counts what was drawn on it.
import { nodeGame } from './nodegame.mjs';

let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 700) + ')' : ''}`); } };
// nicefoes: 'table' (the table's own: ON) or false (the harness's twin of ?nicefoes=0); addr: the page's address
function mk(nicefoes = 'table', addr = '?preview=1') {
  const g = nodeGame({ m1story: 'table', toughpirates: 'table', shiplook: 'table', look3d: 'table', nicefoes, store: new Map() });
  const J = e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`));
  g.run(`{ location = { search: '${addr}', pathname: '/night-all/index.html' }; campSizeApply(); CAMP.flags.m1deploy = false;
    const C = window.C = campNew(1, [], { seed: 3, mission: 0 }); campCockpitStartPilot(C); for (let i = 0; i < 360; i++) campStep(C, 1 / 60);
    const F = window.F = C.by[C.cockpit.id];
    window.foes = {}; ['skiff', 'cutter', 'brute', 'tboat', 'pirateleader', 'raider', 'drone', 'gunship', 'patrol', 'miner'].forEach((k, i) => { const u = campSpawn(C, k, F.x + 400 + i * 90, F.y - 300); if (u) foes[k] = u; });
    // a stand-in 2D context that counts, a stand-in texture manager, a stand-in sprite that remembers
    window.mkCtx = () => { const c = { n: 0 }, grad = { addColorStop() {} }; return new Proxy(c, { get: (t, k) => (k in t ? t[k] : k === 'createLinearGradient' || k === 'createRadialGradient' ? () => grad : (...a) => { t.n++; }), set: (t, k, v) => { t[k] = v; return true; } }); };
    window.mkScene = () => { const keys = new Set(), made = []; const s = { camp: C, time: { now: 0 }, cameras: { main: { zoom: 0.7 } }, sp: {},
      textures: { exists: k => keys.has(k), remove: k => keys.delete(k), createCanvas: (k, w, h) => { keys.add(k); const ctx = mkCtx(), t = { key: k, w, h, ctx, getContext: () => ctx, refresh() { t.fresh = (t.fresh || 0) + 1; } }; made.push(t); return t; } },
      make: { graphics: () => { const g = new Proxy({}, { get: (t, k) => (k === 'generateTexture' ? key => { keys.add(key); } : () => g) }); return g; } },
      texOf: k => 'old-' + k, keys, made }; return s; };
    window.mkSp = key => { const sp = { texture: { key }, width: 100, scaleX: 1, scaleY: 1, tint: null, _k: 1 }; sp.setTexture = k => { sp.texture = { key: k }; return sp; }; sp.setScale = (a, b) => { sp.scaleX = a; sp.scaleY = b === undefined ? a : b; return sp; }; sp.setOrigin = () => sp; sp.clearTint = () => { sp.tint = null; return sp; }; sp.setTint = t => { sp.tint = t; return sp; }; sp.setRotation = () => sp; sp.setPosition = () => sp; return sp; };
    // one frame of the scene's own pass for a ship: the flat look, then this look (the order of src/campaignscene.js sync)
    window.pass = (s, u, sp) => { const Fr = slookFrame(s); slookSync(s, u, sp, Fr); const r = niceFoesSync(s, u, sp, Fr); return r; };
  }`);
  return { g, J, run: s => g.run(`{ ${s} }`) };
}
const KINDS = ['skiff', 'cutter', 'brute'], REST = ['tboat', 'pirateleader', 'raider', 'drone', 'gunship', 'patrol', 'miner'];
const on = mk('table'), off = mk(false), addr = mk('table', '?preview=1&nicefoes=0');

console.log('A. The switch, and who wears the new picture');
{ check('1 the table has it ON, the harness without the word has it off, and ?nicefoes=0 turns it off whatever the table says', on.J('[CAMP.flags.nicefoes, niceFoesOn()]').join() === 'true,true' && off.J('niceFoesOn()') === false && addr.J('[CAMP.flags.nicefoes, niceFoesOn()]').join() === 'true,false');
  const pick = on.J(`Object.keys(foes).map(k => [k, niceFoesPick(foes[k])])`);
  check('2 ON: the skiff, the cutter and the brute are picked, each as its own kind', KINDS.every(k => pick.some(p => p[0] === k && p[1] === k)), JSON.stringify(pick));
  check('3 ON: the torpedo boat, the pirate leader, the aliens (raider, drone, gunship) and the neutrals (patrol, miner) are NOT picked', REST.every(k => pick.some(p => p[0] === k && p[1] === '')), JSON.stringify(pick));
  const mine = on.J(`C.ships.filter(u => u.team === 'earth' || u.team === 'neutral').map(u => [u.kind, niceFoesPick(u)])`);
  check('4 ON: no ship of his and no neutral ship in the battle is picked (the cruiser, his fighters, the escorts, the miner)', mine.length >= 5 && mine.every(m => m[1] === ''), JSON.stringify(mine));
  check('5 OFF (the flag) and ?nicefoes=0 (the address): nobody is picked', [off, addr].every(g => g.J(`Object.keys(foes).map(k => niceFoesPick(foes[k]))`).every(p => p === '')));
  check('6 a picked ship wears it only near (not as its far signal shape), alive, and with both looks it rides on (the flat-cut look and the 3D look of his ships)', on.J(`[niceFoesWears(foes.skiff, false, true, true), niceFoesWears(foes.skiff, true, true, true), niceFoesWears(foes.skiff, false, false, true), niceFoesWears(foes.skiff, false, true, false), niceFoesWears(foes.tboat, false, true, true), niceFoesWears(Object.assign({}, foes.skiff, { hp: 0 }), false, true, true)]`).join() === 'true,false,false,false,false,false');
}

console.log('B. The three ships: told apart by shape, built as his own fighter is');
{ const m = on.J(`['skiff', 'cutter', 'brute'].map(k => { const B = niceFoesMesh(k, false, false), H = niceFoesMesh(k, true, false), N0 = niceFoesMesh(k, false, true), xs = B.P.map(p => p[0]), ys = B.P.map(p => Math.abs(p[1])), cols = new Set(B.F.map(f => f.c));
    return { k, faces: B.F.length, noz: B.nozzles.length, x0: Math.min(...xs), x1: Math.max(...xs), y: Math.max(...ys), cols: cols.size, same: niceFoesMesh(k, false, false) === B, soot: H.top.filter(d => d.soot).length - B.top.filter(d => d.soot).length, hurtSame: H.P === B.P && H.F === B.F, bare: N0.F.some(f => f.c === NICEFOES.barePlate), glass: B.F.some(f => f.c === NICEFOES.glass[0]) && !B.F.some(f => f.c === NICEFOES.barePlate), edge: B.top.filter(d => d.c === NICEFOES.edge).length, hot: B.top.filter(d => d.c === NICEFOES.hot).length }; })`);
  check('1 each kind has a solid shape of many faces, made once and kept', m.every(q => q.faces >= 40 && q.same), JSON.stringify(m.map(q => [q.k, q.faces])));
  check('2 ENGINES tell them apart: the skiff one, the cutter two, the brute three', m.map(q => q.noz).join() === '1,2,3', m.map(q => q.noz).join());
  check('3 every shape lies inside the hull\'s own length (nose at +0.5, nothing behind -0.5) and half that to each side, so the picture is no bigger than the flat one', m.every(q => q.x1 <= 0.5 + 1e-9 && q.x1 >= 0.49 && q.x0 >= -0.5 - 1e-9 && q.y <= 0.46), JSON.stringify(m.map(q => [q.x0, q.x1, q.y])));
  check('4 SHAPES tell them apart: the skiff is the narrowest in the body with its wing tips behind its stern, the cutter has two booms ahead of its nose, the brute is the widest at its bow', on.J(`(() => { const K = NICEFOES.kinds; return K.skiff.pt.W1[0] < K.skiff.pt.T[0] - 0.1 && K.cutter.pt.A[0] > K.cutter.pt.Nn[0] + 0.15 && K.cutter.pt.A[1] > 0.1 && K.cutter.pt.W0[0] > K.cutter.pt.S1[0] && K.brute.pt.S1[1] > 2 * K.skiff.pt.S1[1] && K.brute.pt.S0[1] > 0.1; })()`));
  check('5 TONES: several tones a hull (light plates, a base, dark plates), a light line along the leading edges, an orange accent, a canopy with an amber glint', m.every(q => q.cols >= 8 && q.edge >= 2 && q.hot >= 1 && q.glass), JSON.stringify(m.map(q => [q.cols, q.edge, q.hot, q.glass])));
  check('6 HOSTILE COLOURS: every plate is in the red and pink family (more red than green, more red than blue): none can be taken for a blue or teal friend', on.J(`['skiff', 'cutter', 'brute'].every(k => Object.values(NICEFOES.kinds[k].col).every(c => { const r = parseInt(c.substr(1, 2), 16), g = parseInt(c.substr(3, 2), 16), b = parseInt(c.substr(5, 2), 16); return r > g * 1.8 && r > b * 1.25; }))`));
  check('7 HURT: the same ship with soot painted on its plates; the story\'s ship with no cockpit has a pale blank plate in place of the glass', m.every(q => q.soot >= 3 && q.hurtSame && q.bare));
  check('8 hurt is under half the hull, and not at half or above', on.J(`[niceFoesHurt({ hp: 49, maxHp: 100 }), niceFoesHurt({ hp: 50, maxHp: 100 }), niceFoesHurt({ hp: 100, maxHp: 100 })]`).join() === 'true,false,false');
  const z = on.J(`['skiff', 'cutter', 'brute'].map(k => { const z = niceFoesSize(k), f = slookSizeL(k, slookBakeL(k)); return [z.w * z.scale, f[0] * slookScale(k), CAMP.size[k].len, z.L * z.scale]; })`);
  check('9 THE SAME SIZE: the hull is CAMP.size\'s length and the picture is as wide in the world as the flat one (to 1.5 px), so the rings, bars and trails that go by the sprite stay put', z.every(q => Math.abs(q[3] - q[2]) < 1e-9 && Math.abs(q[0] - q[1]) < 1.5), JSON.stringify(z));
  const p = on.J(`['skiff', 'cutter', 'brute'].map(k => { const a = mkCtx(), b = mkCtx(), c = mkCtx(); const r = [niceFoesPaint(a, k, campBodyFrom(0, 0, 0), { x: 60, y: 60, L: 112, rot: 1, thrust: 0.2, id: 'skiff-7', t: 0 }), niceFoesPaint(b, k, campBodyFrom(0, 0.4, 1.9), { x: 60, y: 60, L: 112, rot: 1, thrust: 1, hurt: true, id: 'skiff-7', t: 500 }), niceFoesPaint(c, k, campBodyFrom(0, 0, 0), { x: 60, y: 60, L: 112, rot: 0, thrust: 1, bare: true, id: 'skiff-7', t: 0 })]; return [r, a.n, b.n, c.n]; })`);
  check('10 the painter draws each of them level, rolled on its back and hurt, and with no cockpit, without a throw', p.every(q => q[0].every(Boolean) && q[1] > 100 && q[2] > 50 && q[3] > 100), JSON.stringify(p));
}

console.log('C. The engines follow the thrust; the picture is painted only when it changed');
{ const s = on.J(`(() => { const u = { rot: 0, vx: 0, vy: 0, vmax: 200, accel: 300, turn: 2 }, st = {}, was = JSON.stringify(u); niceFoesStep(st, u, 16.7); for (let i = 0; i < 90; i++) niceFoesStep(st, u, 16.7); const idle = st.burn;
    for (let i = 0; i < 90; i++) { u.vx = Math.min(200, u.vx + 5); niceFoesStep(st, u, 16.7); } const full = st.burn; const frozen = JSON.stringify(Object.assign({}, u, { vx: 0 })) === was;
    for (let i = 0; i < 200; i++) { u.vx = Math.max(0, u.vx - 5); niceFoesStep(st, u, 16.7); } return { idle, full, back: st.burn, frozen }; })()`);
  check('1 at rest the engines glow low, at speed they are bright, and they dim again when it slows; the ship itself is only read', s.idle < 0.3 && s.full > 0.8 && s.back < 0.35 && s.frozen, JSON.stringify(s));
  const g = on.J(`(() => { const M = campBodyFrom(0, 0, 0), a = niceFoesSig({ burn: 0.5 }, M, 1, false, 0, 'skiff-1'); return [a === niceFoesSig({ burn: 0.51 }, M, 1.01, false, 400, 'skiff-1'), a === niceFoesSig({ burn: 0.9 }, M, 1, false, 0, 'skiff-1'), a === niceFoesSig({ burn: 0.5 }, M, 1.6, false, 0, 'skiff-1'), a === niceFoesSig({ burn: 0.5 }, campBodyFrom(0, 0, 0.5), 1, false, 0, 'skiff-1'), a === niceFoesSig({ burn: 0.5 }, M, 1, true, 0, 'skiff-1'), niceFoesSig({ burn: 0.5 }, M, 1, true, 0, 'skiff-1') === niceFoesSig({ burn: 0.5 }, M, 1, true, 400, 'skiff-1')]; })()`);
  check('2 the same picture is not painted again; more thrust, another heading (the light), a bank, or being hurt is another picture; a hurt one flickers', g.join() === 'true,false,false,false,false,false', g.join());
  check('3 the flicker draws no number from the battle\'s seeded stream', on.J(`(() => { const r0 = C.rng; let k = 0; C.rng = () => { k++; return r0(); }; for (let i = 0; i < 50; i++) niceFoesFlick(i * 37, 'cutter-9'); niceFoesStep({}, foes.cutter, 16.7); C.rng = r0; return k; })()`) === 0);
}

console.log('D. The sprite: the new picture on, the flat one back, the others untouched');
{ const r = on.J(`(() => { const s = mkScene(), out = {};
    ['skiff', 'cutter', 'brute', 'tboat', 'pirateleader', 'raider'].forEach(k => { const u = foes[k], sp = mkSp('old-' + k); const a = pass(s, u, sp); s.time.now += 16.7; pass(s, u, sp); niceFoesSweep(s); out[k] = { a, key: sp.texture.key, sl: sp._sl, nf: sp._nf === true, scale: sp.scaleX, ls: sp._ls, len: CAMP.size[k] ? CAMP.size[k].len : 0, flat: slookTexKey(k, 'foe') }; });
    const F5 = C.by[C.cockpit.id], spF = mkSp('old-fighter'); out.his = { a: pass(s, F5, spF), key: spF.texture.key, nf: spF._nf === true };
    out.made = s.made.map(t => [t.key, t.w, t.h, t.fresh, t.ctx.n > 100]); return out; })()`);
  check('1 ON: the skiff, the cutter and the brute each wear a canvas of their own (nf-...), painted, their hull CAMP.size\'s length', KINDS.every(k => r[k].a === true && /^nf-\d+$/.test(r[k].key) && r[k].nf && Math.abs(r[k].scale * 112 - r[k].len) < 1e-6) && r.made.length === 3 && r.made.every(t => t[1] === t[2] && t[3] >= 1 && t[4]), JSON.stringify([KINDS.map(k => r[k]), r.made]));
  check('2 ON: the flat look still knows their level picture (look-<kind>-foe), which the target panel and the far view use', KINDS.every(k => r[k].sl === r[k].flat), JSON.stringify(KINDS.map(k => r[k].sl)));
  check('3 ON: the torpedo boat, the pirate leader and the alien raider keep the flat look\'s picture, and so does the fighter he flies', ['tboat', 'pirateleader'].every(k => r[k].a === false && r[k].key === r[k].flat && !r[k].nf) && r.raider.a === false && r.raider.key === 'look-raider-alien' && r.his.a === false && !r.his.nf && r.his.key === 'look-fighter-friend', JSON.stringify([r.tboat, r.pirateleader, r.raider, r.his]));
  const still = on.J(`(() => { const s = mkScene(), u = foes.cutter, sp = mkSp('old-cutter'), hold = { x: u.x, y: u.y, rot: u.rot, vx: u.vx, vy: u.vy }; pass(s, u, sp); const t = s.made[0]; let n0 = t.fresh; for (let i = 0; i < 30; i++) { s.time.now += 16.7; Object.assign(u, hold); pass(s, u, sp); niceFoesSweep(s); } const calm = t.fresh - n0; n0 = t.fresh; for (let i = 0; i < 30; i++) { s.time.now += 16.7; u.rot += 0.05; pass(s, u, sp); niceFoesSweep(s); } Object.assign(u, hold); return [calm, t.fresh - n0]; })()`);
  check('4 a ship that flies straight is painted a few times while its engine settles and then left alone; one that turns is painted as it turns', still[0] <= 8 && still[1] >= 10, still.join());
  const cap = on.J(`(() => { const s = mkScene(), us = []; for (let i = 0; i < 14; i++) us.push(Object.assign({}, foes.skiff, { id: 'skiff-' + (900 + i) })); const sps = us.map(() => mkSp('old-skiff')); us.forEach((u, i) => pass(s, u, sps[i])); niceFoesSweep(s); let worst = 0; for (let f = 0; f < 20; f++) { s.time.now += 16.7; const b = s.made.reduce((a, t) => a + t.fresh, 0); us.forEach((u, i) => { u.rot += 0.2; pass(s, u, sps[i]); }); niceFoesSweep(s); worst = Math.max(worst, s.made.reduce((a, t) => a + t.fresh, 0) - b); } return [s.made.length, worst, NICEFOES.cap]; })()`);
  check('5 fourteen pirates all turning: no more than NICEFOES.cap pictures are painted in a frame (a new ship\'s first picture aside)', cap[0] === 14 && cap[1] <= cap[2] && cap[1] >= 4, cap.join());
  const back = on.J(`(() => { const s = mkScene(), u = foes.skiff, sp = mkSp('old-skiff'), o = {}; pass(s, u, sp); o.on = sp.texture.key; const ls = sp._ls;
    CAMP.flags.nicefoes = false; s.time.now += 16.7; pass(s, u, sp); niceFoesSweep(s); o.off = [sp.texture.key, sp._nf === true, Math.abs(sp.scaleX - slookScale('skiff')) < 1e-9, sp.tint === null]; CAMP.flags.nicefoes = true;
    s.time.now += 16.7; pass(s, u, sp); o.again = /^nf-/.test(sp.texture.key);
    s.cameras.main.zoom = 0.1; s.time.now += 16.7; pass(s, u, sp); niceFoesSweep(s); o.far = [sp._fz === true, /^nf-/.test(sp.texture.key), sp._nf === true]; s.cameras.main.zoom = 0.7; s.time.now += 16.7; pass(s, u, sp); o.near = /^nf-/.test(sp.texture.key);
    CAMP.flags.shiplook = false; s.time.now += 16.7; pass(s, u, sp); niceFoesSweep(s); o.old = [sp.texture.key, sp._nf === true]; CAMP.flags.shiplook = true; return o; })()`);
  check('6 the switch turned off in flight: the very next frame the sprite wears the flat picture at the flat scale, untinted; on again, the new one', /^nf-/.test(back.on) && back.off.join() === 'look-skiff-foe,false,true,true' && back.again, JSON.stringify(back));
  check('7 far out it is its signal shape as before (not this picture), and near again it is this picture; with the flat-cut look off it is the old picture', back.far.join() === 'true,false,false' && back.near && back.old.join() === 'old-skiff,false', JSON.stringify(back));
  const pool = on.J(`(() => { const s = mkScene(), a = Object.assign({}, foes.brute, { id: 'brute-801' }), b = Object.assign({}, foes.brute, { id: 'brute-802' }), spA = mkSp('x'), spB = mkSp('x'); pass(s, a, spA); niceFoesSweep(s); const ka = spA.texture.key;
    s.time.now += 100; niceFoesSweep(s); /* a is gone */ const alive = s.keys.has(ka); pass(s, b, spB); niceFoesSweep(s); const soon = spB.texture.key; s.time.now += 100; niceFoesSweep(s); /* b is gone too */
    s.time.now += 5000; const c = Object.assign({}, foes.brute, { id: 'brute-803' }), spC = mkSp('x'); pass(s, c, spC); return [alive, soon !== ka, spC.texture.key === ka || spC.texture.key === soon, s.made.length]; })()`);
  check('8 a dead ship\'s canvas is not given back (a kill\'s white flash still wears it) and is not taken by another ship at once; seconds later a new ship uses it again', pool.join() === 'true,true,true,2', pool.join());
  const o = off.J(`(() => { const s = mkScene(), out = []; ['skiff', 'cutter', 'brute', 'tboat'].forEach(k => { const sp = mkSp('old-' + k); out.push([pass(s, foes[k], sp), sp.texture.key, sp._nf === true, Math.abs(sp.scaleX - slookScale(k)) < 1e-9]); }); return [out, s.made.length, typeof s._nf]; })()`), a2 = addr.J(`(() => { const s = mkScene(), out = []; ['skiff', 'cutter', 'brute', 'tboat'].forEach(k => { const sp = mkSp('old-' + k); out.push([pass(s, foes[k], sp), sp.texture.key, sp._nf === true, Math.abs(sp.scaleX - slookScale(k)) < 1e-9]); }); return [out, s.made.length, typeof s._nf]; })()`);
  const want = JSON.stringify([[[false, 'look-skiff-foe', false, true], [false, 'look-cutter-foe', false, true], [false, 'look-brute-foe', false, true], [false, 'look-tboat-foe', false, true]], 0, 'undefined']);
  check('9 OFF (the flag) and ?nicefoes=0: every one of them wears exactly today\'s flat picture at today\'s scale, no canvas is made and the scene keeps no state of this look', JSON.stringify(o) === want && JSON.stringify(a2) === want, JSON.stringify([o, a2]));
}

console.log('E. Look only: the battle is the same ship for ship, on and off');
{ const fly = (g, draw) => g.J(`(() => { const C2 = campNew(1, [], { seed: 11, mission: 0 }); campCockpitStartPilot(C2); const s = mkScene(); s.camp = C2; const sps = {}, dig = [];
    for (let i = 0; i < 2700; i++) { if (i === 300) { const F2 = C2.by[C2.cockpit.id]; ['skiff', 'cutter', 'brute', 'skiff', 'cutter', 'brute', 'tboat'].forEach((k, j) => campSpawn(C2, k, F2.x + 500 * Math.cos(j), F2.y + 500 * Math.sin(j))); }
      campStep(C2, 1 / 60);
      if (${draw ? 'true' : 'false'}) { s.time.now += 16.7; C2.ships.forEach(u => { const sp = sps[u.id] || (sps[u.id] = mkSp('old-' + u.kind)); pass(s, u, sp); }); niceFoesSweep(s); }
      if (i % 60 === 59) dig.push(C2.ships.map(u => [u.id, Math.round(u.x * 1000), Math.round(u.y * 1000), Math.round(u.rot * 1e5), Math.round(u.hp * 1000), u.r]).join(';') + '|' + C2.bullets.length + '|' + (C2.kills || 0)); }
    return { dig, rng: C2.rng(), n: C2.ships.length, sizes: JSON.stringify([CAMP.size, CAMP.pirateHit]), made: s.made.length, pirates: C2.ships.filter(u => u.faction === 'pirate').length }; })()`);
  const a = fly(on, true), b = fly(off, true), c = fly(addr, true), d = fly(on, false);
  check('1 45 s of a seeded battle with seven pirates thrown in, the look ON and drawn every frame: pictures were painted for the pirates', a.made >= 3 && a.dig.length === 45, [a.made, a.dig.length, a.pirates].join());
  check('2 the same battle with the flag OFF is that battle ship for ship (place, heading, hull, hit circle) every second, and the next number of the seeded stream is the same', b.made === 0 && b.dig.length === a.dig.length && b.dig.every((x, i) => x === a.dig[i]) && b.rng === a.rng, [b.made, b.dig.findIndex((x, i) => x !== a.dig[i]), a.rng, b.rng].join());
  check('3 and so is the one with ?nicefoes=0, and the one where nothing is drawn at all', [c, d].every(q => q.dig.every((x, i) => x === a.dig[i]) && q.rng === a.rng) && c.made === 0, [c.dig.findIndex((x, i) => x !== a.dig[i]), d.dig.findIndex((x, i) => x !== a.dig[i])].join());
  check('4 the sizes and the hit circles are the same tables on and off', a.sizes === b.sizes && a.sizes === c.sizes);
}

console.log(failed ? `\n${failed} of ${n} checks FAILED` : `\nall ${n} checks passed`);
process.exit(failed ? 1 : 0);
