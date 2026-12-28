// smoke: Radio as comic panels (src/feat_lookradio.js): the switch, its row on the N panel, its words, the address word, and off in a suite that does not ask for it
// Made by tools/new-feature.mjs. Add the feature's own checks below; keep them about what the game DOES (call the functions), not about how the source is written.
// Run: node tests/feat-lookradio.mjs   (exit code 1 on a failed check)
import { nodeGame } from './nodegame.mjs';

let failed = 0;
const check = (name, cond, detail = '') => { if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 300) + ')' : ''}`); } };
const g = nodeGame({ lookradio: 'table', cinema: 'table' }), J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));

check('the switch is in the table with its default', J('CAMP.flags.lookradio') === true);
check('the N panel has its row, in its group, with its words', J("(campTuneRow('lookradio') || {}).group") === 'view' && J("uiText('camp.ui.tune.row.lookradio')") === 'Radio as comic panels' && J("campTuneDefault('lookradio')") === true);
check('the address turns it off and on, whatever the table says', (() => { g.run("location = { search: '?lookradio=0' }"); const a = J("campFeatureOn('lookradio')"); g.run("location = { search: '?lookradio=1' }"); const b = J("campFeatureOn('lookradio')"); g.run("location = { search: '' }"); return a === false && b === J("campFeatureOn('cinema')"); })());
check('a suite that does not ask for it has it off', nodeGame().run('CAMP.flags.lookradio') === false);
// ---- the comic kit (src/lookcomic.js) ----
const near = (a, b) => Math.abs(a - b) < 1e-6;
check('a thing that slams in is 1.3 times its size at first and its own size after 0.18 s; nothing before it began', J('lookComicSlam(0)') === 0 && near(J('lookComicSlam(0.0001)'), 1.3 - 0.3 * 0.0001 / 0.18) && near(J('lookComicSlam(0.09)'), 1.15) && J('lookComicSlam(0.18)') === 1 && J('lookComicSlam(5)') === 1);
check('the words are wrapped by the caller\'s measure, a word never cut', JSON.stringify(J('lookComicWrap("They are mine. Noor, Pim, hold on the transport.", 20, s => s.length)')) === JSON.stringify(['They are mine. Noor,', 'Pim, hold on the', 'transport.']) && J('lookComicWrap("", 20, s => s.length).length') === 0 && J('lookComicWrap("Supercalifragilistic word", 5, s => s.length).length') === 2);
check('the lettering is the intro film\'s hand', /Chalkboard SE/.test(J('lookComicFont(18, 600, false)')) && /^italic 700 19px /.test(J('lookComicFont(19, 700, true)')) && J('LOOKCOMIC.cap') === J('INTROFILM.cap.reel.bg') && J('LOOKCOMIC.ink') === J('INTROART.ink'));
// ---- the radio (src/lookradio.js) ----
check('the words in the bubble are no larger than the band\'s were (21 px)', J('LOOKRADIO.bubble.font') <= 21 && J('LOOKRADIO.bubble.font') === 18);
{ const G = J('lookRadioLayout({ x: 640, y: 600, w: 600, h: 96 }, 300, 78, 1280)');
  check('the panel and the bubble stand on the band\'s place: centred on it, the panel\'s foot on the band\'s foot, the bubble beside the panel', G.px === 640 - (128 + 34 + 300) / 2 && G.py === 648 - 150 && G.bx === G.px + 128 + 34 && G.by === 600 - 39 && G.tx === G.bx + 40 && G.ty === G.by, JSON.stringify(G));
  const E = J('lookRadioLayout({ x: 100, y: 100, w: 600, h: 96 }, 300, 78, 1280)'), F = J('lookRadioLayout({ x: 1250, y: 600, w: 600, h: 96 }, 300, 78, 1280)');
  check('never off the screen: kept in from the left, the top and the right', E.px === 24 && E.py === 30 && F.px === 1280 - 462 - 24, JSON.stringify([E, F])); }
check('the bubble\'s words have the band\'s width less the panel, between 200 and 400 px', J('lookRadioWrapW(600)') === 600 - 128 - 34 - 40 && J('lookRadioWrapW(300)') === 200 && J('lookRadioWrapW(2000)') === 400);
check('the bubble is never wider than the band it stands on', J('[300, 450, 600, 920].every(w => w < 402 || 128 + 34 + lookRadioWrapW(w) + 40 <= w)'));
check('the letters come up at the voice\'s rate, as the avatar box types them: none before it starts, all when it is done, all at once for a voice with no box', J('lookRadioCount(40, -1, 50)') === 0 && J('lookRadioCount(40, 25, 50)') === 20 && J('lookRadioCount(40, 50, 50)') === 40 && J('lookRadioCount(40, 80, 50)') === 40 && J('lookRadioCount(40, 0, 0)') === 40);
{ const T = J('lookRadioTail(100, 100, 100, 0)'), U = J('lookRadioTail(100, 100, 400, 100)');
  check('the tail points from its root at the ship, 46 px long', near(T.x, 100) && near(T.y, 54) && near(U.x, 146) && near(U.y, 100) && near(U.ang, 0), JSON.stringify([T, U])); }
check('a panel comes in a little small, swells past its size and settles at it in 0.18 s', near(J('lookRadioIn(0)'), 0.86) && J('lookRadioIn(100)') > 1 && J('lookRadioIn(180)') === 1 && J('lookRadioIn(9999)') === 1);
// the bubble inside the band (a browser pass, 28 Dec 2026: it stood over the band, where the page's "Q Fly to the goal" hint and the hostiles' pointer stand, and they covered the words)
check('THE WORDS ARE INSIDE THE OLD BAND\'S RECTANGLE: a bubble of one, two or three rows (53, 78, 103 px) is wholly inside the band it stands on (96 px, and 112 with three rows), top and foot', J('[[53, 96], [78, 96], [103, 112], [96, 96]].every(([bh, h]) => { const G = lookRadioLayout({ x: 640, y: 600, w: 600, h }, 300, bh, 1280); return G.by >= 600 - h / 2 && G.by + bh <= 600 + h / 2 && G.bx >= 340 && G.bx + 300 <= 940; })') === true);
check('a bubble taller than the band (a very long line) stands on the band\'s foot and grows upward, never under it', J('(() => { const G = lookRadioLayout({ x: 640, y: 600, w: 600, h: 96 }, 300, 128, 1280); return G.by + 128 === 648 && G.ty === G.by; })()') === true);
{ const G = J('lookRadioLayout({ x: 640, y: 600, w: 600, h: 96 }, 300, 78, 1280)'), R = G.rect;
  check('the card\'s rectangle holds all of it: the panel with its caption (taller than the band) and the bubble with its shadow', R.x - R.w / 2 === G.px - 14 && R.y - R.h / 2 === G.py - 18 && R.x + R.w / 2 === G.bx + 300 + 6 && R.y + R.h / 2 === 648, JSON.stringify(R)); }
check('the page HUD keeps clear of the CARD while it is up (its pills, its hint and its note ask campPageHudTalkRect), and of the band as before when it is not', (() => {
  const band = '{ x: 640, y: 600, displayWidth: 600, displayHeight: 96, alpha: 1 }';
  const off = J(`campPageHudTalkRect({ m1s: { low: false, band: ${band} } }, 0, 0)`), on = J(`campPageHudTalkRect({ m1s: { low: false, band: ${band}, lk: { on: true, rect: { x: 600, y: 570, w: 500, h: 170 } } } }, 10, 5)`), gone = J(`campPageHudTalkRect({ m1s: { low: false, band: ${band}, lk: { on: false, rect: { x: 600, y: 570, w: 500, h: 170 } } } }, 0, 0)`);
  return off.w === 600 && off.h === 96 && off.y === 600 && on.x === 610 && on.y === 575 && on.w === 500 && on.h === 170 && gone.h === 96 && J('lookRadioRect(null)') === null; })());
// the frame, on a stand-in radio scene: fake textures whose 2D context counts what it is asked, fake images and Graphics
g.run(`globalThis.LRT = (() => {
  const obj = () => { const o = { visible: false, alpha: 1, cameraFilter: 4, active: true, n: {} }; const self = k => (...a) => { o.n[k] = (o.n[k] || 0) + 1; o['_' + k] = a; return o; };
    ['setScrollFactor', 'setDepth', 'setPosition', 'setScale', 'setAlpha', 'setOrigin', 'clear', 'fillStyle', 'lineStyle', 'fillTriangle', 'strokeTriangle', 'lineBetween', 'strokeCircle', 'beginPath', 'arc', 'strokePath', 'destroy'].forEach(k => { o[k] = self(k); });
    o.setVisible = v => { o.visible = !!v; return o; }; return o; };
  const ctx = () => { const c = { said: [], n: 0 }; ['setTransform', 'clearRect', 'save', 'restore', 'translate', 'rotate', 'fillRect', 'strokeRect', 'beginPath', 'rect', 'clip', 'moveTo', 'lineTo', 'arc', 'arcTo', 'closePath', 'fill', 'stroke', 'drawImage'].forEach(k => { c[k] = () => { c.n++; }; });
    c.measureText = s => ({ width: String(s).length * 9 }); c.fillText = s => { c.said.push(String(s)); }; return c; };
  const tex = {}, T = { exists: k => !!tex[k], get: k => tex[k], createCanvas: (k, w, h) => (tex[k] = { key: k, w, h, c: ctx(), fresh: 0, getContext() { return this.c; }, refresh() { this.fresh++; } }) };
  const band = obj(); band.x = 640; band.y = 600; band.displayWidth = 600; band.displayHeight = 96; band.alpha = 0.6;
  const line = { who: 'Hale', text: 'They are mine. Noor, Pim, hold on the transport.' };
  const S = { band, name: obj(), txt: obj(), cur: { line, startT: 0 }, t: 1, held: false, av: null };
  const scene = { textures: T, add: { image: () => obj(), graphics: () => obj() }, cameras: { main: { scrollX: 0, scrollY: 0 } }, camp: {} };
  return { S, scene, tex, line };
})()`);
check('with the switch off a radio scene is not touched: nothing made, the band on the cameras as it was', (() => { const h = nodeGame(); return h.run('(() => { const S = { band: { alpha: 1, cameraFilter: 4 }, cur: { line: { who: "Hale", text: "x" }, startT: 0 }, t: 0 }; const r = lookRadioFrame({ textures: null }, S, 0.016); return r === false && !S.lk && S.band.cameraFilter === 4 && lookRadioOwns(S) === false; })()') === true; })());
check('a line on stage: the frame draws it and owns it', J('lookRadioFrame(LRT.scene, LRT.S, 0.016)') === true && J('lookRadioOwns(LRT.S)') === true);
check('the panel is painted once with the speaker\'s NAME as its caption, and the bubble holds the line\'s words and no others', J('LRT.tex["lookradio-panel"].fresh') === 1 && J('LRT.tex["lookradio-panel"].c.said.join("|")') === 'HALE' && J('LRT.tex["lookradio-bubble"].c.said.join(" ")') === J('LRT.line.text'));
check('the old band, name and words are kept off every camera, not changed', J('[LRT.S.band, LRT.S.name, LRT.S.txt].every(o => o.cameraFilter === -1 && o._lkWas === 4)') && J('LRT.S.band.alpha') === 0.6);
check('the panel and the bubble are on the screen, where the layout says', J('LRT.S.lk.pimg.visible && LRT.S.lk.bimg.visible') === true && J('(() => { const G = lookRadioLayout({ x: 640, y: 600, w: 600, h: 96 }, LRT.S.lk.L.bw, LRT.S.lk.L.bh, 1280), p = LRT.S.lk.pimg._setPosition; return p[0] === G.px + 64 && p[1] === G.py + 75; })()') === true);
g.run('LRT.S.t = 2; lookRadioFrame(LRT.scene, LRT.S, 0.016); lookRadioFrame(LRT.scene, LRT.S, 0.016)');
check('nothing is painted again while the same words are up (the panel once a line, the bubble once a letter)', J('LRT.tex["lookradio-panel"].fresh') === 1 && J('LRT.tex["lookradio-bubble"].fresh') === 1);
g.run('LRT.S.av = { on: true, shown: 12, len: 48, img: null, role: null, g: null }; lookRadioFrame(LRT.scene, LRT.S, 0.016)');
check('typed with the avatar box: a quarter of the letters up, a quarter in the bubble', J('LRT.S.lk.n') === 12 && J('LRT.tex["lookradio-bubble"].fresh') === 2);
check('while the card is up its rectangle is the layout\'s, for the page to keep clear of', J('(() => { const q = lookRadioRect(LRT.S), G = lookRadioLayout({ x: 640, y: 600, w: 600, h: 96 }, LRT.S.lk.L.bw, LRT.S.lk.L.bh, 1280); return !!q && q.w === G.rect.w && q.h === G.rect.h && q.y - q.h / 2 < 600 - 48; })()') === true);
g.run('LRT.S.band.alpha = 0; lookRadioFrame(LRT.scene, LRT.S, 0.016)');
check('a silence (the scene takes the band down): the panel and the bubble go, and the old pieces are given back to their cameras', J('lookRadioOwns(LRT.S)') === false && J('!LRT.S.lk.pimg.visible && !LRT.S.lk.bimg.visible') === true && J('[LRT.S.band, LRT.S.name, LRT.S.txt].every(o => o.cameraFilter === 4)') && J('lookRadioRect(LRT.S)') === null);
g.run('LRT.S.band.alpha = 0.6; lookRadioFrame(LRT.scene, LRT.S, 0.016); lookRadioDrop(LRT.S)');
check('the scene over: its pieces are destroyed and the band is as it was', J('LRT.S.lk') === null && J('LRT.S.band.cameraFilter') === 4);
g.run('LRT.S.lk = null; LRT.scene.textures = { exists: () => false, createCanvas: () => { throw new Error("no canvas"); } }; LRT.S.cur = { line: { who: "Pim", text: "Holding." }, startT: 0 }');
check('no page to paint on: the band as it was, and it is not tried again', J('lookRadioFrame(LRT.scene, LRT.S, 0.016)') === false && J('LRT.S.lk.dead') === true && J('LRT.S.band.cameraFilter') === 4 && J('lookRadioFrame(LRT.scene, LRT.S, 0.016)') === false);
check('nothing was said on the error console', g.errors.length === 0, g.errors.join(' | '));

console.log(failed ? `\n${failed} failed` : '\nall passed');
process.exit(failed ? 1 : 0);
