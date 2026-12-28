// ---------- Mission lost, as a comic page (look build 3, mock 38; Troy, 28 Dec 2026: "Implement ... 36, 38") ----------
// A mission lost used to end on a glass card over the flight (src/scrcards.js scrLostModel). With this switch on, losing lands as winning does (src/woncomic.js, its sibling): a comic page, the intro film's look.
//   1  WHAT WAS LOST   the ship the mission lost, burning and smoking among its plates, in the flight's own painted sky, with two of the wing looking on; a ship that was not shot (the ore ran out, the gate) is whole and dark
//   2  ARJUN           his face, and in a speech bubble the one thing to try (the lose card's own tip, typed out as he says it)
//   3  HOW FAR         the line that says how long it lasted and how far it got, the clock large, and the kills
// then a red TRY AGAIN stamp, and the card's keys as caption boxes (yellow for Enter's). NOTHING OF THE CARD IS LOST: the page is made from the card's own model (scrLostModel) and the lose lines (src/camplose.js),
// so the cause, the numbers, the tip and every key the card had are on the page. The keys themselves are the scene's, untouched (Enter flies it again, Esc the ready room, T the title): they work from the first frame.
// The switch: lostcomic (src/feat_lostcomic.js; under the cinematic look's master). Off, or with the old card look, or on a page that cannot paint: the card as it was.
// The page is ONE canvas texture, 1280 by 720, drawn while the panels land and the wreck burns (to LOSTCOMIC.at.end seconds, or until the bubble is typed), then left alone. The sky is painted once (src/cinestill.js).
//   lostComicOn()                    is the switch on
//   lostComicWhat(why)               PURE: what the first panel shows for a cause: { kind, side, wreck }
//   lostComicModel(C, why, o)        PURE: what the page says: { head, cause, stats, reached, tipHead, said, more, keys, stamp, lost }
//   lostComicEnd(M)                  PURE: the second the page stops drawing by itself
//   lostComicPlan(M, t, still)       PURE: what has landed t seconds in: the size (0: not yet, 1.3 down to 1: landing) of each panel, caption and key, the letters typed so far; live: something still moves
//   lostComicDraw(ctx, M, t, st)     the page at t seconds, on a 2D context
//   lostComicShow(scene, why, o)     the scene's hook (showLost): true when the page is up (the scene then draws no card)
//   lostComicSync(scene)             once a frame: draws while something moves
const LOSTCOMIC = {
  key: 'lostcomic-page', depth: 201, paper: 0xe8dfc6,
  // s after the page opens that each thing lands (the mock's own beats; the keys' captions come with the bubble, not with the stamp, so the player is never left without them)
  at: { p1: 0.2, cap: 0.45, cause: 0.75, p2: 1.1, name: 1.25, say: 1.5, keys: 1.6, p3: 1.9, more: 2.1, stamp: 2.6, type: 30, tail: 0.4, end: 8 },   // type: letters a second; tail: s after the last thing lands; end: the wreck burns this long
  p1: { x: 46, y: 96, w: 1188, h: 270, rot: -0.008 },                     // what was lost
  p2: { x: 50, y: 410, w: 250, h: 270, rot: 0.014 },                      // Arjun
  p3: { x: 910, y: 404, w: 322, h: 172, rot: -0.016 },                    // how far
  cap: { x: 34, y: 20, px: 36, rot: -0.025, bg: '#ff7fa8' }, cause: { x: 560, y: 328, px: 25, rot: 0.015 }, name: { x: 28, y: 386, px: 23, rot: -0.05 },
  say: { x: 346, y: 418, w: 500, px: 22, head: 13 },                      // the speech bubble, and the small caption on it ("Next time")
  more: { x: 350, y: 574, px: 15, gap: 34, w: 540, max: 2 },              // a line of the wing's exchange, under the bubble
  keys: { x: 346, y: 650, px: 19, gap: 22, w: 560, rot: [0.02, -0.02] },
  stamp: { x: 1072, y: 642, w: 284, h: 78, in: 11, px: 43, rot: -0.1, col: '#c8232c', lw: [6, 2.5] },
  how: { pad: 20, linePx: 17, lineGap: 23, clockPx: 50, killsPx: 24 },
  // the first panel: the lost ship's place (shares of the panel) and length, its turn, its fires (shares of its length from its middle), the smoke, the plates, the two who look on
  wreck: { at: [0.56, 0.52], L: 330, rot: 0.3, turn: 0.02, fires: [[-0.2, -0.05], [0.14, 0.06], [-0.02, 0.1]], fire: [38, 16], smoke: { n: 4, rate: 0.25, from: [-34, -24], run: [-120, -80], r: [20, 58], a: 0.5, col: [40, 37, 38] },
    plates: { n: 9, r: [5, 9], reach: [0.45, 0.5], flat: 0.6, gold: [214, 160, 52], grey: [70, 66, 62] }, dark: 0.45 },
  wing: [{ pilot: 'hale', at: [0.12, 0.74], L: 84, rot: -0.2, bob: 7 }, { pilot: 'noor', at: [0.065, 0.3], L: 76, rot: -0.05, bob: 0 }],
  // a cause -> the ship of the first panel (a kind src/paintships.js paints; `wreck`: it burns). A cause that is not here: the cruiser, whole and dark
  what: { carrier: ['carrier', 'friend', true], convoy: ['freighter', 'protect', true], miners: ['miner', 'friend', true], base: ['freighter', 'protect', true] },
  who: 'arjun', ray: '#7a5ad0', ink: '#16141a', fireRed: [230, 84, 40], fireHot: [255, 196, 120]
};
function lostComicOn() { return typeof campFeatureOn === 'function' && campFeatureOn('lostcomic'); }
function lostComicWhat(why) {
  const w = String(why || '').replace(/[^a-z]/g, ''), W = Object.prototype.hasOwnProperty.call(LOSTCOMIC.what, w) ? LOSTCOMIC.what[w] : null;
  return W ? { kind: W[0], side: W[1], wreck: !!W[2] } : { kind: 'carrier', side: 'friend', wreck: false };
}

