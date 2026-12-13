// smoke: the opening starts close on Hale at the airlock and the ship speaks from a panel (play lane only, src/openpanel.js): the first shot's camera, Pim and Noor out of the picture, the panel awake only while the welcome is up, the old opening behind the switch
// Card space-game-roll-in-12dec-evening (Troy, 12 Dec 2026: "zoom in.. to see comander hale. no need to scroll over from empty space. dont show pim and noor though initially. and have some kind of screen ... to show the ship tlking to hm").
// Run: node tests/openpanel.mjs   (exit code 1 on a failed check). The picture itself is looked at in Chrome by hand; this is the arithmetic and the wiring.
import { readFileSync } from 'node:fs';
import { nodeGame } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(detail).slice(0, 900) + ')' : ''}`); } };
const g = nodeGame();
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));
const P = e => J(`(() => { ${e} })()`);
const src = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
g.run(`
  window.__off = f => { const keep = location; location = { search: '?airlockclose=0' }; try { return f(); } finally { location = keep; } };
  window.__ctx = () => { const seen = [], said = []; const mk = () => new Proxy(function () {}, { get: (t, k) => (k === 'drawImage' ? im => { seen.push(im && im.id ? im.id : '?'); } : k === 'fillText' ? s => { said.push(String(s)); } : k === 'measureText' ? () => ({ width: 10 }) : k === Symbol.toPrimitive ? () => 0 : k in t ? t[k] : mk()), set: (t, k, v) => { t[k] = v; return true; }, apply: () => mk() }); return { ctx: mk(), seen, said }; };
  window.__layers = () => { const L = OPENSTAGE.L; ['far', 'wall', 'refl', 'pools', 'haze', 'crew', 'comm', 'fore', 'grain', 'haleAir'].forEach(k => { L[k] = { id: k, uw: k === 'haleAir' ? 560 : undefined }; }); OPENSTAGE.motes = []; OPENSTAGE.F0 = 0; OPENSTAGE.F1 = 10; OPENSTAGE.farW = 10; };
  // the stage as the scene drives it: through the window, the airlock beat, then (go) on to the room; fn is called each frame
  window.__in = () => { const S = OPENSTAGE; S.reset(); S.st.phase = 'in'; S.setBeat('airlock'); return S; };
  window.__draw = () => { const c = __ctx(); __layers(); OPENSTAGE.drawRoom(c.ctx); return c; };
