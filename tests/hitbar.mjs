// smoke: he sees an enemy going down as he hits it (Troy, 22 Dec 2026): the hull bar a hit of his puts over a hostile (a first hit, more hits, the three colours, the white piece that drains, a shield's second bar, the true share with hardfight on, his wing's hit on his Tab target and on another ship, the cap, the fade, the kill, reduced motion), the rocking picture of a hostile near death; the flag off, ?hitbar=0 and ?juice=0 are nothing at all; a fixed-seed battle is the same ship for ship with it on and off (plain Node, no Chrome)
// The rule is src/camphitbar.js, the picture src/camphitbardraw.js (a feel piece of src/campjuice.js); the numbers are CAMP.hitbar; the switch is CAMP.flags.hitbar.
// Run: node tests/hitbar.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';

let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 900) + ')' : ''}`); } };
const near = (a, b, eps = 1e-9) => Math.abs(a - b) <= eps;
const mk = (hitbar = 'table', more = {}) => { const g = nodeGame({ hitbar, store: new Map(), ...more }); const J = e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`)); return { g, J }; };

console.log('A. the switch and the numbers');
{
  const { g, J } = mk();
  check('1 the switch is ON in the table and its numbers are one block; a node test that has no word of it has it off', J('CAMP.flags.hitbar') === true && J('campHitBarOn()') === true && J('typeof CAMP.hitbar.hold') === 'number' && mk(false).J('CAMP.flags.hitbar') === false && mk(false).J('campHitBarOn()') === false && nodeGame({ store: new Map() }).run('CAMP.flags.hitbar') === false);
  g.run(`location = { search: '?hitbar=0' }`);
  check('2 ?hitbar=0 turns the rule off (and ?hitbar=1 or another word does not)', J('campHitBarOn()') === false && (g.run(`location = { search: '?x=1&hitbar=off' }`), J('campHitBarOn()')) === false && (g.run(`location = { search: '?hitbar=1&punch=0' }`), J('campHitBarOn()')) === true);
  g.run(`location = { search: '' }`);
  check('3 Troy\'s numbers: up about 3 s after the last hit, a fade of about 300 ms, a drain of about 350 ms, gone on a kill inside the break, at most 8 bars', J('CAMP.hitbar.hold') === 3000 && J('CAMP.hitbar.fade') === 300 && J('CAMP.hitbar.drain') === 350 && J('CAMP.hitbar.killMs') < J('CAMP.punch.kill.breakMs') && J('campHitBarCap()') === 8 && (g.run('CAMP.hitbar.cap = 40'), J('campHitBarCap()')) === 8 && (g.run('CAMP.hitbar.cap = 8'), true));
}

console.log('B. a hit, and more hits');
{
  const { g, J } = mk();
  g.run(`window.S = campHitBarNew(); window.at = (id, now, still) => { const b = campHitBarFind(S, id); return b ? campHitBarAt(b, now, !!still, {}) : null; }; window.live = now => S.bars.filter(b => campHitBarAlpha(b, now, false) > 0).length;`);
  check('4 a fresh memory has the cap\'s records and nothing up', J('S.bars.length') === 8 && J('live(0)') === 0);
  g.run(`window.b1 = !!campHitBarHit(S, 1000, 'p1', 1, 0.8, -1, -1, true, false);`);
  const a0 = J('at("p1", 1000)');
  check('5 a first hit of his: a bar is up at once, whole strength, at what is left (0.8), green, with the white piece from 0.8 up to 1, and no shield bar', J('b1') && a0.a === 1 && near(a0.frac, 0.8) && near(a0.top, 1) && a0.color === J('CAMP.hitbar.colors.green') && a0.sh === -1 && J('live(1000)') === 1, JSON.stringify(a0));
  const K = J('CAMP.hitbar'), mid = J(`at("p1", ${1000 + K.drainHold + K.drain / 2})`), end = J(`at("p1", ${1000 + K.drainHold + K.drain})`), held = J(`at("p1", ${1000 + K.drainHold - 1})`);
  check('6 the white piece stands a moment, then drains away in about 350 ms: part way at the middle, none at the end; the bar itself has not moved', near(held.top, 1) && mid.top > 0.8 && mid.top < 1 && near(end.top, 0.8) && near(mid.frac, 0.8) && near(end.frac, 0.8) && mid.a === 1, JSON.stringify([held, mid, end]));
  g.run(`campHitBarHit(S, 1200, 'p1', 0.8, 0.7, -1, -1, true, false);`);
  const a2 = J('at("p1", 1200)'), mid1 = J('(() => { const T = campHitBarNew(); campHitBarHit(T, 1000, "x", 1, 0.8, -1, -1, true, false); return campHitBarAt(T.bars[0], 1200, false, {}).top; })()');
  check('7 a second hit while the first still drains: the bar is at 0.7 and the white runs on from what was left of the first bite (one bar, not two)', near(a2.frac, 0.7) && near(a2.top, mid1) && a2.top > 0.8 && J('live(1200)') === 1 && J('S.bars.filter(b => b.id === "p1").length') === 1, JSON.stringify([a2, mid1]));
  check('8 it stays 3 s after the LAST hit, then fades over 300 ms and is gone', J(`at("p1", ${1200 + K.hold - 1})`).a === 1 && near(J(`at("p1", ${1200 + K.hold + K.fade / 2})`).a, 0.5) && J(`at("p1", ${1200 + K.hold + K.fade})`).a === 0 && J(`live(${1200 + K.hold + K.fade})`) === 0 && J(`at("p1", ${1000 + K.hold + 100})`).a === 1);
  g.run(`campHitBarHit(S, 9000, 'p1', 0.7, 0.65, -1, -1, true, false);`);
  check('9 a hit long after: the same ship\'s bar comes up afresh, with only the new bite in white', near(J('at("p1", 9000)').top, 0.7) && near(J('at("p1", 9000)').frac, 0.65) && J('at("p1", 9000)').a === 1);
}

