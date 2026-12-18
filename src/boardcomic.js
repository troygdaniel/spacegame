// ---------- THE MISSION BOARD AS A COMIC'S CONTENTS PAGE (Troy, 17 Dec 2026: "the mission board .. it looks cheap. what can we do?"; he picked the comic-book contents page) ----------
// A LOOK ONLY. The board's rules, keys, clicks and words are src/briefscreen.js and the hub's, untouched: this file only paints the same layout (bscrLayout: heads and tiles) another way.
// The page is the intro film's comic (src/introfilm.js: INTROFILM.page, ink, the yellow caption box and its font, INTROART's worlds, ships, rays, bursts and dots): old paper, each mission a drawn
// panel with a bold ink border, a little tilt and a small picture of its own, its title in a caption box. FLOWN: full colour. NEXT: full colour, a red burst with the word, and a gold halo that
// breathes. TO COME: a pencil sketch (grey, faint, a sketched border, hatching) with the words lettered on it. The three questions are banners. The cursor is a thick red frame and a red pointer.
// HOW: the whole page is painted ONCE into a canvas (boardComicCanvas, kept until the layout changes), shown as one picture under the board's own graphics; each frame only the halo and the
// cursor are drawn (boardComicPaint: a few lines). The opening's room shows the same canvas on its glass before the board comes up (src/openroom.js), so the two are one picture.
// SWITCH  BOARDCOMIC.on, ON. The address ?boardcomic=0 gives the board as it was (the dark glass, the plain tiles, the storyboard's small tiles). Where there is no canvas (a node test) it is the old board too.
//   boardComicOn()            the switch (the address wins)
//   boardComicTile()          the storyboard's bigger panels ({ w, h, gap, headGap }: src/m3story.js m3storyBoard asks), or null: off
//   boardComicCanvas(lay)     the page for a layout, painted once and kept; null: off, or no canvas here
//   boardComicMount(bs)       put the page into the board's container and hide the old words (src/briefscreendraw.js bscrMount); false: the old board
//   boardComicPaint(bs)       once a frame: the halo round the next mission, the cursor, the line that says why a mission is locked
//   boardComicUnmount(bs)     take the page's texture away
const BOARDCOMIC = {
  addr: 'boardcomic', on: true,
  k: 1.5,                                                    // the page is kept at this many times 1280 by 720 (the screen is pushed in on)
  tile: { w: 296, h: 126, gap: 26, headGap: 26 },            // the storyboard's panels (three a row: 940 wide)
  tilt: [-0.014, 0.01, -0.007, 0.011, -0.012, 0.008, 0.013, -0.009, 0.006],   // rad: each panel sits a little crooked, as if pasted down
  red: '#d8362b', redN: 0xd8362b, gold: 0xffc21a, pencil: '#857e6e', sheet: '#efe8d2',
  capFont: px => 'italic 700 ' + px + 'px "Chalkboard SE","Comic Sans MS","Marker Felt","Chalkboard",cursive',
  bigFont: px => '900 ' + px + 'px Impact,Haettenschweiler,"Arial Narrow Bold",system-ui,sans-serif',
  halo: { rate: 2.4, n: 4, step: 4, a: 0.55 },               // the next mission's halo: how fast it breathes, its lines, px between them, how solid
  n: 0, can: null, sig: '', pic: {}
};
function boardComicOn() {
  try { const m = typeof location !== 'undefined' && location && /[?&]boardcomic=([^&#]*)/.exec(String(location.search || '')); if (m && typeof addrSwitch === 'function') { const a = addrSwitch(m[1]); if (a !== null) return a; } } catch (e) { /* no address: the table's */ }
  return !!BOARDCOMIC.on && typeof INTROART === 'object' && typeof INTROFILM === 'object';
}
const boardComicTile = () => (boardComicOn() ? BOARDCOMIC.tile : null);
const boardComicLive = t => t.state === 'done' || t.state === 'passed' || t.state === 'next';
const boardComicTilt = (t, i) => BOARDCOMIC.tilt[i % BOARDCOMIC.tilt.length] * (t.w < 250 ? 0.6 : 1);
// a panel's four corners on the page, grown by pad px all round (the halo and the cursor follow the panel's tilt)
function boardComicQuad(t, i, pad) {
  const a = boardComicTilt(t, i), c = Math.cos(a), s = Math.sin(a), cx = t.x + t.w / 2, cy = t.y + t.h / 2, hw = t.w / 2 + pad, hh = t.h / 2 + pad;
  return [[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]].map(([x, y]) => ({ x: cx + x * c - y * s, y: cy + x * s + y * c }));
}
// the line under a tile: the board's own words (the same keys src/briefscreendraw.js reads)
function boardComicSub(t) {
  const w = k => (typeof uiText === 'function' ? uiText(k) : k);
  return t.end || t.soon ? String(t.note || '') : t.state === 'done' ? w('scr.room.flown') + '  ' + (t.score | 0) : t.state === 'next' && !t.older ? w('scr.room.next') : t.older && t.state === 'next' ? w('sf.board.oldtag') : '';
}

// ---- the little pictures: each is drawn on a sheet 640 wide and H high (the panel's shape), with the intro film's own helpers ----
BOARDCOMIC.sky = (q, H, top, bot, n, seed) => {
  const I = INTROART, g = q.createLinearGradient(0, 0, 0, H); g.addColorStop(0, top); g.addColorStop(1, bot); q.fillStyle = g; q.fillRect(0, 0, 640, H);
  if (n) { q.save(); q.scale(1.6, 1.6); I.stars(q, n, seed, 0, 0.95); q.restore(); }
};
BOARDCOMIC.ship = (q, x, y, w) => {   // the cruiser: the opening's own picture of her when it has been painted, or the same paint kept here
  const I = INTROART, A = typeof OPENART === 'object' ? OPENART : null, S = typeof OPENSTAGE === 'object' ? OPENSTAGE : null;
  if (S && S.L && S.L.ship) return I.cruiser(q, x, y, w, 0, 1);
  const SH = A && A.SHIP, c = SH && typeof A.ship === 'function' ? I.sprite('boardcomic-ship', SH.w, SH.h, p => A.ship(p)) : null;
  if (c) { q.drawImage(c, x, y, w, w * SH.h / SH.w); return true; }
  return I.cruiser(q, x, y, w, 0, 0);
};
BOARDCOMIC.beam = (q, x, y, ang, len, wide) => {   // a searchlight: a wedge of pale light that fades
  const ex = x + Math.cos(ang) * len, ey = y + Math.sin(ang) * len, g = q.createLinearGradient(x, y, ex, ey); g.addColorStop(0, 'rgba(255,244,190,0.85)'); g.addColorStop(1, 'rgba(255,244,190,0)');
  q.fillStyle = g; q.beginPath(); q.moveTo(x, y); q.lineTo(ex - Math.sin(ang) * wide, ey + Math.cos(ang) * wide); q.lineTo(ex + Math.sin(ang) * wide, ey - Math.cos(ang) * wide); q.closePath(); q.fill();
};
BOARDCOMIC.rock = (q, x, y, r, seed, fill) => {   // a lump of ore
  const R = INTROART.rnd; q.beginPath(); for (let i = 0; i < 7; i++) { const a = i * 0.9, d = r * (0.7 + 0.4 * R(seed + i)); q[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * d, y + Math.sin(a) * d); } q.closePath(); q.fillStyle = fill; q.fill(); q.lineWidth = 2.6; q.strokeStyle = INTROART.ink; q.stroke();
  q.fillStyle = 'rgba(255,255,255,0.55)'; q.beginPath(); q.arc(x - r * 0.25, y - r * 0.25, r * 0.18, 0, 7); q.fill();
};
BOARDCOMIC.pics = [
  (q, H) => { const B = BOARDCOMIC, I = INTROART; B.sky(q, H, '#050a18', '#17366a', 900, 11); I.earth(q, 566, 54, 34);   // 1 The Escort: the cruiser, and her fighters beside her
    B.ship(q, 150, H * 0.5 - 92, 380); I.bigFighter(q, 190, H - 52, 0.42, -0.06, '#dfe5ec', '#7d8896', 0); I.bigFighter(q, 356, H - 30, 0.32, -0.06, '#dfe5ec', '#7d8896', 1); },
  (q, H) => { const B = BOARDCOMIC, I = INTROART; B.sky(q, H, '#3a1020', '#b8432b', 300, 23); I.rays(q, 540, 40, 900, 14, 0.2, '#ffd98a', 0.16);   // 2 The Envoy: a fighter swoops past the envoy's ship
    I.dots(q, 0, H * 0.55, 640, H * 0.45, 13, 'rgba(60,10,10,0.28)', (u, v) => v); I.warship(q, 452, H * 0.66, 1.3, -1, '#cfd3d9', '#7b828e', 0, 1);
    q.strokeStyle = 'rgba(255,246,214,0.8)'; q.lineWidth = 5; q.lineCap = 'round'; q.beginPath(); q.moveTo(20, H * 0.9); q.quadraticCurveTo(70, H * 0.2, 190, H * 0.34); q.stroke();
    I.bigFighter(q, 236, H * 0.4, 0.6, 0.36, '#dfe5ec', '#7d8896', 0); },
  (q, H) => { const B = BOARDCOMIC, I = INTROART; B.sky(q, H, '#0a0616', '#43275a', 800, 37); I.moon(q, 500, H + 20, 200, '#b9a58a', -0.6, -0.5);   // 3 Poor Noor: a moon, the ore, her fighter
    [[150, 0.72, 26, 1], [214, 0.6, 18, 5], [262, 0.8, 22, 9], [326, 0.64, 14, 13]].forEach(([x, v, r, s]) => B.rock(q, x, H * v, r, s, '#f2b632')); I.bigFighter(q, 190, H * 0.3, 0.46, 0.14, '#d9aee8', '#6a3f7c', 0); },
  (q, H) => { const B = BOARDCOMIC, I = INTROART; B.sky(q, H, '#020308', '#0c1530', 500, 51); const cx = 390, cy = H * 0.62;   // 4 The Hidden Moon: a dark moon, and searchlights
    B.beam(q, cx - 96, cy - 70, -2.5, 300, 52); B.beam(q, cx + 30, cy - 120, -1.2, 280, 46); B.beam(q, cx + 118, cy - 20, -0.25, 260, 44); I.moon(q, cx, cy, 128, '#4a5166', 0.75, -0.3); },
  (q, H) => { const B = BOARDCOMIC, I = INTROART; B.sky(q, H, '#03040a', '#122040', 1500, 67); const cx = 410, cy = H * 0.5, r = H * 0.39;   // 5 The Door: the ring of black that hides the stars
    const g = q.createRadialGradient(cx, cy, r * 0.9, cx, cy, r * 1.5); g.addColorStop(0, 'rgba(120,220,255,0.6)'); g.addColorStop(1, 'rgba(120,220,255,0)'); q.fillStyle = g; q.beginPath(); q.arc(cx, cy, r * 1.5, 0, 7); q.fill();
    I.disc(q, cx, cy, r, '#000000', 0); q.lineWidth = 3.5; q.strokeStyle = '#9fe6ff'; q.beginPath(); q.arc(cx, cy, r, 0, 7); q.stroke(); [-0.5, -0.1, 0.3].forEach(a => I.disc(q, cx - Math.cos(a) * r, cy + Math.sin(a) * r, 5, '#ffe45c', 2));
    I.fighter(q, 128, H * 0.74, 2.3, -0.24, '#dfe5ec'); },
  (q, H) => { const B = BOARDCOMIC, I = INTROART; B.sky(q, H, '#0a0c16', '#2c2a3c', 700, 83); I.moon(q, 170, H * 0.56, 118, '#8f8577', -0.5, -0.5);   // 6 Ceres, Again: the rock, ships, a flash
    I.warship(q, 470, H * 0.3, 0.8, -1, '#9aa3ad', '#5b6672', 0, 0); I.warship(q, 500, H * 0.74, 1.05, -1, '#9aa3ad', '#5b6672', 0, 2); I.burst(q, 334, H * 0.6, 44, 9, 0.3, '#ffe45c', '#ffffff'); },
  (q, H) => { const B = BOARDCOMIC, I = INTROART; B.sky(q, H, '#16263f', '#2c4a7c', 300, 97); I.rays(q, 80, H * 0.5, 900, 16, 0.1, '#7fe9ff', 0.1);   // 7 Ours: a wing in formation
    I.bigFighter(q, 250, H * 0.24, 0.34, 0, '#dfe5ec', '#7d8896', 2); I.bigFighter(q, 250, H * 0.8, 0.34, 0, '#dfe5ec', '#7d8896', 1); I.bigFighter(q, 400, H * 0.52, 0.5, 0, '#dfe5ec', '#7d8896', 0); },
  (q, H) => { const B = BOARDCOMIC, I = INTROART; B.sky(q, H, '#05030f', '#0d1030', 0, 0); I.rays(q, 360, H * 0.5, 800, 22, 0.1, '#8fd0ff', 0.24);   // 8 Through: into the ring
    I.disc(q, 360, H * 0.5, H * 0.2, '#000000', 0); q.lineWidth = 3; q.strokeStyle = '#9fe6ff'; q.beginPath(); q.arc(360, H * 0.5, H * 0.2, 0, 7); q.stroke(); I.fighter(q, 196, H * 0.76, 3, -0.4, '#ffffff'); },
  (q, H) => { const B = BOARDCOMIC, I = INTROART; B.sky(q, H, '#04060c', '#0f1c34', 1100, 113); I.saturn(q, 548, 62, 30, -0.35); B.ship(q, 40, H * 0.5 - 100, 520); }   // 9 The Long Haul: her, alone
];
// a panel's picture, painted once and kept: grey true is the pencil's (no colour, light for dark, so space is the paper and the things are graphite)
function boardComicPic(n, w, h, grey) {
  const B = BOARDCOMIC, key = [n, w, h, grey ? 1 : 0].join(), k = 2 * B.k; if (key in B.pic) return B.pic[key];
  let c = null;
  try {
    c = document.createElement('canvas'); c.width = Math.ceil(w * k); c.height = Math.ceil(h * k); const q = c.getContext('2d'), z = c.width / 640, keep = INTROART.camNow;
    INTROART.camNow = null; q.save(); q.scale(z, z); q.lineJoin = 'round'; B.pics[n % B.pics.length](q, c.height / z); q.restore(); INTROART.camNow = keep;
    if (grey) { q.globalCompositeOperation = 'saturation'; q.fillStyle = '#808080'; q.fillRect(0, 0, c.width, c.height); q.globalCompositeOperation = 'difference'; q.fillStyle = '#ffffff'; q.fillRect(0, 0, c.width, c.height); q.globalCompositeOperation = 'source-over'; }
  } catch (e) { c = null; }
  B.pic[key] = c; return c;
}
// a pencil's box: two passes that do not quite meet
function boardComicSketchBox(q, x, y, w, h, seed) {
  const R = INTROART.rnd, j = i => (R(seed + i) - 0.5) * 3.2; q.strokeStyle = BOARDCOMIC.pencil; q.lineCap = 'round';
  for (let p = 0; p < 2; p++) { q.lineWidth = p ? 0.9 : 1.5; q.globalAlpha = p ? 0.6 : 0.9; const o = p * 11; q.beginPath();
    q.moveTo(x - 5 + j(o), y + j(o + 1)); q.lineTo(x + w + 6 + j(o + 2), y + j(o + 3)); q.moveTo(x + w + j(o + 4), y - 5 + j(o + 5)); q.lineTo(x + w + j(o + 6), y + h + 6 + j(o + 7));
    q.moveTo(x + w + 5 + j(o + 8), y + h + j(o + 9)); q.lineTo(x - 6 + j(o + 10), y + h + j(o + 11)); q.moveTo(x + j(o + 12), y + h + 5 + j(o + 13)); q.lineTo(x + j(o + 14), y - 6 + j(o + 15)); q.stroke(); }
  q.globalAlpha = 1;
}
function boardComicFit(q, s, font, px, max) { let f = px; q.font = font(f); while (f > 9 && q.measureText(s).width > max) { f -= 1; q.font = font(f); } return f; }
// one panel, on the page
function boardComicPanel(q, t, i) {
  const B = BOARDCOMIC, I = INTROART, F = INTROFILM, w = t.w, h = t.h, live = boardComicLive(t), next = t.state === 'next' && !t.older, quiet = !!t.end || !!t.older, sub = boardComicSub(t), big = h >= 110;
  const no = String(t.no || t.id || ''), n = Math.max(0, (parseInt(t.no || t.n, 10) || i + 1) - 1);
  q.save(); q.translate(t.x + w / 2, t.y + h / 2); q.rotate(boardComicTilt(t, i)); q.translate(-w / 2, -h / 2); q.lineJoin = 'round'; q.textBaseline = 'alphabetic'; q.textAlign = 'left';
  if (live || t.end) { q.fillStyle = 'rgba(13,13,16,0.32)'; q.fillRect(6, 7, w, h); }
  q.save(); q.beginPath(); q.rect(0, 0, w, h); q.clip();
  if (t.end) { q.fillStyle = '#0b0b0e'; q.fillRect(0, 0, w, h); }
  else { const pic = boardComicPic(n, w, h, !live); q.fillStyle = live ? '#10141c' : B.sheet; q.fillRect(0, 0, w, h);
    if (pic) { q.globalAlpha = live ? 1 : 0.42; if (!live) q.globalCompositeOperation = 'multiply'; q.drawImage(pic, 0, 0, w, h); q.globalAlpha = 1; q.globalCompositeOperation = 'source-over'; }
    if (!live) { q.strokeStyle = 'rgba(90,84,70,0.34)'; q.lineWidth = 1; q.lineCap = 'round'; q.beginPath(); for (let k = 0; k < 16; k++) { const x0 = w * 0.52 + k * 9 + I.rnd(i * 7 + k) * 5, len = 26 + I.rnd(i * 3 + k + 0.5) * 34; q.moveTo(x0, h - 4); q.lineTo(x0 + len * 0.6, h - 4 - len); } q.stroke(); }   // the pencil's hatching
    else if (t.older) { q.fillStyle = 'rgba(232,223,198,0.35)'; q.fillRect(0, 0, w, h); } }
  q.restore();
  if (live || t.end) { q.lineWidth = big ? 4.5 : 3.5; q.strokeStyle = F.ink; q.strokeRect(0, 0, w, h); } else boardComicSketchBox(q, 0, 0, w, h, i * 31 + 5);
  // its number, top left
  { q.font = B.bigFont(big ? 34 : 24); const y = big ? 37 : 27;
    if (live) { q.lineWidth = 6; q.strokeStyle = F.ink; q.strokeText(no, 11, y); q.fillStyle = next ? '#ffffff' : F.cap.reel.bg; q.fillText(no, 11, y); }
    else if (t.end) { q.fillStyle = F.cap.reel.bg; q.fillText(no, 11, y); }
    else { q.lineWidth = 1.3; q.strokeStyle = B.pencil; q.strokeText(no, 11, y); } }
  // the title: a caption box across the foot of the panel, a little over its edge (yellow, black letters: a mission that can be flown; a pencil's box: one to come)
  if (t.end) { q.fillStyle = F.cap.quiet.fg; const f = boardComicFit(q, String(t.title || ''), B.capFont, 15, w - 22); q.fillText(String(t.title || ''), 11, h * 0.62); q.font = B.capFont(Math.max(10, f - 2)); q.fillStyle = F.cap.reel.bg; q.fillText(sub, 11, h * 0.62 + f + 5); }
  else { const s = String(t.title || ''), f = boardComicFit(q, s, B.capFont, big ? 19 : 14, w - 26), bw = q.measureText(s).width + 22, bh = f + 13, bx = -8, by = h - bh + 9, T = quiet ? F.cap.quiet : F.cap.reel;
    if (live) { q.fillStyle = 'rgba(0,0,0,0.55)'; q.fillRect(bx + 4, by + 4, bw, bh); q.fillStyle = T.bg; q.fillRect(bx, by, bw, bh); q.lineWidth = 3; q.strokeStyle = T.line; q.strokeRect(bx, by, bw, bh); q.fillStyle = T.fg; }
    else { q.fillStyle = B.sheet; q.fillRect(bx, by, bw, bh); boardComicSketchBox(q, bx, by, bw, bh, i * 17 + 3); q.fillStyle = '#6f695c'; }
    q.textBaseline = 'middle'; q.fillText(s, bx + 11, by + bh / 2 + 1); q.textBaseline = 'alphabetic'; }
  // its line: NEXT in a red burst, flown and the score on a slip of paper, TO COME lettered in pencil
  if (sub && !t.end) {
    if (next) { const bx = w - (big ? 44 : 30), by = big ? 34 : 24, r = big ? 40 : 27; I.burst(q, bx, by, r, 11, 0.2, B.red, null); q.save(); q.translate(bx, by); q.rotate(-0.12); q.font = B.bigFont(big ? 20 : 14); q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillStyle = '#ffffff'; q.fillText(sub.toUpperCase(), 0, 1); q.restore(); }
    else if (live) { q.font = '700 ' + (big ? 12 : 10) + 'px system-ui,-apple-system,"Segoe UI",sans-serif'; const tw = q.measureText(sub).width + 14, th = big ? 21 : 17, x = w - tw - 7, y = 8; q.fillStyle = 'rgba(0,0,0,0.5)'; q.fillRect(x + 3, y + 3, tw, th); q.fillStyle = INTROFILM.page; q.fillRect(x, y, tw, th); q.lineWidth = 2; q.strokeStyle = F.ink; q.strokeRect(x, y, tw, th); q.fillStyle = F.ink; q.textBaseline = 'middle'; q.fillText(sub, x + 7, y + th / 2 + 1); }
    else { q.save(); q.translate(w - 12, big ? 30 : 22); q.rotate(-0.07); q.font = B.capFont(big ? 18 : 13); q.textAlign = 'right'; q.textBaseline = 'middle'; q.fillStyle = '#7a7466'; q.fillText(sub.toUpperCase(), 0, 0); const tw = q.measureText(sub.toUpperCase()).width; q.strokeStyle = B.pencil; q.lineWidth = 1.2; q.beginPath(); q.moveTo(-tw - 3, 11); q.lineTo(2, 9); q.stroke(); q.restore(); }
  }
  q.restore();
}
// a heading: a banner (ink, a red shadow, paper letters), and a ruled ink line the row's width
function boardComicBanner(q, h) {
  const B = BOARDCOMIC, F = INTROFILM, s = String(h.label || (h.level + '   ' + h.name)).toUpperCase(), y = h.y - 4, bh = 23, sk = 8;
  q.save(); q.font = '800 14px system-ui,-apple-system,"Segoe UI",sans-serif'; if ('letterSpacing' in q) q.letterSpacing = '2px';
  const w = q.measureText(s).width + 30, x = h.x - 8, box = (dx, dy) => { q.beginPath(); q.moveTo(x + dx, y + dy); q.lineTo(x + w + sk + dx, y + dy); q.lineTo(x + w + dx, y + bh + dy); q.lineTo(x - sk + dx, y + bh + dy); q.closePath(); };
  q.strokeStyle = F.ink; q.lineWidth = 2; q.beginPath(); q.moveTo(x + w, h.y + 20); q.lineTo(h.x + Math.max(w + 20, h.rule || 200), h.y + 20); q.stroke();
  if (!h.older) { box(4, 4); q.fillStyle = B.red; q.fill(); } box(0, 0); q.fillStyle = h.older ? '#5f5a50' : F.ink; q.fill();
  q.fillStyle = F.page; q.textBaseline = 'middle'; q.textAlign = 'left'; q.fillText(s, x + 13, y + bh / 2 + 1); q.restore();
}
function boardComicDraw(q, lay) {
  const B = BOARDCOMIC, I = INTROART, F = INTROFILM, W = 1280, H = 720;
  q.fillStyle = F.page; q.fillRect(0, 0, W, H);
  { const g = q.createRadialGradient(W / 2, H / 2, 260, W / 2, H / 2, 800); g.addColorStop(0, 'rgba(150,110,50,0)'); g.addColorStop(1, 'rgba(150,110,50,0.3)'); q.fillStyle = g; q.fillRect(0, 0, W, H); }   // old paper: browner toward its edges
  I.dots(q, 760, 380, 520, 340, 11, 'rgba(170,120,50,0.2)', (u, v) => Math.max(0, (u + v - 1.05) * 1.5)); I.dots(q, 0, 0, 420, 240, 11, 'rgba(170,120,50,0.16)', (u, v) => Math.max(0, (1 - u - v) * 1.3));   // halftone in two corners
  q.lineWidth = 3; q.strokeStyle = F.ink; q.strokeRect(14, 12, W - 28, H - 24);
  // the page's name: the board's own word, in the film's big letters, a yellow bar and an ink rule under it
  { const s = String(typeof uiText === 'function' ? uiText('scr.room.board') : '').toUpperCase(); q.font = B.bigFont(34); q.textBaseline = 'alphabetic'; q.textAlign = 'left'; const w = q.measureText(s).width;
    q.fillStyle = F.cap.reel.bg; q.fillRect(36, 40, w + 22, 15); q.fillStyle = F.ink; q.fillText(s, 40, 50); q.fillRect(40, 58, w + 60, 4); q.fillRect(40, 65, w + 60, 1.5); }
  q.fillStyle = F.ink; q.fillRect(40, 650, W - 80, 2);
  lay.heads.forEach(h => boardComicBanner(q, h));
  lay.tiles.forEach((t, i) => { if (!boardComicLive(t)) boardComicPanel(q, t, i); }); lay.tiles.forEach((t, i) => { if (boardComicLive(t)) boardComicPanel(q, t, i); });   // the inked panels lie over the sketches
}
function boardComicCanvas(lay) {
  const B = BOARDCOMIC; if (!lay || !lay.tiles || !lay.heads || !boardComicOn() || typeof document === 'undefined' || typeof HTMLCanvasElement === 'undefined') return null;
  const ship = typeof OPENSTAGE === 'object' && OPENSTAGE.L && OPENSTAGE.L.ship ? 1 : 0;
  const sig = JSON.stringify([ship, lay.heads.map(h => [h.x, h.y, h.label, h.level, h.name, h.older, h.rule]), lay.tiles.map(t => [t.id, t.no, t.title, t.state, t.score, t.x, t.y, t.w, t.h, t.note, t.older, t.end, t.soon])]);
  if (B.can && B.sig === sig) return B.can;
  try {
    const c = B.can || document.createElement('canvas'); if (!(c instanceof HTMLCanvasElement)) return null;
    c.width = 1280 * B.k; c.height = 720 * B.k; const q = c.getContext('2d'); q.setTransform(B.k, 0, 0, B.k, 0, 0); boardComicDraw(q, lay); B.can = c; B.sig = sig; return c;
  } catch (e) { B.sig = ''; return null; }
}

// ---- on the board (src/briefscreendraw.js) ----
function boardComicMount(bs) {
  const B = BOARDCOMIC, s = bs && bs.s; if (!s || !s.textures || typeof s.textures.createCanvas !== 'function' || !s.add || typeof s.add.image !== 'function' || typeof bs.box.addAt !== 'function') return false;
  const can = boardComicCanvas(bs.L); if (!can) return false;
  const key = 'boardcomic' + (++B.n); let im = null;
  try { const tex = s.textures.createCanvas(key, can.width, can.height); tex.getContext().drawImage(can, 0, 0); tex.refresh(); im = s.add.image(0, 0, key).setOrigin(0, 0).setScale(1 / B.k); } catch (e) { return false; }
  bs.box.addAt(im, 0);
  bs.list.forEach(o => { if (o !== bs.g && o !== bs.say && o !== bs.foot) o.setVisible(false); });   // the page has the words: the old ones are put away
  bs.list.push(im);                                                                                // (it goes with the list when the briefing begins)
  const fam = '"Chalkboard SE","Comic Sans MS","Marker Felt","Chalkboard",cursive';
  if (bs.say && typeof bs.say.setFontFamily === 'function') bs.say.setFontFamily(fam).setFontStyle('bold').setColor('#a8231a');
  if (bs.foot && typeof bs.foot.setColor === 'function') bs.foot.setColor('#4f4a3f');
  bs.comic = { key, im }; return true;
}
function boardComicPaint(bs) {
  const B = BOARDCOMIC, g = bs.g, st = bs.st, HL = B.halo, breath = 0.5 + 0.5 * Math.sin(bs.clock * HL.rate), beat = 0.5 + 0.5 * Math.sin(bs.clock * 5);
  g.clear();
  bs.tiles.forEach((q, i) => {
    const t = q.t, look = bscrTileLook(st, t, bs.hover);
    if (t.state === 'next' && !t.older) for (let k = 0; k < HL.n; k++) g.lineStyle(HL.step, B.gold, HL.a * (1 - k / HL.n) * (0.35 + 0.65 * breath)).strokePoints(boardComicQuad(t, i, 5 + k * HL.step + 2 * breath), true, true);   // the one to pick: a gold halo that breathes
    if (look === 'lit') { const p = boardComicQuad(t, i, 6), a = boardComicTilt(t, i), x = t.x - 20 - 5 * beat, y = t.y + t.h / 2;
      g.lineStyle(6, B.redN, 0.85 + 0.15 * beat).strokePoints(p, true, true); g.lineStyle(2, 0x0d0d10, 1).strokePoints(boardComicQuad(t, i, 10), true, true);
      g.fillStyle(B.redN, 1).fillTriangle(x - 20, y - 14 + a * 60, x - 20, y + 14 + a * 60, x + 6, y + a * 60); g.lineStyle(2, 0x0d0d10, 1).strokeTriangle(x - 20, y - 14 + a * 60, x - 20, y + 14 + a * 60, x + 6, y + a * 60); }   // the cursor: a thick red frame and a pointer at its side
    else if (look === 'hot') g.lineStyle(4, B.redN, 0.9).strokePoints(boardComicQuad(t, i, 5), true, true);
  });
  bs.say.setText(st.say ? uiText(st.say.key, st.say.vars) : '');
}
function boardComicUnmount(bs) {
  const c = bs && bs.comic; if (!c) return; bs.comic = null;
  try { if (bs.s.textures.exists(c.key)) bs.s.textures.remove(c.key); } catch (e) { /* already gone */ }
}
