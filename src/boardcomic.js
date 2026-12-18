// ---------- THE MISSION BOARD AS A COMIC'S CONTENTS PAGE (Troy, 17 Dec 2026: "the mission board .. it looks cheap. what can we do?"; he picked the comic-book contents page) ----------
// A LOOK ONLY. The board's rules, keys, clicks and words are src/briefscreen.js and the hub's, untouched: this file only paints the same layout (bscrLayout: heads and tiles) another way.
// The page is the intro film's comic (src/introfilm.js: INTROFILM.page, ink, the yellow caption box and its font, INTROART's worlds, ships, rays, bursts and dots): old paper, each mission a drawn
// panel with a bold ink border, a little tilt and a small picture of its own, its title in a caption box. FLOWN: full colour. NEXT: full colour, a red burst with the word, and a gold halo that
// breathes. TO COME: a pencil sketch (grey, faint, a sketched border, hatching) with the words lettered on it. The three questions are banners. The cursor is a thick red frame and a red pointer.
// HOW: the whole page is painted ONCE into a canvas (boardComicCanvas, kept until the layout changes), shown as one picture under the board's own graphics; each frame only the halo and the
// cursor are drawn (boardComicPaint: a few lines). The opening's room shows the same canvas on its glass before the board comes up (src/openroom.js), so the two are one picture.
// SWITCH  BOARDCOMIC.on, ON. The address ?boardcomic=0 gives the board as it was (the dark glass, the plain tiles, the storyboard's small tiles). Where there is no canvas (a node test) it is the old board too.
//   boardComicLook()          the treatment, 0 to 3 (BOARDCOMIC.look; the address ?boardlook= wins)
//   boardComicOn()            the switch (the address wins)
//   boardComicTile()          the storyboard's bigger panels ({ w, h, gap, headGap }: src/m3story.js m3storyBoard asks), or null: off
//   boardComicCanvas(lay)     the page for a layout, painted once and kept; null: off, or no canvas here
//   boardComicMount(bs)       put the page into the board's container and hide the old words (src/briefscreendraw.js bscrMount); false: the old board
//   boardComicPaint(bs)       once a frame: the halo round the next mission, the cursor, the line that says why a mission is locked
//   boardComicUnmount(bs)     take the page's texture away
const BOARDCOMIC = {
  addr: 'boardcomic', on: true,
  look: 3,                                                   // THE TREATMENT (Troy, 17 Dec 2026, on the paper page: "i really like the new mission board.. but.. it doesnt fit the 'console' or display you'd see in a ship. keep the cartoon.. but can we integrate it better?"): 1 the comic ON THE DISPLAY'S GLASS, 2 a PRINTOUT held in the console's frame, 3 CARDS OF LIGHT; 0 the paper page as first made. HE PICKED 3 (17 Dec); the address ?boardlook=0..3 shows the others
  lift: { k: 1.04, up: 3, pad: 12 },                         // look 3, the card picked: it is drawn again over the page this much bigger, this many px higher (its colours whole: nothing is laid over the art); pad: px of the page round the card that go with it (its caption, the burst)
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
function boardComicLook() {
  try { const m = typeof location !== 'undefined' && location && /[?&]boardlook=([0-3])(?:[&#]|$)/.exec(String(location.search || '')); if (m) return +m[1]; } catch (e) { /* no address: the table's */ }
  return BOARDCOMIC.look | 0;
}
const boardComicTile = () => (boardComicOn() ? BOARDCOMIC.tile : null);
const boardComicLive = t => t.state === 'done' || t.state === 'passed' || t.state === 'next';
const boardComicTilt = (t, i, L) => ((L == null ? boardComicLook() : L) % 2 ? 0 : BOARDCOMIC.tilt[i % BOARDCOMIC.tilt.length] * (t.w < 250 ? 0.6 : 1));   // (straight on the display: looks 1 and 3)
// a panel's four corners on the page, grown by pad px all round (the halo and the cursor follow the panel's tilt)
function boardComicQuad(t, i, pad, L) {
  const a = boardComicTilt(t, i, L), c = Math.cos(a), s = Math.sin(a), cx = t.x + t.w / 2, cy = t.y + t.h / 2, hw = t.w / 2 + pad, hh = t.h / 2 + pad;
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
// a panel's picture, painted once and kept: grey 2 is the same with no colour (a card of light not yet lit); grey 1 is the pencil's (no colour, light for dark, so space is the paper and the things are graphite)
function boardComicPic(n, w, h, grey) {
  const B = BOARDCOMIC, key = [n, w, h, +grey || 0].join(), k = 2 * B.k; if (key in B.pic) return B.pic[key];
  let c = null;
  try {
    c = document.createElement('canvas'); c.width = Math.ceil(w * k); c.height = Math.ceil(h * k); const q = c.getContext('2d'), z = c.width / 640, keep = INTROART.camNow;
    INTROART.camNow = null; q.save(); q.scale(z, z); q.lineJoin = 'round'; B.pics[n % B.pics.length](q, c.height / z); q.restore(); INTROART.camNow = keep;
    if (grey) { q.globalCompositeOperation = 'saturation'; q.fillStyle = '#808080'; q.fillRect(0, 0, c.width, c.height); if (+grey === 1) { q.globalCompositeOperation = 'difference'; q.fillStyle = '#ffffff'; q.fillRect(0, 0, c.width, c.height); } q.globalCompositeOperation = 'source-over'; }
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
// one panel, on the page. L: the treatment (boardComicLook)
function boardComicPanel(q, t, i, L, full) {   // full: a card of light with its colours whole (no tint, no lines over the art): the copy the picked card is drawn from
  const B = BOARDCOMIC, I = INTROART, F = INTROFILM, w = t.w, h = t.h, live = boardComicLive(t), next = t.state === 'next' && !t.older, quiet = !!t.end || !!t.older, sub = boardComicSub(t), big = h >= 110, glass = L === 1, holo = L === 3;
  const no = String(t.no || t.id || ''), n = Math.max(0, (parseInt(t.no || t.n, 10) || i + 1) - 1), sheet = glass ? '#c6c0ad' : B.sheet, dash = d => { if (typeof q.setLineDash === 'function') q.setLineDash(d); };
  q.save(); q.translate(t.x + w / 2, t.y + h / 2); q.rotate(boardComicTilt(t, i, L)); q.translate(-w / 2, -h / 2); q.lineJoin = 'round'; q.textBaseline = 'alphabetic'; q.textAlign = 'left';
  // under it: a shadow on paper, the display's own light on glass
  if (holo || (glass && (live || t.end))) { q.save(); q.shadowColor = 'rgba(127,233,255,' + (holo ? (live ? 0.85 : 0.25) : 0.5) + ')'; q.shadowBlur = (holo && !live ? 8 : 16) * B.k; q.fillStyle = holo ? '#06121d' : '#000000'; q.fillRect(0, 0, w, h); q.restore(); }
  else if (live || t.end) { q.fillStyle = 'rgba(13,13,16,0.32)'; q.fillRect(6, 7, w, h); }
  q.save(); q.beginPath(); q.rect(0, 0, w, h); q.clip();
  if (t.end) { q.fillStyle = '#0b0b0e'; q.fillRect(0, 0, w, h); }
  else if (holo) { const pic = boardComicPic(n, w, h, live ? 0 : 2); q.fillStyle = '#06121d'; q.fillRect(0, 0, w, h);   // a card of light: the cartoon under a hologram's tint; one to come is a dim trace of it
    if (pic) { q.globalAlpha = live ? (full ? 1 : 0.94) : 0.5; q.drawImage(pic, 0, 0, w, h); q.globalAlpha = 1; }
    if (live) { if (!full) { q.fillStyle = 'rgba(40,170,235,0.2)'; q.fillRect(0, 0, w, h); } }
    else { q.globalCompositeOperation = 'multiply'; q.fillStyle = '#2aa8dc'; q.fillRect(0, 0, w, h); q.globalCompositeOperation = 'source-over'; q.fillStyle = 'rgba(4,10,18,0.5)'; q.fillRect(0, 0, w, h);
      q.fillStyle = 'rgba(127,233,255,0.1)'; for (let x = 22; x < w; x += 22) q.fillRect(x, 0, 1, h); for (let y = 22; y < h; y += 22) q.fillRect(0, y, w, 1); }
    if (!(live && full)) { q.fillStyle = 'rgba(170,244,255,' + (live ? 0.08 : 0.04) + ')'; for (let y = 0; y < h; y += 3) q.fillRect(0, y, w, 1); } }
  else { const pic = boardComicPic(n, w, h, live ? 0 : 1); q.fillStyle = live ? '#10141c' : sheet; q.fillRect(0, 0, w, h);
    if (pic) { q.globalAlpha = live ? 1 : 0.42; if (!live) q.globalCompositeOperation = 'multiply'; q.drawImage(pic, 0, 0, w, h); q.globalAlpha = 1; q.globalCompositeOperation = 'source-over'; }
    if (!live) { q.strokeStyle = 'rgba(90,84,70,0.34)'; q.lineWidth = 1; q.lineCap = 'round'; q.beginPath(); for (let k = 0; k < 16; k++) { const x0 = w * 0.52 + k * 9 + I.rnd(i * 7 + k) * 5, len = 26 + I.rnd(i * 3 + k + 0.5) * 34; q.moveTo(x0, h - 4); q.lineTo(x0 + len * 0.6, h - 4 - len); } q.stroke(); }   // the pencil's hatching
    else if (t.older) { q.fillStyle = 'rgba(232,223,198,0.35)'; q.fillRect(0, 0, w, h); }
    if (glass) { q.fillStyle = 'rgba(127,233,255,0.05)'; for (let y = 0; y < h; y += 4) q.fillRect(0, y, w, 1); } }   // the display's lines lie over the art too
  q.restore();
  if (holo) { q.lineWidth = live ? 2 : 1.2; q.strokeStyle = live ? '#9ff0ff' : 'rgba(127,233,255,0.42)'; if (!live) dash([7, 5]); q.strokeRect(0, 0, w, h); dash([]);
    if (live) { q.lineWidth = 3; q.beginPath(); [[0, 0, 1, 1], [w, 0, -1, 1], [w, h, -1, -1], [0, h, 1, -1]].forEach(([x, y, a, b]) => { q.moveTo(x + a * 16, y); q.lineTo(x, y); q.lineTo(x, y + b * 16); }); q.stroke(); } }
  else if (live || t.end) { q.lineWidth = big ? 4.5 : 3.5; q.strokeStyle = F.ink; q.strokeRect(0, 0, w, h); if (glass) { q.lineWidth = 2; q.strokeStyle = F.page; q.strokeRect(-3.5, -3.5, w + 7, h + 7); } }   // (on glass: a paper edge round the ink, as a comic's gutter)
  else boardComicSketchBox(q, 0, 0, w, h, i * 31 + 5);
  // its number, top left
  { q.font = B.bigFont(big ? 34 : 24); const y = big ? 37 : 27;
    if (live) { q.lineWidth = 6; q.strokeStyle = F.ink; q.strokeText(no, 11, y); q.fillStyle = next ? '#ffffff' : F.cap.reel.bg; q.fillText(no, 11, y); }
    else if (t.end) { q.fillStyle = F.cap.reel.bg; q.fillText(no, 11, y); }
    else { q.lineWidth = 1.3; q.strokeStyle = holo ? 'rgba(127,233,255,0.6)' : B.pencil; q.strokeText(no, 11, y); } }
  // the title: a caption box across the foot of the panel, a little over its edge (yellow, black letters: a mission that can be flown; a pencil's box: one to come)
  if (t.end) { q.fillStyle = F.cap.quiet.fg; const f = boardComicFit(q, String(t.title || ''), B.capFont, 15, w - 22); q.fillText(String(t.title || ''), 11, h * 0.62); q.font = B.capFont(Math.max(10, f - 2)); q.fillStyle = F.cap.reel.bg; q.fillText(sub, 11, h * 0.62 + f + 5); }
  else { const s = String(t.title || ''), f = boardComicFit(q, s, B.capFont, big ? 19 : 14, w - 26), bw = q.measureText(s).width + 22, bh = f + 13, bx = -8, by = h - bh + 9, T = quiet ? F.cap.quiet : F.cap.reel;
    if (live) { q.fillStyle = 'rgba(0,0,0,0.55)'; q.fillRect(bx + 4, by + 4, bw, bh); q.fillStyle = T.bg; q.fillRect(bx, by, bw, bh); q.lineWidth = 3; q.strokeStyle = T.line; q.strokeRect(bx, by, bw, bh); q.fillStyle = T.fg; }
    else if (holo) { q.fillStyle = 'rgba(6,18,29,0.92)'; q.fillRect(bx, by, bw, bh); q.lineWidth = 1.2; q.strokeStyle = 'rgba(127,233,255,0.45)'; dash([5, 4]); q.strokeRect(bx, by, bw, bh); dash([]); q.fillStyle = '#6fb6d2'; }
    else { q.fillStyle = sheet; q.fillRect(bx, by, bw, bh); boardComicSketchBox(q, bx, by, bw, bh, i * 17 + 3); q.fillStyle = '#6f695c'; }
    q.textBaseline = 'middle'; q.fillText(s, bx + 11, by + bh / 2 + 1); q.textBaseline = 'alphabetic'; }
  // its line: NEXT in a red burst, flown and the score on a slip, TO COME lettered in pencil (as a display's dim label on a card of light)
  if (sub && !t.end) {
    if (next) { const bx = w - (big ? 44 : 30), by = big ? 34 : 24, r = big ? 40 : 27; I.burst(q, bx, by, r, 11, 0.2, B.red, null); q.save(); q.translate(bx, by); q.rotate(-0.12); q.font = B.bigFont(big ? 20 : 14); q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillStyle = '#ffffff'; q.fillText(sub.toUpperCase(), 0, 1); q.restore(); }
    else if (live) { q.font = '700 ' + (big ? 12 : 10) + 'px ' + (L === 1 || holo ? 'ui-monospace,Menlo,monospace' : 'system-ui,-apple-system,"Segoe UI",sans-serif'); const tw = q.measureText(sub).width + 14, th = big ? 21 : 17, x = w - tw - 7, y = 8; q.fillStyle = 'rgba(0,0,0,0.5)'; q.fillRect(x + 3, y + 3, tw, th); q.fillStyle = INTROFILM.page; q.fillRect(x, y, tw, th); q.lineWidth = 2; q.strokeStyle = F.ink; q.strokeRect(x, y, tw, th); q.fillStyle = F.ink; q.textBaseline = 'middle'; q.fillText(sub, x + 7, y + th / 2 + 1); }
    else if (holo) { q.font = '700 ' + (big ? 12 : 10) + 'px ui-monospace,Menlo,monospace'; q.textAlign = 'right'; q.textBaseline = 'middle'; q.fillStyle = '#6fb6d2'; q.fillText(sub.toUpperCase(), w - 10, big ? 20 : 15); q.textAlign = 'left'; }
    else { q.save(); q.translate(w - 12, big ? 30 : 22); q.rotate(-0.07); q.font = B.capFont(big ? 18 : 13); q.textAlign = 'right'; q.textBaseline = 'middle'; q.fillStyle = '#7a7466'; q.fillText(sub.toUpperCase(), 0, 0); const tw = q.measureText(sub.toUpperCase()).width; q.strokeStyle = B.pencil; q.lineWidth = 1.2; q.beginPath(); q.moveTo(-tw - 3, 11); q.lineTo(2, 9); q.stroke(); q.restore(); }
  }
  q.restore();
}
// a heading. On paper: a banner (ink, a red shadow, paper letters) and a ruled ink line the row's width. On the display: a console's header strip (a dark bar, a cyan tab, the board's small capitals, a thin line)
function boardComicBanner(q, h, L) {
  const B = BOARDCOMIC, F = INTROFILM, s = String(h.label || (h.level + '   ' + h.name)).toUpperCase();
  q.save(); q.textBaseline = 'middle'; q.textAlign = 'left';
  if (L === 1 || L === 3) { q.font = '700 13px ui-monospace,Menlo,monospace'; if ('letterSpacing' in q) q.letterSpacing = '2px'; const w = q.measureText(s).width + 28, x = h.x, y = h.y - 3, bh = 21;
    q.fillStyle = 'rgba(42,88,115,0.9)'; q.fillRect(x + w, y + bh - 1, Math.max(20, (h.rule || 200) - w), 1); q.fillStyle = '#0b2236'; q.fillRect(x, y, w, bh); q.fillStyle = h.older ? '#4d7a96' : '#7fe9ff'; q.fillRect(x, y, 4, bh); q.fillStyle = h.older ? '#8a93a0' : '#bfefff'; q.fillText(s, x + 14, y + bh / 2 + 1); q.restore(); return; }
  const y = h.y - 4, bh = 23, sk = 8; q.font = '800 14px system-ui,-apple-system,"Segoe UI",sans-serif'; if ('letterSpacing' in q) q.letterSpacing = '2px';
  const w = q.measureText(s).width + 30, x = h.x - 8, box = (dx, dy) => { q.beginPath(); q.moveTo(x + dx, y + dy); q.lineTo(x + w + sk + dx, y + dy); q.lineTo(x + w + dx, y + bh + dy); q.lineTo(x - sk + dx, y + bh + dy); q.closePath(); };
  q.strokeStyle = F.ink; q.lineWidth = 2; q.beginPath(); q.moveTo(x + w, h.y + 20); q.lineTo(h.x + Math.max(w + 20, h.rule || 200), h.y + 20); q.stroke();
  if (!h.older) { box(4, 4); q.fillStyle = B.red; q.fill(); } box(0, 0); q.fillStyle = h.older ? '#5f5a50' : F.ink; q.fill();
  q.fillStyle = F.page; q.fillText(s, x + 13, y + bh / 2 + 1); q.restore();
}
// old paper in a box: browner toward its edges, halftone in two corners
function boardComicPaper(q, x, y, w, h) {
  const I = INTROART, F = INTROFILM; q.save(); q.beginPath(); q.rect(x, y, w, h); q.clip(); q.fillStyle = F.page; q.fillRect(x, y, w, h);
  { const g = q.createRadialGradient(x + w / 2, y + h / 2, w * 0.2, x + w / 2, y + h / 2, w * 0.62); g.addColorStop(0, 'rgba(150,110,50,0)'); g.addColorStop(1, 'rgba(150,110,50,0.3)'); q.fillStyle = g; q.fillRect(x, y, w, h); }
  I.dots(q, x + w * 0.6, y + h * 0.52, w * 0.4, h * 0.48, 11, 'rgba(170,120,50,0.2)', (u, v) => Math.max(0, (u + v - 1.05) * 1.5)); I.dots(q, x, y, w * 0.33, h * 0.34, 11, 'rgba(170,120,50,0.16)', (u, v) => Math.max(0, (1 - u - v) * 1.3)); q.restore();
}
// the display's own glass: the board's dark ground, its panel between two rules, the heading in the console's letters with its short rule (the same as src/briefscreendraw.js and the wall pages)
function boardComicGlass(q) {
  const W = 1280; q.fillStyle = '#040a12'; q.fillRect(0, 0, W, 720); q.fillStyle = '#07131f'; q.fillRect(0, 64, W, 586); q.fillStyle = 'rgba(42,88,115,0.9)'; q.fillRect(0, 63.5, W, 1.2); q.fillRect(0, 649.5, W, 1.2);
  q.fillStyle = '#7fe9ff'; q.font = '700 15px ui-monospace,Menlo,monospace'; q.textBaseline = 'top'; q.textAlign = 'left'; q.fillText(String(typeof uiText === 'function' ? uiText('scr.room.board') : '').toUpperCase(), 40, 23); q.fillStyle = 'rgba(127,233,255,0.5)'; q.fillRect(40, 53, 80, 2);
  const g = q.createRadialGradient(W / 2, 357, 60, W / 2, 357, 640); g.addColorStop(0, 'rgba(42,214,200,0.1)'); g.addColorStop(1, 'rgba(42,214,200,0)'); q.fillStyle = g; q.fillRect(0, 64, W, 586);
}
// L (boardComicLook): 0 the paper page, the whole screen; 1 the comic on the display's glass; 2 a printout held in the console's frame; 3 cards of light
function boardComicDraw(q, lay, L, full) {
  const B = BOARDCOMIC, I = INTROART, F = INTROFILM, W = 1280, H = 720; if (L == null) L = boardComicLook();
  if (L === 0) { boardComicPaper(q, 0, 0, W, H); q.lineWidth = 3; q.strokeStyle = F.ink; q.strokeRect(14, 12, W - 28, H - 24);
    // the page's name: the board's own word, in the film's big letters, a yellow bar and an ink rule under it
    const s = String(typeof uiText === 'function' ? uiText('scr.room.board') : '').toUpperCase(); q.font = B.bigFont(34); q.textBaseline = 'alphabetic'; q.textAlign = 'left'; const w = q.measureText(s).width;
    q.fillStyle = F.cap.reel.bg; q.fillRect(36, 40, w + 22, 15); q.fillStyle = F.ink; q.fillText(s, 40, 50); q.fillRect(40, 58, w + 60, 4); q.fillRect(40, 65, w + 60, 1.5); q.fillRect(40, 650, W - 80, 2); }
  else { boardComicGlass(q);
    if (L === 1) { q.fillStyle = 'rgba(127,233,255,0.035)'; for (let y = 66; y < 650; y += 4) q.fillRect(0, y, W, 1);   // the display's lines, a thin frame and corner brackets
      q.lineWidth = 1; q.strokeStyle = 'rgba(127,233,255,0.28)'; q.strokeRect(24.5, 78.5, W - 49, 558); q.lineWidth = 2.5; q.strokeStyle = '#7fe9ff'; q.beginPath(); [[24, 78, 1, 1], [W - 24, 78, -1, 1], [W - 24, 637, -1, -1], [24, 637, 1, -1]].forEach(([x, y, a, b]) => { q.moveTo(x + a * 26, y); q.lineTo(x, y); q.lineTo(x, y + b * 26); }); q.stroke(); }
    if (L === 3) { q.fillStyle = 'rgba(127,233,255,0.12)'; for (let y = 84; y < 640; y += 32) for (let x = 32; x < W; x += 32) q.fillRect(x, y, 1.5, 1.5); }   // a grid of points the cards float over
    if (L === 2) { const xs = lay.tiles.map(t => t.x).concat(lay.heads.map(h => h.x)), x0 = Math.max(30, Math.min.apply(null, xs) - 46), x1 = Math.min(W - 30, Math.max.apply(null, lay.tiles.map(t => t.x + t.w)) + 46), y0 = Math.max(74, Math.min.apply(null, lay.heads.map(h => h.y)) - 24), y1 = Math.min(642, Math.max.apply(null, lay.tiles.map(t => t.y + t.h)) + 26), b = 16;
      // the console's frame: a bezel with a screw at each corner, a dark lip, the printout in it lit by the screen's blue light
      q.fillStyle = '#0d2a33'; q.fillRect(x0 - b, y0 - b * 0.6, x1 - x0 + 2 * b, y1 - y0 + 1.2 * b); q.lineWidth = 1.2; q.strokeStyle = 'rgba(127,233,255,0.55)'; q.strokeRect(x0 - b, y0 - b * 0.6, x1 - x0 + 2 * b, y1 - y0 + 1.2 * b); q.fillStyle = '#02060a'; q.fillRect(x0 - 4, y0 - 3, x1 - x0 + 8, y1 - y0 + 6);
      boardComicPaper(q, x0, y0, x1 - x0, y1 - y0);
      { q.save(); q.beginPath(); q.rect(x0, y0, x1 - x0, y1 - y0); q.clip(); q.fillStyle = 'rgba(70,170,230,0.1)'; q.fillRect(x0, y0, x1 - x0, y1 - y0); const g = q.createLinearGradient(0, y0, 0, y0 + 150); g.addColorStop(0, 'rgba(140,230,255,0.22)'); g.addColorStop(1, 'rgba(140,230,255,0)'); q.fillStyle = g; q.fillRect(x0, y0, x1 - x0, 150);
        const v = q.createRadialGradient((x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) * 0.3, (x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) * 0.62); v.addColorStop(0, 'rgba(4,10,18,0)'); v.addColorStop(1, 'rgba(4,10,18,0.42)'); q.fillStyle = v; q.fillRect(x0, y0, x1 - x0, y1 - y0); q.restore(); }
      [[x0 - b / 2, y0 + 8], [x1 + b / 2, y0 + 8], [x0 - b / 2, y1 - 8], [x1 + b / 2, y1 - 8]].forEach(([x, y], k) => { I.disc(q, x, y, 4.5, '#5d7f8e', 1.2); q.strokeStyle = '#0a1a22'; q.lineWidth = 1.4; q.beginPath(); q.moveTo(x - 3 * Math.cos(k * 1.3), y - 3 * Math.sin(k * 1.3)); q.lineTo(x + 3 * Math.cos(k * 1.3), y + 3 * Math.sin(k * 1.3)); q.stroke(); });
      [['#6dff9c', 1172], ['#ffd37a', 1196], ['#7fe9ff', 1220]].forEach(([c, x]) => { q.save(); q.shadowColor = c; q.shadowBlur = 8 * B.k; I.disc(q, x, 36, 4.5, c, 0); q.restore(); });   // three status lights on the header bar
      q.fillStyle = 'rgba(127,233,255,0.5)'; q.fillRect(1100, 35, 52, 2); }
  }
  lay.heads.forEach(h => boardComicBanner(q, h, L));
  lay.tiles.forEach((t, i) => { if (!boardComicLive(t)) boardComicPanel(q, t, i, L, full); }); lay.tiles.forEach((t, i) => { if (boardComicLive(t)) boardComicPanel(q, t, i, L, full); });   // the inked panels lie over the sketches
}
function boardComicCanvas(lay) {
  const B = BOARDCOMIC; if (!lay || !lay.tiles || !lay.heads || !boardComicOn() || typeof document === 'undefined' || typeof HTMLCanvasElement === 'undefined') return null;
  const ship = typeof OPENSTAGE === 'object' && OPENSTAGE.L && OPENSTAGE.L.ship ? 1 : 0, L = boardComicLook();
  const sig = JSON.stringify([L, ship, lay.heads.map(h => [h.x, h.y, h.label, h.level, h.name, h.older, h.rule]), lay.tiles.map(t => [t.id, t.no, t.title, t.state, t.score, t.x, t.y, t.w, t.h, t.note, t.older, t.end, t.soon])]);
  if (B.can && B.sig === sig) return B.can;
  try {
    const c = B.can || document.createElement('canvas'); if (!(c instanceof HTMLCanvasElement)) return null;
    c.width = 1280 * B.k; c.height = 720 * B.k; const q = c.getContext('2d'); q.setTransform(B.k, 0, 0, B.k, 0, 0); boardComicDraw(q, lay, L); B.can = c; B.sig = sig; return c;
  } catch (e) { B.sig = ''; return null; }
}

// ---- on the board (src/briefscreendraw.js) ----
function boardComicMount(bs) {
  const B = BOARDCOMIC, s = bs && bs.s; if (!s || !s.textures || typeof s.textures.createCanvas !== 'function' || !s.add || typeof s.add.image !== 'function' || typeof bs.box.addAt !== 'function') return false;
  const can = boardComicCanvas(bs.L); if (!can) return false;
  const key = 'boardcomic' + (++B.n), L = boardComicLook(); let im = null;
  try { const tex = s.textures.createCanvas(key, can.width, can.height); tex.getContext().drawImage(can, 0, 0); tex.refresh(); im = s.add.image(0, 0, key).setOrigin(0, 0).setScale(1 / B.k); } catch (e) { return false; }
  bs.box.addAt(im, 0);
  bs.list.forEach(o => { if (o !== bs.g && o !== bs.say && o !== bs.foot) o.setVisible(false); });   // the page has the words: the old ones are put away
  bs.list.push(im);                                                                                // (it goes with the list when the briefing begins)
  if (L === 0) { const fam = '"Chalkboard SE","Comic Sans MS","Marker Felt","Chalkboard",cursive';   // (on the display the foot's two lines stay the console's own)
    if (bs.say && typeof bs.say.setFontFamily === 'function') bs.say.setFontFamily(fam).setFontStyle('bold').setColor('#a8231a');
    if (bs.foot && typeof bs.foot.setColor === 'function') bs.foot.setColor('#4f4a3f'); }
  let lift = null, g2 = null;   // look 3: the picked card's own copy of the page (cropped to the card, a little bigger) and the graphics that lie over it
  if (L === 3) { try { const t2 = s.textures.createCanvas(key + 'b', can.width, can.height), q2 = t2.getContext(); q2.setTransform(B.k, 0, 0, B.k, 0, 0); boardComicDraw(q2, bs.L, L, true); q2.setTransform(1, 0, 0, 1, 0, 0); t2.refresh();   // (the same page with the cartoon's colours whole)
    lift = s.add.image(0, 0, key + 'b').setOrigin(0, 0).setVisible(false); g2 = s.add.graphics(); bs.box.add([lift, g2]); bs.list.push(lift, g2); } catch (e) { lift = null; g2 = null; } }
  bs.comic = { key, im, look: L, lift, g2 }; return true;
}
function boardComicPaint(bs) {
  const B = BOARDCOMIC, g = bs.g, st = bs.st, HL = B.halo, C = bs.comic, L = C.look | 0, paper = L === 0 || L === 2, col = paper ? B.redN : 0x7fe9ff, breath = 0.5 + 0.5 * Math.sin(bs.clock * HL.rate), beat = 0.5 + 0.5 * Math.sin(bs.clock * 5);
  const halo = (gg, quad) => { for (let k = 0; k < HL.n; k++) gg.lineStyle(HL.step, B.gold, HL.a * (1 - k / HL.n) * (0.35 + 0.65 * breath)).strokePoints(quad(5 + k * HL.step + 2 * breath), true, true); };   // the one to pick: a gold halo that breathes
  const point = (gg, x, y) => { gg.fillStyle(col, 1).fillTriangle(x - 20, y - 14, x - 20, y + 14, x + 6, y); gg.lineStyle(2, 0x0d0d10, 1).strokeTriangle(x - 20, y - 14, x - 20, y + 14, x + 6, y); };
  g.clear(); if (C.g2) C.g2.clear(); let up = false;
  bs.tiles.forEach((q, i) => {
    const t = q.t, look = bscrTileLook(st, t, bs.hover), next = t.state === 'next' && !t.older;
    if (look === 'lit' && C.lift && C.g2) {   // CARDS OF LIGHT, the one picked: it LIFTS (its own picture again, a little bigger and higher, a shadow under it) and its edge glows; nothing is laid over its art
      const K = B.lift, S = K.k, cx = t.x + t.w / 2, cy = t.y + t.h / 2, hw = t.w / 2 * S, hh = t.h / 2 * S, y0 = cy - K.up, quad = pad => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => ({ x: cx + a * (hw + pad), y: y0 + b * (hh + pad) }));
      g.fillStyle(0x000000, 0.5).fillRect(cx - hw + 7, y0 - hh + 12, 2 * hw, 2 * hh);
      C.lift.setCrop((t.x - K.pad) * B.k, (t.y - K.pad) * B.k, (t.w + 2 * K.pad) * B.k, (t.h + 2 * K.pad) * B.k).setScale(S / B.k).setPosition(cx * (1 - S), cy * (1 - S) - K.up).setVisible(true); up = true;
      if (next) halo(C.g2, quad);
      C.g2.lineStyle(9, col, 0.16 + 0.08 * beat).strokePoints(quad(7), true, true); C.g2.lineStyle(3, 0xcff8ff, 0.85 + 0.15 * beat).strokePoints(quad(2), true, true);
      point(C.g2, cx - hw - 20 - 5 * beat, y0); return; }
    if (next) halo(g, pad => boardComicQuad(t, i, pad, L));
    if (look === 'lit') { const a = boardComicTilt(t, i, L);   // the cursor: a thick frame and a pointer at its side
      g.lineStyle(paper ? 6 : 4, col, 0.85 + 0.15 * beat).strokePoints(boardComicQuad(t, i, paper ? 6 : 7, L), true, true);
      if (paper) g.lineStyle(2, 0x0d0d10, 1).strokePoints(boardComicQuad(t, i, 10, L), true, true); else g.lineStyle(1, 0xffd37a, 0.5 * beat).strokePoints(boardComicQuad(t, i, 12, L), true, true);
      point(g, t.x - 20 - 5 * beat, t.y + t.h / 2 + a * 60); }
    else if (look === 'hot') g.lineStyle(paper ? 4 : 2.5, col, 0.9).strokePoints(boardComicQuad(t, i, 5, L), true, true);
  });
  if (C.lift && !up) C.lift.setVisible(false);
  bs.say.setText(st.say ? uiText(st.say.key, st.say.vars) : '');
}
function boardComicUnmount(bs) {
  const c = bs && bs.comic; if (!c) return; bs.comic = null;
  try { [c.key, c.key + 'b'].forEach(k => { if (bs.s.textures.exists(k)) bs.s.textures.remove(k); }); } catch (e) { /* already gone */ }
}
