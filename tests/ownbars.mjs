// smoke: his own shield and hull under his ship while he is under fire (Troy, 22 Dec 2026): a hit on the fighter he flies puts two thin bars under it (the shield over the hull, the white piece that drains, the three colours, about 3 s then a fade, true while a shield fills, hull alone with no shield, reduced motion), screen-down at every heading and zoom; only his fighter; the hull arc is left out while they are up; the flag off, ?ownbars=0 and ?juice=0 are nothing at all; a fixed-seed battle is the same ship for ship with it on and off (plain Node, no Chrome)
// The rule is src/campownbars.js, the picture src/campownbarsdraw.js (a feel piece of src/campjuice.js); the numbers are CAMP.ownbars; the switch is CAMP.flags.ownbars.
// Run: node tests/ownbars.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';

let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 900) + ')' : ''}`); } };
const near = (a, b, eps = 1e-9) => Math.abs(a - b) <= eps;
const mk = (ownbars = 'table', more = {}) => { const g = nodeGame({ ownbars, store: new Map(), ...more }); const J = e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`)); return { g, J }; };

console.log('A. the switch and the numbers');
{
  const { g, J } = mk();
  check('1 the switch is ON in the table and its numbers are one block; a node test that has no word of it has it off', J('CAMP.flags.ownbars') === true && J('campOwnBarsOn()') === true && J('typeof CAMP.ownbars.hold') === 'number' && mk(false).J('campOwnBarsOn()') === false && nodeGame({ store: new Map() }).run('CAMP.flags.ownbars') === false);
  g.run(`location = { search: '?ownbars=0' }`);
  check('2 ?ownbars=0 turns the rule off (and ?ownbars=1 or another word does not)', J('campOwnBarsOn()') === false && (g.run(`location = { search: '?x=1&ownbars=off' }`), J('campOwnBarsOn()')) === false && (g.run(`location = { search: '?ownbars=1&hitbar=0' }`), J('campOwnBarsOn()')) === true);
  g.run(`location = { search: '' }`);
  const K = J('CAMP.ownbars');
  check('3 a few seconds after the last hit, then a fade; thin bars; the bands of the hostile bar', K.hold >= 2000 && K.hold <= 5000 && K.fade > 0 && K.fade <= 1000 && K.h <= 4 && K.shield.h <= 4 && K.amber === J('CAMP.hitbar.amber') && K.red === J('CAMP.hitbar.red'), JSON.stringify(K));
  const html = readFileSync(ROOT + '/index.html', 'utf8'), at = f => html.indexOf('src/' + f + '.js');
  check('4 the two files are on the page, the rule before the picture, after the feel hook, the hostile bar (its colours) and the fighters\' shield', at('campownbars') > 0 && at('campownbarsdraw') > at('campownbars') && at('campownbars') > at('campjuice') && at('campownbars') > at('camphitbar') && at('campownbars') > at('campfshield'));
}

