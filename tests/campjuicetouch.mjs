// smoke: the small touches' size (night change 20, 19 Dec 2026; src/campjuice.js campJuiceTouch): the muzzle flash and the kill tally are drawn CAMP.touch times their size (2), the number can be tuned, 1 is the size they were made at, a bad number is 1, and the other pieces are not changed (plain Node, no Chrome)
// Run: node tests/campjuicetouch.mjs   (exit code 1 on a failed check)
import { nodeGame } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 500) + ')' : ''}`); } };
const g = nodeGame(); g.run('campLabEnsure();');
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));

console.log('A. the number');
check('1 the kill tally is twice the size and the muzzle flash 0.8 (Troy 20 Dec: "reduce the muzzle fire"; it was 2), in the CAMP table', J('CAMP.touch.muzzle') === 0.8 && J('CAMP.touch.killtally') === 2 && J(`[campJuiceTouch('muzzle'), campJuiceTouch('killtally')]`).join() === '0.8,2');
check('2 a piece with no number is 1; a number that is not a size (0, negative, not a number, over 8) is 1', J(`(() => { const was = CAMP.touch.muzzle, out = [campJuiceTouch('lastone'), campJuiceTouch('nothing')]; [0, -2, 'x', 99, null].forEach(v => { CAMP.touch.muzzle = v; out.push(campJuiceTouch('muzzle')); }); CAMP.touch.muzzle = was; return out; })()`).join() === '1,1,1,1,1,1,1');

console.log('B. on the screen');
g.run(`CAMP.flags.cockpit = true; window.C = campNew('lab', [], { seed: 3 }); C.god = true; campStep(C, 2); window.me = C.ships.find(u => u.team === 'earth' && u.kind === 'fighter' && u.hp > 0); campCockpitTake(C, me.id);
  window.lines = []; window.dots = []; window.G0 = { clear() { lines.length = 0; dots.length = 0; return this; }, lineStyle(w, c, a) { this.ls = [w, c, a]; return this; }, fillStyle(c, a) { this.fs = [c, a]; return this; }, lineBetween(a, b, c, d) { lines.push([a, b, c, d, this.ls[0]]); return this; }, fillCircle(x, y, r) { dots.push([x, y, r]); return this; } };
  ['strokeCircle', 'fillTriangle', 'fillRect', 'strokeRect', 'beginPath', 'arc', 'strokePath', 'moveTo', 'lineTo', 'fillPath', 'closePath'].forEach(k => { G0[k] = function () { return this; }; });
  window.S = { camp: C, mode: 'play', add: { graphics: () => G0 }, cameras: { main: { zoom: 1, shake() {} } } }; campJuiceReset(S); S.juiceG = G0;
  window.only = id => Object.keys(CAMP.flags).forEach(k => { if (CAMPJUICE.parts.some(p => p.flag === k)) CAMP.flags[k] = k === id; });
  window.star = k => { only('muzzle'); CAMP.touch.muzzle = k; campJuiceEvent(S, { type: 'wingshot', x: me.x, y: me.y, kind: me.kind, id: me.id }); campJuiceFrame(S, 16); const d = dots[1], out = { r: d[2], far: Math.hypot(d[0] - me.x, d[1] - me.y) - (me.r || 8), ray: Math.hypot(lines[1][2] - lines[1][0], lines[1][3] - lines[1][1]), w: lines[1][4] }; C.t += 1000; return out; };
  window.board = k => { only('killtally'); CAMP.touch.killtally = k; S.juice.tally.n = 0; campJuiceEvent(S, { type: 'boom', x: me.x + 200, y: me.y, id: 'raider-x', kind: 'raider', team: 'alien', by: me.id }); C.t += CAMPJTALLY.grow; campJuiceFrame(S, 16); const l = lines[0], out = { h: Math.abs(l[3] - l[1]), dx: l[0] - me.x - (me.r || 8), dy: l[1] - me.y - (me.r || 8), w: l[4] }; C.t += 60000; return out; };`);
const near = (a, b) => Math.abs(a - b) < 1e-6;
const s1 = J('star(1)'), s2 = J('star(2)'), s3 = J('star(3)');
check('3 the muzzle flash at 2 is twice the star at 1: the dot, the rays, their width and how far ahead of the nose; at 3 three times', ['r', 'far', 'ray', 'w'].every(k => s1[k] > 0 && near(s2[k], 2 * s1[k]) && near(s3[k], 3 * s1[k])), JSON.stringify([s1, s2, s3]));
check('4 at 1 the star is the size it was made at (the table of the piece)', near(s1.r, J('CAMPJMUZZLE.dot[0]')) && near(s1.far, J('CAMPJMUZZLE.ahead')) && near(s1.ray, J('CAMPJMUZZLE.ray[0]')));
const b1 = J('board(1)'), b2 = J('board(2)');
check('5 the kill tally at 2 is twice the board at 1: the stroke, its width and its place beside the hull', ['h', 'dx', 'dy', 'w'].every(k => b1[k] > 0 && near(b2[k], 2 * b1[k])), JSON.stringify([b1, b2]));
check('6 at 1 the stroke is the size it was made at', near(b1.h, J('CAMPJTALLY.h')) && near(b1.dx, J('CAMPJTALLY.off[0]')) && near(b1.dy, J('CAMPJTALLY.off[1]')));
check('7 with the view out the mark keeps its size on the screen, times the number (zoom 0.5: twice the world px)', (g.run('S.cameras.main.zoom = 0.5;'), near(J('star(2)').r, 4 * s1.r)));
check('8 only those two files read the number', J(`['muzzle', 'killtally'].join()`) === Object.keys(J('CAMP.touch')).join());
check('9 no piece threw and no error was logged', J('CAMPJUICE.parts.every(p => !p.dead)') === true && g.errors.length === 0, JSON.stringify(g.errors).slice(0, 300));
console.log(failed ? `\n${failed} of ${n} FAILED` : `\nall ${n} passed`);
process.exit(failed ? 1 : 0);