// ---- what the page says (pure) ----
function lostComicModel(C, why, o) {
  o = o || {};
  const M = { head: '', cause: '', stats: [], reached: '', tipHead: '', said: null, more: [], keys: [], stamp: '', lost: lostComicWhat(why) };
  const card = typeof scrLostModel === 'function' ? scrLostModel(C, why, o) : null;
  const words = (n, out) => { if (!n || typeof n !== 'object') return out; if (n.k === 'text' && n.text) out.push(n.text); (n.kids || []).forEach(c => words(c, out)); return out; };
  const walk = n => {
    if (!n || typeof n !== 'object') return;
    const kids = n.kids || [];
    if (n.k === 'tile' && n.flat) return;                                                     // the exchange: read from o.chat below
    if (n.k === 'tile') { const lab = kids.find(c => c && c.k === 'text' && c.cls === 'lab'); if (lab) M.tipHead = lab.text; return; }   // the tip's tile: its heading; the tip itself is the whole sentence, below
    if (n.k === 'pill') { M.stats.push(String(n.text)); return; }
    if (n.k === 'row' && kids.some(c => c && c.k === 'chip')) { const c = kids.find(x => x.k === 'chip'); M.keys.push({ id: c.id, cap: String(c.cap), word: words(n, []).join(' ') }); return; }
    if (n.k === 'text') { if (n.cls === 'lab' && !M.head) M.head = n.text; else if (n.cls === 't2' && !M.cause) M.cause = n.text; return; }
    kids.forEach(walk);
  };
  walk(card);
  const lines = typeof campLoseLines === 'function' ? campLoseLines(C, why) : [];   // (the plain lines: the tip with its keys named in it, as the voice says it)
  if (!M.cause && lines[0]) M.cause = String(lines[0]);
  M.reached = lines.length > 1 ? String(lines[1]) : '';
  const tip = lines.length > 2 ? String(lines[2]) : '', chat = Array.isArray(o.chat) ? o.chat.filter(l => l && l.text) : [];
  const name = typeof uiText === 'function' && uiText('camp.xc.name.' + LOSTCOMIC.who) !== 'camp.xc.name.' + LOSTCOMIC.who ? uiText('camp.xc.name.' + LOSTCOMIC.who) : 'Arjun';
  if (tip) M.said = { who: LOSTCOMIC.who, name, text: tip, tip: true };
  else if (chat.length) M.said = { who: String(chat[0].who || LOSTCOMIC.who), name: String(chat[0].name || name), text: String(chat[0].text), tip: false };   // a cause with no tip: the exchange's first line is the bubble
  else { M.said = null; M.tipHead = ''; }
  if (M.said && !M.said.tip) M.tipHead = '';
  M.more = chat.filter((l, i) => !(M.said && !M.said.tip && i === 0)).map(l => ({ name: String(l.name || ''), text: String(l.text) }));
  M.stamp = typeof uiText === 'function' ? uiText('lostcomic.stamp') : 'Try again';
  return M;
}