console.log('C. the colours');
{
  const { g, J } = mk();
  const c = J('CAMP.hitbar.colors'), col = f => J(`campHitBarColor(${f})`), band = f => J(`campHitBarBand(${f})`);
  check('10 green over 60 percent, amber down to 30, red under', col(1) === c.green && col(0.61) === c.green && col(0.6) === c.amber && col(0.45) === c.amber && col(0.3) === c.amber && col(0.29) === c.red && col(0.01) === c.red && [band(0.9), band(0.5), band(0.1)].join() === '0,1,2');
  check('11 the three are three colours, the bite is white, the shield a cool blue (more blue than red), and no two are the same', new Set([c.green, c.amber, c.red, c.shield, c.bite]).size === 5 && c.bite === 0xffffff && (c.shield & 255) > (c.shield >> 16));
  check('12 the share is the game\'s own: hp over the whole hull, never under 0 or over 1', near(J('campHitBarFrac(15, 30)'), 0.5) && J('campHitBarFrac(-3, 30)') === 0 && J('campHitBarFrac(40, 30)') === 1);
  check('13 the width follows the ship\'s length on the screen, between its least and its most', near(J('campHitBarWidth(40)'), 40 * J('CAMP.hitbar.w.k')) && J('campHitBarWidth(4)') === J('CAMP.hitbar.w.min') && J('campHitBarWidth(900)') === J('CAMP.hitbar.w.max'));
}

console.log('D. a shield, whose hit shows, the cap, the kill, reduced motion');
{
  const { g, J } = mk();
  g.run(`window.S = campHitBarNew(); window.at = (id, now, still) => { const b = campHitBarFind(S, id); return b ? campHitBarAt(b, now, !!still, {}) : null; }; window.live = now => S.bars.filter(b => campHitBarAlpha(b, now, false) > 0).length;`);
  g.run(`campHitBarHit(S, 100, 'r1', 1, 1, 0.9, 0.5, true, false);`);
  const s0 = J('at("r1", 100)');
  check('14 a ship with a shield: a second bar, at the shield\'s share, with its own white bite; the hull bar is whole and has none', near(s0.sh, 0.5) && near(s0.shTop, 0.9) && near(s0.frac, 1) && near(s0.top, 1) && s0.a === 1, JSON.stringify(s0));
  g.run(`campHitBarHit(S, 2000, 'r1', 1, 0.9, 0, 0, true, false);`);
  check('15 the shield gone: its bar is empty (still there, so he sees it is down) and the hull takes the bites', J('at("r1", 2000)').sh === 0 && near(J('at("r1", 2000)').frac, 0.9) && near(J('at("r1", 2000)').top, 1));
  check('16 whose hit shows a bar: his own on any hostile; his side\'s only on his Tab target; nobody else\'s', J('campHitBarShows(true, true, false)') === true && J('campHitBarShows(false, true, true)') === true && J('campHitBarShows(false, true, false)') === false && J('campHitBarShows(false, false, true)') === false);
  g.run(`window.none = campHitBarHit(S, 2100, 'w1', 1, 0.5, -1, -1, false, false);`);
  check('17 a wingman\'s hit on a ship that is not his target brings no bar up', J('none') === null && J('at("w1", 2100)') === null && J('live(2100)') === 1);
  g.run(`campHitBarHit(S, 2500, 'r1', 0.9, 0.6, 0, 0, false, false);`);
  const K = J('CAMP.hitbar');
  check('18 but on a ship whose bar is up from his own hits, the bar follows the hull (true), and is kept up no longer for it', near(J('at("r1", 2500)').frac, 0.6) && J(`at("r1", ${2000 + K.hold + K.fade})`).a === 0 && J(`at("r1", ${2000 + K.hold - 1})`).a === 1);
  // the cap
  g.run(`window.T = campHitBarNew(); for (let i = 0; i < 12; i++) campHitBarHit(T, 100 + i, 'q' + i, 1, 0.9, -1, -1, true, false); window.ids = T.bars.map(b => b.id).sort();`);
  check('19 twelve ships hit: eight bars, never more, and the four hit longest ago gave way', J('T.bars.length') === 8 && J('T.bars.filter(b => campHitBarAlpha(b, 120, false) > 0).length') === 8 && J('ids').join() === ['q10', 'q11', 'q4', 'q5', 'q6', 'q7', 'q8', 'q9'].join());
  // the kill
  g.run(`window.U = campHitBarNew(); campHitBarHit(U, 1000, 'k1', 0.4, 0.2, -1, -1, true, false); campHitBarHit(U, 1500, 'k1', 0.2, 0, -1, -1, true, false); window.kb = !!campHitBarKill(U, 1500, 'k1', false); window.ku = now => campHitBarAt(U.bars[0], now, false, {});`);
  const k0 = J('ku(1500)'), k1 = J(`ku(${1500 + K.killMs * 0.5})`), k2 = J(`ku(${1500 + K.killMs})`);
  check('20 the kill: the bar is empty at once, in red, the last of it white and draining; it fades and is gone in killMs, inside the break, long before the 3 s', J('kb') && k0.frac === 0 && near(k0.top, 0.2) && k0.color === J('CAMP.hitbar.colors.red') && k1.a > 0 && k1.a < 1 && k1.top < 0.2 && k2.a === 0 && K.killMs <= J('CAMP.punch.kill.breakMs'), JSON.stringify([k0, k1, k2]));
  check('21 a ship with no bar that dies makes none, and a dead ship\'s bar takes no more hits', J('campHitBarKill(U, 1500, "nobody", false)') === null && J('campHitBarHit(U, 1510, "k1", 0, 0, -1, -1, true, false)') === null && J('campHitBarKill(U, 1520, "k1", false)') === null);
  // reduced motion
  g.run(`window.V = campHitBarNew(); campHitBarHit(V, 1000, 's1', 1, 0.7, 0.8, 0.4, true, true);`);
  const r0 = J('campHitBarAt(V.bars[0], 1000, true, {})'), r1 = J('campHitBarAt(V.bars[0], 1100, true, {})');
  check('22 reduced motion: the bar is the new length at once, no white piece on the hull or the shield, and it is the same a moment later (nothing drains)', near(r0.frac, 0.7) && near(r0.top, 0.7) && near(r0.shTop, 0.4) && JSON.stringify(r0) === JSON.stringify(r1) && r0.a === 1);
  g.run(`campHitBarKill(V, 1200, 's1', true);`);
  check('23 and on a kill it stands empty and steady for its moment, then is gone', J('campHitBarAt(V.bars[0], 1300, true, {})').a === 1 && J('campHitBarAt(V.bars[0], 1300, true, {})').top === 0 && J(`campHitBarAt(V.bars[0], ${1200 + K.killMs}, true, {})`).a === 0);
}

