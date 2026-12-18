// smoke: the speaker's box over the flight stands at the foot of the screen, just over the bars of the ship he flies, as wide as its line (a least and a most width; a long line wraps), with a smaller portrait and ship camera; ?talkfoot=0 keeps the old place (plain Node, no Chrome)
// Troy, 17 Dec 2026, playing, of the wide panel across the top: "should that be below.. on the bottom?" Run: node tests/talkfoot.mjs   (exit code 1 on a failed check)
import { nodeGame } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 600) + ')' : ''}`); } };
const g = nodeGame(); g.run('CAMP.flags.m1story = true; CAMP.flags.avatarbox = true;');
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));
const bars = J('campHealthGeom(1, "left")'), F = J('M1SCENE_FOOT'), A = J('AVBOX.foot');

console.log('A. where it stands');
check('1 the switch is on; ?talkfoot=0 turns it off', J('m1sceneFootOn()') === true && J(`(() => { const was = location; try { location = { search: '?lab=1&talkfoot=0' }; return m1sceneFootOn(); } finally { location = was; } })()`) === false);
check('2 the box\'s foot is a small gap over the top of his bars, for every height it has', [96, 112, 137].every(h => J(`m1sceneFootY(null, ${h})`) + h / 2 === bars.y - F.gap) && F.gap >= 6 && F.gap <= 16, JSON.stringify(bars));
check('3 over the flight that is the place asked every frame (with the goal\'s hint up or not); a cinematic keeps its own', J(`(() => { const keep = campPageHudHint; try { campPageHudHint = () => ({ text: 'Stay' }); return [m1sceneSubYNow({ camp: {} }, { low: false, sy: 134 }, 96), m1sceneSubYNow({ camp: {} }, { low: true, sy: 500 }, 96)]; } finally { campPageHudHint = keep; } })()`).join() === [bars.y - F.gap - 48, 500].join());
check('4 ?talkfoot=0: under the goal panel at the top, as it was', J(`(() => { const was = location, keep = campPageHudHint; try { campPageHudHint = () => null; location = { search: '?talkfoot=0' }; return m1sceneSubYNow({ camp: {} }, { low: false, sy: 134 }, 96); } finally { location = was; campPageHudHint = keep; } })()`) === 134);
{ const R = J(`(() => { const keep = campDock0Panel; try { campDock0Panel = () => ({ rows: [1, 2, 3] }); const sc = { camp: {}, juice: { dock0: { on: true } } }, P = campDock0PanelRect(3); return { y: m1sceneFootY(sc, 112), off: m1sceneFootY({ camp: {}, juice: { dock0: { on: false } } }, 112), P }; } finally { campDock0Panel = keep; } })()`);
  check('5 while the docking panel stands on his bars the box stands over the panel, not on it', R.y + 56 === R.P.y - F.gap && R.P.y < bars.y && R.off + 56 === bars.y - F.gap, JSON.stringify(R)); }
check('6 it is never pushed up into the goal panel', J(`(() => { const keep = campDock0PanelRect, k2 = campDock0Panel; try { campDock0Panel = () => ({ rows: [] }); campDock0PanelRect = () => ({ x: 440, y: 60, w: 400, h: 500 }); return m1sceneFootY({ camp: {}, juice: { dock0: { on: true } } }, 96); } finally { campDock0PanelRect = keep; campDock0Panel = k2; } })()`) - 48 === F.top);

console.log('B. its size');
const sizes = J(`[[0, 0, 1], [110, 180, 1], [300, 180, 2], [505, 180, 3], [2000, 180, 3], [505, 180, 4]].map(a => avbFoot(a[0], a[1], a[2]))`);
check('7 as wide as its line: never under the least, never over the most, and the most is about half the screen', sizes[0].w === A.min && sizes[1].w === A.min && sizes[1].w < sizes[2].w && sizes[2].w < sizes[3].w && sizes[4].w === A.max && A.max <= 1280 * 0.5 && A.min <= A.max / 2 + 1, JSON.stringify(sizes));
check('8 a short word ("Friendly.") has a box under half as wide as the old one (920)', sizes[1].w < 920 / 2 && J('AVBOX.band.w') === 920);
check('9 one or two rows of words: the low box; three: the taller one; it is never taller than the old box for the story\'s lines', sizes[1].h === A.h && sizes[2].h === A.h && sizes[3].h === A.h3 && sizes[5].h > A.h3 && A.h3 <= J('AVBOX.band.h') && A.h < J('AVBOX.band.h'));
const lays = sizes.map(s => J(`avbLayout(W, H, m1sceneFootY(null, ${s.h}), null, ${JSON.stringify(s)})`));
check('10 the box is in the middle of the screen, inside it, and ends over his bars', lays.every(L => L.band.x === 640 && L.band.x - L.band.w / 2 >= 8 && L.band.x + L.band.w / 2 <= 1272 && L.band.y - L.band.h / 2 >= F.top && L.band.y + L.band.h / 2 <= bars.y - F.gap));
check('11 the portrait is smaller than the old one, the crew look\'s shape (220 by 270), at the left of the box and inside it', A.faceW < J('AVBOX.band.faceW') && lays.every(L => Math.abs(L.portrait.w / L.portrait.h - 220 / 270) < 0.02 && L.portrait.x - L.portrait.w / 2 >= L.band.x - L.band.w / 2 + 3 && L.portrait.x + L.portrait.w / 2 < L.words.x && L.portrait.y - L.portrait.h / 2 >= L.band.y - L.band.h / 2 + 3 && L.portrait.y + L.portrait.h / 2 <= L.band.y + L.band.h / 2 - 3));
check('12 the icon, the name and the words are right of the portrait, the words under the name and inside the box', lays.every(L => L.icon.x > L.portrait.x + L.portrait.w / 2 + 3 && L.icon.x < L.name.x && L.icon.y === L.name.y && L.words.y > L.name.y && L.words.x + L.words.w <= L.band.x + L.band.w / 2));
check('13 no fifth argument: the old box, as it was', JSON.stringify(J('avbLayout(W, H, 134)')) === JSON.stringify(J('avbLayout(W, H, 134, null, null)')) && J('avbLayout(W, H, 134).band.w') === 920);
// every line a person with a face says in the story's tables: a letter of the box's 21 px type is 12.65 px wide (measured in Chrome, tests/talkroom.mjs), a row 28 px, three rows 25 px each
const lines = J(`(() => { const out = [], seen = new Set(), walk = (o, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 9) return; seen.add(o); if (typeof o.who === 'string' && typeof o.text === 'string' && avbWho(o.who)) out.push(o.text); Object.keys(o).forEach(k => walk(o[k], d + 1)); };
  [typeof M1STORY === 'object' ? M1STORY : null, typeof M1ACTS === 'object' ? M1ACTS : null, typeof M1FLOW === 'object' ? M1FLOW : null, typeof M1BRIEF === 'object' ? M1BRIEF : null, typeof M2STORY === 'object' ? M2STORY : null, typeof M3STORY === 'object' ? M3STORY : null, typeof M4STORY === 'object' ? M4STORY : null, typeof M5STORY === 'object' ? M5STORY : null].forEach(o => walk(o, 0)); return out; })()`);
const wrap = (s, per) => { const out = []; let row = ''; s.split(' ').forEach(w => { if (row && (row + ' ' + w).length > per) { out.push(row); row = w; } else row = row ? row + ' ' + w : w; }); out.push(row); return out; };
{ const per = Math.floor(J('avbFootWords()') / 12.65), rows = lines.map(t => wrap(t, per).length), worst = Math.max(0, ...rows);
  check(`14 every line of the story a face says (${lines.length} of them, the longest ${Math.max(0, ...lines.map(t => t.length))} letters) is three rows or fewer in the widest box, and its rows end inside the box`, lines.length > 20 && worst <= 3 && 29 + 3 * 25 <= A.h3 && 29 + 2 * 28 <= A.h, `rows ${worst}, ${per} letters a row`); }

console.log('C. the ship camera beside it');
{ const rects = lays.map(L => J(`m1lookCommRect(${JSON.stringify(L.band)}, null, M1SCENE_FOOT.cam)`));
  check('15 the window is at the left of the box, a gap from it, level with it, as high as it, narrower than it was, and inside the screen', rects.every((r, i) => r && r.w === F.cam && r.w < J('M1LOOK.comm.w') && Math.abs(r.x + r.w + J('M1LOOK.comm.gap') - (lays[i].band.x - lays[i].band.w / 2)) < 0.01 && r.y === lays[i].band.y - lays[i].band.h / 2 && r.h === lays[i].band.h && r.x >= 8), JSON.stringify(rects));
  check('16 the window and the widest box together are a little over half the screen at the most; both end over his bars', F.cam + J('M1LOOK.comm.gap') + A.max <= 1280 * 0.6 && rects.every(r => r.y + r.h <= bars.y - F.gap));
  check('17 with no width given the window is as it was', J('m1lookCommRect({ x: 640, y: 160, w: 920, h: 112 }).w') === J('M1LOOK.comm.w')); }

console.log('D. the painter on a stand-in scene');
g.run(`window.__mk = () => {
  class O { constructor(k, x, y, txt) { this.kind = k; this.x = x || 0; this.y = y || 0; this.alpha = 1; this.text = txt || ''; this.originX = 0.5; this.originY = 0.5; this.displayWidth = 100; this.displayHeight = 50; this.style = { wordWrapWidth: 780 }; this.align = 'center'; this.tex = null; this.per = 12.65; }
    get width() { return Math.ceil(Math.max(0, ...this.text.split('\\n').map(r => r.length)) * this.per); }
    setScrollFactor() { return this; } setDepth() { return this; } setAlpha(a) { this.alpha = a; return this; } setOrigin(a, b) { this.originX = a; this.originY = b == null ? a : b; return this; }
    setPosition(x, y) { this.x = x; this.y = y; return this; } setDisplaySize(w, h) { this.displayWidth = w; this.displayHeight = h; return this; } setText(s) { this.text = String(s); return this; } setColor() { return this; }
    setAlign(a) { this.align = a; return this; } setWordWrapWidth(w) { this.style.wordWrapWidth = w; return this; } setTexture(k) { this.tex = k; return this; } setLineSpacing(v) { this.ls = v; return this; }
    getWrappedText(s) { const per = Math.floor(this.style.wordWrapWidth / this.per), out = []; let row = ''; String(s).split(' ').forEach(w => { if (row && (row + ' ' + w).length > per) { out.push(row); row = w; } else row = row ? row + ' ' + w : w; }); out.push(row); return out; }
    clear() { return this; } fillStyle() { return this; } fillRect() { return this; } lineStyle() { return this; } strokeRect() { return this; } setVisible() { return this; } destroy() {}
  }
  const mk = k => (x, y, a, b) => { const o = new O(k, x, y, k === 'text' ? b : ''); if (k === 'text') o.per = 8; if (k === 'image') o.tex = a; return o; }, texs = new Set();
  return { add: { rectangle: mk('rect'), text: mk('text'), graphics: mk('gfx'), image: mk('image') }, textures: { exists: k => texs.has(k), createCanvas: k => { texs.add(k); return { getContext: () => new Proxy({}, { get: (t, p) => p === 'createLinearGradient' ? () => ({ addColorStop() {} }) : (() => {}), set: () => true }), refresh() {} }; } }, camp: {} };
};
window.__sc = __mk(); window.__def = { id: 'x', lines: [{ who: 'Pim', text: 'Friendly.' }, { who: 'Hale', text: 'Knock it off, Noor. Madam President. Former admiral, if you recall. It is a pleasant... well, it is a... surprise.' }, { who: 'Mercs', text: 'Hand over the freighter.' }, { who: 'Hale', text: 'Copy.' }] };`);
const P = e => J(`(() => { ${e} })()`);
const at = `(() => { const S = __S, L = S.av.L; return { on: S.av.on, x: S.band.x, y: S.band.y, w: S.band.displayWidth, h: S.band.displayHeight, face: S.av.img ? [S.av.img.x, S.av.img.y, S.av.img.displayWidth, S.av.img.displayHeight] : null, name: [S.name.x, S.name.y], txt: [S.txt.x, S.txt.y], align: S.txt.align, wrap: S.txt.style.wordWrapWidth, full: S.av.full, role: [S.av.role.x, S.av.role.y, S.av.role.width], nameW: S.name.width, sy: S.sy }; })()`;
check('18 the scene starts over the flight with its band at the foot of the screen', P(`const ok = m1sceneStart(__sc, __def); window.__S = __sc.m1s; __S.txt.per = 12.65; return ok && __S.low === false && __S.sy === m1sceneFootY(null) && !!__S.av`));
P(`__S.t = 0; m1sceneBegin(__sc, __S, __S.lines[0], false); return 1`);
const b1 = J(at);
check('19 "Friendly.": a small box (the least width or a little more, the low height), in the middle, its foot a gap over his bars, far narrower than the old 920', b1.on && b1.w >= A.min && b1.w <= A.min + 40 && b1.h === A.h && b1.x === 640 && b1.y + b1.h / 2 === bars.y - F.gap && b1.sy === b1.y, JSON.stringify(b1));
check('20 its head row (the icon, the name, the role) ends inside the box, and so does its portrait, the smaller one', b1.role[0] + b1.role[2] <= b1.x + b1.w / 2 - 4 && b1.role[0] > b1.name[0] + b1.nameW && b1.face[2] === A.faceW && b1.face[3] === A.faceH && b1.face[0] - A.faceW / 2 > b1.x - b1.w / 2, JSON.stringify(b1));
P(`__S.t = 3; __S.cur = null; m1sceneBegin(__sc, __S, __S.lines[1], false); return 1`);
const b2 = J(at), rows2 = b2.full.split('\n');
check('21 the longest line of the story: a wide box, never over the most, its words on three rows (not a wider box), the taller height, still over his bars and in the middle', b2.w > 500 && b2.w <= A.max && rows2.length === 3 && b2.h === A.h3 && b2.x === 640 && b2.y + b2.h / 2 === bars.y - F.gap && rows2.every(r => r.length * 12.65 <= b2.wrap), JSON.stringify(b2));
check('22 the words are typed as before: nothing at first, a prefix on its final rows, then all', P(`const S = __S; S.cur.startT = 0; S.t = 0; const a = S.txt.text; S.t = 0.6; avbFrame(__sc, S, 0.016); const b = S.txt.text; S.t = 99; avbFrame(__sc, S, 0.016); return a === '' && b.length > 0 && S.av.full.startsWith(b) && S.txt.text === S.av.full`));
{ const R = P(`const keep = campDock0Panel; try { const S = __S, y0 = S.band.y, w0 = S.band.displayWidth, f0 = S.av.full; campDock0Panel = () => ({ rows: [1, 2] }); __sc.juice = { dock0: { on: true } }; const moved = avbFollow(__sc, S), again = avbFollow(__sc, S), y1 = S.band.y, P0 = campDock0PanelRect(2); __sc.juice.dock0.on = false; avbFollow(__sc, S);
    return { moved, again, y0, y1, foot: y1 + S.band.displayHeight / 2, P0, back: S.band.y, w: S.band.displayWidth === w0, full: S.av.full === f0, img: S.av.img.y, name: S.name.y }; } finally { campDock0Panel = keep; __sc.juice = null; }`);
  check('23 the docking panel comes up while a line is on: the whole box steps up over it, once, its size and words kept, and comes back down after', R.moved === true && R.again === false && R.foot === R.P0.y - F.gap && R.back === R.y0 && R.w && R.full && R.img === R.back, JSON.stringify(R)); }
P(`__S.t = 6; __S.cur = null; m1sceneBegin(__sc, __S, __S.lines[2], false); return 1`);
const b3 = P(`const S = __S; avbFrame(__sc, S, 0.016); return { on: S.av.on, x: S.band.x, y: S.band.y, w: S.band.displayWidth, h: S.band.displayHeight, name: [S.name.x, S.name.y, S.name.originX], txt: [S.txt.x, S.txt.y, S.txt.originX], align: S.txt.align, text: S.txt.text, imgA: S.av.img.alpha, wrap: S.txt.style.wordWrapWidth }`);
check('24 a voice with no face (the mercenaries): the plain band, at the foot too, as wide as its words between the least and the most, centred, its foot over his bars, no portrait', !b3.on && b3.x === 640 && b3.w >= F.min && b3.w <= F.max && b3.w < 820 && b3.h === F.h && b3.y + b3.h / 2 === bars.y - F.gap && b3.name[0] === 640 && b3.name[2] === 0.5 && b3.txt[0] === 640 && b3.txt[2] === 0.5 && b3.align === 'center' && b3.text === 'Hand over the freighter.' && b3.imgA === 0 && b3.wrap <= F.max - 40, JSON.stringify(b3));
P(`__S.t = 9; __S.cur = null; m1sceneBegin(__sc, __S, __S.lines[3], false); return 1`);
const b4 = J(at);
check('25 and a face after it: the small box again', b4.on && b4.w >= A.min && b4.w < 400 && b4.h === A.h && b4.x === 640 && b4.y + b4.h / 2 === bars.y - F.gap, JSON.stringify(b4));
check('26 ?talkfoot=0: the same scene has the old box at the top, 920 wide', P(`const was = location; try { location = { search: '?talkfoot=0' }; const sc = __mk(); m1sceneStart(sc, __def); const S = sc.m1s; S.t = 0; m1sceneBegin(sc, S, S.lines[0], false); return S.av.on && S.band.displayWidth === 920 && S.band.y === 134 && S.av.foot === null; } finally { location = was; }`));

console.log('E. what stood under the box at the top');
{ const foot = { x: 640, y: bars.y - F.gap - 48, w: 400, h: 96 }, top = { x: 640, y: 134, w: 920, h: 112 };
  check('27 a box at the foot is known as one; one at the top is not', J(`campPageHudTalkAtFoot(${JSON.stringify(foot)})`) === true && J(`campPageHudTalkAtFoot(${JSON.stringify(top)})`) === false && J('campPageHudTalkAtFoot(null)') === false);
  check('28 the open Q row is not sent under a box at the foot (it stays under the goal panel); under one at the top as before', J(`campPageHudQrowTop(86, ${JSON.stringify(foot)}, 1, 7)`) === 86 && J(`campPageHudQrowTop(86, ${JSON.stringify(top)}, 1, 7)`) === 134 + 56 + 7);
  check('29 the pills still keep clear of it where it is (it is a panel to them)', (() => { const r = J(`campPageHudTalkRect({ m1s: { low: false, band: { x: 640, y: ${foot.y}, alpha: 0.9, displayWidth: 400, displayHeight: 96 } } }, 0, 0)`); return r && r.y === foot.y && r.w === 400; })());
  const sel = J('campSelPanelRect(0, 0)');
  check('30 the "Hale selected" card at the bottom left is under the box\'s foot, not under the box', sel.y >= bars.y - F.gap); }
check('the game was quiet', g.errors.length === 0, g.errors.join(' | '));
console.log(failed ? `\n${failed} of ${n} FAILED` : `\nall ${n} ok`); process.exit(failed ? 1 : 0);
