// ---------- THE PIRATES LOOK LIKE SHIPS: a faceted, lit hull for the skiff, the cutter and the brute (Troy, 21 Dec 2026: "the enemy ships look nicer") ----------
// Tonight the pirate fighters were drawn as long as the fighter he flies (src/camptoughpirates.js), and at that size the flat-cut pictures (src/shiplook.js: one pink outline, one darker facet) read as
// blown-up icons beside Hale's ship. Here each of the three kinds gets a small SOLID ship of flat plates, built and painted by the same two things Hale's own fighter is (src/fighters4.js f4Faces, f4Bell;
// src/aceflightbody.js campBodyPaint): the light from the upper left of the screen, a dark edge, a belly, engine bells with soot, a canopy with a glint. So the two sides belong in one game, and a pirate
// that banks, rolls or loops (ace flight, src/aceflightlook.js) is seen from the side it shows, not squashed.
//   SKIFF    light and fast: a needle hull, two long swept wings whose tips trail behind the stern (an arrowhead), ONE engine in the notch, two small fins, hot pink wing tips
//   CUTTER   a gun fighter: two gun booms forward of the nose (twin prongs), forward-swept wings, TWO engines, orange boom tips
//   BRUTE    a gunship: a wide armoured hull with a forked prow, a broad visor, THREE engines, an orange band across its back
// The hostile colour family is kept (the target panel, the edge arrows and the rings are the flat look's pink): dark maroon plates, rose where the light falls, hot pink and orange for the accents and the engines.
// The engines' glow follows the ship's thrust (its speed and how hard it speeds up, eased; look3dStep, src/look3d.js, as his wing's exhaust does). Under half its hull a pirate is scorched: soot on the
// plates, an ember that flickers, an engine that stutters.
// LOOK ONLY. The sim is not read into a rule or written: no size, hit circle, speed or shot changes, no random number is drawn (the seeded stream is the same), the ship's picture is as long and as wide on
// the screen as the flat one it replaces (its canvas is the flat picture's width, so every ring, bar, label and trail that goes by the sprite's size stays where it was). The torpedo boats, the pirate leader,
// the aliens, the neutrals and every ship of his keep the pictures they had. Far out, where a ship is its signal shape (src/shiplookglyph.js), nothing changes. The story's ship with no cockpit
// (src/m2story.js: u.m2look, the look table's `bare`) has a pale blank plate where the canopy is, as its flat picture has.
// THE SWITCH: CAMP.flags.nicefoes (ON), the address ?nicefoes=0: the flat-cut pictures exactly as they were. It rides on the two looks it belongs to: the flat-cut look (slookOn) and the 3D look of his own
// ships (look3dOn); with either off the pirates are what they were. tests/nicefoes.mjs.
//   niceFoesOn()                 the switch (the flag, and no ?nicefoes=0)
//   niceFoesPick(u)              PURE: the kind whose new picture the unit u wears ('skiff', 'cutter', 'brute'), or '' (not a pirate fighter, or the switch is off)
//   niceFoesWears(u, far, flat, l3d)   PURE: does its sprite wear it now (far: it is its signal shape; flat, l3d: the two looks are on)
//   niceFoesMesh(kind, hurt, bare)     the solid shape (points, faces, what is painted on top), made once: for campBodyPaint
//   niceFoesHurt(u)              PURE: is it under NICEFOES.half of its hull
//   niceFoesStep(st, u, dt)      PURE: one frame of a ship's picture state (its thrust, its bank), from what the sim says; nothing of u is written
//   niceFoesSig(st, M, head, hurt, t)  PURE: what the picture depends on, as a string: the same string, the same picture (it is not painted again)
//   niceFoesSize(kind)           the canvas of a kind: { w (px, square), L (the hull's length in it), scale (the sprite's base scale) }
//   niceFoesPaint(ctx, kind, M, o)     one ship into a 2D context: o { x, y, L, rot, thrust, hurt, bare, t }
//   niceFoesSync(scene, u, sp, F)      from the scene's sync, after the other looks and before ace flight's: the sprite's picture, painted when it changed
//   niceFoesSweep(scene)         after the ships' pass: the canvases of ships that are gone are kept a moment (a kill's white flash wears the picture), then used again
const NICEFOES = {
  half: 0.5,                              // under this share of its hull a pirate shows it
  bake: 112,                              // the hull's length in a ship's own canvas, px (a pirate is about 50 px long in the world and shown up to three times closer)
  pad: 3,                                 // the margin round the hull in the world, px: the flat look's own (SLOOKDRAW.padSized), so the picture is the same width
  cap: 8,                                 // the most pictures painted again in one frame (the others keep theirs one frame more)
  q: { head: 0.09, att: 0.03, thrust: 0.07 }, // how far the heading (rad: the light), the attitude and the thrust move before a picture is painted again
  flick: 80,                              // ms: a scorched ship's ember and engine flicker in steps this long
  keep: 2500,                             // ms a dead ship's canvas is left alone before another ship may take it
  sheen: -0.12, bright: ['nose', 'prow', 'pin', 'sidef', 'tip'], // a plate is this much darker than the light alone makes it (maroon stays maroon under the white light), but for the few plates that catch it
  glow: '#ff5f93', hot: '#ffb45a',        // the engines' glow (the hostile pink, hotter) and the accents' orange
  rgb: null,                              // the glow as the painter's { a, b, n } (made at the first mesh)
  line: '#12060c', edge: '#ff7fb0',       // a plate's thin dark seam, and the light line along the leading edges
  glass: ['#ffc27a', '#8a2a44', '#1a0810'], // the canopy: an amber glint at the front, wine glass, nearly black at the back
  barePlate: '#d5dde6',                   // the ship with no cockpit: the pale blank plate (SLOOKDRAW.bare)
  kinds: {
    // corners [x, y, height] in units of the hull's length, nose at +x, the starboard side (the other is its mirror); the edge of the ship is at height 0, the spine and the crests stand up from it
    skiff: {
      pt: { N: [.5, 0, 0], Pn: [.3, 0, .03], P0: [.06, 0, .062], P1: [-.2, 0, .055], T: [-.33, 0, .03], S0: [.3, .04, 0], S1: [.06, .075, 0], R: [-.33, .075, 0], W0: [-.34, .37, 0], W1: [-.5, .41, 0], Wc: [-.24, .2, .024] },
      plates: [['w1', 'S1', 'W0', 'Wc'], ['tip', 'W0', 'W1', 'Wc'], ['w3', 'W1', 'R', 'Wc'], ['w2', 'R', 'S1', 'Wc'], ['nose', 'N', 'S0', 'Pn'], ['h1', 'Pn', 'S0', 'S1', 'P0'], ['h2', 'P0', 'S1', 'R', 'P1'], ['h3', 'P1', 'R', 'T']],
      col: { nose: '#c42a5e', h1: '#a01f4c', h2: '#8a1a42', h3: '#641230', w1: '#7a163a', w2: '#681232', w3: '#500d26', tip: '#ff4f93' },
      spine: ['N', 'Pn', 'P0', 'P1', 'T'], stern: ['T', 'R'], eng: [[-.33, 0, .05]], can: [.15, .085, .034, 1.2], fins: [[-.12, -.32, .085, .1, .03]],
      edge: [['N', 'S0', 'S1', 'W0', 'W1']], trim: [{ line: [.04, -.3, .011] }], scorch: [[-.2, .16, .1], [.08, -.03, .07], [-.36, -.28, .08]], ember: [-.2, .16]
    },
    cutter: {
      pt: { Nn: [.3, 0, 0], Pn: [.2, 0, .035], P0: [0, 0, .07], P1: [-.3, 0, .06], T: [-.43, 0, .03], S0: [.16, .065, 0], S1: [-.04, .1, 0], R: [-.43, .13, 0], W0: [.04, .42, 0], W1: [-.18, .44, 0], Wc: [-.14, .25, .026],
            A: [.5, .125, 0], B1: [.08, .08, 0], C1: [.06, .19, 0], K: [.2, .132, .042] },
      plates: [['w1', 'S1', 'W0', 'Wc'], ['tip', 'W0', 'W1', 'Wc'], ['w3', 'W1', 'R', 'Wc'], ['w2', 'R', 'S1', 'Wc'], ['nose', 'Nn', 'S0', 'Pn'], ['h1', 'Pn', 'S0', 'S1', 'P0'], ['h2', 'P0', 'S1', 'R', 'P1'], ['h3', 'P1', 'R', 'T'], ['pin', 'A', 'B1', 'K'], ['pout', 'A', 'K', 'C1'], ['pback', 'B1', 'C1', 'K']],
      col: { nose: '#b82858', h1: '#981e48', h2: '#82183e', h3: '#5e102c', w1: '#701436', w2: '#60102e', w3: '#4a0c22', tip: '#8a1a42', pin: '#aa2452', pout: '#74163a', pback: '#480c22' },
      spine: ['Nn', 'Pn', 'P0', 'P1', 'T'], stern: ['T', 'R'], eng: [[-.43, .068, .042]], can: [.07, .08, .036, 1.2], fins: [[-.2, -.41, .135, .085, .035]],
      edge: [['B1', 'A', 'C1'], ['S1', 'W0', 'W1']], trim: [{ tip: ['A', ['B1', 'K', 'C1'], 0.3] }, { tip: ['W0', ['S1', 'Wc', 'W1'], 0.3] }], scorch: [[-.1, .26, .1], [.02, -.04, .07], [.26, -.13, .06]], ember: [-.1, .26]
    },
    brute: {
      pt: { Nc: [.34, 0, 0], Pn: [.28, 0, .05], P0: [.06, 0, .1], P1: [-.27, 0, .092], T: [-.42, 0, .05], S0: [.5, .135, 0], S1: [.2, .32, 0], S2: [-.27, .4, 0], R: [-.42, .27, 0], A1: [.17, .17, .066], A2: [-.24, .2, .066] },
      plates: [['prowin', 'Nc', 'S0', 'Pn'], ['prow', 'Pn', 'S0', 'A1'], ['top1', 'Pn', 'A1', 'P0'], ['sidef', 'S0', 'S1', 'A1'], ['sidem', 'A1', 'S1', 'S2', 'A2'], ['top2', 'P0', 'A1', 'A2', 'P1'], ['sider', 'A2', 'S2', 'R'], ['top3', 'P1', 'A2', 'R', 'T']],
      col: { prowin: '#520e28', prow: '#b22656', top1: '#8e1c44', top2: '#7a163a', top3: '#5e102c', sidef: '#9c2050', sidem: '#681232', sider: '#480c22' },
      spine: ['Nc', 'Pn', 'P0', 'P1', 'T'], stern: ['T', 'R'], eng: [[-.42, 0, .05], [-.42, .15, .042]], can: [.12, .06, .09, 1.1], fins: [],
      edge: [['Nc', 'S0', 'S1', 'S2']], trim: [{ band: [['P0', 'P1'], ['A1', 'A2'], ['S1', 'S2']], x0: -.1, x1: -.17 }], scorch: [[-.05, .2, .12], [.2, -.1, .08], [-.3, -.22, .1]], ember: [-.05, .2]
    }
  },
  meshes: new Map()
};