// ---- what has landed (pure) ----
function lostComicEnd(M) { const A = LOSTCOMIC.at, typed = M && M.said ? A.say + M.said.text.length / A.type : 0; return Math.max(A.end, typed + A.tail, A.stamp + A.tail); }
function lostComicPlan(M, t, still) {
  const A = LOSTCOMIC.at, q = still ? 999 : Math.max(0, +t || 0), k = at => comicSlam(q - at), end = lostComicEnd(M);
  return {
    p1: k(A.p1), cap: k(A.cap), cause: M.cause ? k(A.cause) : 0, p2: k(A.p2), name: k(A.name), say: M.said ? k(A.say) : 0, typed: M.said ? (still ? M.said.text.length : Math.max(0, Math.min(M.said.text.length, Math.floor((q - A.say) * A.type)))) : 0,
    p3: k(A.p3), more: M.more.length ? k(A.more) : 0, keys: M.keys.length ? k(A.keys) : 0, stamp: k(A.stamp),
    burn: still ? 0 : Math.min(q, end), live: !still && q < end
  };
}

// ---- the drawing ----
function lostComicCanvasOf(key, w, h, paint) { // a small picture painted once and kept; null where there is no page
  const B = LOSTCOMIC.bits || (LOSTCOMIC.bits = {}); if (key in B) return B[key];
  let c = null; try { if (typeof cineStillOk === 'function' && cineStillOk()) { c = cineBgCanvas(w, h); if (paint(c.getContext('2d'), c) === false) c = null; } } catch (e) { c = null; }
  return (B[key] = c);
}
function lostComicShip(kind, side, L, dmg, pilot) { // a ship's picture at a damage step (src/cinestill.js paints the whole ones; a wreck is this file's own, painted once)
  if (!dmg && typeof cineStillShip === 'function') return cineStillShip(kind, { side, L, rot: 0, pilot: pilot || null });
  if (typeof paintShipsDraw !== 'function' || typeof paintShipsHas !== 'function' || !paintShipsHas(kind)) return null;
  const len = Math.max(2, Math.round(L / 2) * 2), w = Math.ceil(len * 1.3 / 2) * 2;
  return lostComicCanvasOf('ship|' + kind + '|' + side + '|' + len + '|' + dmg, w, w, x => paintShipsDraw(x, w, kind, { pilot: null, side, leader: false, ace: false, head: typeof paintShipsHeadStep === 'function' ? paintShipsHeadStep(0) : 0, bank: 0, dmg, tstep: 0, L: len }));
}
function lostComicSmoke() { // a puff with body, in the plain blend (smoke is not light)
  const c = LOSTCOMIC.wreck.smoke.col, css = a => 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')';
  return lostComicCanvasOf('smoke', 64, 64, x => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, css(1)); g.addColorStop(0.45, css(0.8)); g.addColorStop(0.8, css(0.28)); g.addColorStop(1, css(0)); x.fillStyle = g; x.fillRect(0, 0, 64, 64); });
}
function lostComicSky(M) { // the first panel's still: the flight's sky, painted once a page
  const P = LOSTCOMIC.p1; if (typeof cineStillOk !== 'function' || !cineStillOk()) return null;
  const c = cineBgCanvas(P.w, P.h); cineStillSkyDraw(c.getContext('2d'), 0, 0, P.w, P.h, { ox: 90, oy: 30 }); return c;
}
function lostComicPlate(ctx, x, y, r, rot, flip, col) { // one plate of wreckage: a chipped four-sided piece that turns over as it tumbles
  const lit = Math.cos(flip) > 0, k = lit ? 1 : 0.45;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(1, 0.25 + 0.75 * Math.abs(Math.cos(flip)));
  ctx.beginPath(); ctx.moveTo(-r, -r * 0.5); ctx.lineTo(r * 0.7, -r * 0.7); ctx.lineTo(r, r * 0.35); ctx.lineTo(-r * 0.2, r * 0.75); ctx.lineTo(-r * 0.8, r * 0.3); ctx.closePath();
  ctx.fillStyle = 'rgb(' + Math.round(col[0] * k) + ',' + Math.round(col[1] * k) + ',' + Math.round(col[2] * k) + ')'; ctx.fill(); ctx.strokeStyle = 'rgba(3,6,14,0.75)'; ctx.lineWidth = 1.6; ctx.stroke();
  if (lit) { ctx.beginPath(); ctx.moveTo(-r, -r * 0.5); ctx.lineTo(r * 0.7, -r * 0.7); ctx.strokeStyle = 'rgba(255,236,206,0.7)'; ctx.lineWidth = 1.6; ctx.stroke(); }
  ctx.restore();
}
function lostComicLost(ctx, M, w, h, t) { // the lost ship in the first panel, t seconds into its burning
  const K = LOSTCOMIC, W = K.wreck, hash = typeof cineHash === 'function' ? cineHash : (n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); });
  const x = w * W.at[0], y = h * W.at[1], L = W.L, wreck = M.lost.wreck, pic = lostComicShip(typeof paintShipsHas === 'function' && paintShipsHas(M.lost.kind) ? M.lost.kind : 'carrier', M.lost.side, L, wreck ? 3 : 0);
  if (wreck) { const S = W.smoke, sm = lostComicSmoke(); if (sm) for (let i = 0; i < S.n; i++) { const a = (t * S.rate + i / S.n) % 1, r = S.r[0] + (S.r[1] - S.r[0]) * a; ctx.save(); ctx.globalAlpha = S.a * (1 - a); ctx.drawImage(sm, x + S.from[0] + S.run[0] * a - r, y + S.from[1] + S.run[1] * a - r, r * 2, r * 2); ctx.restore(); } }
  if (pic) { ctx.save(); ctx.translate(x, y); ctx.rotate(W.rot + t * W.turn); ctx.drawImage(pic, -pic.width / 2, -pic.height / 2); ctx.restore(); }
  if (!wreck) { ctx.fillStyle = 'rgba(2,5,11,' + W.dark + ')'; ctx.fillRect(0, 0, w, h); return; }   // not shot: whole, and the panel is dark
  W.fires.forEach((m, i) => { const fl = 0.7 + 0.3 * Math.sin(t * (17 + i * 5) + i), c = Math.cos(W.rot), s = Math.sin(W.rot), fx = x + (m[0] * c - m[1] * s) * L, fy = y + (m[0] * s + m[1] * c) * L;
    if (typeof cineStillGlowDraw === 'function') { cineStillGlowDraw(ctx, fx, fy, W.fire[0] * fl, W.fire[0] * fl, K.fireRed, 0.8, false); cineStillGlowDraw(ctx, fx, fy, W.fire[1] * fl, W.fire[1] * fl, K.fireHot, 0.95, true); } });
  const P = W.plates; for (let i = 0; i < P.n; i++) { const an = hash(i * 1.9 + 5) * Math.PI * 2, d = L * (P.reach[0] + P.reach[1] * hash(i * 2.7)) + 10 * Math.sin(t * 0.4 + i);
    lostComicPlate(ctx, x + Math.cos(an) * d, y + Math.sin(an) * d * P.flat, P.r[0] + (P.r[1] - P.r[0]) * hash(i * 3.1), t * (0.3 + hash(i)) + i, t * (0.8 + hash(i * 5)) + i, i % 3 ? P.gold : P.grey); }
}
function lostComicDraw(ctx, M, t, st) {
  const K = LOSTCOMIC, C = COMICKIT, Q = lostComicPlan(M, t, st && st.still), H = K.how;
  ctx.save(); if (typeof ctx.setTransform === 'function') ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = C.page; ctx.fillRect(0, 0, 1280, 720); comicDots(ctx, 0, 0, 1280, 720, 12, 'rgba(120,96,60,0.16)', (u, v) => Math.max(0, u + v - 1.05) * 2.2);
  // 1: what was lost
  comicPanel(ctx, K.p1.x, K.p1.y, K.p1.w, K.p1.h, K.p1.rot, Q.p1, (w, h) => {
    if (st && st.art) ctx.drawImage(st.art, 0, 0); else { ctx.fillStyle = typeof CINESTILL === 'object' ? CINESTILL.bg : '#02050b'; ctx.fillRect(0, 0, w, h); }
    lostComicLost(ctx, M, w, h, Q.burn);
    K.wing.forEach(g => { if (typeof cineStillShipDraw === 'function') cineStillShipDraw(ctx, 'fighter', { x: w * g.at[0], y: h * g.at[1] + Math.sin(Q.burn * 0.7) * g.bob, rot: g.rot, L: g.L, side: 'friend', pilot: g.pilot }); });
    comicDots(ctx, 0, 0, w, h, 9, 'rgba(0,0,0,0.2)', (u, v) => Math.max(0, v - 0.55) * 1.6);
  });
  if (Q.cap > 0) comicCap(ctx, K.cap.x, K.cap.y, String(M.head).toUpperCase(), K.cap.px * Q.cap, K.cap.rot, K.cap.bg);
  if (Q.cause > 0) comicCap(ctx, K.cause.x, K.cause.y, String(M.cause).toUpperCase(), K.cause.px * Q.cause, K.cause.rot);
  // 2: who says it, and the one thing to try
  const who = M.said ? M.said.who : K.who, face = typeof wonComicFace === 'function' ? (wonComicFace(who) || wonComicFace(K.who)) : null;
  comicPanel(ctx, K.p2.x, K.p2.y, K.p2.w, K.p2.h, K.p2.rot, Q.p2, (w, h) => {
    ctx.fillStyle = K.ray; ctx.fillRect(0, 0, w, h); ctx.fillStyle = 'rgba(255,255,255,0.2)';
    for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2 + Q.burn * 0.12; ctx.beginPath(); ctx.moveTo(w / 2, h * 0.45); ctx.arc(w / 2, h * 0.45, 380, a, a + 0.14); ctx.closePath(); ctx.fill(); }
    comicDots(ctx, 0, 0, w, h, 7, 'rgba(0,0,0,0.22)', (u, v) => u * 0.7 + v * 0.6);
    if (face) ctx.drawImage(face, -10, 6, w + 20, (w + 20) * face.height / face.width);
  });
  if (Q.name > 0 && M.said && M.said.name) comicCap(ctx, K.name.x, K.name.y, M.said.name.toUpperCase(), K.name.px * Q.name, K.name.rot);
  if (Q.say > 0 && M.said) {
    ctx.font = '600 ' + K.say.px + 'px ' + C.face; const full = comicWrap(ctx, M.said.text, K.say.w - 36); let left = Q.typed;
    const lines = full.map(l => { const part = l.slice(0, Math.max(0, left)); left -= l.length + 1; return part; });   // (the bubble has its whole size from the start; the words come as he says them)
    comicBubble(ctx, K.say.x, K.say.y, K.say.w, lines, Q.say, K.say.px);
    if (M.tipHead) comicCap(ctx, K.say.x + 16, K.say.y - 15, M.tipHead.toUpperCase(), K.say.head * Q.say, -0.03);
  }
  // 3: how far
  comicPanel(ctx, K.p3.x, K.p3.y, K.p3.w, K.p3.h, K.p3.rot, Q.p3, (w, h) => {
    ctx.fillStyle = C.paper; ctx.fillRect(0, 0, w, h); ctx.fillStyle = K.ink; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    ctx.font = comicFont(H.linePx, 700); let y = H.pad + H.linePx; comicWrap(ctx, String(M.reached).toUpperCase(), w - H.pad * 2).slice(0, 2).forEach(l => { ctx.fillText(l, H.pad, y); y += H.lineGap; });
    if (M.stats[0]) { ctx.font = comicFont(H.clockPx, 800); ctx.fillText(M.stats[0], H.pad, h - H.pad - 26); }
    if (M.stats[1]) { ctx.font = comicFont(H.killsPx, 800); ctx.fillText(String(M.stats[1]).toUpperCase(), H.pad, h - H.pad + 2); }
    for (let i = 2; i < M.stats.length; i++) { ctx.font = comicFont(H.linePx, 700); ctx.fillText(String(M.stats[i]).toUpperCase(), w / 2, h - H.pad - 26 - (i - 2) * H.lineGap); }
  });
  // the exchange's lines, the stamp and the keys
  if (Q.more > 0) M.more.slice(0, K.more.max).forEach((l, i) => { ctx.font = comicFont(K.more.px, 800); let txt = (l.name ? l.name.toUpperCase() + ':  ' : '') + l.text; while (txt.length > 12 && ctx.measureText(txt).width > K.more.w) txt = txt.slice(0, -4).trimEnd() + '…'; comicCap(ctx, K.more.x + i * 10, K.more.y + i * K.more.gap, txt, K.more.px * Q.more, i % 2 ? 0.008 : -0.008, C.paper); });
  if (Q.stamp > 0 && M.stamp) { const S = K.stamp; ctx.save(); ctx.translate(S.x, S.y); ctx.rotate(S.rot); ctx.scale(Q.stamp, Q.stamp); ctx.strokeStyle = S.col; ctx.fillStyle = S.col;
    ctx.lineWidth = S.lw[0]; ctx.strokeRect(-S.w / 2, -S.h / 2, S.w, S.h); ctx.lineWidth = S.lw[1]; ctx.strokeRect(-S.w / 2 + S.in, -S.h / 2 + S.in, S.w - S.in * 2, S.h - S.in * 2);
    ctx.font = comicFont(S.px, 800); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(M.stamp).toUpperCase(), 0, 2); ctx.restore(); }
  if (Q.keys > 0) { // (the row never runs under the stamp: more keys, smaller boxes)
    const txt = kk => (kk.cap + '  ·  ' + kk.word).toUpperCase(), tot = M.keys.reduce((n, kk) => n + comicCapW(ctx, txt(kk), K.keys.px) + K.keys.gap, 0), px = K.keys.px * Math.min(1, K.keys.w / Math.max(1, tot));
    let x = K.keys.x; M.keys.forEach((kk, i) => { x += comicCap(ctx, x, K.keys.y + (i % 2) * 8, txt(kk), px * Q.keys, K.keys.rot[i % 2], kk.id === 'pick' ? C.capBg : C.paper) + K.keys.gap; }); }
  ctx.restore();
  return Q.live;
}

