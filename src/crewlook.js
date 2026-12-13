// CREW LOOK OPTIONS (card space-game-crew-look-options; Troy, 10 Dec 2026: "the crew still look crappy, spend more effort", a diverse cast, natural everyday looks and plausible uniforms, NO animation).
// Eight people drawn in three clearly different 2D styles, each as a PORTRAIT (bust, facing us) and as the TOP-DOWN ROOM FIGURE (the one that sits round the briefing table). Pure functions on a canvas 2D context: nothing here is the game's; the page crew-options.html shows them.
// The cast is the story's (7-GEN's notes from the story bible): Hale (older, the retired admiral who hides his rank), Noor (young, moon-born), Pim (the youngest), Arjun (Hale's old friend who runs the crew), and the story's others: Vance (the President's bodyguard lead), Sato (the escort pilot), Blake (a bodyguard) and the President.
// No look exists in the story: ages, builds and uniforms are proposals. Every face is a function of its spec: no random numbers.

const CREWLOOK = {};

// ---------- colour ----------
CREWLOOK.hash = (a, b) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };
CREWLOOK.rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
CREWLOOK.hex = a => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
CREWLOOK.mix = (a, b, t) => { const x = CREWLOOK.rgb(a), y = CREWLOOK.rgb(b); return CREWLOOK.hex(x.map((v, i) => v + (y[i] - v) * t)); };
CREWLOOK.shade = (c, k) => k < 0 ? CREWLOOK.mix(c, '#0a0d18', -k) : CREWLOOK.mix(c, '#fff4e0', k); // k < 0 darker (toward a cool black), k > 0 lighter (toward warm white)

// ---------- the three styles ----------
// kind: how a shape is filled (flat: two flat tones, a hard shadow crescent, no outline; cel: the same with a thick ink line; paint: a soft gradient, no line); line: the ink's width in px at the page's scale; shadow: how dark the shadow tone is
CREWLOOK.STYLES = [
  { id: 'flat', name: 'A  Flat poster', note: 'Clean shapes, two tones, no outlines: a mid-century travel poster. Quiet and readable at any size; the game\'s cruiser and fighter are drawn like this.', kind: 'flat', line: 0, ink: '#0b0f18', shadow: 0.2, eyes: 'dot' },
  { id: 'ink', name: 'B  Ink and cel', note: 'A bold ink line and one hard shadow, like a comic or an animated series. The most character, the clearest faces; the room figures read from far away.', kind: 'cel', line: 3, ink: '#0b0f18', shadow: 0.32, eyes: 'cel' },
  { id: 'paint', name: 'C  Soft painted', note: 'No lines: soft light and shadow, a painted look with more realistic faces and cloth. The richest, the closest to a game\'s concept art.', kind: 'paint', line: 0, ink: '#0b0f18', shadow: 0.34, eyes: 'paint' }
];

// ---------- the cast ----------
// skin: base tone; hair { style, color }; beard: 'none' | 'stubble' | 'full' | 'goatee'; jaw: face width at the jaw (1 = oval); build: shoulder width; size: height in the room; uni: the uniform's main, dark, light, trim; lines: age lines 0 to 3; eye: iris
CREWLOOK.CAST = [
  { id: 'hale', name: 'Hale', full: 'Halon Stenton', role: 'The old war pilot who hides his rank', age: 55, skin: '#7a4e30', hair: { style: 'greycrop', color: '#cfd3d6' }, beard: 'stubble', beardColor: '#b9bec2', glasses: false, jaw: 1.1, build: 1.08, size: 1.04, lines: 3, eye: '#3a2a1c', brow: 1.15, uni: { main: '#2f5d8f', dark: '#1f3f64', light: '#4f86bf', trim: '#ffb454', collar: 'high', cut: 'jacket' } },
  { id: 'noor', name: 'Noor', full: 'Noor', role: 'Moon-born, the best stick aboard', age: 24, skin: '#b87a4c', hair: { style: 'braid', color: '#1c1310' }, beard: 'none', glasses: false, jaw: 0.92, build: 0.9, size: 0.98, lines: 0, eye: '#3b2616', brow: 0.9, uni: { main: '#1f7a72', dark: '#165850', light: '#38a79c', trim: '#ff6b8a', collar: 'zip', cut: 'jacket' } },
  { id: 'pim', name: 'Pim', full: 'Pim', role: 'The youngest, knows the Ceres miners', age: 23, skin: '#ecc9a2', hair: { style: 'messy', color: '#1b1714' }, beard: 'none', glasses: false, jaw: 0.9, build: 0.82, size: 0.86, lines: 0, eye: '#2b1d12', brow: 0.85, headset: true, uni: { main: '#c8742a', dark: '#93501a', light: '#e79a4d', trim: '#ffe08a', collar: 'open', cut: 'jacket' } },
  { id: 'arjun', name: 'Arjun', full: 'Arjun', role: 'Hale\'s old friend; he runs the crew', age: 60, skin: '#a8693f', hair: { style: 'greypart', color: '#9ea4a8' }, beard: 'full', beardColor: '#8d9296', glasses: true, jaw: 1.0, build: 1.0, size: 1.0, lines: 3, eye: '#2f2015', brow: 1.05, uni: { main: '#566b4e', dark: '#3b4a36', light: '#7c9473', trim: '#9fb3c8', collar: 'high', cut: 'jacket' } },
  { id: 'vance', name: 'Vance', full: 'Vance', role: 'The President\'s bodyguard lead', age: 45, skin: '#d9a883', hair: { style: 'buzz', color: '#3b2f27' }, beard: 'stubble', beardColor: '#5a4a3e', glasses: false, jaw: 1.14, build: 1.18, size: 1.1, lines: 1, eye: '#4a5b6e', brow: 1.2, earpiece: true, uni: { main: '#262c3a', dark: '#161a24', light: '#3d4659', trim: '#c9d3e0', collar: 'suit', cut: 'suit' } },
  { id: 'sato', name: 'Sato', full: 'Sato', role: 'Escort pilot', age: 33, skin: '#eed0aa', hair: { style: 'bob', color: '#15110f' }, beard: 'none', glasses: false, jaw: 0.9, build: 0.9, size: 0.94, lines: 0, eye: '#2a1c12', brow: 0.9, uni: { main: '#b4413a', dark: '#822b27', light: '#d9665c', trim: '#f4efe6', collar: 'zip', cut: 'jacket' } },
  { id: 'blake', name: 'Blake', full: 'Blake', role: 'A bodyguard', age: 29, skin: '#c58e62', hair: { style: 'wave', color: '#231a14' }, beard: 'stubble', beardColor: '#3a2d24', glasses: false, jaw: 1.04, build: 1.1, size: 1.04, lines: 0, eye: '#33231a', brow: 1.05, earpiece: true, uni: { main: '#2b3342', dark: '#1a202c', light: '#454f66', trim: '#c9d3e0', collar: 'suit', cut: 'suit' } },
  { id: 'president', name: 'The President', full: 'The President', role: 'Gives the war its orders', age: 56, skin: '#9a6a4a', hair: { style: 'bun', color: '#8a8683' }, beard: 'none', glasses: true, jaw: 0.98, build: 0.98, size: 0.98, lines: 2, eye: '#3a2a1c', brow: 0.95, uni: { main: '#2a3b66', dark: '#1a2646', light: '#46609c', trim: '#e8d08a', collar: 'coat', cut: 'coat' } }
];

// ---------- a filled shape in the style ----------
// path(c) draws the outline on c; (cx, cy, r) is where its middle is and how big, for the light: it comes from the upper left
CREWLOOK.fill = (ctx, st, path, col, cx, cy, r, o) => {
  o = o || {};
  const rg = CREWLOOK.rgb(col), dim = rg[0] + rg[1] + rg[2] < 180, dark = CREWLOOK.shade(col, -st.shadow), lite = dim ? CREWLOOK.mix(col, '#8fa4c4', st.kind === 'paint' ? 0.2 : 0.08) : CREWLOOK.shade(col, st.kind === 'paint' ? 0.2 : 0.08); // (a very dark colour is lit with a cool light: a warm one makes black hair tan)
  ctx.beginPath(); path(ctx);
  if (st.kind === 'offset') { ctx.save(); ctx.translate(st.off[0] / (o.u || 1), st.off[1] / (o.u || 1)); ctx.beginPath(); path(ctx); ctx.fillStyle = col; ctx.fill(); ctx.restore(); if (!o.noLine) { ctx.beginPath(); path(ctx); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.lineWidth = (o.lw || st.line) / (o.u || 1); ctx.strokeStyle = st.ink; ctx.stroke(); } return; } // (the colour printed a little off the line, as old cartoons were)
  if (st.kind === 'sitcom') { ctx.fillStyle = col; ctx.fill(); if (st.line > 0 && !o.noLine) { ctx.beginPath(); path(ctx); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.lineWidth = (o.lw || st.line) / (o.u || 1); ctx.strokeStyle = st.ink; ctx.stroke(); } return; } // (a TV cartoon: flat colour and an even line, nothing else)
  if (st.kind === 'hatch') { // comic: a flat colour and the shadow side in ink (st.hx: gap, cross, solid, tint, blocks, hi, lw)
    const H = st.hx || {};
    ctx.fillStyle = col; ctx.fill();
    ctx.save(); ctx.beginPath(); path(ctx); ctx.clip(); ctx.beginPath(); ctx.rect(cx - r * 3, cy - r * 3, r * 6, r * 6); ctx.arc(cx - r * 0.2, cy - r * 0.26, r * 1.04, 0, 7, true); ctx.clip('evenodd');
    const sc = H.tint ? CREWLOOK.mix(CREWLOOK.shade(col, -0.2), H.tint, H.tintK || 0.38) : CREWLOOK.shade(col, H.solid ? -0.34 : -0.16);
    ctx.fillStyle = sc; ctx.fillRect(cx - r * 3, cy - r * 3, r * 6, r * 6);
    if (!H.blocks) { ctx.strokeStyle = CREWLOOK.mix(st.ink, sc, H.solid ? 0.1 : 0.35); ctx.lineWidth = st.line * (H.lw || 0.32) / (o.u || 1); ctx.lineCap = 'butt'; const gap = Math.max(r * (H.gap || 0.16), 0.0001); [1, H.cross ? -1 : 0].forEach(dir => { if (!dir) return; ctx.beginPath(); for (let k = -r * 3; k < r * 3; k += gap) { ctx.moveTo(cx + k - dir * r * 3, cy + r * 3); ctx.lineTo(cx + k + dir * r * 3, cy - r * 3); } ctx.stroke(); }); }
    ctx.restore();
    if (H.hi) { ctx.save(); ctx.beginPath(); path(ctx); ctx.clip(); ctx.fillStyle = CREWLOOK.shade(col, H.hi); ctx.beginPath(); ctx.ellipse(cx - r * 0.5, cy - r * 0.55, r * 0.42, r * 0.3, -0.6, 0, 7); ctx.fill(); ctx.restore(); }
  } else if (st.kind === 'clay') { // claymation: a soft lump with a broad shine and a darker rim, no ink
    const g = ctx.createRadialGradient(cx - r * 0.35, cy - r * 0.45, r * 0.05, cx, cy, r * 1.35); g.addColorStop(0, CREWLOOK.shade(col, 0.3)); g.addColorStop(0.35, CREWLOOK.shade(col, 0.06)); g.addColorStop(0.8, col); g.addColorStop(1, CREWLOOK.shade(col, -0.3)); ctx.fillStyle = g; ctx.fill();
    ctx.save(); ctx.beginPath(); path(ctx); ctx.clip(); ctx.lineWidth = r * 0.12; ctx.strokeStyle = 'rgba(40,20,10,0.16)'; ctx.beginPath(); path(ctx); ctx.stroke(); ctx.restore();
  } else if (st.kind === 'story') { // storybook: a watercolour wash, darker where it dried at the edge, a thin warm pencil line
    ctx.fillStyle = col; ctx.globalAlpha = 0.94; ctx.fill(); ctx.globalAlpha = 1;
    ctx.save(); ctx.beginPath(); path(ctx); ctx.clip(); ctx.lineWidth = r * 0.16; ctx.strokeStyle = CREWLOOK.shade(col, -0.28); ctx.globalAlpha = 0.22; ctx.beginPath(); path(ctx); ctx.stroke(); ctx.globalAlpha = 1;
    const g = ctx.createLinearGradient(cx - r, cy - r, cx + r * 0.6, cy + r); g.addColorStop(0, 'rgba(255,248,230,0.35)'); g.addColorStop(0.6, 'rgba(255,248,230,0)'); ctx.fillStyle = g; ctx.fillRect(cx - r * 2, cy - r * 2, r * 4, r * 4); ctx.restore();
  } else if (st.kind === 'paint') {
    const g = ctx.createRadialGradient(cx - r * 0.4, cy - r * 0.5, r * 0.08, cx + r * 0.1, cy + r * 0.15, r * 1.55);
    g.addColorStop(0, lite); g.addColorStop(0.5, col); g.addColorStop(1, dark); ctx.fillStyle = g; ctx.fill();
  } else if (o.flat) { ctx.fillStyle = col; ctx.fill(); }
  else {
    ctx.fillStyle = dark; ctx.fill();
    ctx.save(); ctx.beginPath(); path(ctx); ctx.clip(); ctx.beginPath(); ctx.arc(cx - r * 0.2, cy - r * 0.26, r * 1.04, 0, 7); ctx.fillStyle = col; ctx.fill(); ctx.restore();
  }
  if (st.line > 0 && !o.noLine) { ctx.beginPath(); path(ctx); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.lineWidth = (o.lw || st.line) / (o.u || 1); ctx.strokeStyle = st.ink; ctx.stroke(); }
};
CREWLOOK.ell = (x, y, rx, ry, rot) => c => c.ellipse(x, y, rx, ry, rot || 0, 0, 7);
CREWLOOK.line = (ctx, st, pts, col, w, u) => { ctx.beginPath(); ctx.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]); ctx.strokeStyle = col; ctx.lineWidth = w / (u || 1); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); };

