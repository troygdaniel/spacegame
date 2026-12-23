// smoke: pirates come apart as he shoots them down (Troy, 22 Dec 2026, option B): the stage from the hull's share (clean, scorched with thin smoke at 75%, cracked with dark smoke and sparks at 50%, burning at 25%), the kill a second of spin with a chain of pops before the blast; LOOKS ONLY: a fixed-seed battle is the same tick for tick (hull, place, the dead, the events, the kills) with it on and off; the flag off, ?wreck=0 and ?punch=0 are as before (plain Node, no Chrome)
// The rule is src/campwreckstage.js, the picture src/campwreckdraw.js and a few asks in src/camppunchdraw.js; the numbers are CAMP.wreck; the switch is CAMP.flags.wreck. Run: node tests/wreckstage.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(typeof detail === 'string' ? detail : JSON.stringify(detail)).slice(0, 900) + ')' : ''}`); } };
const src = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const mk = (wreck = 'table', more = {}) => { const g = nodeGame({ punch: 'table', wreck, store: new Map(), ...more }); const J = e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`)); return { g, J }; };

console.log('A. the switch');
{ const { g, J } = mk();
  check('1 ON in the table with its numbers; a node test that has no word of it has it off; ?wreck=0 turns it off; so does the punch look off (it rides its sparks and kills)', J('[CAMP.flags.wreck, campWreckOn(), typeof CAMP.wreck.kill.spinMs]').join() === 'true,true,number' && mk(false).J('campWreckOn()') === false && nodeGame({ store: new Map() }).run('campWreckOn()') === false
    && J(`(() => { location = { search: '?preview=1&wreck=0' }; const a = campWreckOn(); location = { search: '?preview=1&wreckage=0' }; const b = campWreckOn(); location = { search: '' }; CAMP.flags.punch = false; const c = campWreckOn(); CAMP.flags.punch = true; return [a, b, c]; })()`).join() === 'false,true,false');
  console.log('B. the stage from the hull');
  const st = f => J(`campWreckStage(${f})`);
  check('2 the thresholds are three quarters, a half and a quarter', J('CAMP.wreck.stage').join() === '0.75,0.5,0.25');
  check('3 clean from whole down to 75%; stage 1 under 75%; stage 2 under 50%; stage 3 under 25%; a dead ship has none', [1, 0.9, 0.75].every(f => st(f) === 0) && [0.7499, 0.6, 0.5].every(f => st(f) === 1) && [0.4999, 0.3, 0.25].every(f => st(f) === 2) && [0.2499, 0.1, 0.001].every(f => st(f) === 3) && st(0) === 0 && st(-1) === 0 && st('"x"') === 0);
  check('4 the stage only falls as the hull does (every share from 1 to 0)', J('(() => { let last = 0, ok = true; for (let f = 1; f > 0.001; f -= 0.001) { const s = campWreckStage(f); if (s < last) ok = false; last = s; } return ok && last === 3; })()') === true);
  check('5 by stage: no smoke, thin (the light smoke), dark and thicker (the heavy smoke, more often), heavy (more often still)', J('[0, 1, 2, 3].map(campWreckLevel)').join() === '0,1,2,2' && J('(() => { const e = [0, 1, 2, 3].map(campWreckEvery); return e[0] === 0 && e[1] > e[2] && e[2] > e[3] && e[3] > 0; })()') === true);
  check('6 scorch marks from stage 1 and more at each stage; the crack from stage 2; stray sparks from stage 2; fire behind it at stage 3 only', J('(() => { const m = [0, 1, 2, 3].map(campWreckMarks); return m[0] === 0 && m[1] >= 1 && m[2] > m[1] && m[3] >= m[2]; })()') === true && J('[0, 1, 2, 3].map(campWreckCrack)').join() === 'false,false,true,true' && J('[0, 1, 2, 3].map(s => campWreckSparkEvery(s) > 0)').join() === 'false,false,true,true' && J('[0, 1, 2, 3].map(s => campWreckFireEvery(s) > 0)').join() === 'false,false,false,true');
  check('7 a ship keeps its own marks (the same seed, the same places), all on the hull', J('(() => { const a = [0, 1, 2, 3, 4].map(i => campWreckMark(41, i, {})), b = [0, 1, 2, 3, 4].map(i => campWreckMark(41, i, {})); return JSON.stringify(a) === JSON.stringify(b) && a.every(m => Math.abs(m.along) <= 0.45 && Math.abs(m.side) <= 0.25 && m.r > 0 && m.r < 0.2); })()') === true);
  check('8 a puff of fire: bright at once, smaller and fainter, gone in about half a second', J('(() => { const a = campWreckFireAt(0, {}), b = campWreckFireAt(200, {}), c = campWreckFireAt(CAMP.wreck.fire.ms, {}); return a.a > b.a && b.a > 0 && a.r > b.r && a.hot === 1 && c.a === 0 && CAMP.wreck.fire.ms <= 600; })()') === true);
  console.log('C. the kill: a second of spin and pops, then the blast');
  check('9 the wreck spins for about a second (the break of the punch look was a quarter), then the same blast as before', J('campWreckBreakMs()') === 1000 && J(`campPunchKill('skiff', true, 0, false, {}).breakMs`) === 1000 && J(`(() => { const a = campPunchKill('skiff', true, 0, false, {}); return a.total - a.breakMs; })()`) === mk(false).J(`(() => { const a = campPunchKill('skiff', true, 0, false, {}); return a.total - a.breakMs; })()`) && mk(false).J(`campPunchKill('skiff', true, 0, false, {}).breakMs`) === 250);
  check('10 it turns faster and faster, one to two turns in all, one way or the other by the ship', J('(() => { const t = [0, 250, 500, 750, 1000].map(a => Math.abs(campWreckSpinAt(a, 5))), d = t.slice(1).map((v, i) => v - t[i]); const dirs = new Set(); for (let s = 1; s < 40; s++) dirs.add(Math.sign(campWreckSpinAt(1000, s))); return t[0] === 0 && d.every((v, i) => v > 0 && (!i || v > d[i - 1])) && t[4] >= 2 * Math.PI && t[4] <= 4 * Math.PI && dirs.size === 2; })()') === true);
  check('11 a chain of six pops spread over the spin, none in its first or last tenth, each a short white flash', J('(() => { const n = campWreckPopN(); const at = []; let last = 0; for (let a = 0; a <= 1000; a++) { const k = campWreckPops(a, 9); if (k > last) { at.push(a); last = k; } } return n === 6 && at.length === 6 && at[0] >= 100 && at[5] <= 900 && campWreckPops(1000, 9) === 6 && campWreckPopFlash(at[2] + 10, 9) === true && campWreckPopFlash(at[2] - 5, 9) === false; })()') === true);
  check('12 reduced motion: the kill is one stage, as the punch look has it', J(`campPunchKill('skiff', true, 0, true, {}).breakMs`) === 0);
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}
console.log('D. LOOKS ONLY: the fight is the same with it on and off');
{ const run = wreck => { const { g, J } = mk(wreck, { cockpit: 'table' });
    return J(`(() => { campLabEnsure(); const C = campNew('lab', [], { seed: 11 }); campCockpitStartPilot(C); for (let i = 0; i < 90; i++) campStep(C, 1 / 60); campLabSpawn(C, 'skiff', 3, 'ahead'); campLabSpawn(C, 'raider', 2, 'ahead');
      const log = [], ev = []; for (let i = 0; i < 60 * 40; i++) { campStep(C, 1 / 60); C.events.forEach(e => { if (e.type === 'boom' || e.type === 'hit') ev.push([i, e.type, e.id, e.by || '', Math.round(e.x), Math.round(e.y)]); }); C.events.length = 0; if (i % 30 === 0) log.push(C.ships.map(u => [u.id, Math.round(u.hp * 100), Math.round(u.x * 10), Math.round(u.y * 10), Math.round((u.rot || 0) * 1000)])); }
      return { on: campWreckOn(), log: JSON.stringify(log), ev: JSON.stringify(ev), booms: ev.filter(e => e[1] === 'boom').length, hits: ev.filter(e => e[1] === 'hit').length, kills: C.kills, t: C.t, left: C.ships.filter(u => u.team === 'alien' && u.hp > 0).length }; })()`); };
  const a = run('table'), b = run(false);
  check('1 the battle was a real one in both runs (hits, and ships shot down), with the look on in one and off in the other', a.on === true && b.on === false && a.hits > 20 && a.booms >= 1, [a.hits, a.booms, a.left]);
  check('2 every ship\'s hull, place and heading at every half second, the same', a.log === b.log);
  check('3 every hit and every death at the same tick, the same ship, the same place, by the same hand; the same kills and clock', a.ev === b.ev && JSON.stringify(a.kills) === JSON.stringify(b.kills) && a.t === b.t && a.left === b.left);
  check('4 no rule of the battle names the look: the sim, its AI, its guns and the bots have no word of it', ['src/campaign.js', 'src/campcockpit.js', 'src/campcockpitaim.js', 'src/campdogfight.js', 'src/aceflight.js', 'src/campwing.js', 'tools/campaign-bot.mjs', 'tools/economy-sim.mjs'].every(f => !/campWreck(?!age)|CAMP\.wreck\b|flags\.wreck\b/.test(src(f).replace(/campJuiceWreck\w*/g, ''))));
}
console.log('E. the picture, on a stand-in scene');
const SCENE = `window.mkScene = C => {
    const G = { n: { clear: 0, fillCircle: 0, lineBetween: 0, strokeCircle: 0, fillTriangle: 0 }, clear() { this.n.clear++; }, fillStyle() {}, lineStyle() {}, fillCircle() { this.n.fillCircle++; }, lineBetween() { this.n.lineBetween++; }, strokeCircle() { this.n.strokeCircle++; }, fillTriangle() { this.n.fillTriangle++; }, setDepth() { return this; }, setBlendMode() { return this; } };
    const mkIm = () => { const im = { made: true, active: true, scene: true, visible: false, x: 0, y: 0, tint: '', shown: 0, texture: { key: 'ship' }, rotation: 0, scaleX: 1, scaleY: 1 }; ['setDepth', 'setScale', 'setAlpha', 'setTexture', 'setFrame'].forEach(k => { im[k] = () => im; }); im.setRotation = r => { im.rotation = r; return im; }; im.setVisible = v => { im.visible = !!v; if (v) im.shown++; return im; }; im.setPosition = (x, y) => { im.x = x; im.y = y; return im; }; im.setTintFill = () => { im.tint = 'white'; return im; }; im.setTint = () => { im.tint = 'warm'; return im; }; im.clearTint = () => { im.tint = ''; return im; }; im.destroy = () => { im.active = false; im.scene = null; }; return im; };
    const S = { camp: C, mode: 'play', time: { now: 0 }, ims: [], sounds: [], sp: {}, add: { graphics: () => G, image: () => { const im = mkIm(); S.ims.push(im); return im; } }, textures: { exists: k => k !== 'punch-soft' }, cameras: { main: { zoom: 1, width: 1280, shakes: [], shake() { this.shakes.push(1); } } }, battleSound(kind, name) { this.sounds.push([kind, name, C.t]); }, G };
    S.syncSp = () => { C.ships.forEach(u => { const sp = S.sp[u.id] || (S.sp[u.id] = mkIm()); sp.x = u.x; sp.y = u.y; sp.rotation = u.rot; }); };
    campJuiceReset(S); return S; };`;
const scene = wreck => { const { g, J } = mk(wreck);
  g.run(`{ campLabEnsure(); CAMP.flags.cockpit = true; CAMPJUICE.parts.forEach(p => { if (p.flag !== 'punch' && p.flag !== 'wreck') CAMP.flags[p.flag] = false; }); ${SCENE}
    window.C = campNew('lab', [], { seed: 3 }); C.god = true; campStep(C, 2); window.me = C.ships.find(u => u.team === 'earth' && u.kind === 'fighter' && u.hp > 0); campCockpitTake(C, me.id); C.events.length = 0;
    window.S = mkScene(C); window.Q = S.juice.punch; window.V = S.juice.wreck2; S.syncSp();
    window.frame = (ms = 16) => { C.t += ms; S.syncSp(); campJuiceFrame(S, ms); };
    window.pf = { id: 'p9', kind: 'skiff', team: 'alien', faction: 'pirate', x: me.x + 300, y: me.y, vx: 0, vy: 0, rot: Math.PI, r: 10, hp: 30, maxHp: 30 }; C.ships.push(pf); C.by[pf.id] = pf; S.syncSp();
    window.at = f => { pf.hp = pf.maxHp * f; for (let i = 0; i < 40; i++) frame(); const t = C.t; for (let i = 0; i < 60; i++) frame(); return { marks: V ? V.marks : 0, fires: V ? V.fire.filter(p => p.t0 >= t).length : 0, light: Q.puffs.filter(p => p.t0 >= t && p.level === 1).length, heavy: Q.puffs.filter(p => p.t0 >= t && p.level === 2).length, sparks: Q.sparks.filter(p => p.t0 >= t).length }; };
    window.snap = () => JSON.stringify(C.ships.map(u => [u.id, u.hp, u.x, u.y, u.rot, u.vx, u.vy])); window.s0 = snap(); }`);
  return { g, J }; };
{ const { g, J } = scene('table');
  check('1 the piece is one of the feel pieces; its ring of fire is made once at the reset, at its cap', J(`!!CAMPJUICE.parts.find(p => p.id === 'wreck' && p.flag === 'wreck')`) && J('V.fire.length') === J('CAMP.wreck.fire.cap') && J('campWreckCaps()') <= 96);
  const s0 = J('at(0.9)'), s1 = J('at(0.6)'), s2 = J('at(0.4)'), s3 = J('at(0.15)');
  check('2 over 75%: clean (no mark, no smoke, no spark, no fire)', s0.marks === 0 && s0.light + s0.heavy + s0.sparks + s0.fires === 0, s0);
  check('3 75 to 50%: scorch marks and a thin light smoke; no fire, no sparks', s1.marks === J('CAMP.wreck.marks[1]') && s1.light >= 3 && s1.heavy === 0 && s1.fires === 0 && s1.sparks === 0, s1);
  check('4 50 to 25%: more scorch, the dark heavier smoke and more of it, stray sparks; still no fire behind it', s2.marks > s1.marks && s2.heavy > s1.light && s2.light === 0 && s2.sparks >= 2 && s2.fires === 0, s2);
  check('5 under 25%: fire trails behind it, the smoke is heavier still, sparks more often', s3.fires >= 10 && s3.heavy > s2.heavy && s3.sparks > s2.sparks && s3.marks >= s2.marks, s3);
  check('6 nothing of the battle was written by any of it', J('(() => { pf.hp = pf.maxHp; return snap() === s0; })()') === true);
  g.run(`for (let i = 0; i < 120; i++) frame(); campJuiceEvent(S, { type: 'hit', x: pf.x, y: pf.y, id: pf.id, hull: true, by: me.id, side: 'own', a: Math.PI }); window.e = { type: 'boom', x: pf.x, y: pf.y, big: false, id: pf.id, kind: 'skiff', team: 'alien', fac: 'pirate', by: me.id }; campJuiceEvent(S, e); window.late = campPunchKillLate(S, e); C.ships.splice(C.ships.indexOf(pf), 1); delete C.by[pf.id]; delete S.sp[pf.id];
    window.k = Q.kills.find(q => q.t0 > 0); window.im = k.im; window.rots = []; window.tints = new Set(); const t0 = C.t; S.sounds.length = 0; for (let i = 0; i < 59; i++) { frame(); rots.push(im.rotation); tints.add(im.tint); } window.mid = { vis: im.visible, blast: k.blast, pops: k.pops, sounds: S.sounds.length, fires: V.fire.filter(p => p.t0 >= t0).length, smoke: Q.puffs.filter(p => p.t0 >= t0).length, rings: S.G.n.strokeCircle };
    for (let i = 0; i < 6; i++) frame(); window.up = { vis: im.visible, blast: k.blast, sounds: S.sounds.length, at: S.sounds[0] ? S.sounds[0][2] - t0 : -1 };`);
  const mid = J('mid'), up = J('up');
  check('7 THE KILL: the ship is gone from the battle at once, and its picture stays, turning further every frame, warm and white at the pops, for the second', J('C.by.p9 === undefined') === true && mid.vis === true && mid.blast === false && J('rots.every((r, i) => !i || Math.abs(r - Math.PI) > Math.abs(rots[i - 1] - Math.PI))') === true && J('[...tints].sort().join()') === 'warm,white', [mid, J('rots.slice(0, 4)')]);
  check('8 in that second: all six pops, fire and dark smoke from the wreck, no blast yet and its sound held', mid.pops === 6 && mid.fires >= 12 && mid.smoke >= 8 && mid.sounds === 0, mid);
  check('9 then it goes up: the picture is gone, the blast and its sound come a second after the death; his kill\'s notes wait for it', up.vis === false && up.blast === true && up.sounds === 1 && up.at >= 1000 && up.at <= 1040 && J('late') === 1, [up, J('late')]);
  check('nothing was thrown, and no piece was switched off', g.errors.length === 0 && J('CAMPJUICE.parts.filter(p => p.dead).length') === 0, g.errors.join(' | '));
}
{ const { g, J } = scene(false);
  const s1 = J('at(0.6)'), s3 = J('at(0.15)');
  check('10 OFF: as before: clean down to a half (no mark, no smoke at 60%), no fire trail and no stray sparks under a quarter, the heavy smoke there as the punch look has it', J('V.marks') === 0 && s1.light + s1.heavy + s1.marks === 0 && s3.fires === 0 && s3.sparks === 0 && s3.marks === 0 && s3.heavy >= 3, [s1, s3]);
  check('11 OFF: the kill breaks for the quarter second, as before', J(`(() => { const e = { type: 'boom', x: pf.x, y: pf.y, big: false, id: pf.id, kind: 'skiff', team: 'alien', fac: 'pirate', by: me.id }; campJuiceEvent(S, e); return campPunchKillLate(S, e); })()`) === 0.25);
  check('nothing was thrown', g.errors.length === 0, g.errors.join(' | '));
}
console.log('F. the wiring');
check('the two files are on the page after the punch look; the test harness has it off unless a test asks', /camppunchdraw\.js"><\/script>\s*<script src="src\/campwreckstage\.js"><\/script>\s*<script src="src\/campwreckdraw\.js">/.test(src('index.html')) && /wreck !== 'table'/.test(src('tests/nodegame.mjs')));
console.log(failed ? `\nWRECK STAGE FAIL (${failed} of ${n})` : `\nWRECK STAGE PASS (${n} checks)`);
process.exit(failed ? 1 : 0);
