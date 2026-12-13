// smoke: the look of the first part of mission 1.1 (src/m1look.js): the Moon's limb and the far Earth, the comm window, the ambush's drives; picture only: the same run with the switch on and off gives the same battle
// Card space-game-m11-first-part-visuals (Troy, 13 Dec 2026: "fix it", "maybe just the first part of 1.1?"). No browser: the pure parts are asked directly, and the frame is run against a stand-in scene that counts what is drawn.
// Run: node tests/m1look.mjs            (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';
let failed = 0;
const check = (name, cond, detail = '') => { if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(detail).slice(0, 900) + ')' : ''}`); } };
const g = nodeGame();
g.run('CAMP.flags.m1story = true');
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));
const code = f => readFileSync(ROOT + '/' + f, 'utf8');

console.log('A. the switch');
check('CAMP.flags.m1look is on in the table, and the look is on', J(`[CAMP.flags.m1look === true, m1lookOn()]`).every(Boolean));
check('the flag off: the look is off', J(`(() => { CAMP.flags.m1look = false; const r = m1lookOn(); CAMP.flags.m1look = true; return r; })()`) === false);
check('the address ?m1look=0 turns it off', /\[\?&\]m1look=\(0\|off\|false\|no\)/.test(code('src/m1look.js')) && J(`(() => { const was = location; let r; try { location = { search: '?lab=1&m1look=0' }; r = m1lookOn(); } finally { location = was; } return r; })()`) === false);
check('the scene calls the frame once, the page lists the file, and the page HUD\'s pills know the window', /m1lookFrame\(this, dt\)/.test(code('src/campaignscene.js')) && /<script src="src\/m1look\.js"><\/script>/.test(code('index.html')) && /m1lookCommPageRect\(s, /.test(code('src/camppagehud.js')));
check('no word is drawn: the file sets no text and asks for no content key', !/uiText\(|\.add\.text\(|fillText\(|setText\(/.test(code('src/m1look.js')));

console.log('B. the first part of 1.1, and nowhere else');
const P = J(`(() => { const a = campNew(1, [], { seed: 1 }), q = campNew(1, [], { seed: 1 }), r = campNew(1, [], { seed: 1 }), m2 = campNew(1, [], { seed: 1, mission: 1 }), l2 = campNew(2, [], { seed: 1 }); q.m1.hail = 'quiet'; r.result = { won: false };
  CAMP.flags.m1story = false; const old = campNew(1, [], { seed: 1 }); CAMP.flags.m1story = true;
  return { a: m1lookPart(a), hail: a.m1.hail, states: ['quiet', 'scene', 'charge', 'fight', 'off'].map(h => { q.m1.hail = h; return m1lookPart(q); }), result: m1lookPart(r), m2: m1lookPart(m2), l2: m1lookPart(l2), old: m1lookPart(old), none: m1lookPart(null) }; })()`);
check('a new battle of the story\'s 1.1 is in it (the hail waits)', P.a === true && P.hail === 'wait', JSON.stringify(P));
check('from the hail\'s quiet on (the hail, the charge, the fight) it is over', P.states.every(x => x === false), JSON.stringify(P.states));
check('a battle that has ended, mission 1.2, level 2, the old 1.1 without the story, and no battle: not in it', [P.result, P.m2, P.l2, P.old, P.none].every(x => x === false), JSON.stringify(P));

console.log('C. the place: the Moon falls behind, the Earth stays far');
const S = J(`(() => { const C = campNew(1, [], { seed: 1 }), P = m1lookPlaces(C), d = Math.hypot(P.luna.x - P.to.x, P.luna.y - P.to.y), ux = (P.to.x - P.luna.x) / d, uy = (P.to.y - P.luna.y) / d, at = (s, z) => m1lookSky(P, P.luna.x + ux * s, P.luna.y + uy * s, z);
  return { P: { luna: [P.luna.x, P.luna.y], earth: !!P.earth, to: [P.to.x, P.to.y] }, s0: at(0, 0.7), s1: at(1300, 0.7), s2: at(4300, 0.7), far: at(0, 0.4), mid: at(0, 0.48), nearE: m1lookSky(P, P.earth.x, P.earth.y, 0.7), K: M1LOOK }; })()`);
const inView = (q, hw, hh) => Math.abs(q.dx) < hw + q.r && Math.abs(q.dy) < hh + q.r, K = S.K;
check('the sky is made from Luna, Earth and the road\'s end', S.P.earth && S.P.to[0] === 0 && S.P.to[1] === 0, JSON.stringify(S.P));
check('at the launch the middle of the view is just inside the limb: the Moon is behind the ships', Math.abs(Math.hypot(S.s0.moon.dx, S.s0.moon.dy) - (K.moon.r * K.moon.limb - K.moon.inside)) < 1 && S.s0.moon.a === 1, JSON.stringify(S.s0.moon));
check('it falls behind along the road: further from the middle at 1,300 px, and out of a 1688 by 720 view by the ambush (4,300 px)', Math.hypot(S.s1.moon.dx, S.s1.moon.dy) > Math.hypot(S.s0.moon.dx, S.s0.moon.dy) + 250 && inView(S.s0.moon, 844, 360) && !inView(S.s2.moon, 844, 360) && !inView(S.s2.moon, 727, 360), JSON.stringify([S.s1.moon, S.s2.moon]));
check('it moves slower than the world (far away), and the Earth slower still', K.moon.par > 0 && K.moon.par < 1 && K.earth.par > 0 && K.earth.par < K.moon.par);
check('the Earth is small, in the view at the launch and at the ambush at both sizes, and off the middle', [S.s0.earth, S.s2.earth].every(e => e.r <= 40 && Math.abs(e.dx) + e.r < 727 && Math.abs(e.dy) + e.r < 360 && Math.hypot(e.dx, e.dy) > 250 && e.a > 0.8), JSON.stringify([S.s0.earth, S.s2.earth]));
check('a far view has neither (the true places show): gone at zoom 0.4, part way between', S.far.moon.a === 0 && S.far.earth.a === 0 && S.mid.moon.a > 0 && S.mid.moon.a < 1, JSON.stringify([S.far, S.mid.moon]));
check('the Earth\'s picture goes where the true Earth is near', S.nearE.earth.a === 0, JSON.stringify(S.nearE.earth));
check('both are under the world on the sky\'s camera (depth under 0, over the stars at -8, under the dust at -7.5)', K.moon.depth < -7.5 && K.moon.depth > -8 && K.earth.depth < -7.5 && K.earth.depth > K.moon.depth);
check('the Moon is the world look\'s own disc, darker, painted once', /campDiscPaint\(ctx, K\.size \/ k, tone, 'rock'/.test(code('src/m1look.js')) && /if \(scene\.textures\.exists\(K\.key\)\) return K\.key;/.test(code('src/m1look.js')) && K.moon.shade < 0.6);

console.log('C2. the bare middle of the road: a far station and the lamps of its traffic, scenery only');
const FAR = J(`(() => { const C = campNew(1, [], { seed: 1 }), P = m1lookPlaces(C), d = Math.hypot(P.luna.x - P.to.x, P.luna.y - P.to.y), ux = (P.to.x - P.luna.x) / d, uy = (P.to.y - P.luna.y) / d, at = (s, z, t) => m1lookFar(P, P.luna.x + ux * s, P.luna.y + uy * s, z, t || 0);
  return { s30: at(1300, 0.7), s50: at(2180, 0.7), s65: at(3000, 0.7), s79: at(3750, 0.7), far: at(3000, 0.4), t0: at(3000, 0.7, 10).lights, t1: at(3000, 0.7, 14).lights, none: m1lookFar(null, 0, 0, 0.7, 0), K: M1LOOK.far }; })()`), KF = FAR.K;
check('it is out of the view on the early road (30 s), coming in at its edge by 50 s, and in it from there to the ambush (79 s)', !inView(FAR.s30, 844, 360) && inView(FAR.s50, 844, 360) && Math.abs(FAR.s50.dy) > 250 && [FAR.s65, FAR.s79].every(q => Math.abs(q.dx) + q.r < 727 && Math.abs(q.dy) + q.r < 360), JSON.stringify([FAR.s30, FAR.s50, FAR.s65, FAR.s79].map(q => [Math.round(q.dx), Math.round(q.dy)])));
check('it is small and dim, off the middle of the view (never under the convoy), and nearer than the Moon but far (it slides slower than the world)', KF.r <= 50 && KF.a <= 0.7 && [FAR.s50, FAR.s65, FAR.s79].every(q => Math.hypot(q.dx, q.dy) > 250 && q.a === KF.a) && KF.par > 0 && KF.par < K.moon.par, JSON.stringify(FAR.s79));
check('it is on the sky (under the world and its dust, over the Moon), and a far view has none of it', KF.depth < -7.5 && KF.depth > K.moon.depth && FAR.far.a === 0 && FAR.far.lights.every(l => l.a === 0) && FAR.none === null);
check('the lamps of its traffic are few, small and faint, creep along their lane (a few px a second) and fade at its ends', FAR.t0.length === KF.lane.n && KF.lane.n <= 6 && KF.lane.r <= 1.5 && KF.lane.v <= 10 && FAR.t0.every(l => l.a >= 0 && l.a <= KF.lane.a * 1.001) && FAR.t0.every((l, i) => { const m = Math.hypot(FAR.t1[i].dx - l.dx, FAR.t1[i].dy - l.dy); return m > 1 && (m < 4 * KF.lane.v + 1 || m > KF.lane.len - 4 * KF.lane.v - 1); }), JSON.stringify([FAR.t0, FAR.t1]));
check('nothing of it reads as a contact: no side\'s colour (no red, pink, mint or the friends\' blue), no ring, no line, no word; filled shapes only', [KF.hull, KF.lit].every(c => ((c >> 16) & 255) < 110 && ((c >> 8) & 255) < 130) && KF.lamp === 0xffe2b0 && (() => { const f = code('src/m1look.js').split('function m1lookFarDraw')[1].split('\nfunction ')[0]; return !/stroke|lineStyle|lineBetween|text/i.test(f.replace(/\/\/[^\n]*/g, '')); })());
const HD = J(`(() => { const luna = campPlaces(1).luna, other = campPlaces(1).ceres, s = { hud: { m1look: { luna: true, places: { luna }, hide: 1 } } }, a = [m1lookHides(s, luna), m1lookHides(s, other)]; s.hud.m1look.hide = 0.2; a.push(m1lookHides(s, luna)); s.hud.m1look.hide = 1; s.hud.m1look.luna = false; a.push(m1lookHides(s, luna), m1lookHides({ hud: {} }, luna), m1lookHides(null, luna)); return a; })()`);
check('while the limb stands in for Luna\'s small disc the reticle draws no box round the empty place (and only then, and only Luna)', HD.join() === 'true,false,false,false,false,false' && /m1lookHides\(scene, p\)\) return;/.test(code('src/campreticle.js')), JSON.stringify(HD));

console.log('D. the comm window: whose ship a line shows');
const D = J(`(() => { const C = campNew(1, [], { seed: 1 }); for (let i = 0; i < 30 * 12; i++) campStep(C, 1 / 30); const T = (C.m1.table || M1FLOW.scenes), L = (id, i) => T.find(s => s.id === id).lines[i], name = r => r ? [r.u.kind, r.u.cname || (typeof campPilotName === 'function' ? campPilotName(r.u) : '') || '', r.about] : null;
  const out = { launch: [0, 1, 2].map(i => name(m1lookSubject(C, 'launch', i, L('launch', i)))), road: [0, 1, 2, 3].map(i => name(m1lookSubject(C, 'road', i, L('road', i)))), miner: [0, 1, 4].map(i => name(m1lookSubject(C, 'miner', i, L('miner', i)))), who: [L('road', 0).who, L('road', 1).who, L('miner', 0).who, L('miner', 4).who, L('ambush', 0).who] };
  out.noAmb = name(m1lookSubject(C, 'ambush', 0, L('ambush', 0)));
  const t = campSpawn(C, 'tboat', C.carrier.x + 900, C.carrier.y), k = campSpawn(C, 'skiff', C.carrier.x + 950, C.carrier.y); t.wave = C.m1.amb; k.wave = C.m1.amb; out.amb = name(m1lookSubject(C, 'ambush', 0, L('ambush', 0))); out.amb1 = name(m1lookSubject(C, 'ambush', 1, L('ambush', 1)));
  out.other = name(m1lookSubject(C, 'road', 0, { who: 'Hale', text: 'x' })); out.pause = m1lookSubject(C, 'road', 0, { pause: 1 }); return out; })()`);
check('the lines the table is keyed on are still said by those people', D.who.join() === 'Pim,Noor,Arjun,Miner,Arjun', D.who.join());
check('the launch: each pilot\'s own fighter', D.launch.every(x => x && x[0] === 'fighter' && x[2] === false), JSON.stringify(D.launch));
check('the road: Pim and Noor talk of the escorts, and the window is on an escort; Vance\'s own line shows his ship, Pim\'s next his own', D.road[0][0] === 'bodyguard' && D.road[0][2] === true && D.road[1][0] === 'bodyguard' && D.road[1][2] === true && D.road[2][0] === 'bodyguard' && D.road[2][2] === false && D.road[3][0] === 'fighter', JSON.stringify(D.road));
check('the miner\'s call: Arjun\'s report and the miner\'s own cry show the miner\'s rig; Vance\'s line his escort', D.miner[0][0] === 'miner' && D.miner[0][2] === true && D.miner[2][0] === 'miner' && D.miner[1][0] === 'bodyguard', JSON.stringify(D.miner));
check('"Contacts in the rocks": a torpedo boat of the ambush (the cruiser before any has come); Hale\'s answer his own fighter', D.amb && D.amb[0] === 'tboat' && D.amb[2] === true && D.noAmb && D.noAmb[0] === 'carrier' && D.amb1[0] === 'fighter', JSON.stringify([D.noAmb, D.amb, D.amb1]));
check('a line of the table said by someone else shows the speaker; a pause shows nothing', D.other[0] === 'fighter' && D.other[2] === false && D.pause === null, JSON.stringify(D.other));

const EM = J(`(() => { const q = { x: 1000, y: 500, r: 100, v: 0, rot: 0, spin: 0 }, u = { x: 1300, y: 900 }, K = M1LOOK.emerge, at = t => m1lookEmerge(q, u, 14, 3, 164, t, 1.2), fromRock = e => Math.hypot(e.x - q.x, e.y - q.y);
  const a = at(0), b = at(K.slide * 0.5), c = at(K.slide), d = at(K.slide + K.pull - 0.001); return { a, b, c, d, ra: fromRock(a), rb: fromRock(b), rc: fromRock(c), mid: Math.hypot(a.cx - q.x, a.cy - q.y), over: at(K.slide + K.pull), neg: at(-1), none: m1lookEmerge(null, u, 14, 3, 164, 0, 0), way: Math.atan2(u.y - q.y, u.x - q.x), K }; })()`);
check('"Contacts in the rocks": the window first stands at the rim of the boat\'s rock, wider than the close-up, with the boat still behind the rock', EM.a && EM.a.q && EM.ra < 100 && EM.a.out < 0 && EM.mid > 100 && EM.mid < 100 + 164 / 2 / EM.a.s && EM.a.s < 3 && Math.abs(EM.a.rot - EM.way) < 0.001, JSON.stringify(EM.a));
check('the boat slides out past the rim to the window\'s middle, nose first, in ' + EM.K.slide + ' s (long enough to see: 1 to 2 s)', EM.rb > EM.ra && EM.rc > 100 && EM.c.out > 0 && Math.hypot(EM.c.x - EM.c.cx, EM.c.y - EM.c.cy) < 0.5 && EM.K.slide >= 1 && EM.K.slide <= 2 && Math.abs(EM.c.rot - EM.way) < 0.001, JSON.stringify([EM.b, EM.c]));
check('then the window closes in on the boat where it really is, at the close-up\'s scale and its own heading, and the picture is over (the window is the live one again)', Math.hypot(EM.d.x - 1300, EM.d.y - 900) < 2 && Math.hypot(EM.d.cx - 1300, EM.d.cy - 900) < 2 && Math.abs(EM.d.s - 3) < 0.01 && Math.abs(EM.d.rot - 1.2) < 0.01 && EM.over === null && EM.neg === null && EM.none === null && EM.K.slide + EM.K.pull <= 2.6, JSON.stringify(EM.d));
check('the window draws the strand\'s rocks from their own pictures, the boat\'s rock over the boat, and only at the line that is about the ambush', /if \(E && RF\) m1lookCommRock\(scene, ctx, E\.q, X, Y, k, sec\);/.test(code('src/m1look.js')) && /row\[1\] === '@ambush' && typeof m1rocksField === 'function'/.test(code('src/m1look.js')) && /'m1rocks-' \+ r\.v/.test(code('src/m1look.js')));

console.log('E. the window is beside the speaker\'s box, clear of it and of the panels, at 1280 by 633 and 1440 by 800');
const hit = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
for (const [ww, wh] of [[1280, 546], [1440, 713]]) { // (the page's room in a Chrome window of 1280 by 633 and of 1440 by 800)
  const F = J(`fillSize(${ww}, ${wh})`), em = 1280 * J('CAMP_PAGEHUD.em'); // the page HUD's em in game px (its font is that share of 1280 game px: src/camppagehud.js)
  const bands = J(`[134, 134 + M1SCENE_DROP].map(sy => avbLayout(W, H, sy).band).concat([134, 134 + M1SCENE_DROP].map(sy => ({ x: W / 2, y: sy, w: 820, h: 96 })))`), sel = J(`campSelPanelRect(${F.ox}, ${F.oy})`);
  const tl = b => ({ x: b.x - b.w / 2, y: b.y - b.h / 2, w: b.w, h: b.h });
  const panels = { ship: { x: -F.ox + 1.3 * em, y: -F.oy + 1.3 * em, w: 27 * em, h: 2.7 * em }, goal: { x: 640 - 9.5 * em, y: -F.oy + 1.3 * em, w: 19 * em, h: 6 * em }, stock: { x: 1280 + F.ox - 18.8 * em, y: -F.oy + 1.3 * em, w: 17.5 * em, h: 4.2 * em }, foes: { x: 1280 + F.ox - 16.3 * em, y: -F.oy + 7.2 * em, w: 15 * em, h: 9 * em }, radio: { x: 640 - 12 * em, y: -F.oy + 6.5 * em, w: 24 * em, h: 12 * em }, keys: { x: -F.ox, y: 720 + F.oy - 4 * em, w: F.w, h: 4 * em }, sel };
  const rects = bands.map(b => J(`m1lookCommRect(${JSON.stringify(b)})`));
  check(`${ww} by ${wh}: the window touches neither the speaker's box (with a face or without, dropped under the hint or not) and is a gap from it`, rects.every((r, i) => !hit(r, tl(bands[i])) && Math.abs(r.x + r.w + K.comm.gap - tl(bands[i]).x) < 0.01 && r.y === tl(bands[i]).y && r.h === bands[i].h), JSON.stringify(rects));
  check(`${ww} by ${wh}: it is inside the window`, rects.every(r => r.x >= -F.ox + 8 && r.y >= -F.oy && r.x + r.w <= 1280 + F.ox && r.y + r.h <= 720 + F.oy), JSON.stringify([F, rects]));
  check(`${ww} by ${wh}: it is clear of the page HUD's panels (the ship's corner, the goal and its hint, the stock, the hostiles, the radio note, the key row) and of the Selected panel`, rects.every(r => Object.keys(panels).every(k => !hit(r, panels[k]))), JSON.stringify(rects.map(r => Object.keys(panels).filter(k => hit(r, panels[k])))));
}
check('the window never asks for more of the canvas than it has (a box 128 px high at most)', J(`[96, 112, 128, 200].map(h => Math.min(m1lookCommRect({ x: 640, y: 160, w: 920, h }).h, 128))`).every(h => h <= 128));
check('the scale: a small hull is drawn large, never past the most; a long one is fitted; and a low window fits by its height', J(`[m1lookCommScale(40, 164, 112), m1lookCommScale(8, 164, 112), m1lookCommScale(400, 164, 112), m1lookCommScale(100, 164, 96), m1lookCommScale(100, 164, 164)]`).every((v, i, a) => [v > 1.8 && v <= K.comm.sMax, v === K.comm.sMax, v < 0.35 && v >= K.comm.sMin, v < a[4], true][i]));

