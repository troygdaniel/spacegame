// smoke: the room beyond the opening's briefing door (play lane only): the camera's numbers, the centre screen's glass ending exactly as the frame, one move with no jump and no wash of light, the old ending behind the switch
// Card space-game-title-briefing-one-shot (src/openroom.js; the stage is src/openstage.js, the scene src/walkopening.js). The picture itself is looked at in Chrome by hand; this is the arithmetic and the wiring.
// Run: node tests/openroom.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 500) + ')' : ''}`); } };
const srcOf = f => readFileSync(ROOT + '/' + f, 'utf8');
const g = nodeGame();
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));
const P = e => J(`(() => { ${e} })()`);
g.run(`var orView = d => { const I = OPENART.INT, mid = I.door.x + I.door.w / 2 - OPENART.FW * I.camO; return openRoomView({ z: 1, cx: 640, cy: OPENROOM.EYE, oy: 0, d }, mid, mid); };
  var orRun = (fn) => { const S = OPENSTAGE; S.reset(); S.st.phase = 'in'; S.setBeat('order', true); for (let i = 0; i < 200 && S.st.mv; i++) S.tick(16.67); S.setBeat('out'); const log = []; let guard = 0; while (S.st.mv && guard++ < 2000) { S.tick(16.67); log.push(fn ? fn(S, guard) : 0); } return { log, guard }; };`);

console.log('A. the camera and the glass');
check('the switch is on in the table, and the room is what the stage uses', J('CAMP.flags.openroom') === true && J('openRoomOn()') === true && J('OPENSTAGE.roomOn()') === true);
check('before the push the camera stands 1 from the door; at its end it is inside the room, short of the far wall', J('openRoomC(0)') === 1 && J('openRoomC(1)') < 0 && J('openRoomC(1) + OPENROOM.L') > 0.05 && J('openRoomC(0.5)') < 1 && J('openRoomC(0.5)') > J('openRoomC(1)'));
check('at the end the glass is exactly the frame', JSON.stringify(J('openRoomScreenRect(orView(1))')) === JSON.stringify({ x: 0, y: 0, w: 1280, h: 720 }));
check('... and it arrives there: a hair before the end it is the frame to within 3 px (no snap on the last frame)', P(`const r = openRoomScreenRect(orView(0.9998)); return Math.abs(r.x) < 3 && Math.abs(r.y) < 3 && Math.abs(r.w - 1280) < 3 && Math.abs(r.h - 720) < 3;`), JSON.stringify(J('openRoomScreenRect(orView(0.9998))')));
check('the glass is 16:9 all the way and only grows', P(`let w = 0, ok = true; for (let d = 0; d <= 0.999; d += 0.01) { const r = openRoomScreenRect(orView(d)); if (Math.abs(r.w / r.h - 16 / 9) > 1e-6 || r.w <= w) ok = false; w = r.w; } return ok;`));
check('from the corridor the whole screen is seen through the door (inside its jambs, above the floor)', P(`const I = OPENART.INT, r = openRoomScreenRect(orView(0)), x0 = 640 - I.door.w / 2 + OPENROOM.JAMB, x1 = 640 + I.door.w / 2 - OPENROOM.JAMB; return r.x > x0 && r.x + r.w < x1 + 2 && r.y > I.door.y && r.y + r.h < OPENROOM.FLOOR && r.w > 100;`), JSON.stringify(J('openRoomScreenRect(orView(0))')));
check('a point behind the camera is not drawn; one in front is', P(`const v = orView(0.8); return openRoomProj(v, 0, 400, 0) === null && !!openRoomProj(v, 0, 400, OPENROOM.L);`));
check('the real board is not on a small glass, is whole on a big one, and comes up evenly between', J('openRoomAlpha(OPENROOM.show[0] - 1)') === 0 && J('openRoomAlpha(OPENROOM.show[1] + 1)') === 1 && P(`let a = -1, ok = true; for (let w = 300; w < 1300; w += 20) { const b = openRoomAlpha(w); if (b < a) ok = false; a = b; } return ok;`) && J('openRoomAlpha(1280)') === 1);
check('the board is whole before the glass is the frame (it is read as the camera arrives, not after)', J('OPENROOM.show[1]') < 1280);

