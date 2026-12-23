// smoke: the ghost brackets (src/campghostaim.js): while he holds fire the ship his guns would go for wears dim white corners, and over a spread of nose angles and ship places that ship is exactly the ship his next shot is sent at (the gun and the ghost read one function); no ghost with nothing to go for, on a friend, the cruiser, a dead ship or while he is aboard; firing: red corners and the aim line on the same ship, the line never while he only points; his own Tab mark is left as it was; ?ghostaim=0 is everything as before
// Troy, 22 Dec 2026: "it would be good for me to know in advance that shooting will target them"; "and yes .. red corners + aim line while firing". Run: node tests/ghostaim.mjs   (exit code 1 on a failed check). The picture is looked at in Chrome.
import { readFileSync } from 'node:fs';
import { nodeGame } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(typeof detail === 'string' ? detail : JSON.stringify(detail)).slice(0, 900) + ')' : ''}`); } };
const src = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
function mk(addr = '?preview=1', tune = '') { // cockpit 'table': the gun of the page he plays (the table's turret arc, 315 degrees); the plain gun's case sets its own
  const g = nodeGame({ m1story: 'table', cockpit: 'table', store: new Map() });
  const J = e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`));
  g.run(`{ location = { search: '${addr}', pathname: '/night-all/index.html' }; CAMP.cockpit.fleetq = 1; CAMP.cockpit.lockMode = 0; CAMP.cockpit.faceTarget = 0; campFleetQInstall(false); campWeInstall(false); ${tune}
    const C = window.C = campNew(1, [], { seed: 3, mission: 0 }); campCockpitStartPilot(C);
    window.__tick = k => { for (let i = 0; i < k; i++) { campStep(C, 1 / 60); C.events.length = 0; } };
    __tick(120); window.F = campCockpitFlown(C); C.cockpit.input.fire = false; C.waves.forEach(w => { w.at = 1e12; });
    window.S = { camp: C, mode: 'play', time: { now: 0 }, cameras: { main: { zoom: 1 } }, juice: { hitbar: { S: { bars: [] } } } };
    window.auto = CAMPJUICE.parts.find(p => p.id === 'autotgt'); window.ghost = CAMPJUICE.parts.find(p => p.id === 'ghostaim'); window.line = CAMPJUICE.parts.find(p => p.id === 'aimline'); if (ghost) ghost.reset(S);
    // a still hostile at a distance and an angle off his nose (degrees): a pirate that holds its place (the practice drone's own rule, src/campschool.js), seen
    window.foe = (d, deg, kind) => { const a = F.rot + deg * Math.PI / 180, x = F.x + Math.cos(a) * d, y = F.y + Math.sin(a) * d, u = campSpawn(C, kind || 'raider', x, y); u.school = { x0: x, y0: y, move: false }; u.seen = true; u.vx = 0; u.vy = 0; return u; };
    window.clear = () => { C.ships = C.ships.filter(u => u.team !== 'alien'); Object.keys(C.by).forEach(id => { if (C.by[id].team === 'alien') delete C.by[id]; }); C.tgt = ''; C.bullets.length = 0; S._autotgt = null; C.cockpit.autoId = ''; C.cockpit.autoLost = 0; C.cockpit.aim = null; F.vx = 0; F.vy = 0; F.rot = 0; C.cockpit.input.fire = false; C.cockpit.input.turn = 0; C.cockpit.input.thrust = 0; if (S.juice.ghostaim) { S.juice.ghostaim.fireAt = null; S.juice.ghostaim.M = null; } };
    // what he sees while he holds fire (a tick, the auto target's frame, a tick: the aim is this tick's), then ONE tick with the trigger down and the gun ready: the shot that leaves, and the ship it was sent at
    window.look = () => { __tick(1); if (auto && campJuiceOn('autotgt')) auto.frame(S); __tick(1); const M = campGhostAimModel(C, C.t, S.juice.ghostaim, campGhostAimAuto(S)); return M; };
    window.shoot = () => { const rot = F.rot, keep = campBullet; let made = null; campBullet = function (C2, from, r, sp, dmg, life, team, ahead, extra) { if (from === F && !made) made = { at: (extra && extra.turretId) || '', rot: r, straight: r === rot }; return keep.apply(this, arguments); }; /* the shot as the gun made it, before anything steers it */ try { C.cockpit.input.fire = true; C.cockpit.nextShot = C.t; __tick(1); } finally { campBullet = keep; C.cockpit.input.fire = false; } return made; };
    // the picture's stand-in: what a frame draws
    window.draw = part => { const out = { rects: 0, lines: 0, fill: null, alpha: null, stroke: null, w: null }; const g = { fillStyle: (c, a) => { out.fill = c; out.alpha = a; }, fillRect: () => { out.rects++; }, lineStyle: (w, c, a) => { out.w = w; out.stroke = c; out.sa = a; }, lineBetween: () => { out.lines++; } }; part.frame(S, 1 / 60, F, g); return out; }; }`);
  return { g, J, run: s => g.run(`{ ${s} }`) };
}
const ANG = [0, 8, -15, 25, -40, 60, -85, 110, -140, 170, 179], DIST = [0.15, 0.4, 0.7, 0.95, 1.1, 1.6];