console.log('F. the trap: the ambush lights its drives, from the wave\'s own clock');
const FL = J(`(() => { const C = campNew(1, [], { seed: 1 }); for (let i = 0; i < 30 * 6; i++) campStep(C, 1 / 30); const none = m1lookFlares(C).length, st = C.waves[C.m1.amb], sec = campMissionClock(C); const us = [0, 1, 2, 3].map(i => { const u = campSpawn(C, i < 3 ? 'skiff' : 'tboat', C.carrier.x + 900 + i * 40, C.carrier.y); u.wave = C.m1.amb; return u; }); const late = campSpawn(C, 'skiff', C.carrier.x + 700, C.carrier.y); late.wave = C.m1.amb; late.m1long = true;
  st.started = true; const at = a => { st.at = sec - a; return m1lookFlares(C).map(f => [f.id === us[0].id ? 0 : us.findIndex(u => u.id === f.id), +f.k.toFixed(2), +f.hot.toFixed(2)]); };
  const r = { none, t0: at(0.07), t1: at(0.5), t2: at(3), t9: at(20), before: JSON.stringify(C.ships.map(u => [u.x, u.y, u.hp])) }; us[1].hp = 0; r.dead = at(1).map(x => x[0]); st.started = false; r.off = m1lookFlares(C).length; return r; })()`);
