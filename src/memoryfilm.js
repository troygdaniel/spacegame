// ---------- THE MEMORY FILMS: short comic films between the missions (Troy, 17 Dec 2026: "cut scenes like the intro with music would be AMAZING. between missions." / "if we add backstory.. context.. as part of
// those reflections?" / "20 years ago.. 5 years ago.. etc?" / "yes, build hale's"). PRIVATE: PLAY LANE ONLY, NOT FOR MAIN ----------
// One of the crew remembers. It opens on a date, the pictures are comic panels like the intro film's (drawn here in code with its kit, INTROART in src/introfilm.js, and the crew's own faces, src/crewlook.js),
// and it ends back in today. This is the try-out, on its own page (cutscene.html): the game does not start it yet.
// HALE'S (after Mission 4, where he says "I had a brother"): two brothers wing to wing; then one. It may NOT say how Kyle died, that Hale gave the order, or who won Ceres: Mission 6 tells that.
// The same framing three times (two ships, one ship, two again) is the film: keep MEMFILM.place the same in 'two', 'gone' and 'beside'.
// THE WORDS are ORCH's DRAFT until Troy says so (story/cutscenes-draft.md in his story folder). When a film joins the game they move to content/text.
// THE MUSIC is 'Decoherence' by Scott Buckley (CC BY 4.0): the credit on the last picture is the condition of its licence; keep it. It stops dead when Kyle's ship is gone, and comes back under Pim.
const MEMFILM = {
  place: { a: { x: 560, y: 300 }, b: { x: 800, y: 440 } },      // where the two ships fly in the wide pictures: his own place, and the place beside him
  films: {
    hale: {
      title: 'KYLE', credit: "Music: 'Decoherence' by Scott Buckley. CC BY 4.0, scottbuckley.com.au",
      music: [{ file: 'music/decoherence-sad.mp3', from: 100, at: 0, to: 29, level: 0.42, up: 1.6, down: 0.03 }, { file: 'music/decoherence-sad.mp3', from: 0, at: 48.4, to: 58, level: 0.42, up: 2.5, down: 2.2 }],
      shots: [   // (pan: the two seconds the camera moves between, when it holds still before and after)
        { id: 'two', s: 5.5, year: '20 YEARS AGO', cam: [[640, 360, 1.16], [660, 356, 1.04]] },
        { id: 'faces', s: 6, mix: 0.6, lines: [[0.9, 'Kyle talked the whole way out. Every time.']], cam: [[640, 360, 1], [640, 360, 1.05]] },
        { id: 'sketch', s: 8.5, mix: 0.4, pan: [3.3, 4.5], cam: [[880, 380, 1.4], [400, 370, 1.4]] },
        { id: 'roll', s: 6, mix: 0.5, lines: [[1, 'I used to tell him to shut up.']], cam: [[640, 360, 1.02], [650, 350, 1.12]] },
        { id: 'gone', s: 14, mix: 0.6, lost: 3, cam: [[650, 356, 1.04], [620, 350, 1.2]] },           // (lost: s into it when there is one ship; the music stops with it)
        { id: 'today', s: 12, cut: true, year: 'TODAY', pan: [2.4, 4.2], cam: [[870, 470, 2.1], [640, 356, 1.04]] },
        { id: 'beside', s: 8, mix: 1.2, credit: true, cam: [[640, 360, 1.16], [660, 356, 1.04]] }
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
  const uni = { main: '#3f6fa8', dark: '#24456e', light: '#5f95cf', trim: '#ffe08a', collar: 'high', cut: 'jacket' };
  MEMFILM.cast = {
    halon: Object.assign({}, h, { id: 'halon', age: 35, hair: { style: 'crop', color: '#17120f' }, beard: 'none', lines: 0, uni }),
    kyle: Object.assign({}, h, { id: 'kyle', age: 27, hair: { style: 'wave', color: '#1d1511' }, beard: 'none', lines: 0, jaw: 0.96, build: 0.92, uni }),
    hale: Object.assign({}, h, { id: 'haleNow' })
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
MEMART.sky = (ctx, t) => { const I = INTROART; I.bg(ctx, '#0b1234', '#3a2a52'); I.stars(ctx, 120, 77, t); I.jupiter(ctx, 1010 - t * 1.2, 640, 430); I.moon(ctx, 238, 150, 44, '#cfc2a4', 0.6, 0.5); MEMART.rush(ctx, t, 0.2); };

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

MEMART.scenes = {
  two: (ctx, t) => { MEMART.sky(ctx, t); MEMART.wing(ctx, t, true, 'kyle'); },
  faces: (ctx, t) => {
    const P = MEMART.people(), E = CREWLOOK.EX8, I = INTROART; I.bg(ctx, '#e9dfc4', '#e9dfc4');
    E.kyle.mouth = Math.sin(t * 11) + Math.sin(t * 7.3) > -0.4 ? 'grin' : 'smile'; E.halon.mouth = 'flat'; E.halon.look = -0.2 + 0.9 * memEase((t - 4.4) / 0.5) ; E.halon.eye = t > 4.4 ? 'narrow' : 'half';
    MEMART.cockpit(ctx, t, 60, 20, 566, 660, P.halon, { ph: 0, cx: 0.46, k: 0.86 }); MEMART.cockpit(ctx, t, 654, 20, 566, 660, P.kyle, { ph: 2, cx: 0.54, k: 0.86, sway: 0.05, top: '#1d5a72', bot: '#0b2434' });
    // his talk: it starts in his own panel and goes on over the line into Hale's
    [[790, 120, 200, 92], [600, 190, 200, 92], [380, 118, 220, 100], [190, 200, 190, 88]].forEach(([x, y, w, h], i) => { const t0 = 0.6 + i * 1.05; MEMART.bubble(ctx, x, y, w, h, 905, 320, (t - t0) / 0.22, i + 3, null, (t - t0) / 0.9); });
  },
  sketch: (ctx, t) => {   // Kyle holds a drawing of his brother up to the glass. Hale looks exactly like it. Then he nearly smiles
    const P = MEMART.people(), E = CREWLOOK.EX8, I = INTROART; I.bg(ctx, '#e9dfc4', '#e9dfc4'); const soft = t > 6.3;
    E.kyle.mouth = 'grin'; E.halon.look = -0.2 + 0.9 * memEase((t - 2.8) / 0.4); E.halon.eye = soft ? 'half' : 'narrow'; E.halon.mouth = soft ? 'smirk' : 'flat'; E.halon.brow = soft ? 'soft' : 'stern';
    MEMART.cockpit(ctx, t, 60, 20, 566, 660, P.halon, { ph: 0, cx: 0.46, k: 0.86 }); MEMART.cockpit(ctx, t, 654, 20, 566, 660, P.kyle, { ph: 2, cx: 0.54, k: 0.86, sway: 0.04, top: '#1d5a72', bot: '#0b2434' });
    const up = memEase((t - 0.7) / 0.5), jig = t > 1.3 && t < 2.6 ? Math.sin(t * 15) * 0.05 : 0; ctx.save(); ctx.beginPath(); ctx.rect(658, 24, 558, 652); ctx.clip(); MEMART.doodle(ctx, 775, 450 + (1 - up) * 490, 1.3, -0.09 + jig, false, P.kyle); ctx.restore();
  },
  roll: (ctx, t) => {   // Kyle flies a ring right round his brother's ship, because he can
    const I = INTROART, C = MEMART.COL; I.bg(ctx, '#101a44', '#5a3558'); I.stars(ctx, 110, 19, t); I.jupiter(ctx, 1090, 800, 420); MEMART.rush(ctx, t, 0.34);
    const a = -2.4 + t * 1.75, hx = 650, hy = 360, kx = hx + Math.cos(a) * 330, ky = hy + Math.sin(a) * 178, front = Math.sin(a) > 0, k = 1.35 * (1 + 0.28 * Math.sin(a)), ky2 = () => { ctx.save(); ctx.translate(kx, ky); ctx.scale(1, Math.cos(t * 3.4) * 0.5 + (Math.cos(t * 3.4) < 0 ? -0.5 : 0.5)); I.bigFighter(ctx, 0, 0, k, -0.2, C.kyle[0], C.kyle[1], t); ctx.restore(); };
    ctx.save(); ctx.strokeStyle = 'rgba(160,235,255,0.5)'; ctx.lineWidth = 5; ctx.lineCap = 'round'; for (let i = 1; i < 26; i++) { const b = a - i * 0.055; if (b < -2.4) break; ctx.globalAlpha = 1 - i / 26; ctx.beginPath(); ctx.ellipse(hx, hy, 330, 178, 0, b, b + 0.05); ctx.stroke(); } ctx.restore();
    if (!front) ky2(); I.bigFighter(ctx, hx, hy + Math.sin(t * 1.3) * 4, 1.6, -0.2, C.hale[0], C.hale[1], t); if (front) ky2();
    [0.2].forEach((t0, i) => { const u = t - t0; if (u < 0 || u > 1.9) return; MEMART.bubble(ctx, Math.max(230, Math.min(1060, kx + (i % 2 ? -130 : 130))), Math.max(110, ky - 130), 180, 82, kx, ky, Math.min(u / 0.2, (1.9 - u) / 0.2), i + 20, null, u / 0.6); });
  },
  gone: (ctx, t, L) => {
    const u = t - L.lost; MEMART.sky(ctx, t); MEMART.wing(ctx, t, u < 0, 'kyle');
    if (u < 0) MEMART.bubble(ctx, 960, 300, 190, 88, 860, 420, (t - 1.2) / 0.2, 40, null, (t - 1.2) / 1.7);   // (cut off in the middle of it)
    else { ctx.save(); ctx.fillStyle = 'rgba(6,8,20,' + (0.62 * memEase(u / 3)).toFixed(3) + ')'; ctx.fillRect(-400, -300, 2100, 1400); ctx.restore(); MEMART.wing(ctx, t, false, 'kyle');
      MEMART.bubble(ctx, 400, 190, 130, 74, 530, 270, Math.min((u - 2.6) / 0.25, (4.6 - u) / 0.4), 1, 'Kyle?'); MEMART.bubble(ctx, 385, 180, 230, 84, 530, 270, Math.min((u - 5.8) / 0.25, (8.4 - u) / 0.4), 1, 'Say something.'); }   // (he used to tell him to shut up. Nobody answers. His stays empty; the colour goes out of everything but Hale's own ship)
  },
  today: (ctx, t) => {   // the drawing is still on his panel. Then the radio
    const P = MEMART.people(), E = CREWLOOK.EX8.haleNow; INTROART.bg(ctx, '#05070f', '#05070f'); const soft = t > 8.4; E.look = 0.8 * (1 - memEase((t - 6) / 0.5)); E.mouth = soft ? 'smirk' : 'flat'; E.brow = soft ? 'soft' : 'stern';
    MEMART.cockpit(ctx, t * 0.5, 60, 20, 1160, 660, P.hale, { cx: 0.36, k: 0.96, top: '#0d1626', bot: '#05080f', glow: 'rgba(120,200,190,0.3)' });
    ctx.save(); ctx.beginPath(); ctx.rect(64, 24, 1152, 652); ctx.clip(); MEMART.doodle(ctx, 870, 500, 1.1, 0.07, true); ctx.restore();
    MEMART.bubble(ctx, 900, 190, 350, 124, 1240, 240, (t - 5.6) / 0.2, 1, 'Hale? I was just|thinking about soup.'); MEMART.bubble(ctx, 215, 300, 210, 84, 350, 350, (t - 8.6) / 0.2, 2, 'Go on, Pim.');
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
  const past = at.i < F.shots.findIndex(q => q.id === 'today'); if (past) { ctx.fillStyle = 'rgba(255,196,110,0.1)'; ctx.fillRect(P.x, P.y, P.w, P.h); }     // (the past is warm)
  const v = ctx.createRadialGradient(640, 338, 380, 640, 338, 800); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,6,0.5)'); ctx.fillStyle = v; ctx.fillRect(P.x, P.y, P.w, P.h);
  if (st.mixOn && L.mix && u < L.mix) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1 - u / L.mix; ctx.drawImage(I.snap, 0, 0); ctx.restore(); }
  if (L.lost && u >= L.lost && u < L.lost + 0.9) { ctx.fillStyle = 'rgba(255,253,246,' + Math.pow(1 - (u - L.lost) / 0.9, 1.6).toFixed(3) + ')'; ctx.fillRect(P.x, P.y, P.w, P.h); }
  const end = memFilmSecs(F), dark = Math.max(L.cut ? 1 - u / 1.1 : 0, L.id === 'gone' ? (u - (L.s - 1.2)) / 1.1 : 0, 1 - t / 1.2, (t - (end - 1.6)) / 1.4); if (dark > 0) { ctx.fillStyle = 'rgba(3,4,10,' + memC01(dark).toFixed(3) + ')'; ctx.fillRect(P.x, P.y, P.w, P.h); }
  ctx.restore(); ctx.lineWidth = P.lw; ctx.strokeStyle = K.ink; ctx.lineJoin = 'miter'; ctx.strokeRect(P.x, P.y, P.w, P.h);
  // the date, slammed on as in the intro
  const ty = u - (at.i ? 0.9 : 1); if (L.year && ty > 0) { const q = memC01(ty / 0.18), k = 1 + 0.7 * (1 - q) * (1 - q), a = memC01(ty / 0.1) * memC01((Math.min(L.s, L.cut ? 4.2 : 99) - u) / 0.4); if (a > 0) { ctx.save(); ctx.globalAlpha = a; ctx.font = '900 66px Impact,Haettenschweiler,"Arial Narrow Bold",system-ui,sans-serif'; const w = ctx.measureText(L.year).width + 54, h = 96; ctx.translate(P.x + 34 + w / 2, P.y + 34 + h / 2); ctx.rotate(-0.03); ctx.scale(k, k); ctx.fillStyle = '#c2402e'; ctx.fillRect(-w / 2 + 9, -h / 2 + 9, w, h); ctx.fillStyle = K.ink; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.lineWidth = 3; ctx.strokeStyle = K.year.col; ctx.strokeRect(-w / 2 + 6, -h / 2 + 6, w - 12, h - 12); ctx.fillStyle = K.year.col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(L.year, 0, 5); ctx.restore(); } }
  (L.lines || []).forEach(([t0, s]) => introFilmCap(ctx, s, P.x + 30, P.y + P.h - 26 - K.cap.h, memC01((u - t0) / 0.4) * memC01((L.s - u) / 0.35), 'quiet'));
  ctx.font = K.hint.font; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = 'rgba(13,13,16,0.72)'; ctx.textAlign = 'right'; ctx.fillText('Space  pause     R  again     Esc  end', 1246, 690); if (L.credit) { ctx.textAlign = 'left'; ctx.fillText(F.credit, 34, 706); }
}
if (typeof window !== 'undefined') { window.MEMFILM = MEMFILM; window.MEMART = MEMART; }
if (typeof module !== 'undefined') module.exports = { MEMFILM, memFilmAt, memFilmSecs, memFilmLevel };