// ================= ROUND 2: THE CARTOONY STYLES (Troy, 10 Dec: "A, B and C are boring, more cartoony") =================
// The same people with a BIG head on a small body, a thick ink line and a face that says something: each person has an expression of their own (CREWLOOK.EX).
// toon: hs the head's size against the portrait's; bs the body's; eye / nose / blush the face's kind; brow the brows' weight; fh, fb the room figure's head and body
CREWLOOK.TOONS = [
  { id: 'toon1', name: 'D  Saturday morning', note: 'Big glossy eyes, rosy cheeks, one thick ink line and a hard cel shadow: an adventure cartoon. Friendly and clear; the faces do the acting.', kind: 'cel', line: 4.6, ink: '#120d14', shadow: 0.24, eyes: 'cel', toon: { dy: 34, hs: 1.45, bs: 0.8, sat: 1.5, eye: 10.5, dx: 20, eyes: 'big', nose: 'tiny', blush: true, brow: 1.3, fh: 1.3, fb: 0.9 } },
  { id: 'toon2', name: 'E  Chunky puppet', note: 'The biggest heads, tiny dot eyes under huge brows, ball noses, stubby bodies, very bold shapes: a comedy puppet show. The most personality in the least detail.', kind: 'cel', line: 5.6, ink: '#160f10', shadow: 0.16, eyes: 'cel', toon: { dy: 40, hs: 1.6, bs: 0.72, sat: 1.6, eye: 7.5, dx: 19, eyes: 'dot', nose: 'ball', blush: true, brow: 1.9, fh: 1.75, fb: 0.8 } },
  { id: 'toon3', name: 'F  Retro cartoon', note: 'Flat colours printed a little off the line, thin sharp ink, sly slit eyes and hooked noses: a 1950s studio cartoon. The coolest, the least like other games.', kind: 'offset', off: [5, 4], line: 2.8, ink: '#1a1218', shadow: 0, eyes: 'cel', toon: { dy: 30, hs: 1.38, bs: 0.82, sat: 1.4, eye: 9, dx: 20, eyes: 'slit', nose: 'hook', blush: false, brow: 1.4, fh: 1.25, fb: 0.92 } }
];
CREWLOOK.hsl = c => { const [r, g, b] = CREWLOOK.rgb(c).map(v => v / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn; let h = 0, sa = 0; if (d) { sa = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h /= 6; } return [h, sa, l]; };
CREWLOOK.fromHsl = (h, sa, l) => { const f = (p, q, t) => { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; }, q = l < 0.5 ? l * (1 + sa) : l + sa - l * sa, pp = 2 * l - q; return CREWLOOK.hex([f(pp, q, h + 1 / 3), f(pp, q, h), f(pp, q, h - 1 / 3)].map(v => v * 255)); };
CREWLOOK.sat = (c, k, dl) => { const [h, sa, l] = CREWLOOK.hsl(c); return CREWLOOK.fromHsl(h, Math.min(1, sa * k), Math.max(0.05, Math.min(0.95, l + (dl || 0)))); };
CREWLOOK.toonP = (st, p) => { const T = st.toon, u = p.uni, S = T.sat || 1.4; return Object.assign({}, p, { skin: CREWLOOK.sat(p.skin, 1.18, 0.02), uni: Object.assign({}, u, { main: CREWLOOK.sat(u.main, S, 0.03), dark: CREWLOOK.sat(u.dark, S, 0.01), light: CREWLOOK.sat(u.light, S, 0.05), trim: CREWLOOK.sat(u.trim, 1.25) }), eye: CREWLOOK.sat(p.eye, 1.6, 0.06) }); }; // (bolder colour for the cartoons)
// ROUND 4 (Troy, 10 Dec: "more options before choosing D or F"): three more cartoon directions, not like D, E and F; no dots anywhere.
CREWLOOK.TOONS4 = [
  { id: 'toon4', name: 'G  Comic book', note: 'Heavy black ink, saturated flat colour, the shadow side drawn in ink hatching (lines, no dots), sharp angled brows: a superhero comic. The most dramatic; heroes and villains at a glance.', kind: 'hatch', line: 5, ink: '#0d0d14', shadow: 0.2, eyes: 'cel', toon: { dy: 30, hs: 1.34, bs: 0.86, sat: 1.55, eye: 9.5, dx: 20, eyes: 'big', nose: 'comic', blush: false, brow: 1.7, fh: 1.3, fb: 0.9 } },
  { id: 'toon5', name: 'H  Clay', note: 'Soft, fat lumps of modelling clay with a broad shine, no ink at all, wide puffy-lidded eyes and big blobby noses and mouths: a stop-motion film. The warmest and the funniest.', kind: 'clay', line: 0, ink: '#4a2418', shadow: 0.3, eyes: 'cel', toon: { dy: 36, hs: 1.5, bs: 0.78, sat: 1.3, eye: 10, dx: 21, eyes: 'clay', nose: 'clay', blush: true, brow: 1.4, fh: 1.4, fb: 0.86 } },
  { id: 'toon6', name: 'I  Storybook', note: 'A thin warm pencil line, watercolour washes on cream paper, small kind eyes and rosy cheeks: a picture book. The gentlest; the room feels like a story.', kind: 'story', line: 1.9, ink: '#5b3b2a', shadow: 0.2, eyes: 'cel', toon: { dy: 30, hs: 1.3, bs: 0.88, sat: 1.1, eye: 6, dx: 19, eyes: 'story', nose: 'tiny', blush: true, brow: 0.95, fh: 1.3, fb: 0.9 } }
];
// ROUND 5 (Troy likes G): three variations of the comic book look: line weight, colour blocking, face shapes, shading
CREWLOOK.TOONS5 = [
  { id: 'g1', name: 'G1  Noir ink', note: 'The heaviest line, shadows as solid dark blocks with hatching over them, boxy jaws and thick brows, muted colour: a gritty graphic novel. The most serious.', kind: 'hatch', hx: { gap: 0.12, solid: true, lw: 0.28 }, line: 7.5, ink: '#08080e', shadow: 0.3, eyes: 'cel', toon: { dy: 30, hs: 1.3, bs: 0.88, sat: 1.15, eye: 9, dx: 20, eyes: 'big', nose: 'comic', blush: false, brow: 2.1, fh: 1.28, fb: 0.9, jaw: 1.1, chin: 1.55, figLine: 0.5 } },
  { id: 'g2', name: 'G2  Colour blocks', note: 'A thinner line and no hatching: the shadow is a second flat colour tinted toward violet, a light shape on every form, soft round faces, the loudest colour: a modern animated comic.', kind: 'hatch', hx: { blocks: true, tint: '#4a1f8a', tintK: 0.4, hi: 0.22 }, line: 3.6, ink: '#1a0f2a', shadow: 0.2, eyes: 'cel', toon: { dy: 34, hs: 1.4, bs: 0.84, sat: 1.9, eye: 10.5, dx: 21, eyes: 'big', nose: 'tiny', blush: true, brow: 1.2, fh: 1.35, fb: 0.9, jaw: 0.92, chin: 0.8 } },
  { id: 'g3', name: 'G3  Pop', note: 'Medium line, bold slanted hatching, the shadows shifted to blue-violet, a light patch on every form, pointed chins and sharp angled eyes: a dynamic pop comic. The most energy.', kind: 'hatch', hx: { gap: 0.13, tint: '#2a1f6a', tintK: 0.34, lw: 0.3, hi: 0.18 }, line: 5, ink: '#0b0a1c', shadow: 0.2, eyes: 'cel', toon: { dy: 30, hs: 1.36, bs: 0.86, sat: 1.65, eye: 9.5, dx: 20, eyes: 'big', nose: 'comic', blush: false, brow: 1.8, fh: 1.3, fb: 0.9, jaw: 0.96, chin: 0.5 } }
];
// ROUND 6 (Troy picked G2; "push it toward a modern TV sitcom cartoon"): clean even outlines, simple flat shapes, big eyes and mouths, oversized heads, funny faces. Original designs.
CREWLOOK.TOONS6 = [
  { id: 's1', name: 'J  Sitcom', note: 'One even line, flat shapes and nothing else, huge white eyes with small pupils that look sideways, wide open grins, big round heads: the classic TV cartoon.', kind: 'sitcom', line: 3.4, ink: '#10101a', shadow: 0, eyes: 'cel', toon: { dy: 42, hs: 1.62, bs: 0.72, sat: 1.7, eye: 9.5, dx: 17, eyes: 'sit', nose: 'bump', blush: false, brow: 1.15, fh: 1.45, fb: 0.86, bigMouth: true, figLine: 0.8 } },
  { id: 's2', name: 'K  Big chin', note: 'The same flat TV look with bolder faces: heavy brows, big chins and noses, wide-set sly eyes, a mouth for every mood. The funniest to look at.', kind: 'sitcom', line: 3.0, ink: '#10101a', shadow: 0, eyes: 'cel', toon: { dy: 38, hs: 1.5, bs: 0.76, sat: 1.6, eye: 9, dx: 19, eyes: 'sit', nose: 'ball', blush: false, brow: 2.1, fh: 1.4, fb: 0.88, jaw: 1.12, chin: 1.55, bigMouth: false, figLine: 0.8 } },
  { id: 's3', name: 'L  Space comedy', note: 'A thinner line, the tallest heads, small chins and quick expressive eyes, brighter flat colour with bold uniform blocks: a workplace comedy on a starship.', kind: 'sitcom', line: 2.6, ink: '#14122a', shadow: 0, eyes: 'cel', toon: { dy: 44, hs: 1.7, bs: 0.7, sat: 2.0, eye: 9, dx: 18, eyes: 'sit', nose: 'tiny', blush: true, brow: 1.3, fh: 1.5, fb: 0.84, jaw: 0.9, chin: 0.85, bigMouth: true, figLine: 0.85 } }
];
// ROUND 7 (Troy likes J and L but Pim and the President look terrible): those two redrawn in both styles, the other six kept.
// Pim: swept floppy hair, one earpiece instead of the band across the forehead, ordinary eyes and a friendly smile. The President: a silver bob, glasses, a calm warm smile.
CREWLOOK.TOONS7 = [
  Object.assign({}, CREWLOOK.TOONS6[0], { id: 's1b', name: 'J2  Sitcom, redrawn', note: 'Round 6 J with Pim and the President redrawn: Pim with swept hair, an earpiece and a friendly smile; the President with a silver bob and a calm warm smile. The other six are unchanged.', cast7: true }),
  Object.assign({}, CREWLOOK.TOONS6[2], { id: 's3b', name: 'L2  Space comedy, redrawn', note: 'Round 6 L with Pim and the President redrawn the same way. The other six are unchanged.', cast7: true })
];
CREWLOOK.CAST7 = {
  pim: { hair: { style: 'wave', color: '#1b1714' }, headset: false, earpiece: true, ex: { mouth: 'smile', keep: true, brow: 'up', eye: 'normal', ns: 0.9, es: 1.1, jw: 0.95, ms: 1.15, eyS: 1.0, look: 0.5 } },
  president: { hair: { style: 'bob', color: '#aeb2b6' }, ex: { mouth: 'warm', keep: true, brow: 'soft', eye: 'normal', ns: 1.0, es: 1, jw: 0.96, ms: 1.0, eyS: 0.95 } }
};
// ROUND 7 (Troy: J and L are too goofy for an action game): SERIOUS takes of G2's colour blocking. Natural proportions, ordinary eyes, strong faces, tense expressions; light to graphic novel.
CREWLOOK.TOONS8 = [
  { id: 'm1', name: 'M  Clean blocks', note: 'G2 grown up: natural proportions, a thin clean line, flat colour blocks with one violet shadow shape, ordinary eyes, level brows. The lightest; a modern action cartoon.', kind: 'hatch', hx: { blocks: true, tint: '#3a2a7a', tintK: 0.2, hi: 0.2 }, line: 2.8, ink: '#16102a', shadow: 0.2, eyes: 'cel', cast8: true, toon: { dy: 30, hs: 1.4, bs: 0.96, sat: 1.45, eye: 7.6, dx: 19, eyes: 'big', nose: 'tiny', blush: false, brow: 1.5, fh: 1.05, fb: 0.95, jaw: 1.0, chin: 1.0, figLine: 0.7 } },
  { id: 'm2', name: 'N  Ink and blocks', note: 'The same blocks with a heavier line, a darker shadow shape and a sharp nose and jaw: a thriller cartoon. Strong faces, tense mouths, brows pulled down.', kind: 'hatch', hx: { blocks: true, tint: '#241a5a', tintK: 0.28, hi: 0.16 }, line: 4.4, ink: '#0c0a1c', shadow: 0.2, eyes: 'cel', cast8: true, toon: { dy: 30, hs: 1.4, bs: 0.96, sat: 1.3, eye: 7.4, dx: 19, eyes: 'big', nose: 'comic', blush: false, brow: 2.0, fh: 1.05, fb: 0.95, jaw: 1.04, chin: 1.12, figLine: 0.6 } },
  { id: 'm3', name: 'O  Graphic novel', note: 'Heavy ink, muted colour, hard black shadow blocks with ink hatching over them, square jaws: a dark graphic novel. The most serious.', kind: 'hatch', hx: { gap: 0.12, solid: true, lw: 0.28, hi: 0.1 }, line: 6.2, ink: '#07070f', shadow: 0.3, eyes: 'cel', cast8: true, toon: { dy: 30, hs: 1.38, bs: 0.96, sat: 1.1, eye: 7.2, dx: 19, eyes: 'big', nose: 'comic', blush: false, brow: 2.3, fh: 1.05, fb: 0.95, jaw: 1.08, chin: 1.3, figLine: 0.5 } }
];
// ROUND 8 (Troy picked N): three variations of N, serious: ink weight, palette and lighting, face shapes.
CREWLOOK.TOONS9 = [
  Object.assign({}, CREWLOOK.TOONS8[1], { id: 'n1', name: 'P  Heavy ink', note: 'N with the line pushed hard: thick black outlines, a darker shadow block, small bright highlights. The boldest; reads from across the room.', line: 6.2, ink: '#05050d', hx: { blocks: true, tint: '#1a1048', tintK: 0.34, hi: 0.14 }, toon: Object.assign({}, CREWLOOK.TOONS8[1].toon, { sat: 1.2, figLine: 0.55, brow: 2.2 }) }),
  Object.assign({}, CREWLOOK.TOONS8[1], { id: 'n2', name: 'Q  Teal and amber', note: 'N with a new light: cool teal shadows, warm amber highlights and a wide light shape on every form, richer colour, a medium line. A cinematic space-drama palette.', line: 3.8, ink: '#0a1620', hx: { blocks: true, tint: '#0c3a52', tintK: 0.36, hi: 0.3 }, toon: Object.assign({}, CREWLOOK.TOONS8[1].toon, { sat: 1.75, figLine: 0.65, brow: 1.8 }) }),
  Object.assign({}, CREWLOOK.TOONS8[1], { id: 'n3', name: 'R  Hard faces', note: 'N with new faces: long angular jaws, high cheekbones feel, narrow eyes under heavy flat brows, strong noses. The toughest, most grown-up cast.', line: 4.4, toon: Object.assign({}, CREWLOOK.TOONS8[1].toon, { jaw: 1.14, chin: 1.45, eye: 6.2, dx: 19.5, brow: 2.4, hs: 1.34, dy: 32, nose: 'comic', figLine: 0.6 }) })
];
CREWLOOK.EX8 = { // the tense faces
  hale: { mouth: 'flat', brow: 'stern', eye: 'half', ns: 1.2, es: 1, jw: 1.05, ms: 1 }, noor: { mouth: 'smirk2', brow: 'one', eye: 'narrow', ns: 0.85, es: 1, jw: 0.95, ms: 1 },
  pim: { mouth: 'flat', brow: 'stern', eye: 'normal', ns: 0.9, es: 1, jw: 0.95, ms: 0.9 }, arjun: { mouth: 'flat', brow: 'stern', eye: 'half', ns: 1.1, es: 1, jw: 1.0, ms: 0.8, glassS: 1.1 },
  vance: { mouth: 'flat', brow: 'stern', eye: 'narrow', ns: 1.0, es: 1, jw: 1.2, ms: 1 }, sato: { mouth: 'cool', brow: 'level', eye: 'half', ns: 0.8, es: 1, jw: 0.95, ms: 0.9 },
  blake: { mouth: 'flat', brow: 'stern', eye: 'normal', ns: 1.0, es: 1, jw: 1.1, ms: 1 }, president: { mouth: 'cool', brow: 'level', eye: 'normal', ns: 1.0, es: 1, jw: 0.98, ms: 0.95 }
};
CREWLOOK.CAST8 = { pim: { hair: { style: 'wave', color: '#1b1714' }, headset: false, earpiece: true }, president: { hair: { style: 'bob', color: '#aeb2b6' } } };
CREWLOOK.who = (st, p) => (st && st.cast8) ? Object.assign({}, p, CREWLOOK.CAST8[p.id] || {}, { ex: CREWLOOK.EX8[p.id] }) :  (st && st.cast7 && CREWLOOK.CAST7[p.id]) ? Object.assign({}, p, CREWLOOK.CAST7[p.id]) : p;
CREWLOOK.EX = { // each person's face: mouth, brows, eyes
  hale: { look: 0.7, mouth: 'smirk', brow: 'stern', eye: 'half', ns: 1.35, es: 1.2, jw: 1.1, ms: 1.1 }, noor: { look: -0.6, mouth: 'smirk2', brow: 'one', eye: 'normal', ns: 0.8, es: 1, jw: 0.95, ms: 1.35, eyS: 1.15 }, pim: { mouth: 'grin', brow: 'up', eye: 'wide', ns: 0.9, es: 1.6, jw: 0.95, ms: 1.3, eyS: 1.3 }, arjun: { look: 0.8, mouth: 'flat', brow: 'one', eye: 'half', ns: 1.15, es: 1.1, jw: 1.0, ms: 0.7, glassS: 1.25 },
  vance: { mouth: 'flat', brow: 'stern', eye: 'narrow', ns: 1.0, es: 1, jw: 1.3, ms: 1.0, eyS: 0.85 }, sato: { look: -0.7, mouth: 'cool', brow: 'level', eye: 'half', ns: 0.7, es: 0.9, jw: 0.95, ms: 0.9 }, blake: { look: 0.35, mouth: 'grin2', brow: 'up', eye: 'normal', ns: 1.0, es: 1.2, jw: 1.1, ms: 1.35 }, president: { mouth: 'warm', brow: 'soft', eye: 'normal', ns: 1.0, es: 1, jw: 1.0, ms: 1.3 }
};
CREWLOOK.toonFace = (ctx, st, p) => {
  const T = st.toon, ex = (p.ex || CREWLOOK.EX[p.id] || {}), ink = st.ink, y = 108, ew = T.eye * (ex.eyS || 1), dx = T.dx, lw = st.line || 3;
  if (T.blush) [-1, 1].forEach(sd => { ctx.fillStyle = CREWLOOK.mix(p.skin, '#e8504f', 0.5); ctx.beginPath(); ctx.ellipse(110 + sd * 31, 128, 10, 6.5, 0, 0, 7); ctx.fill(); });
  // the eyes
  [-1, 1].forEach(sd => {
    const x = 110 + sd * dx, lid = ex.eye === 'half' ? 0.55 : ex.eye === 'wide' ? 1.2 : ex.eye === 'narrow' ? 0.5 : 1;
    if (T.eyes === 'big') {
      const ry = ew * 1.2 * Math.min(1, lid > 1 ? 1.1 : 1);
      CREWLOOK.fill(ctx, st, CREWLOOK.ell(x, y, ew, ry), '#fbf8f0', x, y, ew, { flat: true, lw: lw * 0.7 });
      ctx.save(); ctx.beginPath(); ctx.ellipse(x, y, ew, ry, 0, 0, 7); ctx.clip();
      const ix = x - sd * 1.2, iy = y + 0.8, ir = ew * 0.72; ctx.fillStyle = p.eye; ctx.beginPath(); ctx.arc(ix, iy, ir, 0, 7); ctx.fill(); ctx.fillStyle = '#0b0a0c'; ctx.beginPath(); ctx.arc(ix, iy, ir * 0.55, 0, 7); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ix - ir * 0.36, iy - ir * 0.4, ir * 0.3, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(ix + ir * 0.34, iy + ir * 0.36, ir * 0.14, 0, 7); ctx.fill();
      if (lid < 1) { ctx.fillStyle = CREWLOOK.shade(p.skin, -0.04); ctx.fillRect(x - ew - 2, y - ry - 2, ew * 2 + 4, ry * 2 * (1 - lid) + 2 - ry * (1 - lid) * 0.2); ctx.fillStyle = ink; ctx.fillRect(x - ew - 2, y - ry + ry * 2 * (1 - lid) - 1.4, ew * 2 + 4, 3); }
      ctx.restore();
    } else if (T.eyes === 'sit') { // a big white eye with a small pupil that looks somewhere, and a flat lid when the person is tired or sly
      const rw = ew * 1.22, rh = ew * 1.32 * (lid > 1 ? 1.12 : 1), look = ex.look || 0;
      CREWLOOK.fill(ctx, st, CREWLOOK.ell(x, y, rw, rh), '#ffffff', x, y, rw, { lw: lw * 0.95 });
      ctx.fillStyle = '#10101a'; ctx.beginPath(); ctx.arc(x + look * rw * 0.5, y + 1.5, ew * (ex.eye === 'wide' ? 0.3 : 0.4), 0, 7); ctx.fill();
      if (lid < 1) { ctx.save(); ctx.beginPath(); ctx.ellipse(x, y, rw, rh, 0, 0, 7); ctx.clip(); ctx.fillStyle = p.skin; ctx.fillRect(x - rw - 2, y - rh - 2, rw * 2 + 4, rh * 2 * (1 - lid) + 2); ctx.fillStyle = ink; ctx.fillRect(x - rw - 2, y - rh + rh * 2 * (1 - lid) - 1, rw * 2 + 4, lw * 0.9); ctx.restore(); }
    } else if (T.eyes === 'clay') { // big round eyes inside thick puffy lids of the same clay
      const rim = CREWLOOK.shade(p.skin, -0.18);
      ctx.fillStyle = rim; ctx.beginPath(); ctx.ellipse(x, y, ew * 1.3, ew * 1.3 * Math.min(1.05, 0.5 + lid * 0.55), 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#fbf8ee'; ctx.beginPath(); ctx.ellipse(x, y + 1, ew * 1.04, ew * 1.04 * Math.min(1.05, 0.4 + lid * 0.65), 0, 0, 7); ctx.fill();
      ctx.fillStyle = p.eye; ctx.beginPath(); ctx.arc(x - sd * 1.5, y + 1.5, ew * 0.6, 0, 7); ctx.fill(); ctx.fillStyle = '#120c0a'; ctx.beginPath(); ctx.arc(x - sd * 1.5, y + 1.5, ew * 0.32, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(x - sd * 1.5, y + 1.5, ew * 0.46, Math.PI * 1.15, Math.PI * 1.45); ctx.stroke(); // (a curved shine, not a dot)
      if (lid < 1) { ctx.fillStyle = CREWLOOK.shade(p.skin, -0.06); ctx.beginPath(); ctx.ellipse(x, y - ew * 0.3, ew * 1.32, ew * 1.1 * (1 - lid) + ew * 0.35, 0, Math.PI, 0); ctx.fill(); }
    } else if (T.eyes === 'story') { // two small round dark eyes, a lash line above and a soft rose lid below
      ctx.fillStyle = '#3a2418'; ctx.beginPath(); ctx.ellipse(x, y + 1, 4.6, 5.2 * (lid > 1 ? 1.15 : Math.max(0.5, lid)), 0, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 1.8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - 1.6, y - 1.5); ctx.lineTo(x - 0.4, y - 2.6); ctx.stroke();
      ctx.strokeStyle = ink; ctx.lineWidth = lw * 1.2; ctx.beginPath(); ctx.moveTo(x - 7, y + 1); ctx.quadraticCurveTo(x, y - 8 * Math.max(0.6, lid), x + 7, y + 1); ctx.stroke();
      ctx.strokeStyle = CREWLOOK.mix(p.skin, '#e86a6a', 0.45); ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x - 6, y + 7); ctx.quadraticCurveTo(x, y + 10, x + 6, y + 7); ctx.stroke();
    } else if (T.eyes === 'dot') {
      const rh = 7.6 * (ex.eye === 'half' ? 0.62 : ex.eye === 'wide' ? 1.15 : ex.eye === 'narrow' ? 0.5 : 1);
      ctx.fillStyle = ink; ctx.beginPath(); ctx.ellipse(x, y + 1, 5.6, rh, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x - 1.6, y + 1 - rh * 0.4, 1.8, 0, 7); ctx.fill();
    } else { // slit: a sly half-lidded eye, a lid line and a small pupil
      ctx.fillStyle = '#fbf8f0'; ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(x - ew - 1, y + 2); ctx.quadraticCurveTo(x, y - 7 * lid, x + ew + 1, y + 1); ctx.quadraticCurveTo(x, y + 6, x - ew - 1, y + 2); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = ink; ctx.beginPath(); ctx.arc(x - sd * 1.4, y + 1, 3.2, 0, 7); ctx.fill(); ctx.lineWidth = lw * 1.3; ctx.beginPath(); ctx.moveTo(x - ew - 2, y + 1); ctx.quadraticCurveTo(x, y - 8 * lid, x + ew + 2, y); ctx.stroke();
    }
  });
  // the brows: shape tells the mood
  const bw = 17, th = (st.kind === 'offset' ? 4 : 5) * T.brow * p.brow, hcol = ['#cfd3d6', '#9ea4a8', '#8a8683'].indexOf(p.hair.color) >= 0 ? CREWLOOK.shade(p.hair.color, -0.5) : CREWLOOK.shade(p.hair.color, -0.1);
  [-1, 1].forEach(sd => {
    const oy = -22, b = ex.brow || 'level'; let iy = oy + 4, ou = oy + 1, ar = -5;
    if (b === 'stern') { iy = oy + 8; ou = oy - 2; ar = -1; } else if (b === 'up') { iy = oy - 1; ou = oy - 1; ar = -9; } else if (b === 'one') { if (sd < 0) { iy = oy - 3; ou = oy - 5; ar = -9; } else { iy = oy + 6; ou = oy + 1; ar = -1; } } else if (b === 'soft') { iy = oy + 1; ou = oy + 3; ar = -6; }
    ctx.beginPath(); ctx.moveTo(110 + sd * 6, y + iy); ctx.quadraticCurveTo(110 + sd * (6 + bw * 0.55), y + iy + ar, 110 + sd * (6 + bw + 6), y + ou + 2); ctx.strokeStyle = hcol; ctx.lineWidth = th; ctx.lineCap = 'round'; ctx.stroke();
    if (st.line > 0) { ctx.strokeStyle = ink; ctx.lineWidth = th + 2.6; ctx.globalCompositeOperation = 'destination-over'; ctx.stroke(); ctx.globalCompositeOperation = 'source-over'; }
  });
  // the nose
  ctx.save(); ctx.translate(110, 126); ctx.scale(ex.ns || 1, ex.ns || 1); ctx.translate(-110, -126);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = ink;
  if (T.nose === 'bump') CREWLOOK.fill(ctx, st, CREWLOOK.ell(110, 128, 7.5, 6.5), CREWLOOK.shade(p.skin, -0.05), 110, 128, 7, { lw: lw * 0.9 });
  else if (T.nose === 'clay') { const nc = CREWLOOK.shade(p.skin, -0.04); CREWLOOK.fill(ctx, st, CREWLOOK.ell(110, 127, 11, 9), nc, 110, 127, 10, {}); ctx.fillStyle = CREWLOOK.shade(p.skin, -0.5); [-1, 1].forEach(sd => { ctx.beginPath(); ctx.ellipse(110 + sd * 4.2, 131, 2.2, 2.8, 0, 0, 7); ctx.fill(); }); }
  else if (T.nose === 'comic') { ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(108, 110); ctx.lineTo(104, 128); ctx.lineTo(115, 129); ctx.stroke(); ctx.fillStyle = ink; ctx.beginPath(); ctx.moveTo(104, 128); ctx.lineTo(110, 126); ctx.lineTo(112, 129); ctx.closePath(); ctx.fill(); }
  else if (T.nose === 'ball') CREWLOOK.fill(ctx, st, CREWLOOK.ell(110, 128, 8.5, 7.5), CREWLOOK.shade(p.skin, -0.06), 110, 128, 8, { lw: lw * 0.8 });
  else if (T.nose === 'hook') { ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(110, 112); ctx.lineTo(118, 130); ctx.lineTo(108, 132); ctx.stroke(); }
  else { ctx.lineWidth = lw * 0.7; ctx.beginPath(); ctx.moveTo(105, 129); ctx.quadraticCurveTo(110, 133, 115, 129); ctx.stroke(); }
  ctx.restore();
};
CREWLOOK.toonMouth = (ctx, st, p) => {
  const ex = (p.ex || CREWLOOK.EX[p.id] || {}), ink = st.ink, lw = st.line || 3.2; let m = ex.mouth || 'smile'; if (st.toon.bigMouth && !ex.keep && (m === 'smile' || m === 'warm' || m === 'cool')) m = m === 'cool' ? 'grin2' : 'grin'; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.8;
  const mouthY = st.toon.nose === 'ball' ? 148 : 146;
  ctx.save(); ctx.translate(110, mouthY); ctx.scale(ex.ms || 1, ex.ms || 1); ctx.translate(-110, -mouthY);
  if (m === 'grin' || m === 'grin2') { const w = m === 'grin' ? 21 : 17, d = m === 'grin' ? 17 : 12; ctx.beginPath(); ctx.moveTo(110 - w, mouthY - 2); ctx.quadraticCurveTo(110, mouthY + 4, 110 + w, mouthY - 2); ctx.quadraticCurveTo(110 + w - 3, mouthY + d, 110, mouthY + d); ctx.quadraticCurveTo(110 - w + 3, mouthY + d, 110 - w, mouthY - 2); ctx.closePath(); ctx.fillStyle = '#5a1e24'; ctx.fill(); ctx.save(); ctx.clip(); ctx.fillStyle = '#fbf8f0'; ctx.fillRect(110 - w, mouthY - 2, w * 2, 6); ctx.fillStyle = '#d9606a'; ctx.beginPath(); ctx.ellipse(110, mouthY + d, 11, 6, 0, 0, 7); ctx.fill(); ctx.restore(); ctx.beginPath(); ctx.moveTo(110 - w, mouthY - 2); ctx.quadraticCurveTo(110, mouthY + 4, 110 + w, mouthY - 2); ctx.quadraticCurveTo(110 + w - 3, mouthY + d, 110, mouthY + d); ctx.quadraticCurveTo(110 - w + 3, mouthY + d, 110 - w, mouthY - 2); ctx.closePath(); ctx.stroke(); ctx.restore(); return; }
  ctx.beginPath();
  if (m === 'smirk') { ctx.moveTo(97, mouthY + 2); ctx.quadraticCurveTo(112, mouthY + 5, 126, mouthY - 4); }
  else if (m === 'smirk2') { ctx.moveTo(96, mouthY + 3); ctx.quadraticCurveTo(110, mouthY + 3, 124, mouthY - 5); }
  else if (m === 'flat') { ctx.moveTo(98, mouthY + 1); ctx.lineTo(122, mouthY + 1); }
  else if (m === 'cool') { ctx.moveTo(100, mouthY); ctx.quadraticCurveTo(110, mouthY + 6, 120, mouthY); }
  else { ctx.moveTo(94, mouthY - 2); ctx.quadraticCurveTo(110, mouthY + 12, 126, mouthY - 2); }
  ctx.stroke();
  if (m === 'smirk' || m === 'smirk2') { ctx.lineWidth = lw * 0.6; ctx.beginPath(); const ex2 = m === 'smirk' ? 126 : 124, ey2 = m === 'smirk' ? mouthY - 4 : mouthY - 5; ctx.moveTo(ex2 + 1, ey2 - 3); ctx.lineTo(ex2 + 3, ey2 + 2); ctx.stroke(); } // (the dimple at the raised corner)
  ctx.restore();
};
// ================= THE PORTRAIT: logical 220 by 270, the face at the middle, light from the upper left =================
CREWLOOK.W = 220; CREWLOOK.H = 270;
CREWLOOK.headPath = (rx, jaw, chin) => c => {
  const cw = 13 * jaw * (chin || 1);
  c.moveTo(110, 58);
  c.bezierCurveTo(110 + rx * 1.0, 58, 110 + rx * 1.04, 98, 110 + rx * 0.84 * jaw, 128);
  c.bezierCurveTo(110 + rx * 0.62 * jaw, 152, 110 + cw, 162, 110, 162);
  c.bezierCurveTo(110 - cw, 162, 110 - rx * 0.62 * jaw, 152, 110 - rx * 0.84 * jaw, 128);
  c.bezierCurveTo(110 - rx * 1.04, 98, 110 - rx * 1.0, 58, 110, 58);
};
// the hair that sits on the head (drawn over it); and the part behind it (drawn first). rx: the head's half width
CREWLOOK.capPath = (rx, top, hair, drop, side) => c => {
  const sx = rx + (side == null ? 4 : side);
  c.moveTo(110 - sx, drop);
  c.bezierCurveTo(110 - sx - 5, top + 14, 110 - sx * 0.55, top - 6, 110, top - 6);
  c.bezierCurveTo(110 + sx * 0.55, top - 6, 110 + sx + 5, top + 14, 110 + sx, drop);
  c.quadraticCurveTo(110 + sx - 3, hair + 6, 110 + rx * 0.6, hair - 2);
  c.quadraticCurveTo(110, hair - 14, 110 - rx * 0.6, hair - 2);
  c.quadraticCurveTo(110 - sx + 3, hair + 6, 110 - sx, drop);
};
// GREY HAIR THAT READS AS HAIR (Troy, 13 Dec: "is that their hair? it looks like a cap"): 'greycrop' (Hale) and 'greypart' (Arjun). The old cap ('crop', 'side') is one dome with the ink line right
// across the forehead and its sides over the ears: a helmet. These sit ON the skull (the head's own curve, a little out), end above the ears in sideburns, show skin at the temples, and the hairline is a
// thin darker grey line, not ink; a few short strands. skull: the left side of the head from y = yLow up to the crown, pushed out by oSide at the bottom to oTop at the crown.
CREWLOOK.skull = (rx, jaw, yLow, oSide, oTop) => {
  const P = [[110 - rx * 0.84 * jaw, 128], [110 - rx * 1.04, 98], [110 - rx, 58], [110, 58]], pts = [];
  for (let i = 0; i <= 40; i++) {
    const t = i / 40, m = 1 - t, y = m * m * m * P[0][1] + 3 * m * m * t * P[1][1] + 3 * m * t * t * P[2][1] + t * t * t * P[3][1]; if (y > yLow) continue;
    const x = m * m * m * P[0][0] + 3 * m * m * t * P[1][0] + 3 * m * t * t * P[2][0] + t * t * t * P[3][0];
    const dx = 3 * m * m * (P[1][0] - P[0][0]) + 6 * m * t * (P[2][0] - P[1][0]) + 3 * t * t * (P[3][0] - P[2][0]), dy = 3 * m * m * (P[1][1] - P[0][1]) + 6 * m * t * (P[2][1] - P[1][1]) + 3 * t * t * (P[3][1] - P[2][1]), d = Math.hypot(dx, dy) || 1;
    const k = Math.min(1, Math.max(0, (yLow - y) / (yLow - 58))), o = oSide + (oTop - oSide) * k * k * (3 - 2 * k);
    pts.push([x + dy / d * o, y - dx / d * o]);
  }
  return pts;
};
// G: { yLow, oSide, oTop, line: the hairline from the right sideburn to the left one as canvas calls on c (it starts at the right skull's foot), strands: [[x1, y1, cx, cy, x2, y2, shade, width]] }
CREWLOOK.greyHair = (ctx, st, p, rx, jaw, G) => {
  const col = p.hair.color, L = CREWLOOK.skull(rx, jaw, G.yLow, G.oSide, G.oTop), R = L.map(q => [220 - q[0], q[1]]).reverse();
  const outer = c => { c.moveTo(L[0][0], L[0][1]); L.forEach(q => c.lineTo(q[0], q[1])); R.forEach(q => c.lineTo(q[0], q[1])); };
  CREWLOOK.fill(ctx, st, c => { outer(c); G.line(c); c.closePath(); }, col, 110, 80, 52, { noLine: true });
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(R[R.length - 1][0], R[R.length - 1][1]); G.line(ctx); ctx.strokeStyle = CREWLOOK.shade(col, -0.42); ctx.lineWidth = Math.max(1.2, st.line * 0.42); ctx.stroke(); // (the hairline: thin and grey)
  (G.strands || []).forEach(s => { ctx.beginPath(); ctx.moveTo(s[0], s[1]); ctx.quadraticCurveTo(s[2], s[3], s[4], s[5]); ctx.strokeStyle = CREWLOOK.shade(col, s[6]); ctx.lineWidth = s[7]; ctx.stroke(); });
  if (st.line > 0) { ctx.beginPath(); outer(ctx); ctx.strokeStyle = st.ink; ctx.lineWidth = st.line; ctx.stroke(); }                                        // (the head's own outline, over the crown)
};
CREWLOOK.GREY = {
  greycrop: { yLow: 103, oSide: 0.5, oTop: 2.5, // Hale: cropped close, thin at the temples
    line: c => { c.lineTo(145, 104); c.lineTo(143, 90); c.quadraticCurveTo(143, 74, 132, 67); c.quadraticCurveTo(122, 73, 110, 72); c.quadraticCurveTo(98, 73, 88, 67); c.quadraticCurveTo(77, 74, 77, 90); c.lineTo(75, 104); },
    strands: [[103, 70, 101, 66, 100, 61, -0.24, 1.6], [112, 70, 113, 65, 113, 60, -0.24, 1.6], [121, 69, 123, 65, 125, 62, -0.24, 1.6], [74, 98, 73, 92, 74, 86, -0.24, 1.6], [146, 98, 147, 92, 146, 86, -0.24, 1.6]] },
  greypart: { yLow: 112, oSide: 0.5, oTop: 7, // Arjun: neat, parted on his right (our left) and swept across; the sideburns run down into the beard
    line: c => { c.lineTo(144, 113); c.lineTo(144, 94); c.quadraticCurveTo(144, 83, 135, 79); c.quadraticCurveTo(118, 69, 96, 72); c.quadraticCurveTo(83, 74, 77, 84); c.lineTo(76, 94); c.lineTo(76, 113); },
    strands: [[96, 72, 92, 62, 94, 52, -0.42, 2.2], [100, 65, 118, 58, 136, 69, -0.2, 1.6], [102, 58, 117, 51, 132, 58, -0.2, 1.6], [91, 69, 84, 71, 79, 79, -0.2, 1.6]] }
};
CREWLOOK.hairBack = (ctx, st, p, rx) => {
  const h = p.hair, col = h.color;
  if (h.style === 'bun') CREWLOOK.fill(ctx, st, CREWLOOK.ell(110, 40, 22, 20), col, 110, 40, 22);
  if (h.style === 'bob') CREWLOOK.fill(ctx, st, c => { c.moveTo(110 - rx - 8, 110); c.bezierCurveTo(110 - rx - 14, 60, 110 + rx + 14, 60, 110 + rx + 8, 110); c.lineTo(110 + rx + 6, 158); c.quadraticCurveTo(110, 168, 110 - rx - 6, 158); c.closePath(); }, col, 110, 110, 56);
};
CREWLOOK.hairFront = (ctx, st, p, rx, jaw) => {
  const h = p.hair, col = h.color, k = st.kind;
  const cap = (top, hair, drop, side) => CREWLOOK.capPath(rx, top, hair, drop, side);
  if (CREWLOOK.GREY[h.style]) return CREWLOOK.greyHair(ctx, st, p, rx, jaw || 1, CREWLOOK.GREY[h.style]);
  switch (h.style) {
    case 'crop': CREWLOOK.fill(ctx, st, cap(60, 84, 112, 3), col, 110, 80, 52); break;
    case 'buzz': CREWLOOK.fill(ctx, st, cap(63, 88, 108, 2), CREWLOOK.mix(col, p.skin, 0.28), 110, 82, 52, { flat: true }); break;
    case 'side': CREWLOOK.fill(ctx, st, cap(56, 86, 114, 4), col, 110, 80, 54); CREWLOOK.line(ctx, st, [92, 62, 94, 80, 100, 90], CREWLOOK.shade(col, -0.35), 2.2); break;
    case 'wave': CREWLOOK.fill(ctx, st, c => { cap(52, 84, 116, 5)(c); }, col, 110, 78, 56); CREWLOOK.line(ctx, st, [84, 64, 100, 58, 120, 62, 138, 72], CREWLOOK.shade(col, 0.16), 2.4); CREWLOOK.line(ctx, st, [78, 78, 98, 70, 124, 74], CREWLOOK.shade(col, 0.12), 2); break;
    case 'bob': CREWLOOK.fill(ctx, st, c => { c.moveTo(110 - rx - 10, 150); c.bezierCurveTo(110 - rx - 18, 44, 110 + rx + 18, 44, 110 + rx + 10, 150); c.lineTo(110 + rx + 2, 152); c.lineTo(110 + rx - 4, 112); c.quadraticCurveTo(110, 60, 110 - rx + 4, 112); c.lineTo(110 - rx - 2, 152); c.closePath(); }, col, 110, 100, 62); CREWLOOK.line(ctx, st, [92, 72, 80, 96], CREWLOOK.shade(col, 0.22), 2); break;
    case 'bun': CREWLOOK.fill(ctx, st, cap(58, 86, 110, 2), col, 110, 78, 54); CREWLOOK.line(ctx, st, [110, 62, 104, 78, 96, 90], CREWLOOK.shade(col, -0.3), 2); break;
    case 'braid': CREWLOOK.fill(ctx, st, cap(58, 82, 118, 5), col, 110, 78, 54); CREWLOOK.line(ctx, st, [110, 60, 108, 76, 100, 88], CREWLOOK.shade(col, 0.2), 2);
      for (let i = 0; i < 8; i++) { const bx = 110 + rx + 4 - i * 1.4 + (i > 4 ? 2 : 0), by = 118 + i * 17; CREWLOOK.fill(ctx, st, CREWLOOK.ell(bx, by, 9 - i * 0.3, 11, 0.4), col, bx, by, 10, { lw: Math.max(1.5, st.line * 0.8) }); } // (the braid over the right shoulder)
      CREWLOOK.fill(ctx, st, CREWLOOK.ell(110 + rx - 2, 252, 6, 5), p.uni.trim, 110 + rx - 2, 252, 6); break;
    case 'messy': CREWLOOK.fill(ctx, st, c => { c.moveTo(110 - rx - 4, 110); c.bezierCurveTo(110 - rx - 12, 58, 110 - 30, 40, 110 - 22, 36); c.lineTo(110 - 14, 50); c.lineTo(110 - 6, 30); c.lineTo(110 + 4, 48); c.lineTo(110 + 14, 32); c.lineTo(110 + 22, 50); c.lineTo(110 + 34, 42); c.bezierCurveTo(110 + rx + 12, 60, 110 + rx + 8, 90, 110 + rx + 4, 110); c.quadraticCurveTo(110 + rx - 4, 84, 110 + rx * 0.5, 80); c.lineTo(110 + 14, 92); c.lineTo(110 - 2, 80); c.lineTo(110 - 18, 92); c.lineTo(110 - rx * 0.6, 82); c.quadraticCurveTo(110 - rx + 2, 90, 110 - rx - 4, 110); }, col, 110, 70, 56); break;
  }
};
CREWLOOK.eyes = (ctx, st, p, y, dx, ew) => {
  [-1, 1].forEach(sd => {
    const x = 110 + sd * dx, ink = st.ink;
    if (st.eyes === 'dot') { CREWLOOK.fill(ctx, st, CREWLOOK.ell(x, y, ew * 0.5, ew * 0.55), '#1b1410', x, y, 5, { flat: true, noLine: true }); }
    else {
      const white = st.kind === 'paint' ? '#ece6dc' : '#f6f2ea';
      CREWLOOK.fill(ctx, st, c => { c.moveTo(x - ew, y + 1); c.quadraticCurveTo(x, y - ew * 0.95, x + ew, y + 1); c.quadraticCurveTo(x, y + ew * 0.6, x - ew, y + 1); }, white, x, y, ew, { flat: st.kind === 'cel', lw: 1.6 });
      ctx.save(); ctx.beginPath(); ctx.moveTo(x - ew, y + 1); ctx.quadraticCurveTo(x, y - ew * 0.95, x + ew, y + 1); ctx.quadraticCurveTo(x, y + ew * 0.6, x - ew, y + 1); ctx.clip();
      const ix = x + sd * -0.5, iy = y - 0.5, ir = ew * 0.62;
      if (st.kind === 'paint') { const g = ctx.createRadialGradient(ix - 1, iy - 1.5, 0.5, ix, iy, ir); g.addColorStop(0, CREWLOOK.shade(p.eye, 0.35)); g.addColorStop(0.6, p.eye); g.addColorStop(1, CREWLOOK.shade(p.eye, -0.5)); ctx.fillStyle = g; }
      else ctx.fillStyle = p.eye;
      ctx.beginPath(); ctx.arc(ix, iy, ir, 0, 7); ctx.fill(); ctx.fillStyle = '#0b0a0c'; ctx.beginPath(); ctx.arc(ix, iy, ir * 0.46, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.92)'; ctx.beginPath(); ctx.arc(ix - ir * 0.34, iy - ir * 0.38, ir * 0.26, 0, 7); ctx.fill();
      if (st.kind === 'paint') { ctx.fillStyle = 'rgba(40,20,10,0.22)'; ctx.fillRect(x - ew, y - ew, ew * 2, ew * 0.7); }
      ctx.restore();
      ctx.beginPath(); ctx.moveTo(x - ew - 0.5, y + 1); ctx.quadraticCurveTo(x, y - ew * 1.0, x + ew + 0.5, y + 1); ctx.lineWidth = st.kind === 'cel' ? 3 : 1.7; ctx.strokeStyle = st.kind === 'cel' ? ink : CREWLOOK.shade(p.skin, -0.6); ctx.lineCap = 'round'; ctx.stroke(); // (the upper lid)
    }
  });
};
CREWLOOK.portrait = (ctx, st, p, x, y, S) => {
  p = CREWLOOK.who(st, p);
  if (st.toon) p = CREWLOOK.toonP(st, p);
  S = S || 1; const EXP = st.toon ? (p.ex || CREWLOOK.EX[p.id] || {}) : {}, U = p.uni, rx = 40, jaw = p.jaw * (EXP.jw || 1) * (st.toon && st.toon.jaw || 1), W = 88 * p.build, skin = p.skin, shd = CREWLOOK.shade(skin, -st.shadow * 1.1), lit = CREWLOOK.shade(skin, 0.12);
  ctx.save(); ctx.translate(x, y); ctx.scale(S, S);
  if (st.toon) { ctx.save(); ctx.translate(110, 270); ctx.scale(st.toon.bs, st.toon.bs); ctx.translate(-110, -270); }
  ctx.save(); if (st.toon) { ctx.translate(110, 170 + st.toon.dy); ctx.scale(st.toon.hs, st.toon.hs); ctx.translate(-110, -170); }
  CREWLOOK.hairBack(ctx, st, p, rx);
  ctx.restore();                                                                                        // (the head's group: the hair behind)
  // the shoulders and the uniform
  CREWLOOK.fill(ctx, st, c => { c.moveTo(110 - W, 272); c.quadraticCurveTo(110 - W, 208, 110 - 38, 192); c.lineTo(110 + 38, 192); c.quadraticCurveTo(110 + W, 208, 110 + W, 272); c.closePath(); }, U.main, 110, 232, W * 0.9);
  // the neck, shadowed under the chin
  CREWLOOK.fill(ctx, st, c => { c.moveTo(110 - 17, 140); c.lineTo(110 - 18, 196); c.quadraticCurveTo(110, 210, 110 + 18, 196); c.lineTo(110 + 17, 140); c.closePath(); }, skin, 110, 170, 26);
  ctx.save(); ctx.beginPath(); ctx.moveTo(110 - 17, 140); ctx.lineTo(110 - 18, 196); ctx.quadraticCurveTo(110, 210, 110 + 18, 196); ctx.lineTo(110 + 17, 140); ctx.closePath(); ctx.clip();
  ctx.fillStyle = 'rgba(8,10,20,' + (st.kind === 'paint' ? 0.38 : 0.3) + ')'; ctx.beginPath(); ctx.ellipse(110, 150, 34, 17, 0, 0, 7); ctx.fill(); ctx.restore();
  // the collar and the cut of the uniform
  const trim = U.trim, dk = U.dark, lt = U.light;
  if (U.collar === 'high') { CREWLOOK.fill(ctx, st, c => { c.moveTo(110 - 30, 188); c.lineTo(110 - 15, 183); c.lineTo(110, 204); c.lineTo(110 - 4, 224); c.lineTo(110 - 34, 206); c.closePath(); }, dk, 90, 200, 20); CREWLOOK.fill(ctx, st, c => { c.moveTo(110 + 30, 188); c.lineTo(110 + 15, 183); c.lineTo(110, 204); c.lineTo(110 + 4, 224); c.lineTo(110 + 34, 206); c.closePath(); }, dk, 130, 200, 20); }
  else if (U.collar === 'zip') { CREWLOOK.fill(ctx, st, c => { c.moveTo(110 - 21, 186); c.quadraticCurveTo(110, 200, 110 + 21, 186); c.lineTo(110 + 24, 196); c.quadraticCurveTo(110, 212, 110 - 24, 196); c.closePath(); }, dk, 110, 196, 24); CREWLOOK.line(ctx, st, [110, 206, 110, 272], CREWLOOK.shade(dk, -0.2), 2.4); CREWLOOK.fill(ctx, st, CREWLOOK.ell(110, 212, 3, 4), trim, 110, 212, 4, { lw: 1.2 }); }
  else if (U.collar === 'open') { CREWLOOK.fill(ctx, st, c => { c.moveTo(110 - 26, 188); c.lineTo(110, 232); c.lineTo(110 + 26, 188); c.quadraticCurveTo(110, 206, 110 - 26, 188); c.closePath(); }, '#e9e2d4', 110, 205, 26); CREWLOOK.fill(ctx, st, c => { c.moveTo(110 - 30, 186); c.lineTo(110 - 4, 232); c.lineTo(110 - 4, 246); c.lineTo(110 - 42, 204); c.closePath(); }, dk, 96, 218, 22); CREWLOOK.fill(ctx, st, c => { c.moveTo(110 + 30, 186); c.lineTo(110 + 4, 232); c.lineTo(110 + 4, 246); c.lineTo(110 + 42, 204); c.closePath(); }, dk, 124, 218, 22); }
  else if (U.collar === 'suit') { CREWLOOK.fill(ctx, st, c => { c.moveTo(110 - 22, 188); c.lineTo(110, 250); c.lineTo(110 + 22, 188); c.quadraticCurveTo(110, 200, 110 - 22, 188); c.closePath(); }, '#e6eaf0', 110, 215, 26); CREWLOOK.fill(ctx, st, c => { c.moveTo(110 - 28, 186); c.lineTo(110 - 3, 256); c.lineTo(110 - 26, 262); c.lineTo(110 - 58, 214); c.closePath(); }, dk, 88, 222, 28); CREWLOOK.fill(ctx, st, c => { c.moveTo(110 + 28, 186); c.lineTo(110 + 3, 256); c.lineTo(110 + 26, 262); c.lineTo(110 + 58, 214); c.closePath(); }, dk, 132, 222, 28); CREWLOOK.fill(ctx, st, c => { c.moveTo(110 - 4, 196); c.lineTo(110 + 4, 196); c.lineTo(110 + 6, 244); c.lineTo(110, 252); c.lineTo(110 - 6, 244); c.closePath(); }, '#7c2a34', 110, 224, 10, { lw: 1.6 }); }
  else if (U.collar === 'coat') { CREWLOOK.fill(ctx, st, c => { c.moveTo(110 - 24, 186); c.lineTo(110 - 3, 214); c.lineTo(110 - 10, 272); c.lineTo(110 - 66, 272); c.lineTo(110 - 56, 214); c.closePath(); }, lt, 84, 232, 30); CREWLOOK.fill(ctx, st, c => { c.moveTo(110 + 24, 186); c.lineTo(110 + 3, 214); c.lineTo(110 + 10, 272); c.lineTo(110 + 66, 272); c.lineTo(110 + 56, 214); c.closePath(); }, lt, 136, 232, 30); CREWLOOK.fill(ctx, st, c => { c.moveTo(110 - 22, 186); c.quadraticCurveTo(110, 204, 110 + 22, 186); c.lineTo(110 + 3, 270); c.lineTo(110 - 3, 270); c.closePath(); }, '#f0ebe0', 110, 225, 20, { lw: 1.6 }); CREWLOOK.fill(ctx, st, CREWLOOK.ell(142, 226, 4, 4), trim, 142, 226, 5, { lw: 1.2 }); } // (the lapel pin)
  // the shoulder patch and the sleeve stripe on the uniform's left (our right)
  if (U.cut === 'jacket') { CREWLOOK.fill(ctx, st, CREWLOOK.ell(110 + W * 0.66, 238, 11, 13), trim, 110 + W * 0.66, 238, 13, { lw: 1.6 }); CREWLOOK.line(ctx, st, [110 - W * 0.74, 214, 110 - W * 0.9, 272], trim, 3.4); }
  if (U.cut === 'suit') CREWLOOK.line(ctx, st, [110 + W * 0.7, 246, 110 + W * 0.74, 266], CREWLOOK.shade(dk, 0.12), 2);
  // the ears, the head, the face
  if (st.toon) ctx.restore();                                                                           // (the body's group)
  ctx.save(); if (st.toon) { ctx.translate(110, 170 + st.toon.dy); ctx.scale(st.toon.hs, st.toon.hs); ctx.translate(-110, -170); }
  [-1, 1].forEach(sd => CREWLOOK.fill(ctx, st, CREWLOOK.ell(110 + sd * (rx * 1.0 + 1), 108, 7 * (EXP.es || 1), 12 * (EXP.es || 1)), skin, 110 + sd * rx, 108, 12));
  CREWLOOK.fill(ctx, st, CREWLOOK.headPath(rx, jaw, st.toon && st.toon.chin), skin, 110, 104, 56);
  // the cheeks' light and the shadow under the hair
  if (st.kind === 'paint') { ctx.save(); ctx.beginPath(); CREWLOOK.headPath(rx, jaw, st.toon && st.toon.chin)(ctx); ctx.clip(); [-1, 1].forEach(sd => { const g = ctx.createRadialGradient(110 + sd * 22, 126, 2, 110 + sd * 22, 126, 22); g.addColorStop(0, 'rgba(220,110,90,0.22)'); g.addColorStop(1, 'rgba(220,110,90,0)'); ctx.fillStyle = g; ctx.fillRect(60, 100, 100, 50); }); const hg = ctx.createLinearGradient(0, 70, 0, 100); hg.addColorStop(0, 'rgba(10,8,12,0.35)'); hg.addColorStop(1, 'rgba(10,8,12,0)'); ctx.fillStyle = hg; ctx.fillRect(60, 60, 100, 44); ctx.restore(); }
  if (st.toon) CREWLOOK.toonFace(ctx, st, p); else {
  // the brows, the eyes, the nose, the mouth
  const bw = 15 * p.brow, by = 94 - (p.lines > 1 ? 1 : 0), hc = p.hair.color === '#cfd3d6' || p.hair.color === '#9ea4a8' || p.hair.color === '#8a8683' ? CREWLOOK.shade(p.hair.color, -0.45) : CREWLOOK.shade(p.hair.color, -0.05);
  [-1, 1].forEach(sd => { ctx.beginPath(); ctx.moveTo(110 + sd * 7, by + 1); ctx.quadraticCurveTo(110 + sd * bw * 0.65, by - 4 * p.brow, 110 + sd * (bw + 9), by + 1.5); ctx.strokeStyle = hc; ctx.lineWidth = (st.kind === 'flat' ? 4.2 : 3.6) * p.brow; ctx.lineCap = 'round'; ctx.stroke(); });
  CREWLOOK.eyes(ctx, st, p, 106, 17.5, 8.4);
  // the nose
  if (st.kind === 'flat') CREWLOOK.fill(ctx, st, c => { c.moveTo(110 + 1, 108); c.lineTo(110 + 8, 128); c.lineTo(110 - 5, 128); c.closePath(); }, CREWLOOK.shade(skin, -0.16), 110, 120, 10, { flat: true, noLine: true });
  else if (st.kind === 'cel') { ctx.beginPath(); ctx.moveTo(108, 110); ctx.lineTo(104, 126); ctx.quadraticCurveTo(110, 131, 117, 126); ctx.strokeStyle = st.ink; ctx.lineWidth = 2.4; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); }
  else { const g = ctx.createRadialGradient(112, 124, 1, 112, 124, 14); g.addColorStop(0, 'rgba(60,25,15,0.34)'); g.addColorStop(1, 'rgba(60,25,15,0)'); ctx.fillStyle = g; ctx.fillRect(92, 104, 36, 36); ctx.fillStyle = 'rgba(255,240,220,0.18)'; ctx.beginPath(); ctx.ellipse(108, 116, 2.6, 9, 0.1, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(60,25,15,0.4)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(103, 127); ctx.quadraticCurveTo(110, 132, 117, 127); ctx.stroke(); }
  }
  // the beard
  if (p.beard !== 'none') {
    const bc = p.beardColor || p.hair.color;
    if (p.beard === 'stubble' && st.toon) { CREWLOOK.fill(ctx, st, c => { c.moveTo(110 - rx * 0.84 * jaw, 118); c.bezierCurveTo(110 - rx * 0.84 * jaw, 152, 110 - 20, 164, 110, 164); c.bezierCurveTo(110 + 20, 164, 110 + rx * 0.84 * jaw, 152, 110 + rx * 0.84 * jaw, 118); c.quadraticCurveTo(110 + 30, 134, 110 + 16, 138); c.quadraticCurveTo(110, 132, 110 - 16, 138); c.quadraticCurveTo(110 - 30, 134, 110 - rx * 0.84 * jaw, 118); }, CREWLOOK.mix(p.beardColor || p.hair.color, skin, 0.3), 110, 146, 36, { flat: true, lw: st.line * 0.7 }); } // (a flat jaw shadow, no dots: Troy, 10 Dec)
    else if (p.beard === 'stubble') { ctx.save(); ctx.beginPath(); CREWLOOK.headPath(rx, jaw, st.toon && st.toon.chin)(ctx); ctx.clip(); const g = ctx.createLinearGradient(0, 110, 0, 164); g.addColorStop(0, CREWLOOK.hex(CREWLOOK.rgb(bc)) + '00'); g.addColorStop(0.4, CREWLOOK.mix(bc, skin, 0.35) + (st.kind === 'paint' ? '99' : 'aa')); g.addColorStop(1, CREWLOOK.mix(bc, skin, 0.1) + 'cc'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(60, 118); ctx.quadraticCurveTo(110, 150, 160, 118); ctx.lineTo(160, 176); ctx.lineTo(60, 176); ctx.closePath(); ctx.fill(); ctx.restore(); }
    else { CREWLOOK.fill(ctx, st, c => { c.moveTo(110 - rx * 0.86 * jaw, 112); c.bezierCurveTo(110 - rx * 0.9 * jaw, 150, 110 - 20, 172, 110, 172); c.bezierCurveTo(110 + 20, 172, 110 + rx * 0.9 * jaw, 150, 110 + rx * 0.86 * jaw, 112); c.quadraticCurveTo(110 + 26, 126, 110 + 14, 134); c.quadraticCurveTo(110, 130, 110 - 14, 134); c.quadraticCurveTo(110 - 26, 126, 110 - rx * 0.86 * jaw, 112); }, bc, 110, 146, 36); }
  }
  if (st.toon) CREWLOOK.toonMouth(ctx, st, p); else {
  // the mouth (over a beard it is a line in the beard)
  const mc = CREWLOOK.mix(skin, '#8a2e2e', st.kind === 'flat' ? 0.5 : 0.42);
  if (st.kind === 'cel') { ctx.beginPath(); ctx.moveTo(98, 143); ctx.quadraticCurveTo(110, 150, 122, 143); ctx.strokeStyle = st.ink; ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.stroke(); }
  else { ctx.beginPath(); ctx.moveTo(98, 143); ctx.quadraticCurveTo(110, 149, 122, 143); ctx.strokeStyle = p.beard === 'full' ? CREWLOOK.shade(p.beardColor, -0.6) : mc; ctx.lineWidth = st.kind === 'flat' ? 3.2 : 2.6; ctx.lineCap = 'round'; ctx.stroke(); if (st.kind === 'paint' && p.beard !== 'full') { ctx.beginPath(); ctx.moveTo(101, 143.5); ctx.quadraticCurveTo(110, 152, 119, 143.5); ctx.strokeStyle = CREWLOOK.mix(skin, '#b04a4a', 0.5); ctx.lineWidth = 2; ctx.stroke(); } }
  }
  // age: lines by the eyes and mouth, and the grey at the temples is the hair's own colour
  if (p.lines > 0 && !st.toon) { ctx.strokeStyle = CREWLOOK.shade(skin, -0.34); ctx.globalAlpha = st.kind === 'cel' ? 0.9 : 0.55; ctx.lineWidth = st.kind === 'cel' ? 1.8 : 1.3; ctx.lineCap = 'round'; for (let i = 0; i < p.lines; i++) { [-1, 1].forEach(sd => { ctx.beginPath(); ctx.moveTo(110 + sd * (30 + i), 108 + i * 3); ctx.lineTo(110 + sd * (34 + i), 111 + i * 3); ctx.stroke(); }); } [-1, 1].forEach(sd => { ctx.beginPath(); ctx.moveTo(110 + sd * 15, 128); ctx.quadraticCurveTo(110 + sd * 20, 136, 110 + sd * 17, 144); ctx.stroke(); }); if (p.lines > 1) { ctx.beginPath(); ctx.moveTo(98, 84); ctx.quadraticCurveTo(110, 81, 122, 84); ctx.stroke(); } ctx.globalAlpha = 1; }
  CREWLOOK.hairFront(ctx, st, p, rx, jaw);
  // glasses, a headset, an earpiece
  if (p.glasses) { ctx.save(); if (EXP.glassS) { ctx.translate(110, 106); ctx.scale(EXP.glassS, EXP.glassS); ctx.translate(-110, -106); } ctx.strokeStyle = p.id === 'arjun' ? '#1b2330' : '#8a6a3a'; ctx.lineWidth = st.kind === 'cel' ? 3 : 2.4; ctx.lineJoin = 'round'; [-1, 1].forEach(sd => { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(110 + sd * 17.5 - 13.5, 106 - 10, 27, 20, 6); else ctx.rect(110 + sd * 17.5 - 13.5, 96, 27, 20); ctx.stroke(); if (st.kind === 'paint') { ctx.fillStyle = 'rgba(200,230,255,0.12)'; ctx.fill(); } }); CREWLOOK.line(ctx, st, [104, 104, 116, 104], ctx.strokeStyle, 2.2); CREWLOOK.line(ctx, st, [110 - 31, 104, 110 - rx - 2, 102], ctx.strokeStyle, 2.2); CREWLOOK.line(ctx, st, [110 + 31, 104, 110 + rx + 2, 102], ctx.strokeStyle, 2.2); ctx.restore(); }
  if (p.headset) { ctx.strokeStyle = '#1d2a3c'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(110, 100, rx + 6, Math.PI * 1.04, Math.PI * 1.96); ctx.stroke(); [-1, 1].forEach(sd => CREWLOOK.fill(ctx, st, CREWLOOK.ell(110 + sd * (rx + 7), 108, 8, 13), sd < 0 ? '#2a3b52' : '#4fd3ff', 110 + sd * (rx + 7), 108, 12, { lw: 1.8 })); ctx.strokeStyle = '#1d2a3c'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(110 + rx + 8, 118); ctx.quadraticCurveTo(110 + rx + 4, 146, 110 + 22, 148); ctx.stroke(); CREWLOOK.fill(ctx, st, CREWLOOK.ell(110 + 20, 148, 4, 3), '#4fd3ff', 130, 148, 4, { lw: 1.2 }); }
  if (p.earpiece) { ctx.strokeStyle = '#161a22'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(110 + rx + 5, 112); ctx.bezierCurveTo(110 + rx + 12, 150, 110 + W * 0.3, 170, 110 + W * 0.36, 198); ctx.stroke(); CREWLOOK.fill(ctx, st, CREWLOOK.ell(110 + rx + 3, 112, 3.5, 5), '#161a22', 150, 112, 4, { lw: 1.2 }); }
  ctx.restore();                                                                                        // (the head's group)
  ctx.restore();
};

// ================= THE ROOM FIGURE: from above, in the room's units (a person is about 0.17 tall), facing +x, then turned by `face` =================
CREWLOOK.topPath = {
  cap: (r, s) => c => c.ellipse(-0.006, 0, r * (s || 1), r * (s || 1) * 0.98, 0, 0, 7)
};
CREWLOOK.figure = (ctx, st, p, x, y, S, face, ppu) => {
  p = CREWLOOK.who(st, p);
  if (st.toon && st.hx) st = Object.assign({}, st, { hx: Object.assign({}, st.hx, { gap: (st.hx.gap || 0.16) * 2.6 }), line: st.line * (st.toon.figLine || 0.6) }); // (a small figure: a thinner line and wider hatching, or it fills in black) // ppu: how many px a unit is when the caller has already scaled the context (the room does): the line and the off-register print then grow with the figure
  if (st.toon) p = CREWLOOK.toonP(st, p);
  const U = p.uni, k = p.size, b = p.build * (st.toon ? st.toon.fb : 1), skin = p.skin, u = (ppu || S) * k, hc = p.hair.color, sh = CREWLOOK.shade(skin, -st.shadow * 1.1);
  ctx.save(); ctx.translate(x, y); ctx.rotate(face == null ? Math.PI / 2 : face); ctx.scale(S * k, S * k);
  const lw = st.line, ink = st.ink;
  // a soft shadow thrown from the upper left
  if (st.toon) { ctx.fillStyle = 'rgba(0,0,0,0.26)'; ctx.beginPath(); ctx.ellipse(0.012, 0.016, 0.062 * b, 0.092, 0, 0, 7); ctx.fill(); } else { const g = ctx.createRadialGradient(0.01, 0.014, 0.01, 0.01, 0.014, 0.11); g.addColorStop(0, 'rgba(0,0,0,0.42)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0.01, 0.014, 0.07 * b, 0.1, 0, 0, 7); ctx.fill(); }
  // the arms: sleeves reaching forward to the table, cuffs and hands
  [-1, 1].forEach(sd => {
    const ex = 0.05, ey = sd * 0.086 * b, hx = 0.1, hy = sd * 0.05;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (lw > 0) { ctx.strokeStyle = ink; ctx.lineWidth = 0.027 + lw / u * 1.6; ctx.beginPath(); ctx.moveTo(0.004, sd * 0.07 * b); ctx.quadraticCurveTo(ex, ey, hx, hy); ctx.stroke(); }
    ctx.strokeStyle = U.dark; ctx.lineWidth = 0.027; ctx.beginPath(); ctx.moveTo(0.004, sd * 0.07 * b); ctx.quadraticCurveTo(ex, ey, hx, hy); ctx.stroke();
    ctx.strokeStyle = st.kind === 'paint' ? CREWLOOK.shade(U.main, 0.1) : U.main; ctx.lineWidth = 0.019; ctx.beginPath(); ctx.moveTo(0.004, sd * 0.068 * b); ctx.quadraticCurveTo(ex, ey - sd * 0.003, hx, hy - sd * 0.002); ctx.stroke();
    if (U.cut === 'jacket') { ctx.strokeStyle = U.trim; ctx.lineWidth = 0.006; ctx.beginPath(); ctx.moveTo(0.052, sd * 0.081 * b + 0.0); ctx.lineTo(0.058, sd * 0.07 * b); ctx.stroke(); }
    CREWLOOK.fill(ctx, st, CREWLOOK.ell(hx - 0.012, hy, 0.0125, 0.0125), U.dark, hx - 0.012, hy, 0.0125, { u, lw: lw * 0.7 }); // (the cuff)
    CREWLOOK.fill(ctx, st, c => { c.ellipse(hx + 0.008, hy, 0.0155, 0.0125, 0, 0, 7); }, skin, hx + 0.008, hy, 0.015, { u, lw: lw * 0.8 });
    if (st.kind !== 'flat') { ctx.strokeStyle = CREWLOOK.shade(skin, -0.45); ctx.lineWidth = 0.0012 + (st.kind === 'cel' ? 0.0008 : 0); for (let f = -1; f <= 1; f++) { ctx.beginPath(); ctx.moveTo(hx + 0.018, hy + f * 0.004); ctx.lineTo(hx + 0.024, hy + f * 0.0055); ctx.stroke(); } } // (the fingers)
  });
  // the pack on the back (or the coat's vent), then the shoulders
  if (U.cut === 'jacket') CREWLOOK.fill(ctx, st, CREWLOOK.ell(-0.034, 0, 0.022, 0.04 * b), '#1f2736', -0.034, 0, 0.04, { u, lw: lw * 0.9 });
  CREWLOOK.fill(ctx, st, c => { c.ellipse(0, 0, 0.045 * (U.cut === 'coat' ? 1.08 : 1), 0.086 * b, 0, 0, 7); }, U.main, 0, 0, 0.09 * b, { u });
  ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, 0.045, 0.086 * b, 0, 0, 7); ctx.clip();
  ctx.strokeStyle = 'rgba(4,9,18,0.32)'; ctx.lineWidth = 0.0035; ctx.beginPath(); ctx.moveTo(-0.045, 0); ctx.lineTo(0.0, 0); ctx.moveTo(0.02, -0.09 * b); ctx.quadraticCurveTo(0.032, 0, 0.02, 0.09 * b); ctx.stroke();
  if (U.cut === 'suit') { ctx.strokeStyle = 'rgba(4,9,18,0.4)'; ctx.beginPath(); ctx.moveTo(-0.045, 0); ctx.lineTo(-0.012, 0); ctx.stroke(); }
  if (U.cut === 'coat') { ctx.fillStyle = 'rgba(255,255,255,0.1)'; ctx.fillRect(-0.045, -0.09, 0.02, 0.18); }
  ctx.restore();
  [-1, 1].forEach(sd => { CREWLOOK.fill(ctx, st, CREWLOOK.ell(0.004, sd * 0.072 * b, 0.02, 0.017), U.light, 0.004, sd * 0.072 * b, 0.02, { u, lw: lw * 0.8 }); if (U.cut === 'jacket') CREWLOOK.fill(ctx, st, CREWLOOK.ell(0.002, sd * 0.072 * b, 0.0075, 0.0065), U.trim, 0.002, sd * 0.072 * b, 0.007, { u, noLine: true, flat: true }); }); // (the shoulders' caps with the wing's patch)
  // the collar from above, the neck
  CREWLOOK.fill(ctx, st, CREWLOOK.ell(0.012, 0, 0.02, 0.026), U.dark, 0.012, 0, 0.026, { u, lw: lw * 0.8 });
  // the head: ears, skin, hair, details
  if (st.toon) { ctx.save(); ctx.translate(0.004, 0); ctx.scale(st.toon.fh, st.toon.fh); ctx.translate(-0.004, 0); }
  [-1, 1].forEach(sd => CREWLOOK.fill(ctx, st, CREWLOOK.ell(0.0, sd * 0.034, 0.0075, 0.01), skin, 0, sd * 0.034, 0.01, { u, lw: lw * 0.7 }));
  CREWLOOK.fill(ctx, st, CREWLOOK.ell(0.004, 0, 0.037, 0.034), skin, 0.004, 0, 0.037, { u, lw: lw * 0.9 });
  const hr = 0.037, hs = p.hair.style;
  const hair = (path, cx, cy, r) => CREWLOOK.fill(ctx, st, path, hs === 'buzz' ? CREWLOOK.mix(hc, skin, 0.3) : hc, cx, cy, r, { u, lw: lw * 0.9, flat: hs === 'buzz' });
  if (hs === 'crop' || hs === 'buzz' || hs === 'side' || hs === 'wave' || hs === 'greycrop' || hs === 'greypart') hair(c => { c.ellipse(-0.012, 0, 0.034, 0.034, 0, Math.PI * 0.5, Math.PI * 1.5); c.quadraticCurveTo(0.006, -0.012, 0.0, 0); c.closePath(); }, -0.012, 0, 0.036);
  if (hs === 'crop' || hs === 'side' || hs === 'wave' || hs === 'greycrop' || hs === 'greypart') { ctx.strokeStyle = CREWLOOK.shade(hc, 0.2); ctx.lineWidth = 0.0022; ctx.beginPath(); ctx.moveTo(0.004, -0.012); ctx.quadraticCurveTo(-0.014, -0.016, -0.034, -0.004); ctx.stroke(); }
  if (hs === 'bob') hair(c => { c.ellipse(-0.01, 0, 0.044, 0.043, 0, Math.PI * 0.42, Math.PI * 1.58); c.quadraticCurveTo(0.012, 0.012, 0.014, 0.0); c.quadraticCurveTo(0.012, -0.012, 0.0, -0.032); c.closePath(); }, -0.012, 0, 0.044);
  if (hs === 'bun') { hair(c => { c.ellipse(-0.012, 0, 0.034, 0.034, 0, Math.PI * 0.5, Math.PI * 1.5); c.quadraticCurveTo(0.006, -0.012, 0.0, 0); c.closePath(); }, -0.012, 0, 0.036); CREWLOOK.fill(ctx, st, CREWLOOK.ell(-0.052, 0, 0.02, 0.02), hc, -0.052, 0, 0.02, { u, lw: lw * 0.9 }); }
  if (hs === 'braid') { hair(c => { c.ellipse(-0.012, 0, 0.034, 0.034, 0, Math.PI * 0.5, Math.PI * 1.5); c.quadraticCurveTo(0.006, -0.012, 0.0, 0); c.closePath(); }, -0.012, 0, 0.036); for (let i = 0; i < 5; i++) CREWLOOK.fill(ctx, st, CREWLOOK.ell(-0.048 - i * 0.011, 0.012 + i * 0.002, 0.0075, 0.0095, 0.2), hc, -0.048 - i * 0.011, 0.012, 0.009, { u, lw: lw * 0.7 }); }
  if (hs === 'messy') hair(c => { const n = 9; for (let i = 0; i <= n; i++) { const a = Math.PI * (0.5 + i / n), r = i % 2 ? 0.046 : 0.037; const px = -0.01 + Math.cos(a) * r, py = Math.sin(a) * r; if (i) c.lineTo(px, py); else c.moveTo(px, py); } c.quadraticCurveTo(0.004, -0.014, 0.0, 0); c.closePath(); }, -0.012, 0, 0.044);
  // the headset or the glasses' arms or an earpiece
  if (p.headset) { ctx.strokeStyle = '#1d2a3c'; ctx.lineWidth = 0.0055; ctx.beginPath(); ctx.arc(0.0, 0, 0.038, -Math.PI / 2, Math.PI / 2); ctx.stroke(); [-1, 1].forEach(sd => CREWLOOK.fill(ctx, st, CREWLOOK.ell(0.0, sd * 0.039, 0.0095, 0.0115), sd > 0 ? '#4fd3ff' : '#2a3b52', 0.0, sd * 0.039, 0.011, { u, lw: lw * 0.7 })); }
  if (p.glasses) { ctx.strokeStyle = p.id === 'arjun' ? '#1b2330' : '#8a6a3a'; ctx.lineWidth = 0.0032; [-1, 1].forEach(sd => { ctx.beginPath(); ctx.moveTo(0.0, sd * 0.032); ctx.lineTo(0.026, sd * 0.03); ctx.stroke(); }); }
  if (p.earpiece) { CREWLOOK.fill(ctx, st, CREWLOOK.ell(0.0, 0.037, 0.006, 0.0075), '#161a22', 0, 0.037, 0.008, { u, lw: lw * 0.6 }); ctx.strokeStyle = '#161a22'; ctx.lineWidth = 0.0022; ctx.beginPath(); ctx.moveTo(0.0, 0.04); ctx.quadraticCurveTo(-0.02, 0.07, -0.01, 0.082); ctx.stroke(); }
  // the brow and the nose, so the way he faces is seen; the map's blue on the face
  if (st.toon) ctx.restore();
  ctx.fillStyle = 'rgba(4,9,18,0.2)'; ctx.beginPath(); ctx.ellipse(0.028 * (st.toon ? st.toon.fh : 1), 0, 0.0075, 0.0055, 0, 0, 7); ctx.fill();
  if (!st.toon) { ctx.save(); ctx.globalCompositeOperation = st.kind === 'paint' ? 'lighter' : 'source-over'; ctx.fillStyle = st.kind === 'paint' ? 'rgba(79,211,255,0.1)' : 'rgba(79,211,255,0.06)'; ctx.beginPath(); ctx.ellipse(0.016, 0, 0.02, 0.028, 0, 0, 7); ctx.fill(); ctx.restore(); }
  ctx.restore();
};
if (typeof module !== 'undefined') module.exports = CREWLOOK;

// ---------- the game's choice: the room's crew in style D or F (Troy, 10 Dec 2026: "I like D and F") ----------
CREWLOOK.BYID = {}; CREWLOOK.CAST.forEach(p => { CREWLOOK.BYID[p.id] = p; });
function crewLookStyle() { // the style the room draws its crew in: ?crew=q (the default, teal and amber; d Saturday morning), ?crew=f (retro cartoon), or null for ?crew=0 (the room's first figures, drawn by src/titlecruiser.js)
  let q = ''; try { q = (typeof location !== 'undefined' && location.search) || ''; } catch (e) { q = ''; }
  const m = /[?&]crew=([a-z0-9]+)/i.exec(q), k = m ? m[1].toLowerCase() : 'q';
  return k === '0' ? null : k === 'p' ? CREWLOOK.TOONS9[0] : k === 'q' ? CREWLOOK.TOONS9[1] : k === 'r' ? CREWLOOK.TOONS9[2] : k === 'm' ? CREWLOOK.TOONS8[0] : k === 'n' ? CREWLOOK.TOONS8[1] : k === 'o' ? CREWLOOK.TOONS8[2] : k === 'j' ? CREWLOOK.TOONS7[0] : k === 'l' ? CREWLOOK.TOONS7[1] : k === 'f' ? CREWLOOK.TOONS[2] : k === 'd' ? CREWLOOK.TOONS[0] : CREWLOOK.TOONS9[1];
}
