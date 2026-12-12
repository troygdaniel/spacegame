// smoke: dark sides beside the briefing room's centre screen (play lane only): the switch, the ramp as the glass becomes the frame, what the painter covers in a wide window, nothing drawn with the switch off or before the glass is near the frame
// Card space-game-wall-dark-sides (src/openroom.js: wallSidesOn, openRoomSides, openRoomSidesDraw). The picture is looked at in Chrome by hand; this is the arithmetic and the wiring.
// Run: node tests/wallsides.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 500) + ')' : ''}`); } };
const g = nodeGame();
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));
const P = e => J(`(() => { ${e} })()`);
// a stand-in for the canvas: every fillRect is kept with the colour it was filled in
g.run(`var wsCtx = () => { const rects = [], c = { fillStyle: '', rects, fillRect(x, y, w, h) { rects.push({ x, y, w, h, s: String(c.fillStyle) }); } }; return c; }; var wsDark = r => /^rgba\\(2,6,10,/.test(r.s);`);

console.log('A. the switch');
check('on in the table; off with the flag', J('CAMP.flags.wallsides') === true && J('wallSidesOn()') === true && P(`CAMP.flags.wallsides = false; const off = wallSidesOn(); CAMP.flags.wallsides = true; return off;`) === false);
check('the address wins: ?wallsides=0 is the wall and the bezel, =1 the dark sides with the flag off, a word that is neither leaves the table\'s', P(`const keep = location; const say = s => { location = { search: s }; return wallSidesOn(); }; const a = say('?preview=1&wallsides=0'), b = say('?wallsides=off'); CAMP.flags.wallsides = false; const c = say('?wallsides=1'), d = say('?wallsides=maybe'); CAMP.flags.wallsides = true; const e = say('?wallsides=maybe'); location = keep; return [a, b, c, d, e];`).join() === 'false,false,true,false,true');

console.log('B. the ramp');
const S = J('OPENROOM.sides');
check('nothing until the glass is near the frame, the ground itself when it is the frame, only darker on the way', J(`openRoomSides(${S[0]})`) === 0 && J('openRoomSides(600)') === 0 && J('openRoomSides(1280)') === 1 && P(`let last = -1, ok = true; for (let w = 900; w <= 1300; w += 5) { const a = openRoomSides(w); if (a < last - 1e-12 || a < 0 || a > 1) ok = false; last = a; } return ok;`));
check('it begins after the real board is whole on the glass (the board is read before its surround goes)', S[0] >= J('OPENROOM.show[1]') && S[1] === 1280, JSON.stringify(S));

console.log('C. what is covered');
const end = P(`const c = wsCtx(); const did = openRoomSidesDraw(c, { x: 0, y: 0, w: 1280, h: 720 }, -330, 1610); return { did, r: c.rects, dark: c.rects.every(wsDark) };`);
check('the glass is the frame: the whole strip left of it and the whole strip right of it, in the dark ground, whole', end.did === true && end.dark && end.r.some(r => r.x === -330 && r.x + r.w === 0 && r.y <= 0 && r.y + r.h >= 720) && end.r.some(r => r.x === 1280 && r.x + r.w === 1610 && r.y <= 0 && r.y + r.h >= 720) && end.r.every(r => /,1\)$/.test(r.s)), JSON.stringify(end.r));
check('... and nothing of it lies on the glass', end.r.every(r => r.x + r.w <= 0 || r.x >= 1280 || r.y + r.h <= 0 || r.y >= 720), JSON.stringify(end.r));
const mid = P(`const c = wsCtx(), sc = { x: 60, y: 34, w: 1160, h: 652.5 }; openRoomSidesDraw(c, sc, -330, 1610); return c.rects;`);
check('on the way, what is outside the glass goes dark on all four sides and the glass stays clear', mid.length === 4 && mid.every(r => r.x + r.w <= 60 + 1e-9 || r.x >= 1220 - 1e-9 || r.y + r.h <= 34 + 1e-9 || r.y >= 686.5 - 1e-9) && mid.every(r => { const a = +/,([0-9.]+)\)$/.exec(r.s)[1]; return a > 0 && a < 1; }), JSON.stringify(mid));
check('a small glass (seen through the door, or far off): nothing is drawn', P(`const c = wsCtx(); const did = openRoomSidesDraw(c, { x: 400, y: 200, w: 480, h: 270 }, -330, 1610); return did === false && c.rects.length === 0;`));
check('with the switch off nothing is drawn, even when the glass is the frame', P(`CAMP.flags.wallsides = false; const c = wsCtx(); const did = openRoomSidesDraw(c, { x: 0, y: 0, w: 1280, h: 720 }, -330, 1610); CAMP.flags.wallsides = true; return did === false && c.rects.length === 0;`));

console.log('D. the wiring');
const code = readFileSync(ROOT + '/src/openroom.js', 'utf8');
check('the room\'s painter calls it once, last, only when the camera is through the door, over the whole wide picture', (code.match(/openRoomSidesDraw\(/g) || []).length === 2 && /if \(deep\) openRoomSidesDraw\(ctx, sc, VL - 10, VL \+ VW \+ 10\);[^\n]*\n  ctx\.restore\(\);\n\}/.test(code));
check('the colour is the ground the stage lays under the room (the bands over and under it in a tall window are the same dark)', /rgba\(2,6,10,/.test(code) && /#02060a/.test(readFileSync(ROOT + '/src/openstage.js', 'utf8')));
check('no simulation number is read or written', !/\bCAMP\.(?!flags)/.test(code.split('function wallSidesOn')[1].split('function openRoomDraw')[0]));

console.log(failed ? `\n${failed} of ${n} checks FAILED` : `\nall ${n} checks passed`);
process.exit(failed ? 1 : 0);
