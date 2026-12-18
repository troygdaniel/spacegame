// smoke: the speaker's box and the small window beside it stand clear of the page HUD's side panels, and the quick run's two rows stand over the "Noor selected" card (plain Node, no Chrome)
// A screen walk, 15 Dec 2026: with Noor picked the ship panel (his line in it) and "Noor form up Hale" lay over the window with her ship and, at 1440 by 800, over the portrait; the quick run's row ran under the "Noor selected" card and the key row.
// The panels' places below are the real page's, read in Chrome at both sizes. Run: node tests/talkroom.mjs   (exit code 1 on a failed check)
import { nodeGame } from './nodegame.mjs';
let failed = 0;
const check = (name, cond, detail = '') => { if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 900) + ')' : ''}`); } };
const g = nodeGame(); g.run('CAMP.flags.m1story = true;');
g.run(`location = { search: '?talkfoot=0' }`); // (17 Dec 2026: over the flight the box stands at the foot of the screen now, tests/talkfoot.mjs; these checks are of its old place at the top, which ?talkfoot=0 keeps)
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));
const hit = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3], mid = b => [b.x - b.w / 2, b.y - b.h / 2, b.x + b.w / 2, b.y + b.h / 2], tl = b => [b.x, b.y, b.x + b.w, b.y + b.h];

// every line a person with a face says in the story's tables (the longest is 114 letters); a letter of the box's 21 px type is 12.65 px wide and a row 28 px high (measured in Chrome), three rows stand 3 px closer
const lines = J(`(() => { const out = [], seen = new Set(), walk = (o, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 9) return; seen.add(o); if (typeof o.who === 'string' && typeof o.text === 'string' && avbWho(o.who)) out.push(o.text); Object.keys(o).forEach(k => walk(o[k], d + 1)); };
  [M1STORY, M1FLOW, M1ACTS, M2STORY, STORYFIX].forEach(o => walk(o, 0)); return out; })()`).sort((a, b) => b.length - a.length);
const wrap = (s, w) => { const n = Math.floor(w / 12.65), rows = []; let r = ''; s.split(' ').forEach(x => { if ((r + ' ' + x).trim().length > n) { rows.push(r); r = x; } else r = (r + ' ' + x).trim(); }); rows.push(r); return rows; };
const tall = n => n * 28 - (n > 2 ? 3 * (n - 1) : 0);
check('the story\'s lines are found, the longest about 114 letters', lines.length > 60 && lines[0].length >= 100, `${lines.length} ${lines[0]}`);

const el = b => (b ? `{ el: { style: { display: '' }, getBoundingClientRect: () => ({ left: ${b[0]}, top: ${b[1]}, width: ${b[2] - b[0]}, height: ${b[3] - b[1]} }) } }` : `{ el: { style: { display: 'none' }, getBoundingClientRect: () => ({ left: 0, top: 0, width: 0, height: 0 }) } }`);
const SEEN = [ // page px: k the page px a game px, ox where the safe area starts
  { name: '1280 by 633', w: 1280, h: 633, k: 633 / 720, ox: 88, ship: [16, 16, 240, 118], sent: [16, 123, 142, 150], stock: [1043, 16, 1264, 77], goal: [520, 16, 760, 97], foes: [1074, 91, 1264, 200] },
  { name: '1440 by 800', w: 1440, h: 800, k: 800 / 720, ox: 8, ship: [21, 21, 303, 149], sent: [21, 155, 176, 188], stock: [1141, 21, 1419, 97], goal: [569, 21, 871, 105], foes: [1180, 115, 1419, 250] }
];
for (const P of SEEN) {
  const own = b => [b[0] / P.k - P.ox, b[1] / P.k, b[2] / P.k - P.ox, b[3] / P.k], list = [P.ship[0], P.sent[1], P.ship[0] + 1280 * 0.0112 * 23 * P.k, P.sent[1] + 150 * P.k], wide = [P.ship[0], P.ship[1], P.ship[0] + 1280 * 0.0112 * 27 * P.k, P.ship[3]];
  for (const [what, ship, sent, lst, foes] of [['a pilot picked, the sentence line up', P.ship, P.sent, null, null], ['and the hostiles panel', P.ship, P.sent, null, P.foes], ['an open list under the ship panel', P.ship, null, list, P.foes], ['the ship panel at its widest', wide, P.sent, null, P.foes]]) {
    g.run(`window.__c = campPageHudCols({ ship: ${el(ship)}, sent: ${el(sent)}, list: ${el(lst)}, stock: ${el(P.stock)}, foes: ${el(foes)} }, { left: 0, top: 0, width: ${P.w}, height: ${P.h} }, ${P.k}, ${P.ox}, 0)`);
    const panels = [ship, sent, lst, P.stock, foes, P.goal].filter(Boolean).map(own);
    const L = J(`avbLayout(W, H, 134 + M1SCENE_DROP, avbRoom(__c, null))`), c = J(`m1lookCommRect(avbLayout(W, H, 134 + M1SCENE_DROP, avbRoom(__c, null)).band, __c.left)`), band = mid(L.band), face = mid(L.portrait), sel = tl(J(`campSelPanelRect(${P.ox}, 0)`));
    check(`${P.name}, ${what}: no panel lies on the speaker's box or the portrait`, panels.every(p => !hit(p, band) && !hit(p, face)), JSON.stringify([band, panels]));
    check(`${P.name}, ${what}: the window beside it is there, inside the screen, and clear of every panel, the box and the selected card`, !!c && c.x >= -P.ox && [...panels, band, sel].every(p => !hit(p, tl(c))), JSON.stringify([c, panels, band]));
    const bad = lines.filter(s => { const n = wrap(s, L.words.w); return L.words.y + tall(n.length) > band[3] + 0.01 || n.some(r => r.length * 12.65 > L.words.w); });
    check(`${P.name}, ${what}: every line of the story is inside the box, the longest too (${wrap(lines[0], L.words.w).length} rows)`, bad.length === 0 && L.words.x + L.words.w <= band[2], JSON.stringify([L.words, bad[0]]));
  }
  const Q = J(`(() => { const now = FILL.now; FILL.now = Object.assign({}, now, { ox: ${P.ox}, oy: 0 }); let o = null; const s = { quick: true, add: { text: (x, y, t) => (o = { x, y, text: t, ox: 0, oy: 0, setScrollFactor() { return this; }, setDepth() { return this; }, setVisible() { return this; }, setText(v) { this.text = v; return this; }, setOrigin(a, b) { this.ox = a; this.oy = b; return this; }, setPosition(a, b) { this.x = a; this.y = b; return this; } }) } };
    const was = CAMPQUICK.saved, all = []; CAMPQUICK.saved = { a: 1 }; const b0 = CAMPQUICK.beat, q0 = CAMP.cockpit && CAMP.cockpit.quickBeat; CAMPQUICK.beats.forEach((b, i) => { CAMPQUICK.beat = i; if (CAMP.cockpit) CAMP.cockpit.quickBeat = i; campQuickStrip(s); all.push({ x: o.x, y: o.y, oy: o.oy, rows: o.text.split('\\n') }); }); CAMPQUICK.saved = was; CAMPQUICK.beat = b0; if (CAMP.cockpit) CAMP.cockpit.quickBeat = q0;
    const G = campHealthGeom(campHealthSize(), 'left'); FILL.now = now; return { all, bars: [G.x, G.y, G.x + G.w, G.y + G.h] }; })()`), sel = tl(J(`campSelPanelRect(${P.ox}, 0)`));
  const box = q => { const w = Math.max(...q.rows.map(r => r.length)) * 7.25 + 3, h = q.rows.length * 14 + 3; return [q.x, q.y - h * q.oy, q.x + w, q.y + h * (1 - q.oy)]; };
  check(`${P.name}: the quick run's rows, at every beat and with a checkpoint saved, are over the selected card, clear of it, of the key row and of his bars`, Q.all.length > 2 && Q.all.every(q => { const b = box(q); return !hit(b, sel) && b[3] <= sel[1] && b[0] >= -P.ox && !hit(b, Q.bars) && b[3] <= 720 - 4 * 14.4; }), JSON.stringify([Q.all.map(box), sel, Q.bars]));
}

