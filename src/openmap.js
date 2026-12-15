// ---------- THE OPENING'S MAP INTRO (card space-game-map-intro; Troy, 12 Dec 2026). PRIVATE: PLAY LANE ONLY, NOT FOR MAIN ----------
// Troy: "a quick intro.. of some sort, to help understand the universe.. solar system... without giving anything away", and: "yes build the map intro .. want the player to have a mental model".
// Before the opening's shot (the push in through the cruiser's window, the airlock) a new player sees, for about 15 seconds, a map of the solar system on dark space, left to right and not to scale: the Sun; Earth
// with the Moon, and Mars (THE INNERS); the asteroid belt with Ceres (THE BELT); Jupiter and Saturn with a few small moons, Uranus and Neptune fainter (THE RIM). The camera starts on Earth and draws back; each
// region's band and its name light as its line comes up. Four lines, one at a time, plain centred words low on the screen: no speaker, no box, no voice, no sound of its own. Then it dips to dark and the opening
// goes on exactly as it always did. It tells where things are, that there was a war and that there is a peace: nothing of who anyone is.
// THE WORDS are content (content/text/openmap.md, keys open.map.*): drafts until Troy has changed them. Shown only (the open. family of src/voicepack.js).
// SWITCH  CAMP.flags.openmap, OFF: the address ?openmap=1 turns it on for a try; off, the opening is exactly as it was. It works with the hook (?openhook=1) on or off: it is over before the first beat.
// WHEN    only where the opening's shot plays (the title's Campaign door, not Esc or Single Mission), and only while the save has no mission won: a new game. Never after that.
// KEYS    Enter, NumpadEnter or Space: the next line at once (the last one: the dip to dark; in the dip: over at once). Esc: the whole intro is over, the opening begins. Mashing Enter clears it in about a second.
// This file is the rules (pure: openMapNew, openMapStep, openMapKey, openMapLit, openMapCam, openMapVeil) and the picture (openMapDraw, on the opening's own canvas); the scene (src/walkopening.js) asks it in
// three lines: openMapStart in enter, openMapKey in its keys, openMapFrame in update. While the map is up the stage's clock does not run, so the shot starts from its first frame.
const OPENMAP = {
  addr: 'openmap',
  line: 3.5,                                   // s a line stays, left alone
  rise: 0.4,                                   // s the map comes up from dark at the start
  out: 0.4, back: 0.4,                         // s the dip to dark after the last line, and the opening coming up out of it
  quick: 0.25,                                 // s of the dip after Esc
  guard: 0.25,                                 // s at the start in which a key is not taken (the press that took the Campaign door)
  word: 0.35,                                  // s a line's words take to come up
  tau: 0.35,                                   // s: how fast a band lights
  y: 300,                                      // the line the planets lie on (the frame is 1280 by 720)
  // the lines: its key; what is lit while it is up (a region may light later in the line: [id, seconds]); where the camera goes in it ({ x, y, z }: the map's point at the middle of the screen, and the zoom) and in how long
  lines: [
    { key: 'open.map.1', lit: [['inners', 0]], cam: { x: 470, y: 325, z: 1.3 }, ms: 3500 },
    { key: 'open.map.2', lit: [['inners', 0], ['rim', 1.3]], cam: { x: 640, y: 360, z: 1 }, ms: 2000 },
    { key: 'open.map.3', lit: [['inners', 0], ['belt', 0], ['rim', 0]], cam: { x: 640, y: 360, z: 1 }, ms: 600 },
    { key: 'open.map.4', lit: [['inners', 0], ['belt', 0], ['rim', 0]], cam: { x: 640, y: 360, z: 1 }, ms: 600 }
  ],
  cam0: { x: 300, y: 316, z: 1.6 },            // the first frame: on Earth
  sun: { x: 70, r: 44 },
  regions: [                                   // the bands: left and right edges on the map, the name's key, its colour
    { id: 'inners', x0: 196, x1: 426, key: 'open.map.inners', col: '127,233,255' },
    { id: 'belt', x0: 446, x1: 578, key: 'open.map.belt', col: '233,184,114' },
    { id: 'rim', x0: 622, x1: 1228, key: 'open.map.rim', col: '255,150,170' }
  ],
  band: { y0: 172, y1: 428, name: 150 },
  bodies: [                                    // x on the map, radius, the name's key, the region, how faint (1: full)
    { id: 'earth', x: 250, r: 13, key: 'open.map.name.earth', in: 'inners', a: 1 },
    { id: 'mars', x: 372, r: 9.5, key: 'open.map.name.mars', in: 'inners', a: 1 },
    { id: 'ceres', x: 525, r: 4.5, key: 'open.map.name.ceres', in: 'belt', a: 1 },
    { id: 'jupiter', x: 716, r: 34, key: 'open.map.name.jupiter', in: 'rim', a: 1 },
    { id: 'saturn', x: 884, r: 26, key: 'open.map.name.saturn', in: 'rim', a: 1 },
    { id: 'uranus', x: 1046, r: 16, key: 'open.map.name.uranus', in: 'rim', a: 0.6 },
    { id: 'neptune', x: 1166, r: 15, key: 'open.map.name.neptune', in: 'rim', a: 0.55 }
  ],
  belt: { r0: 418, r1: 492, half: 0.44, n: 230 }, // the belt: a strip of small rocks round the Sun (radii from the Sun, the half angle shown, how many)
  caption: { y: 612, font: '500 25px system-ui,-apple-system,"Segoe UI",sans-serif', col: '#e8f6ff' },
  hint: { key: 'open.map.hint', font: '12px monospace', col: '#5b7a92' }, // the opening's own hint (the talk box's: src/opentalk.js)
  bg: '#02040b'
};
function openMapOn() {
  try { const m = typeof location !== 'undefined' && location && /[?&]openmap=([^&#]*)/.exec(String(location.search || '')); if (m) { const v = typeof addrSwitch === 'function' ? addrSwitch(m[1]) : null; if (v !== null) return v; } } catch (e) { /* no address: the table's */ }
  return typeof campFlag === 'function' && !!campFlag(OPENMAP.addr);
}
// is it due for this walk: the switch, the opening's own shot (not Esc on the title, not Single Mission), and a save with no mission won
function openMapDue(ctx, P) {
  if (!openMapOn() || (ctx && (ctx.openSkip || ctx.openCut))) return false;
  const won = P && P.results && typeof P.results === 'object' ? Object.keys(P.results).length : 0;
  return won === 0;
}
// ---- the clock (pure) ----
const openMapNew = () => ({ i: 0, t: 0, T: 0, phase: 'lines', o: 0, out: OPENMAP.out, how: null, over: false, from: Object.assign({}, OPENMAP.cam0), lit: { inners: 0, belt: 0, rim: 0 } });
function openMapCam(st) { // where the camera is now: from where it was when the line came up, eased to the line's own place
  const L = OPENMAP.lines[Math.min(st.i, OPENMAP.lines.length - 1)], p = Math.max(0, Math.min(1, st.phase === 'lines' ? st.t * 1000 / L.ms : 1)), k = p * p * (3 - 2 * p), f = st.from, c = L.cam;
  return { x: f.x + (c.x - f.x) * k, y: f.y + (c.y - f.y) * k, z: f.z + (c.z - f.z) * k };
}
function openMapLit(st) { // what is lit now: { inners, belt, rim } true or false
  const L = OPENMAP.lines[Math.min(st.i, OPENMAP.lines.length - 1)], out = { inners: false, belt: false, rim: false };
  L.lit.forEach(([id, at]) => { if (st.phase !== 'lines' || st.t >= at) out[id] = true; });
  return out;
}
function openMapNext(st) { // the next line; after the last, the dip to dark
  const c = openMapCam(st);
  if (st.i < OPENMAP.lines.length - 1) { st.from = c; st.i++; st.t = 0; return; }
  st.from = c; st.phase = 'out'; st.o = 0;
}
function openMapStep(st, dt) { // dt in SECONDS
  if (!st || st.over) return st;
  const d = Math.max(0, +dt || 0); st.T += d;
  if (st.phase === 'lines') { st.t += d; if (st.t >= OPENMAP.line) openMapNext(st); }
  else if (st.phase === 'out') { st.o += d; if (st.o >= st.out) { st.phase = 'back'; st.o = 0; } }
  else if (st.phase === 'back') { st.o += d; if (st.o >= OPENMAP.back) { st.over = true; if (!st.how) st.how = 'done'; } }
  const want = openMapLit(st), k = 1 - Math.exp(-d / OPENMAP.tau); Object.keys(st.lit).forEach(id => { st.lit[id] += ((want[id] ? 1 : 0) - st.lit[id]) * k; });
  return st;
}
function openMapKey(st, code) { // true when the key was the map's (every key is, while it is up: nothing under it moves)
  if (!st || st.over) return false;
  if (st.T < OPENMAP.guard) return true;
  const all = typeof walkAllKey === 'function' ? walkAllKey(code) : code === 'Escape', next = typeof walkSkipKey === 'function' ? walkSkipKey(code) : ['Enter', 'NumpadEnter', 'Space'].indexOf(code) >= 0;
  if (all) { st.how = 'skip'; if (st.phase === 'lines') { st.from = openMapCam(st); st.phase = 'out'; st.o = 0; st.out = OPENMAP.quick; } else if (st.phase === 'out') st.out = Math.min(st.out, OPENMAP.quick); return true; } // Esc: the whole intro, a quick dip
  if (next) { if (st.phase === 'lines') openMapNext(st); else if (st.phase === 'out') { st.phase = 'back'; st.o = 0; } else { st.over = true; if (!st.how) st.how = 'done'; } }
  return true;
}
// how dark the veil is (0 to 1) and what is under it: the map, or the opening's own picture coming up
function openMapVeil(st) {
  if (st.phase === 'lines') return { under: 'map', a: Math.max(0, 1 - st.T / OPENMAP.rise) };
  if (st.phase === 'out') return { under: 'map', a: Math.min(1, st.o / st.out) };
  return { under: 'stage', a: st.over ? 0 : Math.max(0, 1 - st.o / OPENMAP.back) };
}
const openMapLineA = st => (st.phase === 'lines' ? Math.max(0, Math.min(1, st.t / OPENMAP.word)) : 1); // how much of the line's words are up
// ---- the picture ----
const openMapRnd = i => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
// the whole map, on the opening's canvas (ctx; S: the stage, for its frame). vx: how much wider than the 1280 frame the window shows on each side
// o (optional; the intro film's, src/introfilm.js): { cam: its own camera, names: { region id: the name's key, or null for no name }, bare: true for no line and no hint }. Without it the map is the map intro's own
function openMapDraw(ctx, st, vx, o) {
  const M = OPENMAP, S = OPENSTAGE, A = OPENART, word = k => String(typeof uiText === 'function' ? uiText(k) : k), c = (o && o.cam) || openMapCam(st), Y = M.y, VL = -S.OX, VW = 1280 + 2 * S.OX, t = st.T;
  const mono = px => '600 ' + px + 'px ui-monospace,Menlo,monospace';
  S.tf(ctx, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = M.bg; ctx.fillRect(VL, 0, VW, 720);
  // the stars: far, they hardly move with the camera
  for (let i = 0; i < 190; i++) { const x = VL + openMapRnd(i) * VW - (c.x - 640) * 0.04, y = openMapRnd(i + 500) * 720 - (c.y - 360) * 0.04, b = openMapRnd(i + 900); ctx.fillStyle = 'rgba(' + (b > 0.8 ? '255,236,200' : '200,225,255') + ',' + (0.18 + 0.5 * b * (0.8 + 0.2 * Math.sin(t * (0.6 + b) + i))).toFixed(3) + ')'; const r = b > 0.86 ? 1.5 : 1; ctx.fillRect(x, y, r, r); }
  // under the camera: the map's own units
  S.tf(ctx, c.z, 640 - c.z * c.x, 360 - c.z * c.y);
  const sun = M.sun, B = M.band;
  // the orbits: thin arcs round the Sun, kept to the map's own strip
  ctx.save(); ctx.beginPath(); ctx.rect(-400, B.y0 - 70, 2400, B.y1 - B.y0 + 140); ctx.clip(); ctx.lineWidth = 1;
  M.bodies.forEach(b => { if (b.id === 'ceres') return; ctx.strokeStyle = 'rgba(127,200,235,' + (0.1 * b.a).toFixed(3) + ')'; ctx.beginPath(); ctx.arc(sun.x, Y, b.x - sun.x, -1.2, 1.2); ctx.stroke(); });
  ctx.restore();
  // the bands and their names
  M.regions.forEach(R => { const k = st.lit[R.id] || 0, w = R.x1 - R.x0, h = B.y1 - B.y0;
    const g = ctx.createLinearGradient(0, B.y0, 0, B.y1); g.addColorStop(0, 'rgba(' + R.col + ',' + (0.015 + 0.15 * k).toFixed(3) + ')'); g.addColorStop(0.5, 'rgba(' + R.col + ',' + (0.008 + 0.06 * k).toFixed(3) + ')'); g.addColorStop(1, 'rgba(' + R.col + ',' + (0.015 + 0.12 * k).toFixed(3) + ')');
    A.rr(ctx, R.x0, B.y0, w, h, 14); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = 'rgba(' + R.col + ',' + (0.07 + 0.4 * k).toFixed(3) + ')'; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.fillStyle = 'rgba(' + R.col + ',' + (0.1 + 0.8 * k).toFixed(3) + ')'; ctx.fillRect(R.x0 + 14, B.y0 - 1.5, 26, 3); // a short bright mark at the band's corner, as the title's rules have
    const nk = o && o.names && Object.prototype.hasOwnProperty.call(o.names, R.id) ? o.names[R.id] : R.key; if (nk) A.text(ctx, word(nk).toUpperCase(), (R.x0 + R.x1) / 2, B.name, mono(13), 'rgba(' + R.col + ',' + (0.14 + 0.86 * k).toFixed(3) + ')', 3); });
  // the belt: small rocks in a strip round the Sun
  { const G = M.belt, k = st.lit.belt || 0; for (let i = 0; i < G.n; i++) { const a = (openMapRnd(i + 40) * 2 - 1) * G.half, u = (openMapRnd(i + 300) + openMapRnd(i + 700)) / 2, r = G.r0 + (G.r1 - G.r0) * u, x = sun.x + Math.cos(a) * r, y = Y + Math.sin(a) * r, s = 0.7 + openMapRnd(i + 77) * 1.5; if (y < B.y0 + 8 || y > B.y1 - 8) continue; ctx.fillStyle = 'rgba(190,172,140,' + ((0.3 + 0.35 * k) * (0.5 + 0.5 * openMapRnd(i + 9))).toFixed(3) + ')'; ctx.fillRect(x, y, s, s); } }
  // the Sun
  A.glow(ctx, sun.x, Y, 190, 190, '#ffb050', 0.5); A.glow(ctx, sun.x, Y, 90, 90, '#ffe2a0', 0.75);
  { const g = ctx.createRadialGradient(sun.x - 8, Y - 8, 4, sun.x, Y, sun.r); g.addColorStop(0, '#fff8dc'); g.addColorStop(0.6, '#ffd070'); g.addColorStop(1, '#f09a30'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(sun.x, Y, sun.r, 0, 7); ctx.fill(); }
  A.text(ctx, word('open.map.name.sun').toUpperCase(), sun.x, Y + sun.r + 20, mono(10.5), 'rgba(255,226,170,0.8)', 2);
  // the planets (lit from the Sun's side), their few moons, their names
  const ball = (x, y, r, c0, c1, c2) => { const g = ctx.createRadialGradient(x - r * 0.45, y - r * 0.3, r * 0.1, x, y, r); g.addColorStop(0, c0); g.addColorStop(0.6, c1); g.addColorStop(1, c2); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); };
  const stripes = (x, y, r, rows) => { ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.clip(); rows.forEach(([dy, h, col]) => { ctx.fillStyle = col; ctx.fillRect(x - r, y + dy * r, 2 * r, h * r); }); ctx.restore(); };
  const moon = (x, y, r, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); };
  M.bodies.forEach(b => { const k = st.lit[b.in] || 0, x = b.x, r = b.r; ctx.save(); ctx.globalAlpha = b.a * (0.5 + 0.5 * k);
    if (b.id === 'earth') { A.glow(ctx, x, Y, r * 2.6, r * 2.6, '#4aa8ff', 0.3 * ctx.globalAlpha); ball(x, Y, r, '#bfe6ff', '#3f8fe0', '#12305e'); ctx.save(); ctx.beginPath(); ctx.arc(x, Y, r, 0, 7); ctx.clip(); ctx.fillStyle = 'rgba(96,180,120,0.75)'; [[-4, -3, 5, 3.4, 0.5], [3.5, 3, 4.2, 5.5, -0.3], [-7, 6, 3, 2, 0.2]].forEach(([dx, dy, rx, ry, rot]) => { ctx.beginPath(); ctx.ellipse(x + dx, Y + dy, rx, ry, rot, 0, 7); ctx.fill(); }); ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fillRect(x - r, Y - r, 2 * r, 2.4); ctx.fillRect(x - r, Y + r - 2, 2 * r, 2); ctx.restore(); moon(x + 23, Y - 15, 3.4, '#c9d2da'); }
    else if (b.id === 'mars') ball(x, Y, r, '#ffc09a', '#d9663a', '#5e2412');
    else if (b.id === 'ceres') ball(x, Y, r, '#e6e0d2', '#a99f8c', '#4a443a');
    else if (b.id === 'jupiter') { ball(x, Y, r, '#fff0d8', '#d9b48a', '#5e4630'); stripes(x, Y, r, [[-0.62, 0.16, 'rgba(150,96,60,0.4)'], [-0.22, 0.2, 'rgba(170,110,70,0.45)'], [0.2, 0.13, 'rgba(240,226,200,0.3)'], [0.46, 0.18, 'rgba(150,96,60,0.38)']]); [[-52, -30, 2.4], [48, -38, 2], [58, 22, 2.8], [-46, 36, 2.2]].forEach(([dx, dy, mr]) => moon(x + dx, Y + dy, mr, '#d8cfc0')); }
    else if (b.id === 'saturn') { ctx.strokeStyle = 'rgba(226,204,160,0.7)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(x, Y, r * 1.9, r * 0.5, -0.3, Math.PI * 0.98, Math.PI * 2.02); ctx.stroke(); ball(x, Y, r, '#fff2cc', '#dcc188', '#5c4a28'); stripes(x, Y, r, [[-0.3, 0.16, 'rgba(170,140,90,0.35)'], [0.25, 0.2, 'rgba(170,140,90,0.3)']]); ctx.strokeStyle = 'rgba(236,216,172,0.85)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(x, Y, r * 1.9, r * 0.5, -0.3, 0.02 * Math.PI, Math.PI * 0.98); ctx.stroke(); [[-58, 34, 3], [56, -40, 2], [70, 30, 2.2]].forEach(([dx, dy, mr]) => moon(x + dx, Y + dy, mr, '#d9d2bf')); }
    else if (b.id === 'uranus') ball(x, Y, r, '#e6ffff', '#8fd6dc', '#2c5a66');
    else ball(x, Y, r, '#cfe0ff', '#4f78e0', '#16245e');
    ctx.restore();
    A.text(ctx, word(b.key).toUpperCase(), x, Y + Math.max(r, b.id === 'saturn' ? r * 1.25 : r) + (b.id === 'jupiter' ? 30 : b.id === 'saturn' ? 26 : 18), mono(10.5), 'rgba(207,230,244,' + (b.a * (0.4 + 0.5 * k)).toFixed(3) + ')', 2); });
  // on the screen itself: the line, low and centred, and the hint
  S.tf(ctx, 1, 0, 0);
  { const sh = ctx.createLinearGradient(0, 520, 0, 720); sh.addColorStop(0, 'rgba(2,4,11,0)'); sh.addColorStop(0.45, 'rgba(2,4,11,0.82)'); sh.addColorStop(1, 'rgba(2,4,11,0.94)'); ctx.fillStyle = sh; ctx.fillRect(VL, 520, VW, 200); } // (the foot is dark under the words whatever the camera shows there)
  if (o && o.bare) return true;
  const L = M.lines[Math.min(st.i, M.lines.length - 1)], a = openMapLineA(st), C = M.caption;
  ctx.save(); ctx.globalAlpha = a; A.text(ctx, word(L.key), 640, C.y + (1 - a) * 6, C.font, C.col, 0.3); ctx.restore();
  ctx.save(); ctx.font = M.hint.font; ctx.fillStyle = M.hint.col; ctx.textAlign = 'right'; ctx.textBaseline = 'alphabetic'; ctx.fillText(word(M.hint.key), 1280 + Math.max(0, Math.min(S.OX, +vx || 0)) - 24, 720 - 22); ctx.restore();
  return true;
}
function openMapVeilDraw(ctx, a) { if (!(a > 0.002)) return; const S = OPENSTAGE; S.tf(ctx, 1, 0, 0); ctx.save(); ctx.globalAlpha = Math.min(1, a); ctx.fillStyle = OPENMAP.bg; ctx.fillRect(-S.OX, 0, 1280 + 2 * S.OX, 720); ctx.restore(); }
// ---- the scene's three lines (src/walkopening.js) ----
function openMapStart(w, O) { // enter: the map's state when it is due, or null (the opening as it was)
  let P = null; try { P = typeof campProgressLoad === 'function' ? campProgressLoad() : null; } catch (e) { P = null; }
  return openMapDue(Object.assign({ openSkip: !!(O && O.skip) }, w && w.ctx ? { openCut: !!w.ctx.openCut } : {}), P) ? openMapNew() : null;
}
// update: true while the map has the frame (the scene does nothing else: the stage's clock stands still until the opening's own picture comes up out of the dark). dt in ms
function openMapFrame(O, dt) {
  const st = O && O.map; if (!st) return false;
  openMapStep(st, Math.max(0, Math.min(100, +dt || 0)) / 1000);
  if (st.over) { O.map = null; return false; }
  const S = OPENSTAGE, m = O.m, v = openMapVeil(st);
  try {
    if (v.under === 'stage') { if (!st.bare && S.st) { st.bare = true; S.st.ui = 0; } /* (the title's name and doors do not come back for a moment: the cruiser alone comes up out of the dark) */ if (typeof openingPaint === 'function') openingPaint(m, dt); openMapVeilDraw(m.ctx, v.a); }
    else { S.vx = typeof fillOx === 'function' ? Math.max(0, +fillOx() || 0) : 0; S.build(1); openMapDraw(m.ctx, st, S.vx); openMapVeilDraw(m.ctx, v.a); }
    if (m.tex && typeof m.tex.refresh === 'function') m.tex.refresh();
  } catch (e) { O.map = null; return false; } // (a picture that cannot be drawn: no map, the opening goes on)
  return true;
}
if (typeof window !== 'undefined') window.OPENMAP = OPENMAP;