console.log('B. the rule');
{
  const { g, J } = mk();
  const K = J('CAMP.ownbars'), col = J('CAMP.hitbar.colors');
  g.run(`window.S = campOwnBarsNew(); window.at = (now, still) => campOwnBarsAt(S, now, !!still, {});`);
  check('5 calm: nothing is up', J('at(0).a') === 0 && J('campOwnBarsAlpha(S, 5000, false)') === 0);
  g.run(`campOwnBarsHit(S, 1000, 1, 1, 1, 0.6, false);`);
  const a = J('at(1000)');
  check('6 a hit his shield took: both bars up at once at whole strength; the shield at 0.6 with a white piece up to 1; the hull whole and green, no white', a.a === 1 && near(a.sh, 0.6) && near(a.shTop, 1) && a.hull === 1 && a.hullTop === 1 && a.color === col.green, JSON.stringify(a));
  const mid = J(`at(${1000 + K.drainHold + K.drain / 2})`), end = J(`at(${1000 + K.drainHold + K.drain})`), held = J(`at(${1000 + K.drainHold - 1})`);
  check('7 the white piece waits, then drains away to what is left', near(held.shTop, 1) && mid.shTop < 1 && mid.shTop > 0.6 && near(end.shTop, 0.6), JSON.stringify([held, mid, end]));
  g.run(`campOwnBarsHit(S, 2000, 1, 0.5, 0.6, 0, false);`);
  const b = J('at(2000)');
  check('8 the next hit breaks the shield and bites the hull: the shield bar is empty (still there), the hull at 0.5, amber, white from 0.5 to 1', b.sh === 0 && near(b.shTop, 0.6) && near(b.hull, 0.5) && near(b.hullTop, 1) && b.color === col.amber, JSON.stringify(b));
  g.run(`campOwnBarsHit(S, 2500, 0.5, 0.2, 0, 0, false);`);
  check('9 under 30 percent the hull is red, and over 60 green', J('at(2500).color') === col.red && J('[campOwnBarsBand(0.61), campOwnBarsBand(0.6), campOwnBarsBand(0.3), campOwnBarsBand(0.29)]').join() === '0,1,1,2');
  check('10 they stay `hold` after the LAST hit, fade over `fade`, and are gone', J(`at(${2500 + K.hold - 1}).a`) === 1 && near(J(`at(${2500 + K.hold + K.fade / 2}).a`), 0.5, 1e-6) && J(`at(${2500 + K.hold + K.fade}).a`) === 0);
  g.run(`window.f1 = campOwnBarsFollow(S, 3500, 0.2, 0.4, false);`);
  const c = J('at(3500)');
  check('11 while they are up they are true: a shield that fills again grows, with no white, and that keeps them up no longer', J('f1') === true && near(c.sh, 0.4) && near(c.shTop, 0.4) && J(`at(${2500 + K.hold + K.fade}).a`) === 0, JSON.stringify(c));
  check('12 gone, nothing follows; the next hit starts from what he had just before it', J(`campOwnBarsFollow(S, 9000, 0.2, 1, false)`) === false && (g.run(`campOwnBarsHit(S, 9000, 0.2, 0.2, 1, 0.7, false);`), near(J('at(9000).shTop'), 1) && near(J('at(9000).sh'), 0.7) && near(J('at(9000).hullTop'), 0.2)));
  g.run(`window.S = campOwnBarsNew(); campOwnBarsHit(S, 1000, 1, 0.8, -1, -1, false);`);
  check('13 a fighter with no shield: the hull bar alone (no shield is made up)', J('at(1000).sh') === -1 && near(J('at(1000).hull'), 0.8) && near(J('at(1000).hullTop'), 1));
  g.run(`window.S = campOwnBarsNew(); campOwnBarsHit(S, 1000, 1, 0.8, 1, 0, true);`);
  check('14 reduced motion: the new length at once (no white piece) and no fade', near(J('at(1000, true).hullTop'), 0.8) && J('at(1000, true).shTop') === 0 && J(`at(${1000 + K.hold - 1}, true).a`) === 1 && J(`at(${1000 + K.hold + 1}, true).a`) === 0);
  check('15 the width follows the ship on the screen between its two ends', J('campOwnBarsWidth(10)') === K.w.min && J('campOwnBarsWidth(500)') === K.w.max && near(J('campOwnBarsWidth(50)'), 50 * K.w.k));
  const off = mk(false), z = J => [J('campOwnBarsHit(campOwnBarsNew(), 0, 1, 0.5, 1, 0, false)'), J('(() => { const S = campOwnBarsNew(); S.hitAt = 0; return campOwnBarsAt(S, 10, false, {}).a; })()'), J('campOwnBarsWidth(50)')].join();
  const addr = mk(); addr.g.run(`location = { search: '?ownbars=0' }`);
  check('16 the flag off and ?ownbars=0: every answer of the rule is zero', z(off.J) === 'false,0,0' && z(addr.J) === 'false,0,0', JSON.stringify([z(off.J), z(addr.J)]));
}

