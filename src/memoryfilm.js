// ---------- THE MEMORY FILMS: short comic films between the missions (Troy, 17 Dec 2026: "cut scenes like the intro with music would be AMAZING. between missions." / "if we add backstory.. context.. as part of
// those reflections?" / "20 years ago.. 5 years ago.. etc?" / "yes, build hale's"). PRIVATE: PLAY LANE ONLY, NOT FOR MAIN ----------
// One of the crew remembers. It opens on a date, the pictures are comic panels like the intro film's (drawn here in code with its kit, INTROART in src/introfilm.js, and the crew's own faces, src/crewlook.js),
// and it ends back in today. This is the try-out, on its own page (cutscene.html): the game does not start it yet.
// KYLE'S DEATH IS TOLD IN THREE STEPS (Troy, 17 Dec: "how kyle dies, that would be good to weave in.. the war.. etc." / "yes, set it at ceres and start arjun's"):
// 1. HALE'S, after Mission 4: the Battle of Ceres; Kyle is joking, a flash, and he is gone. It may NOT say why, or that Hale gave the order.
// 2. ARJUN'S, after Mission 5: the same morning. Over the map, Arjun never says the word trap (Troy, 17 Dec: "too on the nose. a convo about the approach"): he asks why the way in is open, and for an hour; Hale sends them in; his last words to Kyle are "Shut up and fly." It stops as the trap closes.
// 3. Mission 6: Ceres again.
// The same framing three times (two ships, one ship, two again) is the film: keep MEMFILM.place the same in 'two', 'gone' and 'beside'.
// THE WORDS are ORCH's DRAFT until Troy says so (story/cutscenes-draft.md in his story folder). When a film joins the game they move to content/text.
// THE MUSIC is 'Decoherence' by Scott Buckley (CC BY 4.0): the credit on the last picture is the condition of its licence; keep it. It stops dead when Kyle's ship is gone, and comes back under Pim.
const MEMFILM = {
  place: { a: { x: 560, y: 300 }, b: { x: 800, y: 440 } },      // where the two ships fly in the wide pictures: his own place, and the place beside him
  films: {
    hale: {
      title: 'KYLE', card: "HALE'S MEMORY", credit: "Music: 'Decoherence' by Scott Buckley. CC BY 4.0, scottbuckley.com.au",
      music: [{ file: 'music/decoherence-sad.mp3', from: 100, at: 0, to: 29, level: 0.42, up: 1.6, down: 0.03 }, { file: 'music/decoherence-sad.mp3', from: 0, at: 48.4, to: 58, level: 0.42, up: 2.5, down: 2.2 }],
      shots: [   // (pan: the two seconds the camera moves between, when it holds still before and after)
        { id: 'two', s: 5.5, year: '19 YEARS AGO', place: 'CERES', cam: [[640, 360, 1.16], [660, 356, 1.04]] },
        { id: 'faces', s: 6, mix: 0.6, cam: [[640, 360, 1], [640, 360, 1.05]] },
        { id: 'sketch', s: 8.5, mix: 0.4, pan: [3.3, 4.5], cam: [[880, 380, 1.4], [400, 370, 1.4]] },
        { id: 'roll', s: 6, mix: 0.5, cam: [[640, 360, 1.02], [650, 350, 1.12]] },
        { id: 'gone', s: 14, mix: 0.6, lost: 3, out: true, cam: [[650, 356, 1.04], [620, 350, 1.2]] },           // (lost: s into it when there is one ship; the music stops with it)
        { id: 'today', s: 12, cut: true, year: 'TODAY', pan: [2.4, 4.2], cam: [[870, 470, 2.1], [640, 356, 1.04]] },
        { id: 'beside', s: 8, mix: 1.2, credit: true, cam: [[640, 360, 1.16], [660, 356, 1.04]] }
      ]
    },
    arjun: {
      title: 'THE WAY IN', card: "ARJUN'S MEMORY", credit: "Music: 'The Old Ones' by Scott Buckley. CC BY 4.0, scottbuckley.com.au",
      music: [{ file: 'music/the-old-ones-gate.mp3', from: 235.5, at: 0, to: 53, level: 0.5, up: 1.6, down: 0.03 }],   // (its last build; the film cuts to black on its loudest moment)
      shots: [
        { id: 'dawn', s: 6.5, year: '19 YEARS AGO', place: 'CERES, THAT MORNING', cam: [[640, 360, 1.12], [670, 350, 1.02]] },
        { id: 'map', s: 11, mix: 0.6, cam: [[640, 360, 1.02], [670, 350, 1.1]] },
        { id: 'argue', s: 8.5, mix: 0.5, cam: [[640, 360, 1], [640, 360, 1.05]] },
        { id: 'room', s: 7, mix: 0.6, cam: [[640, 360, 1], [640, 340, 1.1]] },
        { id: 'sure', s: 8.5, mix: 0.6, cam: [[640, 360, 1], [640, 360, 1.05]] },
        { id: 'lane', s: 7.5, mix: 0.5, cam: [[640, 360, 1.02], [700, 350, 1.14]] },
        { id: 'glasses', s: 4, mix: 0.15, cam: [[640, 430, 1.25], [640, 430, 1.6]] },
        { id: 'black', s: 3, cam: [[640, 360, 1], [640, 360, 1]] },
        { id: 'now', s: 5, cut: true, year: 'TODAY', cam: [[640, 360, 1.04], [660, 356, 1.12]] },
        { id: 'listen', s: 9, mix: 0.6, credit: true, cam: [[640, 360, 1], [640, 350, 1.07]] }
      ]
    }
  },
  // the cast of the past: Hale at 35, dark-haired and clean-shaven (Troy, 13 Dec), and Kyle, his younger brother
  cast: null
};
const memC01 = v => Math.max(0, Math.min(1, v)), memEase = v => { v = memC01(v); return v * v * (3 - 2 * v); };
const memFilmSecs = F => F.shots.reduce((a, s) => a + s.s, 0);
function memFilmAt(F, t) { let i = 0, u = t; while (i < F.shots.length - 1 && u >= F.shots[i].s) { u -= F.shots[i].s; i++; } return { i, t: u, L: F.shots[i] }; }
function memFilmLevel(F, t) { return F.music.map(m => (t >= m.at && t < m.to ? m.level : 0)); }

