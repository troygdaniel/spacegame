// ---------- SPARKS, the scene half (Troy, 26 Dec 2026: "If you think the ship needs to show some kind of feedback that this is happening, do that"; the rules are src/campsparks.js) ----------
// One piece of the feel hook (src/campjuice.js). THE PICTURE AND THE SOUND ONLY: nothing here writes to the sim. With the master off (CAMP.flags.sparks, ?sparks=0) nothing is drawn.
//   THE SPARKS     gold diamonds with a soft halo, blinking in their last CAMPSPD.blink ms. Always drawn while the core rule is on.
//   WITH spfeed    PULLED: each leaves a short curving trail into his fighter, and a faint ring runs inward from the edge of the pull's reach. HELD (he is firing): each stands still inside a thin steady ring.
//                  A spark taken: a ring on his hull that swells with each one, a flash of his shield's bubble on a shield top-up, the hull or shield bar of his crew card lit for a moment, and a soft chime
//                  whose pitch steps up with the multiplier. The multiplier falling: one low note. The overcharge: a thin gold ring outside the bubble while it lasts.
//                  THE HINT: the first CAMPSPD.hint.most times in a page's life that he fires with sparks in reach: the fire key's cap (the controls table's) as a chip and "LET GO TO COLLECT".
//   THE MULTIPLIER a small amber chip in the corner of his own crew card (inside the card, so it lies on nothing else), only while it is above 1: "x7"
//   THE TEST PAGE  the wave's words as toasts, and the end screen (score, best, kills, sparks, time; Enter: one more go)
//   campSparksKey(s, e)       asked by campOneFightKey first: Enter on the end screen
//   campSparksStripLine(C)    PURE: the test strip's one line for the sparks ('' with the master off)
//   campSparksChime(mult)     PURE: the Hz a spark's chime starts and ends at
//   campSparksHintWants(st, shown)   PURE: should the hint be up
//   campSparksFireCap()       the fire key's cap, from the controls table
const CAMPSPD = {
  gold: 0xffd37a, pale: 0xffe9b0, shield: 0x9fe9ff, hex: '#ffd37a', dark: '#1a0d00',
  r: 4.2, wob: 1.2, halo: 5, blink: 2000,              // a spark: its half size (screen px), how much it breathes, the halo round it, the ms at the end of its life it blinks for
  trail: 6,                                            // points of a pulled spark's trail
  glow: { step: 0.3, most: 1.6, ms: 520, r: 12, grow: 16, w: 2.5 }, // the ring on his hull: what one spark adds, the most, ms it fades in, its distance outside his hull (screen px), how much it swells, its line
  bubble: { ms: 380, r: 8 },                           // the shield's flash: ms, px outside his hull
  chime: { base: 520, step: 38, up: 1.5, most: 25, dur: 0.09, vol: 0.07, fall: [300, 180, 0.16, 0.06] }, // the chime: Hz at a multiplier of 0, Hz a step, how far it glides up, the steps it stops rising at, s, level; the low note when the multiplier falls (from Hz, to Hz, s, level)
  hint: { most: 3, gap: 3000, min: 500, y: 258, size: 18 }, // the hint: times a page shows it, ms of quiet between two times, the least ms it stays up, its place down the screen and its size
  lit: 420,                                            // ms a bar of his crew card stays lit after a spark went into it
  end: { y: 110, size: 34, line: 36, small: 18 },                // the end screen: above his fighter (seen in Chrome, 26 Dec: at the middle the words lay on him)
  hints: { n: 0, at: -1e9, until: -1e9, on: false }    // the page's own count (not a battle's: at most three times a session)
};
function campSparksFireCap() { return typeof CAMP_KEYS === 'object' && CAMP_KEYS.fire ? CAMP_KEYS.fire.k : 'Space'; }
function campSparksChime(mult) { const K = CAMPSPD.chime, f = K.base + Math.min(Math.max(1, +mult || 1), K.most) * K.step; return [f, f * K.up]; }
function campSparksHintWants(st, shown) { return !!st && st.on && st.core && st.held && shown < CAMPSPD.hint.most; }
function campSparksStripLine(C) {
  const S = typeof campSparksStatus === 'function' ? campSparksStatus(C) : { on: false }; if (!S.on) return '';
  const A = S.arc, E = S.end;
  if (E) return (E.won ? 'ALL ' + E.of + ' WAVES' : 'SHOT DOWN on wave ' + E.wave) + '   score ' + E.score + '   best ' + E.best + '   Enter: one more go';
  return 'SPARKS ' + S.n + (S.near ? (S.held ? '  HELD ' + S.near + ': let go of ' + campSparksFireCap() : '  coming ' + S.near) : '') + (S.multOn ? '   x' + S.mult : '') + '   taken ' + S.got + ' of ' + S.dropped + '   mended ' + Math.round(S.hull * 100) + '%' + (A ? '   ' + (A.rest ? 'rest ' + A.left + ' s' : 'wave ' + A.wave + ' of ' + A.of) : '');
}
function campSparksKey(s, e) {
  const C = s && s.camp, S = C && C.onefight && C.onefight.sp; if (!S || !S.end || !e) return false;
  if (!(typeof campKeyIs === 'function' ? campKeyIs('pick', e.code) : e.code === 'Enter')) return false;
  return typeof campSparksAgain === 'function' && campSparksAgain(C);
}
function campSparksHull(s, me) { const spr = s.sp && s.sp[me.id]; return spr && spr.displayWidth > 0 && typeof CAMPOF === 'object' ? spr.displayWidth * CAMPOF.flame.art / 2 : (me.r || 6) * 2; } // half his drawn hull, world px (his sprite is nearly twice the table's length: src/camponefight.js CAMPOF.flame.art)
function campSparksCard(s) { const V = s && s.juice && s.juice.crewtabs; return V && V.view && V.view.tiles ? V.view.tiles.hale || null : null; } // his own crew card (src/campcrewtabsdraw.js), when it is up
function campSparksCardPaint(s, Q, mult, now) { // the chip in the corner of his card, and the two bars' highlight
  const T = campSparksCard(s); if (!T || typeof campPageHudSet !== 'function') return;
  if (!T.spChip && T.el && T.el.ownerDocument && typeof campPageHudEl === 'function') T.spChip = campPageHudEl(T.el.ownerDocument, 'span', 'crt-sp', T.el);
  if (T.spChip) { campPageHudSet(T.spChip, 'text', mult > 1 ? 'x' + mult : ''); campPageHudSet(T.spChip, 'display', mult > 1 ? '' : 'none'); }
  [['hull', Q.hullAt], ['shield', Q.shieldAt]].forEach(q => { const B = T[q[0]], lit = now - q[1] < CAMPSPD.lit; if (!B) return; campPageHudSet(B.bar, 'cls', 'crt-bar' + (lit ? ' spup' : '')); campPageHudSet(B.mi, 'cls', lit ? 'spup' : ''); });
}
function campSparksHide(s) {
  ['spHint', 'spHintKey', 'spEnd', 'spEnd2'].forEach(k => { if (s && s[k]) s[k].setVisible(false); });
  const T = campSparksCard(s); if (T && T.spChip && typeof campPageHudSet === 'function') { campPageHudSet(T.spChip, 'display', 'none'); ['hull', 'shield'].forEach(k => { if (T[k]) { campPageHudSet(T[k].bar, 'cls', 'crt-bar'); campPageHudSet(T[k].mi, 'cls', ''); } }); }
}
campJuicePart({
  id: 'sparks', flag: 'sparks',
  reset(s) { s.juice.sp = { tr: {}, glow: 0, glowAt: -1e9, bubbleAt: -1e9, hullAt: -1e9, shieldAt: -1e9 }; s.spHint = null; s.spHintKey = null; s.spEnd = null; s.spEnd2 = null; },
  event(s, e, me) {
    const C = s.camp, Q = s.juice.sp; if (!Q || !C.onefight || typeof campSparksOn !== 'function' || !campSparksOn(C)) return;
    const now = campOneFightNow(s), feed = campFlag('spfeed'), say = (t, c) => { if (typeof toast === 'function') toast(s, t, c || CAMPSPD.hex); };
    if (e.type === 'spwave') say(e.ace ? uiText('camp.of.space') : uiText('camp.of.spwave', { n: e.n, of: e.of }));
    if (e.type === 'spclear') say(uiText('camp.of.spclear'));
    if (!feed) return;
    if (e.type === 'spget') {
      Q.glow = Math.min(CAMPSPD.glow.most, Q.glow * Math.exp(-(now - Q.glowAt) / CAMPSPD.glow.ms) + CAMPSPD.glow.step); Q.glowAt = now;
      if (e.kind === 'shield' || e.kind === 'over') { Q.bubbleAt = now; Q.shieldAt = now; } else if (e.kind === 'hull') Q.hullAt = now;
      const f = campSparksChime(e.mult), K = CAMPSPD.chime; campJuiceSound(t => { tone(t, 'sine', f[0], f[1], K.dur, K.vol); if (e.kind === 'hull') tone(t + 0.03, 'sine', f[0] * 2, f[1] * 2, K.dur, K.vol * 0.5); }); // (a hull spark rings with its octave: he hears the mend)
    }
    if (e.type === 'spover') Q.bubbleAt = now;
    if (e.type === 'spfall') { const F = CAMPSPD.chime.fall; campJuiceSound(t => { tone(t, 'sine', F[0], F[1], F[2], F[3]); }); }
  },
  frame(s, dt, me, g) {
    const C = s.camp, Q = s.juice.sp, O = C.onefight, S = O && O.sp, on = !!S && !!Q && typeof campSparksOn === 'function' && campSparksOn(C) && s.mode === 'play' && !s.mp;
    if (!on) { campSparksHide(s); return; }
    const D = CAMPSPD, K = CAMPSP, now = campOneFightNow(s), z = campJuiceUnit(s), feed = campFlag('spfeed'), still = campJuiceStill(), st = campSparksStatus(C);
    const teach = typeof campSpTeachOn === 'function' && campSpTeachOn(C); // THE LESSON (src/campsparkteach.js, the row "Teach sparks"): the waiting sparks beat, and its own hint by the sparks takes the place of the one below
    // the sparks
    if (g) {
      const live = {}, beat = teach && !!me && !st.quiet, cine = typeof cineFxOn === 'function' && cineFxOn(s); /* cine: the cinematic look draws each spark and his hull's glow (src/cinefxdraw.js) */
      S.list.forEach(p => {
        const left = K.life - (C.t - p.born); if (left < D.blink && !still && Math.floor(left / 125) % 2 === 0) return;
        const r = (D.r + (still ? 0 : beat ? campSpTeachPulse(now, p.ph) : p.st === 'hold' ? 0 : Math.sin(now * 0.009 + p.ph) * D.wob)) * z, x = p.x, y = p.y; // (beat: THE LESSON's waiting sparks, src/campsparkteach.js: while he fires every spark swells and shrinks)
        if (cine && cineFxSpark(s, g, p, r, x, y, z, still, feed)) return;
        g.fillStyle(D.gold, 0.25); g.fillCircle(x, y, r + D.halo * z);
        g.fillStyle(p.st === 'pull' ? D.pale : D.gold, 1); g.fillTriangle(x, y - r, x + r, y, x, y + r); g.fillTriangle(x, y - r, x - r, y, x, y + r);
        if (!feed) return;
        if (p.st === 'hold') { g.lineStyle(1.2 * z, D.pale, 0.6); g.strokeCircle(x, y, r + (D.halo + 2) * z); } // HELD: it stands still in a thin steady ring
        if (p.st === 'pull' && !still) { const T = Q.tr[p.id] || (Q.tr[p.id] = []); T.push(x, y); while (T.length > D.trail * 2) T.splice(0, 2); live[p.id] = true;
          for (let i = 0; i + 3 < T.length; i += 2) { g.lineStyle((1 + i / T.length * 2) * z, D.gold, 0.15 + 0.5 * i / T.length); g.lineBetween(T[i], T[i + 1], T[i + 2], T[i + 3]); } } // PULLED: the trail bends with its path into his fighter
      });
      Object.keys(Q.tr).forEach(id => { if (!live[id]) delete Q.tr[id]; });
      if (me && feed && cine && cineFxSparksHull(s, g, me, Q, st, now, z, still)) { /* drawn there */ } else if (me && feed) {
        const hr = campSparksHull(s, me), G = D.glow, gl = Q.glow * Math.exp(-(now - Q.glowAt) / G.ms);
        if (st.pulled > 0 && !still) { g.lineStyle(1 * z, D.gold, 0.2); g.strokeCircle(me.x, me.y, K.range - (now * 0.2) % K.range); } // the pull: a faint ring running in from the edge of its reach
        if (gl > 0.02 || st.pulled > 0) { const a = Math.min(1, gl); g.lineStyle((G.w + 2 * a) * z, D.gold, 0.22 + 0.6 * a); g.strokeCircle(me.x, me.y, hr + (G.r + G.grow * Math.min(1, gl / G.most)) * z); if (a > 0.05) { g.fillStyle(D.gold, 0.12 * a); g.fillCircle(me.x, me.y, hr + G.r * z); } } // the ring on his hull: there while sparks come, swelling and brightening with each one taken
        const b = 1 - (now - Q.bubbleAt) / D.bubble.ms; if (b > 0) { g.fillStyle(D.shield, 0.22 * b); g.fillCircle(me.x, me.y, hr + D.bubble.r * z); g.lineStyle(3 * z, D.shield, 0.9 * b); g.strokeCircle(me.x, me.y, hr + D.bubble.r * z); } // his shield's bubble flashes on a top-up
        if (st.over > 0.01) { g.lineStyle(1.5 * z, D.pale, 0.3 + 0.5 * st.over); g.strokeCircle(me.x, me.y, hr + (D.bubble.r + 5) * z); } // the overcharge: a thin gold ring outside the bubble
      }
    }
    campSparksCardPaint(s, Q, st.multOn ? st.mult : 1, now);
    // the hint: he fires with sparks in reach
    const HN = D.hints, HK = D.hint, want = feed && !teach && !!me && campSparksHintWants(st, HN.n);
    if (want && !HN.on && now - HN.at >= HK.gap) { HN.on = true; HN.n++; HN.until = now + HK.min; }
    if (HN.on && (teach || (!(feed && me && st.held) && now >= HN.until))) { HN.on = false; HN.at = now; }
    if (HN.on || s.spHint) {
      s.spHint = campOneFightText(s, s.spHint, W / 2, HK.y, HK.size, D.hex, true);
      if (!s.spHintKey && s.add && typeof s.add.text === 'function') s.spHintKey = s.add.text(0, 0, '', { fontFamily: 'monospace', fontSize: HK.size + 'px', fontStyle: 'bold', color: D.dark, backgroundColor: D.hex, padding: { x: 8, y: 2 } }).setDepth(60).setScrollFactor(0);
      const t = s.spHint, kc = s.spHintKey;
      if (t && HN.on) { const w = uiText('camp.of.letgo'); if (t.text !== w) { t.setText(w); if (typeof t.setFontStyle === 'function') t.setFontStyle('bold'); if (typeof t.setStroke === 'function') t.setStroke(D.dark, 4); } if (typeof t.setOrigin === 'function') t.setOrigin(0, 0.5);
        if (kc) { const cap = campSparksFireCap(); if (kc.text !== cap) kc.setText(cap); if (typeof kc.setOrigin === 'function') kc.setOrigin(0, 0.5); const all = (kc.width || 0) + 12 + (t.width || 0); kc.setPosition(W / 2 - all / 2, HK.y); t.setPosition(W / 2 - all / 2 + (kc.width || 0) + 12, HK.y); } }
      if (t) t.setVisible(HN.on); if (kc) kc.setVisible(HN.on);
    }
    // the end screen (the test page)
    const E = st.end;
    if (E || s.spEnd) {
      s.spEnd = campOneFightText(s, s.spEnd, W / 2, D.end.y, D.end.size, D.hex, true); s.spEnd2 = campOneFightText(s, s.spEnd2, W / 2, D.end.y + D.end.line, D.end.small, '#e6ebf5', true);
      if (E && s.spEnd && s.spEnd2) {
        const a = E.won ? uiText('camp.of.spwon') : uiText('camp.of.splost', { n: E.wave }), mm = Math.floor(E.s / 60) + ':' + String(E.s % 60).padStart(2, '0');
        const b = uiText('camp.of.spscore', { score: E.score, best: E.best }) + '\n' + uiText('camp.of.spstats', { kills: E.kills, got: E.got, time: mm }) + '\n\n' + (typeof CAMP_KEYS === 'object' && CAMP_KEYS.pick ? CAMP_KEYS.pick.k : 'Enter') + ': ' + uiText('camp.of.spagain');
        if (s.spEnd.text !== a) { s.spEnd.setText(a); if (typeof s.spEnd.setFontStyle === 'function') s.spEnd.setFontStyle('bold'); if (typeof s.spEnd.setStroke === 'function') s.spEnd.setStroke(D.dark, 6); } if (typeof s.spEnd.setOrigin === 'function') s.spEnd.setOrigin(0.5);
        if (s.spEnd2.text !== b) { s.spEnd2.setText(b); if (typeof s.spEnd2.setAlign === 'function') s.spEnd2.setAlign('center'); if (typeof s.spEnd2.setStroke === 'function') s.spEnd2.setStroke('#05080e', 4); } if (typeof s.spEnd2.setOrigin === 'function') s.spEnd2.setOrigin(0.5, 0);
      }
      if (s.spEnd) s.spEnd.setVisible(!!E); if (s.spEnd2) s.spEnd2.setVisible(!!E);
    }
  },
  idle(s) { campSparksHide(s); }
});
