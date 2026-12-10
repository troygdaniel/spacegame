// CREW LOOK OPTIONS (card space-game-crew-look-options; Troy, 10 Dec 2026: "the crew still look crappy, spend more effort", a diverse cast, natural everyday looks and plausible uniforms, NO animation).
// Eight people drawn in three clearly different 2D styles, each as a PORTRAIT (bust, facing us) and as the TOP-DOWN ROOM FIGURE (the one that sits round the briefing table). Pure functions on a canvas 2D context: nothing here is the game's; the page crew-options.html shows them.
// The cast is the story's (7-GEN's notes from the story bible): Hale (older, the retired admiral who hides his rank), Noor (young, moon-born), Pim (the youngest), Arjun (Hale's old friend who runs the crew), and the story's others: Vance (the President's bodyguard lead), Sato (the escort pilot), Blake (a bodyguard) and the President.
// No look exists in the story: ages, builds and uniforms are proposals. Every face is a function of its spec: no random numbers.

const CW = {};

// ---------- colour ----------
CW.rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
CW.hex = a => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
CW.mix = (a, b, t) => { const x = CW.rgb(a), y = CW.rgb(b); return CW.hex(x.map((v, i) => v + (y[i] - v) * t)); };
CW.shade = (c, k) => k < 0 ? CW.mix(c, '#0a0d18', -k) : CW.mix(c, '#fff4e0', k); // k < 0 darker (toward a cool black), k > 0 lighter (toward warm white)

// ---------- the three styles ----------
// kind: how a shape is filled (flat: two flat tones, a hard shadow crescent, no outline; cel: the same with a thick ink line; paint: a soft gradient, no line); line: the ink's width in px at the page's scale; shadow: how dark the shadow tone is
CW.STYLES = [
  { id: 'flat', name: 'A  Flat poster', note: 'Clean shapes, two tones, no outlines: a mid-century travel poster. Quiet and readable at any size; the game\'s cruiser and fighter are drawn like this.', kind: 'flat', line: 0, ink: '#0b0f18', shadow: 0.2, eyes: 'dot' },
  { id: 'ink', name: 'B  Ink and cel', note: 'A bold ink line and one hard shadow, like a comic or an animated series. The most character, the clearest faces; the room figures read from far away.', kind: 'cel', line: 3, ink: '#0b0f18', shadow: 0.32, eyes: 'cel' },
  { id: 'paint', name: 'C  Soft painted', note: 'No lines: soft light and shadow, a painted look with more realistic faces and cloth. The richest, the closest to a game\'s concept art.', kind: 'paint', line: 0, ink: '#0b0f18', shadow: 0.34, eyes: 'paint' }
];

// ---------- the cast ----------
// skin: base tone; hair { style, color }; beard: 'none' | 'stubble' | 'full' | 'goatee'; jaw: face width at the jaw (1 = oval); build: shoulder width; size: height in the room; uni: the uniform's main, dark, light, trim; lines: age lines 0 to 3; eye: iris
CW.CAST = [
  { id: 'hale', name: 'Hale', full: 'Halon Stenton', role: 'The old war pilot who hides his rank', age: 62, skin: '#7a4e30', hair: { style: 'crop', color: '#cfd3d6' }, beard: 'stubble', beardColor: '#b9bec2', glasses: false, jaw: 1.1, build: 1.08, size: 1.04, lines: 3, eye: '#3a2a1c', brow: 1.15, uni: { main: '#2f5d8f', dark: '#1f3f64', light: '#4f86bf', trim: '#ffb454', collar: 'high', cut: 'jacket' } },
  { id: 'noor', name: 'Noor', full: 'Noor', role: 'Moon-born, the best stick aboard', age: 24, skin: '#b87a4c', hair: { style: 'braid', color: '#1c1310' }, beard: 'none', glasses: false, jaw: 0.92, build: 0.9, size: 0.98, lines: 0, eye: '#3b2616', brow: 0.9, uni: { main: '#1f7a72', dark: '#165850', light: '#38a79c', trim: '#ff6b8a', collar: 'zip', cut: 'jacket' } },
  { id: 'pim', name: 'Pim', full: 'Pim', role: 'The youngest, knows the Ceres miners', age: 19, skin: '#ecc9a2', hair: { style: 'messy', color: '#1b1714' }, beard: 'none', glasses: false, jaw: 0.9, build: 0.82, size: 0.86, lines: 0, eye: '#2b1d12', brow: 0.85, headset: true, uni: { main: '#c8742a', dark: '#93501a', light: '#e79a4d', trim: '#ffe08a', collar: 'open', cut: 'jacket' } },
  { id: 'arjun', name: 'Arjun', full: 'Arjun', role: 'Hale\'s old friend; he runs the crew', age: 60, skin: '#a8693f', hair: { style: 'side', color: '#9ea4a8' }, beard: 'full', beardColor: '#8d9296', glasses: true, jaw: 1.0, build: 1.0, size: 1.0, lines: 3, eye: '#2f2015', brow: 1.05, uni: { main: '#566b4e', dark: '#3b4a36', light: '#7c9473', trim: '#9fb3c8', collar: 'high', cut: 'jacket' } },
  { id: 'vance', name: 'Vance', full: 'Vance', role: 'The President\'s bodyguard lead', age: 45, skin: '#d9a883', hair: { style: 'buzz', color: '#3b2f27' }, beard: 'stubble', beardColor: '#5a4a3e', glasses: false, jaw: 1.14, build: 1.18, size: 1.1, lines: 1, eye: '#4a5b6e', brow: 1.2, earpiece: true, uni: { main: '#262c3a', dark: '#161a24', light: '#3d4659', trim: '#c9d3e0', collar: 'suit', cut: 'suit' } },
  { id: 'sato', name: 'Sato', full: 'Sato', role: 'Escort pilot', age: 33, skin: '#eed0aa', hair: { style: 'bob', color: '#15110f' }, beard: 'none', glasses: false, jaw: 0.9, build: 0.9, size: 0.94, lines: 0, eye: '#2a1c12', brow: 0.9, uni: { main: '#b4413a', dark: '#822b27', light: '#d9665c', trim: '#f4efe6', collar: 'zip', cut: 'jacket' } },
  { id: 'blake', name: 'Blake', full: 'Blake', role: 'A bodyguard', age: 29, skin: '#c58e62', hair: { style: 'wave', color: '#231a14' }, beard: 'stubble', beardColor: '#3a2d24', glasses: false, jaw: 1.04, build: 1.1, size: 1.04, lines: 0, eye: '#33231a', brow: 1.05, earpiece: true, uni: { main: '#2b3342', dark: '#1a202c', light: '#454f66', trim: '#c9d3e0', collar: 'suit', cut: 'suit' } },
  { id: 'president', name: 'The President', full: 'The President', role: 'Gives the war its orders', age: 56, skin: '#9a6a4a', hair: { style: 'bun', color: '#8a8683' }, beard: 'none', glasses: true, jaw: 0.98, build: 0.98, size: 0.98, lines: 2, eye: '#3a2a1c', brow: 0.95, uni: { main: '#2a3b66', dark: '#1a2646', light: '#46609c', trim: '#e8d08a', collar: 'coat', cut: 'coat' } }
];

