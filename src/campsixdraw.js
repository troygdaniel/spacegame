// ---------- SPARKS, THE SIX, the scene half (Troy, 26 Dec 2026; the rules are src/campsix.js) ----------
// One piece of the feel hook (src/campjuice.js). THE PICTURE AND THE SOUND ONLY: nothing here writes to the sim. With the sparks master off nothing is drawn.
//   1 THE BIG SHOT CHARGES   a spark that went to the volley: the charge meter (bottom right, src/camplockon.js) is drawn over in the sparks' gold up to the charge, and the volley's key cap stands beside it as a gold chip
//                            with the word CHARGING, for CAMPSXD.bank.ms
//   2 LEADER AND BOMBER      the leader: a gold outline of a bigger hull round its own, a gold crest at its nose, the word LEADER over it. The bomber: two round pods beside its hull, a broad dark band across it,
//                            a warm core in each pod, the word BOMBER over it and a thin line to the ship it wants. Hostile colours and the sparks' gold only: nothing in a friendly blue or green
//   4 THE NEAR MISS          a short thin gold arc on the ring where the shot passed, CAMPSXD.graze.ms, and a soft high tick
//   5 MORE PUNCH             his kill: the fight stands still for the rules' ms (the scene's step is held: src/camponefightdraw.js campOneFightHoldK; the sim is not touched, only when its ticks are run), the view is
//                            shaken by the size of what died (not with the Screen shake row off, never with reduced motion), and a second, deeper thump under the kill's own. The gun's harder kick is the punch pass's
//                            own recoil times the rules' number (src/camppunchdraw.js)
//   6 THE WING               a spark that went to a wingman: a gold stream of dots from his fighter to the wingman for CAMPSXD.wing.ms, a ring on the wingman, and the hull bar of the wingman's crew card lit
//   campSixKickOf(size, still, shake)   PURE: { stop, ms, k }: ms the fight stands still, the shake's ms and strength (0 and 0: no shake)
//   campSixTick()                       PURE: the graze's tick [Hz from, Hz to, s, level]
const CAMPSXD = {
  gold: 0xffd37a, pale: 0xffe9b0, hex: '#ffd37a', dark: '#1a0d00', foe: 0xc79bff, foeDark: 0x4a2a78, ember: 0xffb060, foeHex: '#e0c4ff',
  bank: { ms: 700, w: 110, h: 6, right: 14, up: 34, size: 12 }, // the meter's own place (src/camplockon.js: 110 by 6, 14 from the right, 34 up) and how long the gold and the chip stay after a spark
  lead: { k: 1.5, w: 2, crest: 0.34, tag: 11, up: 22 },   // the leader's gold outline: times its hull's length, its line; the crest's share of the hull; the word's size and how far over the ship it stands (screen px)
  bomb: { pod: 0.3, off: 0.42, band: 0.24, tag: 11, up: 24, line: 0.25 }, // the bomber: a pod's radius and its distance off the centre line (shares of the hull's length), the band's half width; the word; the strength of the line to its prey
  graze: { ms: 180, arc: 0.5, w: 1.5, tick: [1700, 2300, 0.035, 0.035] }, // the flick: ms, half its arc (rad), its line; the tick
  kill: { ms: 150, k: 0.007, thump: [0.22, 0.13, 120, 38], thumpK: [1, 1.25, 1.5, 1.8] }, // the kill's own kick (ms, strength: CAMPOFD.kill.kick), times the rules' size; the deeper thump (s, level, Hz from and to) and how much longer and louder by size
  wing: { ms: 450, dots: 7, r: 2.2, ring: 10, lit: 500 }  // the stream: ms, dots, a dot's radius, the ring on the wingman (screen px outside its hull), ms the card's bar stays lit
};
function campSixKickOf(size, still, shake) {
  const P = CAMPSX.punch, K = CAMPSXD.kill, i = Math.max(0, Math.min(3, size | 0));
  if (still) return { stop: 0, ms: 0, k: 0 };
  return { stop: P.stop[i], ms: shake ? K.ms * (1 + 0.25 * i) : 0, k: shake ? K.k * P.shake[i] : 0 };
}
const campSixTickNote = () => CAMPSXD.graze.tick.slice();
function campSixCardOf(s, name) { const V = s && s.juice && s.juice.crewtabs; return V && V.view && V.view.tiles ? V.view.tiles[name] || null : null; }
function campSixHide(s) { ['sxChip', 'sxWord', 'sxLeadTag', 'sxBombTag'].forEach(k => { if (s && s[k]) s[k].setVisible(false); }); if (s && s.sxHud && typeof s.sxHud.clear === 'function') s.sxHud.clear(); }
campJuicePart({
  id: 'six', flag: 'sparks',
  reset(s) { s.juice.sx = { flicks: [], bankAt: -1e9, wing: null, cardAt: -1e9, card: '' }; s.sxChip = null; s.sxWord = null; s.sxLeadTag = null; s.sxBombTag = null; s.sxHud = null; },
  event(s, e, me) {
    const C = s.camp, Q = s.juice.sx; if (!Q || !C.onefight || typeof campSparksOn !== 'function' || !campSparksOn(C)) return;
    const now = campOneFightNow(s), still = campJuiceStill();
    if (e.type === 'sxgraze') { if (Q.flicks.length >= 6) Q.flicks.shift(); Q.flicks.push({ a: e.a, t0: now }); const T = campSixTickNote(); campJuiceSound(t => { tone(t, 'sine', T[0], T[1], T[2], T[3]); }); }
    if (e.type === 'spget' && e.kind === 'zv') Q.bankAt = now;
    if (e.type === 'spget' && e.kind === 'wing') { Q.wing = { id: e.to, t0: now }; const w = C.by && C.by[e.to]; Q.card = w && typeof campOneFightName === 'function' ? campOneFightName(w) : ''; Q.cardAt = now; }
    if (e.type === 'sxkill') { // MORE PUNCH: the stop, the shake by size, the deeper thump
      const P = campSixKickOf(e.size, still, campFlag('spshake')), K = CAMPSXD.kill, i = Math.max(0, Math.min(3, e.size | 0));
      if (!still && campOneFightFlag('ofkill', C)) s.ofHold = P.stop; // (the scene's own 75 ms, set a moment ago by the kill itself, is replaced)
      const cam = s.cameras && s.cameras.main; if (cam && typeof cam.shake === 'function') { if (P.k > 0) cam.shake(P.ms, P.k, true); else if (!campFlag('spshake')) cam.shake(1, 0, true); } // (the row off: the kill's own kick is taken back too)
      campJuiceSound(t => { burst(t + 0.02, K.thump[0] * K.thumpK[i], K.thump[1] * K.thumpK[i], 'lowpass', K.thump[2], K.thump[3]); });
    }
  },
  frame(s, dt, me, g) {
    const C = s.camp, Q = s.juice.sx, O = C.onefight, on = !!O && !!O.sx && !!Q && typeof campSparksOn === 'function' && campSparksOn(C) && s.mode === 'play' && !s.mp;
    if (!on) { campSixHide(s); return; }
    const D = CAMPSXD, now = campOneFightNow(s), z = campJuiceUnit(s), cam = s.cameras && s.cameras.main, zm = cam && cam.zoom > 0 ? cam.zoom : 1, st = campSixStatus(C), still = campJuiceStill();
    const word = (key, x, y, size, hex, text, show) => { // one small word over a ship, made once
      s[key] = campOneFightText(s, s[key], 0, 0, size, hex, false); const t = s[key]; if (!t) return;
      if (show) { if (t.text !== text) { t.setText(text); if (typeof t.setFontStyle === 'function') t.setFontStyle('bold'); if (typeof t.setStroke === 'function') t.setStroke(D.dark, 3); } if (typeof t.setOrigin === 'function') t.setOrigin(0.5); t.setScale(1 / zm); t.setPosition(x, y); }
      t.setVisible(!!show);
    };
    let lead = null, bomb = null;
    if (g) {
      C.ships.forEach(u => {
        if (u.team !== 'alien' || !(u.hp > 0) || (!u.sxLead && !u.sxBomb)) return;
        const E = campOneFightEnds(u, false), L = E.len, c = E.c, n = E.n;
        if (u.sxLead) { // THE LEADER: a gold outline of a bigger hull, and a gold crest at its nose
          const k = D.lead.k, nx = u.x + c * L * 0.5 * k, ny = u.y + n * L * 0.5 * k, bx = u.x - c * L * 0.5 * k, by = u.y - n * L * 0.5 * k, hw = L * 0.42 * k;
          g.lineStyle(D.lead.w * z, D.gold, 0.95); g.beginPath(); g.moveTo(nx, ny); g.lineTo(bx - n * hw, by + c * hw); g.lineTo(u.x - c * L * 0.2 * k, u.y - n * L * 0.2 * k); g.lineTo(bx + n * hw, by - c * hw); g.closePath(); g.strokePath();
          const cr = L * D.lead.crest; g.fillStyle(D.gold, 0.95); g.fillTriangle(E.nose.x + c * cr * 0.5, E.nose.y + n * cr * 0.5, E.nose.x - c * cr * 0.5 - n * cr * 0.3, E.nose.y - n * cr * 0.5 + c * cr * 0.3, E.nose.x - c * cr * 0.5 + n * cr * 0.3, E.nose.y - n * cr * 0.5 - c * cr * 0.3);
          if (!lead || (me && campDist(u, me) < campDist(lead, me))) lead = u;
        }
        if (u.sxBomb) { // THE BOMBER: two pods beside the hull, a broad dark band across it
          const off = L * D.bomb.off, pr = L * D.bomb.pod, bw = L * D.bomb.band;
          g.fillStyle(D.foeDark, 0.9); g.fillTriangle(u.x - n * (off + pr) + c * bw, u.y + c * (off + pr) + n * bw, u.x + n * (off + pr) + c * bw, u.y - c * (off + pr) + n * bw, u.x - n * (off + pr) - c * bw, u.y + c * (off + pr) - n * bw); g.fillTriangle(u.x + n * (off + pr) + c * bw, u.y - c * (off + pr) + n * bw, u.x + n * (off + pr) - c * bw, u.y - c * (off + pr) - n * bw, u.x - n * (off + pr) - c * bw, u.y + c * (off + pr) - n * bw);
          [-1, 1].forEach(sd => { const px = u.x - n * off * sd, py = u.y + c * off * sd; g.fillStyle(D.foe, 0.95); g.fillCircle(px, py, pr); g.fillStyle(D.ember, 0.6 + (still ? 0 : 0.3 * Math.sin(now * 0.012 + sd))); g.fillCircle(px, py, pr * 0.45); g.lineStyle(1.2 * z, 0xffffff, 0.7); g.strokeCircle(px, py, pr); });
          const t = typeof campSixBombTgt === 'function' ? campSixBombTgt(C, u) : null; if (t) { g.lineStyle(1 * z, D.ember, D.bomb.line); g.lineBetween(u.x, u.y, t.x, t.y); } // a thin line to what it wants
          bomb = u;
        }
      });
      if (me) { // 4. THE NEAR MISS: a thin gold flick on the ring where the shot passed
        const G = D.graze, R = (me.r || 6) + 2 + CAMPSX.graze.ring;
        for (let i = Q.flicks.length - 1; i >= 0; i--) { const f = Q.flicks[i], q = (now - f.t0) / G.ms; if (!(q >= 0) || q >= 1) { Q.flicks.splice(i, 1); continue; } g.lineStyle(G.w * z, D.pale, 0.95 * (1 - q)); g.beginPath(); g.arc(me.x, me.y, R, f.a - G.arc, f.a + G.arc); g.strokePath(); }
        const W = Q.wing, V = D.wing, w = W && C.by ? C.by[W.id] : null, q = W ? (now - W.t0) / V.ms : 1; // 6. THE WING: the stream to the wingman, and a ring on it
        if (w && w.hp > 0 && q >= 0 && q < 1) {
          for (let k = 0; k < V.dots; k++) { const p = still ? (k + 0.5) / V.dots : ((k / V.dots) + q) % 1; g.fillStyle(D.gold, 0.9 * (1 - q) * (0.4 + 0.6 * p)); g.fillCircle(me.x + (w.x - me.x) * p, me.y + (w.y - me.y) * p, V.r * z); }
          g.lineStyle(2 * z, D.gold, 0.85 * (1 - q)); g.strokeCircle(w.x, w.y, (w.r || 6) + (V.ring + (still ? 0 : 6 * q)) * z);
        } else if (W && !(q < 1)) Q.wing = null;
      }
    }
    word('sxLeadTag', lead ? lead.x : 0, lead ? lead.y - (lead.r || 8) - D.lead.up / zm : 0, D.lead.tag, D.hex, uiText('camp.of.sxleadtag'), !!lead && campFlag('spfeed'));
    word('sxBombTag', bomb ? bomb.x : 0, bomb ? bomb.y - (bomb.r || 8) - D.bomb.up / zm : 0, D.bomb.tag, D.foeHex, uiText('camp.of.sxbombtag'), !!bomb && campFlag('spfeed'));
    // 6. the wingman's crew card: its hull bar lit
    if (Q.card && typeof campPageHudSet === 'function') { const T = campSixCardOf(s, Q.card), lit = now - Q.cardAt < D.wing.lit; if (T && T.hull) { campPageHudSet(T.hull.bar, 'cls', 'crt-bar' + (lit ? ' spup' : '')); campPageHudSet(T.hull.mi, 'cls', lit ? 'spup' : ''); } if (!lit) Q.card = ''; }
    // 1. the big shot's charge in gold, and the chip
    const B = D.bank, bank = st.zv && now - Q.bankAt < B.ms && !!cam;
    if (!s.sxHud && s.add && typeof s.add.graphics === 'function') s.sxHud = s.add.graphics().setScrollFactor(0).setDepth(31);
    if (s.sxHud) { s.sxHud.clear(); if (bank) { const x = cam.width - B.right - B.w, y = cam.height - B.up, a = 1 - (now - Q.bankAt) / B.ms; s.sxHud.fillStyle(D.gold, 0.35 + 0.6 * a).fillRect(x, y, B.w * Math.max(0, Math.min(1, st.ch)), B.h); s.sxHud.lineStyle(1, D.pale, 0.9 * a).strokeRect(x - 1, y - 1, B.w + 2, B.h + 2); } }
    if (bank || s.sxChip) {
      if (!s.sxChip && s.add && typeof s.add.text === 'function') s.sxChip = s.add.text(0, 0, '', { fontFamily: 'monospace', fontSize: B.size + 'px', fontStyle: 'bold', color: D.dark, backgroundColor: D.hex, padding: { x: 5, y: 1 } }).setDepth(60).setScrollFactor(0);
      s.sxWord = campOneFightText(s, s.sxWord, 0, 0, B.size, D.hex, true);
      const kc = s.sxChip, t = s.sxWord;
      if (bank && kc && t) { const cap = typeof CAMP_KEYS === 'object' && CAMP_KEYS.missile ? CAMP_KEYS.missile.k : 'Z', w = uiText('camp.of.sxbank'); if (kc.text !== cap) kc.setText(cap); if (t.text !== w) t.setText(w);
        if (typeof kc.setOrigin === 'function') kc.setOrigin(1, 0.5); if (typeof t.setOrigin === 'function') t.setOrigin(1, 0.5); const x = cam.width - B.right - B.w - 8, y = cam.height - B.up + B.h / 2; t.setPosition(x, y); kc.setPosition(x - (t.width || 60) - 6, y); }
      if (kc) kc.setVisible(bank); if (t) t.setVisible(bank);
    }
  },
  idle(s) { campSixHide(s); }
});