console.log('C. the picture, on a stand-in scene');
const SCENE = `window.mkScene = C => {
    const mkG = () => ({ n: { clear: 0, lineBetween: 0, fillCircle: 0, strokeCircle: 0, fillTriangle: 0, fillRect: 0 }, lines: [], style: null, destroyed: false, active: true, scene: true, clear() { this.n.clear++; this.lines.length = 0; }, fillStyle() {}, lineStyle(w, c, a) { this.style = [w, c, a]; }, fillCircle() { this.n.fillCircle++; }, lineBetween(x0, y0, x1, y1) { this.n.lineBetween++; this.lines.push({ x0, y0, x1, y1, w: this.style[0], c: this.style[1], a: this.style[2] }); }, strokeCircle() { this.n.strokeCircle++; }, fillTriangle() { this.n.fillTriangle++; }, fillRect() { this.n.fillRect++; }, setDepth(d) { this.depth = d; return this; }, setBlendMode(m) { this.blend = m; return this; }, destroy() { this.destroyed = true; this.active = false; this.scene = null; } });
    const mkIm = () => { const im = { active: true, scene: true, visible: false, x: 0, y: 0, rotation: 0, texture: { key: 'ship' }, scaleX: 1, scaleY: 1, displayWidth: 50, displayHeight: 30 }; ['setDepth', 'setScale', 'setAlpha', 'setTexture', 'setFrame', 'setTintFill', 'setTint', 'clearTint', 'setVisible', 'setOrigin', 'setBlendMode'].forEach(k => { im[k] = () => im; }); im.setPosition = (x, y) => { im.x = x; im.y = y; return im; }; im.setRotation = r => { im.rotation = r; return im; }; im.destroy = () => { im.active = false; im.scene = null; }; return im; };
    const S = { camp: C, mode: 'play', time: { now: 0 }, gs: [], sp: {}, add: { graphics: () => { const G = mkG(); S.gs.push(G); return G; }, image: () => mkIm() }, textures: { exists: k => k !== 'punch-soft' }, cameras: { main: { zoom: 1, rotation: 0, width: 1280, shake() {} } }, battleSound() {} };
    S.syncSp = () => { C.ships.forEach(u => { const sp = S.sp[u.id] || (S.sp[u.id] = mkIm()); sp.x = u.x; sp.y = u.y; sp.rotation = u.rot; }); };
    campJuiceReset(S); return S; };`;
{
  const { g, J } = mk('table', { hurtcues: 'table' });
  g.run(`{ campLabEnsure(); CAMP.flags.cockpit = true; CAMPJUICE.parts.forEach(p => { if (p.flag !== 'ownbars' && p.flag !== 'hurtcues') CAMP.flags[p.flag] = false; }); /* (the other pieces: off here, so what is counted is this piece's and the hull arc's) */ ${SCENE}
    window.C = campNew('lab', [], { seed: 3 }); campStep(C, 2); window.me = C.ships.find(u => u.team === 'earth' && u.kind === 'fighter' && u.hp > 0); campCockpitTake(C, me.id); C.events.length = 0;
    window.mate = C.ships.find(u => u.team === 'earth' && u.kind === 'fighter' && u.hp > 0 && u.id !== me.id);
    window.S = mkScene(C); window.Q = S.juice.ownbars; S.syncSp();
    window.frame = (ms = 16) => { C.t += ms; S.time.now += ms; S.syncSp(); campJuiceFrame(S, ms); };
    window.hurt = (u, dmg) => { campHurt(C, u, dmg, ''); C.events.splice(0).forEach(e => campJuiceEvent(S, e)); };
    window.OG = () => S.ownbarsG; window.arc = () => (S.juiceG ? S.juiceG.lines.length : 0);
    window.snap = () => JSON.stringify(C.ships.map(u => [u.id, u.hp, u.fsh, u.x, u.y, u.rot, u.vx, u.vy])); }`);
  const K = J('CAMP.ownbars'), col = J('CAMP.hitbar.colors'), shMax = J('campFShieldMax(C, me)');
  check('17 the piece is one of the feel pieces; he has a shield here (the fighters\' own, src/campfshield.js); calm, it has made no Graphics at all', J(`!!CAMPJUICE.parts.find(p => p.id === 'ownbars' && p.flag === 'ownbars')`) && J('campFShieldOn(C, me)') === true && (g.run('frame(); frame();'), J('S.gs.filter(x => x === S.ownbarsG).length')) === 0 && J('Q.count') === 0 && J('campOwnBarsUp(S)') === false);
  g.run(`window.s0 = snap(); hurt(me, ${shMax} * 0.4); window.s1 = snap(); frame();`);
  const L = J('OG().lines'), w = J('campOwnBarsWidth(50)'), y = J('me.y'), x = J('me.x');
  check('18 a hit his shield took whole: two bars of flat lines only (no circle, no ring, no text): the shield\'s track, what is left in cool blue, its white bite; the hull\'s track and the whole hull in green', J('Q.count') === 1 && L.length === 5 && L[0].c === col.back && L[1].c === col.shield && L[2].c === col.bite && L[3].c === col.back && L[4].c === col.green && J('OG().n.strokeCircle + OG().n.fillCircle + OG().n.fillTriangle + OG().n.fillRect') === 0 && J('campOwnBarsUp(S)') === true, JSON.stringify(L));
  check('19 they stand UNDER his ship (screen-down), level, centred on it, the shield over the hull, as wide as the ship allows', L.every(l => l.y0 > y + 20 && l.y0 < y + 50 && l.y0 === l.y1) && L[1].y0 < L[4].y0 && near((L[0].x0 + L[0].x1) / 2, x, 1e-6) && near(L[4].x1 - L[4].x0, w, 1e-6) && near(L[1].x1 - L[1].x0, w * 0.6, 1e-6) && near(L[2].x1 - L[2].x0, w * 0.4, 1e-6) && L[1].w === K.shield.h && L[4].w === K.h, JSON.stringify([L, x, y, w]));
  check('20 the picture wrote nothing to the sim (his hull, his shield and every ship are what the hit left)', J('snap()') === J('s1') && J('s0') !== J('s1'));
  g.run(`me.rot += 2; S.syncSp(); frame();`); const L2 = J('OG().lines');
  check('21 he turns his ship: the bars do not turn with it (the same level lines in the same place)', L2.length === 5 && L2.every((l, i) => l.y0 === l.y1 && near(l.y0, L[i].y0, 1e-6) && near(l.x0, L[i].x0, 1e-6)), JSON.stringify(L2));
  g.run(`me.x += 300; me.y -= 120; S.syncSp(); frame();`); const L3 = J('OG().lines');
  check('22 he flies on: they follow the ship', L3.every((l, i) => near(l.x0 - L[i].x0, 300, 1e-6) && near(l.y0 - L[i].y0, -120, 1e-6)));
  g.run(`S.cameras.main.zoom = 0.5; frame();`); const L4 = J('OG().lines'), x4 = J('me.x'), y4 = J('me.y');
  check('23 zoomed out to a half: the same thickness on the screen (twice as thick in the world), under the ship, and never narrower on the screen than the least width', L4.length === 5 && near(L4[4].w * 0.5, K.h) && L4.every(l => l.y0 > y4) && (L4[3].x1 - L4[3].x0) * 0.5 >= K.w.min && near((L4[3].x0 + L4[3].x1) / 2, x4, 1e-6), JSON.stringify(L4));
  g.run(`S.cameras.main.zoom = 1; S.cameras.main.rotation = Math.PI / 2; frame();`); const L5 = J('OG().lines');
  check('24 the view turned a quarter: the bars are still level on the SCREEN (upright lines in the world) on the screen-down side of the ship', L5.every(l => near(l.x0, l.x1, 1e-6) && Math.abs(l.y1 - l.y0) > 1) && L5.every(l => near(Math.abs(l.x0 - x4), Math.abs(L5[0].x0 - x4), 12)) && new Set(L5.map(l => Math.sign(l.x0 - x4))).size === 1, JSON.stringify(L5));
  g.run(`S.cameras.main.rotation = 0; hurt(me, ${shMax} * 0.6 + me.maxHp * 0.5); frame();`); const L6 = J('OG().lines');
  check('25 the next hit breaks the shield and takes half the hull: the shield bar is its track and a white piece, the hull amber with its white piece', L6.length === 5 && L6[1].c === col.bite && L6[3].c === col.amber && L6[4].c === col.bite && near(L6[3].x1 - L6[3].x0, w * 0.5, 1e-6), JSON.stringify(L6));
  check('26 while the bars are up the hull arc of the hurt cues is left out', J('arc()') === 0 && J('campHurtCuesOn()') === true, JSON.stringify(J('arc()')));
  g.run(`for (let i = 0; i < 100; i++) frame(16); window.midN = Q.count; for (let i = 0; i < 140; i++) frame(16); window.endN = Q.count; window.endL = OG().lines.length;`);
  check('27 they are still up 1.6 s after the hit and gone 3.8 s after it (nothing is left on the Graphics)', J('midN') === 1 && J('endN') === 0 && J('endL') === 0 && J('campOwnBarsUp(S)') === false);
  check('28 the bars gone and the hull hurt: the arc a hurt hull keeps is drawn again', J('me.hp / me.maxHp') < 0.6 && J('arc()') > 0, JSON.stringify([J('me.hp / me.maxHp'), J('arc()')]));
  g.run(`hurt(mate, 3); frame(); window.mateN = Q.count; campHurt(C, C.carrier, 5, ''); C.events.splice(0).forEach(e => campJuiceEvent(S, e)); frame(); window.carN = Q.count;`);
  check('29 a hit on a wingman or on the cruiser shows nothing: the bars are his fighter\'s only', J('mateN') === 0 && J('carN') === 0);
  g.run(`hurt(me, 1); frame(); window.mapN0 = Q.count; S.mp = true; frame(); window.mapN = Q.count; S.mp = false; frame(); window.backN = Q.count;`);
  check('30 under the Tab map nothing is drawn, and they are back when it closes', J('mapN0') === 1 && J('mapN') === 0 && J('backN') === 1);
  g.run(`location = { search: '?ownbars=0' }; frame(); window.offN = [Q.count, OG().lines.length, arc() > 0]; location = { search: '?juice=0' }; frame(); window.offJ = Q.count; location = { search: '' };`);
  check('31 ?ownbars=0 clears them at once and the hull arc is as it was; ?juice=0 too', J('offN').join() === '0,0,true' && J('offJ') === 0, JSON.stringify(J('offN')));
  g.run(`hurt(me, 1); frame(); window.oldG = OG(); campJuiceReset(S); window.fresh = [oldG.destroyed, S.ownbarsG === null, S.juice.ownbars.count];`);
  check('32 a battle started again: the old Graphics is destroyed and nothing is up', J('fresh').join() === 'true,true,0');
  check('33 the piece never threw', J(`!CAMPJUICE.parts.find(p => p.id === 'ownbars').dead`) && g.errors.filter(e => /ownbars/i.test(e)).length === 0, JSON.stringify(g.errors.slice(0, 2)));
}