`);
const VX = { '1280x633': J('openPanelVx(1280, 633)'), '1440x800': J('openPanelVx(1440, 800)') };

console.log('A. the switch');
check('the switch is on in the play lane\'s table; the address wins both ways', /\n    airlockclose: true,/.test(src('src/campaign.js')) && J('airlockCloseOn()') === true && J('OPENSTAGE.close()') === true && P(`const keep = location, r = []; location = { search: '?x=1&airlockclose=0' }; r.push(airlockCloseOn()); CAMP.flags.airlockclose = false; location = { search: '?airlockclose=1' }; r.push(airlockCloseOn()); location = { search: '' }; r.push(airlockCloseOn()); CAMP.flags.airlockclose = true; location = keep; return r;`).join() === 'false,true,false');
check('the page loads the file before the stage', /<script src="src\/openpanel\.js"><\/script>\n<script src="src\/openstage\.js"><\/script>/.test(src('index.html')));

console.log('B. the first shot is close on Hale');
const T = J(`OPENSTAGE.target('airlock')`), R0 = J('OPENSTAGE.reset().cam');
check('the airlock beat\'s camera is a near one (1.4 or more), and it is where the camera already is behind the window\'s glass: nothing to travel before the first line', T.z >= 1.4 && ['x', 'z', 'cx', 'cy', 'oy'].every(k => T[k] === R0[k]), JSON.stringify([T, R0]));
const run = P(`const S = __in(), out = []; let moved = 0; const c0 = Object.assign({}, S.st.cam); for (let i = 0; i < 60; i++) { S.tick(16.67); moved = Math.max(moved, Math.abs(S.st.cam.x - c0.x), Math.abs(S.st.cam.z - c0.z)); } const c = S.st.cam, h = openPanelZf(c, { x: openPanelHaleX() - c.x, y: OPENART.FEET - OPENART.TALL / 2 }), head = openPanelZf(c, { x: 0, y: OPENART.FEET - OPENART.TALL }); return { moved, settled: S.settled(), hx: h.x, hy: h.y, head: head.y, who: openPanelWho(S.st), at: S.at('hale') };`);
check('from the first frame of the beat to the line the camera does not move, and it is settled for the talk', run.moved === 0 && run.settled === true, JSON.stringify(run));
check('Hale is inside the frame near its centre (within an eighth of the width), his head under the top and his middle above the talk box', Math.abs(run.hx - 640) < 160 && run.head > 40 && run.hy < 568 && run.hy > 200, JSON.stringify(run));
check('he is the one drawn there: the airlock\'s Hale, alone', run.who === 'air' && P(`__in(); const d = __draw(); return d.seen.indexOf('haleAir') >= 0 && d.seen.indexOf('crew') < 0;`));

console.log('C. Pim and Noor are not in the picture');
Object.keys(VX).forEach(k => {
  const r = P(`const S = __in(), c = S.st.cam, I = OPENART.INT, vx = ${VX[k]}; return { hale: openPanelSees(c, openPanelHaleX(), OPENPANEL.hale.half, vx), pim: openPanelSees(c, I.crew[1].x, 90, vx), noor: openPanelSees(c, I.crew[2].x, 90, vx), roomHale: openPanelSees(c, I.crew[0].x, 90, vx) };`);
  check(`at ${k} the airlock beat shows Hale whole, and neither Pim nor Noor (nor a second Hale) is inside the frame`, r.hale === true && r.pim === false && r.noor === false && r.roomHale === false && P(`const S = __in(), c = S.st.cam, vx = ${VX[k]}, a = openPanelZf(c, { x: openPanelHaleX() - 70 - c.x, y: 0 }).x, b = openPanelZf(c, { x: openPanelHaleX() + 70 - c.x, y: 0 }).x; return a > -vx && b < 1280 + vx;`), JSON.stringify(r));
});
check('and they are not drawn at all during that beat: the ready room\'s people come only when the camera is down the corridor', P(`const S = __in(); for (let i = 0; i < 60; i++) S.tick(16.67); return __draw().seen.indexOf('crew') < 0;`));
const move = P(`const S = __in(); for (let i = 0; i < 60; i++) S.tick(16.67); S.setBeat('room'); const I = OPENART.INT, both = { '1280x633': 0, '1440x800': 0 }; let first = null, k = 0, end = null; while (S.st.mv && k++ < 2000) { S.tick(16.67); const c = S.st.cam, who = openPanelWho(S.st); if (who === 'crew' && first == null) first = c.x; [['1280x633', ${VX['1280x633']}], ['1440x800', ${VX['1440x800']}]].forEach(([n, vx]) => { if (openPanelSees(c, openPanelHaleX(), OPENPANEL.hale.half, vx) && openPanelSees(c, I.crew[0].x, 90, vx)) both[n]++; if (who === 'air' && (openPanelSees(c, I.crew[1].x, 90, vx) || openPanelSees(c, I.crew[0].x, 90, vx))) both[n] += 1000; if (who === 'crew' && openPanelSees(c, openPanelHaleX(), OPENPANEL.hale.half, vx)) both[n] += 1000; }); } const c = S.st.cam, d = __draw(); return { first, both, end: c, crew: d.seen.indexOf('crew') >= 0, air: d.seen.indexOf('haleAir') >= 0, pim: openPanelSees(c, I.crew[1].x, 90, 0), noor: openPanelSees(c, I.crew[2].x, 90, 0), who: openPanelWho(S.st) };`);
check('on the way to the ready room the two Hales are never in one frame, and nobody is switched on or off while a window shows the place (1280 by 633, 1440 by 800)', move.both['1280x633'] === 0 && move.both['1440x800'] === 0 && move.first >= J('OPENPANEL.swap'), JSON.stringify(move));
check('the move ends on the ready room as before: the old camera, Pim and Noor in the frame, the room\'s people drawn and the airlock\'s Hale not', JSON.stringify([move.end.x, move.end.z, move.end.cx, move.end.cy, move.end.oy]) === JSON.stringify([J('OPENART.INT.camR'), 1, 640, 360, 46]) && move.crew && !move.air && move.pim && move.noor && move.who === 'crew', JSON.stringify(move));

console.log('D. the ship\'s panel');
const label = J('openPanelLabel()');
check('the panel\'s name is the ship\'s, the one the talk box shows for the welcome', label === 'SHIP' && J(`otPerson('ship').name.toUpperCase()`) === label && J(`OPENTALK_SCRIPT.airlock[0]`).join() === 'ship,open.airlock.1' && J('OPENPANEL.line') === 'open.airlock.1');
const pan = P(`const S = __in(), out = {}; for (let i = 0; i < 60; i++) S.tick(16.67);
  out.before = [S.st.shipOn, S.st.ship, __draw().said];
  openPanelSay(S.st, true, { key: 'open.airlock.1' }, true); for (let i = 0; i < 40; i++) S.tick(16.67); out.up = [S.st.shipOn, S.st.ship, __draw().said];
  openPanelSay(S.st, true, null, true); for (let i = 0; i < 90; i++) S.tick(16.67); out.after = [S.st.shipOn, S.st.ship, __draw().said];
  out.other = openPanelSay(S.st, true, { key: 'open.room.1' }, true); out.notalk = openPanelSay(S.st, false, { key: 'open.airlock.1' }, true); out.bare = [openPanelSay(S.st, true, null, false), openPanelSay(S.st, false, null, false)]; S.st.shipOn = false;
  return out;`);
check('quiet before the line: no glow, no name on it', pan.before[0] === false && pan.before[1] === 0 && pan.before[2].indexOf(label) < 0, JSON.stringify(pan.before));
check('awake while open.airlock.1 is up: it is lit and says SHIP', pan.up[0] === true && pan.up[1] > 0.9 && pan.up[2].indexOf(label) >= 0, JSON.stringify(pan.up));
check('quiet again when the line ends', pan.after[0] === false && pan.after[1] === 0 && pan.after[2].indexOf(label) < 0, JSON.stringify(pan.after));
check('only that line wakes it (not another line, not a beat that is not talking); without the talk box it is awake for the beat\'s hold', pan.other === false && pan.notalk === false && pan.bare.join() === 'true,false');
check('the scene says so each frame, from the talk\'s own line', /openPanelSay\(st, O\.phase === 'beats' && O\.talk && OPENING\.beats\[O\.bi\] === 'airlock', now, /.test(src('src/walkopening.js')));
const at = P(`const S = __in(); for (let i = 0; i < 60; i++) S.tick(16.67); const r = openPanelRect(S.st.cam), a = S.at('ship'), h = openPanelZf(S.st.cam, { x: openPanelHaleX() - S.st.cam.x, y: 0 }).x; return { r, a, h, half: OPENPANEL.hale.half * S.st.cam.z };`);
Object.keys(VX).forEach(k => check(`at ${k} the panel is whole inside the frame, beside Hale and not behind him, above the talk box`, at.r.x > -VX[k] && at.r.x + at.r.w < 1280 + VX[k] && at.r.x < 1280 && at.r.x > at.h + at.half * 0.6 && at.r.y > 60 && at.r.y + at.r.h < 568, JSON.stringify(at)));
check('the talk box points at the panel: the ship\'s place is the middle of the panel\'s foot, near enough for the tail to be drawn', Math.abs(at.a.x - (at.r.x + at.r.w / 2)) < 0.01 && Math.abs(at.a.y - (at.r.y + at.r.h)) < 0.01 && P(`const G = otGeo(false), T = OPENTALK_CFG.tail, a = ${JSON.stringify(at.a)}, bx = Math.max(G.x0 + 60, Math.min(G.x0 + G.w - 60, a.x)), len = Math.hypot(a.x - bx, a.y - G.y0); return len > T.stop + 8 && len < T.far;`), JSON.stringify(at.a));
check('after the airlock beat the ship has no place (no tail to a panel that is not in the picture)', P(`const S = __in(); S.setBeat('room', true); for (let i = 0; i < 200; i++) S.tick(16.67); return S.at('ship');`).y === 130);
check('Esc: the panel is off at once', P(`const S = __in(); openPanelSay(S.st, true, { key: 'open.airlock.1' }, true); for (let i = 0; i < 30; i++) S.tick(16.67); const b = S.build; S.build = () => true; S.cut(); S.build = b; return [S.st.shipOn, S.st.ship];`).join() === 'false,0');

console.log('E. off: the opening as it was');
const off = J(`__off(() => { const S = OPENSTAGE, r = { on: S.close(), reset: Object.assign({}, S.reset().cam), close: S.st.close === undefined, target: S.target('airlock'), room: S.target('room') }; S.st.phase = 'in'; S.setBeat('airlock'); for (let i = 0; i < 60; i++) S.tick(16.67); r.cam = Object.assign({}, S.st.cam); r.ship = S.at('ship'); r.hale = S.at('hale'); r.who = openPanelWho(S.st); r.say = openPanelSay(S.st, true, { key: 'open.airlock.1' }, true); const d = __draw(); r.said = d.said; r.seen = d.seen; return r; })`);
check('?airlockclose=0: the camera starts and stays at the empty airlock with the old numbers (x -260, z 1, about 640 360, 600 ms)', off.on === false && off.close && JSON.stringify(off.reset) === JSON.stringify({ x: -260, z: 1, cx: 640, cy: 360, oy: 0, d: 0 }) && JSON.stringify(off.target) === JSON.stringify({ x: -260, z: 1, cx: 640, cy: 360, oy: 0, ms: 600, then: null }) && JSON.stringify(off.cam) === JSON.stringify(off.reset), JSON.stringify(off));
check('... the ship\'s box has no tail (its old place), the room\'s people are the ones drawn, there is no panel and no Hale at the airlock', JSON.stringify(off.ship) === JSON.stringify({ x: 640, y: 130 }) && off.who === 'crew' && off.say === false && off.said.indexOf(label) < 0 && off.seen.indexOf('haleAir') < 0, JSON.stringify(off));
check('the room beat\'s camera is the same with the switch on or off', JSON.stringify(off.room) === JSON.stringify(J(`OPENSTAGE.target('room')`)));
check('another scene\'s stage state (the ready room after a mission, a corridor scene: no `close`) is drawn as ever, wherever its camera is', P(`const st = { phase: 'in', beat: 'airlock', cam: { x: -100, z: 1, cx: 640, cy: 360, oy: 0, d: 0 } }; return openPanelWho(st) === 'crew';`));
check('no spoken word changed: the welcome and the ship\'s label are the recorded ones', J(`UI_TEXT['open.airlock.1']`) === 'Welcome aboard, Commander Hale.' && J(`UI_TEXT['open.who.ship']`) === 'Ship');

console.log(failed ? `\n${failed} of ${n} checks failed` : `\nOPENPANEL PASS (${n} checks)`);
process.exit(failed ? 1 : 0);
