// ---------- SPARKS, THE LESSON, the scene half (Troy, 26 Dec 2026; the pure half is src/campsparkteach.js) ----------
// One piece of the feel hook (src/campjuice.js), under the sparks master and its own row CAMP.flags.spteach. THE PICTURE AND THE SOUND ONLY: nothing here writes to the sim.
//   1 THE LESSON     while it holds the scene does not step the rules (src/campaignscene.js asks campSpTeachHeld; it can never hold longer than CAMPST.freeze.max and half a second, even if this piece is switched off by a
//                    mistake of its own). The view is dimmed by a dark sheet over the world (under his fighter's picture, which is lifted over it for the lesson and put back), the sparks are drawn again over the sheet,
//                    bright, with a marching dotted arrow from their middle to him and a ring on him; the words, with the fire key's cap (the controls table's), stand over the middle. The engine and the pad are
//                    ducked as the pause menu ducks them.
//   2 THE HINT       the key's cap and "LET GO TO COLLECT", small, over the waiting sparks (never at the middle), while the pure half wants it. It takes the place of the sparks' own hint (three times a session).
//   3 WAITING        while he fires: every spark's halo beats (its size beats in src/campsparksdraw.js, which asks campSpTeachPulse), and each spark in reach has a dotted gold line to him (more than
//                    CAMPST.wait.per of them: one line from their middle). Pulled: a thin bright line, drawn tight. No lists are made in a frame.
//   4 THE WORDS      +SHIELD, +HULL, +CHARGE, a wingman's name, the multiplier: they pop over his fighter and float up for a second, one of a kind (the bar that grew is lit by the sparks' own piece)
//   campSpTeachHeld(s)     is the lesson holding the fight (the scene's question)
//   campSpTeachKey(s, e)   Esc or Enter while it holds: taken, and the lesson ends
function campSpTeachHeld(s) {
  const Q = s && s.juice && s.juice.st, T = Q && Q.T; if (!T || T.phase !== 'hold') return false;
  return campOneFightNow(s) - T.t0 < CAMPST.freeze.max + 500;
}
function campSpTeachKey(s, e) {
  if (!e || !campSpTeachHeld(s)) return false;
  if (!(e.code === 'Escape' || e.code === 'Enter' || (typeof campKeyIs === 'function' && campKeyIs('pick', e.code)))) return false;
  s.juice.st.key = true; return true;
}
function campSpTeachStory(s, C) { try { return !!(s.m1s || (C.m1cine && C.m1cine.on) || (C.m1cam && C.m1cam.on) || (C.m1 && typeof m1deployStory === 'function' && m1deployStory(C))); } catch (e) { return true; } } // a radio scene, the bars, a shot of the story's camera, an act: the screen is the story's
function campSpTeachDots(g, x0, y0, x1, y1, gap, r, phase, stop) { // dots from the first point toward the second, stopping `stop` short of it; phase moves them along
  const dx = x1 - x0, dy = y1 - y0, d = Math.hypot(dx, dy), end = d - stop; if (!(end > 0) || !(gap > 0)) return;
  const ux = dx / d, uy = dy / d;
  for (let t = ((phase % gap) + gap) % gap; t < end; t += gap) g.fillCircle(x0 + ux * t, y0 + uy * t, r);
}
function campSpTeachPair(s, kKey, tKey, size, stroke) { // a key's cap and the words beside it, made once, on the HUD's camera
  const D = CAMPSPD;
  if (!s[kKey] && s.add && typeof s.add.text === 'function') s[kKey] = s.add.text(0, 0, '', { fontFamily: 'monospace', fontSize: size + 'px', fontStyle: 'bold', color: D.dark, backgroundColor: D.hex, padding: { x: Math.round(size * 0.45), y: 2 } }).setDepth(61).setScrollFactor(0);
  const had = !!s[tKey]; s[tKey] = campOneFightText(s, s[tKey], 0, 0, size, D.hex, true); const t = s[tKey];
  if (t && !had) { if (typeof t.setFontStyle === 'function') t.setFontStyle('bold'); if (typeof t.setStroke === 'function') t.setStroke(D.dark, stroke); if (typeof t.setDepth === 'function') t.setDepth(61); }
}
function campSpTeachPlace(kc, t, cap, words, x, y) { // the cap and the words, as one line with its middle at x
  if (!kc || !t) return;
  if (kc.text !== cap) kc.setText(cap); if (t.text !== words) t.setText(words);
  if (typeof kc.setOrigin === 'function') kc.setOrigin(0, 0.5); if (typeof t.setOrigin === 'function') t.setOrigin(0, 0.5);
  const all = (kc.width || 0) + 12 + (t.width || 0); kc.setPosition(x - all / 2, y); t.setPosition(x - all / 2 + (kc.width || 0) + 12, y);
}
function campSpTeachScreen(s, x, y) { return typeof camzoomScreen === 'function' && s.cameras && s.cameras.main ? camzoomScreen(s, x, y) : { x: W / 2, y: H / 2 }; }
function campSpTeachEnd(s) { // the lesson's picture is taken down: the sheet, the arrow, the words; his fighter's picture goes back to its own depth; the sound comes back
  const Q = s && s.juice && s.juice.st; if (!s) return;
  ['stDim', 'stTop'].forEach(k => { if (s[k] && typeof s[k].clear === 'function') s[k].clear(); });
  ['stBig', 'stBigKey', 'stBig2'].forEach(k => { if (s[k]) s[k].setVisible(false); });
  if (Q && Q.spr) { try { if (Q.spr.active !== false && typeof Q.spr.setDepth === 'function') Q.spr.setDepth(Q.sprDepth); } catch (e) { /* gone */ } Q.spr = null; }
  if (Q && Q.ducked) { Q.ducked = false; try { if (typeof duck === 'function') duck(false); } catch (e) { /* no sound */ } }
}
function campSpTeachHide(s) {
  const Q = s && s.juice && s.juice.st; if (!s) return;
  if (Q && Q.T && Q.T.phase === 'hold') { Q.T.phase = 'idle'; Q.T.why = 'away'; }
  campSpTeachEnd(s);
  ['stHint', 'stHintKey'].forEach(k => { if (s[k]) s[k].setVisible(false); });
  if (s.stPops) s.stPops.forEach(t => { if (t) t.setVisible(false); });
  if (Q) { Q.hintOn = false; Q.pops.length = 0; }
}
function campSpTeachRow() { // the row turned off and on again: the lesson is given again (the N panel's way to see it once more)
  const on = typeof campFlag === 'function' && !!campFlag('spteach'); if (on && CAMPST.rowWas === false) campSpTeachForget(); CAMPST.rowWas = on;
}
function campSpTeachFrame(s, dt, me, g) {
  const C = s.camp, Q = s.juice.st, O = C.onefight, S = O && O.sp;
  campSpTeachRow();
  if (!S || !Q || typeof campSparksOn !== 'function' || !campSparksOn(C) || !campSpTeachOn(C) || s.mp) { campSpTeachHide(s); return; }
  const K = CAMPST, D = CAMPSPD, T = Q.T, P = campSpTeachSeen(), now = campOneFightNow(s), z = campJuiceUnit(s), still = campJuiceStill(), st = campSparksStatus(C), list = S.list;
  const up = !!me && me.hp > 0 && !(O.outUntil > C.t), ok = s.mode === 'play' && up && !C.result && !campSpTeachStory(s, C);
  const fi = C.cockpit && C.cockpit.input, firing = !!(fi && (fi.fire || fi.zv));
  // 1. the lesson: begun, held, ended
  if (campSpTeachWants(T, P, st, ok, now)) {
    campSpTeachStart(T, P, now, firing, S.n); Q.key = false;
    campJuiceSound(t => { tone(t, 'sine', 660, 880, 0.16, 0.08); tone(t + 0.13, 'sine', 880, 1320, 0.22, 0.07); });
    try { if (typeof duck === 'function' && typeof AUD === 'object' && !AUD.ducked) { duck(true); Q.ducked = true; } } catch (e) { /* no sound */ }
  }
  if (T.phase === 'hold' && campSpTeachStep(T, now, firing, Q.key, ok)) campSpTeachEnd(s);
  Q.key = false;
  const hold = T.phase === 'hold', hr = me ? campSparksHull(s, me) : 0;
  // 3. the waiting sparks: the halo beats while he fires; a dotted line from each one in reach; a tight bright line while they fly
  let hn = 0, hx = 0, hy = 0, an = 0, ax = 0, ay = 0;
  for (let i = 0; i < list.length; i++) { const p = list[i]; if (p.st === 'hold') { hn++; hx += p.x; hy += p.y; } if (p.st !== 'drift') { an++; ax += p.x; ay += p.y; } }
  if (hn > 0) { Q.hx = hx / hn; Q.hy = hy / hn; }
  if (g && up && st.core && !hold) {
    const Wt = K.wait, wait = !st.quiet, ph = still ? 0 : now * 0.07 * z, each = hn <= Wt.per;
    for (let i = 0; i < list.length; i++) {
      const p = list[i], left = CAMPSP.life - (C.t - p.born); if (left < D.blink && !still && Math.floor(left / 125) % 2 === 0) continue;
      if (wait) { const k = still ? 0.5 : campSpTeachPulse(now, p.ph) / Wt.swell; g.fillStyle(D.gold, Wt.halo * k); g.fillCircle(p.x, p.y, (D.r + D.halo + 3 + 4 * k) * z); }
      if (p.st === 'hold' && each) { g.fillStyle(D.gold, Wt.a); campSpTeachDots(g, p.x, p.y, me.x, me.y, Wt.gap * z, 1.3 * z, ph, hr); }
      else if (p.st === 'pull') { g.lineStyle(Wt.w * z, D.pale, Wt.pullA); g.lineBetween(p.x, p.y, me.x, me.y); }
    }
    if (hn > 0 && !each) { g.fillStyle(D.gold, Math.min(1, Wt.a * 1.5)); campSpTeachDots(g, Q.hx, Q.hy, me.x, me.y, Wt.gap * z, 1.8 * z, ph, hr); }
  }
  // 1. the lesson's picture
  if (hold) {
    const F = K.freeze, B = K.big, cam = s.cameras && s.cameras.main, wv = cam && cam.worldView, a = Math.min(1, (now - T.t0) / F.fade), beat = still ? 0.5 : 0.5 + 0.5 * Math.sin(now * 0.008);
    if (!s.stDim && s.add && typeof s.add.graphics === 'function') { s.stDim = s.add.graphics().setDepth(50); s.stTop = s.add.graphics().setDepth(52).setBlendMode('ADD'); }
    const spr = s.sp && me ? s.sp[me.id] : null;
    if (!Q.spr && spr && typeof spr.setDepth === 'function' && typeof spr.depth === 'number') { Q.spr = spr; Q.sprDepth = spr.depth; spr.setDepth(51); } // his fighter's picture over the sheet, for the lesson
    if (s.stDim && wv) { s.stDim.clear(); s.stDim.fillStyle(0x02060d, F.dim * a); s.stDim.fillRect(wv.x - 600, wv.y - 600, wv.width + 1200, wv.height + 1200); }
    const tg = s.stTop;
    if (tg && me) {
      tg.clear();
      for (let i = 0; i < list.length; i++) { const p = list[i], r = (D.r + 1.5 + 2 * beat) * z; // the sparks again, over the sheet, glowing
        tg.fillStyle(D.gold, 0.22 + 0.2 * beat); tg.fillCircle(p.x, p.y, r + (D.halo + 6 + 5 * beat) * z);
        tg.fillStyle(D.pale, 1); tg.fillTriangle(p.x, p.y - r, p.x + r, p.y, p.x, p.y + r); tg.fillTriangle(p.x, p.y - r, p.x - r, p.y, p.x, p.y + r); }
      if (an > 0) { // the arrow: marching dots from the middle of the sparks to him, and a head at his hull
        const cx = ax / an, cy = ay / an, dx = me.x - cx, dy = me.y - cy, d = Math.hypot(dx, dy), stop = hr + 20 * z;
        if (d > stop + 12 * z) {
          const ux = dx / d, uy = dy / d, tx = me.x - ux * (hr + 8 * z), ty = me.y - uy * (hr + 8 * z), hw = 9 * z, hl = 15 * z;
          tg.fillStyle(D.pale, 0.95 * a); campSpTeachDots(tg, cx, cy, me.x, me.y, 16 * z, 2.6 * z, still ? 0 : now * 0.09 * z, stop + hl * 0.5);
          tg.fillTriangle(tx, ty, tx - ux * hl - uy * hw, ty - uy * hl + ux * hw, tx - ux * hl + uy * hw, ty - uy * hl - ux * hw);
        }
      }
      tg.lineStyle((2 + beat) * z, D.gold, 0.55 + 0.35 * beat); tg.strokeCircle(me.x, me.y, hr + (10 + 4 * beat) * z); // the ring on him: this is where they go
    }
    campSpTeachPair(s, 'stBigKey', 'stBig', B.size, 6);
    s.stBig2 = campOneFightText(s, s.stBig2, W / 2, H / 2 - B.up2, B.size2, '#e6ebf5', true);
    campSpTeachPlace(s.stBigKey, s.stBig, campSparksFireCap(), uiText('camp.of.tcfire'), W / 2, H / 2 - B.up);
    if (s.stBig2) { const w = uiText('camp.of.tcmend'); if (s.stBig2.text !== w) { s.stBig2.setText(w); if (typeof s.stBig2.setStroke === 'function') s.stBig2.setStroke('#05080e', 4); if (typeof s.stBig2.setDepth === 'function') s.stBig2.setDepth(61); } if (typeof s.stBig2.setOrigin === 'function') s.stBig2.setOrigin(0.5); s.stBig2.setPosition(W / 2, H / 2 - B.up2); }
    ['stBig', 'stBigKey', 'stBig2'].forEach(k => { if (s[k]) { s[k].setVisible(true); if (typeof s[k].setAlpha === 'function') s[k].setAlpha(a); } });
  }
  // 2. the hint, by the sparks
  const HK = K.hint, want = !hold && hn > 0 && firing && campSpTeachHint(T, P, st, ok); // (firing: the key itself, so the hint is gone the frame he lets go, a tick before the rules know)
  if (want && !Q.hintOn) { Q.hintOn = true; Q.hintUntil = now + HK.min; }
  if (Q.hintOn && !want && (now >= Q.hintUntil || hold || !ok)) Q.hintOn = false;
  if (Q.hintOn || s.stHint) {
    campSpTeachPair(s, 'stHintKey', 'stHint', HK.size, 4);
    if (Q.hintOn) { const p = campSpTeachScreen(s, Q.hx, Q.hy); campSpTeachPlace(s.stHintKey, s.stHint, campSparksFireCap(), uiText('camp.of.letgo'), Math.max(150, Math.min(W - 150, p.x)), Math.max(96, Math.min(H - 130, p.y - HK.up))); }
    if (s.stHint) s.stHint.setVisible(Q.hintOn); if (s.stHintKey) s.stHintKey.setVisible(Q.hintOn);
  }
  // 4. the words that pop off his ship
  const PK = K.pop, L = Q.pops;
  for (let i = L.length - 1; i >= 0; i--) if (now - L[i].t0 >= PK.ms) L.splice(i, 1);
  if (L.length || s.stPops.length) {
    const c = me ? campSpTeachScreen(s, me.x, me.y) : null, zm = s.cameras && s.cameras.main && s.cameras.main.zoom > 0 ? s.cameras.main.zoom : 1;
    for (let i = 0; i < Math.max(L.length, s.stPops.length); i++) {
      const p = L[i], had = !!s.stPops[i]; if (p && c) s.stPops[i] = campOneFightText(s, s.stPops[i], 0, 0, PK.size, p.hex, true);
      const t = s.stPops[i]; if (!t) continue;
      if (!p || !c) { t.setVisible(false); continue; }
      if (!had) { if (typeof t.setFontStyle === 'function') t.setFontStyle('bold'); if (typeof t.setStroke === 'function') t.setStroke(CAMPSPD.dark, 4); if (typeof t.setOrigin === 'function') t.setOrigin(0.5); if (typeof t.setDepth === 'function') t.setDepth(61); }
      const q = (now - p.t0) / PK.ms;
      if (t.text !== p.text) t.setText(p.text); if (typeof t.setColor === 'function') t.setColor(p.hex);
      t.setPosition(c.x, c.y - hr * zm - PK.up - i * PK.gap - (still ? 0 : PK.rise * q));
      if (typeof t.setAlpha === 'function') t.setAlpha(q < 0.65 ? 1 : Math.max(0, (1 - q) / 0.35));
      if (typeof t.setScale === 'function') t.setScale(still ? 1 : 1 + 0.35 * Math.max(0, 1 - q * 7));
      t.setVisible(true);
    }
  }
}
campJuicePart({
  id: 'sparkteach', flag: 'sparks',
  reset(s) { s.juice.st = { T: campSpTeachNew(), pops: [], M: { mult: 1 }, key: false, hintOn: false, hintUntil: -1e9, hx: 0, hy: 0, spr: null, sprDepth: 0, ducked: false }; s.stDim = null; s.stTop = null; s.stBig = null; s.stBigKey = null; s.stBig2 = null; s.stHint = null; s.stHintKey = null; s.stPops = []; },
  event(s, e, me) {
    const C = s.camp, Q = s.juice.st; if (!Q || !C.onefight || typeof campSparksOn !== 'function' || !campSparksOn(C) || !campSpTeachOn(C)) return;
    const now = campOneFightNow(s);
    if (e.type === 'spdrop') campSpTeachDrop(Q.T, e, now);
    else if (e.type === 'spfall') Q.M.mult = Math.floor(+e.mult || 1);
    else if (e.type === 'spget') { const w = e.kind === 'wing' && C.by ? C.by[e.to] : null; campSpTeachPopsOf(Q.pops, Q.M, e, now, w && typeof campOneFightName === 'function' ? campOneFightName(w) : ''); campSpTeachGot(Q.T, campSpTeachSeen(), e); }
  },
  frame(s, dt, me, g) { try { campSpTeachFrame(s, dt, me, g); } catch (e) { campSpTeachHide(s); throw e; } }, // (a mistake here takes the lesson's picture down before the hook switches the piece off: the view is never left dark)
  idle(s) { campSpTeachRow(); campSpTeachHide(s); }
});