// ---------- a filled shape in the style ----------
// path(c) draws the outline on c; (cx, cy, r) is where its middle is and how big, for the light: it comes from the upper left
CW.fill = (ctx, st, path, col, cx, cy, r, o) => {
  o = o || {};
  const rg = CW.rgb(col), dim = rg[0] + rg[1] + rg[2] < 180, dark = CW.shade(col, -st.shadow), lite = dim ? CW.mix(col, '#8fa4c4', st.kind === 'paint' ? 0.2 : 0.08) : CW.shade(col, st.kind === 'paint' ? 0.2 : 0.08); // (a very dark colour is lit with a cool light: a warm one makes black hair tan)
  ctx.beginPath(); path(ctx);
  if (st.kind === 'paint') {
    const g = ctx.createRadialGradient(cx - r * 0.4, cy - r * 0.5, r * 0.08, cx + r * 0.1, cy + r * 0.15, r * 1.55);
    g.addColorStop(0, lite); g.addColorStop(0.5, col); g.addColorStop(1, dark); ctx.fillStyle = g; ctx.fill();
  } else if (o.flat) { ctx.fillStyle = col; ctx.fill(); }
  else {
    ctx.fillStyle = dark; ctx.fill();
    ctx.save(); ctx.beginPath(); path(ctx); ctx.clip(); ctx.beginPath(); ctx.arc(cx - r * 0.2, cy - r * 0.26, r * 1.04, 0, 7); ctx.fillStyle = col; ctx.fill(); ctx.restore();
  }
  if (st.line > 0 && !o.noLine) { ctx.beginPath(); path(ctx); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.lineWidth = (o.lw || st.line) / (o.u || 1); ctx.strokeStyle = st.ink; ctx.stroke(); }
};
CW.ell = (x, y, rx, ry, rot) => c => c.ellipse(x, y, rx, ry, rot || 0, 0, 7);
CW.line = (ctx, st, pts, col, w, u) => { ctx.beginPath(); ctx.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]); ctx.strokeStyle = col; ctx.lineWidth = w / (u || 1); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); };