// ---- the scene's side ----
function lostComicShow(s, why, o) {
  const K = LOSTCOMIC;
  if (!lostComicOn() || typeof scrOn !== 'function' || !scrOn() || typeof scrLostModel !== 'function' || typeof comicPanel !== 'function' || typeof cineStillOk !== 'function' || !cineStillOk()) return false;
  if (!s || !s.textures || typeof s.textures.createCanvas !== 'function' || !s.add || typeof s.add.image !== 'function') return false;
  let tex = null, ctx = null;
  try { tex = s.textures.exists(K.key) ? s.textures.get(K.key) : s.textures.createCanvas(K.key, W, H); ctx = tex && typeof tex.getContext === 'function' ? tex.getContext() : null; } catch (e) { tex = null; }
  if (!tex || !ctx || typeof ctx.measureText !== 'function' || typeof tex.refresh !== 'function') return false;
  const M = lostComicModel(s.camp, why, o);
  if (typeof Campaign === 'function' && Campaign.prototype.cardPrep) Campaign.prototype.cardPrep.call(s);
  const paper = typeof s.add.rectangle === 'function' ? s.add.rectangle(W / 2, H / 2, W, H, K.paper, 1).setScrollFactor(0).setDepth(K.depth - 1) : null;   // (the page's paper under it: in a window wider than the page the veil's own rule stretches it to the edges, src/fillwindow.js)
  const im = s.add.image(W / 2, H / 2, K.key).setScrollFactor(0).setDepth(K.depth);
  const st = { on: true, M, tex, ctx, im, art: lostComicSky(M), t0: s.time && typeof s.time.now === 'number' ? s.time.now : 0, done: false, still: typeof campJuiceStill === 'function' && !!campJuiceStill() };
  const handle = { destroy() { im.destroy(); if (s.lostComic === st) { s.lostComic = null; if (typeof scrCardHideNames === 'function') scrCardHideNames(s, false); } } };
  s.card = paper ? [paper, handle] : [handle]; s.panel = true; s.lostComic = st;
  if (typeof scrCardHideNames === 'function') scrCardHideNames(s, true);
  lostComicSync(s);
  return true;
}
function lostComicSync(s) {
  const st = s && s.lostComic; if (!st || st.on !== true) return false;
  if (st.done) return true;
  const now = s.time && typeof s.time.now === 'number' ? s.time.now : st.t0, live = lostComicDraw(st.ctx, st.M, (now - st.t0) / 1000, st);
  st.tex.refresh(); if (!live) st.done = true;
  return true;
}
