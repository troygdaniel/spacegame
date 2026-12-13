// smoke: the evening's layout fixes (play lane only, src/tidy12.js): the switch; the briefing's LAUNCH mark is off the place's name in 1.1 and 1.2 (the real drawing on a stand-in scene); the speaker's box over the flight is nearly solid and the CRUISER AUTO tag and the key badge are not drawn under it or the radio note; the cinematic's hint sits in the lower bar and comes in with it, and the page HUD is gone before the bars are in; with ?tidy12=0 every one is as it was
// Card space-game-roll-in-12dec-evening (Troy, 12 Dec 2026). Plain Node, no Chrome: nothing here is seen.
// Run: node tests/tidy12.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(detail).slice(0, 900) + ')' : ''}`); } };
const g = nodeGame();
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));
const P = e => J(`(() => { ${e} })()`);
const src = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
g.run(`window.__off = f => { const keep = location; location = { search: '?tidy12=0' }; try { return f(); } finally { location = keep; } };`);

console.log('A. the switch');
check('the switch is on in the play lane\'s table; the address wins both ways; the page loads the file', /\n    tidy12: true,/.test(src('src/campaign.js')) && J('tidy12On()') === true && P(`const keep = location, r = []; location = { search: '?tidy12=0' }; r.push(tidy12On()); CAMP.flags.tidy12 = false; location = { search: '?a=1&tidy12=1' }; r.push(tidy12On()); location = { search: '' }; r.push(tidy12On()); CAMP.flags.tidy12 = true; location = keep; return r;`).join() === 'false,true,false' && /<script src="src\/tidy12\.js"><\/script>/.test(src('index.html')));

console.log('B. the briefing: the LAUNCH mark and the place\'s name');
// the real drawing (src/walkinbriefdraw.js) on a stand-in scene: where the first beat puts the launch mark's ring, its label and the place's name
g.run(`CAMP.flags.m1story = true; CAMP.flags.m2story = true; CAMP.flags.m2brief = true;
  window.__brief = (level, i) => {
    const texts = [], rings = [], mkT = t0 => { const o = { text: String(t0 || ''), x: 0, y: 0, vis: true, width: 60, height: 14, style: {} }; ['setOrigin', 'setScrollFactor', 'setDepth', 'setColor', 'setAlpha', 'setWordWrapWidth', 'setFontSize', 'setStyle', 'setLineSpacing', 'setScale', 'setDisplaySize', 'setTexture', 'setTint', 'destroy', 'setMask', 'setInteractive', 'on'].forEach(k => { o[k] = () => o; }); o.setText = t => { o.text = String(t); return o; }; o.setPosition = (x, y) => { o.x = x; o.y = y; return o; }; o.setVisible = v => { o.vis = !!v; return o; }; o.setX = x => { o.x = x; return o; }; o.setY = y => { o.y = y; return o; }; texts.push(o); return o; };
    const mkG = () => new Proxy({}, { get: (t, k) => (k === 'strokeCircle' ? (x, y, r) => { rings.push({ x, y, r }); return t.__p; } : k === '__p' ? t.__p : k === 'clear' ? () => { rings.length = 0; return t.__p; } : () => t.__p), set: (t, k, v) => { t[k] = v; return true; } });
    const gg = () => { const p = mkG(); p.__p = p; return p; };
    const s = { add: { text: (x, y, t) => mkT(t), graphics: gg, image: () => mkT(''), rectangle: () => mkT(''), container: () => mkT('') }, textures: { exists: () => false }, time: { now: 0 }, tweens: { add: () => ({}) }, cameras: { main: { width: 1280, height: 720 } } };
    if (!walkinBriefOpen(s, level, i, () => {})) return null;
    for (let k = 0; k < 200; k++) walkinBriefUpdate(s, k * 16, 0.016);
    const lab = texts.find(t => t.vis && t.text === uiText('walkin.brief.lbl.start')), near = lab ? texts.filter(t => t.vis && t !== lab && Math.abs(t.x - lab.x) < 2 && t.y > lab.y && t.y - lab.y < 120 && /^[A-Z ]+$/.test(t.text)).sort((a, b) => a.y - b.y)[0] : null;
    const ring = lab ? rings.filter(r => Math.abs(r.x - lab.x) < 2 && r.r >= 13 && r.r <= 16.01).sort((a, b) => b.r - a.r)[0] : null;
    walkinBriefClose(s);
    return lab && near && ring ? { name: near.text, nameY: near.y, ringY: ring.y, ringR: ring.r, labY: lab.y } : { lab: !!lab, near: !!near, ring: !!ring, texts: texts.filter(t => t.vis).map(t => t.text + '@' + Math.round(t.x) + ',' + Math.round(t.y)).slice(0, 30) };
  };`);