console.log('while a line is up');
{ const R = J(`(() => { const o = (x, y) => ({ x, y, w: 0, wrap: 0, text: '', setPosition(a, b) { this.x = a; this.y = b; return this; }, setDisplaySize(w) { this.w = w; return this; }, setWordWrapWidth(w) { this.wrap = w; return this; }, setText(t) { this.text = t; return this; }, setLineSpacing(v) { this.ls = v; return this; },
      getWrappedText(s) { const n = Math.floor(this.wrap / 12.65), out = []; let r = ''; s.split(' ').forEach(x => { if ((r + ' ' + x).trim().length > n) { out.push(r); r = x; } else r = (r + ' ' + x).trim(); }); out.push(r); return out; } });
    const T = ${JSON.stringify(lines[0])}, cols = l => ({ l, r: 1019, left: [] }), L = avbLayout(W, H, 134), S = { low: false, sy: 134, band: o(L.band.x, L.band.y), name: o(L.name.x, L.name.y), txt: o(L.words.x, L.words.y) }; S.txt.wrap = L.words.w;
    S.av = { on: true, L, room: null, text: T, role: o(400, L.role.y), img: o(L.portrait.x, L.portrait.y), g: o(0, 0), gx: L.portrait.x, gy: L.band.y, shown: 50 }; S.av.full = S.txt.getWrappedText(T).join('\\n'); S.av.len = S.av.full.length;
    const sc = { camp: {} }, a = avbFollow(sc, S); sc.pageCols = cols(265); const b = avbFollow(sc, S), x = [S.band.x, S.band.w], again = avbFollow(sc, S), d = avbLayout(W, H, 134, cols(265));
    const out = { a, b, again, x, want: [d.band.x, d.band.w], text: S.txt.text, full: S.av.full, ls: S.txt.ls, dx: [S.name.x - L.name.x, S.txt.x - L.words.x, S.av.role.x - 400, S.av.img.x - L.portrait.x, S.av.g.x], T }; sc.pageCols = cols(150); out.back = avbFollow(sc, S); S.low = true; sc.pageCols = cols(400); out.low = avbFollow(sc, S); return out; })()`);
  check('a panel that grows makes the box narrower once, every piece moved together, the words wrapped again with as many up as there were', !R.a && R.b && !R.again && R.x[0] === R.want[0] && R.x[1] === R.want[1] && R.dx.every(v => v === R.dx[0] && v > 80) && R.text.length === 50 && R.full.startsWith(R.text) && R.full.replace(/\n/g, ' ') === R.T && R.ls === -3, JSON.stringify(R));
  check('one that shrinks does not move the words again under the reader, and a cinematic keeps its own place', R.back === false && R.low === false);
}
console.log('a speaker with no portrait (the miner): the plain band');
{ const plain = J(`(() => { const out = [], seen = new Set(), walk = (o, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 9) return; seen.add(o); if (typeof o.who === 'string' && typeof o.text === 'string' && !avbWho(o.who)) out.push(o.text); Object.keys(o).forEach(k => walk(o[k], d + 1)); }; [M1STORY, M1FLOW, M1ACTS, M2STORY, STORYFIX].forEach(o => walk(o, 0)); return out; })()`).sort((a, b) => b.length - a.length);
  check('the story has such lines', plain.length > 3, plain.length);
  for (const P of SEEN) {
    const own = b => [b[0] / P.k - P.ox, b[1] / P.k, b[2] / P.k - P.ox, b[3] / P.k], panels = [P.ship, P.sent, P.stock, P.goal].map(own);
    const R = J(`(() => { const o = () => ({ x: 640, y: 0, setPosition(a, b) { this.x = a; this.y = b; return this; }, setDisplaySize(w, h) { this.w = w; this.h = h; return this; }, setWordWrapWidth(w) { this.wrap = w; return this; } }), was = campPageHudHint;
      const S = { low: false, sy: 134, cur: { line: { who: 'Miner' } }, av: { on: false }, band: o(), name: o(), txt: o() }, sc = { camp: {}, pageCols: campPageHudCols({ ship: ${el(P.ship)}, sent: ${el(P.sent)}, stock: ${el(P.stock)} }, { left: 0, top: 0, width: ${P.w} }, ${P.k}, ${P.ox}, 0) };
      const at = () => ({ band: { x: S.band.x, y: S.band.y, w: S.band.w, h: S.band.h }, name: [S.name.x, S.name.y], txt: [S.txt.x, S.txt.y, S.txt.wrap], sy: S.sy }); let a, b, c, moved, again;
      try { campPageHudHint = () => null; m1sceneBandFollow(sc, S, true); a = at(); campPageHudHint = () => ({ text: 'Stay' }); moved = m1sceneBandFollow(sc, S, false); b = at(); again = m1sceneBandFollow(sc, S, false); c = m1lookCommRect(b.band, sc.pageCols.left); } finally { campPageHudHint = was; }
      const off = { low: false, sy: 134, cur: {}, band: o(), name: o(), txt: o() }, low = { low: true, sy: 500, cur: {}, band: o(), name: o(), txt: o() }; return { a, b, c, moved, again, off: m1sceneBandFollow({ camp: {}, pageCols: null }, off, true), low: m1sceneBandFollow(sc, low, true), offY: off.band.y }; })()`);
    const band = mid(R.b.band), name = [R.b.name[0] - 40, R.b.name[1] - 10, R.b.name[0] + 40, R.b.name[1] + 10], bare = [P.goal[0], P.goal[1], P.goal[2], 64 / 633 * P.h];
    check(`${P.name}: the hint row comes up while the line is on: the band, the name and the words go down together, once, and no panel lies on them`, R.moved && !R.again && R.b.band.y - R.a.band.y === J('M1SCENE_DROP') && R.b.name[1] - R.a.name[1] === J('M1SCENE_DROP') && R.b.txt[1] - R.a.txt[1] === J('M1SCENE_DROP') && R.b.sy === R.b.band.y && panels.every(p => !hit(p, band) && !hit(p, name)), JSON.stringify([R, panels]));
    check(`${P.name}: with no hint it is clear of the goal panel, the ship panel and the stock too`, !hit(own(bare), mid(R.a.band)) && [P.ship, P.stock].map(own).every(p => !hit(p, mid(R.a.band))), JSON.stringify(R.a));
    check(`${P.name}: the ship window is beside it and clear of the panels and of the band`, !!R.c && [...panels, band].every(p => !hit(p, tl(R.c))), JSON.stringify(R.c));
    check(`${P.name}: every line of such a speaker is inside the band`, plain.every(s => R.b.txt[1] + tall(wrap(s, R.b.txt[2]).length) <= band[3]), plain[0]);
    check(`${P.name}: ?talkroom=0 (no columns) and a cinematic leave the band alone`, R.off === false && R.low === false && R.offY === 0);
  }
}
check('no panels known (the canvas HUD, the opening\'s scenes) or ?talkroom=0: the box is as it was', J(`avbRoom(null, null)`) === null && J(`avbLayout(W, H, 134).band`).w === 920 && J(`(() => { const was = location; location = { search: '?talkroom=0' }; const r = campPageHudCols({}, { left: 0, top: 0, width: 1280 }, 1, 0, 0); location = was; return r; })()`) === null);
check('with no room over the foot of the screen the window is not shown', J(`m1lookCommRect({ x: 640, y: 172, w: 730, h: 112 }, [[-69, 18, 265, 560]])`) === null);
check('the game was quiet', g.errors.length === 0, g.errors.join(' | '));
console.log(failed ? `\n${failed} FAILED` : '\nall ok'); process.exit(failed ? 1 : 0);
