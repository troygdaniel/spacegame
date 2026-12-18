// ---------- PIM'S MEMORY (after Mission 1): the poster, and the letter behind it. Troy, 17 Dec 2026: "its too blunt. and dull. where is pim? whats his life?" / "kinda like luke skywalker" / "do you think he'll sign it?" /
// "pim suspects - but doesnt know". PRIVATE: PLAY LANE ONLY, NOT FOR MAIN. A film for src/memoryfilm.js, which plays it; the pictures began as the storyboard in his story folder (cutscenes/pim/board.js) ----------
// What each of them knows is the film: we learn that his mother did it; Pim only suspects, because she is sorry before he has told her. His brother tells him in Mission 8. Never let Pim hear 'did'.
// THE WORDS: the hook is Troy's; the dinner and the doorway are ORCH's DRAFT until he says so. THE MUSIC: 'Starfire' rises to "the highest of the year" and stops dead on "We regret"; keep both credits on the last picture.
(() => {
const I = INTROART, C = CREWLOOK, M = MEMART, L = M.look(), E = C.EX8;
if (typeof uiText === 'undefined') window.uiText = k => ({ 'open.hook.poster.top': 'STENTON', 'open.hook.poster.foot': 'STANDS FOR US' })[k] || k;
// (their own ids: a face's look is set on its entry in EX8, and the game's Pim and Noor must not change)
const hale = M.people().hale, pim = Object.assign({}, C.BYID.pim, C.CAST8.pim, { id: 'pimFilm' }), noor = Object.assign({}, C.BYID.noor, C.CAST8.noor, { id: 'noorFilm' }); E.pimFilm = Object.assign({}, E.pim); E.noorFilm = Object.assign({}, E.noor);
E.pimT = { mouth: 'flat', brow: 'soft', eye: 'normal', ns: 0.9, es: 1, jw: 0.95, ms: 0.9, look: 0 };
const pimThen = Object.assign({}, C.BYID.pim, { id: 'pimT', hair: { style: 'wave', color: '#1b1714' }, headset: false, earpiece: false, uni: { main: '#8a9bb0', dark: '#5f7086', light: '#b3c0d0', trim: '#e8eef4', collar: 'open', cut: 'jacket' } });
E.mum = { mouth: 'flat', brow: 'soft', eye: 'normal', ns: 0.85, es: 1, jw: 0.92, ms: 0.9, look: 0 }; E.dad = { mouth: 'flat', brow: 'stern', eye: 'half', ns: 1.05, es: 1, jw: 1, ms: 0.9, look: 0 };
const fam = { main: '#5b3a6e', dark: '#3c2550', light: '#8259a0', trim: '#f0c860', collar: 'coat', cut: 'coat' };
const mum = Object.assign({}, C.BYID.president, { id: 'mum', skin: '#e6bf98', glasses: false, age: 50, lines: 1, hair: { style: 'bun', color: '#3a2a22' }, uni: fam }), dad = Object.assign({}, C.BYID.vance, { id: 'dad', skin: '#e3bb92', age: 54, lines: 2, jaw: 1, build: 1, earpiece: false, beard: 'none', hair: { style: 'side', color: '#6a625c' }, uni: fam });
const MS = {}, face = (c, p, cx, top, k, o) => { const e = E[p.id]; if (MS[p.id] == null) MS[p.id] = e.ms || 1; Object.assign(e, o || {}); e.ms = MS[p.id]; if (e.mouth === 'talk') { e.mouth = 'flat'; e.ms *= 0.5; } C.portrait(c, L, p, cx - 110 * k, top, k); };   // ('talk': the mouth drawn in small; a face speaks by going between that and flat)
const say = (c, s, x, y, tx, ty, k) => { k = k || 1.75; const R = s.split('|'), w = Math.max(...R.map(r => r.length)) * 14.5 + 70, h = R.length * 31 + 52; c.save(); c.translate(x, y); c.scale(k, k); M.bubble(c, 0, 0, w, h, (tx - x) / k, (ty - y) / k, 1, 1, s); c.restore(); };
const box = (c, x, y, w, h, f, lw) => { c.beginPath(); c.rect(x, y, w, h); c.fillStyle = f; c.fill(); c.lineWidth = lw || 5; c.strokeStyle = I.ink; c.stroke(); };
const room = c => { const g = c.createLinearGradient(0, 0, 0, 720); g.addColorStop(0, '#1c4652'); g.addColorStop(1, '#0c2028'); c.fillStyle = g; c.fillRect(-100, -60, 1480, 840); for (let i = -1; i < 8; i++) { const x = i * 190 - 20; box(c, x, 22, 190, 780, i & 1 ? '#27525e' : '#2c5a66', 5); for (let j = 0; j < 4; j++) { c.fillStyle = '#143038'; c.fillRect(x + 60, 76 + j * 15, 70, 6); } c.fillStyle = '#8fb3b6'; c.fillRect(x + 158, 330, 11, 58); } };
const home = c => { const g = c.createLinearGradient(0, 0, 0, 720); g.addColorStop(0, '#6b4a3a'); g.addColorStop(1, '#3a2420'); c.fillStyle = g; c.fillRect(-100, -60, 1480, 840); c.save(); c.beginPath(); c.arc(960, 250, 190, 0, 7); c.fillStyle = '#0c1430'; c.fill(); c.clip(); I.stars(c, 40, 5, 1); I.jupiter(c, 1010, 300, 150); c.restore(); c.beginPath(); c.arc(960, 250, 190, 0, 7); c.lineWidth = 26; c.strokeStyle = '#8a6a4c'; c.stroke(); c.lineWidth = 5; c.strokeStyle = I.ink; c.beginPath(); c.arc(960, 250, 204, 0, 7); c.stroke(); };
const poster = (c, x, y, h, r) => I.posterAt(c, x, y, h, r, 1, true);
const seal = (c, x, y, r) => { c.save(); c.beginPath(); for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12, q = i % 2 ? r : r * 0.86; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.fillStyle = '#b5382a'; c.fill(); c.lineWidth = 4; c.strokeStyle = I.ink; c.stroke(); I.burst(c, x, y, r * 0.5, 5, -Math.PI / 2, '#f0c860'); c.restore(); };
const hand = (c, x, y, a, p) => M.hand(c, x, y, a, p.skin, p.uni);
const fold = (c, x, y, k, r) => { c.save(); c.translate(x, y); c.rotate(r); c.scale(k, k); box(c, -80, -54, 160, 108, '#f2e8cf', 4); c.beginPath(); c.moveTo(-80, -54); c.lineTo(0, 14); c.lineTo(80, -54); c.stroke(); seal(c, 0, 12, 21); c.restore(); };
const pen = (c, x, y, r, k) => { c.save(); c.translate(x, y); c.rotate(r); c.scale(k || 1, k || 1); c.lineJoin = 'round'; box(c, -11, -80, 22, 120, '#22304a', 4); box(c, -13, -98, 26, 30, '#c2553a', 4); c.beginPath(); c.moveTo(-11, 40); c.lineTo(0, 68); c.lineTo(11, 40); c.closePath(); c.fillStyle = '#e9dfc4'; c.fill(); c.stroke(); c.restore(); };
E.bro = { mouth: 'smirk', brow: 'one', eye: 'half', ns: 1, es: 1, jw: 1.02, ms: 1, look: 0 };
const pal = Object.assign({}, C.BYID.noor, { id: 'pal', skin: '#b5784a', age: 18, hair: { style: 'crop', color: '#2a1a14' }, headset: false, earpiece: false, uni: { main: '#7c9a5a', dark: '#4d6636', light: '#a5bf84', trim: '#e8dcb8', collar: 'high', cut: 'jacket' } });
const bro = Object.assign({}, C.BYID.pim, { id: 'bro', age: 27, jaw: 1.02, build: 1.04, hair: { style: 'crop', color: '#1b1714' }, headset: false, earpiece: false, uni: { main: '#1f3566', dark: '#14234a', light: '#3d5c9c', trim: '#f0c860', collar: 'high', cut: 'jacket' } });
// the letter as he reads it: the line he is on is big and black; the rest is grey
const read = (c, x, y, w, h, r, rows) => { c.save(); c.translate(x, y); c.rotate(r); c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(-w / 2 + 12, -h / 2 + 14, w, h); box(c, -w / 2, -h / 2, w, h, '#f8f2e2', 5); seal(c, w / 2 - 62, -h / 2 + 58, 34); c.textAlign = 'left'; c.textBaseline = 'middle'; let yy = -h / 2 + 62; rows.forEach(([t, k], n) => { const px = k ? 62 : 37; if (k && n && !rows[n - 1][1] && rows[n - 1][0]) yy += 16; c.font = (k ? '700 ' : '400 ') + px + 'px Georgia,serif'; c.fillStyle = k ? '#161a24' : '#a89f8c'; c.fillText(t, -w / 2 + 44, yy); yy += px * 1.42; }); c.restore(); };
const table = c => { c.fillStyle = '#7a5236'; c.beginPath(); c.moveTo(-100, 600); c.lineTo(1380, 600); c.lineTo(1380, 800); c.lineTo(-100, 800); c.closePath(); c.fill(); c.lineWidth = 6; c.strokeStyle = I.ink; c.stroke(); [[210, 655], [640, 665], [1060, 655]].forEach(([x, y]) => { c.beginPath(); c.ellipse(x, y, 105, 27, 0, 0, 7); c.fillStyle = '#efe6d2'; c.fill(); c.stroke(); c.beginPath(); c.ellipse(x, y - 7, 58, 17, 0, 0, 7); c.fillStyle = '#c98a4a'; c.fill(); c.lineWidth = 4; c.stroke(); c.lineWidth = 6; }); };
const skim = (c, x, y, k, col, who) => { c.save(); c.translate(x, y); c.scale(k, k); c.fillStyle = 'rgba(230,245,255,.75)'; for (let i = 0; i < 16; i++) { c.beginPath(); c.arc(-95 - i * 15, 32 - I.rnd(i + 3) * i * 3.6, 5 + I.rnd(i + 8) * 11, 0, 7); c.fill(); } if (who) { c.save(); c.translate(-30, -116); C.portrait(c, L, who, -60, -10, 0.52); c.restore(); } c.beginPath(); c.moveTo(-100, 8); c.lineTo(60, -14); c.lineTo(130, 16); c.lineTo(60, 40); c.lineTo(-90, 38); c.closePath(); c.fillStyle = col; c.fill(); c.lineWidth = 6; c.strokeStyle = I.ink; c.stroke(); c.beginPath(); c.moveTo(-104, 52); c.lineTo(112, 52); c.lineWidth = 9; c.stroke(); c.restore(); };
const on = (t, a, b) => Math.max(0, Math.min((t - a) / 0.18, b == null ? 1 : (b - t) / 0.2, 1)), ease = (t, a, b) => memEase((t - a) / (b - a)), lerp = (a, b, u) => a + (b - a) * u;
const talk = (t, a, b, rest) => (t > a && t < b ? (Math.sin(t * 17) + Math.sin(t * 11.3) > 0 ? 'talk' : 'flat') : rest);
const speak = (c, s, x, y, tx, ty, k, a) => { if (a <= 0) return; const R = s.split('|'), w = Math.max(...R.map(r => r.length)) * 14.5 + 70, h = R.length * 31 + 52; c.save(); c.translate(x, y); c.scale(k, k); M.bubble(c, 0, 0, w, h, (tx - x) / k, (ty - y) / k, a, 1, s); c.restore(); };
const night = (c, u) => { const g = c.createLinearGradient(0, 0, 0, 720); g.addColorStop(0, '#3d4a6e'); g.addColorStop(1, '#1d2238'); c.fillStyle = g; c.fillRect(-60, -60, 1400, 840); c.fillStyle = 'rgba(8,10,20,' + (0.5 * u).toFixed(3) + ')'; c.fillRect(-60, -60, 1400, 840); };
const ice = (c, t, v) => { I.bg(c, '#0a1030', '#33406a'); I.stars(c, 90, 12, t); I.jupiter(c, 900, 240, 235); c.lineWidth = 6; c.strokeStyle = I.ink; c.fillStyle = '#b5cfde'; c.beginPath(); c.moveTo(-80, 560); for (let i = 0; i < 12; i++) c.lineTo(-80 + i * 150 - (t * v * 0.06) % 150, 520 + I.rnd(i + 5 + Math.floor(t * v * 0.06 / 150)) * 46); c.lineTo(1400, 560); c.lineTo(1400, 760); c.lineTo(-80, 760); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#d8e9f2'; c.fillRect(-80, 590, 1480, 190); c.lineWidth = 5; for (let i = 0; i < 9; i++) { const x = 1480 - ((I.rnd(i + 30) * 1700 + t * v) % 1700), y = 610 + I.rnd(i + 50) * 120; c.strokeStyle = 'rgba(150,90,70,.45)'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 130, y + 10); c.stroke(); } };
// the letter as he reads it: n says which part he is on. It comes up big and black; what he has read goes grey
const PARTS = [['Dear Pim,'], ['Your scores were', 'the highest of', 'the year.'], ['However, we must', 'consider the whole', 'picture.'], ['We regret to', 'inform you']];
const letterAt = (c, x, y, w, h, r, st) => { c.save(); c.translate(x, y); c.rotate(r); c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(-w / 2 + 12, -h / 2 + 14, w, h); box(c, -w / 2, -h / 2, w, h, '#f8f2e2', 5); seal(c, w / 2 - 62, -h / 2 + 58, 34); c.textAlign = 'left'; c.textBaseline = 'middle'; c.beginPath(); c.rect(-w / 2 + 6, -h / 2 + 6, w - 12, h - 12); c.clip(); let yy = -h / 2 + 62 - st.up; PARTS.forEach((P, n) => { const k = st.k[n], px = lerp(34, 60, k); P.forEach(s => { c.font = (k > 0.5 ? '700 ' : '400 ') + px + 'px Georgia,serif'; c.fillStyle = k > 0.5 ? '#161a24' : '#a89f8c'; c.globalAlpha = st.a[n]; c.fillText(s, -w / 2 + 44, yy); yy += px * 1.38; }); yy += 16; }); c.restore(); };
const door = (c, x, col) => box(c, x, 60, 420, 680, col, 10);

Object.assign(M.scenes, {
  ask: (c, t) => {   // he works the tape loose and asks. Noor never gets to finish: the letter drops on her line
    const off = ease(t, 4.7, 5.15), f = memC01((t - 5.15) / 0.62), fy = 420 + 235 * f * f; room(c); poster(c, 640 - 26 * off, 350 - 60 * off, 290 + 20 * off, -0.02 + 0.2 * off + (t < 4.7 ? Math.sin(t * 9) * 0.006 : 0));
    if (f > 0) fold(c, 660 + 22 * f, fy, 1.1, 0.5 * Math.sin(f * 5)); const hit = t > 5.35;
    face(c, pim, 235, 260, 1.85, { look: hit ? 0.65 : 0.8, eye: hit ? 'wide' : 'normal', mouth: hit ? 'flat' : talk(t, 1.2, 2.5, 'smile'), brow: hit ? 'soft' : 'up' }); hand(c, 505 - 70 * off, 440 - 50 * off + (t < 4.7 ? Math.sin(t * 9) * 5 : 0), -0.75, pim); pen(c, 88, 620, -0.3, 1.1);
    face(c, noor, 1045, 260, 1.85, { look: -0.8, eye: hit ? 'normal' : 'half', mouth: hit ? 'flat' : talk(t, 3.9, 5.2, t > 3.2 ? 'smirk2' : 'flat'), brow: hit ? 'level' : 'one' });
    speak(c, "Do you think|he'll sign it?", 300, 120, 245, 330, 1.45, on(t, 1.1, 5.2)); speak(c, 'If you have to...', 985, 122, 1045, 330, 1.4, on(t, 3.8, 6.4));
  },
  found: (c, t) => {   // nobody says anything. Noor looks at it, then at him, and lets it be
    room(c); c.fillStyle = 'rgba(4,12,18,' + (0.5 * ease(t, 0, 1.5)).toFixed(3) + ')'; c.fillRect(-60, -60, 1400, 840); fold(c, 655, 590, 1.5, 0.12); face(c, pim, 270, 150, 2.2, { look: 0.6, eye: t > 2.6 ? 'half' : 'wide', mouth: 'flat', brow: 'soft' }); face(c, noor, 1040, 190, 2.0, { look: -0.8, eye: 'normal', mouth: 'flat', brow: t > 2 ? 'soft' : 'level' });
  },
  race: (c, t) => {   // he starts behind, and he is not behind for long
    ice(c, t, 900); const p = ease(t, 0.8, 5.2), bob = k => Math.sin(t * 13 + k) * 4; skim(c, lerp(700, 250, p), 585 + bob(1), 0.95, '#7c9a5a', pal); E.pimT.look = 0.7; E.pimT.eye = 'normal'; E.pimT.brow = 'up'; E.pimT.mouth = t > 2.6 ? 'grin' : 'smile'; skim(c, lerp(230, 860, p), 618 + bob(0), 1.5, '#e0662e', pimThen);
  },
  fleet: (c, t) => {   // winning, and he stops to look up. The friend goes by
    I.bg(c, '#0a1030', '#33406a'); I.stars(c, 110, 12, t); I.jupiter(c, 240, 640, 300); for (let i = 0; i < 6; i++) I.warship(c, 400 + i * 165 + t * (22 - i * 2), 290 - i * 42 + (i % 2) * 64, 1.15 - i * 0.12, 1, '#9fb8dc', '#4d6a9a', t, i);
    face(c, pimThen, 330, 320, 2.1, { look: 0.8, eye: 'wide', mouth: t > 2 ? 'smile' : 'flat', brow: 'up' }); c.fillStyle = '#d8e9f2'; c.fillRect(-60, 700, 1400, 90); const u = (t - 2.9) / 1.1; if (u > 0 && u < 1) skim(c, lerp(-200, 1560, u), 640, 1.2, '#7c9a5a', pal);
    speak(c, "Pim! You're late|for dinner!", 960, 575, 1300, 690, 1.4, on(t, 5.2, 8.1));
  },
  dinner: (c, t) => {
    home(c); const his = t > 4.4; face(c, dad, 210, 235, 1.75, { look: his ? 0.8 : 0.5, eye: t > 6.4 ? 'half' : 'normal', mouth: 'flat', brow: 'soft' }); face(c, mum, 630, 190, 1.95, { look: 0.8, eye: 'half', mouth: talk(t, 0.9, 2.9, 'flat'), brow: 'level' }); face(c, pimThen, 1080, 235, 1.8, { look: his && t < 7.4 ? -0.8 : 0.1, eye: 'normal', mouth: talk(t, 4.5, 6.4, 'flat'), brow: his ? 'up' : 'soft' }); table(c);
    speak(c, "I've found you a post.|It has a window.", 370, 115, 620, 260, 1.4, on(t, 0.8, 8.6)); speak(c, "I've been looking out of|windows my whole life.", 985, 115, 1080, 290, 1.25, on(t, 4.4, 8.6));
  },
  mail: (c, t) => {   // the uniform first; then the letter comes up
    home(c); door(c, 60, '#e8c88a'); const up = ease(t, 0.5, 1.1); face(c, bro, 270, 165, 2.15, { look: 0.8, eye: 'half', mouth: talk(t, 1.2, 3.8, 'smirk'), brow: 'one' }); fold(c, 520, 520 + 230 * (1 - up), 1.25, -0.15 + Math.sin(t * 3) * 0.03); face(c, mum, 950, 260, 1.9, { look: -0.85, eye: 'half', mouth: talk(t, 5, 6.3, 'flat'), brow: 'stern' }); table(c);
    speak(c, 'Fleet mail. For the second|best pilot in the family.', 610, 105, 330, 250, 1.35, on(t, 1.1, 8)); speak(c, 'You wore that|to my table?', 1110, 230, 1010, 370, 1.2, on(t, 4.9, 8));
  },
  letter: (c, t, S) => {   // at his speed. What he hopes for, then "however", then the sentence that does not need its end
    const a = ease(t, 4.9, 5.6), b = ease(t, S.hush - 0.3, S.hush + 0.15), one = ease(t, 0.7, 1.2); night(c, 0.35 * a + 0.65 * b); poster(c, 200, 150, 190, -0.03);
    face(c, pimThen, 270, 250, 2.0, { look: 0.8, eye: b > 0.5 ? (t > S.hush + 2 ? 'half' : 'normal') : 'wide', mouth: a > 0.5 ? 'flat' : t > 1.9 ? 'grin' : 'smile', brow: a > 0.5 ? 'soft' : 'up' });
    letterAt(c, 850, 365, 740, 560, 0.02, { up: 205 * b, k: [0, one * (1 - a), a * (1 - b), b], a: [1, one, a, b] });
  },
  sorry: (c, t) => {   // he has not told her. That is how he comes to suspect, and nobody points at it
    home(c); door(c, 800, '#4a5578'); fold(c, 1135, 520, 0.95, -0.5); const c2 = t > 3.9; face(c, mum, 300, 245, 1.95, { look: t > 6.3 ? -0.5 : 0.8, eye: t > 6.3 ? 'half' : 'normal', mouth: talk(t, 1.1, 2.3, 'flat'), brow: 'soft' }); face(c, pimThen, 1000, 200, 2.1, { look: -0.8, eye: c2 ? 'normal' : 'half', mouth: talk(t, 4.3, 5.6, 'flat'), brow: t > 3.1 ? 'one' : 'soft' }); table(c);
    speak(c, "I'm so sorry,|darling.", 330, 100, 300, 270, 1.4, on(t, 1, 8)); speak(c, "I haven't told you|what it says.", 830, 135, 960, 260, 1.3, on(t, 4.2, 8));
  },
  did: (c, t) => {   // Pim has gone. He must never hear this
    home(c); face(c, bro, 300, 130, 2.15, { look: 0.8, eye: 'normal', mouth: talk(t, 1, 1.9, 'flat'), brow: 'stern' }); face(c, mum, 930, 215, 2.0, { look: t > 3.4 ? -0.6 : 0.8, eye: 'half', mouth: talk(t, 3.8, 5.2, 'flat'), brow: 'level' }); table(c);
    speak(c, 'What did you do?', 380, 85, 310, 240, 1.45, on(t, 0.9, 7.6)); speak(c, "What I couldn't|do for you.", 960, 100, 930, 260, 1.4, on(t, 3.7, 7.6));
  },
  hide: (c, t) => { const u = ease(t, 0.8, 3.2); night(c, 1); fold(c, lerp(900, 690, u), lerp(540, 440, u), 1.7, 0.2); poster(c, 560, 300, 470, -0.03); if (u < 1 || t < 4.2) { const back = ease(t, 3.3, 4.1); hand(c, lerp(1005, 905, u) + 300 * back, lerp(610, 550, u) + 200 * back, -2.5, pimThen); } },
  caught: (c, t) => {   // the poster, the pen, the letter, all in his hands. Hale looks at each, and talks about the wall
    room(c); face(c, pim, 330, 280, 1.8, { look: 0.7, eye: 'wide', mouth: 'flat', brow: 'soft' }); poster(c, 420, 620, 230, 0.06); fold(c, 235, 640, 0.95, -0.2); pen(c, 600, 610, 0.5, 1.15); face(c, hale, 1000, 190, 2.25, { look: -0.8, eye: t > 3.4 && t < 4.4 ? 'normal' : 'half', mouth: talk(t, 5, 6.9, 'flat'), brow: t > 3.6 ? 'soft' : 'stern' });
    speak(c, 'Put it back.|It covers the dent.', 700, 130, 950, 250, 1.4, on(t, 4.9));
  },
  back: (c, t) => { room(c); c.save(); c.translate(872, 486); c.rotate(0.34); fold(c, 0, 0, 0.8, 0); c.restore(); poster(c, 560, 330, 470, 0.03 * (1 - ease(t, 0.4, 0.9))); const u = ease(t, 2.2, 2.8), v = ease(t, 4.6, 5.2); face(c, hale, 1075, 330, 1.7, { look: lerp(-0.8, 0.6, v), eye: 'half', mouth: 'flat', brow: u > 0.5 ? 'soft' : 'stern' }); }
});
MEMFILM.films.pim = {
  title: 'THE LETTER', card: "PIM'S MEMORY", credit: "Music: 'Starfire' and 'Decoherence' by Scott Buckley. CC BY 4.0, scottbuckley.com.au", hum: { to: 5.15 }, paper: [5.72],
  music: [{ file: 'music/starfire-hope.mp3', from: 56, at: 12.6, to: 54.2, level: 0.42, up: 1.2, down: 0.03 }, { file: 'music/decoherence-sad.mp3', from: 0, at: 74.6, to: 98, level: 0.36, up: 2.5, down: 2.2 }],   // (to 54.2: the letter's hush)
  shots: [
    { id: 'ask', s: 7.5, now: true, cam: [[640, 360, 0.9], [644, 356, 0.94]] },
    { id: 'found', s: 5, now: true, mix: 0.5, out: true, cam: [[640, 360, 0.9], [646, 400, 1.1]] },
    { id: 'race', s: 7, cut: true, year: '4 YEARS AGO', place: 'EUROPA, A MOON OF JUPITER', cam: [[640, 360, 0.9], [648, 356, 0.94]] },
    { id: 'fleet', s: 8.5, mix: 0.6, cam: [[640, 360, 0.9], [648, 356, 0.94]] },
    { id: 'dinner', s: 9, mix: 0.6, cam: [[640, 360, 0.9], [640, 356, 0.94]] },
    { id: 'mail', s: 8.5, mix: 0.5, cam: [[640, 360, 0.9], [640, 356, 0.94]] },
    { id: 'letter', s: 12.5, mix: 0.6, hush: 8.7, cam: [[640, 360, 0.9], [664, 356, 0.94]] },
    { id: 'sorry', s: 8.5, mix: 0.8, cam: [[640, 360, 0.9], [644, 356, 0.94]] },
    { id: 'did', s: 8.1, mix: 0.6, cam: [[640, 360, 0.9], [648, 356, 0.94]] },
    { id: 'hide', s: 6.5, mix: 0.6, out: true, cam: [[640, 360, 0.92], [600, 350, 1.08]] },
    { id: 'caught', s: 9, cut: true, year: 'TODAY', cam: [[640, 360, 0.9], [652, 356, 0.94]] },
    { id: 'back', s: 8, mix: 0.8, credit: true, cam: [[640, 360, 0.9], [660, 356, 0.94]] }
  ]
};
})();