const b11 = J('__brief(1, 0)'), b12 = J('__brief(1, 1)');
const clear = b => b && b.name && b.nameY - 7 >= b.ringY + 16 + 2 && b.labY + 8 <= b.ringY - 16; // the name's top (a line of 11 px type about its middle) is under the ring at its widest, and the LAUNCH label is over it
check('1.1: the name LUNA is under the launch mark\'s ring, not on it, and LAUNCH is over it', clear(b11) && b11.name === 'LUNA', JSON.stringify(b11));
check('1.2: the name CERES is under the launch mark\'s ring, not on it', clear(b12) && b12.name === 'CERES', JSON.stringify(b12));
const o11 = J('__off(() => __brief(1, 0))');
check('with ?tidy12=0 the name is where it was (inside the ring: the dot\'s radius and 12 under its middle)', o11 && o11.name === 'LUNA' && o11.nameY - o11.ringY <= 16 + 1e-6 && o11.nameY - o11.ringY >= 12, JSON.stringify(o11));
check('a place with no launch mark on it keeps its name where it was, switch on or off; no word of either briefing changed (positions only)', J('tidyBriefNameDy(4, false)') === 16 && J('tidyBriefNameDy(30, false)') === 42 && J('tidyBriefNameDy(30, true)') === 42 && J('__off(() => tidyBriefNameDy(4, true))') === 16 && J('tidyBriefNameDy(4, true)') === 29);

// the polish walk (12 Dec night): a talk's every line carries the launch mark again; nine LAUNCH labels lay on one another by the ninth line
g.run(`window.__labels = (level, i, beats) => { const texts = [], mkT = t0 => { const o = { text: String(t0 || ''), x: 0, y: 0, vis: true, width: 60, height: 14, style: {} }; ['setOrigin', 'setScrollFactor', 'setDepth', 'setColor', 'setAlpha', 'setWordWrapWidth', 'setFontSize', 'setStyle', 'setLineSpacing', 'setScale', 'setDisplaySize', 'setTexture', 'setTint', 'destroy', 'setMask', 'setInteractive', 'on'].forEach(k => { o[k] = () => o; }); o.setText = t => { o.text = String(t); return o; }; o.setPosition = (x, y) => { o.x = x; o.y = y; return o; }; o.setVisible = v => { o.vis = !!v; return o; }; texts.push(o); return o; };
    const gg = () => { const p = new Proxy({}, { get: (t, k) => (k === '__p' ? t.__p : () => t.__p), set: (t, k, v) => { t[k] = v; return true; } }); p.__p = p; return p; };
    const s = { add: { text: (x, y, t) => mkT(t), graphics: gg, image: () => mkT(''), rectangle: () => mkT(''), container: () => mkT('') }, textures: { exists: () => false }, time: { now: 0 }, tweens: { add: () => ({}) }, cameras: { main: { width: 1280, height: 720 } } };
    if (!walkinBriefOpen(s, level, i, () => {})) return null;
    for (let b = 0; b < beats; b++) { for (let k = 0; k < 120; k++) walkinBriefUpdate(s, k * 16, 0.016); if (b < beats - 1) { walkinBriefKeyDown(s, 'Enter'); walkinBriefKeyDown(s, 'Enter'); } }
    const out = texts.filter(t => t.vis && t.text === uiText('walkin.brief.lbl.start')).length; walkinBriefClose(s); return out; };`);
