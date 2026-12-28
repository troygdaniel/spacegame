// ---------- Mission complete, as a comic page (look build, mock 19; Troy, 28 Dec 2026: "implement the changes") ----------
// A mission won used to end on a glass card over the flight (src/scrcards.js scrWonModel). With this switch on the win lands as a comic page, the intro film's own look: three panels slam in on old paper.
//   1  THE ARRIVAL   the cruiser (and her transport, where the mission has one) coming in under the world the mission ends at, in the flight's own painted sky
//   2  A WORD        the face of whoever speaks the won card's exchange (Hale's line when he has one), and the line in a speech bubble; the others' lines are captions under the first panel
//   3  THE RESULTS   the score, a star a bonus objective (gold when it was met, an outline when it was not), then every number of the card stamped in one after another
// and the card's keys as caption boxes (yellow for Enter's). NOTHING IS INVENTED: the page is made from the card's own model (scrWonModel), so every word, number and key the card had is on the page, and a
// piece that adds a row to the card (src/campwonextra.js) is on the page too. The keys themselves are the scene's, untouched: they work from the first frame, before their captions land.
// The switch: woncomic (src/feat_woncomic.js; under the cinematic look's master). Off, or with the old card look, or on a page that cannot paint: the card as it was. A lost mission keeps its card.
// The page is ONE canvas texture, 1280 by 720, drawn while the panels land (WONCOMIC.at.end seconds) and then left alone. The first panel's sky and world are painted once (src/cinestill.js).
//   wonComicOn()                    is the switch on
//   wonComicModel(C, P, o)          PURE: what the page says, from the card's model: { head, title, score, stats, stars, notes, rank, said, more, keys, where, convoy }
//   wonComicPlan(M, t, still)       PURE: what has landed t seconds in: the size (0: not yet, 1.3 down to 1: landing) of each panel, caption, row, star and key; live: something still moves
//   wonComicLayout(M)               PURE: where the results panel stands and how tall it is for this many rows
//   wonComicDraw(ctx, M, t, st)     the page at t seconds, on a 2D context
//   wonComicShow(scene, o)          the scene's hook (showDebrief): true when the page is up (the scene then draws no card)
//   wonComicSync(scene)             once a frame: draws while something moves
const WONCOMIC = {
  key: 'woncomic-page', depth: 201, paper: 0xe8dfc6,
  // s after the page opens that each thing lands (the mock's own beats; the keys' captions come earlier than the mock's 3.6 so the player is never left without them)
  at: { p1: 0.2, cap: 0.5, title: 0.7, p2: 0.9, say: 1.2, p3: 1.5, keys: 1.6, more: 1.9, score: 1.8, rows: 2.0, rowGap: 0.3, rowsBy: 2.9, stars: 3.0, starGap: 0.25, glide: 5, end: 5.4 },
  p1: { x: 46, y: 64, w: 640, h: 400, rot: -0.02 },                       // the arrival
  p2: { x: 740, y: 64, w: 210, h: 240, rot: 0.03 },                       // the speaker
  p3: { x: 730, y: 350, w: 510, minH: 236, rot: -0.015, bottom: 700 },    // the results: as tall as its rows need, standing on the page's foot
  say: { x: 978, y: 80, w: 262, px: 18 },                                 // the speech bubble
  cap: { x: 24, y: 22, px: 27, rot: -0.04 }, title: { x: 70, y: 432, px: 20, rot: 0.015 },
  more: { x: 54, y: 496, px: 15, gap: 38, w: 600, max: 3 },               // the exchange's other lines, under the first panel
  keys: { x: 56, y: 640, px: 20, gap: 24, w: 640, rot: [0.02, -0.02] },
  res: { pad: 24, head: 74, scorePx: 44, starR: 17, starGap: 42, row: 32, rowPx: 19, col: 236, val: 150, bonus: 25, bonusPx: 16, note: 21, notePx: 14, foot: 16 },
  ship: { L: 150, from: [0.07, 0.78], to: [0.4, 0.46], rot: -0.5, tow: 90, world: [0.84, 1.02, 0.8] },   // the cruiser's glide in the first panel (shares of it), her transport's length, the world's place and radius
  ray: '#f2b632', resBg: '#1b2a3a', resDots: 'rgba(127,224,234,0.12)', gold: '#ffe45c', white: '#f4f1e4', dim: 'rgba(244,241,228,0.6)'
};
function wonComicOn() { return typeof campFeatureOn === 'function' && campFeatureOn('woncomic'); }