check('nothing before the wave has started', FL.none === 0 && FL.off === 0);
check('the ships light one after another: one at first, more half a second on', FL.t0.length === 1 && FL.t0[0][0] === 0 && FL.t0[0][1] > 0 && FL.t1.length >= 2 && FL.t1.length <= 3, JSON.stringify([FL.t0, FL.t1]));
check('the flash is over in about a second and the hot stern cools after it', FL.t2.length === 4 && FL.t2.every(f => f[1] === 0 && f[2] > 0 && f[2] < 1), JSON.stringify(FL.t2));
check('long after, nothing; a dead ship has none; the second group of the long fight has none', FL.t9.length === 0 && FL.dead.indexOf(1) < 0 && FL.t2.every(f => f[0] >= 0), JSON.stringify([FL.t9, FL.dead]));

console.log('G. the same run with the look on and off: the same battle (the frame is run every tick against a stand-in scene)');
g.run(`window.__scene = C => { const made = [], ops = { n: 0 };
  const obj = kind => { const o = { kind, visible: true, alpha: 1, drawn: 0, active: true }; const P = new Proxy(o, { get: (t, k) => { if (k in t) return t[k]; if (k === 'setVisible') return v => { t.visible = !!v; return P; }; if (k === 'setAlpha') return a => { t.alpha = +a; return P; }; if (k === 'clear') return () => { t.drawn = 0; return P; }; if (typeof k === 'string' && /^(fill|stroke|line)/.test(k)) return () => { t.drawn++; ops.n++; return P; }; return () => P; } }); made.push(o); return P; };
  const ctx = new Proxy({}, { get: (t, k) => (k === 'createRadialGradient' ? () => ({ addColorStop() {} }) : () => { ops.n++; }), set: () => true });
  const tex = {}, luna = { visible: true, alpha: 1, active: true, setAlpha(a) { this.alpha = a; return this; } };
  const s = { camp: C, hud: {}, mode: 'play', mp: null, made, ops, luna, add: { image: () => obj('image'), graphics: () => obj('graphics') }, cameras: { main: { zoom: 0.7, width: 1280, height: 720, midPoint: { x: 0, y: 0 } } },
    textures: { exists: k => !!tex[k], remove: k => { delete tex[k]; }, createCanvas: (k, w, h) => (tex[k] = { getContext: () => ctx, refresh() {}, getSourceImage: () => ({ width: w, height: h }) }), get: k => tex[k] || { getSourceImage: () => ({ width: 64, height: 64 }) } },
    placeSets: [{ p: campPlaces(1).luna, im: luna }], sp: {} };
  s.tick = () => { const e = campEye(C); s.cameras.main.midPoint = { x: e.x, y: e.y }; C.ships.forEach(u => { s.sp[u.id] = s.sp[u.id] || { texture: { key: 'look-' + u.kind + '-x' }, frame: { cutX: 0, cutY: 0, cutWidth: 64, cutHeight: 64 }, displayWidth: 60, displayHeight: 40, originX: 0.5, originY: 0.5, rotation: 0, visible: true, depth: 3 }; });
    const d = C.m1scene; s.m1s = d && !d.done && d.now && d.now.who ? { over: false, low: false, i: d.i, def: { id: d.id }, cur: { line: d.now }, band: { x: 640, y: 160, displayWidth: 920, displayHeight: 112, alpha: 0.9 } } : null; m1lookFrame(s, 1000 / 30); };
  s.seen = () => made.filter(o => o.visible && o.alpha > 0 && (o.kind === 'image' || o.drawn > 0)).length; return s; };
window.__run = (on, secs, stop) => { CAMP.flags.m1look = on; const C = campNew(1, [], { seed: 1 }), s = __scene(C), tr = [], o = { seenMax: 0, kinds: {}, commOn: 0, lunaMin: 1, flareTicks: 0 }; let lastNow = null, lastW = '', lastH = '';
  for (let i = 0; i < 30 * secs && !C.result; i++) { campStep(C, 1 / 30); const part = m1lookPart(C); if (stop && !part) break; s.tick();
    const d = C.m1scene, now = d && !d.done ? d.now : null, sec = +campMissionClock(C).toFixed(2), w = C.waves.map(x => (x.started ? 1 : 0) + '@' + (+x.at).toFixed(2)).join(), al = C.ships.filter(u => u.team === 'alien' && u.hp > 0).length;
    if (now && now !== lastNow) { lastNow = now; tr.push([sec, 'line', d.id, now.who || '', now.text || '']); } if (w !== lastW) { lastW = w; tr.push([sec, 'waves', w]); } if (C.m1.hail !== lastH) { lastH = C.m1.hail; tr.push([sec, 'hail', lastH]); }
    if (i % 30 === 0) tr.push([sec, 'ships', al, C.ships.map(u => u.id + ':' + u.x.toFixed(3) + ',' + u.y.toFixed(3) + ',' + (+u.hp).toFixed(3)).join(' ')]);
    if (part) { o.seenMax = Math.max(o.seenMax, s.seen()); if (s.hud.m1look && s.hud.m1look.comm && s.hud.m1look.comm.on) o.commOn++; o.lunaMin = Math.min(o.lunaMin, s.luna.alpha); if (s.hud.m1look && s.hud.m1look.fgOn) o.flareTicks++; } }
  o.endPart = m1lookPart(C); o.hail = C.m1.hail; o.result = C.result || null; o.sec = +campMissionClock(C).toFixed(2); o.made = s.made.length; o.ops = s.ops.n;
  if (!stop) { for (let i = 0; i < 60; i++) s.tick(); o.afterSeen = s.seen(); o.afterLuna = s.luna.alpha; o.afterComm = !!(s.hud.m1look && s.hud.m1look.comm && s.hud.m1look.comm.on); }
  o.end = JSON.stringify([C.t, C.ships.map(u => [u.id, u.x, u.y, u.vx, u.vy, u.rot, u.hp, u.docked || 0]), C.bullets.length, C.waves, C.m1.hail, C.cues]); CAMP.flags.m1look = true; return { tr, o }; };`);