console.log('E. near death: the picture rocks');
{
  const { g, J } = mk();
  const W = J('CAMP.hitbar.wobble'), w = (f, t, n, still) => J(`campHitBarWobble(${f}, ${t}, ${n}, ${!!still}, {})`), rad = Math.PI / 180;
  const many = []; for (let t = 0; t < 3000; t += 16) many.push(w(0.1, t, 5));
  const most = Math.max(...many.map(o => Math.abs(o.rot))), px = Math.max(...many.map(o => Math.hypot(o.dx, o.dy)));
  check('24 under a quarter of its hull a hostile rocks both ways, a few degrees and never more than its numbers allow, with a shudder of about a pixel', W.under === 0.25 && most > 2 * rad && most <= (W.deg + W.kick) * rad + 1e-9 && Math.min(...many.map(o => o.rot)) < -1.5 * rad && Math.max(...many.map(o => o.rot)) > 1.5 * rad && px > 0.3 && px <= W.px * Math.SQRT2 + 1e-9, JSON.stringify({ most: most / rad, px }));
  check('25 at a quarter or over, whole, or dead: nothing; nor with reduced motion', [w(0.25, 500, 5), w(0.6, 500, 5), w(1, 500, 5), w(0, 500, 5), w(0.1, 500, 5, true)].every(o => o.rot === 0 && o.dx === 0 && o.dy === 0));
  check('26 the same for the same moment (no random number), and two ships do not rock as one', JSON.stringify(w(0.1, 777, 5)) === JSON.stringify(w(0.1, 777, 5)) && w(0.1, 777, 5).rot !== w(0.1, 777, 9).rot);
  const amp = f => { let m = 0; for (let t = 0; t < 3000; t += 16) m = Math.max(m, Math.abs(w(f, t, 5).rot)); return m; };
  check('27 it rocks harder the less it has left', amp(0.03) > amp(0.24));
  const fr = (f, t, n, still) => J(`campHitBarFire(${f}, ${t}, ${n}, ${!!still}, {})`), fl = []; for (let t = 0; t < 2000; t += 70) fl.push(fr(0.1, t, 5).a);
  check('27b the flame of a pirate near death: there under a quarter and never out or steady, none at a quarter or over or dead, a steady light with reduced motion, and its own number turns it off', Math.min(...fl) > 0.3 && new Set(fl.map(v => v.toFixed(3))).size > 5 && fr(0.1, 0, 5).r > 0 && fr(0.25, 0, 5).a === 0 && fr(0, 0, 5).a === 0 && fr(0.1, 0, 5, true).a === fr(0.1, 700, 5, true).a && fr(0.1, 0, 5, true).a > 0 && (g.run('CAMP.hitbar.fire.on = false'), fr(0.1, 0, 5).a) === 0 && (g.run('CAMP.hitbar.fire.on = true'), true));
  g.run('CAMP.hitbar.wobble.on = false');
  check('28 its own number turns the rocking off and leaves the bar', w(0.1, 500, 5).rot === 0 && J('campHitBarOn()') === true);
}