// ---- the switch ----
function niceFoesAddrOff() { try { return typeof location !== 'undefined' && !!location && /[?&]nicefoes=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || '')); } catch (e) { return false; } }
const niceFoesOn = () => typeof CAMP === 'object' && !!CAMP && !!CAMP.flags && CAMP.flags.nicefoes === true && !niceFoesAddrOff();
const niceFoesKind = kind => Object.prototype.hasOwnProperty.call(NICEFOES.kinds, String(kind));
// the pirates' three fighters and nothing else: not a torpedo boat (it has no row here), not the leader, not an alien, not a neutral, not a ship of his
const niceFoesPick = u => (!!u && niceFoesOn() && u.team === 'alien' && u.faction === 'pirate' && !u.boat && niceFoesKind(u.kind) ? u.kind : '');
const niceFoesWears = (u, far, flat, l3d) => !!niceFoesPick(u) && !far && !!flat && !!l3d && u.hp > 0;
const niceFoesHurt = u => !!u && u.maxHp > 0 && u.hp < u.maxHp * NICEFOES.half;
const niceFoesBare = u => !!u && !!u.m2look && typeof SLOOK === 'object' && !!SLOOK.K[u.m2look] && !!SLOOK.K[u.m2look].bare;

// ---- the shapes ----
const nfMix = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(String(a).substr(i, 2), 16) * (1 - t) + parseInt(String(b).substr(i, 2), 16) * t).toString(16).padStart(2, '0')).join(''); // PURE
const nfRgb = h => [1, 3, 5].map(i => parseInt(String(h).substr(i, 2), 16)).join(',');
function nfSpineZ(K, x) { const S = K.spine.map(k => K.pt[k]); let i = 0; while (i < S.length - 2 && x < S[i + 1][0]) i++; const a = S[i], b = S[i + 1]; return a[2] + (b[2] - a[2]) * Math.max(0, Math.min(1, (a[0] - x) / (a[0] - b[0]))); } // the spine's height at x
const nfAtX = (a, b, x) => { const t = Math.max(0, Math.min(1, (a[0] - x) / (a[0] - b[0]))); return [x, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; };             // the point of the line a-b at x
function nfCanopy(B, cx, rx, ry, zb, hi, bare) { // the glass (src/fighters4.js f4Canopy's shape): wine dark with an amber glint, in a dark frame; bare: a pale blank plate, no glass and no frame (the story's ship with no cockpit)
  const N = NICEFOES, k = hi || 1, rows = [[cx + rx, 0.003, 0.003], [cx + rx * 0.45, ry, 0.026 * k], [cx - rx * 0.6, ry, 0.03 * k], [cx - rx, ry * 0.5, 0.014 * k]], tone = bare ? [N.barePlate, N.barePlate, nfMix(N.barePlate, '#000000', 0.12)] : N.glass;
  campBodyLoft(B, rows.map(q => [[q[0], q[1], zb - 0.008], [q[0], q[1] * 0.6, zb + q[2]], [q[0], -q[1] * 0.6, zb + q[2]], [q[0], -q[1], zb - 0.008]]), { c: (i, j) => (bare ? tone[Math.min(2, i)] : j === 1 ? tone[i] : j === 3 ? tone[2] : nfMix(tone[i], tone[2], 0.5)), k: 1, m: bare ? 0.16 : 0.1 });
  if (bare) return;
  const half = [[cx + rx, 0], [cx + rx * 0.45, ry], [cx - rx * 0.6, ry], [cx - rx, ry * 0.5]];
  B.top.push({ p: half.concat(half.slice().reverse().map(q => [q[0], -q[1]])).map(q => [q[0], q[1], zb]), c: N.line, a: 0.9, w: 0.012, px: 0.8, shut: 1, lit: 1 });
}
function niceFoesMesh(kind, hurt, bare) {
  const K = NICEFOES.kinds[kind]; if (!K || typeof f4Faces !== 'function' || typeof f4Bell !== 'function' || typeof campBodyLoft !== 'function') return null;
  const key = kind + (hurt ? '|hurt' : '') + (bare ? '|bare' : ''); let B = NICEFOES.meshes.get(key); if (B) return B;
  const N = NICEFOES; if (!N.rgb) N.rgb = { a: nfRgb(N.glow), b: nfRgb(nfMix(N.glow, '#ffffff', 0.3)), n: nfRgb(nfMix(N.glow, '#ffffff', 0.7)) };
  if (hurt) { // the same ship, scorched: the fresh one's points and faces, with soot and an ember painted on top
    const F = niceFoesMesh(kind, false, bare); if (!F) return null;
    B = Object.assign({}, F, { top: F.top.concat(...[1, 0.8, 0.55].map(k => K.scorch.map(s => ({ p: [[s[0], s[1], 0.05]], soot: s[2] * k })))), hurt: true });
    N.meshes.set(key, B); return B;
  }
  B = { P: [], F: [], D: [], top: [], S: { rgb: N.rgb, name: 'nicefoe-' + kind }, z0: 0, nozzles: [], nf: kind };
  const list = [], P = k => K.pt[k];
  [1, -1].forEach(s => {
    K.plates.forEach(q => {
      const V = q.slice(1).map(k => [P(k)[0], P(k)[1] * s, P(k)[2]]), c = K.col[q[0]];
      list.push({ v: V, c, out: [0, 0, 1], k: 1, m: N.bright.indexOf(q[0]) >= 0 ? 0 : N.sheen }); list.push({ v: V.map(p => [p[0], p[1], -p[2] * 0.6]), c: nfMix(c, '#12060c', 0.45), out: [0, 0, -1], k: -1 });       // the plate, and the belly under it
      B.top.push({ p: V.map(p => [p[0], p[1], p[2] + 0.002]), c: N.line, a: 0.55, w: 0.006, px: 0.7, shut: 1 });                                                        // each plate's thin dark seam
    });
    const T = P(K.stern[0]), R = P(K.stern[1]); list.push({ v: [[T[0], 0, T[2]], [R[0], R[1] * s, 0], [T[0], 0, -T[2] * 0.6]], c: '#2c1420', out: [-1, 0, 0], k: 0 }); // the flat of the stern
    K.edge.forEach(e => B.top.push({ p: e.map(k => [P(k)[0], P(k)[1] * s, P(k)[2] + 0.003]), c: N.edge, a: 0.6, w: 0.008, px: 0.9, lit: 1 }));                            // the light line along the leading edges: she is seen against a dark sky
    K.trim.forEach(t => {
      if (t.tip) { const a = P(t.tip[0]), at = k => { const b = P(k); return [a[0] + (b[0] - a[0]) * t.tip[2], (a[1] + (b[1] - a[1]) * t.tip[2]) * s, a[2] + (b[2] - a[2]) * t.tip[2] + 0.003]; }; B.top.push({ p: [[a[0], a[1] * s, a[2] + 0.003]].concat(t.tip[1].map(at)), c: N.hot, lit: 1 }); }   // a tip in orange
      if (t.band) for (let i = 0; i < t.band.length - 1; i++) { const r0 = t.band[i].map(P), r1 = t.band[i + 1].map(P), q = [nfAtX(r0[0], r0[1], t.x0), nfAtX(r1[0], r1[1], t.x0), nfAtX(r1[0], r1[1], t.x1), nfAtX(r0[0], r0[1], t.x1)]; B.top.push({ p: q.map(p => [p[0], p[1] * s, p[2] + 0.003]), c: N.hot }); } // a band across the back
    });
  });
  f4Faces(B, list);
  K.eng.forEach(e => (e[1] === 0 ? [1] : [1, -1]).forEach(s => f4Bell(B, e[0], e[1] * s, 0.006, e[2], N.glow)));
  K.fins.forEach(f => [1, -1].forEach(s => campBodyFin(B, f[0], f[1], f[2] * s, 0.01, f[3], f[4], { c: K.col.w1 || K.col.top2, m: 0.06 })));
  nfCanopy(B, K.can[0], K.can[1], K.can[2], nfSpineZ(K, K.can[0]) - 0.012, K.can[3], !!bare);
  K.trim.forEach(t => { if (t.line) { const xs = [t.line[0]].concat(K.spine.map(k => P(k)[0]).filter(x => x < t.line[0] && x > t.line[1]), [t.line[1]]); B.top.push({ p: xs.map(x => [x, t.line[2], nfSpineZ(K, x) + 0.003]).concat(xs.slice().reverse().map(x => [x, -t.line[2], nfSpineZ(K, x) + 0.003])), c: N.hot }); } }); // a line down the spine
  N.meshes.set(key, B); return B;
}

// ---- the picture's state (pure) ----
function niceFoesStep(st, u, dt) { // the thrust and the bank a ship is drawn with, eased: look3dStep's own rule (from its speed and its turning), and a kick while it speeds up along its nose. u is only read
  dt = dt > 0 ? Math.min(dt, 250) : 16.7;
  const c = Math.cos(u.rot || 0), s = Math.sin(u.rot || 0), along = (u.vx || 0) * c + (u.vy || 0) * s, speed = Math.hypot(u.vx || 0, u.vy || 0), vmax = Math.max(1, +u.vmax || 1);
  const acc = st.along === undefined ? 0 : (along - st.along) / (dt / 1000), kick = Math.max(0, Math.min(1, acc / Math.max(20, (+u.accel || 0) * 0.5 || vmax * 0.6)));
  st.along = along; st.kick = (st.kick || 0) + (kick - (st.kick || 0)) * (1 - Math.exp(-dt * 0.012));
  if (typeof look3dStep === 'function') look3dStep(st, { rot: u.rot || 0, turnMax: u.turn, speed: along > 0 ? speed : speed * 0.3, vmax, push: null, steer: null, boost: speed > vmax * 1.02 }, dt);
  else { st.thrust = Math.max(0.15, Math.min(1, speed / vmax)); st.roll = 0; }
  st.burn = Math.max(0, Math.min(1, (st.thrust || 0) + 0.5 * st.kick));
  return st;
}
const niceFoesFlick = (t, id) => { const n = Math.floor((+t || 0) / NICEFOES.flick), h = Math.sin(n * 12.9898 + (parseInt(String(id).replace(/^.*\D/, ''), 10) || 0) * 78.233) * 43758.5453; return h - Math.floor(h); }; // PURE: 0 to 1, a new number every NICEFOES.flick ms, each ship its own (no drawn number: the sim's stream is not touched)
function niceFoesSig(st, M, head, hurt, t, id) { // what the picture is made of, rounded: while it is the same string the canvas is left as it is
  const Q = NICEFOES.q, r = (v, q) => Math.round(v / q);
  return [r(head, Q.head), M ? [M[0], M[1], M[2], M[5], M[8]].map(v => r(v, Q.att)).join('.') : 'L', r(st.burn || 0, Q.thrust), hurt ? 'h' + Math.floor((+t || 0) / NICEFOES.flick) : 'f'].join('|');
}
function niceFoesSize(kind) { // the canvas: the hull NICEFOES.bake px long, the flat look's margin round it, square (a ship on its side or on its tail stays inside it)
  const t = typeof CAMP === 'object' && CAMP.size ? CAMP.size[kind] : null, len = t && t.len > 0 ? t.len : 50, L = NICEFOES.bake;
  return { w: Math.ceil(L * (1 + 2 * NICEFOES.pad / len)), L, scale: len / L, len };
}

// ---- the painter ----
function niceFoesPaint(ctx, kind, M, o) { // the solid ship (campBodyPaint, as Hale's), then the engines' glow at each bell
  const B = niceFoesMesh(kind, !!o.hurt, !!o.bare); if (!B || typeof campBodyPaint !== 'function') return false;
  const N = NICEFOES, L = o.L, fl = o.hurt ? niceFoesFlick(o.t, o.id) : 1, th = Math.max(0, Math.min(1, (o.thrust || 0) * (o.hurt ? 0.35 + 0.65 * fl : 1)));
  campBodyPaint(ctx, B, M, { x: o.x, y: o.y, L, rot: o.rot || 0, thrust: th, t: o.t || 0 });
  const n = Math.hypot(M[0], M[1]), fx = n > 1e-3 ? -M[0] / n : -1, fy = n > 1e-3 ? -M[1] / n : 0, E = N.rgb;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  B.nozzles.forEach(q => {
    const ex = o.x + (q[0] * M[0] + q[1] * M[3] + q[2] * M[6]) * L, ey = o.y + (q[0] * M[1] + q[1] * M[4] + q[2] * M[7]) * L, r = q[3] * L, len = r * (0.9 + 2.6 * th) * Math.max(0.25, n), R = r * (1.5 + 1.5 * th);
    const g = ctx.createLinearGradient(ex, ey, ex + fx * len, ey + fy * len); g.addColorStop(0, 'rgba(255,244,232,' + (0.35 + 0.6 * th) + ')'); g.addColorStop(0.35, 'rgba(' + E.b + ',' + (0.3 + 0.5 * th) + ')'); g.addColorStop(1, 'rgba(' + E.a + ',0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(ex - fy * r * 0.85, ey + fx * r * 0.85); ctx.quadraticCurveTo(ex + fx * len * 0.6 - fy * r * 0.6, ey + fy * len * 0.6 + fx * r * 0.6, ex + fx * len, ey + fy * len); ctx.quadraticCurveTo(ex + fx * len * 0.6 + fy * r * 0.6, ey + fy * len * 0.6 - fx * r * 0.6, ex + fy * r * 0.85, ey - fx * r * 0.85); ctx.closePath(); ctx.fill();
    const gg = ctx.createRadialGradient(ex, ey, 0, ex, ey, R); gg.addColorStop(0, 'rgba(' + E.b + ',' + (0.2 + 0.5 * th) + ')'); gg.addColorStop(1, 'rgba(' + E.a + ',0)'); ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(ex, ey, R, 0, 7); ctx.fill();
  });
  if (o.hurt && M[8] > 0) { // the ember on the scorched plate: it comes and goes
    const K = N.kinds[kind], e = K.ember, x = o.x + (e[0] * M[0] + e[1] * M[3] + 0.05 * M[6]) * L, y = o.y + (e[0] * M[1] + e[1] * M[4] + 0.05 * M[7]) * L, R = L * (0.03 + 0.05 * fl), g = ctx.createRadialGradient(x, y, 0, x, y, R);
    g.addColorStop(0, 'rgba(255,236,190,' + (0.35 + 0.6 * fl) + ')'); g.addColorStop(0.4, 'rgba(255,150,70,' + (0.25 + 0.4 * fl) + ')'); g.addColorStop(1, 'rgba(255,90,60,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, R, 0, 7); ctx.fill();
  }
  ctx.restore(); return true;
}

// ---- the scene's hook ----
function niceFoesKeep(scene) { // the pictures' own state on the scene: st by ship id, the canvases (a pool: a dead ship's is used again later), made new for a new battle (the canvases stay)
  let S = scene._nf; if (!S) S = scene._nf = { C: null, st: {}, pool: [], n: 0, pass: 0, painted: 0 };
  if (S.C !== scene.camp) { S.C = scene.camp; S.st = {}; S.pool.forEach(c => { c.id = null; c.freeAt = -1e9; }); }
  return S;
}
const niceFoesNow = scene => (scene.time && scene.time.now !== undefined ? scene.time.now : typeof performance !== 'undefined' ? performance.now() : 0);
function niceFoesCanvas(scene, S, id, w, now) { // a canvas for a ship: one that has been free long enough, else a new one
  let c = S.pool.find(q => q.id === null && q.w === w && now - q.freeAt > NICEFOES.keep && scene.textures.exists(q.key));
  if (!c) {
    const key = 'nf-' + (S.n++); if (scene.textures.exists(key)) scene.textures.remove(key);
    const tex = scene.textures.createCanvas(key, w, w); if (!tex) return null;
    c = { key, tex, ctx: tex.getContext(), w, id: null, freeAt: -1e9 }; S.pool.push(c);
  }
  c.id = id; c.sig = ''; return c;
}
function niceFoesBack(scene, u, sp, F) { // the picture it had: the flat look chooses again (or, with the flat look off, the old picture), as look3dSync does for a ship of his
  sp._nf = false; sp._nfk = '';
  if (F && F.on && typeof slookSync === 'function') { sp._sl = ''; slookSync(scene, u, sp, F); return; }
  if (typeof scene.texOf === 'function') { const look = (typeof campLookOf === 'function' ? campLookOf(u.kind) : null) || { scale: 1 }; sp._sl = ''; sp._ls = 0; sp.setTexture(scene.texOf(u.kind)); if (look.tint && sp.setTint) sp.setTint(look.tint); else if (sp.clearTint) sp.clearTint(); sp.setScale(look.scale * (sp._k > 1 ? sp._k : 1)); }
}
function niceFoesSync(scene, u, sp, F) {
  if (!scene || !u || !sp) return false;
  const kind = niceFoesPick(u), wears = !!kind && niceFoesWears(u, sp._fz === true, !!(F ? F.on : typeof slookOn === 'function' && slookOn()), typeof look3dOn === 'function' && look3dOn()) && !!scene.camp && !!scene.textures && typeof scene.textures.createCanvas === 'function' && !(typeof paintShipsWears === 'function' && paintShipsWears(scene, u, sp)); /* (a pirate that wears its painted picture is not this look's: src/paintships.js) */
  if (!wears) { if (sp._nf) { const mine = sp.texture && sp.texture.key === sp._nfk; if (mine) niceFoesBack(scene, u, sp, F); else { sp._nf = false; sp._nfk = ''; } } return false; } // (far out the flat look has already put the signal shape on: it is left alone)
  const S = niceFoesKeep(scene), C = scene.camp, now = niceFoesNow(scene), z = niceFoesSize(kind);
  let st = S.st[u.id]; if (!st) st = S.st[u.id] = { at: -1, cv: null };
  st.seen = S.pass;
  if (!st.cv || st.cv.w !== z.w || st.cv.id !== u.id) { st.cv = niceFoesCanvas(scene, S, u.id, z.w, now); if (!st.cv) return false; }
  if (st.at !== now) { niceFoesStep(st, u, st.at < 0 ? 16.7 : now - st.at); st.at = now; }
  const ace = typeof campAceLookStep === 'function' ? campAceLookStep(scene, u) : null, M = ace && ace.m ? campBodyTurn(ace.m, -(u.rot || 0)) : campBodyFrom(0, 0, st.roll || 0); // her attitude in her own canvas: ace flight's (a bank, a roll, a loop), else the bank of her own turn
  const hurt = niceFoesHurt(u), burn = ace && ace.flies && ace.burn > 0.1 ? Math.max(st.burn || 0, ace.burn) : st.burn || 0, sig = niceFoesSig({ burn }, M, u.rot || 0, hurt, C.t, u.id) + (niceFoesBare(u) ? '|b' : '') + (typeof cineShipsSig === 'function' ? cineShipsSig(scene, u) : ''); /* (the cinematic look's light is part of the picture: src/cineships.js) */
  const cv = st.cv;
  if (cv.sig !== sig && (cv.sig === '' || S.painted < NICEFOES.cap)) {
    cv.ctx.clearRect(0, 0, cv.w, cv.w);
    niceFoesPaint(cv.ctx, kind, M, { x: cv.w / 2, y: cv.w / 2, L: z.L, rot: u.rot || 0, thrust: burn, hurt, bare: niceFoesBare(u), t: C.t, id: u.id });
    if (typeof cineShipsPaint === 'function') cineShipsPaint(scene, u, cv.ctx, { w: cv.w, h: cv.w, px: cv.w / 2, py: cv.w / 2, L: z.L }, true); // the cinematic look lights the painted hull (src/cineships.js; nothing with the switch off)
    cv.tex.refresh(); cv.sig = sig; S.painted++;
  }
  if (!sp._nf || sp.texture.key !== cv.key) { sp._nf = true; sp._nfk = cv.key; sp.setTexture(cv.key); if (sp.clearTint) sp.clearTint(); sp.setOrigin(0.5, 0.5); }
  sp._ls = z.scale; sp.setScale(z.scale * (sp._k > 1 ? sp._k : 1)); // (the hull is CAMP.size's length, as the flat picture's is; ace flight's own pass may draw it nearer or farther after this)
  return true;
}
function niceFoesSweep(scene) { // after the ships' pass: a ship that was not seen is gone (or wears another picture): its canvas is free, and may be taken again once a kill's flash is over
  const S = scene && scene._nf; if (!S) return;
  const now = niceFoesNow(scene);
  Object.keys(S.st).forEach(id => { const st = S.st[id]; if (st.seen === S.pass) return; if (st.cv && st.cv.id === id) { st.cv.id = null; st.cv.freeAt = now; } delete S.st[id]; });
  S.pass++; S.painted = 0;
}