// ---- what the page says (pure) ----
function wonComicModel(C, P, o) {
  o = o || {};
  const M = { head: '', title: '', score: '', stats: [], stars: [], notes: [], rank: null, said: null, more: [], keys: [], where: o.where || null, convoy: !!o.convoy };
  const sc = o.sc || {}, card = typeof scrWonModel === 'function' ? scrWonModel(C, P, o) : null;
  M.stars = (sc.bonuses || []).map(b => ({ text: typeof scrBonusText === 'function' ? scrBonusText(b) : '', ok: !!b.ok }));
  const bonus = {}; M.stars.forEach(b => { bonus[b.text] = true; });
  const words = (n, out) => { if (!n || typeof n !== 'object') return out; if (n.k === 'text' && n.text) out.push(n.text); (n.kids || []).forEach(c => words(c, out)); return out; };
  const walk = n => {
    if (!n || typeof n !== 'object') return;
    const kids = n.kids || [];
    if (n.k === 'tile' && n.flat) return;                                                     // the exchange: read from o.chat below, with who says each line
    if (n.k === 'stat') { M.stats.push({ label: String(n.label), value: String(n.value) }); return; }
    if (n.k === 'pill') { if (!bonus[n.text]) M.notes.push((n.lead ? n.lead + ' ' : '') + n.text); return; }   // (a bonus pill is a star)
    if (n.k === 'row' && kids.some(c => c && c.k === 'ring')) { const r = kids.find(c => c.k === 'ring'), w = []; kids.forEach(c => { if (c !== r) words(c, w); }); M.rank = { n: String(r.text), pct: r.v | 0, label: w[0] || '', name: w.slice(1).join(' ') }; return; }
    if (n.k === 'row' && kids.some(c => c && c.k === 'chip')) { const c = kids.find(x => x.k === 'chip'); M.keys.push({ id: c.id, cap: String(c.cap), word: words(n, []).join(' ') }); return; }
    if (n.k === 'text') { if (n.cls === 't1' && !M.score) M.score = n.text; else if (n.cls === 'lab' && !M.head) M.head = n.text; else if (n.cls === 't2' && !M.title) M.title = n.text; else if (n.text) M.notes.push(n.text); return; }
    kids.forEach(walk);
  };
  walk(card);
  const chat = Array.isArray(o.chat) ? o.chat.filter(l => l && l.text) : [], first = chat.find(l => l.who === 'hale') || chat[0] || null;
  if (first) M.said = { who: String(first.who || ''), name: String(first.name || ''), text: String(first.text) };
  M.more = chat.filter(l => l !== first).map(l => ({ name: String(l.name || ''), text: String(l.text) }));
  return M;
}

// ---- what has landed (pure) ----
function wonComicRowAt(M, i) { const A = WONCOMIC.at, n = M.stats.length + (M.rank ? 1 : 0), gap = n > 1 ? Math.min(A.rowGap, (A.rowsBy - A.rows) / (n - 1)) : 0; return A.rows + i * gap; }
function wonComicPlan(M, t, still) {
  const A = WONCOMIC.at, q = still ? 99 : Math.max(0, +t || 0), k = at => comicSlam(q - at), nRows = M.stats.length + (M.rank ? 1 : 0);
  const rows = []; for (let i = 0; i < nRows; i++) rows.push(k(wonComicRowAt(M, i)));
  return {
    p1: k(A.p1), cap: k(A.cap), title: M.title ? k(A.title) : 0, p2: k(A.p2), say: M.said ? k(A.say) : 0, p3: k(A.p3), score: k(A.score), rows,
    stars: M.stars.map((b, i) => k(A.stars + i * A.starGap)), notes: k(A.rowsBy), more: M.more.length ? k(A.more) : 0, keys: M.keys.length ? k(A.keys) : 0,
    glide: still ? 1 : Math.min(1, q / A.glide), live: !still && q < A.end
  };
}
function wonComicLayout(M) {
  const K = WONCOMIC, R = K.res, nRows = M.stats.length + (M.rank ? 1 : 0), two = nRows > 4, lines = two ? Math.ceil(nRows / 2) : nRows;
  const h = Math.max(K.p3.minH, R.head + lines * R.row + M.stars.length * R.bonus + (M.notes.length ? R.note * Math.ceil(M.notes.length / 2) + 6 : 0) + R.foot);
  return { x: K.p3.x, y: Math.min(K.p3.y, K.p3.bottom - h), w: K.p3.w, h, two, lines };
}