const MEMART = {};
MEMART.COL = { hale: ['#f2b632', '#27406a'], kyle: ['#6fd0e6', '#1f5570'], pim: ['#f08a3c', '#7c3f12'] };
MEMART.people = () => {
  if (MEMFILM.cast) return MEMFILM.cast; const C = CREWLOOK, h = C.BYID.hale;
  C.EX8.halon = { mouth: 'flat', brow: 'stern', eye: 'half', ns: 1.15, es: 1, jw: 1.05, ms: 1, look: 0.7 };
  C.EX8.kyle = { mouth: 'grin', keep: true, brow: 'up', eye: 'normal', ns: 1.0, es: 1.1, jw: 0.98, ms: 1.25, eyS: 1.1, look: -0.7 };
  C.EX8.haleNow = { mouth: 'flat', brow: 'stern', eye: 'half', ns: 1.2, es: 1, jw: 1.05, ms: 1, look: 0 };
  C.EX8.arjunThen = { mouth: 'flat', brow: 'stern', eye: 'normal', ns: 1.1, es: 1, jw: 1.0, ms: 0.9, glassS: 1.1, look: 0 };
  C.EX8.arjunNow = { mouth: 'flat', brow: 'stern', eye: 'half', ns: 1.1, es: 1, jw: 1.0, ms: 0.8, glassS: 1.1, look: 0 };
  const uni = { main: '#3f6fa8', dark: '#24456e', light: '#5f95cf', trim: '#ffe08a', collar: 'high', cut: 'jacket' };
  MEMFILM.cast = {
    halon: Object.assign({}, h, { id: 'halon', age: 36, hair: { style: 'crop', color: '#17120f' }, beard: 'none', lines: 0, uni }),
    kyle: Object.assign({}, h, { id: 'kyle', age: 27, hair: { style: 'wave', color: '#1d1511' }, beard: 'none', lines: 0, jaw: 0.96, build: 0.92, uni }),
    hale: Object.assign({}, h, { id: 'haleNow' }),
    arjun: Object.assign({}, C.BYID.arjun, { id: 'arjunThen', age: 41, hair: { style: 'greypart', color: '#241d19' }, beardColor: '#2b231e', lines: 0 }),
    arjunNow: Object.assign({}, C.BYID.arjun, { id: 'arjunNow' })
  };
  return MEMFILM.cast;
};
MEMART.look = () => (typeof crewLookStyle === 'function' && crewLookStyle()) || CREWLOOK.TOONS9[1];
// one of them in a cockpit, in the box x, y, w, h: the sky going by behind, the seat, the face, the canopy's frame over it and the panel's light from below
MEMART.cockpit = (ctx, t, x, y, w, h, who, o) => {
  const I = INTROART; o = o || {}; ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, o.top || '#1b3a66'); g.addColorStop(1, o.bot || '#0a1730'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineCap = 'round'; for (let i = 0; i < 26; i++) { const v = 40 + I.rnd(i + 5) * 160, px = x + w - ((I.rnd(i + 9) * w + t * v) % (w + 80)), py = y + I.rnd(i + 31) * h * 0.75; ctx.lineWidth = 1 + I.rnd(i + 3) * 1.6; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + 6 + v * 0.1, py); ctx.stroke(); }
  const k = (o.k || 1) * h / 300, cx = x + w * (o.cx || 0.5), bob = Math.sin(t * 1.7 + (o.ph || 0)) * 3, py = y + h - 262 * k + bob;
  ctx.fillStyle = '#141a26'; ctx.strokeStyle = I.ink; ctx.lineWidth = 6; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(cx - 84 * k, y + h - 250 * k, 168 * k, 330 * k, 40 * k); else ctx.rect(cx - 84 * k, y + h - 250 * k, 168 * k, 330 * k); ctx.fill(); ctx.stroke();   // the seat
  ctx.save(); ctx.translate(cx, py + 150 * k); ctx.rotate(Math.sin(t * 1.1 + (o.ph || 0)) * (o.sway || 0.015)); ctx.translate(-110 * k, -150 * k); CREWLOOK.portrait(ctx, MEMART.look(), who, 0, 0, k); ctx.restore();
  // the canopy: two ribs and a glint; and the panel's light
  ctx.strokeStyle = '#2b3648'; ctx.lineWidth = 24; ctx.beginPath(); ctx.moveTo(x - 10, y + h * 0.46); ctx.quadraticCurveTo(x + w * 0.06, y - 6, x + w * 0.3, y - 30); ctx.moveTo(x + w + 10, y + h * 0.46); ctx.quadraticCurveTo(x + w * 0.94, y - 6, x + w * 0.7, y - 30); ctx.stroke(); ctx.strokeStyle = I.ink; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = 'rgba(220,245,255,0.1)'; ctx.beginPath(); ctx.moveTo(x + w * 0.12, y); ctx.lineTo(x + w * 0.24, y); ctx.lineTo(x + w * 0.02, y + h * 0.7); ctx.lineTo(x - w * 0.1, y + h * 0.7); ctx.closePath(); ctx.fill();
  const l = ctx.createLinearGradient(0, y + h, 0, y + h * 0.55); l.addColorStop(0, o.glow || 'rgba(255,190,90,0.4)'); l.addColorStop(1, 'rgba(255,190,90,0)'); ctx.fillStyle = l; ctx.fillRect(x, y + h * 0.5, w, h * 0.5);
  I.dots(ctx, x, y + h * 0.6, w, h * 0.4, 13, 'rgba(0,0,0,0.22)', (u, v) => v * 0.9); ctx.restore();
  ctx.strokeStyle = I.ink; ctx.lineWidth = 9; ctx.lineJoin = 'miter'; ctx.strokeRect(x, y, w, h);
};
// one of them in a room or on a bridge: the cockpit's box without the sky going by. glass: s, red lights in his glasses
MEMART.room = (ctx, t, x, y, w, h, who, o) => {
  const I = INTROART, k = (o.k || 1) * Math.min(h, 660) / 300, cx = x + w * (o.cx || 0.5), py = y + h - 262 * k + Math.sin(t * 1.3) * 2; ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, o.top || '#2c4a3f'); g.addColorStop(1, o.bot || '#0c1620'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 5; for (let i = 1; i < w / 130; i++) { ctx.beginPath(); ctx.moveTo(x + i * 130, y); ctx.lineTo(x + i * 130, y + h); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(x, y + h * 0.3); ctx.lineTo(x + w, y + h * 0.3); ctx.stroke();
  CREWLOOK.portrait(ctx, MEMART.look(), who, cx - 110 * k, py, k);
  const l = ctx.createLinearGradient(0, y + h, 0, y + h * 0.45); l.addColorStop(0, o.glow || 'rgba(120,220,235,0.34)'); l.addColorStop(1, 'rgba(120,220,235,0)'); ctx.fillStyle = l; ctx.fillRect(x, y + h * 0.4, w, h * 0.6); I.dots(ctx, x, y + h * 0.6, w, h * 0.4, 13, 'rgba(0,0,0,0.22)', (u, v) => v * 0.9); ctx.restore(); ctx.strokeStyle = I.ink; ctx.lineWidth = 9; ctx.lineJoin = 'miter'; ctx.strokeRect(x, y, w, h);
};
// a pointing hand: (x, y) is the fingertip, the arm comes in from behind it
MEMART.hand = (ctx, x, y, ang, skin, uni) => {
  const I = INTROART; ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.lineJoin = ctx.lineCap = 'round'; ctx.strokeStyle = I.ink; ctx.lineWidth = 5; const rr = (a, b, w, h, q, c) => { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(a, b, w, h, q); else ctx.rect(a, b, w, h); ctx.fillStyle = c; ctx.fill(); ctx.stroke(); };
  rr(-900, -44, 720, 92, 10, uni.main); rr(-200, -50, 44, 104, 10, uni.dark); rr(-166, -32, 96, 70, 28, skin); rr(-104, -26, 104, 25, 13, skin); rr(-104, 2, 46, 22, 11, skin); rr(-108, 18, 40, 20, 10, skin); rr(-140, -44, 56, 23, 11, skin); ctx.restore();
};
// a bubble of talk: words when there are words (s), or the scribble of someone who does not stop. (tx, ty): where its tail points. a: 0 to 1, popping up
MEMART.bubble = (ctx, x, y, w, h, tx, ty, a, seed, s, t) => {
  if (a <= 0.01) return; const I = INTROART, k = 0.5 + 0.5 * memEase(a) + Math.sin(memC01(a) * Math.PI) * 0.12; ctx.save(); ctx.globalAlpha = memC01(a * 2); ctx.translate(x, y); ctx.scale(k, k);
  const path = () => { ctx.beginPath(); ctx.ellipse(0, 0, w / 2, h / 2, 0, 0, 7); }, tail = () => { const an = Math.atan2(ty - y, tx - x), bx = Math.cos(an) * w * 0.4, by = Math.sin(an) * h * 0.4, d = Math.min(64, Math.hypot(tx - x, ty - y) * 0.6); ctx.beginPath(); ctx.moveTo(bx - Math.sin(an) * 14, by + Math.cos(an) * 14); ctx.lineTo(bx + Math.cos(an) * d, by + Math.sin(an) * d); ctx.lineTo(bx + Math.sin(an) * 14, by - Math.cos(an) * 14); ctx.closePath(); };
  ctx.lineJoin = 'round'; ctx.strokeStyle = I.ink; ctx.lineWidth = 8; tail(); ctx.stroke(); path(); ctx.stroke(); ctx.fillStyle = '#fffdf4'; tail(); ctx.fill(); path(); ctx.fill();
  if (s) { ctx.fillStyle = I.ink; ctx.font = '700 25px "Comic Sans MS","Chalkboard SE","Marker Felt",system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const L = s.split('|'); L.forEach((q, i) => ctx.fillText(q, 0, (i - (L.length - 1) / 2) * 31 + 1)); }
  else { ctx.strokeStyle = '#2a2f3c'; ctx.lineWidth = 3.4; ctx.lineCap = 'round'; const rows = Math.max(2, Math.floor(h / 26)), u = t == null ? 1 : memC01(t); for (let r = 0; r < rows; r++) { const yy = (r - (rows - 1) / 2) * 19, half = w * 0.36 * Math.sqrt(Math.max(0.1, 1 - Math.pow(yy / (h * 0.5), 2))), n = 16, upTo = memC01(u * rows - r); if (upTo <= 0) break; ctx.beginPath(); for (let i = 0; i <= n * upTo; i++) { const px = -half + 2 * half * i / n, py = yy + (I.rnd(seed * 31 + r * 17 + i) - 0.5) * 11; if (!i || I.rnd(seed + r * 5 + i * 3.1) > 0.84) ctx.moveTo(px, py); else ctx.lineTo(px, py); } ctx.stroke(); } }
  ctx.restore();
};
// the wide picture's two ships: in their places, rocking a little. n: how many of them are there; col2: the second one's colours
MEMART.wing = (ctx, t, show2, who2, k2, off) => {
  const I = INTROART, P = MEMFILM.place, C = MEMART.COL, O = off || 0, A = -0.2;
  if (show2) I.bigFighter(ctx, P.b.x + Math.sin(t * 0.9 + 1) * 7 - O, P.b.y + Math.sin(t * 1.5 + 2) * 6 + O * 0.2, k2 || 1.18, A + Math.sin(t * 1.1) * 0.035, C[who2][0], C[who2][1], t + 3);
  I.bigFighter(ctx, P.a.x, P.a.y + Math.sin(t * 1.2) * 4, 1.18, A, C.hale[0], C.hale[1], t);
};
MEMART.rush = (ctx, t, a) => { const I = INTROART; ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,' + a + ')'; ctx.lineCap = 'round'; for (let i = 0; i < 22; i++) { const v = 220 + 260 * I.rnd(i + 44), x = 1500 - ((I.rnd(i + 61) * 1900 + t * v) % 1900), y = -60 + I.rnd(i + 83) * 860; ctx.lineWidth = 1 + 2 * I.rnd(i + 12); ctx.beginPath(); ctx.moveTo(x, y - (x - 640) * 0.2); ctx.lineTo(x - 60 - v * 0.12, y - (x - 700 - v * 0.12) * 0.2); ctx.stroke(); } ctx.restore(); };
// the fleet, going the same way, far behind: [near edge of the box, its size, how many]. war: 0 to 1, the battle breaking out among them (no sound: the bursts just open)
MEMART.fleet = (ctx, t, n, seed, x0, y0, w, h, k0, k1, slope, war) => { const I = INTROART, R = I.rnd; ctx.save(); for (let i = 0; i < n; i++) { const d = i / Math.max(1, n - 1), k = k0 + (k1 - k0) * d, x = x0 + ((R(i + seed) * w + t * (5 + 16 * d)) % w), y = y0 + R(i + seed + 40) * h - (x - x0) * slope; ctx.globalAlpha = 0.45 + 0.5 * d; ctx.save(); ctx.translate(x, y); ctx.rotate(-slope); I.warship(ctx, 0, 0, k, 1, '#6f95c4', '#3d5f8e', t, i + seed); ctx.restore(); if (war > 0) { const u = ((t * 0.55 + R(i + seed + 70)) % 1); if (R(i + seed + 90) < war) { ctx.globalAlpha = Math.sin(Math.min(1, u * 1.6) * Math.PI); I.burst(ctx, x + 10, y, 14 + 70 * k * u * 2, 9, i + t * 0.3, i % 2 ? '#ff7a3a' : '#ffd35a', '#fff6c8'); } } } ctx.restore(); };
MEMART.ceres = (ctx, x, y, r) => INTROART.moon(ctx, x, y, r, '#9a958c', -0.5, -0.5);
// the guns that were waiting: red lights coming on along Ceres's edge. p: 0 to 1, how many of them are lit
MEMART.guns = (ctx, t, x, y, r, a0, a1, n, p, k) => { const I = INTROART; for (let i = 0; i < n; i++) { const o = I.rnd(i + 900); if (o > p) continue; const a = a0 + (a1 - a0) * ((i + 0.5) / n), q = r + 4 + 16 * I.rnd(i + 930), gx = x + Math.cos(a) * q, gy = y + Math.sin(a) * q, f = (0.8 + 0.2 * Math.sin(t * 9 + i * 2)) * (k || 1); ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = '#ff3a24'; ctx.beginPath(); ctx.arc(gx, gy, 20 * f, 0, 7); ctx.fill(); ctx.restore(); I.disc(ctx, gx, gy, 6 * f, '#ff5a3a', 2); I.disc(ctx, gx, gy, 2.4 * f, '#fff0d8', 0); } };
MEMART.sky = (ctx, t, war) => { const I = INTROART; I.bg(ctx, '#0b1234', '#33284e'); I.stars(ctx, 120, 77, t); MEMART.fleet(ctx, t, 13, 300, -60, 250, 760, 330, 0.1, 0.34, 0.2, war || 0); MEMART.ceres(ctx, 1030 - t * 1.2, 660, 420); MEMART.fleet(ctx, t, 5, 360, 560, 150, 620, 200, 0.12, 0.22, 0.2, war || 0); MEMART.rush(ctx, t, 0.2); };

// Kyle's drawing of his brother, on a page out of a notebook. old: 20 years on a cockpit panel, taped, faded, folded once
MEMART.doodle = (ctx, x, y, k, rot, old, holder) => {
  const I = INTROART; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k); ctx.lineJoin = ctx.lineCap = 'round'; ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(-70, -84, 148, 178);
  ctx.fillStyle = old ? '#cdbb8e' : '#fffdf2'; ctx.fillRect(-76, -92, 152, 180); ctx.lineWidth = 4; ctx.strokeStyle = I.ink; ctx.strokeRect(-76, -92, 152, 180); ctx.strokeStyle = old ? 'rgba(90,70,40,0.25)' : 'rgba(70,130,200,0.28)'; ctx.lineWidth = 1.5; for (let i = -68; i < 84; i += 17) { ctx.beginPath(); ctx.moveTo(-73, i); ctx.lineTo(73, i); ctx.stroke(); }
  ctx.strokeStyle = ctx.fillStyle = old ? '#4a4034' : '#1c2030'; ctx.lineWidth = 4.5; ctx.beginPath(); ctx.ellipse(0, -8, 43, 50, 0.04, 0.1, 6.45); ctx.stroke();
  ctx.lineWidth = 5; ctx.beginPath(); for (let i = 0; i < 13; i++) ctx.lineTo(-42 + i * 7, i % 2 ? -66 + Math.abs(i - 6) * 2.4 : -44 + Math.abs(i - 6) * 3); ctx.stroke();
  ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-31, -27); ctx.lineTo(-7, -12); ctx.moveTo(31, -28); ctx.lineTo(7, -12); ctx.stroke(); ctx.beginPath(); ctx.arc(-15, -5, 4.5, 0, 7); ctx.arc(16, -5, 4.5, 0, 7); ctx.fill();
  ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-19, 24); ctx.quadraticCurveTo(0, 12, 20, 25); ctx.stroke(); ctx.font = '700 27px "Comic Sans MS","Chalkboard SE","Marker Felt",system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('YOU', 0, 67);
  if (old) { ctx.strokeStyle = 'rgba(70,50,24,0.45)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-74, 3); ctx.lineTo(74, -2); ctx.stroke(); ctx.fillStyle = 'rgba(226,222,200,0.75)'; ctx.rotate(-0.06); ctx.fillRect(-30, -106, 60, 24); }
  else if (holder) [[-76, 50], [76, 40]].forEach(([gx, gy], s) => { ctx.fillStyle = '#24456e'; ctx.strokeStyle = I.ink; ctx.lineWidth = 4; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(gx + (s ? -7 : 7), gy + i * 14, 17, 8, s ? 0.15 : -0.15, 0, 7); ctx.fill(); ctx.stroke(); } });
  ctx.restore();
};

