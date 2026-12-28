// ---------- RADIO AS COMIC PANELS (look mock 4; Troy kept it, 28 Dec 2026) ----------
// A line of a radio scene (src/m1scene.js) stood in a dark band: a small framed portrait (src/avatarboxdraw.js), the name, the role, the words. Now whoever speaks gets a COMIC PANEL in the
// intro film's style and a SPEECH BUBBLE that points at their ship:
//   THE PANEL    a tilted panel on a cream frame with an ink line and a hard shadow: the speaker's own colour, pale rays, halftone dots, the portrait (a voice with no face: the colour alone);
//                the NAME in a yellow caption box across its top left corner, the ROLE in a small cream one at its foot
//   THE BUBBLE   cream, round, an ink line; the same words, typed at the voice's rate as before; its tail points at the ship that speaks, a dotted line runs on to the ship,
//                and the ship wears a pulsing ring and two arcs in the speaker's colour (a ship out of the picture: the tail points its way and nothing more)
// IT STANDS WHERE THE BAND STOOD: the old band's rectangle is still laid out by the scene and the avatar box (at the foot over his bars, between the side panels, low in a cinematic), and the panel and
// the bubble are placed on it, so every rule of where the words may be is kept. The old band, name, words, portrait and role are not drawn while this is on (they are kept off the cameras, not changed:
// the scene still reads and writes them), and the scene's own ring and icons are left out (m1sceneMarks asks lookRadioOwns).
// THE WORDS ARE NO LARGER: LOOKRADIO.bubble.font is 18 px against the band's 21.
// PICTURE ONLY: the scene's line, its clock and the speaker's ship are read; nothing is written to the scene's rules or the battle. The panel is painted once a line and the bubble when another
// letter is up; per frame only two images are placed and one Graphics is drawn (the tail, the dots, the ring).
// Switch: campFeatureOn('lookradio') (src/feat_lookradio.js), ?lookradio=0; off in the node harness. Off, or no page to paint on: the band as it was.
//   lookRadioLayout(band, bw, bh, W_)       PURE: where the panel and the bubble go for the band's rectangle { x, y, w, h } (its middle) and a bubble bw by bh: { px, py, bx, by, tx, ty, rect }
//   lookRadioWrapW(bandW)                   PURE: the most room the bubble's words have for a band that wide
//   lookRadioCount(len, shown, full)        PURE: how many letters of a text `len` long are up when the avatar box has `shown` of its `full` up (shown < 0: none; no box: all)
//   lookRadioTail(tx, ty, sx, sy)           PURE: the tail from its root toward the ship: { ang, x, y } (its tip)
//   lookRadioIn(ms)                         PURE: the scale a panel comes in with, ms after its line began
//   lookRadioOwns(S)                        is the line on stage drawn by this file now;  lookRadioRect(S): the card's rectangle { x, y, w, h } while it is up, else null
//   lookRadioFrame(scene, S, dt)            every frame of a radio scene (src/m1scene.js);  lookRadioDrop(S): the scene is over (src/avatarboxdraw.js avbDestroy)
const LOOKRADIO = {
  panel: { w: 128, h: 150, rot: -0.035, frame: 5, line: 4, shadow: 7, rays: 14, rayA: 0.22, dot: 7, dotCol: 'rgba(0,0,0,0.22)', mx: 30, my: 36 },   // mx, my: the room round the panel on its canvas (the caption and the tilt reach out of it)
  cap: { size: 19, h: 32, pad: 13, dx: -14, dy: -18, rot: -0.06, role: 11, roleRot: 0.03 },
  bubble: { font: 18, row: 25, wrapMax: 400, wrapMin: 200, padX: 20, base: 34, extra: 28, r: 22, gap: 34, dy: 6, line: 3, shadow: 6, texW: 470, texH: 230, m: 3 },
  tail: { at: 40, a: 14, b: 16, len: 46 },
  ship: { dot: 3, gap: 6, dashA: 0.55, clear: 34, ring: 26, grow: 16, rate: 1.6, arcs: [7, 13], most: 60 },
  inMs: 180, depth: 61.4, edge: 24, top: 30, tex: 'lookradio'
};
function lookRadioWrapW(bandW) { const B = LOOKRADIO.bubble, P = LOOKRADIO.panel; return Math.max(B.wrapMin, Math.min(B.wrapMax, (+bandW || 0) - P.w - B.gap - B.padX * 2)); }
function lookRadioLayout(band, bw, bh, W_) {
  const P = LOOKRADIO.panel, B = LOOKRADIO.bubble, K = LOOKRADIO, total = P.w + B.gap + bw, wide = W_ > 0 ? W_ : 1280;
  const px = Math.round(Math.max(K.edge, Math.min(wide - total - K.edge, band.x - total / 2))), foot = band.y + band.h / 2, py = Math.round(Math.max(K.top, foot - P.h)), bx = px + P.w + B.gap;
  const by = Math.round(Math.max(K.top, bh <= band.h ? band.y - bh / 2 : foot - bh)); // THE BUBBLE IS INSIDE THE BAND'S RECTANGLE (in its middle; a bubble taller than the band stands on the band's foot): the page's hint and pointers stand just over the band and covered the words (a browser pass, 28 Dec 2026)
  const x0 = px + Math.min(0, K.cap.dx), y0 = Math.min(py + K.cap.dy, by), x1 = bx + bw + B.shadow, y1 = Math.max(py + P.h, by + bh + B.shadow);
  return { px, py, bx, by, tx: bx + K.tail.at, ty: by, rect: { x: (x0 + x1) / 2, y: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0 } }; // rect: all of the card (the panel with its caption, the bubble), its middle and size
}
const lookRadioCount = (len, shown, full) => full > 0 ? (shown < 0 ? 0 : Math.min(len, Math.round(len * Math.min(1, shown / full)))) : len;
function lookRadioTail(tx, ty, sx, sy) { const ang = Math.atan2(sy - ty, sx - tx), L = LOOKRADIO.tail.len; return { ang, x: tx + Math.cos(ang) * L, y: ty + Math.sin(ang) * L }; }
const lookRadioIn = ms => { const q = ms / LOOKRADIO.inMs; return !(q >= 0) ? 0.86 : q < 1 ? 0.86 + 0.2 * Math.sin(q * Math.PI * 0.9) : 1; };
const lookRadioOwns = S => !!(S && S.lk && S.lk.on === true);
const lookRadioRect = S => (lookRadioOwns(S) && S.lk.rect) || null; // the card's rectangle while it is up: the page HUD keeps its pills, its hint and its note clear of THIS, not of the band alone (src/camppagehud.js campPageHudTalkRect)
function lookRadioTex(scene, key, w, h) { // a canvas texture of the game, made once (the scene object and its textures live on across a restart)
  const T = scene && scene.textures; if (!T || typeof T.createCanvas !== 'function') return null;
  let tex = null; try { tex = typeof T.exists === 'function' && T.exists(key) ? T.get(key) : T.createCanvas(key, w, h); } catch (e) { tex = null; }
  const ctx = tex && typeof tex.getContext === 'function' ? tex.getContext() : null;
  return ctx && typeof ctx.fillRect === 'function' && typeof ctx.measureText === 'function' ? { tex, ctx, w, h } : null;
}
function lookRadioPaintPanel(T, who, role, col, face) {
  const P = LOOKRADIO.panel, Cp = LOOKRADIO.cap, K = LOOKCOMIC, x = T.ctx, pw = P.w, ph = P.h;
  x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, T.w, T.h);
  x.save(); x.translate(P.mx + pw / 2, P.my + ph / 2); x.rotate(P.rot); x.translate(-pw / 2, -ph / 2);
  x.fillStyle = 'rgba(0,0,0,0.5)'; x.fillRect(P.shadow, P.shadow, pw, ph); x.fillStyle = K.paper; x.fillRect(-P.frame, -P.frame, pw + P.frame * 2, ph + P.frame * 2);
  x.save(); x.beginPath(); x.rect(0, 0, pw, ph); x.clip(); x.fillStyle = col; x.fillRect(0, 0, pw, ph);
  x.fillStyle = 'rgba(255,255,255,' + P.rayA + ')'; for (let i = 0; i < P.rays; i++) { const a = i / P.rays * Math.PI * 2; x.beginPath(); x.moveTo(pw / 2, ph * 0.42); x.arc(pw / 2, ph * 0.42, 200, a, a + 0.14); x.closePath(); x.fill(); }
  lookComicDots(x, 0, 0, pw, ph, P.dot, P.dotCol, (u, v) => u * 0.7 + v * 0.6);
  if (face) x.drawImage(face, -6, 2, pw + 12, (pw + 12) * face.height / face.width);
  x.restore(); x.lineWidth = P.line; x.strokeStyle = K.ink; x.strokeRect(0, 0, pw, ph);
  // the name: the film's yellow caption, across the top left corner
  x.save(); x.translate(Cp.dx, Cp.dy); x.rotate(Cp.rot); x.font = lookComicFont(Cp.size, 700, true); const cw = x.measureText(who).width + Cp.pad * 2;
  x.fillStyle = 'rgba(0,0,0,0.55)'; x.fillRect(4, 4, cw, Cp.h); x.fillStyle = K.cap; x.fillRect(0, 0, cw, Cp.h); x.lineWidth = 3; x.strokeStyle = K.ink; x.strokeRect(0, 0, cw, Cp.h); x.fillStyle = '#111'; x.textBaseline = 'middle'; x.textAlign = 'left'; x.fillText(who, Cp.pad, Cp.h / 2 + 1); x.restore();
  if (role) lookComicCap(x, -8, ph - Cp.role * 1.7 + 6, role, Cp.role, Cp.roleRot, K.paper); // the role: a small cream caption at the panel's foot
  x.restore();
}
function lookRadioPaintBubble(T, L, n) { // the bubble, its words up to the n-th letter
  const B = LOOKRADIO.bubble, K = LOOKCOMIC, Tl = LOOKRADIO.tail, x = T.ctx, m = B.m;
  x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, T.w, T.h);
  x.fillStyle = 'rgba(0,0,0,0.45)'; lookComicRR(x, m + B.shadow, m + B.shadow, L.bw, L.bh, B.r); x.fill();
  lookComicRR(x, m, m, L.bw, L.bh, B.r); x.fillStyle = K.paper; x.fill(); x.lineWidth = B.line; x.strokeStyle = K.ink; x.stroke();
  if (L.tail) { x.beginPath(); x.moveTo(m + Tl.at - Tl.a + 2, m + 0.5); x.lineTo(m + Tl.at + Tl.b - 2, m + 0.5); x.strokeStyle = K.paper; x.lineWidth = B.line + 1.5; x.stroke(); } // the tail (drawn under this picture) joins the bubble: no ink line across its root
  x.fillStyle = K.text; x.font = lookComicFont(B.font, 600, false); x.textBaseline = 'alphabetic'; x.textAlign = 'left';
  let used = 0; for (let i = 0; i < L.rows.length; i++) { const row = L.rows[i], part = row.slice(0, Math.max(0, n - used)); used += row.length + 1; if (part) x.fillText(part, m + B.padX, m + B.base + i * B.row); }
}
function lookRadioHide(scene, o, hide) { // an old piece is kept off every camera, and given back as it was (src/camzoom.js sorts each object onto one camera with the same number: an object it has not sorted yet waits a frame)
  if (!o || o.active === false) return;
  if (hide) { if (o._lkHid === true || (scene._cz && !o._cz)) return; o._lkWas = o.cameraFilter | 0; o.cameraFilter = -1; o._lkHid = true; }
  else if (o._lkHid === true) { o.cameraFilter = o._lkWas | 0; o._lkHid = false; }
}
function lookRadioOld(scene, S, hide) { const A = S.av; [S.band, S.name, S.txt, A && A.img, A && A.role, A && A.g].forEach(o => lookRadioHide(scene, o, hide)); }
function lookRadioQuiet(scene, S) { // nothing of it on the screen, and the band as it was
  const V = S && S.lk; if (!V || !V.on) return; V.on = false;
  [V.pimg, V.bimg].forEach(o => { if (o && o.active !== false && o.setVisible) o.setVisible(false); }); if (V.g && V.g.active !== false) { V.g.clear(); V.g.setVisible(false); }
  lookRadioOld(scene, S, false);
}
function lookRadioDrop(S) {
  const V = S && S.lk; if (!V) return;
  [V.pimg, V.bimg, V.g].forEach(o => { try { if (o && o.active !== false && typeof o.destroy === 'function') o.destroy(); } catch (e) { /* it went with its scene */ } });
  [S.band, S.name, S.txt].forEach(o => { if (o && o._lkHid === true) { try { o.cameraFilter = o._lkWas | 0; } catch (e) { /* gone */ } o._lkHid = false; } });
  S.lk = null;
}
function lookRadioMake(scene, S) {
  const P = LOOKRADIO.panel, B = LOOKRADIO.bubble, K = LOOKRADIO;
  const pt = lookRadioTex(scene, K.tex + '-panel', P.w + P.mx * 2, P.h + P.my * 2), bt = lookRadioTex(scene, K.tex + '-bubble', B.texW, B.texH);
  if (!pt || !bt || !scene.add || typeof scene.add.image !== 'function' || typeof scene.add.graphics !== 'function') return null;
  const g = scene.add.graphics().setScrollFactor(0).setDepth(K.depth - 0.1), pimg = scene.add.image(0, 0, K.tex + '-panel').setScrollFactor(0).setDepth(K.depth), bimg = scene.add.image(0, 0, K.tex + '-bubble').setScrollFactor(0).setDepth(K.depth);
  return { on: false, dead: false, pt, bt, g, pimg, bimg, line: null, n: -1, L: null, col: 0xffffff, feat: false };
}
function lookRadioFrame(scene, S, dt) {
  if (!scene || !S || (S.lk && S.lk.dead)) return false;
  const cur = S.cur, line = cur && cur.line;
  try {
    let V = S.lk;
    if (line && (!V || V.line !== line)) { // a line has begun: the switch is asked once a line, the panel is painted, the bubble is measured
      const want = typeof campFeatureOn === 'function' && campFeatureOn('lookradio') && typeof LOOKCOMIC === 'object';
      if (!V) { if (!want) return false; V = S.lk = lookRadioMake(scene, S); if (!V) { S.lk = { dead: true, on: false }; return false; } }
      V.line = line; V.feat = want; V.n = -1;
      if (want) {
        const B = LOOKRADIO.bubble, who = String(line.who == null ? '' : line.who).toUpperCase(), id = typeof avbWho === 'function' ? avbWho(line.who) : null, per = id && typeof avbPerson === 'function' ? avbPerson(id) : null;
        const col = (typeof M1SCENE === 'object' && M1SCENE.color && M1SCENE.color[line.who]) || '#ffffff'; V.col = parseInt(String(col).slice(1), 16);
        lookRadioPaintPanel(V.pt, who, per && S.av && S.av.on ? per.role : '', col, id && S.av && S.av.on ? lookComicFace(id) : null); if (typeof V.pt.tex.refresh === 'function') V.pt.tex.refresh();
        const x = V.bt.ctx; x.font = lookComicFont(B.font, 600, false);
        const text = String(line.text == null ? '' : line.text), bandW = S.band ? +S.band.displayWidth || 0 : 0; let rows = lookComicWrap(text, lookRadioWrapW(bandW), s => x.measureText(s).width);
        const most = Math.floor((B.texH - B.m * 2 - B.shadow - B.extra) / B.row); if (rows.length > most) rows = lookComicWrap(text, B.wrapMax, s => x.measureText(s).width).slice(0, most); // (a very long line: the widest bubble, and no more rows than its picture holds)
        let tw = 0; rows.forEach(r => { tw = Math.max(tw, x.measureText(r).width); });
        V.L = { rows, len: text.length, bw: Math.min(B.texW - B.m * 2 - B.shadow, Math.ceil(tw) + B.padX * 2), bh: rows.length * B.row + B.extra, tail: false };
      }
    }
    V = S.lk; if (!V) return false;
    const vis = !!line && V.feat && !!V.L && !!S.band && S.band.alpha > 0.01;
    if (!vis) { lookRadioQuiet(scene, S); return false; }
    V.on = true; lookRadioOld(scene, S, true);
    const K = LOOKRADIO, P = K.panel, B = K.bubble, L = V.L, W_ = typeof W === 'number' ? W : 1280, H_ = typeof H === 'number' ? H : 720;
    const G = lookRadioLayout({ x: S.band.x, y: S.band.y, w: +S.band.displayWidth || 0, h: +S.band.displayHeight || 0 }, L.bw, L.bh, W_); V.rect = G.rect;
    // the ship that speaks, on the screen (as the scene's own marks find it)
    const C = scene.camp, scan = typeof tidyScanMarks === 'function' && !tidyScanMarks(C && C.m1fx), u = !scan && typeof m1storyUnit === 'function' ? m1storyUnit(C, line.who) : null, cam = scene.cameras && scene.cameras.main; // (scan: the wreck's scan is the picture, src/tidy12.js: no tail or ring across it, as the scene's own marks keep off it)
    const p = !u || !cam ? null : typeof camzoomScreen === 'function' && scene._cz ? camzoomScreen(scene, u.x, u.y) : { x: u.x - cam.scrollX, y: u.y - cam.scrollY };
    const tail = !!p && isFinite(p.x) && isFinite(p.y), inside = tail && p.x > 40 && p.x < W_ - 40 && p.y > 40 && p.y < H_ - 40;
    // the bubble's words: painted again only when another letter is up (or the tail came or went)
    const A = S.av, n = S.held ? L.len : lookRadioCount(L.len, A && A.on ? A.shown : 0, A && A.on ? A.len : 0);
    if (n !== V.n || tail !== L.tail) { L.tail = tail; V.n = n; lookRadioPaintBubble(V.bt, L, n); if (typeof V.bt.tex.refresh === 'function') V.bt.tex.refresh(); }
    const k = S.held ? 1 : lookRadioIn((S.t - cur.startT) * 1000);
    V.pimg.setVisible(true).setPosition(G.px + P.w / 2, G.py + P.h / 2).setScale(k).setAlpha(1);
    V.bimg.setVisible(true).setOrigin((B.m + L.bw / 2) / B.texW, (B.m + L.bh / 2) / B.texH).setPosition(G.bx + L.bw / 2, G.by + L.bh / 2).setScale(k).setAlpha(1);
    const g = V.g; g.setVisible(true); g.clear();
    if (tail) {
      const Tl = K.tail, Sh = K.ship, T = lookRadioTail(G.tx, G.ty, p.x, p.y), ink = parseInt(LOOKCOMIC.ink.slice(1), 16), paper = parseInt(LOOKCOMIC.paper.slice(1), 16);
      g.fillStyle(paper, 1); g.fillTriangle(G.tx - Tl.a, G.ty + 4, T.x, T.y, G.tx + Tl.b, G.ty + 4); g.lineStyle(B.line, ink, 1); g.strokeTriangle(G.tx - Tl.a, G.ty + 4, T.x, T.y, G.tx + Tl.b, G.ty + 4);
      if (inside) {
        const ex = p.x - Math.cos(T.ang) * Sh.clear, ey = p.y - Math.sin(T.ang) * Sh.clear, d = Math.hypot(ex - T.x, ey - T.y), step = Sh.dot + Sh.gap, c = Math.cos(T.ang), s = Math.sin(T.ang);
        if ((ex - T.x) * c + (ey - T.y) * s > 0) { g.lineStyle(1.5, paper, Sh.dashA); for (let i = 0, a = 0; a < d && i < Sh.most; i++, a += step) g.lineBetween(T.x + c * a, T.y + s * a, T.x + c * Math.min(d, a + Sh.dot), T.y + s * Math.min(d, a + Sh.dot)); } // the dotted line from the tail's tip to the ship
        const still = typeof campJuiceStill === 'function' && campJuiceStill(), pr = still ? 0.3 : ((S.t * Sh.rate) % 1 + 1) % 1;
        g.lineStyle(2, paper, 0.7 * (1 - pr)); g.strokeCircle(p.x, p.y, Sh.ring + Sh.grow * pr);
        g.lineStyle(2.5, V.col, 1); Sh.arcs.forEach(r => { g.beginPath(); g.arc(p.x + 22, p.y - 22, r, -1.3, -0.1, false); g.strokePath(); });
      }
    }
    return true;
  } catch (e) { // a mistake here must never take the radio's words away: the band as it was, for the rest of the scene
    try { lookRadioQuiet(scene, S); if (S.lk) { S.lk.on = false; S.lk.dead = true; } else S.lk = { dead: true, on: false }; lookRadioOld(scene, S, false); console.error('lookradio: switched off: ' + (e && e.message)); } catch (e2) { /* no console */ }
    return false;
  }
}