// ---- the drawing ----
function wonComicFace(who) { // the speaker's portrait, painted once (src/crewlook.js); null where there is none
  const F = WONCOMIC.faces || (WONCOMIC.faces = {}), id = who || 'hale'; if (id in F) return F[id];
  let c = null;
  try {
    const st = typeof crewLookStyle === 'function' ? crewLookStyle() : null, p = typeof CREWLOOK === 'object' && CREWLOOK.BYID ? CREWLOOK.BYID[id] : null;
    if (st && p && cineStillOk()) { c = cineBgCanvas(CREWLOOK.W, CREWLOOK.H); CREWLOOK.portrait(c.getContext('2d'), st, p, 0, 0, 1); }
  } catch (e) { c = null; }
  return (F[id] = c);
}
function wonComicArrival(M) { // the first panel's still: the sky and the world the mission ends at, painted once a page
  const K = WONCOMIC, P = K.p1; if (!cineStillOk()) return null;
  const c = cineBgCanvas(P.w, P.h), x = c.getContext('2d'); cineStillSkyDraw(x, 0, 0, P.w, P.h, { ox: 40, oy: 10 });
  const wh = M.where, wd = wh ? cineStillWorld(wh, wh.id, 300) : null; if (wd) cineStillWorldDraw(x, wd, P.w * K.ship.world[0], P.h * K.ship.world[1], P.h * K.ship.world[2]);
  return c;
}
function wonComicDraw(ctx, M, t, st) {
  const K = WONCOMIC, C = COMICKIT, Q = wonComicPlan(M, t, st && st.still), L = st && st.lay ? st.lay : wonComicLayout(M), R = K.res;
  ctx.save(); if (typeof ctx.setTransform === 'function') ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = C.page; ctx.fillRect(0, 0, 1280, 720); comicDots(ctx, 0, 0, 1280, 720, 12, 'rgba(120,96,56,0.16)', (u, v) => 0.3 + 0.6 * u * v);
  // 1: the arrival
  comicPanel(ctx, K.p1.x, K.p1.y, K.p1.w, K.p1.h, K.p1.rot, Q.p1, (w, h) => {
    if (st && st.art) ctx.drawImage(st.art, 0, 0); else { ctx.fillStyle = CINESTILL.bg; ctx.fillRect(0, 0, w, h); }
    const S = K.ship, e = 1 - Math.pow(1 - Q.glide, 2), x = (S.from[0] + (S.to[0] - S.from[0]) * e) * w, y = (S.from[1] + (S.to[1] - S.from[1]) * e) * h, c = Math.cos(S.rot), s = Math.sin(S.rot);
    cineStillGlowDraw(ctx, x - c * S.L * 0.62, y - s * S.L * 0.62, 46, 9, [111, 214, 255], 0.7 * (1 - Q.glide) + 0.12, true, S.rot);
    if (M.convoy) { const tx = x + c * S.L * 0.5 - s * 62, ty = y + s * S.L * 0.5 + c * 62; cineStillGlowDraw(ctx, tx - c * S.tow * 0.6, ty - s * S.tow * 0.6, 30, 6, [255, 179, 71], 0.6 * (1 - Q.glide) + 0.1, true, S.rot); cineStillShipDraw(ctx, 'freighter', { x: tx, y: ty, rot: S.rot, L: S.tow, side: 'protect' }); }
    cineStillShipDraw(ctx, 'carrier', { x, y, rot: S.rot, L: S.L, side: 'friend' });
    comicDots(ctx, 0, h * 0.6, w, h * 0.4, 9, 'rgba(0,0,0,0.25)', (u, v) => v);
  });
  if (Q.cap > 0) comicCap(ctx, K.cap.x, K.cap.y, String(M.head).toUpperCase(), K.cap.px * Q.cap, K.cap.rot);
  if (Q.title > 0) comicCap(ctx, K.title.x, K.title.y, String(M.title).toUpperCase(), K.title.px * Q.title, K.title.rot, C.paper);
  // 2: who says it, and the line
  const face = wonComicFace(M.said ? M.said.who : 'hale') || (M.said ? null : wonComicFace('hale'));
  comicPanel(ctx, K.p2.x, K.p2.y, K.p2.w, K.p2.h, K.p2.rot, Q.p2, (w, h) => {
    ctx.fillStyle = K.ray; ctx.fillRect(0, 0, w, h); ctx.fillStyle = 'rgba(255,255,255,0.25)';
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; ctx.beginPath(); ctx.moveTo(w / 2, h * 0.45); ctx.arc(w / 2, h * 0.45, 320, a, a + 0.13); ctx.closePath(); ctx.fill(); }
    comicDots(ctx, 0, 0, w, h, 7, 'rgba(0,0,0,0.2)', (u, v) => u * 0.6 + v * 0.5);
    if (face) ctx.drawImage(face, -10, 4, w + 20, (w + 20) * face.height / face.width);
  });
  if (Q.say > 0 && M.said) {
    ctx.font = '600 ' + K.say.px + 'px ' + C.face; const lines = comicWrap(ctx, M.said.text, K.say.w - 36);
    comicBubble(ctx, K.say.x, K.say.y, K.say.w, lines, Q.say, K.say.px);
    if (M.said.name) comicCap(ctx, K.say.x + 14, K.say.y - 16, M.said.name.toUpperCase(), 12 * Q.say, -0.03);
  }
  // 3: the results, stamped
  comicPanel(ctx, L.x, L.y, L.w, L.h, K.p3.rot, Q.p3, (w, h) => {
    ctx.fillStyle = K.resBg; ctx.fillRect(0, 0, w, h); comicDots(ctx, 0, 0, w, h, 10, K.resDots, (u, v) => 1 - v);
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    const stamp = (k, x, y, fn) => { if (!(k > 0)) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); fn(); ctx.restore(); };
    stamp(Q.score, R.pad, 54, () => { ctx.font = comicFont(R.scorePx, 800); ctx.fillStyle = K.gold; ctx.fillText(String(M.score), 0, 0); });
    M.stars.forEach((b, i) => { const k = Q.stars[i]; if (k > 0) { ctx.save(); ctx.translate(w - R.pad - R.starR - (M.stars.length - 1 - i) * R.starGap, 40); ctx.scale(k, k); comicStar(ctx, 0, 0, R.starR, -0.2 + i * 0.2, b.ok); ctx.restore(); } });
    const rows = M.stats.concat(M.rank ? [{ label: M.rank.label, value: (M.rank.n ? M.rank.n + '  ' : '') + M.rank.name }] : []);
    rows.forEach((r, i) => {
      const col = L.two ? i % 2 : 0, line = L.two ? Math.floor(i / 2) : i, vx = L.two ? R.val : 260;
      stamp(Q.rows[i], R.pad + col * R.col, R.head + 22 + line * R.row, () => { ctx.font = comicFont(R.rowPx, 800); ctx.fillStyle = K.gold; ctx.fillText(String(r.label).toUpperCase(), 0, 0); ctx.fillStyle = K.white; ctx.fillText(String(r.value), vx, 0); });
    });
    let y = R.head + L.lines * R.row + 20;
    M.stars.forEach((b, i) => { const k = Q.stars[i]; if (k > 0) { ctx.save(); ctx.globalAlpha = Math.min(1, k); comicStar(ctx, R.pad + 8, y - 6, 8, 0, b.ok); ctx.font = comicFont(R.bonusPx, 700); ctx.fillStyle = b.ok ? K.white : K.dim; ctx.fillText(b.text, R.pad + 26, y); ctx.restore(); } y += R.bonus; });
    if (Q.notes > 0 && M.notes.length) { ctx.font = comicFont(R.notePx, 700); ctx.fillStyle = K.dim; for (let i = 0; i < M.notes.length; i += 2) { ctx.fillText(M.notes.slice(i, i + 2).join('   ·   '), R.pad, y + 2); y += R.note; } }
  });
  // the exchange's other lines, and the keys
  if (Q.more > 0) M.more.slice(0, K.more.max).forEach((l, i) => { ctx.font = comicFont(K.more.px, 800); let txt = (l.name ? l.name.toUpperCase() + ':  ' : '') + l.text; while (txt.length > 12 && ctx.measureText(txt).width > K.more.w) txt = txt.slice(0, -4).trimEnd() + '…'; comicCap(ctx, K.more.x + i * 10, K.more.y + i * K.more.gap, txt, K.more.px * Q.more, i % 2 ? 0.008 : -0.008, C.paper); });
  if (Q.keys > 0) { // (the row never runs under the results panel: more keys, smaller boxes)
    const txt = kk => (kk.cap + '  ·  ' + kk.word).toUpperCase(), tot = M.keys.reduce((n, kk) => n + comicCapW(ctx, txt(kk), K.keys.px) + K.keys.gap, 0), px = K.keys.px * Math.min(1, K.keys.w / Math.max(1, tot));
    let x = K.keys.x; M.keys.forEach((kk, i) => { x += comicCap(ctx, x, K.keys.y + (i % 2) * 8, txt(kk), px * Q.keys, K.keys.rot[i % 2], kk.id === 'pick' ? C.capBg : C.paper) + K.keys.gap; }); }
  ctx.restore();
  return Q.live;
}