console.log('B. one move');
check('the beat `out` is ONE move with the room: to the door and through it, no second leg', P(`const T = OPENSTAGE.target('out'); return T.d === 1 && T.then === null && !!T.span && T.span.d[0] < T.span.x[1] && T.span.d[1] === 1;`));
const run = P(`let maxD = 0, maxX = 0, back = false, bloom = 0, deepAt = null, pd = 0, px = null; const r = orRun((S) => { const c = S.st.cam; maxD = Math.max(maxD, c.d - pd); if (c.d < pd - 1e-9) back = true; pd = c.d; if (px != null) maxX = Math.max(maxX, Math.abs(c.x - px)); px = c.x; bloom = Math.max(bloom, S.st.bloom); if (deepAt == null && openRoomDeep(S.roomView())) deepAt = Math.abs(c.x - OPENART.INT.camO); return 0; }); return { maxD, maxX, back, bloom, deepAt, n: r.guard, d: OPENSTAGE.st.cam.d, settled: OPENSTAGE.settled(), rect: OPENSTAGE.screenRect() };`);
check('it ends settled, on the glass: the screen is the frame', run.settled && run.d === 1 && JSON.stringify(run.rect) === JSON.stringify({ x: 0, y: 0, w: 1280, h: 720 }), JSON.stringify(run));
check('the push only goes forward and never jumps (under 1 percent of the way in a frame; the camera under 12 px)', !run.back && run.maxD < 0.01 && run.maxX < 12, JSON.stringify(run));
check('there is no wash of light anywhere in it', run.bloom === 0);
check('the camera is in front of the door before it goes through it', run.deepAt !== null && run.deepAt < 1, String(run.deepAt));
check('the pan and the push overlap: the camera is already going in while it is still coming in front of the door', P(`let both = 0; orRun((S) => { const m = S.st.mv; if (m && S.st.cam.d > 0.002 && Math.abs(S.st.cam.x - OPENART.INT.camO) > 2) both++; return 0; }); return both > 20;`));
check('Enter in the move: the camera goes on from where it is (no jump) and is there within about a second', P(`const S = OPENSTAGE; S.reset(); S.st.phase = 'in'; S.setBeat('out'); for (let i = 0; i < 150; i++) S.tick(16.67); const a = Object.assign({}, S.st.cam); S.hurry(); S.tick(0.001); const b = S.st.cam; const still = Math.abs(a.d - b.d) < 1e-3 && Math.abs(a.x - b.x) < 1; S.hurry(); let k = 0; while (S.st.mv && k++ < 200) S.tick(16.67); return still && k < 70 && S.st.cam.d === 1 && S.settled();`));
check('Esc (the cut): the camera is on the glass at once, with no light', P(`const S = OPENSTAGE; S.build = () => true; S.reset(); const s = S.cut(); return s.cam.d === 1 && s.bloom === 0 && s.mv === null && Math.abs(s.cam.x - OPENART.INT.camO) < 1e-6 && JSON.stringify(S.screenRect()) === JSON.stringify({ x: 0, y: 0, w: 1280, h: 720 });`));
check('the other beats do not push (d stays 0 until the last move)', P(`const S = OPENSTAGE; S.reset(); S.st.phase = 'in'; let ok = true; ['airlock', 'room', 'seen', 'comm', 'order'].forEach(b => { S.setBeat(b, true); for (let i = 0; i < 80; i++) S.tick(16.67); if (S.st.cam.d !== 0 || S.target(b).d != null) ok = false; }); return ok;`));

console.log('C. the switch off: the ending as it was');
g.run('CAMP.flags.openroom = false;');
check('off: the room is not used and there is no glass', J('OPENSTAGE.roomOn()') === false && P(`OPENSTAGE.reset(); OPENSTAGE.st.phase = 'in'; return OPENSTAGE.screenRect();`) === null);
check('off: the beat `out` is the door and then its light (z 7.5), and the light rises', P(`const S = OPENSTAGE, T = S.target('out'); S.reset(); S.st.phase = 'in'; S.setBeat('out'); let bloom = 0, k = 0; while (S.st.mv && k++ < 2000) { S.tick(16.67); bloom = Math.max(bloom, S.st.bloom); } return T.d === undefined && T.then && T.then.z === 7.5 && T.ms === 3400 && bloom > 0.9 && Math.abs(S.st.cam.z - 7.5) < 1e-6 && S.st.cam.d === 0;`));
check('off: the cut ends in the light', P(`const S = OPENSTAGE; S.build = () => true; S.reset(); const s = S.cut(); return s.bloom === 1 && Math.abs(s.cam.z - 7.5) < 1e-6;`));
g.run('CAMP.flags.openroom = true;');

console.log('D. files');
const html = srcOf('index.html'), wo = srcOf('src/walkopening.js'), room = srcOf('src/openroom.js');
check('the script tag: after the opening\'s pictures, before its stage', /src="src\/openart\.js"><\/script>\n<script src="src\/openroom\.js"><\/script>\n(<script src="src\/[a-z]+\.js"><\/script>\n)*<script src="src\/openstage\.js">/.test(html));
check('the scene puts the real board on the glass while the camera goes in, and keeps it there', /const R = openingScreen\(false\); if \(R && R\.a > 0 && openingBoard\(w, h\)\) \{ bscrPlaceAt\(O\.bs, R\.rect, R\.a\);/.test(wo) && /R = openingScreen\(true\);\n\s*if \(R\) \{ st\.dark = 0; st\.bloom = 0; if \(O\.bs\) \{ bscrPlaceAt\(O\.bs, R\.rect, 1\);/.test(wo));
check('the board is made once (the push and the briefing share it)', (wo.match(/bscrMount\(s,/g) || []).length === 1 && /if \(O\.bs \|\| typeof bscrMount !== 'function'\) return O\.bs;/.test(wo));
check('the room has no words of its own and reads no number of the simulation', !/uiText\(/.test(room) && !/CAMP\.(?!flags)/.test(room.split('\n').filter(l => !/^\s*\/\//.test(l)).join('\n')) && !/campNew|campStep/.test(room));
console.log(`\n${n - failed}/${n} checks passed`);
process.exit(failed ? 1 : 0);