console.log('A. the switch, and the one answer');
{ const { J } = mk();
  check('1 on in the table and on the page; ?ghostaim=0 and ?juice=0 turn it off', J('[CAMP.flags.ghostaim, campGhostAimOn(), !!ghost, ghost.flag]').join() === 'true,true,true,ghostaim' && mk('?preview=1&ghostaim=0').J('campGhostAimOn()') === false && mk('?preview=1&juice=0').J('campGhostAimOn()') === false);
  check('2 ONE answer to "who is the next shot sent at": the gun\'s own line asks campCockpitShotAim, and the ghost asks campCockpitShotUnit, which is the same function on the same aim', /helped = typeof campCockpitShotAim === 'function' && !!campCockpitShotAim\(A\)/.test(src('src/campcockpit.js')) && /function campCockpitShotUnit\(C\) \{ const A = C && C\.cockpit \? campCockpitShotAim\(C\.cockpit\.aim\)/.test(src('src/campcockpitaim.js')) && /return campCockpitShotUnit\(C\);/.test(src('src/campghostaim.js')));
  check('3 the ghost writes no rule of its own: no cone, no range, no nearest, no angle in its file', !/Math\.atan2|Math\.hypot|campDist|aimCone|turretArc\b(?! degrees)|\.sort\(/.test(src('src/campghostaim.js').split('\n').filter(l => !/^\s*\/\//.test(l)).join('\n')));
}
console.log('B. THE GHOST IS THE TRUTH: over a spread of nose angles and places, the ghosted ship is the ship the next shot is sent at');
for (const [name, tune, turret] of [['the page he plays (the guns are turrets over 315 degrees)', '', true], ['the plain gun (no turret arc: a 20 degree cone each side of the nose)', 'CAMP.cockpit.turretArc = 0; CAMP.cockpit.aimCone = 20;', false]]) {
  const { g, J, run } = mk('?preview=1', tune);
  run(`window.__rows = []; const R = campCockpitAimReach(C, true), ANG = ${JSON.stringify(ANG)}, DIST = ${JSON.stringify(DIST)};
    const one = (label, set) => { clear(); const us = set(R) || []; const M = look(); const before = M ? M.id : ''; const sh = shoot(); const u = before ? C.by[before] : null;
      __rows.push({ label, ghost: before, corners: M ? M.corners : '', shot: sh ? sh.at : 'none', straight: sh ? sh.straight : null, led: sh && u ? sh.rot === C.cockpit.aim.shot && C.cockpit.aim.id === before : null, arc: +CAMP.cockpit.turretArc, ids: us.map(x => x.id) }); };
    ANG.forEach(a => DIST.forEach(d => one('one ship ' + a + ' deg ' + d + ' reach', R => [foe(R * d, a)])));
    ANG.forEach((a, i) => one('two ships ' + a, R => [foe(R * 0.5, a), foe(R * 0.3, ANG[(i + 4) % ANG.length])]));
    ANG.forEach((a, i) => one('three ships, nose swung ' + a, R => { const us = [foe(R * 0.6, 0), foe(R * 0.35, 70), foe(R * 0.8, -30)]; F.rot = a * Math.PI / 180; return us; }));
    ANG.forEach((a, i) => one('he marked the far one himself ' + a, R => { const us = [foe(R * 0.3, a), foe(R * 0.7, ANG[(i + 3) % ANG.length])]; campTgtHold(C, us[1].id); return us; }));
    one('nothing in sight', () => []);`);
  const rows = J('__rows'), bad = rows.filter(r => r.shot === 'none' || (turret && r.ghost !== r.shot) || (r.ghost ? !r.led : !r.straight || r.shot !== ''));
  check(`1 ${name}: ${rows.length} places, and in every one the ghosted ship is exactly the ship the shot of the very next tick is sent at${turret ? ' (the bolt carries its id)' : ' (the bolt leaves along the lead to it)'}; no ghost, and the shot flies straight along the nose at nobody`, bad.length === 0 && rows.length === ANG.length * DIST.length + ANG.length * 3 + 1, bad.slice(0, 4));
  check('2 the spread has both kinds, many times: a ship ghosted, and nothing ghosted', rows.filter(r => r.ghost).length >= 20 && rows.filter(r => !r.ghost).length >= 10, [rows.filter(r => r.ghost).length, rows.filter(r => !r.ghost).length]);
  check('3 a ghost is only ever on a ship that is there, alive and hostile', J('__rows.length') > 0 && rows.every(r => !r.ghost || r.ids.indexOf(r.ghost) >= 0));
  check('4 the ship HE marked is never given a ghost on top (its own mark stands); a mark the game put on is the ghost', rows.filter(r => /he marked/.test(r.label) && r.ghost === r.ids[1]).every(r => r.corners === 'kept') && rows.filter(r => /one ship/.test(r.label) && r.ghost).every(r => r.corners === 'ghost') && rows.filter(r => /he marked/.test(r.label) && r.ghost === r.ids[1]).length >= 3, rows.filter(r => /he marked/.test(r.label)).map(r => r.corners));
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}
console.log('C. no ghost where no shot would go');
{ const { g, J, run } = mk();
  check('1 only friends and the cruiser ahead: no ghost, whatever his nose is on', J(`(() => { clear(); const out = []; C.ships.filter(u => u.team === 'earth' && u !== F).forEach(u => { F.rot = Math.atan2(u.y - F.y, u.x - F.x); const M = look(); out.push(M ? M.id : ''); }); return [out.length >= 3, out.join('')]; })()`).join() === 'true,');
  check('2 a dead ship is never ghosted: the one ahead dies and the ghost is gone (or on the next ship the guns go for, never on the wreck)', J(`(() => { clear(); const a = foe(300, 0), b = foe(500, 30); const m1 = look().id; campHurt(C, a, 99999, F.id); const M = look(); return [m1 === a.id, M ? M.id === b.id : 'none', campGhostAimUnit(C) !== a]; })()`).join() === 'true,true,true');
  check('3 past the guns\' reach: no ghost; inside it: a ghost', J(`(() => { clear(); const R = campCockpitAimReach(C, true); foe(R * 1.3, 0); const a = look(); clear(); foe(R * 0.9, 0); const b = look(); return [!!a, !!b]; })()`).join() === 'false,true');
  check('4 a practice drone of First Flight is a hostile the guns go for: it is ghosted like any other', J(`(() => { clear(); const u = foe(300, 5, 'skiff'); u.cname = 'Practice drone'; const M = look(); return [M && M.id === u.id, M && M.corners]; })()`).join() === 'true,ghost');
  check('5 aboard the cruiser (the deck, the lift): no ghost; nobody flown: no ghost', J(`(() => { clear(); foe(300, 0); look(); const D = campDock0S(C), st = D.st; D.st = 'deck'; const pad = campDock0OnPad(C), a = pad ? campGhostAimModel(C, C.t, {}, '') : 'not on the pad'; D.st = st; const id = C.cockpit.id; const ck = C.cockpit; C.cockpit = null; const b = campGhostAimModel(C, C.t, {}, ''); C.cockpit = ck; return [a, b, !!campGhostAimModel(C, C.t, {}, '')]; })()`).join() === ',,true');
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}
console.log('D. pointing: dim white corners and no line. Firing: red corners and the aim line, on the same ship');
{ const { g, J, run } = mk();
  run(`clear(); window.__u = foe(400, 10); window.__M = look(); window.__d = draw(ghost); window.__hide = campGhostAimHides(S, __u); window.__al = draw(line);`);
  check('1 only pointing: eight thin white rectangles (four corners), half as strong, and NO line', J('[__M.id === __u.id, __M.firing, __M.corners, __M.line, __d.rects, __d.fill, __d.alpha, __d.lines]').join() === 'true,false,ghost,false,8,16777215,0.5,0');
  check('2 the ghost is 1.2 px, a little larger than the red corners, and it breathes slowly', J(`(() => { const a = campGhostAimCorners(__u, 1, 0, 0, false), b = campGhostAimCorners(__u, 1, 0, 0, true), c = campGhostAimCorners(__u, 1, 0, 314, false); const thin = Math.min(a.rects[0][3], a.rects[0][2]), thick = Math.min(b.rects[0][3], b.rects[0][2]); return [Math.round(thin * 10) / 10, Math.round(thick * 10) / 10, a.h > b.h, a.h / b.h < 1.2, c.h !== a.h, Math.abs(c.h - a.h) <= 1.5 + 1e-9]; })()`).join() === '1.2,2.4,true,true,true,true');
  check('3 the target\'s own corners leave that one mark to the ghost (the game put it on), so the ship never wears both', J('__hide') === true && /campGhostAimHides\(s, pk\.hostile\) \? 0 : 1/.test(src('src/camptargetdraw.js')));
  check('4 the old aim line (to the enemy he last hit, 4 s, firing or not) draws nothing while this switch is on', J(`(() => { S.juice.hitbar.S.bars = [{ id: __u.id, hitAt: campHitBarClock(S), deadAt: -1e9 }]; const a = draw(line).lines; S.juice.hitbar.S.bars = []; return a; })()`) === 0);
  run(`C.cockpit.input.fire = true; __tick(1); window.__F = campGhostAimModel(C, C.t, S.juice.ghostaim, campGhostAimAuto(S)); window.__fd = draw(ghost);`);
  check('5 FIRING: solid red corners (the target\'s own red, 2.4 px) AND the red aim line, both on the ship the shot is sent at', J('[__F.id === __u.id, __F.firing, __F.corners, __F.line, __fd.rects, __fd.fill === CAMPTGT.color, __fd.alpha, __fd.lines > 3, __fd.stroke === CAMPAIMLINE.color]').join() === 'true,true,red,true,8,true,1,true,true', J('__fd'));
  check('6 and that ship is the one the bolt of this tick was sent at', J('(() => { const b = C.bullets.filter(x => x.from === F.id).pop(); return b && b.turretId === __F.id; })()') === true);
  run(`C.cockpit.input.fire = false; window.__h = []; for (let i = 0; i < 30; i++) { __tick(1); const M = campGhostAimModel(C, C.t, S.juice.ghostaim, campGhostAimAuto(S)); __h.push(M ? (M.line ? 'L' : 'g') : '-'); }`);
  check('7 the trigger let go: the red corners and the line stay about 0.3 s (no flicker between the shots of a burst), then it is the ghost again and the line is gone', /^L{17,19}g+$/.test(J('__h').join('')), J('__h').join(''));
  run(`clear(); window.__a = foe(350, 0); window.__b = foe(600, 40); campTgtHold(C, __b.id); look(); S._autotgt = { mine: '' }; window.__K = campGhostAimModel(C, C.t, S.juice.ghostaim, campGhostAimAuto(S)); window.__kd = draw(ghost); C.cockpit.input.fire = true; __tick(1); window.__kf = draw(ghost); C.cockpit.input.fire = false;`);
  check('8 a ship HE marked with Tab: its own mark is left exactly as it was (no ghost drawn on it, nothing hidden); firing at it brings only the aim line', J('[__K.id === __b.id, __K.corners, __kd.rects, __kd.lines, campGhostAimHides(S, __b), __kf.rects, __kf.lines > 3]').join() === 'true,kept,0,0,false,0,true', J('[__K, __kd, __kf]'));
  check('9 nothing the guns would go for: nothing is drawn, firing or not', J(`(() => { clear(); const a = draw(ghost); C.cockpit.input.fire = true; __tick(1); const b = draw(ghost); C.cockpit.input.fire = false; return [a.rects, a.lines, b.rects, b.lines]; })()`).join() === '0,0,0,0');
  check('10 a view: a frame writes nothing to the battle', J(`(() => { clear(); foe(400, 10); look(); const snap = () => JSON.stringify([C.tgt, C.ships.map(u => [u.id, u.x, u.y, u.hp, JSON.stringify(u.order || null)]), C.bullets.length, C.cockpit.aim]); const a = snap(); draw(ghost); return a === snap(); })()`) === true);
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}
console.log('E. off: everything as it was');
{ const { g, J, run } = mk('?preview=1&ghostaim=0');
  run(`clear(); window.__u = foe(400, 10); look(); window.__d = draw(ghost); S.juice.hitbar.S.bars = [{ id: __u.id, hitAt: campHitBarClock(S), deadAt: -1e9 }]; window.__l = draw(line);`);
  check('1 ?ghostaim=0: no ghost, the target\'s own corners keep their mark, and the aim line is the old one (to the enemy he last hit, while he is not firing too)', J('[__d.rects, __d.lines, campGhostAimHides(S, __u), __l.lines > 3]').join() === '0,0,false,true', J('[__d, __l]'));
  check('2 the gun is the gun of before: the same answer with the switch off (the shot goes at the aim\'s ship inside the arc)', J(`(() => { const sh = shoot(); return sh && sh.at === __u.id; })()`) === true);
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}
check('the file is on the page after the aim line and the auto target it reads', (() => { const h = src('index.html'), at = f => h.indexOf('src="src/' + f + '.js"'); return at('campghostaim') > at('campautotgt') && at('campghostaim') > at('campaimline') && at('campghostaim') > at('campcockpitaim'); })());
console.log(failed ? `\nGHOST AIM FAIL (${failed} of ${n})` : `\nGHOST AIM PASS (${n} checks)`);
process.exit(failed ? 1 : 0);