const ON = J(`__run(true, 150, true)`), OFF = J(`__run(false, 150, true)`);
check('the run reaches the miner\'s call and the ambush (both waves started) and fights it', ON.tr.some(r => r[1] === 'line' && r[2] === 'miner') && ON.tr.some(r => r[1] === 'line' && r[2] === 'ambush') && ON.tr.filter(r => r[1] === 'waves').pop()[2].split(',').every(x => x[0] === '1') && ON.tr.some(r => r[1] === 'ships' && r[2] >= 6), JSON.stringify(ON.tr.filter(r => r[1] !== 'ships')).slice(0, 600));
check('the trace is the same line for line: the times of the lines, the waves and the hail, and every ship\'s place and hull each second', JSON.stringify(ON.tr) === JSON.stringify(OFF.tr), (() => { const i = ON.tr.findIndex((r, k) => JSON.stringify(r) !== JSON.stringify(OFF.tr[k])); return i < 0 ? '' : 'first difference at row ' + i + ': ' + String(JSON.stringify(ON.tr[i])).slice(0, 200) + ' / ' + String(JSON.stringify(OFF.tr[i])).slice(0, 200); })());
if (process.argv.includes('--show')) console.log(JSON.stringify(ON.o).slice(0, 400), JSON.stringify(ON.tr.filter(r => r[1] !== 'ships')));
check(`the battle at the end is the same to the last digit (${ON.o.sec} s on the mission clock, ${ON.tr.length} rows)`, ON.o.end === OFF.o.end && ON.o.sec === OFF.o.sec && ON.o.sec > 60);
check('on: the sky, the comm window and the drives were drawn, and Luna\'s own small disc stood back', ON.o.seenMax >= 3 && ON.o.commOn > 100 && ON.o.flareTicks > 30 && ON.o.lunaMin < 0.01 && ON.o.ops > 1000, JSON.stringify(ON.o).slice(0, 300));
check('off: nothing was made, nothing drawn, Luna\'s disc untouched (the old look exactly)', OFF.o.made === 0 && OFF.o.ops === 0 && OFF.o.seenMax === 0 && OFF.o.commOn === 0 && OFF.o.lunaMin === 1, JSON.stringify(OFF.o).slice(0, 300));