// Kyle's ship goes (Troy, 17 Dec: "kyels ship needs to obviously explode"): the guns' fire finds it, a white core, a fireball, his ship in pieces going outwards, smoke left where he was. u: s since the hit
MEMART.boom = (ctx, x, y, u) => {
  const I = INTROART, C = MEMART.COL.kyle; if (u < 0 || u > 7) return; ctx.save(); ctx.lineJoin = 'round';
  for (let i = 0; i < 9; i++) { const a = I.rnd(i + 700) * 6.28, v = 0.6 + I.rnd(i + 710), q = 30 + 150 * v * (1 - Math.exp(-u * 0.9)); ctx.globalAlpha = 0.55 * memC01(1 - u / 6.5) * memC01(u / 0.3); I.disc(ctx, x + Math.cos(a) * q, y + Math.sin(a) * q * 0.7 - u * 6, 26 + 40 * v + u * 9, '#5a5d6e', 0); }
  for (let i = 0; i < 16; i++) { const a = I.rnd(i + 600) * 6.28, v = 70 + 230 * I.rnd(i + 620), d = v * (1 - Math.exp(-u * 1.4)) + u * 14, sz = 9 + 20 * I.rnd(i + 640); ctx.globalAlpha = memC01(1 - u / 6.8); ctx.save(); ctx.translate(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8); ctx.rotate(u * (2 * I.rnd(i + 660) - 1) * 4 + i); ctx.beginPath(); ctx.moveTo(-sz, -sz * 0.4); ctx.lineTo(sz * 0.8, -sz * 0.7); ctx.lineTo(sz, sz * 0.5); ctx.lineTo(-sz * 0.4, sz * 0.6); ctx.closePath(); ctx.fillStyle = i % 3 ? C[1] : C[0]; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = I.ink; ctx.stroke(); if (u < 1.6 && i % 2) { ctx.globalAlpha *= memC01(1 - u / 1.6); I.disc(ctx, -sz, 0, 7, '#ffb347', 0); } ctx.restore(); }
  const f = memC01(1 - u / 1.5); if (f > 0) { ctx.globalAlpha = f; I.burst(ctx, x, y, 50 + 190 * memEase(u / 0.55), 11, u * 0.6, '#ff7a3a', '#ffd35a'); I.burst(ctx, x, y, 30 + 110 * memEase(u / 0.4), 9, 1 - u * 0.4, '#ffd35a', '#fff6c8'); }
  const w = memC01(1 - u / 0.35); if (w > 0) { ctx.globalAlpha = w; I.disc(ctx, x, y, 40 + 160 * u, '#fffdf4', 0); }
  ctx.restore();
};
MEMART.scenes = {
  two: (ctx, t) => { MEMART.sky(ctx, t); MEMART.wing(ctx, t, true, 'kyle'); },
  faces: (ctx, t) => {
    const P = MEMART.people(), E = CREWLOOK.EX8, I = INTROART; I.bg(ctx, '#e9dfc4', '#e9dfc4');
    E.kyle.mouth = Math.sin(t * 11) + Math.sin(t * 7.3) > -0.4 ? 'grin' : 'smile'; E.halon.mouth = 'flat'; E.halon.look = -0.2 + 0.9 * memEase((t - 4.4) / 0.5) ; E.halon.eye = t > 4.4 ? 'narrow' : 'half';
    MEMART.cockpit(ctx, t, 60, 20, 566, 660, P.halon, { ph: 0, cx: 0.46, k: 0.86 }); MEMART.cockpit(ctx, t, 654, 20, 566, 660, P.kyle, { ph: 2, cx: 0.54, k: 0.86, sway: 0.05, top: '#1d5a72', bot: '#0b2434' });
    // his talk: it starts in his own panel and goes on over the line into Hale's
    [[790, 120, 200, 92], [600, 190, 200, 92], [380, 118, 220, 100], [190, 200, 190, 88]].forEach(([x, y, w, h], i) => { const t0 = 0.6 + i * 1.05; MEMART.bubble(ctx, x, y, w, h, 905, 320, (t - t0) / 0.22, i + 3, null, (t - t0) / 0.9); });
    MEMART.bubble(ctx, 330, 590, 250, 88, 320, 470, (t - 4.7) / 0.2, 1, 'Kyle. Shut up.');   // (Troy, 17 Dec: shown, not narrated. The last thing we hear him say to Kyle in this film; it comes back as "Say something.")
  },
  sketch: (ctx, t) => {   // Kyle holds a drawing of his brother up to the glass. Hale looks exactly like it. Then he nearly smiles
    const P = MEMART.people(), E = CREWLOOK.EX8, I = INTROART; I.bg(ctx, '#e9dfc4', '#e9dfc4'); const soft = t > 6.3;
    E.kyle.mouth = 'grin'; E.halon.look = -0.2 + 0.9 * memEase((t - 2.8) / 0.4); E.halon.eye = soft ? 'half' : 'narrow'; E.halon.mouth = soft ? 'smirk' : 'flat'; E.halon.brow = soft ? 'soft' : 'stern';
    MEMART.cockpit(ctx, t, 60, 20, 566, 660, P.halon, { ph: 0, cx: 0.46, k: 0.86 }); MEMART.cockpit(ctx, t, 654, 20, 566, 660, P.kyle, { ph: 2, cx: 0.54, k: 0.86, sway: 0.04, top: '#1d5a72', bot: '#0b2434' });
    const up = memEase((t - 0.7) / 0.5), jig = t > 1.3 && t < 2.6 ? Math.sin(t * 15) * 0.05 : 0; ctx.save(); ctx.beginPath(); ctx.rect(658, 24, 558, 652); ctx.clip(); MEMART.doodle(ctx, 775, 450 + (1 - up) * 490, 1.3, -0.09 + jig, false, P.kyle); ctx.restore();
  },
  roll: (ctx, t) => {   // Kyle flies a ring right round his brother's ship, because he can
    const I = INTROART, C = MEMART.COL; I.bg(ctx, '#101a44', '#5a3558'); I.stars(ctx, 110, 19, t); MEMART.fleet(ctx, t, 9, 420, -80, 180, 1300, 460, 0.08, 0.24, 0.2, 0); MEMART.ceres(ctx, 1090, 800, 380); MEMART.rush(ctx, t, 0.34);
    const a = -2.4 + t * 1.75, hx = 650, hy = 360, kx = hx + Math.cos(a) * 330, ky = hy + Math.sin(a) * 178, front = Math.sin(a) > 0, k = 1.35 * (1 + 0.28 * Math.sin(a)), ky2 = () => { ctx.save(); ctx.translate(kx, ky); ctx.scale(1, Math.cos(t * 3.4) * 0.5 + (Math.cos(t * 3.4) < 0 ? -0.5 : 0.5)); I.bigFighter(ctx, 0, 0, k, -0.2, C.kyle[0], C.kyle[1], t); ctx.restore(); };
    ctx.save(); ctx.strokeStyle = 'rgba(160,235,255,0.5)'; ctx.lineWidth = 5; ctx.lineCap = 'round'; for (let i = 1; i < 26; i++) { const b = a - i * 0.055; if (b < -2.4) break; ctx.globalAlpha = 1 - i / 26; ctx.beginPath(); ctx.ellipse(hx, hy, 330, 178, 0, b, b + 0.05); ctx.stroke(); } ctx.restore();
    if (!front) ky2(); I.bigFighter(ctx, hx, hy + Math.sin(t * 1.3) * 4, 1.6, -0.2, C.hale[0], C.hale[1], t); if (front) ky2();
    [0.2].forEach((t0, i) => { const u = t - t0; if (u < 0 || u > 1.9) return; MEMART.bubble(ctx, Math.max(230, Math.min(1060, kx + (i % 2 ? -130 : 130))), Math.max(110, ky - 130), 180, 82, kx, ky, Math.min(u / 0.2, (1.9 - u) / 0.2), i + 20, null, u / 0.6); });
  },
  gone: (ctx, t, L) => {
    const u = t - L.lost; MEMART.sky(ctx, t, u > 0 ? Math.min(0.75, 0.3 + u * 0.1) : 0); MEMART.guns(ctx, t, 1030 - t * 1.2, 660, 420, -2.75, -1.3, 15, (u + 0.9) / 1.1); MEMART.wing(ctx, t, u < 0, 'kyle');
    if (u < 0) { MEMART.bubble(ctx, 960, 300, 190, 88, 860, 420, (t - 1.2) / 0.2, 40, null, (t - 1.2) / 1.7);   // (cut off in the middle of it)
      const P = MEMFILM.place.b; [[1340, 230, 1.1], [1340, 560, 0.75], [1280, 780, 0.4]].forEach(([gx, gy, d]) => { const v = memC01((u + d) / d); if (v <= 0 || v >= 1) return; const bx = gx + (P.x - gx) * v, by = gy + (P.y - gy) * v; ctx.save(); ctx.strokeStyle = '#ff5a3a'; ctx.lineCap = 'round'; ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + (gx - P.x) * 0.24, by + (gy - P.y) * 0.24); ctx.stroke(); ctx.strokeStyle = '#fff0d8'; ctx.lineWidth = 4; ctx.stroke(); ctx.restore(); }); }   // (the guns' fire, on its way to him)
    else { ctx.save(); ctx.fillStyle = 'rgba(6,8,20,' + (0.62 * memEase(u / 3)).toFixed(3) + ')'; ctx.fillRect(-400, -300, 2100, 1400); ctx.restore(); MEMART.wing(ctx, t, false, 'kyle'); MEMART.boom(ctx, MEMFILM.place.b.x, MEMFILM.place.b.y, u);
      MEMART.bubble(ctx, 400, 190, 130, 74, 530, 270, Math.min((u - 2.6) / 0.25, (4.6 - u) / 0.4), 1, 'Kyle?'); MEMART.bubble(ctx, 385, 180, 230, 84, 530, 270, Math.min((u - 5.8) / 0.25, (8.4 - u) / 0.4), 1, 'Say something.'); }   // (he used to tell him to shut up. Nobody answers. His stays empty; the colour goes out of everything but Hale's own ship)
  },
  today: (ctx, t) => {   // the drawing is still on his panel. Then the radio
    const P = MEMART.people(), E = CREWLOOK.EX8.haleNow; INTROART.bg(ctx, '#05070f', '#05070f'); const soft = t > 8.4; E.look = 0.8 * (1 - memEase((t - 6) / 0.5)); E.mouth = soft ? 'smirk' : 'flat'; E.brow = soft ? 'soft' : 'stern';
    MEMART.cockpit(ctx, t * 0.5, 60, 20, 1160, 660, P.hale, { cx: 0.36, k: 0.96, top: '#0d1626', bot: '#05080f', glow: 'rgba(120,200,190,0.3)' });
    ctx.save(); ctx.beginPath(); ctx.rect(64, 24, 1152, 652); ctx.clip(); MEMART.doodle(ctx, 870, 500, 1.1, 0.07, true); ctx.restore();
    MEMART.bubble(ctx, 900, 190, 350, 124, 1240, 240, (t - 5.6) / 0.2, 1, 'Hale? I was just|thinking about soup.'); MEMART.bubble(ctx, 215, 300, 210, 84, 350, 350, (t - 8.6) / 0.2, 2, 'Go on, Pim.');
  },
  // ---- ARJUN'S ----
  dawn: (ctx, t) => {   // the fleet above Ceres, the sun coming up behind it. Nobody in the way
    const I = INTROART; I.bg(ctx, '#0c1436', '#6a3f4e'); I.stars(ctx, 100, 91, t, 0.8); const up = 12 * t; I.rays(ctx, 1010, 470 - up, 900, 20, t * 0.02, '#ffd9a0', 0.13); I.disc(ctx, 1010, 470 - up, 46, '#fff3cf', 3); MEMART.ceres(ctx, 1030, 820, 420);
    MEMART.fleet(ctx, t, 16, 500, -120, 200, 900, 380, 0.14, 0.75, 0.12, 0); for (let i = 0; i < 9; i++) I.fighter(ctx, 120 + (i % 3) * 120 + t * 22 + (i > 5 ? 40 : 0), 250 + i * 34 - t * 2, 1.2, -0.1, '#a9c8ec');
  },
  map: (ctx, t) => {   // the map table from above. Arjun's hand finds the two places you would hide; Hale's hand pushes the fleet in between them
    const I = INTROART; I.bg(ctx, '#070d16', '#0c1622'); ctx.save(); ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(70, 60, 1140, 600, 34); else ctx.rect(70, 60, 1140, 600); ctx.fillStyle = '#0d3042'; ctx.fill(); ctx.lineWidth = 12; ctx.strokeStyle = '#2b3648'; ctx.stroke(); ctx.lineWidth = 4; ctx.strokeStyle = I.ink; ctx.stroke(); ctx.clip();
    ctx.strokeStyle = 'rgba(120,230,240,0.17)'; ctx.lineWidth = 2; for (let x = 100; x < 1220; x += 56) { ctx.beginPath(); ctx.moveTo(x, 60); ctx.lineTo(x, 660); ctx.stroke(); } for (let y = 80; y < 660; y += 56) { ctx.beginPath(); ctx.moveTo(70, y); ctx.lineTo(1210, y); ctx.stroke(); }
    const zone = (x, y, on) => { ctx.save(); ctx.fillStyle = 'rgba(4,12,20,0.6)'; ctx.beginPath(); ctx.ellipse(x, y, 190, 78, 0, 0, 7); ctx.fill(); if (on > 0) { ctx.globalAlpha = Math.min(1, on); ctx.setLineDash([16, 12]); ctx.lineDashOffset = -t * 30; ctx.lineWidth = 6; ctx.strokeStyle = '#ff5a3a'; ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = '#ff5a3a'; ctx.font = '900 62px Impact,"Arial Narrow Bold",system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('?', x, y + 2); } ctx.restore(); };
    zone(640, 190, (t - 2.4) / 0.2); zone(640, 500, (t - 3.9) / 0.2); ctx.setLineDash([22, 14]); ctx.strokeStyle = 'rgba(150,245,255,0.75)'; ctx.lineWidth = 4; [[300, 900], [390, 900]].forEach(([y, x]) => { ctx.beginPath(); ctx.moveTo(230, y); ctx.lineTo(x, y); ctx.stroke(); }); ctx.setLineDash([]);
    I.disc(ctx, 1030, 345, 104, '#8d8982', 5); I.disc(ctx, 1000, 310, 18, '#79756f', 2); I.disc(ctx, 1062, 372, 26, '#79756f', 2); I.label(ctx, 'CERES', 1030, 480, 17, '#e8dfc6', I.ink);
    const go = memEase((t - 6) / 1.9), fx = 250 + 420 * go; for (let i = 0; i < 6; i++) { const x = fx - Math.floor(i / 3) * 44 - (i % 3 === 1 ? 0 : 18), y = 345 + (i % 3 - 1) * 27; ctx.beginPath(); ctx.moveTo(x + 24, y); ctx.lineTo(x - 12, y - 12); ctx.lineTo(x - 4, y); ctx.lineTo(x - 12, y + 12); ctx.closePath(); ctx.fillStyle = '#8fd0ff'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = I.ink; ctx.stroke(); }
    ctx.restore(); const P = MEMART.people(), k = (a, b) => memEase((t - a) / b), ax = 1150 - 440 * k(1.3, 0.9) - 10 * k(3.1, 0.6) + 420 * k(5.4, 0.8), ay = 900 - 690 * k(1.3, 0.9) + 310 * k(3.1, 0.6) + 420 * k(5.4, 0.8), tap = Math.max(0, 1 - Math.abs(t - 2.4) / 0.16) + Math.max(0, 1 - Math.abs(t - 3.9) / 0.16);
    MEMART.hand(ctx, ax + 6 * tap, ay + 8 * tap, -2.3, P.arjun.skin, P.arjun.uni); MEMART.hand(ctx, fx - 84 - 500 * (1 - k(5.1, 0.8)), 345 + 330 * (1 - k(5.1, 0.8)), -0.42, P.halon.skin, P.halon.uni);
    // what they say over it: Arjun at his hand's side, Hale at his. One at a time
    const say = (s, x, tx, a, b) => { const w = s.length * 14.5 + 70; MEMART.bubble(ctx, x, 608, w, 90, tx, 740, Math.min((t - a) / 0.2, (b - t) / 0.3), 1, s); };
    say("They've left the way in wide open.", 900, 1120, 0.6, 2.3); say('Room to hide either side, though.', 900, 1120, 2.5, 4.9); say("Then we're through before they use it.", 380, 140, 5.3, 8.3); say('Why would they leave it open, Hal?', 900, 1120, 8.6, 11.5);
  },
  argue: (ctx, t) => {
    const P = MEMART.people(), E = CREWLOOK.EX8; INTROART.bg(ctx, '#e9dfc4', '#e9dfc4'); E.arjunThen.look = 0.8; E.arjunThen.brow = 'stern'; E.halon.look = -0.75 + 1.4 * memEase((t - 6.6) / 0.4); E.halon.mouth = 'flat'; E.halon.eye = 'half'; E.halon.brow = 'stern';   // (and then he looks away, at the door)
    MEMART.room(ctx, t, 60, 20, 566, 660, P.arjun, { cx: 0.46, k: 0.86 }); MEMART.room(ctx, t, 654, 20, 566, 660, P.halon, { cx: 0.54, k: 0.86, top: '#274a6e' });
    const say = (s, x, a, b) => MEMART.bubble(ctx, x, 112, s.length * 14.5 + 70, 92, x, 250, Math.min((t - a) / 0.2, (b - t) / 0.3), 1, s);
    say("Because they're tired.", 950, 0.7, 3.2); say('Give me an hour. One scout.', 330, 2.9, 8.6); say("In an hour, it's shut.", 950, 5.0, 8.6);
  },
  room: (ctx, t) => {   // the pilots, from behind. Every one of them is looking at him
    const P = MEMART.people(), E = CREWLOOK.EX8, I = INTROART; I.bg(ctx, '#12243a', '#0a1220'); ctx.fillStyle = '#1d4d66'; ctx.fillRect(330, 40, 620, 350); ctx.lineWidth = 8; ctx.strokeStyle = I.ink; ctx.strokeRect(330, 40, 620, 350); MEMART.ceres(ctx, 800, 190, 92); I.arrow(ctx, [380, 300], [520, 250], [690, 200], 1, 22, '#8fd0ff');
    E.halon.look = 0; E.halon.mouth = 'flat'; E.halon.eye = 'half'; E.halon.brow = 'stern'; E.arjunThen.look = 0.8; E.kyle.look = -0.7; E.kyle.mouth = 'smile'; const L = MEMART.look();
    CREWLOOK.portrait(ctx, L, P.arjun, 150, 160, 1.05); CREWLOOK.portrait(ctx, L, P.halon, 640 - 110 * 1.5, 110, 1.5);
    const head = (x, y, k, c) => { ctx.fillStyle = c; ctx.strokeStyle = I.ink; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x - 120 * k, y + 260 * k); ctx.quadraticCurveTo(x - 118 * k, y + 92 * k, x - 34 * k, y + 74 * k); ctx.lineTo(x + 34 * k, y + 74 * k); ctx.quadraticCurveTo(x + 118 * k, y + 92 * k, x + 120 * k, y + 260 * k); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.ellipse(x, y + 20 * k, 52 * k, 64 * k, 0, 0, 7); ctx.fill(); ctx.stroke(); };
    [130, 330, 530, 740, 940].forEach((x, i) => head(x, 470 + Math.sin(t * 0.9 + i * 2) * 2, 0.85, i % 2 ? '#1b2c48' : '#203453')); [20, 230, 440, 650, 850].forEach((x, i) => head(x, 560 + Math.sin(t + i) * 2, 1.15, i % 2 ? '#121d31' : '#0f192b'));
    CREWLOOK.portrait(ctx, L, P.kyle, 950, 330, 1.35);
  },
  sure: (ctx, t) => {   // the framing of Hale's 'faces' again. This is how the day began
    const P = MEMART.people(), E = CREWLOOK.EX8, I = INTROART; I.bg(ctx, '#e9dfc4', '#e9dfc4'); const back = t > 6.2; E.kyle.mouth = back ? 'grin' : 'flat'; E.kyle.look = -0.7; E.halon.look = 0.7 * (1 - memEase((t - 5.6) / 0.4)); E.halon.eye = 'half'; E.halon.mouth = t > 3.6 && t < 6 ? 'smirk' : 'flat'; E.halon.brow = 'stern';
    MEMART.cockpit(ctx, t * 0.35, 60, 20, 566, 660, P.halon, { ph: 0, cx: 0.46, k: 0.86 }); MEMART.cockpit(ctx, t * 0.35, 654, 20, 566, 660, P.kyle, { ph: 2, cx: 0.54, k: 0.86, sway: 0.03, top: '#1d5a72', bot: '#0b2434' });
    MEMART.bubble(ctx, 940, 108, 210, 90, 945, 250, (t - 1) / 0.2, 1, 'You sure?'); MEMART.bubble(ctx, 330, 108, 300, 92, 330, 250, (t - 3.6) / 0.2, 1, 'Shut up and fly.');
  },
  lane: (ctx, t) => {   // in they go. Then the lights come on
    const I = INTROART; I.bg(ctx, '#0b1234', '#3a2440'); I.stars(ctx, 110, 93, t); const p = memC01((t - 3.2) / 3.6); if (p > 0) { ctx.save(); ctx.globalAlpha = 0.3 * p; const g = ctx.createRadialGradient(1040, 520, 260, 1040, 520, 900); g.addColorStop(0, '#ff3a24'); g.addColorStop(1, 'rgba(255,58,36,0)'); ctx.fillStyle = g; ctx.fillRect(-400, -300, 2100, 1400); ctx.restore(); }
    MEMART.ceres(ctx, 1040, 560, 330); MEMART.guns(ctx, t, 1040, 560, 330, -3.6, 0.2, 34, p, 1.25);
    for (let i = 0; i < 26; i++) { if (I.rnd(i + 1200) > p * 1.1 - 0.12) continue; const x = 240 + I.rnd(i + 1210) * 560, y = (i % 2 ? 60 + I.rnd(i + 1220) * 120 : 560 + I.rnd(i + 1220) * 110); I.disc(ctx, x, y, 5, '#ff5a3a', 2); ctx.save(); ctx.globalAlpha = 0.3; ctx.fillStyle = '#ff3a24'; ctx.beginPath(); ctx.arc(x, y, 18, 0, 7); ctx.fill(); ctx.restore(); }   // (and behind them, both sides of the way in)
    MEMART.fleet(ctx, t * 1.6, 15, 620, -160, 300, 820, 200, 0.16, 0.5, 0.04, 0); const C = MEMART.COL, fx = 560 + t * 16; I.bigFighter(ctx, fx, 300 - t * 1.5, 0.62, -0.08, C.hale[0], C.hale[1], t); I.bigFighter(ctx, fx + 120, 372 - t * 1.5, 0.62, -0.08, C.kyle[0], C.kyle[1], t + 2);
  },
  glasses: (ctx, t) => {   // he saw it first, and he saw it from the bridge
    const P = MEMART.people(), E = CREWLOOK.EX8; E.arjunThen.look = 0; E.arjunThen.eye = 'wide'; E.arjunThen.brow = 'up'; const f = 0.35 + 0.1 * t; MEMART.room(ctx, t, 60, -60, 1160, 800, P.arjun, { cx: 0.5, k: 0.92, top: '#2a1520', glow: 'rgba(255,60,36,' + f.toFixed(2) + ')', glass: t }); E.arjunThen.eye = 'normal'; E.arjunThen.brow = 'stern';
    ctx.fillStyle = 'rgba(255,50,30,' + (0.1 + 0.06 * Math.sin(t * 8)).toFixed(3) + ')'; ctx.fillRect(-200, -200, 1700, 1200); const w = memC01((t - 3.7) / 0.28); if (w > 0) { ctx.fillStyle = 'rgba(255,250,238,' + w.toFixed(3) + ')'; ctx.fillRect(-200, -200, 1700, 1200); }
  },
  black: ctx => { ctx.fillStyle = '#03040a'; ctx.fillRect(-400, -300, 2100, 1400); },
  now: (ctx, t) => {   // the same place, small and grey
    const I = INTROART; I.bg(ctx, '#05070f', '#131b2c'); I.stars(ctx, 140, 95, t, 0.9); MEMART.ceres(ctx, 900, 330, 46 + t * 1.5); MEMART.rush(ctx, t, 0.16); const C = MEMART.COL; I.bigFighter(ctx, 430 + t * 5, 430 + Math.sin(t * 1.2) * 4, 0.95, -0.14, C.hale[0], C.hale[1], t);
  },
  listen: (ctx, t) => {   // and this time he is asked
    const P = MEMART.people(), E = CREWLOOK.EX8.arjunNow; INTROART.bg(ctx, '#05070f', '#05070f'); E.look = t > 3.4 ? 0.75 : 0; E.eye = t > 3.4 && t < 6.4 ? 'normal' : 'half'; E.brow = t > 3.4 ? 'up' : 'stern';
    MEMART.room(ctx, t, 60, 20, 1160, 660, P.arjunNow, { cx: 0.4, k: 0.96, top: '#14202c', bot: '#070b12', glow: 'rgba(120,200,190,0.3)' }); MEMART.bubble(ctx, 905, 200, 330, 124, 1240, 250, (t - 3) / 0.2, 1, 'Arjun. Tell me|what you see.');
  },
  beside: (ctx, t) => {   // the first picture again, 20 years on: another world, and somebody in the empty place
    const I = INTROART; I.bg(ctx, '#050a18', '#12324a'); I.stars(ctx, 130, 51, t); I.world(ctx, 'memuranus', 1010 - t * 1.2, 660, 400, 1.1, q => I.planet(q, { x: 0, y: 0, r: 400, base: '#8fd6d8', glow: '150,230,232', bands: ['#8fd6d8', '#9fe0de', '#86cdd2', '#97dad9', '#7fc5cc'], tilt: 1.3, lx: -0.5, ly: -0.5 })); MEMART.rush(ctx, t, 0.18);
    const in2 = memEase((t - 0.7) / 2.6); MEMART.wing(ctx, t, t > 0.7, 'pim', 1.02, (1 - in2) * 900);
    [3.2, 4.8].forEach((t0, i) => { const u = t - t0; MEMART.bubble(ctx, [980, 1080, 930, 1060][i], [320, 250, 190, 130][i], 170, 78, 850, 420, u / 0.2, i + 60, null, u / 0.7); });
  }
};
// the whole frame at t seconds. The page and the panel are the intro film's
function memFilmDraw(ctx, F, t, st) {
  const K = INTROFILM, I = INTROART, at = memFilmAt(F, t), L = at.L, u = at.t, P = K.panel, e = L.pan ? memEase((u - L.pan[0]) / (L.pan[1] - L.pan[0])) : memEase(u / L.s), cam = { x: L.cam[0][0] + (L.cam[1][0] - L.cam[0][0]) * e, y: L.cam[0][1] + (L.cam[1][1] - L.cam[0][1]) * e, z: L.cam[0][2] + (L.cam[1][2] - L.cam[0][2]) * e };
  if (st.shot !== at.i) { st.mixOn = st.shot != null && at.i === st.shot + 1 && !L.cut && I.snapTake(ctx); st.shot = at.i; }
  ctx.fillStyle = K.page; ctx.fillRect(-400, -400, 2080, 1520); ctx.save(); ctx.beginPath(); ctx.rect(P.x, P.y, P.w, P.h); ctx.clip();
  ctx.save(); ctx.translate(P.x + P.w / 2, P.y + P.h / 2); ctx.scale(cam.z, cam.z); ctx.translate(-cam.x, -cam.y); ctx.lineJoin = 'round'; I.camNow = cam; MEMART.scenes[L.id](ctx, u, L); ctx.restore(); ctx.globalAlpha = 1;
  const past = !L.now && at.i < F.shots.findIndex(q => q.year === 'TODAY'); if (past) { ctx.fillStyle = 'rgba(255,196,110,0.1)'; ctx.fillRect(P.x, P.y, P.w, P.h); }     // (the past is warm)
  const v = ctx.createRadialGradient(640, 338, 380, 640, 338, 800); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,6,0.5)'); ctx.fillStyle = v; ctx.fillRect(P.x, P.y, P.w, P.h);
  if (st.mixOn && L.mix && u < L.mix) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1 - u / L.mix; ctx.drawImage(I.snap, 0, 0); ctx.restore(); }
  if (L.lost && u >= L.lost && u < L.lost + 0.6) { ctx.fillStyle = 'rgba(255,253,246,' + (0.5 * Math.pow(1 - (u - L.lost) / 0.6, 1.6)).toFixed(3) + ')'; ctx.fillRect(P.x, P.y, P.w, P.h); }
  const end = memFilmSecs(F), dark = Math.max(L.cut ? 1 - u / 1.1 : 0, L.out ? (u - (L.s - 1.2)) / 1.1 : 0, 1 - t / 1.2, (t - (end - 1.6)) / 1.4); if (dark > 0) { ctx.fillStyle = 'rgba(3,4,10,' + memC01(dark).toFixed(3) + ')'; ctx.fillRect(P.x, P.y, P.w, P.h); }
  ctx.restore(); ctx.lineWidth = P.lw; ctx.strokeStyle = K.ink; ctx.lineJoin = 'miter'; ctx.strokeRect(P.x, P.y, P.w, P.h);
  // the date, slammed on as in the intro
  const ty = u - (at.i ? 0.9 : 1); if (L.year && ty > 0) { const q = memC01(ty / 0.18), k = 1 + 0.7 * (1 - q) * (1 - q), a = memC01(ty / 0.1) * memC01((Math.min(L.s, L.cut ? 4.2 : 99) - u) / 0.4); if (a > 0) { ctx.save(); ctx.globalAlpha = a; ctx.font = '900 66px Impact,Haettenschweiler,"Arial Narrow Bold",system-ui,sans-serif'; const w = ctx.measureText(L.year).width + 54, h = 96; ctx.translate(P.x + 34 + w / 2, P.y + 34 + h / 2); ctx.rotate(-0.03); ctx.scale(k, k); ctx.fillStyle = '#c2402e'; ctx.fillRect(-w / 2 + 9, -h / 2 + 9, w, h); ctx.fillStyle = K.ink; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.lineWidth = 3; ctx.strokeStyle = K.year.col; ctx.strokeRect(-w / 2 + 6, -h / 2 + 6, w - 12, h - 12); ctx.fillStyle = K.year.col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(L.year, 0, 5); ctx.restore(); } }
  if (L.place && u > 1.9) { const a = memC01((u - 1.9) / 0.3) * memC01((L.s - u) / 0.4); ctx.save(); ctx.globalAlpha = a; ctx.font = '900 30px Impact,Haettenschweiler,"Arial Narrow Bold",system-ui,sans-serif'; const w = ctx.measureText(L.place).width + 34; ctx.fillStyle = K.ink; ctx.fillRect(P.x + 44, P.y + 142, w, 46); ctx.fillStyle = '#f3ecd8'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(L.place, P.x + 61, P.y + 167); ctx.restore(); }
  (L.lines || []).forEach(([t0, s]) => introFilmCap(ctx, s, P.x + 30, P.y + P.h - 26 - K.cap.h, memC01((u - t0) / 0.4) * memC01((L.s - u) / 0.35), 'quiet'));
  ctx.font = K.hint.font; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = 'rgba(13,13,16,0.72)'; ctx.textAlign = 'right'; ctx.fillText('Space  pause     R  again     Esc  end', 1246, 690); if (L.credit) { ctx.textAlign = 'left'; ctx.fillText(F.credit, 34, 706); }
}
if (typeof window !== 'undefined') { window.MEMFILM = MEMFILM; window.MEMART = MEMART; }
if (typeof module !== 'undefined') module.exports = { MEMFILM, memFilmAt, memFilmSecs, memFilmLevel };