// ================= THE PORTRAIT: logical 220 by 270, the face at the middle, light from the upper left =================
CW.W = 220; CW.H = 270;
CW.headPath = (rx, jaw) => c => {
  c.moveTo(110, 58);
  c.bezierCurveTo(110 + rx * 1.0, 58, 110 + rx * 1.04, 98, 110 + rx * 0.84 * jaw, 128);
  c.bezierCurveTo(110 + rx * 0.62 * jaw, 152, 110 + 13 * jaw, 162, 110, 162);
  c.bezierCurveTo(110 - 13 * jaw, 162, 110 - rx * 0.62 * jaw, 152, 110 - rx * 0.84 * jaw, 128);
  c.bezierCurveTo(110 - rx * 1.04, 98, 110 - rx * 1.0, 58, 110, 58);
};
// the hair that sits on the head (drawn over it); and the part behind it (drawn first). rx: the head's half width
CW.capPath = (rx, top, hair, drop, side) => c => {
  const sx = rx + (side == null ? 4 : side);
  c.moveTo(110 - sx, drop);
  c.bezierCurveTo(110 - sx - 5, top + 14, 110 - sx * 0.55, top - 6, 110, top - 6);
  c.bezierCurveTo(110 + sx * 0.55, top - 6, 110 + sx + 5, top + 14, 110 + sx, drop);
  c.quadraticCurveTo(110 + sx - 3, hair + 6, 110 + rx * 0.6, hair - 2);
  c.quadraticCurveTo(110, hair - 14, 110 - rx * 0.6, hair - 2);
  c.quadraticCurveTo(110 - sx + 3, hair + 6, 110 - sx, drop);
};
CW.hairBack = (ctx, st, p, rx) => {
  const h = p.hair, col = h.color;
  if (h.style === 'bun') CW.fill(ctx, st, CW.ell(110, 40, 22, 20), col, 110, 40, 22);
  if (h.style === 'bob') CW.fill(ctx, st, c => { c.moveTo(110 - rx - 8, 110); c.bezierCurveTo(110 - rx - 14, 60, 110 + rx + 14, 60, 110 + rx + 8, 110); c.lineTo(110 + rx + 6, 158); c.quadraticCurveTo(110, 168, 110 - rx - 6, 158); c.closePath(); }, col, 110, 110, 56);
};
CW.hairFront = (ctx, st, p, rx) => {
  const h = p.hair, col = h.color, k = st.kind;
  const cap = (top, hair, drop, side) => CW.capPath(rx, top, hair, drop, side);
  switch (h.style) {
    case 'crop': CW.fill(ctx, st, cap(60, 84, 112, 3), col, 110, 80, 52); break;
    case 'buzz': CW.fill(ctx, st, cap(63, 88, 108, 2), CW.mix(col, p.skin, 0.28), 110, 82, 52, { flat: true }); break;
    case 'side': CW.fill(ctx, st, cap(56, 86, 114, 4), col, 110, 80, 54); CW.line(ctx, st, [92, 62, 94, 80, 100, 90], CW.shade(col, -0.35), 2.2); break;
    case 'wave': CW.fill(ctx, st, c => { cap(52, 84, 116, 5)(c); }, col, 110, 78, 56); CW.line(ctx, st, [84, 64, 100, 58, 120, 62, 138, 72], CW.shade(col, 0.16), 2.4); CW.line(ctx, st, [78, 78, 98, 70, 124, 74], CW.shade(col, 0.12), 2); break;
    case 'bob': CW.fill(ctx, st, c => { c.moveTo(110 - rx - 10, 150); c.bezierCurveTo(110 - rx - 18, 44, 110 + rx + 18, 44, 110 + rx + 10, 150); c.lineTo(110 + rx + 2, 152); c.lineTo(110 + rx - 4, 112); c.quadraticCurveTo(110, 60, 110 - rx + 4, 112); c.lineTo(110 - rx - 2, 152); c.closePath(); }, col, 110, 100, 62); CW.line(ctx, st, [92, 72, 80, 96], CW.shade(col, 0.22), 2); break;
    case 'bun': CW.fill(ctx, st, cap(58, 86, 110, 2), col, 110, 78, 54); CW.line(ctx, st, [110, 62, 104, 78, 96, 90], CW.shade(col, -0.3), 2); break;
    case 'braid': CW.fill(ctx, st, cap(58, 82, 118, 5), col, 110, 78, 54); CW.line(ctx, st, [110, 60, 108, 76, 100, 88], CW.shade(col, 0.2), 2);
      for (let i = 0; i < 8; i++) { const bx = 110 + rx + 4 - i * 1.4 + (i > 4 ? 2 : 0), by = 118 + i * 17; CW.fill(ctx, st, CW.ell(bx, by, 9 - i * 0.3, 11, 0.4), col, bx, by, 10, { lw: Math.max(1.5, st.line * 0.8) }); } // (the braid over the right shoulder)
      CW.fill(ctx, st, CW.ell(110 + rx - 2, 252, 6, 5), p.uni.trim, 110 + rx - 2, 252, 6); break;
    case 'messy': CW.fill(ctx, st, c => { c.moveTo(110 - rx - 4, 110); c.bezierCurveTo(110 - rx - 12, 58, 110 - 30, 40, 110 - 22, 36); c.lineTo(110 - 14, 50); c.lineTo(110 - 6, 30); c.lineTo(110 + 4, 48); c.lineTo(110 + 14, 32); c.lineTo(110 + 22, 50); c.lineTo(110 + 34, 42); c.bezierCurveTo(110 + rx + 12, 60, 110 + rx + 8, 90, 110 + rx + 4, 110); c.quadraticCurveTo(110 + rx - 4, 84, 110 + rx * 0.5, 80); c.lineTo(110 + 14, 92); c.lineTo(110 - 2, 80); c.lineTo(110 - 18, 92); c.lineTo(110 - rx * 0.6, 82); c.quadraticCurveTo(110 - rx + 2, 90, 110 - rx - 4, 110); }, col, 110, 70, 56); break;
  }
};
CW.eyes = (ctx, st, p, y, dx, ew) => {
  [-1, 1].forEach(sd => {
    const x = 110 + sd * dx, ink = st.ink;
    if (st.eyes === 'dot') { CW.fill(ctx, st, CW.ell(x, y, ew * 0.5, ew * 0.55), '#1b1410', x, y, 5, { flat: true, noLine: true }); }
    else {
      const white = st.kind === 'paint' ? '#ece6dc' : '#f6f2ea';
      CW.fill(ctx, st, c => { c.moveTo(x - ew, y + 1); c.quadraticCurveTo(x, y - ew * 0.95, x + ew, y + 1); c.quadraticCurveTo(x, y + ew * 0.6, x - ew, y + 1); }, white, x, y, ew, { flat: st.kind === 'cel', lw: 1.6 });
      ctx.save(); ctx.beginPath(); ctx.moveTo(x - ew, y + 1); ctx.quadraticCurveTo(x, y - ew * 0.95, x + ew, y + 1); ctx.quadraticCurveTo(x, y + ew * 0.6, x - ew, y + 1); ctx.clip();
      const ix = x + sd * -0.5, iy = y - 0.5, ir = ew * 0.62;
      if (st.kind === 'paint') { const g = ctx.createRadialGradient(ix - 1, iy - 1.5, 0.5, ix, iy, ir); g.addColorStop(0, CW.shade(p.eye, 0.35)); g.addColorStop(0.6, p.eye); g.addColorStop(1, CW.shade(p.eye, -0.5)); ctx.fillStyle = g; }
      else ctx.fillStyle = p.eye;
      ctx.beginPath(); ctx.arc(ix, iy, ir, 0, 7); ctx.fill(); ctx.fillStyle = '#0b0a0c'; ctx.beginPath(); ctx.arc(ix, iy, ir * 0.46, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.92)'; ctx.beginPath(); ctx.arc(ix - ir * 0.34, iy - ir * 0.38, ir * 0.26, 0, 7); ctx.fill();
      if (st.kind === 'paint') { ctx.fillStyle = 'rgba(40,20,10,0.22)'; ctx.fillRect(x - ew, y - ew, ew * 2, ew * 0.7); }
      ctx.restore();
      ctx.beginPath(); ctx.moveTo(x - ew - 0.5, y + 1); ctx.quadraticCurveTo(x, y - ew * 1.0, x + ew + 0.5, y + 1); ctx.lineWidth = st.kind === 'cel' ? 3 : 1.7; ctx.strokeStyle = st.kind === 'cel' ? ink : CW.shade(p.skin, -0.6); ctx.lineCap = 'round'; ctx.stroke(); // (the upper lid)
    }
  });
};
CW.portrait = (ctx, st, p, x, y, S) => {
  S = S || 1; const U = p.uni, rx = 40, jaw = p.jaw, W = 88 * p.build, skin = p.skin, shd = CW.shade(skin, -st.shadow * 1.1), lit = CW.shade(skin, 0.12);
  ctx.save(); ctx.translate(x, y); ctx.scale(S, S);
  CW.hairBack(ctx, st, p, rx);
  // the shoulders and the uniform
  CW.fill(ctx, st, c => { c.moveTo(110 - W, 272); c.quadraticCurveTo(110 - W, 208, 110 - 38, 192); c.lineTo(110 + 38, 192); c.quadraticCurveTo(110 + W, 208, 110 + W, 272); c.closePath(); }, U.main, 110, 232, W * 0.9);
  // the neck, shadowed under the chin
  CW.fill(ctx, st, c => { c.moveTo(110 - 17, 140); c.lineTo(110 - 18, 196); c.quadraticCurveTo(110, 210, 110 + 18, 196); c.lineTo(110 + 17, 140); c.closePath(); }, skin, 110, 170, 26);
  ctx.save(); ctx.beginPath(); ctx.moveTo(110 - 17, 140); ctx.lineTo(110 - 18, 196); ctx.quadraticCurveTo(110, 210, 110 + 18, 196); ctx.lineTo(110 + 17, 140); ctx.closePath(); ctx.clip();
  ctx.fillStyle = 'rgba(8,10,20,' + (st.kind === 'paint' ? 0.38 : 0.3) + ')'; ctx.beginPath(); ctx.ellipse(110, 150, 34, 17, 0, 0, 7); ctx.fill(); ctx.restore();
  // the collar and the cut of the uniform
  const trim = U.trim, dk = U.dark, lt = U.light;
  if (U.collar === 'high') { CW.fill(ctx, st, c => { c.moveTo(110 - 30, 188); c.lineTo(110 - 15, 183); c.lineTo(110, 204); c.lineTo(110 - 4, 224); c.lineTo(110 - 34, 206); c.closePath(); }, dk, 90, 200, 20); CW.fill(ctx, st, c => { c.moveTo(110 + 30, 188); c.lineTo(110 + 15, 183); c.lineTo(110, 204); c.lineTo(110 + 4, 224); c.lineTo(110 + 34, 206); c.closePath(); }, dk, 130, 200, 20); }
  else if (U.collar === 'zip') { CW.fill(ctx, st, c => { c.moveTo(110 - 21, 186); c.quadraticCurveTo(110, 200, 110 + 21, 186); c.lineTo(110 + 24, 196); c.quadraticCurveTo(110, 212, 110 - 24, 196); c.closePath(); }, dk, 110, 196, 24); CW.line(ctx, st, [110, 206, 110, 272], CW.shade(dk, -0.2), 2.4); CW.fill(ctx, st, CW.ell(110, 212, 3, 4), trim, 110, 212, 4, { lw: 1.2 }); }
  else if (U.collar === 'open') { CW.fill(ctx, st, c => { c.moveTo(110 - 26, 188); c.lineTo(110, 232); c.lineTo(110 + 26, 188); c.quadraticCurveTo(110, 206, 110 - 26, 188); c.closePath(); }, '#e9e2d4', 110, 205, 26); CW.fill(ctx, st, c => { c.moveTo(110 - 30, 186); c.lineTo(110 - 4, 232); c.lineTo(110 - 4, 246); c.lineTo(110 - 42, 204); c.closePath(); }, dk, 96, 218, 22); CW.fill(ctx, st, c => { c.moveTo(110 + 30, 186); c.lineTo(110 + 4, 232); c.lineTo(110 + 4, 246); c.lineTo(110 + 42, 204); c.closePath(); }, dk, 124, 218, 22); }
  else if (U.collar === 'suit') { CW.fill(ctx, st, c => { c.moveTo(110 - 22, 188); c.lineTo(110, 250); c.lineTo(110 + 22, 188); c.quadraticCurveTo(110, 200, 110 - 22, 188); c.closePath(); }, '#e6eaf0', 110, 215, 26); CW.fill(ctx, st, c => { c.moveTo(110 - 28, 186); c.lineTo(110 - 3, 256); c.lineTo(110 - 26, 262); c.lineTo(110 - 58, 214); c.closePath(); }, dk, 88, 222, 28); CW.fill(ctx, st, c => { c.moveTo(110 + 28, 186); c.lineTo(110 + 3, 256); c.lineTo(110 + 26, 262); c.lineTo(110 + 58, 214); c.closePath(); }, dk, 132, 222, 28); CW.fill(ctx, st, c => { c.moveTo(110 - 4, 196); c.lineTo(110 + 4, 196); c.lineTo(110 + 6, 244); c.lineTo(110, 252); c.lineTo(110 - 6, 244); c.closePath(); }, '#7c2a34', 110, 224, 10, { lw: 1.6 }); }
  else if (U.collar === 'coat') { CW.fill(ctx, st, c => { c.moveTo(110 - 24, 186); c.lineTo(110 - 3, 214); c.lineTo(110 - 10, 272); c.lineTo(110 - 66, 272); c.lineTo(110 - 56, 214); c.closePath(); }, lt, 84, 232, 30); CW.fill(ctx, st, c => { c.moveTo(110 + 24, 186); c.lineTo(110 + 3, 214); c.lineTo(110 + 10, 272); c.lineTo(110 + 66, 272); c.lineTo(110 + 56, 214); c.closePath(); }, lt, 136, 232, 30); CW.fill(ctx, st, c => { c.moveTo(110 - 22, 186); c.quadraticCurveTo(110, 204, 110 + 22, 186); c.lineTo(110 + 3, 270); c.lineTo(110 - 3, 270); c.closePath(); }, '#f0ebe0', 110, 225, 20, { lw: 1.6 }); CW.fill(ctx, st, CW.ell(142, 226, 4, 4), trim, 142, 226, 5, { lw: 1.2 }); } // (the lapel pin)
  // the shoulder patch and the sleeve stripe on the uniform's left (our right)
  if (U.cut === 'jacket') { CW.fill(ctx, st, CW.ell(110 + W * 0.66, 238, 11, 13), trim, 110 + W * 0.66, 238, 13, { lw: 1.6 }); CW.line(ctx, st, [110 - W * 0.74, 214, 110 - W * 0.9, 272], trim, 3.4); }
  if (U.cut === 'suit') CW.line(ctx, st, [110 + W * 0.7, 246, 110 + W * 0.74, 266], CW.shade(dk, 0.12), 2);
  // the ears, the head, the face
  [-1, 1].forEach(sd => CW.fill(ctx, st, CW.ell(110 + sd * (rx * 1.0 + 1), 108, 7, 12), skin, 110 + sd * rx, 108, 12));
  CW.fill(ctx, st, CW.headPath(rx, jaw), skin, 110, 104, 56);
  // the cheeks' light and the shadow under the hair
  if (st.kind === 'paint') { ctx.save(); ctx.beginPath(); CW.headPath(rx, jaw)(ctx); ctx.clip(); [-1, 1].forEach(sd => { const g = ctx.createRadialGradient(110 + sd * 22, 126, 2, 110 + sd * 22, 126, 22); g.addColorStop(0, 'rgba(220,110,90,0.22)'); g.addColorStop(1, 'rgba(220,110,90,0)'); ctx.fillStyle = g; ctx.fillRect(60, 100, 100, 50); }); const hg = ctx.createLinearGradient(0, 70, 0, 100); hg.addColorStop(0, 'rgba(10,8,12,0.35)'); hg.addColorStop(1, 'rgba(10,8,12,0)'); ctx.fillStyle = hg; ctx.fillRect(60, 60, 100, 44); ctx.restore(); }
  // the brows, the eyes, the nose, the mouth
  const bw = 15 * p.brow, by = 94 - (p.lines > 1 ? 1 : 0), hc = p.hair.color === '#cfd3d6' || p.hair.color === '#9ea4a8' || p.hair.color === '#8a8683' ? CW.shade(p.hair.color, -0.45) : CW.shade(p.hair.color, -0.05);
  [-1, 1].forEach(sd => { ctx.beginPath(); ctx.moveTo(110 + sd * 7, by + 1); ctx.quadraticCurveTo(110 + sd * bw * 0.65, by - 4 * p.brow, 110 + sd * (bw + 9), by + 1.5); ctx.strokeStyle = hc; ctx.lineWidth = (st.kind === 'flat' ? 4.2 : 3.6) * p.brow; ctx.lineCap = 'round'; ctx.stroke(); });
  CW.eyes(ctx, st, p, 106, 17.5, 8.4);
  // the nose
  if (st.kind === 'flat') CW.fill(ctx, st, c => { c.moveTo(110 + 1, 108); c.lineTo(110 + 8, 128); c.lineTo(110 - 5, 128); c.closePath(); }, CW.shade(skin, -0.16), 110, 120, 10, { flat: true, noLine: true });
  else if (st.kind === 'cel') { ctx.beginPath(); ctx.moveTo(108, 110); ctx.lineTo(104, 126); ctx.quadraticCurveTo(110, 131, 117, 126); ctx.strokeStyle = st.ink; ctx.lineWidth = 2.4; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); }
  else { const g = ctx.createRadialGradient(112, 124, 1, 112, 124, 14); g.addColorStop(0, 'rgba(60,25,15,0.34)'); g.addColorStop(1, 'rgba(60,25,15,0)'); ctx.fillStyle = g; ctx.fillRect(92, 104, 36, 36); ctx.fillStyle = 'rgba(255,240,220,0.18)'; ctx.beginPath(); ctx.ellipse(108, 116, 2.6, 9, 0.1, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(60,25,15,0.4)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(103, 127); ctx.quadraticCurveTo(110, 132, 117, 127); ctx.stroke(); }
  // the beard
  if (p.beard !== 'none') {
    const bc = p.beardColor || p.hair.color;
    if (p.beard === 'stubble') { ctx.save(); ctx.beginPath(); CW.headPath(rx, jaw)(ctx); ctx.clip(); const g = ctx.createLinearGradient(0, 110, 0, 164); g.addColorStop(0, CW.hex(CW.rgb(bc)) + '00'); g.addColorStop(0.4, CW.mix(bc, skin, 0.35) + (st.kind === 'paint' ? '99' : 'aa')); g.addColorStop(1, CW.mix(bc, skin, 0.1) + 'cc'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(60, 118); ctx.quadraticCurveTo(110, 150, 160, 118); ctx.lineTo(160, 176); ctx.lineTo(60, 176); ctx.closePath(); ctx.fill(); ctx.restore(); }
    else { CW.fill(ctx, st, c => { c.moveTo(110 - rx * 0.86 * jaw, 112); c.bezierCurveTo(110 - rx * 0.9 * jaw, 150, 110 - 20, 172, 110, 172); c.bezierCurveTo(110 + 20, 172, 110 + rx * 0.9 * jaw, 150, 110 + rx * 0.86 * jaw, 112); c.quadraticCurveTo(110 + 26, 126, 110 + 14, 134); c.quadraticCurveTo(110, 130, 110 - 14, 134); c.quadraticCurveTo(110 - 26, 126, 110 - rx * 0.86 * jaw, 112); }, bc, 110, 146, 36); }
  }
  // the mouth (over a beard it is a line in the beard)
  const mc = CW.mix(skin, '#8a2e2e', st.kind === 'flat' ? 0.5 : 0.42);
  if (st.kind === 'cel') { ctx.beginPath(); ctx.moveTo(98, 143); ctx.quadraticCurveTo(110, 150, 122, 143); ctx.strokeStyle = st.ink; ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.stroke(); }
  else { ctx.beginPath(); ctx.moveTo(98, 143); ctx.quadraticCurveTo(110, 149, 122, 143); ctx.strokeStyle = p.beard === 'full' ? CW.shade(p.beardColor, -0.6) : mc; ctx.lineWidth = st.kind === 'flat' ? 3.2 : 2.6; ctx.lineCap = 'round'; ctx.stroke(); if (st.kind === 'paint' && p.beard !== 'full') { ctx.beginPath(); ctx.moveTo(101, 143.5); ctx.quadraticCurveTo(110, 152, 119, 143.5); ctx.strokeStyle = CW.mix(skin, '#b04a4a', 0.5); ctx.lineWidth = 2; ctx.stroke(); } }
  // age: lines by the eyes and mouth, and the grey at the temples is the hair's own colour
  if (p.lines > 0) { ctx.strokeStyle = CW.shade(skin, -0.34); ctx.globalAlpha = st.kind === 'cel' ? 0.9 : 0.55; ctx.lineWidth = st.kind === 'cel' ? 1.8 : 1.3; ctx.lineCap = 'round'; for (let i = 0; i < p.lines; i++) { [-1, 1].forEach(sd => { ctx.beginPath(); ctx.moveTo(110 + sd * (30 + i), 108 + i * 3); ctx.lineTo(110 + sd * (34 + i), 111 + i * 3); ctx.stroke(); }); } [-1, 1].forEach(sd => { ctx.beginPath(); ctx.moveTo(110 + sd * 15, 128); ctx.quadraticCurveTo(110 + sd * 20, 136, 110 + sd * 17, 144); ctx.stroke(); }); if (p.lines > 1) { ctx.beginPath(); ctx.moveTo(98, 84); ctx.quadraticCurveTo(110, 81, 122, 84); ctx.stroke(); } ctx.globalAlpha = 1; }
  CW.hairFront(ctx, st, p, rx);
  // glasses, a headset, an earpiece
  if (p.glasses) { ctx.strokeStyle = p.id === 'arjun' ? '#1b2330' : '#8a6a3a'; ctx.lineWidth = st.kind === 'cel' ? 3 : 2.4; ctx.lineJoin = 'round'; [-1, 1].forEach(sd => { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(110 + sd * 17.5 - 13.5, 106 - 10, 27, 20, 6); else ctx.rect(110 + sd * 17.5 - 13.5, 96, 27, 20); ctx.stroke(); if (st.kind === 'paint') { ctx.fillStyle = 'rgba(200,230,255,0.12)'; ctx.fill(); } }); CW.line(ctx, st, [104, 104, 116, 104], ctx.strokeStyle, 2.2); CW.line(ctx, st, [110 - 31, 104, 110 - rx - 2, 102], ctx.strokeStyle, 2.2); CW.line(ctx, st, [110 + 31, 104, 110 + rx + 2, 102], ctx.strokeStyle, 2.2); }
  if (p.headset) { ctx.strokeStyle = '#1d2a3c'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(110, 100, rx + 6, Math.PI * 1.04, Math.PI * 1.96); ctx.stroke(); [-1, 1].forEach(sd => CW.fill(ctx, st, CW.ell(110 + sd * (rx + 7), 108, 8, 13), sd < 0 ? '#2a3b52' : '#4fd3ff', 110 + sd * (rx + 7), 108, 12, { lw: 1.8 })); ctx.strokeStyle = '#1d2a3c'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(110 + rx + 8, 118); ctx.quadraticCurveTo(110 + rx + 4, 146, 110 + 22, 148); ctx.stroke(); CW.fill(ctx, st, CW.ell(110 + 20, 148, 4, 3), '#4fd3ff', 130, 148, 4, { lw: 1.2 }); }
  if (p.earpiece) { ctx.strokeStyle = '#161a22'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(110 + rx + 5, 112); ctx.bezierCurveTo(110 + rx + 12, 150, 110 + W * 0.3, 170, 110 + W * 0.36, 198); ctx.stroke(); CW.fill(ctx, st, CW.ell(110 + rx + 3, 112, 3.5, 5), '#161a22', 150, 112, 4, { lw: 1.2 }); }
  ctx.restore();
};

// ================= THE ROOM FIGURE: from above, in the room's units (a person is about 0.17 tall), facing +x, then turned by `face` =================
CW.topPath = {
  cap: (r, s) => c => c.ellipse(-0.006, 0, r * (s || 1), r * (s || 1) * 0.98, 0, 0, 7)
};
CW.figure = (ctx, st, p, x, y, S, face) => {
  const U = p.uni, k = p.size, b = p.build, skin = p.skin, u = S * k, hc = p.hair.color, sh = CW.shade(skin, -st.shadow * 1.1);
  ctx.save(); ctx.translate(x, y); ctx.rotate(face == null ? Math.PI / 2 : face); ctx.scale(S * k, S * k);
  const lw = st.line, ink = st.ink;
  // a soft shadow thrown from the upper left
  { const g = ctx.createRadialGradient(0.01, 0.014, 0.01, 0.01, 0.014, 0.11); g.addColorStop(0, 'rgba(0,0,0,0.42)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0.01, 0.014, 0.07 * b, 0.1, 0, 0, 7); ctx.fill(); }
  // the arms: sleeves reaching forward to the table, cuffs and hands
  [-1, 1].forEach(sd => {
    const ex = 0.05, ey = sd * 0.086 * b, hx = 0.1, hy = sd * 0.05;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (lw > 0) { ctx.strokeStyle = ink; ctx.lineWidth = 0.027 + lw / u * 1.6; ctx.beginPath(); ctx.moveTo(0.004, sd * 0.07 * b); ctx.quadraticCurveTo(ex, ey, hx, hy); ctx.stroke(); }
    ctx.strokeStyle = U.dark; ctx.lineWidth = 0.027; ctx.beginPath(); ctx.moveTo(0.004, sd * 0.07 * b); ctx.quadraticCurveTo(ex, ey, hx, hy); ctx.stroke();
    ctx.strokeStyle = st.kind === 'paint' ? CW.shade(U.main, 0.1) : U.main; ctx.lineWidth = 0.019; ctx.beginPath(); ctx.moveTo(0.004, sd * 0.068 * b); ctx.quadraticCurveTo(ex, ey - sd * 0.003, hx, hy - sd * 0.002); ctx.stroke();
    if (U.cut === 'jacket') { ctx.strokeStyle = U.trim; ctx.lineWidth = 0.006; ctx.beginPath(); ctx.moveTo(0.052, sd * 0.081 * b + 0.0); ctx.lineTo(0.058, sd * 0.07 * b); ctx.stroke(); }
    CW.fill(ctx, st, CW.ell(hx - 0.012, hy, 0.0125, 0.0125), U.dark, hx - 0.012, hy, 0.0125, { u, lw: lw * 0.7 }); // (the cuff)
    CW.fill(ctx, st, c => { c.ellipse(hx + 0.008, hy, 0.0155, 0.0125, 0, 0, 7); }, skin, hx + 0.008, hy, 0.015, { u, lw: lw * 0.8 });
    if (st.kind !== 'flat') { ctx.strokeStyle = CW.shade(skin, -0.45); ctx.lineWidth = 0.0012 + (st.kind === 'cel' ? 0.0008 : 0); for (let f = -1; f <= 1; f++) { ctx.beginPath(); ctx.moveTo(hx + 0.018, hy + f * 0.004); ctx.lineTo(hx + 0.024, hy + f * 0.0055); ctx.stroke(); } } // (the fingers)
  });
  // the pack on the back (or the coat's vent), then the shoulders
  if (U.cut === 'jacket') CW.fill(ctx, st, CW.ell(-0.034, 0, 0.022, 0.04 * b), '#1f2736', -0.034, 0, 0.04, { u, lw: lw * 0.9 });
  CW.fill(ctx, st, c => { c.ellipse(0, 0, 0.045 * (U.cut === 'coat' ? 1.08 : 1), 0.086 * b, 0, 0, 7); }, U.main, 0, 0, 0.09 * b, { u });
  ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, 0.045, 0.086 * b, 0, 0, 7); ctx.clip();
  ctx.strokeStyle = 'rgba(4,9,18,0.32)'; ctx.lineWidth = 0.0035; ctx.beginPath(); ctx.moveTo(-0.045, 0); ctx.lineTo(0.0, 0); ctx.moveTo(0.02, -0.09 * b); ctx.quadraticCurveTo(0.032, 0, 0.02, 0.09 * b); ctx.stroke();
  if (U.cut === 'suit') { ctx.strokeStyle = 'rgba(4,9,18,0.4)'; ctx.beginPath(); ctx.moveTo(-0.045, 0); ctx.lineTo(-0.012, 0); ctx.stroke(); }
  if (U.cut === 'coat') { ctx.fillStyle = 'rgba(255,255,255,0.1)'; ctx.fillRect(-0.045, -0.09, 0.02, 0.18); }
  ctx.restore();
  [-1, 1].forEach(sd => { CW.fill(ctx, st, CW.ell(0.004, sd * 0.072 * b, 0.02, 0.017), U.light, 0.004, sd * 0.072 * b, 0.02, { u, lw: lw * 0.8 }); if (U.cut === 'jacket') CW.fill(ctx, st, CW.ell(0.002, sd * 0.072 * b, 0.0075, 0.0065), U.trim, 0.002, sd * 0.072 * b, 0.007, { u, noLine: true, flat: true }); }); // (the shoulders' caps with the wing's patch)
  // the collar from above, the neck
  CW.fill(ctx, st, CW.ell(0.012, 0, 0.02, 0.026), U.dark, 0.012, 0, 0.026, { u, lw: lw * 0.8 });
  // the head: ears, skin, hair, details
  [-1, 1].forEach(sd => CW.fill(ctx, st, CW.ell(0.0, sd * 0.034, 0.0075, 0.01), skin, 0, sd * 0.034, 0.01, { u, lw: lw * 0.7 }));
  CW.fill(ctx, st, CW.ell(0.004, 0, 0.037, 0.034), skin, 0.004, 0, 0.037, { u, lw: lw * 0.9 });
  const hr = 0.037, hs = p.hair.style;
  const hair = (path, cx, cy, r) => CW.fill(ctx, st, path, hs === 'buzz' ? CW.mix(hc, skin, 0.3) : hc, cx, cy, r, { u, lw: lw * 0.9, flat: hs === 'buzz' });
  if (hs === 'crop' || hs === 'buzz' || hs === 'side' || hs === 'wave') hair(c => { c.ellipse(-0.012, 0, 0.034, 0.034, 0, Math.PI * 0.5, Math.PI * 1.5); c.quadraticCurveTo(0.006, -0.012, 0.0, 0); c.closePath(); }, -0.012, 0, 0.036);
  if (hs === 'crop' || hs === 'side' || hs === 'wave') { ctx.strokeStyle = CW.shade(hc, 0.2); ctx.lineWidth = 0.0022; ctx.beginPath(); ctx.moveTo(0.004, -0.012); ctx.quadraticCurveTo(-0.014, -0.016, -0.034, -0.004); ctx.stroke(); }
  if (hs === 'bob') hair(c => { c.ellipse(-0.01, 0, 0.044, 0.043, 0, Math.PI * 0.42, Math.PI * 1.58); c.quadraticCurveTo(0.012, 0.012, 0.014, 0.0); c.quadraticCurveTo(0.012, -0.012, 0.0, -0.032); c.closePath(); }, -0.012, 0, 0.044);
  if (hs === 'bun') { hair(c => { c.ellipse(-0.012, 0, 0.034, 0.034, 0, Math.PI * 0.5, Math.PI * 1.5); c.quadraticCurveTo(0.006, -0.012, 0.0, 0); c.closePath(); }, -0.012, 0, 0.036); CW.fill(ctx, st, CW.ell(-0.052, 0, 0.02, 0.02), hc, -0.052, 0, 0.02, { u, lw: lw * 0.9 }); }
  if (hs === 'braid') { hair(c => { c.ellipse(-0.012, 0, 0.034, 0.034, 0, Math.PI * 0.5, Math.PI * 1.5); c.quadraticCurveTo(0.006, -0.012, 0.0, 0); c.closePath(); }, -0.012, 0, 0.036); for (let i = 0; i < 5; i++) CW.fill(ctx, st, CW.ell(-0.048 - i * 0.011, 0.012 + i * 0.002, 0.0075, 0.0095, 0.2), hc, -0.048 - i * 0.011, 0.012, 0.009, { u, lw: lw * 0.7 }); }
  if (hs === 'messy') hair(c => { const n = 9; for (let i = 0; i <= n; i++) { const a = Math.PI * (0.5 + i / n), r = i % 2 ? 0.046 : 0.037; const px = -0.01 + Math.cos(a) * r, py = Math.sin(a) * r; if (i) c.lineTo(px, py); else c.moveTo(px, py); } c.quadraticCurveTo(0.004, -0.014, 0.0, 0); c.closePath(); }, -0.012, 0, 0.044);
  // the headset or the glasses' arms or an earpiece
  if (p.headset) { ctx.strokeStyle = '#1d2a3c'; ctx.lineWidth = 0.0055; ctx.beginPath(); ctx.arc(0.0, 0, 0.038, -Math.PI / 2, Math.PI / 2); ctx.stroke(); [-1, 1].forEach(sd => CW.fill(ctx, st, CW.ell(0.0, sd * 0.039, 0.0095, 0.0115), sd > 0 ? '#4fd3ff' : '#2a3b52', 0.0, sd * 0.039, 0.011, { u, lw: lw * 0.7 })); }
  if (p.glasses) { ctx.strokeStyle = p.id === 'arjun' ? '#1b2330' : '#8a6a3a'; ctx.lineWidth = 0.0032; [-1, 1].forEach(sd => { ctx.beginPath(); ctx.moveTo(0.0, sd * 0.032); ctx.lineTo(0.026, sd * 0.03); ctx.stroke(); }); }
  if (p.earpiece) { CW.fill(ctx, st, CW.ell(0.0, 0.037, 0.006, 0.0075), '#161a22', 0, 0.037, 0.008, { u, lw: lw * 0.6 }); ctx.strokeStyle = '#161a22'; ctx.lineWidth = 0.0022; ctx.beginPath(); ctx.moveTo(0.0, 0.04); ctx.quadraticCurveTo(-0.02, 0.07, -0.01, 0.082); ctx.stroke(); }
  // the brow and the nose, so the way he faces is seen; the map's blue on the face
  ctx.fillStyle = 'rgba(4,9,18,0.2)'; ctx.beginPath(); ctx.ellipse(0.028, 0, 0.0075, 0.0055, 0, 0, 7); ctx.fill();
  ctx.save(); ctx.globalCompositeOperation = st.kind === 'paint' ? 'lighter' : 'source-over'; ctx.fillStyle = st.kind === 'paint' ? 'rgba(79,211,255,0.1)' : 'rgba(79,211,255,0.06)'; ctx.beginPath(); ctx.ellipse(0.016, 0, 0.02, 0.028, 0, 0, 7); ctx.fill(); ctx.restore();
  ctx.restore();
};
if (typeof module !== 'undefined') module.exports = CW;