const many = [J('__labels(1, 0, 6)'), J('__off(() => __labels(1, 0, 6))')];
check('six lines into the 1.1 briefing the word LAUNCH is drawn once (it was once for every line so far: with ?tidy12=0 it still is)', many[0] === 1 && many[1] > 1, JSON.stringify(many));
check('the marks kept: one for a place and word, the brightest (the later of equals), others untouched and in order; with the switch off, all of them', P(`const m = [{ kind: 'start', x: 1, y: 2, label: 'l', a: 0.55 }, { kind: 'goal', x: 5, y: 5, label: 'g', a: 0.55 }, { kind: 'start', x: 1, y: 2, label: 'l', a: 0.55 }, { kind: 'start', x: 1, y: 2, label: 'l', a: 0.2 }, { kind: 'start', x: 9, y: 2, label: 'l', a: 0.55 }]; const k = tidyBriefMarks(m); return [k.length, k[0] === m[1], k[1] === m[2], k[2] === m[4], __off(() => tidyBriefMarks(m).length)];`).join() === '3,true,true,true,5');

console.log('C. the top of the flight screen');
check('the speaker\'s box over the flight is nearly solid (a station showed through the words at 0.6); a cinematic\'s low box, and the box with ?tidy12=0, are as they were', J('tidyBandAlpha(false)') >= 0.9 && J('tidyBandAlpha(true)') === 0.6 && J('__off(() => tidyBandAlpha(false))') === 0.6 && /S\.band\.setAlpha\(typeof tidyBandAlpha === 'function' \? tidyBandAlpha\(S\.low !== false\) : 0\.6\)/.test(src('src/m1scene.js')));
check('the speaker\'s box is still found by the pills, the toast and the Q row (its alpha is over their threshold) and is not moved', P(`const r = campPageHudTalkRect({ m1s: { low: false, band: { x: 640, y: 134, alpha: tidyBandAlpha(false), displayWidth: 920, displayHeight: 112 } } }, 0, 0); return r && r.x === 640 && r.y === 134 && r.w === 920 && r.h === 112;`) === true && J('m1sceneSubY(false)') === 134);
const band = '{ x: 640, y: 134, w: 920, h: 112 }', note = '{ x: 640, y: 215, w: 340, h: 50 }';
check('a label under the speaker\'s box or the radio note is under it; one clear of both is not (the tag a little under the note, a badge at the screen\'s side)', P(`const R = [${band}, ${note}]; return [tidyCovered(540, 258 - 20, 45, 9, R), tidyCovered(500, 160, 12, 12, R), tidyCovered(540, 262, 45, 9, R), tidyCovered(120, 400, 12, 12, R), tidyCovered(640, 400, 45, 9, R), tidyCovered(540, 238, 45, 9, [])];`).join() === 'true,true,false,false,false,false');
check('the rectangles are the speaker\'s box and the radio note while each is up (the note\'s own element, in the canvas\'s game px), none with the switch off, and a hidden note is no rectangle', P(`const el = { style: {}, getBoundingClientRect: () => ({ left: 700, top: 300, width: 680, height: 100 }) }, r = { left: 100, top: 50 }, a = tidyCoverRects(${band}, el, r, 2), b = tidyCoverRects(null, el, r, 2); el.style.display = 'none'; const c = tidyCoverRects(null, el, r, 2), d = __off(() => tidyCoverRects(${band}, { style: {}, getBoundingClientRect: () => ({ left: 0, top: 0, width: 10, height: 10 }) }, r, 2)); return [a.length, JSON.stringify(a[1]), b.length, c.length, d.length];`).join('|') === '2|{"x":470,"y":150,"w":340,"h":50}|1|0|0');
check('a world label is put on the screen from the view\'s middle and the zoom before it is asked', P(`const s = { tidyCover: [${note}] }; return [tidyLabelCovered(s, 1000, 1000 - 145 / 0.5, { x: 1000, y: 1000 }, 0.5, 12, 12), tidyLabelCovered(s, 1000, 1000, { x: 1000, y: 1000 }, 0.5, 12, 12), tidyLabelCovered({}, 1000, 710, { x: 1000, y: 1000 }, 0.5, 12, 12)];`).join() === 'true,false,false');
check('in a window wider or taller than the frame the view\'s middle is the safe area\'s, which starts inside the canvas (seen in a browser at 1440 by 800: the tag at 533, 261 of the canvas is 194 left of the middle at 727 and is under a note that spans 555 to 899)', P(`const keep = FILL.now; FILL.now = Object.assign({}, keep, { ox: 87, oy: 0 }); const s = { tidyCover: [{ x: 727, y: 249, w: 344, h: 53 }] }; try { return [tidyScreenCovered(s, -194, 261 - 360, 45, 9), tidyScreenCovered(s, -194 - 87, 261 - 360, 45, 9), tidyScreenCovered(s, -194, 340 - 360, 45, 9)]; } finally { FILL.now = keep; }`).join() === 'true,false,false');
check('the page HUD hands the two rectangles to the scene each time it lays the panels out; the CRUISER AUTO tag and the key badge ask before they are drawn', /s\.tidyCover = typeof tidyCoverRects === 'function' \? tidyCoverRects\(TR, R\.radio && R\.radio\.el, r, k\) : null;/.test(src('src/camppagehud.js')) && /tidyScreenCovered\(s, at\.x, at\.y[^\n]*\n[^\n]*setVisible\(!under\)/.test(src('src/campcockpitcam.js')) && /tidyLabelCovered\(s, cx, cy, campCamMid\(s\.cameras\.main\)[^\n]*t\.setVisible\(false\); return; \}/.test(src('src/campkeyhintdraw.js')));
check('the key badge on a stand-in scene: drawn when clear, not drawn under the speaker\'s box', P(`
  const mk = cover => { const t = { vis: null, text: '', width: 10, setText(x) { this.text = x; return this; }, setPosition() { return this; }, setScale() { return this; }, setAlpha() { return this; }, setVisible(v) { this.vis = v; return this; }, setOrigin() { return this; }, setDepth() { return this; } }, gl = [], gfx = new Proxy({}, { get: (o, k) => (k === 'active' ? true : (...a) => { if (k === 'fillRoundedRect') gl.push(a); return gfx; }) });
    const keep = campKeyHintNow; campKeyHintNow = () => ({ key: 'E', alpha: 1, unit: { x: 1000, y: 1000, r: 20 } });
    const s = { add: { graphics: () => gfx, text: () => t }, camp: {}, mode: 'play', cameras: { main: { zoom: 1, width: 1280, height: 720, scrollX: 1000 - 640, scrollY: 1000 - 360 } }, tidyCover: cover };
    try { campKeyHintPaint(s); } finally { campKeyHintNow = keep; } return [t.vis, gl.length]; };
  const mid = campCamMid({ zoom: 1, width: 1280, height: 720, scrollX: 360, scrollY: 640 });
  return [mk(null).join(), mk([{ x: 640, y: 300, w: 400, h: 120 }]).join(), mk([{ x: 100, y: 100, w: 50, h: 50 }]).join(), Math.round(mid.x), Math.round(mid.y)];`).join('|') === 'true,1|false,0|true,1|1000|1000');

console.log('D. the cinematic');
check('the hint sits inside the lower bar (a little under its top edge, over the bar), comes up only once the bar is half in, and is away while the pause\'s label is up; a taller window moves it with the bar', P(`const b = M1SCENE.bar, a = tidyCineHint(1, false, 0, b), h = tidyCineHint(0.5, false, 0, b), z = tidyCineHint(0.2, false, 0, b), p = tidyCineHint(1, true, 0, b), t = tidyCineHint(1, false, 30, b); return [a.y > H - b && a.y < H - b + 40, a.a === 1, h.a === 0, z.a === 0, p.a === 0, t.y === a.y + 30, a.depth > 150];`).every(Boolean));
check('with ?tidy12=0 the hint is left where it was (over the words\' box, in the picture)', J('__off(() => tidyCineHint(1, false, 0, 92))') === null && /low \? sy - 70 : sy \+ 50, low \? 'Space pauses   Enter skips' : ''/.test(src('src/m1scene.js')));
check('the hint\'s words are not changed, and the bars\' frame places it every frame of a cinematic', /tidyCineHint\(e, !!S1\.held, B\.oy, M1SCENE\.bar\)/.test(src('src/m1scene.js')) && (src('src/m1scene.js').match(/Space pauses   Enter skips/g) || []).length === 1);
check('on a stand-in scene the bars\' frame puts the hint in the bar as the bars come in: not shown at the first frames, full when they are in', P(`
  const rect = () => { const o = { y: 0, setOrigin() { return o; }, setScrollFactor() { return o; }, setDepth() { return o; }, setY(y) { o.y = y; return o; }, destroy() {} }; return o; };
  const hint = { a: 1, y: 0, d: 60, setAlpha(a) { this.a = a; return this; }, setY(y) { this.y = y; return this; }, setDepth(d) { this.d = d; return this; } };
  const scene = { camp: { m1cine: { on: true } }, add: { rectangle: rect }, m1s: { low: true, over: false, held: false, hint } }, log = [];
  for (let i = 0; i < 60; i++) { m1cineFrame(scene, 16); log.push(hint.a); }
  const st = m1sceneState(scene), botY = st.bars.bot.y;
  return [log[0] === 0, log[10] === 0, log[59] === 1, hint.y > botY && hint.y < botY + 40, hint.d > 150, log.every((a, i) => i === 0 || a >= log[i - 1])];`).every(Boolean));
check('the page HUD is gone in 0.15 s as the bars begin (it showed dim through the black bars for the 0.7 s they take) and comes back only when they have lifted; with ?tidy12=0 both are 0.7 s as before', J('tidyCineFade(true)') === 'opacity 0.15s' && J('tidyCineFade(false)') === 'opacity 0.4s 0.5s' && J('__off(() => tidyCineFade(true) + tidyCineFade(false))') === 'opacity 0.7sopacity 0.7s' && /el\.style\.transition = typeof tidyCineFade === 'function' \? tidyCineFade\(on\) : 'opacity 0\.7s'/.test(src('src/m1scene.js')));
console.log('\nF. the polish walk (12 Dec night)');
check('the hangar\'s words sit under the lifts\' warning stripes (the band began on the deck\'s line: DECK CONTROL was written across them); with ?tidy12=0 where they were', J('tidyDeckWordsDy()') >= 20 && J('tidyDeckWordsDy()') <= 40 && J('BAYSIDE.DECK') + J('tidyDeckWordsDy()') + 64 + 2 <= 720 && J('__off(() => tidyDeckWordsDy())') === 0 && src('src/hangarart.js').split('+ wy').length === 4);
check('while the wreck\'s scan is up the speaker\'s ring is not drawn over it; over the flight, over another effect, and with ?tidy12=0, it is', P(`return [tidyScanMarks({ kind: 'still' }), tidyScanMarks(null), tidyScanMarks({ kind: 'slip' }), __off(() => tidyScanMarks({ kind: 'still' }))];`).join() === 'false,true,true,true' && /if \(typeof tidyScanMarks === 'function' && !tidyScanMarks\(scene\.camp && scene\.camp\.m1fx\)\) return;/.test(src('src/m1scene.js')));
check('the game was quiet', g.errors.length === 0, g.errors.join(' | '));

console.log(`\n${n - failed} of ${n} checks passed`);
process.exit(failed ? 1 : 0);
