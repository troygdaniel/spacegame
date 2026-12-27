// ---------- PAINTED SHIPS, THE PIRATES (the kit and the rules are src/paintships_fleet.js, which loads first; without it this file does nothing) ----------
// One family: pink-red to crimson plates with dark trim, forward-swept claws and one glowing amber eye for a canopy (the sampler's pirate, PA.pirate: the cutter is that ship). Each class has its own outline:
// the skiff a light arrowhead with hooked tips and one engine, the cutter the forked nose and the claws, the brute a wide armoured block with three guns, the torpedo boat a dark tube with its pale warhead
// showing, the leader a ship the cruiser's length with a ram, a broadside and gold trim.
// o.leader: a wing's leader wears GOLD where the others wear pale trim, and a gold spine. o.ace: the ace wears BONE-WHITE slashes across both wings and a white nose.
// skiff0, cutter0 and brute0 are the story's ship with no cockpit (src/m2story.js, u.m2look): the same hull with a pale blank plate where the eye is.
(function () {
  if (typeof PAINTFLEET !== 'object' || !PAINTFLEET) return;
  const F = PAINTFLEET, { PAINT, GOLD, GOLDHI, BONE, WHITE, EDGE, SEAM, clamp, lerp, css, mix, tone, PP, mirr, segs, rr, disc, oval, kOf, layer, sides, grad, plate, seams, rootShade, worn, nozzle, raised, lamp, hazard, damage, polys, digit } = F, K = PAINT.pirate;
  const trimOf = G => G.lead ? GOLD : G.ace ? BONE : K.trim;
  // the eye: a dark socket in a metal frame, the amber slit and its glint; bare: a pale blank plate (no cockpit)
  const eye = (G, x0, x1, hw, bare) => { const c = G.c, m = (x0 + x1) / 2, sock = [x0, 0, m, hw, x1, 0, m, -hw], k = 0.47;
    PP(c, sock); c.fillStyle = bare ? tone([213, 221, 230], kOf(G, 0) + 0.2) : '#16020a'; c.fill(); c.strokeStyle = css(G.lead ? GOLD : K.metal); c.lineWidth = (G.lead ? 1.8 : 1.2) * G.lw; c.stroke(); if (bare) { c.strokeStyle = SEAM; c.lineWidth = G.lw; segs(c, [m, -hw, m, hw]); return; }
    PP(c, [lerp(m, x0, 0.75), 0, m, hw * k, lerp(m, x1, 0.7), 0, m, -hw * k]); c.fillStyle = 'rgb(255,206,84)'; c.fill();
    oval(c, m + clamp(G.L[0], -0.6, 0.6) * (x0 - x1) * 0.28, 0, (x0 - x1) * 0.07, hw * 0.16); c.fillStyle = 'rgba(255,236,240,0.9)'; c.fill(); };
  const teeth = (G, x0, y0, x1, y1, n, k) => { const c = G.c; c.fillStyle = tone(trimOf(G), k); c.beginPath(); for (let i = 0; i < n; i++) { const u = i / n, x = lerp(x0, x1, u), y = lerp(y0, y1, u); c.moveTo(x, y); c.lineTo(x + 0.045, y + 0.1); c.lineTo(x - 0.1, y + 0.075); c.closePath(); } c.fill(); };   // teeth along a leading edge
  const marks = (G, k, a) => { const c = G.c; if (G.ace) { c.fillStyle = tone(BONE, k + 0.25); PP(c, a); c.fill(); PP(c, a.map((v, i) => i % 2 ? v : v - 0.2)); c.fill(); } };   // the ace's two slashes across a wing
  const spine = (G, x0, x1, w) => { if (!G.lead && !G.ace) return; const c = G.c; c.fillStyle = css(G.lead ? GOLD : BONE); c.fillRect(x1, -w, x0 - x1, w * 2); if (G.lead) { c.fillStyle = css(GOLDHI); c.fillRect(x1, -w * 0.3, x0 - x1, w * 0.6); } };

  // ---- the skiff: fast and light ----
  const SK_WING = [0.5, 0.1, -0.3, 0.52, -0.02, 0.76, -0.3, 0.82, -0.62, 0.66, -0.98, 0.7, -0.72, 0.3, -0.8, 0.1], SK_BODY = [1, 0, 0.74, 0.07, 0.4, 0.14, -0.6, 0.15, -0.86, 0.1, -0.92, 0];
  const skiff = bare => G => { const c = G.c, lw = G.lw;
    sides(G, 0, s => { const kW = kOf(G, 0);
      plate(G, SK_WING, grad(G, 0.3, 0.2, -0.7, 0.6, K.main, kW), () => {
        PP(c, [-0.1, 0.34, -0.3, 0.52, -0.6, 0.6, -0.66, 0.3]); c.fillStyle = tone(K.dark, kW); c.fill(); PP(c, [-0.3, 0.52, -0.02, 0.76, -0.3, 0.82, -0.44, 0.66]); c.fillStyle = tone(trimOf(G), kW + 0.05); c.fill();   // the dark inner plate and the hook
        PP(c, [-0.62, 0.66, -0.98, 0.7, -0.78, 0.4]); c.fillStyle = tone(K.metal, kW + 0.2); c.fill();
        marks(G, kW, [0.2, 0.1, 0.08, 0.1, -0.5, 0.9, -0.38, 0.9]);
        seams(G, [0.1, 0.12, -0.44, 0.66, -0.4, 0.12, -0.62, 0.66]); rootShade(G, s, -0.8, 0.4, 0.14, 0.1); });
      worn(G, [0.46, 0.13, -0.28, 0.51]);
    });
    sides(G, 0.07, s => { const kF = kOf(G, s * 0.5);
      plate(G, SK_BODY, tone(mix(K.main, K.dark, 0.45), kF), () => { c.fillStyle = tone(trimOf(G), kOf(G, s * 0.5, 0.35)); c.fillRect(0.76, 0, 0.3, 0.1); c.fillStyle = tone(K.metal, kF + 0.15); c.fillRect(-0.5, 0, 0.12, 0.2); c.fillStyle = tone(K.main, kF + 0.1); c.fillRect(-0.34, 0, 0.05, 0.2);
        seams(G, [0.76, 0, 0.76, 0.1, 0.02, 0, 0.02, 0.2, -0.7, 0, -0.7, 0.2]); });
    });
    layer(G, 0.07, () => { c.fillStyle = '#100a10'; c.fillRect(-1, -0.1, 0.1, 0.2); c.fillStyle = css(mix(K.glow, WHITE, 0.4), 0.7); c.fillRect(-1, -0.06, 0.04, 0.12); c.strokeStyle = EDGE; c.lineWidth = lw; c.strokeRect(-1, -0.1, 0.1, 0.2);   // one engine
      spine(G, 0.0, -0.86, 0.03); c.strokeStyle = 'rgba(3,7,18,0.5)'; c.lineWidth = lw; segs(c, [0.98, 0, 0.02, 0]); });
    layer(G, 0.14, () => eye(G, 0.66, 0.1, 0.085, bare));
    damage(G, polys([mirr(SK_BODY), SK_WING, SK_WING.map((v, i) => i % 2 ? -v : v)]), [[-0.4, 0.4, 0.12], [0.2, -0.08, 0.08], [-0.6, -0.5, 0.12], [-0.5, 0.04, 0.08], [-0.2, -0.3, 0.1]], 31);
  };
  F.add('skiff', 0.684, K, skiff(false)); F.add('skiff0', 0.684, K, skiff(true));

  // ---- the cutter: the sampler's pirate (the forked nose, the forward-swept claws) ----
  const P_HULL = [0.55, 0, 1, 0.17, 0.86, 0.26, 0.2, 0.27, 0.42, 0.74, 0.2, 0.8, -0.5, 0.5, -0.86, 0.56, -0.7, 0.2, -0.95, 0.16, -1.02, 0.15, -1.02, 0.03, -0.95, 0], P_WING = [0.2, 0.27, 0.42, 0.74, 0.2, 0.8, -0.5, 0.5, -0.86, 0.56, -0.7, 0.2], P_BODY = [0.55, 0, 1, 0.17, 0.86, 0.26, 0.2, 0.27, -0.7, 0.2, -0.95, 0.16, -0.95, 0], P_PRONG = [1, 0.17, 0.86, 0.26, 0.66, 0.24, 0.7, 0.07];
  const cutter = bare => G => { const c = G.c, lw = G.lw;
    sides(G, 0, s => { const kW = kOf(G, 0);
      plate(G, P_WING, grad(G, 0.4, 0.5, -0.6, 0.4, K.main, kW, 0.1), () => {
        PP(c, [0.1, 0.27, 0.28, 0.66, 0.1, 0.7, -0.34, 0.44, -0.4, 0.27]); c.fillStyle = tone(K.dark, kW); c.fill();
        PP(c, [-0.5, 0.5, -0.9, 0.6, -0.72, 0.3]); c.fillStyle = tone(K.metal, kW + 0.2); c.fill();
        marks(G, kW, [0.14, 0.2, 0.04, 0.2, -0.3, 0.9, -0.2, 0.9]);
        teeth(G, 0.215, 0.3, 0.4, 0.7, 4, kW);
        seams(G, [-0.05, 0.27, -0.2, 0.62, -0.42, 0.27, -0.5, 0.5]); rootShade(G, s, -0.7, 0.2, 0.2, 0.17); });
    });
    sides(G, 0.07, s => { const kF = kOf(G, s * 0.5);
      c.fillStyle = '#100a10'; c.fillRect(-1.03, 0.03, 0.1, 0.12); c.fillStyle = css(mix(K.glow, WHITE, 0.4), 0.7); c.fillRect(-1.03, 0.055, 0.035, 0.07);
      plate(G, P_BODY, tone(mix(K.main, K.dark, 0.45), kF), () => { PP(c, P_PRONG); c.fillStyle = tone(trimOf(G), kF); c.fill();
        c.fillStyle = tone(K.metal, kF + 0.15); c.fillRect(-0.52, 0, 0.12, 0.3); c.fillStyle = tone(K.main, kF + 0.1); c.fillRect(-0.36, 0, 0.05, 0.3); c.fillRect(0.02, 0.15, 0.5, 0.035);
        seams(G, [0.2, 0, 0.2, 0.3, -0.7, 0, -0.7, 0.3, 0.66, 0.05, 0.66, 0.3]); });
    });
    layer(G, 0.07, () => { spine(G, 0.0, -0.95, 0.035); c.strokeStyle = 'rgba(3,7,18,0.5)'; c.lineWidth = lw; segs(c, [0.55, 0, -0.95, 0]); });
    layer(G, 0.14, () => eye(G, 0.52, 0.04, 0.075, bare));
    damage(G, polys([mirr(P_HULL)]), [[-0.2, 0.44, 0.12], [0.3, -0.12, 0.08], [-0.4, -0.4, 0.12], [-0.6, 0.06, 0.08], [0.1, -0.5, 0.1], [0.7, 0.16, 0.06]], 37);
  };
  F.add('cutter', 0.708, K, cutter(false)); F.add('cutter0', 0.708, K, cutter(true));

  // ---- the brute: a slow heavy gun, a three-shot spread ----
  const BR_HULL = [0.6, 0, 1, 0.22, 0.94, 0.4, 0.5, 0.5, 0.36, 0.84, -0.56, 0.9, -1, 0.56, -0.86, 0.2, -1, 0.16, -1, 0], BR_SHO = [0.5, 0.5, 0.36, 0.84, -0.56, 0.9, -1, 0.56, -0.86, 0.3, 0.2, 0.3], BR_BODY = [0.6, 0, 1, 0.22, 0.94, 0.4, 0.5, 0.5, 0.2, 0.36, -0.86, 0.3, -1, 0.16, -1, 0];
  const brute = bare => G => { const c = G.c, lw = G.lw;
    sides(G, 0, s => { const kW = kOf(G, s * 0.2);
      c.fillStyle = '#14171e'; c.fillRect(0.3, 0.6, 0.42, 0.06); c.fillStyle = tone(K.metal, kW + 0.3); c.fillRect(0.66, 0.59, 0.07, 0.08);                    // a shoulder gun
      plate(G, BR_SHO, grad(G, 0.4, 0.5, -0.8, 0.7, K.main, kW, 0.1), () => {
        PP(c, [0.12, 0.42, 0.04, 0.74, -0.5, 0.78, -0.6, 0.42]); c.fillStyle = tone(K.dark, kW); c.fill();                                                    // the armour's dark inset
        PP(c, [-0.56, 0.9, -1, 0.56, -0.9, 0.4, -0.6, 0.62]); c.fillStyle = tone(K.metal, kW + 0.2); c.fill();
        c.fillStyle = tone(trimOf(G), kW + 0.05); PP(c, [0.5, 0.5, 0.36, 0.84, 0.24, 0.84, 0.36, 0.5]); c.fill();                                             // the shoulder's pale edge
        marks(G, kW, [0.0, 0.3, -0.12, 0.3, -0.3, 0.95, -0.18, 0.95]);
        c.fillStyle = 'rgba(8,4,8,0.6)'; for (let i = 0; i < 4; i++) disc(c, -0.04 - i * 0.14, 0.82, 0.018), c.fill();                                        // rivets
        seams(G, [-0.2, 0.3, -0.24, 0.88, -0.6, 0.3, -0.6, 0.62, 0.2, 0.36, 0.12, 0.84], true); rootShade(G, s, -0.86, 0.3, 0.3, 0.14); });
    });
    sides(G, 0.08, s => { const kF = kOf(G, s * 0.45);
      nozzle(G, -0.98, 0.03, 0.15, 0.7);
      plate(G, BR_BODY, tone(mix(K.main, K.dark, 0.45), kF), () => { PP(c, [1, 0.22, 0.94, 0.4, 0.7, 0.44, 0.72, 0.1]); c.fillStyle = tone(trimOf(G), kOf(G, s * 0.45, 0.3)); c.fill();   // the jaw's prong
        c.fillStyle = tone(K.metal, kF + 0.15); c.fillRect(-0.6, 0, 0.14, 0.34); c.fillStyle = tone(K.main, kF + 0.1); c.fillRect(-0.42, 0, 0.06, 0.34); c.fillRect(-0.1, 0.2, 0.5, 0.04);
        hazard(G, -0.3, 0.1, 0.26, 0.31, 0.03, F.INK);
        seams(G, [0.3, 0, 0.3, 0.4, -0.72, 0, -0.72, 0.32, 0.72, 0.1, 0.7, 0.44], true); });
    });
    layer(G, 0.08, () => { c.fillStyle = '#14171e'; c.fillRect(0.5, -0.035, 0.4, 0.07); c.fillStyle = tone(K.metal, 0.9); c.fillRect(0.84, -0.045, 0.07, 0.09);   // the middle gun, in the notch
      spine(G, 0.1, -1, 0.045); c.strokeStyle = 'rgba(3,7,18,0.5)'; c.lineWidth = lw; segs(c, [0.5, 0, -1, 0]); });
    layer(G, 0.16, () => eye(G, 0.46, -0.06, 0.1, bare));
    damage(G, polys([mirr(BR_HULL)]), [[-0.2, 0.6, 0.13], [0.3, -0.16, 0.09], [-0.5, -0.56, 0.13], [-0.7, 0.1, 0.09], [0.2, -0.64, 0.1], [0.74, 0.26, 0.07]], 41);
  };
  F.add('brute', 0.756, K, brute(false)); F.add('brute0', 0.756, K, brute(true));

  // ---- the torpedo boat: a slow dark tube with the warhead showing ----
  const TB_FIN = [-0.2, 0.18, -0.48, 0.66, -1, 0.66, -0.84, 0.18], TB_TUBE = [0.66, 0, 0.62, 0.2, -0.86, 0.2, -1, 0.12, -1, 0], TB_HEAD = [1, 0, 0.9, 0.1, 0.66, 0.17, 0.66, 0];
  F.add('tboat', 0.7468, K, G => { const c = G.c, lw = G.lw;
    sides(G, 0, s => { const kW = kOf(G, 0);
      plate(G, TB_FIN, grad(G, -0.3, 0.2, -0.9, 0.6, K.main, kW), () => { PP(c, [-0.5, 0.2, -0.62, 0.5, -0.9, 0.5, -0.8, 0.2]); c.fillStyle = tone(K.dark, kW); c.fill(); teeth(G, -0.3, 0.26, -0.5, 0.62, 3, kW); marks(G, kW, [-0.5, 0.1, -0.6, 0.1, -0.76, 0.7, -0.66, 0.7]); seams(G, [-0.62, 0.2, -0.7, 0.66]); rootShade(G, s, -0.86, -0.2, 0.2, 0.12); });
    });
    sides(G, 0.08, s => { const kF = kOf(G, s * 0.6);
      nozzle(G, -0.98, 0.01, 0.1, 0.6);
      plate(G, TB_TUBE, grad(G, 0, 0, 0, 0.2, K.metal, kF + 0.3, 0.2), () => { c.fillStyle = tone(K.main, kF + 0.05); c.fillRect(0.2, 0, 0.1, 0.22); c.fillRect(-0.3, 0, 0.05, 0.22); c.fillStyle = tone(K.dark, kF); c.fillRect(-1, 0, 0.3, 0.22);
        hazard(G, 0.44, 0.64, 0, 0.21, 0.035, [244, 196, 60]); seams(G, [0.44, 0, 0.44, 0.2, 0.0, 0, 0.0, 0.2, -0.7, 0, -0.7, 0.2], true); });
      plate(G, TB_HEAD, grad(G, 1, 0, 0.66, 0, [240, 236, 226], kOf(G, s * 0.6, 0.4) + 0.1, 0.12), () => { c.fillStyle = css([236, 60, 70]); c.fillRect(0.74, 0, 0.05, 0.2); });   // the warhead: pale, a red band
    });
    layer(G, 0.08, () => { spine(G, 0.0, -0.9, 0.03); disc(c, 0.95, 0, 0.035); c.fillStyle = 'rgba(255,244,214,0.95)'; c.fill(); c.strokeStyle = 'rgba(3,7,18,0.5)'; c.lineWidth = lw; segs(c, [0.64, 0, -0.98, 0]); });
    layer(G, 0.15, () => eye(G, 0.4, 0.04, 0.07, false));
    damage(G, polys([mirr(TB_TUBE), mirr(TB_HEAD), TB_FIN, TB_FIN.map((v, i) => i % 2 ? -v : v)]), [[-0.6, 0.4, 0.11], [0.1, -0.08, 0.08], [-0.7, -0.44, 0.11], [-0.4, 0.06, 0.08], [0.5, 0.06, 0.06]], 43);
  });

  // ---- the pirate leader: a rival the cruiser's length; a ram, a broadside, gold trim ----
  const PL_HULL = [1, 0, 0.84, 0.1, 0.56, 0.17, 0.3, 0.2, 0.5, 0.62, 0.24, 0.72, -0.5, 0.62, -0.88, 0.72, -0.76, 0.36, -1, 0.3, -1, 0], PL_WING = [0.3, 0.2, 0.5, 0.62, 0.24, 0.72, -0.5, 0.62, -0.88, 0.72, -0.76, 0.3], PL_BODY = [1, 0, 0.84, 0.1, 0.56, 0.17, 0.3, 0.2, -0.76, 0.3, -1, 0.3, -1, 0];
  F.add('pirateleader', 3.68, K, G => { const c = G.c, lw = G.lw, kT = kOf(G, 0); G.lead = true;
    sides(G, 0, s => { const kW = kOf(G, s * 0.15);
      plate(G, PL_WING, grad(G, 0.4, 0.4, -0.8, 0.6, K.main, kW, 0.1), () => {
        PP(c, [0.16, 0.3, 0.3, 0.6, 0.14, 0.64, -0.44, 0.54, -0.5, 0.3]); c.fillStyle = tone(K.dark, kW); c.fill();                                            // the gun deck's dark plate
        PP(c, [-0.5, 0.62, -0.88, 0.72, -0.78, 0.42, -0.56, 0.46]); c.fillStyle = tone(K.metal, kW + 0.2); c.fill();
        c.fillStyle = tone(GOLD, kW + 0.15); c.fillRect(-0.62, 0.28, 0.03, 0.5); c.fillRect(-0.57, 0.28, 0.012, 0.5);                                         // gold bands
        teeth(G, 0.33, 0.24, 0.5, 0.6, 5, kW + 0.15);
        for (let i = 0; i < 3; i++) { const x = 0.02 - i * 0.16; c.fillStyle = '#0c0608'; c.fillRect(x, 0.5, 0.07, 0.09); c.fillStyle = tone(K.metal, kW + 0.35); c.fillRect(x + 0.015, 0.56, 0.04, 0.09); c.fillStyle = tone(GOLD, kW + 0.1); c.fillRect(x - 0.01, 0.485, 0.09, 0.014); }   // the broadside: three ports a side
        seams(G, [0.1, 0.22, 0.2, 0.7, -0.14, 0.24, -0.1, 0.66, -0.38, 0.26, -0.36, 0.64, -0.76, 0.3, -0.5, 0.46], true); rootShade(G, s, -0.76, 0.3, 0.22, 0.14);
        c.fillStyle = 'rgba(8,4,8,0.55)'; for (let i = 0; i < 6; i++) { disc(c, 0.2 - i * 0.12, 0.33, 0.01); c.fill(); } });
      worn(G, [0.32, 0.22, 0.5, 0.6]);
    });
    sides(G, 0.08, s => { const kF = kOf(G, s * 0.45);
      nozzle(G, -0.98, 0.03, 0.13, 0.7); nozzle(G, -0.98, 0.16, 0.27, 0.7);
      plate(G, PL_BODY, tone(mix(K.main, K.dark, 0.45), kF), () => {
        PP(c, [1, 0, 0.84, 0.1, 0.66, 0.145, 0.7, 0]); c.fillStyle = tone(GOLD, kOf(G, s * 0.45, 0.4) + 0.1); c.fill();                                        // the ram's gold cap
        c.fillStyle = tone(K.metal, kF + 0.15); c.fillRect(-0.66, 0, 0.1, 0.32); c.fillStyle = tone(K.main, kF + 0.1); c.fillRect(-0.5, 0, 0.04, 0.32); c.fillRect(-0.2, 0.14, 0.7, 0.03);
        c.fillStyle = tone(GOLD, kF + 0.1); c.fillRect(0.42, 0, 0.025, 0.3); c.fillStyle = tone(K.dark, kF - 0.1); c.fillRect(-1, 0, 0.22, 0.32);
        seams(G, [0.56, 0, 0.56, 0.17, 0.2, 0, 0.2, 0.24, -0.16, 0, -0.16, 0.26, -0.78, 0, -0.78, 0.32], true); });
      raised(G, () => disc(c, 0.3, 0.1, 0.034), tone(K.metal, kT + 0.35), 0.012); c.fillStyle = '#14171e'; c.fillRect(0.31, 0.092, 0.1, 0.016);              // the small guns it shoots while it circles
      raised(G, () => disc(c, -0.3, 0.14, 0.034), tone(K.metal, kT + 0.35), 0.012); c.fillStyle = '#14171e'; c.fillRect(-0.29, 0.132, 0.1, 0.016);
    });
    layer(G, 0.08, () => { c.fillStyle = css(GOLD); c.fillRect(-0.76, -0.022, 0.8, 0.044); c.fillStyle = css(GOLDHI); c.fillRect(-0.76, -0.007, 0.8, 0.014); c.strokeStyle = 'rgba(3,7,18,0.5)'; c.lineWidth = lw; segs(c, [0.98, 0, 0.5, 0]);
      c.fillStyle = css(GOLD); c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, r = i % 2 ? 0.03 : 0.075; c.lineTo(-0.88 + Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); c.strokeStyle = EDGE; c.stroke(); });   // the leader's star on the stern
    layer(G, 0.17, () => { raised(G, () => rr(c, -0.02, -0.1, 0.42, 0.2, 0.04), tone(K.dark, kT + 0.1), 0.025); eye(G, 0.5, 0.06, 0.075, false); });          // the bridge: the eye, in a gold frame
    damage(G, polys([mirr(PL_HULL)]), [[-0.2, 0.44, 0.08], [0.4, -0.1, 0.05], [-0.4, -0.4, 0.08], [-0.7, 0.12, 0.07], [0.1, -0.5, 0.07], [0.7, 0.06, 0.04], [-0.86, -0.2, 0.06]], 47);
  });
})();