console.log('F. off is nothing');
{
  const { g, J } = mk();
  const ALL = `(() => { const S = campHitBarNew(), b = campHitBarHit(S, 100, 'p', 1, 0.5, 0.5, 0.2, true, false), A = S.bars[0] ? campHitBarAt(S.bars[0], 100, false, {}) : { a: 0 }; return [S.bars.length, b ? 1 : 0, A.a, campHitBarCap(), campHitBarColor(0.1), campHitBarBand(0.1), campHitBarWidth(40), campHitBarWobble(0.1, 300, 5, false, {}).rot, campHitBarWobble(0.1, 300, 5, false, {}).dx, campHitBarFire(0.1, 300, 5, false, {}).a, campHitBarKill(S, 100, 'p', false) ? 1 : 0]; })()`;
  const zero = a => a.every(v => v === 0);
  const on = J(ALL); g.run(`location = { search: '?hitbar=0' }`); const addr = J(ALL); g.run(`location = { search: '' }; CAMP.flags.hitbar = false;`); const flag = J(ALL);
  check('29 the flag off gives nothing, and so does ?hitbar=0: every answer of the rule is zero or null, and no record is made', !zero(on) && on[0] === 8 && zero(addr) && zero(flag), JSON.stringify([on, addr, flag]));
}