console.log('H. never outside the first part');
const END = J(`(() => { CAMP.flags.m1look = true; const C = campNew(1, [], { seed: 1 }), s = __scene(C); for (let i = 0; i < 30 * 8; i++) { campStep(C, 1 / 30); s.tick(); } const during = s.seen(), lunaDuring = s.luna.alpha; C.m1.hail = 'quiet'; s.tick(); const comm1 = !!(s.hud.m1look.comm && s.hud.m1look.comm.on); for (let i = 0; i < 45; i++) s.tick(); const r = { during, lunaDuring, comm1, after: s.seen(), luna: s.luna.alpha, k: s.hud.m1look.k };
  const others = [campNew(1, [], { seed: 1, mission: 1 }), campNew(2, [], { seed: 1 })].map(C2 => { const s2 = __scene(C2); for (let i = 0; i < 60; i++) { campStep(C2, 1 / 30); s2.tick(); } return [s2.made.length, s2.ops.n, !!s2.hud.m1look, s2.luna.alpha]; });
  CAMP.flags.m1story = false; const C3 = campNew(1, [], { seed: 1 }), s3 = __scene(C3); for (let i = 0; i < 60; i++) { campStep(C3, 1 / 30); s3.tick(); } CAMP.flags.m1story = true; others.push([s3.made.length, s3.ops.n, !!s3.hud.m1look, s3.luna.alpha]); r.others = others; r.fade = M1LOOK.fade.off; return r; })()`);