console.log('D. a whole fight, on and off');
{
  const battle = (ownbars, addr) => {
    const g = nodeGame({ ownbars, toughpirates: 'table', hardfight: 'table', store: new Map() }), J = e => JSON.parse(g.run(`JSON.stringify(${e})`));
    g.run(`{ ${SCENE} location = { search: '?preview=1${addr || ''}', pathname: '/play/index.html' }; const C = window.C = campNew(1, [], { seed: 3, mission: 1 }); campCockpitStartPilot(C); const S = window.S = mkScene(C); window.hits = 0; window.shown = 0; window.lines = 0; window.withSh = 0;
      for (let i = 0; i < 60 * 120; i++) { const me = C.by[C.cockpit.id]; if (me && i % 20 === 0) { const f = C.ships.filter(u => u.team === 'alien' && u.hp > 0).sort((a, b) => campDist(a, me) - campDist(b, me))[0]; if (f) { const I = C.cockpit.input, da = campWrap(Math.atan2(f.y - me.y, f.x - me.x) - me.rot); I.turn = Math.max(-1, Math.min(1, da * 4)); I.thrust = 1; I.fire = true; } }
        campStep(C, 1 / 60); S.syncSp(); C.events.splice(0).forEach(e => { if (e.type === 'hit' && C.cockpit && e.id === C.cockpit.id) hits++; campJuiceEvent(S, e); }); S.time.now += 1000 / 60; campJuiceFrame(S, 1000 / 60); const Q = S.juice.ownbars; if (Q.count) { shown++; if (Q.S.sh >= 0) withSh++; } if (S.ownbarsG) lines = Math.max(lines, S.ownbarsG.lines.length); Object.keys(S.sp).forEach(id => { if (!C.by[id]) delete S.sp[id]; }); } }`);
    return { ships: J('C.ships.map(u => [u.id, u.kind, u.team, u.hp, u.x, u.y, u.rot, u.vx, u.vy])'), hits: J('hits'), shown: J('shown'), withSh: J('withSh'), lines: J('lines'), made: J('S.gs.filter(x => x === S.ownbarsG).length'), dead: J(`!!CAMPJUICE.parts.find(p => p.id === 'ownbars').dead`), errors: g.errors.filter(e => /ownbars/i.test(e)), t: J('C.t') };
  };
  const on = battle('table'), off = battle(false), addr = battle('table', '&ownbars=0');
  check('34 in 120 s of Mission 2 on the play page he is hit; with it on his bars are shown (shield and hull), on ONE Graphics, at most six lines; off and ?ownbars=0 show none and make no Graphics', on.hits > 3 && on.shown > 0 && on.withSh > 0 && on.lines <= 6 && on.made === 1 && off.shown === 0 && addr.shown === 0 && off.made === 0 && addr.made === 0 && !on.dead && on.errors.length === 0, JSON.stringify({ hits: on.hits, shown: [on.shown, off.shown, addr.shown], withSh: on.withSh, lines: on.lines, made: [on.made, off.made, addr.made], errors: on.errors, dead: on.dead }));
  check('35 the battle is the same ship for ship with it on, off and ?ownbars=0: every hull, place, heading and speed', on.ships.length > 5 && JSON.stringify(on.ships) === JSON.stringify(off.ships) && JSON.stringify(on.ships) === JSON.stringify(addr.ships) && on.hits === off.hits);
}

console.log(failed ? `\n${failed} of ${n} checks FAILED` : `\nall ${n} checks passed`);
process.exit(failed ? 1 : 0);
