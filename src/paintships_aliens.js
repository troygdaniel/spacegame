// ---------- PAINTED SHIPS, THE ALIENS (the kit and the rules are src/paintships_fleet.js, which loads first; without it this file does nothing) ----------
// One family, and nobody else's: GROWN hulls with no straight edge (every outline is a curve), the game's own orchid shell (SLOOK.C.alien) over dark indigo, ribs where the others have seams, and a cold green
// light in the eyes, the veins and the throats (no other side has green). The raider is a swept crescent, the drone a ringed disc, the gunship a thorax between two gun pods, the lancer a spear with its
// pale warhead showing, the tower an eight-lobed still thing with one barrel, the mothership a wide swept body with two wing lobes, a notched tail and rows of lit pores.
// o.leader: gold ribs along the spine. o.ace: bone-white bands across the wings.
(function () {
  if (typeof PAINTFLEET !== 'object' || !PAINTFLEET) return;
  const F = PAINTFLEET, { PAINT, GOLD, BONE, WHITE, EDGE, TAU, clamp, lerp, hash, css, mix, mul, tone, PP, segs, disc, oval, grown, curve, CP, kOf, layer, lamp, blink, damage } = F, K = PAINT.alien, GREEN = K.trim;
  // a grown plate: the whole (mirrored) outline, each side filled in its own light, `inner(s)` drawn clipped to that side, then one rim
  const shell = (G, f, col, tilt, inner) => { const c = G.c;
    for (let s = 1; s >= -1; s -= 2) { const k = kOf(G, s * tilt); c.save(); c.scale(1, s); c.beginPath(); c.rect(-4, 0, 8, 4); c.clip(); CP(c, f); const g = c.createLinearGradient(1, 0, -1, 0.5); g.addColorStop(0, tone(col, k + 0.12)); g.addColorStop(1, tone(col, k - 0.12)); c.fillStyle = g; c.fill(); c.clip(); if (inner) inner(s, k); CP(c, f); c.strokeStyle = css(K.dark, 0.55); c.lineWidth = 0.09; c.stroke(); c.strokeStyle = css(K.lite, 0.5 * clamp(k, 0, 1)); c.lineWidth = 0.028; c.stroke(); c.restore(); }   /* the shell's thick dark lip and the light along its very edge */
    CP(c, f); c.strokeStyle = EDGE; c.lineWidth = G.lw; c.stroke(); };
  const arcs = (G, list, col, w) => { const c = G.c; c.strokeStyle = col; c.lineWidth = w ? Math.max(w, 0.022) : G.lw; c.beginPath(); list.forEach(a => { c.moveTo(a[0], a[1]); c.quadraticCurveTo(a[2], a[3], a[4], a[5]); }); c.stroke(); };   // curved ribs or veins: x0, y0, the bend, x1, y1
  const RIB = 'rgba(14,4,30,0.55)', vein = a => css(GREEN, a === undefined ? 0.85 : a);
  const eyeA = (G, x, y, rx, ry) => { const c = G.c; oval(c, x, y, rx, ry); c.fillStyle = '#04120e'; c.fill(); c.strokeStyle = css(K.metal); c.lineWidth = 1.2 * G.lw; c.stroke(); oval(c, x, y, rx * 0.62, ry * 0.55); c.fillStyle = css(GREEN); c.fill();
    oval(c, x + clamp(G.L[0], -0.6, 0.6) * rx * 0.4, y + clamp(G.L[1], -0.6, 0.6) * ry * 0.3, rx * 0.2, ry * 0.2); c.fillStyle = 'rgba(240,255,248,0.92)'; c.fill(); };   // an eye: a dark socket, the green, a glint
  const throat = (G, x, y, rx, ry) => { const c = G.c; oval(c, x, y, rx, ry); c.fillStyle = '#0a0616'; c.fill(); c.strokeStyle = EDGE; c.lineWidth = G.lw; c.stroke(); oval(c, x + rx * 0.2, y, rx * 0.45, ry * 0.6); c.fillStyle = css(mix(GREEN, WHITE, 0.3), 0.75); c.fill(); };   // an engine's throat
  const pores = (G, x0, y0, x1, y1, n, r) => { for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) : 0; lamp(G, lerp(x0, x1, u), lerp(y0, y1, u), r, GREEN, blink(G, i, 0.6) || i % 3 === 0); } };
  const marksA = (G, k, x, y0, y1, w) => { const c = G.c; if (G.ace) { c.fillStyle = tone(BONE, k + 0.25); c.fillRect(x, y0, w, y1 - y0); c.fillRect(x - w * 2, y0, w, y1 - y0); } };
  const spineA = (G, x0, x1, n, w) => { if (!G.lead) return; const c = G.c; c.fillStyle = css(GOLD); for (let i = 0; i < n; i++) { const x = lerp(x0, x1, n > 1 ? i / (n - 1) : 0); oval(c, x, 0, w * 0.6, w); c.fill(); } };
  const outline = f => c => curve(c, f);

  // ---- the raider: a swept crescent ----
  const RA = grown([[1, 0, 1], [0.5, 0.16], [0.1, 0.44], [-0.5, 0.96], [-1, 0.86, 1], [-0.74, 0.5], [-0.4, 0.2], [-0.62, 0]]), RA_IN = grown([[0.9, 0, 1], [0.4, 0.1], [0, 0.16], [-0.44, 0.12], [-0.56, 0]]);
  F.add('raider', 0.6932, K, G => { const c = G.c, lw = G.lw;
    layer(G, 0, () => shell(G, RA, K.main, 0.25, (s, k) => {
      c.fillStyle = tone(K.dark, k); CP(c, [[0.1, 0.3], [-0.3, 0.56], [-0.8, 0.84], [-0.6, 0.5], [-0.3, 0.26]]); c.fill();                                      // the wing's dark membrane
      marksA(G, k, -0.2, 0.2, 1, 0.09);
      arcs(G, [[0.3, 0.2, -0.1, 0.5, -0.56, 0.94], [0.0, 0.2, -0.3, 0.44, -0.74, 0.86], [-0.24, 0.18, -0.5, 0.4, -0.86, 0.72]], RIB);
      arcs(G, [[0.2, 0.26, -0.2, 0.6, -0.72, 0.9]], vein(0.9), 1.4 * lw); lamp(G, -0.84, 0.82, 0.04, GREEN, true); }));
    layer(G, 0.07, () => { shell(G, RA_IN, mix(K.main, K.dark, 0.5), 0.5, () => { arcs(G, [[0.5, 0, 0.5, 0.1, 0.46, 0.16], [0.2, 0, 0.2, 0.12, 0.16, 0.2], [-0.1, 0, -0.1, 0.12, -0.14, 0.2], [-0.36, 0, -0.36, 0.1, -0.4, 0.16]], RIB); });
      throat(G, -0.56, 0, 0.07, 0.09); spineA(G, 0.0, -0.4, 3, 0.035); });
    layer(G, 0.14, () => eyeA(G, 0.44, 0, 0.17, 0.075));
    damage(G, outline(RA), [[-0.3, 0.5, 0.12], [0.2, -0.1, 0.08], [-0.5, -0.6, 0.12], [-0.3, 0.06, 0.08], [0.0, -0.36, 0.09]], 53);
  });

  // ---- the drone: a ringed disc with three mandibles ----
  const DR = grown([[1, 0], [0.74, 0.62], [0, 0.88], [-0.66, 0.62], [-0.9, 0]]);
  F.add('drone', 0.708, K, G => { const c = G.c, lw = G.lw;
    layer(G, 0, () => { for (let s = 1; s >= -1; s -= 2) { c.save(); c.scale(1, s); PP(c, [0.5, 0.3, 1, 0.34, 0.96, 0.5, 0.4, 0.6]); c.fillStyle = tone(K.dark, kOf(G, 0)); c.fill(); c.strokeStyle = EDGE; c.lineWidth = lw; c.stroke(); lamp(G, 0.95, 0.42, 0.04, GREEN, true); c.restore(); }   // the mandibles
      shell(G, DR, K.main, 0.3, (s, k) => { marksA(G, k, -0.1, 0.3, 1, 0.1);
        arcs(G, [[0.44, 0.3, 0.6, 0.5, 0.56, 0.72], [0.06, 0.5, 0.06, 0.7, 0.04, 0.9], [-0.36, 0.34, -0.5, 0.5, -0.62, 0.66], [0.56, 0, 0.6, 0.2, 0.44, 0.3], [-0.5, 0, -0.5, 0.2, -0.36, 0.34]], RIB);
        arcs(G, [[0.7, 0.2, 0.56, 0.66, 0.0, 0.74], [0.0, 0.74, -0.5, 0.66, -0.74, 0.16]], vein(0.8), 1.3 * lw); }); });
    layer(G, 0.08, () => { disc(c, 0, 0, 0.5); c.fillStyle = tone(K.dark, kOf(G, 0) - 0.05); c.fill(); c.strokeStyle = EDGE; c.lineWidth = lw; c.stroke();
      for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.52; lamp(G, Math.cos(a) * 0.38, Math.sin(a) * 0.38, 0.035, G.lead ? GOLD : GREEN, i % 2 === 0 || blink(G, i, 0.5)); } throat(G, -0.84, 0, 0.06, 0.12); });
    layer(G, 0.15, () => eyeA(G, 0.04, 0, 0.26, 0.2));
    damage(G, outline(DR), [[-0.3, 0.5, 0.13], [0.4, -0.3, 0.1], [-0.5, -0.4, 0.13], [0.2, 0.6, 0.1], [-0.6, 0.1, 0.09]], 59);
  });

  // ---- the gunship: a thorax between two gun pods ----
  const GS = grown([[1, 0, 1], [0.6, 0.2], [0.44, 0.4], [0.56, 0.84], [-0.1, 1], [-0.6, 0.7], [-1, 0.44, 1], [-0.76, 0.16], [-0.84, 0]]), GS_IN = grown([[0.92, 0, 1], [0.5, 0.2], [0, 0.3], [-0.6, 0.24], [-0.8, 0]]);
  F.add('gunship', 0.762, K, G => { const c = G.c, lw = G.lw;
    layer(G, 0, () => { shell(G, GS, K.main, 0.25, (s, k) => {
        CP(c, [[0.5, 0.5], [0.5, 0.86], [-0.1, 0.96], [-0.5, 0.7], [-0.2, 0.46]]); c.fillStyle = tone(K.dark, k); c.fill();                                      // the pod's dark shell
        marksA(G, k, 0.0, 0.3, 1.1, 0.1);
        arcs(G, [[0.3, 0.4, 0.3, 0.7, 0.26, 0.98], [0.0, 0.4, 0.0, 0.7, -0.04, 1.0], [-0.3, 0.4, -0.34, 0.6, -0.44, 0.8], [-0.6, 0.24, -0.7, 0.4, -0.9, 0.46]], RIB);
        arcs(G, [[0.44, 0.52, 0.0, 0.5, -0.4, 0.64]], vein(0.85), 1.4 * lw); });
      for (let s = 1; s >= -1; s -= 2) { oval(c, 0.52, s * 0.68, 0.07, 0.12); c.fillStyle = '#0a0616'; c.fill(); c.strokeStyle = EDGE; c.lineWidth = lw; c.stroke(); oval(c, 0.5, s * 0.68, 0.035, 0.07); c.fillStyle = css(GREEN, 0.9); c.fill(); } });   // the pods' gun mouths
    layer(G, 0.08, () => { shell(G, GS_IN, mix(K.main, K.dark, 0.5), 0.5, () => { arcs(G, [[0.5, 0, 0.5, 0.14, 0.44, 0.24], [0.2, 0, 0.2, 0.2, 0.14, 0.3], [-0.1, 0, -0.1, 0.2, -0.16, 0.3], [-0.4, 0, -0.4, 0.2, -0.46, 0.28]], RIB); });
      throat(G, -0.8, 0, 0.07, 0.12); spineA(G, 0.1, -0.5, 4, 0.04); });
    layer(G, 0.16, () => eyeA(G, 0.5, 0, 0.18, 0.09));
    damage(G, outline(GS), [[-0.1, 0.7, 0.13], [0.3, -0.14, 0.09], [-0.3, -0.7, 0.13], [-0.5, 0.1, 0.09], [0.3, 0.6, 0.1], [-0.7, -0.3, 0.09]], 61);
  });

  // ---- the lancer: the aliens' torpedo boat, a spear with its pale warhead showing ----
  const LA = grown([[1, 0, 1], [0.7, 0.12], [0.2, 0.17], [-0.2, 0.2], [-0.5, 0.62], [-1, 0.68, 1], [-0.8, 0.2], [-0.94, 0]]), LA_HEAD = grown([[1, 0, 1], [0.84, 0.1], [0.62, 0.13], [0.56, 0]]);
  F.add('lancer', 0.7468, K, G => { const c = G.c, lw = G.lw;
    layer(G, 0, () => shell(G, LA, K.main, 0.3, (s, k) => {
      CP(c, [[-0.3, 0.26], [-0.56, 0.6], [-0.9, 0.62], [-0.74, 0.26]]); c.fillStyle = tone(K.dark, k); c.fill();                                               // the fin's membrane
      marksA(G, k, -0.5, 0.2, 0.8, 0.07);
      arcs(G, [[-0.3, 0.22, -0.5, 0.4, -0.8, 0.66], [-0.5, 0.2, -0.64, 0.4, -0.92, 0.6], [0.4, 0, 0.4, 0.1, 0.36, 0.16], [0.1, 0, 0.1, 0.12, 0.06, 0.18], [-0.2, 0, -0.2, 0.12, -0.24, 0.2], [-0.5, 0, -0.5, 0.12, -0.54, 0.2]], RIB);
      arcs(G, [[0.5, 0.09, -0.1, 0.12, -0.7, 0.16]], vein(0.85), 1.3 * lw); lamp(G, -0.9, 0.62, 0.04, GREEN, true); }));
    layer(G, 0.08, () => { shell(G, LA_HEAD, [226, 246, 234], 0.5); disc(c, 0.92, 0, 0.035); c.fillStyle = 'rgba(244,255,248,0.95)'; c.fill(); c.strokeStyle = css(GREEN, 0.9); c.lineWidth = 1.5 * lw; segs(c, [0.66, -0.12, 0.66, 0.12]);   // the warhead
      throat(G, -0.9, 0, 0.06, 0.1); spineA(G, -0.1, -0.6, 3, 0.03); });
    layer(G, 0.14, () => eyeA(G, 0.26, 0, 0.14, 0.06));
    damage(G, outline(LA), [[-0.6, 0.4, 0.11], [0.1, -0.08, 0.07], [-0.7, -0.46, 0.11], [-0.4, 0.06, 0.07], [0.44, 0.06, 0.06]], 67);
  });

  // ---- the tower: it never moves; eight lobes round a core, one barrel ----
  const TW = (() => { const h = []; for (let i = 0; i <= 8; i++) { const a = i / 8 * Math.PI, r = i % 2 ? 0.8 : 0.9; h.push([Math.cos(a) * r * 0.9 - 0.1, Math.sin(a) * r, i % 2 ? 0 : 0]); } return grown(h); })(), TW_BAR = [0.4, -0.13, 0.94, -0.11, 1, -0.07, 1, 0.07, 0.94, 0.11, 0.4, 0.13];
  F.add('tower', 3.08, K, G => { const c = G.c, lw = G.lw, kT = kOf(G, 0);
    layer(G, 0, () => { for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * TAU, x = Math.cos(a) * 0.66 - 0.1, y = Math.sin(a) * 0.7; if (Math.abs(a) < 0.5 || Math.abs(a - TAU) < 0.5) continue; PP(c, [x, y, x + Math.cos(a - 0.5) * 0.1, y + Math.sin(a - 0.5) * 0.1, x + Math.cos(a) * 0.22, y + Math.sin(a) * 0.22, x + Math.cos(a + 0.5) * 0.1, y + Math.sin(a + 0.5) * 0.1]); c.fillStyle = tone(K.dark, kT); c.fill(); c.strokeStyle = EDGE; c.lineWidth = lw; c.stroke(); }   // spines
      shell(G, TW, K.main, 0.3, (s, k) => { const ribs = [], veins = [];
        for (let i = 0; i <= 4; i++) { const a = i / 4 * Math.PI, ca = Math.cos(a), sa = Math.sin(a); ribs.push([ca * 0.42 - 0.1, sa * 0.42, ca * 0.6 - 0.1 + sa * 0.06, sa * 0.6 - ca * 0.06, ca * 0.8 - 0.1, sa * 0.88]); }
        for (let i = 0; i < 4; i++) { const a = (i + 0.5) / 4 * Math.PI, b = a + 0.3; veins.push([Math.cos(a) * 0.46 - 0.1, Math.sin(a) * 0.46, Math.cos(b) * 0.6 - 0.1, Math.sin(b) * 0.6, Math.cos(a) * 0.72 - 0.1, Math.sin(a) * 0.76]); }
        c.fillStyle = tone(K.dark, k); for (let i = 0; i < 4; i++) { const a = (i + 0.5) / 4 * Math.PI; oval(c, Math.cos(a) * 0.62 - 0.1, Math.sin(a) * 0.64, 0.1, 0.1); c.fill(); }
        arcs(G, ribs, RIB); arcs(G, veins, vein(0.8), 1.3 * lw);
        for (let i = 0; i < 4; i++) { const a = (i + 0.5) / 4 * Math.PI; lamp(G, Math.cos(a) * 0.62 - 0.1, Math.sin(a) * 0.64, 0.035, GREEN, blink(G, i, 0.7) || i % 2 === 0); } }); });
    layer(G, 0.06, () => { c.save(); c.translate(-G.L[0] * 0.02, -G.L[1] * 0.02); PP(c, TW_BAR); c.fillStyle = F.SHADE; c.fill(); c.restore();
      PP(c, TW_BAR); const g = c.createLinearGradient(0, -0.13, 0, 0.13); g.addColorStop(0, tone(K.metal, kOf(G, -0.6) + 0.5)); g.addColorStop(1, tone(K.metal, kOf(G, 0.6) + 0.5)); c.fillStyle = g; c.fill(); c.strokeStyle = EDGE; c.lineWidth = lw; c.stroke();
      c.fillStyle = tone(K.main, kT); c.fillRect(0.56, -0.125, 0.06, 0.25); c.fillRect(0.78, -0.118, 0.04, 0.236); oval(c, 0.985, 0, 0.03, 0.055); c.fillStyle = css(GREEN, 0.9); c.fill();                    // the barrel, its bands and its lit mouth
      disc(c, -0.1, 0, 0.42); c.fillStyle = tone(mix(K.main, K.dark, 0.6), kT); c.fill(); c.strokeStyle = EDGE; c.stroke();
      const ring = []; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; ring.push(-0.1 + Math.cos(a) * 0.26, Math.sin(a) * 0.26, -0.1 + Math.cos(a) * 0.42, Math.sin(a) * 0.42); } c.strokeStyle = RIB; segs(c, ring); if (G.lead) { c.strokeStyle = css(GOLD); c.lineWidth = 2 * lw; disc(c, -0.1, 0, 0.34); c.stroke(); } });
    layer(G, 0.12, () => eyeA(G, -0.1, 0, 0.22, 0.22));
    damage(G, c => { curve(c, TW); F.PT(c, TW_BAR); }, [[-0.4, 0.5, 0.09], [0.3, -0.5, 0.08], [-0.6, -0.4, 0.09], [0.1, 0.62, 0.08], [0.7, 0.04, 0.05], [-0.7, 0.1, 0.07]], 71);
  });

  // ---- the mothership: a wide swept body, two wing lobes, a deep notch in the tail (the game's own outline, src/shiplook.js) ----
  const MO = grown([[1, 0, 1], [0.66, 0.12], [0.36, 0.26], [0.2, 0.7], [0.1, 0.98], [-0.5, 1.04], [-0.96, 1.0, 1], [-0.7, 0.66], [-0.44, 0.38], [-0.7, 0.2], [-0.94, 0.1, 1], [-0.6, 0]]),
    MO_SPINE = grown([[0.94, 0, 1], [0.6, 0.1], [0.24, 0.14], [-0.3, 0.2], [-0.56, 0.16], [-0.66, 0]]), MO_LOBE = [[0.1, 0.5], [0.0, 0.86], [-0.4, 0.94], [-0.74, 0.9], [-0.5, 0.62], [-0.2, 0.46]];
  F.add('mother', 10, K, G => { const c = G.c, lw = G.lw, kT = kOf(G, 0);
    layer(G, 0, () => shell(G, MO, K.main, 0.22, (s, k) => {
      CP(c, MO_LOBE); c.fillStyle = tone(mix(K.main, K.dark, 0.6), k); c.fill(); c.strokeStyle = EDGE; c.lineWidth = lw; c.stroke();                                        // the wing lobe
      CP(c, [[0.3, 0.3], [0.16, 0.56], [-0.1, 0.4], [-0.36, 0.34], [-0.1, 0.24]]); c.fillStyle = tone(K.lite, k - 0.05); c.fill();                                        // the shoulder's pale plate
      marksA(G, k, -0.1, 0.2, 1.1, 0.05);
      const ribs = []; for (let i = 0; i < 9; i++) { const u = i / 8, x = lerp(0.24, -0.62, u); ribs.push([x, 0.2 + u * 0.1, x - 0.06, 0.6, x - 0.2 - u * 0.1, 1.04]); } arcs(G, ribs, RIB);
      arcs(G, [[0.2, 0.34, 0.06, 0.7, 0.06, 0.98], [0.6, 0.12, 0.3, 0.2, 0.24, 0.5]], 'rgba(244,232,255,0.3)', 1.5 * lw);                                                // the leading edge's worn light
      arcs(G, [[0.0, 0.56, -0.3, 0.6, -0.64, 0.88], [-0.06, 0.74, -0.3, 0.8, -0.56, 0.92], [0.16, 0.3, -0.1, 0.3, -0.4, 0.4]], vein(0.8), 1.6 * lw);
      pores(G, 0.02, 0.6, -0.5, 0.78, 7, 0.016); pores(G, -0.02, 0.82, -0.4, 0.9, 5, 0.013); pores(G, 0.5, 0.2, 0.26, 0.3, 4, 0.012);                                     // rows of lit pores
      c.fillStyle = '#0a0616'; for (let i = 0; i < 3; i++) { oval(c, -0.1 - i * 0.14, 0.5 + i * 0.03, 0.045, 0.022); c.fill(); }                                           // the lobe's hangar mouths
      throat(G, -0.86, 0.12, 0.05, 0.05); throat(G, -0.9, 0.98, 0.035, 0.03);
      for (let i = 0; i < 5; i++) { const x = 0.1 - i * 0.28; PP(c, [x, 1.02, x - 0.04, 1.0, x - 0.1, 1.07, x - 0.02, 1.04]); c.fillStyle = tone(K.dark, k - 0.1); c.fill(); } }));
    layer(G, 0.05, () => { shell(G, MO_SPINE, mix(K.main, K.dark, 0.45), 0.5, (s, k) => { const r = []; for (let i = 0; i < 10; i++) { const x = 0.66 - i * 0.13; r.push([x, 0, x, 0.1, x - 0.06, 0.2]); } arcs(G, r, RIB);
        c.fillStyle = tone(K.lite, k); for (let i = 0; i < 4; i++) { oval(c, 0.1 - i * 0.14, 0.09, 0.04, 0.025); c.fill(); } pores(G, 0.5, 0.05, -0.5, 0.11, 9, 0.011); });
      for (let s = 1; s >= -1; s -= 2) throat(G, -0.6, s * 0.07, 0.05, 0.05);
      if (G.lead) { c.fillStyle = css(GOLD); for (let i = 0; i < 6; i++) { oval(c, 0.2 - i * 0.12, 0, 0.02, 0.03); c.fill(); } } });
    layer(G, 0.1, () => { F.raised(G, () => oval(c, 0.34, 0, 0.2, 0.1), tone(K.dark, kT), 0.012); eyeA(G, 0.36, 0, 0.15, 0.065);                                            // the great eye, and two small ones
      eyeA(G, 0.7, 0, 0.07, 0.03); for (let s = 1; s >= -1; s -= 2) eyeA(G, 0.1, s * 0.4, 0.05, 0.035); });
    damage(G, outline(MO), [[-0.2, 0.6, 0.08], [0.3, -0.14, 0.06], [-0.4, -0.8, 0.09], [0.0, 0.3, 0.06], [-0.3, -0.3, 0.07], [0.1, 0.84, 0.07], [0.6, 0.04, 0.04], [-0.6, -0.5, 0.07]], 73);
  });
})();