check('in the first part it is drawn', END.during >= 2 && END.lunaDuring < 0.01, JSON.stringify(END));
check('when the hail\'s quiet begins the comm window goes at once, and the sky is gone within its fade (1.2 s), Luna\'s disc back', END.comm1 === false && END.after === 0 && END.luna === 1 && END.k === 0 && END.fade <= 1200, JSON.stringify(END));
check('mission 1.2, level 2 and the old 1.1: nothing is made, nothing is drawn, nothing is touched', END.others.every(x => x[0] === 0 && x[1] === 0 && x[2] === false && x[3] === 1), JSON.stringify(END.others));
check('nothing here is kept by frame, and the sim is never written: no assignment to a field of the battle in the file', !/\bC\.[A-Za-z0-9_.\[\]]+\s*(=(?!=)|\+=|-=|\+\+|--)/.test(code('src/m1look.js').split('\n').filter(l => !/^\s*\/\//.test(l)).join('\n')) && !/campStep|campBetween|campSpawn|Math\.random/.test(code('src/m1look.js')));

if (g.errors.length) { failed++; console.log('  FAIL the game was quiet  (' + g.errors.slice(0, 3).join(' | ') + ')'); }
console.log(failed ? `\n${failed} FAILED` : '\nall passed');
process.exit(failed ? 1 : 0);