// ---- the scene's side ----
function wonComicShow(s, o) {
  const K = WONCOMIC;
  if (!wonComicOn() || typeof scrOn !== 'function' || !scrOn() || typeof scrWonModel !== 'function' || typeof cineStillOk !== 'function' || !cineStillOk()) return false;
  if (!s || !s.textures || typeof s.textures.createCanvas !== 'function' || !s.add || typeof s.add.image !== 'function') return false;
  let tex = null, ctx = null;
  try { tex = s.textures.exists(K.key) ? s.textures.get(K.key) : s.textures.createCanvas(K.key, W, H); ctx = tex && typeof tex.getContext === 'function' ? tex.getContext() : null; } catch (e) { tex = null; }
  if (!tex || !ctx || typeof ctx.measureText !== 'function' || typeof tex.refresh !== 'function') return false;
  const C = s.camp, Lv = C && C.L, id = Lv ? (Lv.dock || Lv.place) : null; let where = null;
  try { const p = id && typeof campPlaces === 'function' ? campPlaces(s.level)[id] : null; if (p) where = Object.assign({}, p, { id }); } catch (e) { where = null; }
  const M = wonComicModel(C, s.P, Object.assign({}, o, { where, convoy: !!(Lv && Array.isArray(Lv.convoys) && Lv.convoys.length) }));
  if (typeof Campaign === 'function' && Campaign.prototype.cardPrep) Campaign.prototype.cardPrep.call(s);
  const paper = typeof s.add.rectangle === 'function' ? s.add.rectangle(W / 2, H / 2, W, H, K.paper, 1).setScrollFactor(0).setDepth(K.depth - 1) : null;   // (the page's paper under it: in a window wider than the page the veil's own rule stretches it to the edges, src/fillwindow.js)
  const im = s.add.image(W / 2, H / 2, K.key).setScrollFactor(0).setDepth(K.depth);
  const st = { on: true, M, tex, ctx, im, lay: wonComicLayout(M), art: wonComicArrival(M), t0: s.time && typeof s.time.now === 'number' ? s.time.now : 0, done: false, still: typeof campJuiceStill === 'function' && !!campJuiceStill() };
  const handle = { destroy() { im.destroy(); if (s.wonComic === st) { s.wonComic = null; if (typeof scrCardHideNames === 'function') scrCardHideNames(s, false); } } };
  s.card = paper ? [paper, handle] : [handle]; s.panel = true; s.wonComic = st;
  if (typeof scrCardHideNames === 'function') scrCardHideNames(s, true);
  wonComicSync(s);
  return true;
}
function wonComicSync(s) {
  const st = s && s.wonComic; if (!st || st.on !== true) return false;
  if (st.done) return true;
  const now = s.time && typeof s.time.now === 'number' ? s.time.now : st.t0, live = wonComicDraw(st.ctx, st.M, (now - st.t0) / 1000, st);
  st.tex.refresh(); if (!live) st.done = true;
  return true;
}