console.log('G. the picture, on a stand-in scene');
// a scene that counts what is drawn, with a picture for each ship
const SCENE = `window.mkScene = C => {
    const mkG = () => ({ n: { clear: 0, lineBetween: 0, fillCircle: 0, strokeCircle: 0, fillTriangle: 0, fillRect: 0 }, lines: [], style: null, destroyed: false, active: true, scene: true, clear() { this.n.clear++; this.lines.length = 0; }, fillStyle() {}, lineStyle(w, c, a) { this.style = [w, c, a]; }, fillCircle() { this.n.fillCircle++; }, lineBetween(x0, y0, x1, y1) { this.n.lineBetween++; this.lines.push({ x0, y0, x1, y1, w: this.style[0], c: this.style[1], a: this.style[2] }); }, strokeCircle() { this.n.strokeCircle++; }, fillTriangle() { this.n.fillTriangle++; }, fillRect() { this.n.fillRect++; }, setDepth(d) { this.depth = d; return this; }, setBlendMode(m) { this.blend = m; return this; }, destroy() { this.destroyed = true; this.active = false; this.scene = null; } });
    const mkIm = () => { const im = { active: true, scene: true, visible: false, x: 0, y: 0, rotation: 0, texture: { key: 'ship' }, scaleX: 1, scaleY: 1, displayWidth: 40, displayHeight: 30 }; ['setDepth', 'setScale', 'setAlpha', 'setTexture', 'setFrame', 'setTintFill', 'setTint', 'clearTint', 'setVisible', 'setOrigin', 'setBlendMode'].forEach(k => { im[k] = () => im; }); im.setPosition = (x, y) => { im.x = x; im.y = y; return im; }; im.setRotation = r => { im.rotation = r; return im; }; im.destroy = () => { im.active = false; im.scene = null; }; return im; };
    const S = { camp: C, mode: 'play', time: { now: 0 }, gs: [], sp: {}, add: { graphics: () => { const G = mkG(); S.gs.push(G); return G; }, image: () => mkIm() }, textures: { exists: k => k !== 'punch-soft' }, cameras: { main: { zoom: 1, rotation: 0, width: 1280, shake() {} } }, battleSound() {} };
    S.syncSp = () => { C.ships.forEach(u => { const sp = S.sp[u.id] || (S.sp[u.id] = mkIm()); sp.x = u.x; sp.y = u.y; sp.rotation = u.rot; }); };
    campJuiceReset(S); return S; };`;
{
  const { g, J } = mk();
  g.run(`{ campLabEnsure(); CAMP.flags.cockpit = true; CAMPJUICE.parts.forEach(p => { if (p.flag !== 'hitbar') CAMP.flags[p.flag] = false; }); /* (the other pieces: off here, so what is counted is this piece's) */ ${SCENE}
    window.C = campNew('lab', [], { seed: 3 }); C.god = true; campStep(C, 2); window.me = C.ships.find(u => u.team === 'earth' && u.kind === 'fighter' && u.hp > 0); campCockpitTake(C, me.id); C.events.length = 0;
    window.mate = C.ships.find(u => u.team === 'earth' && u.kind === 'fighter' && u.hp > 0 && u.id !== me.id);
    window.S = mkScene(C); window.Q = S.juice.hitbar; S.syncSp();
    window.frame = (ms = 16) => { C.t += ms; S.syncSp(); campJuiceFrame(S, ms); };
    window.foe = (kind, dx, dy) => { const u = { id: 'p' + (C.ships.length + 1), kind, team: 'alien', faction: 'pirate', x: me.x + dx, y: me.y + (dy || 0), vx: 0, vy: 0, rot: Math.PI, r: 10, hp: 30, maxHp: 30 }; C.ships.push(u); C.by[u.id] = u; S.syncSp(); return u; };
    window.hurt = (u, dmg, by) => { campHurt(C, u, dmg, by); C.events.splice(0).forEach(e => campJuiceEvent(S, e)); };
    window.HG = () => S.hitbarG; window.bars = () => Q.S.bars.filter(b => campHitBarAlpha(b, campMomentsNow(S), false) > 0).map(b => b.id);
    window.snap = () => JSON.stringify(C.ships.map(u => [u.id, u.hp, u.x, u.y, u.rot, u.vx, u.vy])); }`);
  check('30 the piece is one of the feel pieces; its records are made once at the reset, at the cap; calm, it has made no Graphics at all', J(`!!CAMPJUICE.parts.find(p => p.id === 'hitbar' && p.flag === 'hitbar')`) && J('Q.S.bars.length') === 8 && (g.run('window.a = foe("cutter", 200); window.b = foe("skiff", 300, 80); frame(); frame();'), J('S.gs.filter(x => x === S.hitbarG).length')) === 0 && J('Q.count') === 0);
  g.run(`window.s0 = snap(); hurt(a, 6, me.id); window.s1 = JSON.stringify(a.hp); frame();`);
  const L = J('HG().lines'), K = J('CAMP.hitbar'), w = J('campHitBarWidth(40)');
  check('31 his hit on a hostile: one bar, of flat lines only (no circle, no ring, no rectangle outline, no text): a dark track, the hull left in green, the white bite', J('bars()').join() === J('a.id') && J('Q.count') === 1 && L.length === 3 && L[0].c === K.colors.back && L[1].c === K.colors.green && L[2].c === K.colors.bite && J('HG().n.strokeCircle + HG().n.fillCircle + HG().n.fillTriangle') === 0, JSON.stringify(L));
  check('32 it stands over the ship (screen-up), as wide as the ship, the fill 0.8 of it and the bite the rest; nothing is drawn over the other hostile', L.every(l => l.y0 < J('a.y') - 20 && l.y0 === l.y1 && l.y0 > J('a.y') - 40) && near(L[1].x1 - L[1].x0, w * 0.8, 1e-6) && near(L[2].x1 - L[2].x0, w * 0.2, 1e-6) && near((L[0].x0 + L[0].x1) / 2, J('a.x'), 1e-6) && L[1].w === K.h, JSON.stringify(L));
  check('33 the bar\'s Graphics is its own (not the pieces\' shared one that adds light), over the ships', J('HG() !== S.juiceG') && J('HG().blend === undefined') && J('HG().depth') > 5);
  g.run(`hurt(b, 6, mate.id); frame();`);
  check('34 a wingman\'s hit on a hostile that is not his target: no bar for it', J('bars()').join() === J('a.id') && J('b.hp') < 30);
  g.run(`C.tgt = b.id; hurt(b, 6, mate.id); frame();`);
  check('35 the same wingman\'s hit once he has picked that hostile with Tab: its bar is up, with the bite of that hit only', J('bars()').sort().join() === [J('a.id'), J('b.id')].sort().join() && near(J('campHitBarFind(Q.S, b.id).frac'), 18 / 30) && near(J('campHitBarFind(Q.S, b.id).top'), 24 / 30));
  g.run(`C.tgt = ''; window.hitAt = campHitBarFind(Q.S, a.id).hitAt; hurt(a, 3, mate.id); frame();`);
  check('36 a wingman\'s hit on the ship HE has been hitting: its bar follows the hull, and its 3 s are not started again', near(J('campHitBarFind(Q.S, a.id).frac'), 21 / 30) && J('campHitBarFind(Q.S, a.id).hitAt') === J('hitAt'));
  g.run(`a.hp = 27; frame();`);
  check('37 a hull that moved with no hit at all (a mend): the bar is still true', near(J('campHitBarFind(Q.S, a.id).frac'), 27 / 30));
  // a turned view and a view far out
  g.run(`S.cameras.main.rotation = Math.PI / 2; S.cameras.main.zoom = 0.5; frame(); window.T = HG().lines.filter(l => l.c === CAMP.hitbar.colors.back)[0]; S.cameras.main.rotation = 0; S.cameras.main.zoom = 1;`);
  check('38 the view turned a quarter and drawn at half size: the bar is still flat across the SCREEN (it runs along the world\'s y), and as thick on the screen', near(J('T.x0'), J('T.x1'), 1e-6) && Math.abs(J('T.y1 - T.y0')) > 20 && near(J('T.w'), (K.h + 2) / 0.5));
  // a shield
  g.run(`window.rv = foe('cutter', 400, -90); rv.rival = { sh: 20, shMax: 20, ph: '', kind: 'x', hitAt: -1e9 }; frame(); rv.rival.sh = 8; campJuiceEvent(S, { type: 'hit', x: rv.x, y: rv.y, id: rv.id, hull: false, by: me.id, side: 'own', a: 0 }); frame(); window.RL = HG().lines.filter(l => Math.abs((l.x0 + l.x1) / 2 - rv.x) < 40);`);
  check('39 a hostile with a shield: two bars, the cool blue one thinner and over the hull\'s, with its own white bite', J('RL.length') === 5 && J('RL.filter(l => l.c === CAMP.hitbar.colors.shield).length') === 1 && J('RL.find(l => l.c === CAMP.hitbar.colors.shield).w') === K.shield.h && J('RL.find(l => l.c === CAMP.hitbar.colors.shield).y0 < RL.find(l => l.c === CAMP.hitbar.colors.green).y0') && near(J('campHitBarFind(Q.S, rv.id).sh'), 0.4) && near(J('campHitBarFind(Q.S, rv.id).shTop'), 1), JSON.stringify(J('RL')));
  // the kill
  g.run(`a.hp = 2; frame(); hurt(a, 50, me.id); window.dead = a.hp <= 0; frame(); window.kl = HG().lines.filter(l => Math.abs((l.x0 + l.x1) / 2 - a.x) < 40 || Math.abs(l.x0 - a.x) < 40).map(l => l.c);`);
  check('40 the kill: the bar is empty (the track and the last white of it, no colour left), and it is gone before the break is over', J('dead') && J('kl').indexOf(K.colors.green) < 0 && J('kl').indexOf(K.colors.red) < 0 && J('kl').indexOf(K.colors.back) >= 0 && (g.run(`for (let i = 0; i < 15; i++) frame();`), J('bars()').indexOf(J('a.id'))) < 0 && 15 * 16 <= J('CAMP.punch.kill.breakMs'), JSON.stringify(J('kl')));
  // near death
  g.run(`window.d = foe('brute', 500, 120); d.hp = 5; let rocked = 0, far = 0; for (let i = 0; i < 40; i++) { frame(); const sp = S.sp[d.id]; if (sp.rotation !== d.rot) rocked++; far = Math.max(far, Math.hypot(sp.x - d.x, sp.y - d.y)); } window.rocked = rocked; window.far = far; window.drot = d.rot; window.bsame = S.sp[b.id].rotation === b.rot && S.sp[b.id].x === b.x;`);
  check('41 a hostile under a quarter of its hull: its PICTURE rocks and shudders (under 2 px), the ship itself is where and how the sim has it; a healthier one is steady; and it wears no bar for it', J('rocked') > 30 && J('far') > 0 && J('far') < 2 && J('drot') === Math.PI && J('bsame') && J('bars()').indexOf(J('d.id')) < 0 && J('Q.rocked') === 1);
  g.run(`CAMP.flags.nicefoes = true; frame(); window.f1 = [Q.fires, S.juiceG.n.fillCircle]; S.juiceG.n.fillCircle = 0; b.hp = 17; frame(); window.f2 = [Q.fires, S.juiceG.n.fillCircle]; CAMP.flags.nicefoes = false; S.juiceG.n.fillCircle = 0; frame(); window.f3 = [Q.fires, S.juiceG.n.fillCircle];`);
  check('41b a pirate that wears its solid picture burns near death: one small flame (three discs) on the shared light, for that ship only; none on the flat-cut picture (punch has its own fire there)', J('f1').join() === '1,3' && J('f2').join() === '1,3' && J('f3').join() === '0,0', JSON.stringify([J('f1'), J('f2'), J('f3')]));
  // the fade, and calm again
  g.run(`window.c0 = HG().n.clear; for (let i = 0; i < 220; i++) frame(); window.c1 = HG().n.clear; window.left = bars().length; for (let i = 0; i < 20; i++) frame(); window.c2 = HG().n.clear;`);
  check('42 3.5 s with no hit: every bar is gone, and after that the Graphics is not even cleared any more (calm costs nothing)', J('left') === 0 && J('Q.count') === 0 && J('HG().lines.length') === 0 && J('c1') > J('c0') && J('c2') === J('c1'));
  // the Tab map, a mode that is not play, the cap
  g.run(`hurt(b, 1, me.id); S.mp = {}; frame(); window.mapLines = HG().lines.length; S.mp = null; frame(); window.backLines = HG().lines.length; S.mode = 'won'; window.wonBars = bars().length; hurt(b, 1, me.id); window.wonHit = campHitBarFind(Q.S, b.id).frac; S.mode = 'play';`);
  check('43 under the Tab map no bar is drawn (it is back when the map shuts); a hit heard when the mode is not play changes no bar', J('mapLines') === 0 && J('backLines') === 3 && near(J('wonHit'), (J('b.hp') + 1) / 30));
  g.run(`for (let i = 0; i < 11; i++) { const u = foe('skiff', 100 + i * 60, 300); frame(); hurt(u, 3, me.id); frame(); } window.up = bars().length; window.cnt = Q.count;`);
  check('44 eleven more hostiles hit one after the other: never more than 8 bars drawn', J('up') === 8 && J('cnt') === 8 && J('HG().lines.length') === 24);
  // nothing of the sim was written by the piece: only the hurts the test itself did
  check('45 the pictures are put back by the scene and the ships are the sim\'s: no ship\'s heading, place or speed was changed by the piece', J('C.ships.every(u => isFinite(u.x) && isFinite(u.rot))') && J('d.rot') === Math.PI && J('d.x') === J('me.x + 500') && J('b.x') === J('me.x + 300'));
  // reduced motion
  g.run(`window.matchMedia = () => ({ matches: true }); window.e1 = foe('cutter', 1500, -200); e1.hp = 6; frame(); hurt(e1, 2, me.id); frame(); window.el = HG().lines.filter(l => Math.abs((l.x0 + l.x1) / 2 - e1.x) < 40 || Math.abs(l.x0 - e1.x) < 40).map(l => l.c); window.steady = S.sp[e1.id].rotation === e1.rot && S.sp[e1.id].x === e1.x; window.matchMedia = undefined;`);
  check('46 reduced motion: the bar is the track and the new length (red here), no white piece; the picture near death does not rock', J('el').join() === [K.colors.back, K.colors.red].join() && J('steady') === true, JSON.stringify(J('el')));
  // a new battle on the same scene, the switch flipped, ?juice=0
  g.run(`window.oldG = HG(); hurt(b, 1, me.id); frame(); campJuiceReset(S); window.fresh = [oldG.destroyed, S.hitbarG === null, S.juice.hitbar.S.bars.every(x => x.id === '')];`);
  check('47 a battle started again: the last one\'s Graphics is destroyed and every record is free', J('fresh').every(Boolean));
  g.run(`window.Q = S.juice.hitbar; hurt(b, 1, me.id); frame(); window.onN = Q.count; CAMP.flags.hitbar = false; frame(); window.offN = [Q.count, HG().lines.length, Q.S.bars.filter(x => x.id).length]; CAMP.flags.hitbar = true; d.hp = 5; location = { search: '?juice=0' }; hurt(b, 1, me.id); frame(); window.juiceN = [Q.count, HG().lines.length, S.sp[d.id].rotation === d.rot]; location = { search: '' };`);
  check('48 the switch flipped while a bar is up wipes it; ?juice=0 draws none and rocks nothing', J('onN') === 1 && J('offN').join() === '0,0,0' && J('juiceN').join() === '0,0,true');

  const html = readFileSync(ROOT + '/index.html', 'utf8'), at = f => html.indexOf('src/' + f);
  check('49 the page loads the rule, then the picture, after the feel hook, the table and the moments\' clock', at('campaign.js') > 0 && at('campjuice.js') > at('campaign.js') && at('campmoments.js') > 0 && at('camphitbar.js') > at('campmoments.js') && at('camphitbardraw.js') > at('camphitbar.js'));
  const src = readFileSync(ROOT + '/src/camphitbardraw.js', 'utf8').split('\n').map(l => l.split('//')[0]).join('\n') + readFileSync(ROOT + '/src/camphitbar.js', 'utf8').split('\n').map(l => l.split('//')[0]).join('\n');
  check('50 the two files draw no ring, arc, outline or text (the only disc is the small flame), read no random number, and write nothing of a ship but its picture', !/strokeCircle|\barc\(|strokeRect|add\.text|Math\.random|\.rng\b|rng\(/.test(src) && !/\bu\.(hp|x|y|rot|vx|vy|r)\s*[-+*/]?=[^=]/.test(src));
}

console.log('H. the true share with hardfight on');
{
  const { g, J } = mk('table', { hardfight: 'table' });
  g.run(`{ campLabEnsure(); CAMP.flags.cockpit = true; CAMPJUICE.parts.forEach(p => { if (p.flag !== 'hitbar') CAMP.flags[p.flag] = false; }); ${SCENE}
    window.C = campNew('lab', [], { seed: 3 }); C.god = true; campStep(C, 2); window.me = C.ships.find(u => u.team === 'earth' && u.kind === 'fighter' && u.hp > 0); campCockpitTake(C, me.id); C.events.length = 0;
    window.S = mkScene(C); window.Q = S.juice.hitbar;
    window.u = { id: 'hf1', kind: 'cutter', team: 'alien', faction: 'pirate', x: me.x + 200, y: me.y, vx: 0, vy: 0, rot: 0, r: 10, hp: 30, maxHp: 30 }; C.ships.push(u); C.by[u.id] = u; S.syncSp(); campJuiceFrame(S, 16);
    window.k = campHardK(C, u, me.id); campHurt(C, u, 6, me.id); C.events.splice(0).forEach(e => campJuiceEvent(S, e)); window.b = campHitBarFind(Q.S, u.id); }`);
  const hull = J('CAMP.hardfight.hull'), k = J('k');
  check('51 with hardfight on a hit of 6 on a cutter is worth 6 / hull, and its hull number is the same', J('campHardOn()') === true && hull > 1 && near(k, 1 / hull) && J('u.maxHp') === 30 && near(J('u.hp'), 30 - 6 * k));
  check('52 the bar is the share the game has (hp over the whole hull), and the bite is exactly what that hit took of it: as many such bites empty the bar as such hits kill the ship', near(J('b.frac'), (30 - 6 * k) / 30) && near(J('b.top - b.frac'), 6 * k / 30) && near(1 / J('b.top - b.frac'), 30 / (6 * k), 1e-6) && Math.ceil(1 / J('b.top - b.frac') - 1e-9) === Math.ceil(30 / (6 * k) - 1e-9));
  g.run(`let hits = 1; while (u.hp > 0 && hits < 100) { C.t += 100; campHurt(C, u, 6, me.id); hits++; C.events.splice(0).forEach(e => campJuiceEvent(S, e)); } window.hits = hits;`);
  check('53 and it does: the ship dies on the hit the bar said it would, and the bar is then empty and on its way out', J('hits') === Math.ceil(30 / (6 * k) - 1e-9) && J('b.frac') === 0 && J('b.deadAt') > -1e8, 'hits ' + J('hits'));
}

console.log('I. the look does not touch the sim');
{
  // mission 1.2 from a fixed seed, him in a fighter among the pirates as the page has them (tough, hard to kill), every event heard and every frame drawn by the stand-in scene: on, off, and ?hitbar=0
  const battle = (hitbar, addr) => {
    const g = nodeGame({ hitbar, toughpirates: 'table', hardfight: 'table', store: new Map() }), J = e => JSON.parse(g.run(`JSON.stringify(${e})`));
    g.run(`{ ${SCENE} location = { search: '${addr || ''}' }; const C = window.C = campNew(1, [], { seed: 3, mission: 1 }); campCockpitStartPilot(C); const S = window.S = mkScene(C); window.kills = 0; window.hits = 0; window.most = 0; window.shown = 0; window.rocked = 0; window.lines = 0;
      for (let i = 0; i < 60 * 120; i++) { if (i % 30 === 0 && !campTgtNow(C)) campTgtCycle(C); /* he keeps a hostile picked with Tab, in all three runs: the wing's hits on it are the ones that show */ campStep(C, 1 / 60); S.syncSp(); C.events.splice(0).forEach(e => { if (e.type === 'boom' && e.team === 'alien') kills++; if (e.type === 'hit' && e.side === 'own') hits++; campJuiceEvent(S, e); }); S.time.now += 1000 / 60; campJuiceFrame(S, 1000 / 60); const Q = S.juice.hitbar; most = Math.max(most, Q.count); if (Q.count) shown++; rocked += Q.rocked; if (S.hitbarG) lines = Math.max(lines, S.hitbarG.lines.length); Object.keys(S.sp).forEach(id => { if (!C.by[id]) delete S.sp[id]; }); } }`);
    return { C: g.run('JSON.stringify(C)'), ships: J('C.ships.map(u => [u.id, u.kind, u.team, u.hp, u.x, u.y, u.rot, u.vx, u.vy])'), kills: J('kills'), hits: J('hits'), most: J('most'), shown: J('shown'), rocked: J('rocked'), lines: J('lines'), made: J('S.gs.filter(x => x === S.hitbarG).length'), dead: J(`!!CAMPJUICE.parts.find(p => p.id === 'hitbar').dead`), errors: g.errors.filter(e => /hitbar/i.test(e)), t: J('C.t') }; // (other feel pieces want more of a scene than this stand-in has and may switch themselves off, the same in all three runs: only this piece's errors count)
  };
  const on = battle('table'), off = battle(false), addr = battle('table', '?hitbar=0');
  check('54 in 120 s of mission 1.2 shots land and hostiles die; with it on bars are shown, never more than 8, on ONE Graphics; off and ?hitbar=0 show none, rock nothing and make no Graphics', on.hits > 5 && on.kills > 0 && on.shown > 0 && on.most > 0 && on.most <= 8 && on.lines <= 8 * 5 && on.made === 1 && off.shown === 0 && addr.shown === 0 && off.rocked === 0 && addr.rocked === 0 && off.made === 0 && addr.made === 0 && !on.dead && on.errors.length === 0, JSON.stringify({ hits: on.hits, kills: on.kills, most: on.most, shown: [on.shown, off.shown, addr.shown], rocked: [on.rocked, off.rocked, addr.rocked], made: [on.made, off.made, addr.made], errors: on.errors, dead: on.dead, t: on.t }));
  check('55 the battle is the same ship for ship with it on, off and ?hitbar=0: every hull, place, heading and speed', on.ships.length > 5 && JSON.stringify(on.ships) === JSON.stringify(off.ships) && JSON.stringify(on.ships) === JSON.stringify(addr.ships) && on.hits === off.hits && on.kills === off.kills);
  check('56 and the whole battle state is the same to the last number', on.C === off.C && on.C === addr.C);
}
console.log(failed ? `\n${failed} of ${n} FAILED` : `\nall ${n} passed`);
process.exit(failed ? 1 : 0);
