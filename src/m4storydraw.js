// ---------- MISSION 4's PICTURES (src/m4story.js has the rules; rough art for a try-out, 16 Dec 2026). PLAY LANE ONLY ----------
// m4storyFrame(scene, dt)  from the Campaign scene's update: in Mission 4 of the story, and in no other battle, it draws Uranus lying on its side, the moon that comes round from behind it with its forty domes (each goes dark when the rules say so: m4Dome),
// the red searchlights, the lane's lights, the docks with their ore ships and people, the power station, the guns on the way out and the rings of their shots, the visitors' ship as it passes over, the count of the challenge, and the mark of where to go with Hale's
// own distance to it (always on the screen: at its edge when the place is off it). Mission 3's painter's tools are used as they are (src/m3storydraw.js: the canvas, the ore ship, the mark).
// Pictures only: nothing here is read by the rules, and nothing is drawn on the cruiser. Every picture is painted on a canvas once.
const M4DRAW = {
  depth: { moon: 1.1, shade: 1.12, dome: 1.15, lit: 1.16, build: 1.2, uranus: 1.3, lane: 2.3, beam: 2.4, gun: 2.5, ore: 2.6, shot: 4.5, shadow: 79, visit: 80, marks: 96 },
  color: { goal: 0xffd37a, power: 0xff8fa8, run: 0xffb454, red: 0xff3b30, lane: 0xbfe9ff, dome: 0xffe2a8 },
  rim: [[-5900, -1750], [-6900, -1950], [-7900, -1500], [-8200, -300], [-7700, 900], [-6700, 1250], [-5700, 950], [-5000, 600], [-5100, -1400]],   // the searchlights about the place of the challenge
  ore: 62, oreWay: [[980, 700], [1600, 820], [3400, 1180]]
};
const m4Grad = (x, a, b, stops) => { const g = x.createLinearGradient(a[0], a[1], b[0], b[1]); stops.forEach(s => g.addColorStop(s[0], s[1])); return g; };
const m4Disc = (x, cx, cy, r, f) => { x.fillStyle = f; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); };
function m4drawUranus(scene) { // pale, its bands upright because it lies on its side, a thin ring standing on end
  return m3drawCanvas(scene, 'm4uranus', 1200, 1200, x => {
    const c = 600, r = 470; x.save(); x.beginPath(); x.arc(c, c, r, 0, 7); x.clip(); x.fillStyle = m4Grad(x, [c - r, 0], [c + r, 0], [[0, '#cfeeee'], [0.35, '#a9dcde'], [0.6, '#8cc8ce'], [1, '#5f9aa6']]); x.fillRect(0, 0, 1200, 1200);
    const k = m1rocksRng(71); for (let i = 0; i < 26; i++) { x.fillStyle = k() < 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(30,80,92,0.06)'; x.fillRect(c - r + k() * 2 * r, 0, 14 + k() * 60, 1200); }
    const g = x.createRadialGradient(c - 190, c - 250, 60, c, c, r * 1.02); g.addColorStop(0, 'rgba(255,255,255,0.28)'); g.addColorStop(0.5, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,14,22,0.82)'); x.fillStyle = g; x.fillRect(0, 0, 1200, 1200); x.restore();
    x.strokeStyle = 'rgba(190,225,230,0.34)'; [[96, 580, 4], [84, 552, 2], [106, 596, 2]].forEach(q => { x.lineWidth = q[2]; x.beginPath(); x.ellipse(c, c, q[0], q[1], 0.1, -Math.PI / 2, Math.PI / 2); x.stroke(); });
  });
}
function m4drawMoon(scene) { // a small grey world, plated over in places: seams and long straight roads between the domes
  return m3drawCanvas(scene, 'm4moon', 1500, 1500, x => {
    const c = 750, r = 735, S = r / M4STORY.moon.r, k = m1rocksRng(44); x.save(); x.beginPath(); x.arc(c, c, r, 0, 7); x.clip(); x.fillStyle = m4Grad(x, [0, 0], [1500, 1500], [[0, '#6d7177'], [0.5, '#44484f'], [1, '#1d2026']]); x.fillRect(0, 0, 1500, 1500);
    for (let i = 0; i < 90; i++) { const a = k() * 6.283, d = Math.sqrt(k()) * r, q = 8 + k() * k() * 80, X = c + Math.cos(a) * d, Y = c + Math.sin(a) * d; m4Disc(x, X + q * 0.1, Y + q * 0.1, q, 'rgba(255,255,255,0.05)'); m4Disc(x, X, Y, q * 0.92, 'rgba(8,10,14,0.26)'); }
    for (let i = 0; i < 46; i++) { const w = 60 + k() * 150, h = 40 + k() * 110, X = c + (k() - 0.5) * 2 * r, Y = c + (k() - 0.5) * 2 * r; x.fillStyle = 'rgba(96,104,116,0.5)'; x.fillRect(X, Y, w, h); x.strokeStyle = 'rgba(8,10,14,0.55)'; x.lineWidth = 3; x.strokeRect(X, Y, w, h); }
    x.strokeStyle = 'rgba(18,21,27,0.9)'; x.lineWidth = 7; const P = M4STORY.power; M4STORY.domes.forEach((d, i) => { const o = i % 3 ? M4STORY.domes[(i * 7 + 3) % 40] : P; x.beginPath(); x.moveTo(c + d[0] * S, c + d[1] * S); x.lineTo(c + o[0] * S, c + d[1] * S); x.lineTo(c + o[0] * S, c + o[1] * S); x.stroke(); });
    const g = x.createRadialGradient(c - 260, c - 320, 100, c, c, r); g.addColorStop(0, 'rgba(255,255,255,0.1)'); g.addColorStop(0.6, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,4,0.75)'); x.fillStyle = g; x.fillRect(0, 0, 1500, 1500); x.restore();
  });
}
function m4drawDome(scene, v, lit) { // v 0: the one with the playground; 1 to 3: houses, gardens, towers. lit: the light inside (drawn over the dark one)
  return m3drawCanvas(scene, 'm4dome-' + v + (lit ? 'l' : 'd'), 200, 200, x => {
    const c = 100, r = 84, k = m1rocksRng(900 + v * 17); if (lit) { const h = x.createRadialGradient(c, c, r * 0.8, c, c, 99); h.addColorStop(0, 'rgba(255,214,140,0.4)'); h.addColorStop(1, 'rgba(255,214,140,0)'); x.fillStyle = h; x.fillRect(0, 0, 200, 200); }
    m4Disc(x, c, c, r, lit ? '#8a7448' : '#14181e'); x.save(); x.beginPath(); x.arc(c, c, r - 5, 0, 7); x.clip(); const ink = lit ? ['#f3d596', '#c99f58', '#7fa05c', '#ffe9bd'] : ['#1e242c', '#191e25', '#161c1c', '#232a33'];
    for (let i = 0; i < 26; i++) { const a = k() * 6.283, d = 18 + k() * 62, w = 7 + k() * 13; if (!v && d < 46) continue; x.fillStyle = ink[(k() * 3) | 0]; x.fillRect(c + Math.cos(a) * d - w / 2, c + Math.sin(a) * d - w / 2, w, 6 + k() * 12); }
    if (!v) { m4Disc(x, c, c, 38, lit ? '#7fa05c' : '#161c1c'); x.strokeStyle = lit ? '#5a3a22' : '#2a323c'; x.lineWidth = 3; const ln = (...p) => { x.beginPath(); p.forEach((q, i) => (i ? x.lineTo(c + q[0], c + q[1]) : x.moveTo(c + q[0], c + q[1]))); x.stroke(); }; ln([-28, 8], [-22, -16], [2, -16], [8, 8]); ln([-16, -16], [-18, 4]); ln([-4, -16], [-1, 4]); ln([14, 14], [14, -10], [20, -10], [34, 16]); x.beginPath(); x.arc(c - 6, c + 22, 8, 0, 7); x.stroke(); }   // two swings, a slide, a roundabout
    x.restore(); x.strokeStyle = lit ? 'rgba(255,244,214,0.75)' : 'rgba(120,134,150,0.4)'; x.lineWidth = 4; x.beginPath(); x.arc(c, c, r, 0, 7); x.stroke(); x.lineWidth = 1.5; [0.5, 1.5, 2.6].forEach(a => { x.beginPath(); x.ellipse(c, c, r, r * 0.35, a, 0, 7); x.stroke(); });
  });
}
function m4drawDocks(scene) { return m3drawCanvas(scene, 'm4docks', 900, 520, x => { // a long plated quay, six bays, cranes, piles of ore
  const k = m1rocksRng(12); x.fillStyle = m4Grad(x, [0, 0], [900, 520], [[0, '#6b747d'], [1, '#262c33']]); x.fillRect(40, 150, 820, 230); x.strokeStyle = '#0b0e12'; x.lineWidth = 5; x.strokeRect(40, 150, 820, 230);
  for (let i = 0; i < 6; i++) { const X = 70 + i * 132; x.fillStyle = '#10141a'; x.fillRect(X, 46, 96, 104); x.fillRect(X, 380, 96, 96); x.fillStyle = '#ffd58c'; x.fillRect(X + 4, 142, 88, 5); x.fillRect(X + 4, 383, 88, 5); x.fillStyle = '#8a939c'; x.fillRect(X + 40, 196, 10, 120); x.fillRect(X + 40, 196, 64, 8); for (let j = 0; j < 14; j++) m4Disc(x, X + 16 + k() * 70, 330 + k() * 34, 4 + k() * 7, ['#c98b3f', '#e0ab5c', '#8c5c28'][(k() * 3) | 0]); }
}); }
function m4drawPower(scene) { return m3drawCanvas(scene, 'm4power', 320, 320, x => { // the power station: four stacks round a core
  const c = 160; x.fillStyle = m4Grad(x, [40, 40], [280, 280], [[0, '#7c8790'], [1, '#232a31']]); x.fillRect(56, 56, 208, 208); x.strokeStyle = '#090c10'; x.lineWidth = 6; x.strokeRect(56, 56, 208, 208); [[70, 70], [250, 70], [70, 250], [250, 250]].forEach(p => { m4Disc(x, p[0], p[1], 34, '#39434c'); m4Disc(x, p[0], p[1], 20, '#0c1014'); }); m4Disc(x, c, c, 52, '#151b21');
}); }
function m4drawGun(scene, part) { return m3drawCanvas(scene, 'm4gun-' + part, 160, 160, x => { // a gun on a rock: its base, and its barrels (pointing right)
  if (part) { x.fillStyle = m4Grad(x, [60, 60], [100, 100], [[0, '#98a2ab'], [1, '#39424b']]); x.strokeStyle = '#080b0f'; x.lineWidth = 3; [[66, 62], [66, 86]].forEach(q => { x.fillRect(q[0], q[1], 88, 12); x.strokeRect(q[0], q[1], 88, 12); }); m4Disc(x, 80, 80, 26, '#5a646e'); x.stroke(); return; }
  x.beginPath(); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, d = 62 + (i * 37 % 14); x[i ? 'lineTo' : 'moveTo'](80 + Math.cos(a) * d, 80 + Math.sin(a) * d); } x.closePath(); x.fillStyle = m4Grad(x, [20, 20], [140, 140], [[0, '#6e7278'], [1, '#1c1f25']]); x.fill(); m4Disc(x, 80, 80, 40, '#2b333b');
}); }
function m4drawVisitors(scene) { return m3drawCanvas(scene, 'm4visit', 2048, 512, x => { // the visitors' ship from above: one long blind hull, plate on plate, no window anywhere, nothing lit
  const k = m1rocksRng(3), P = [[2040, 256], [1900, 150], [1560, 60], [700, 24], [180, 60], [20, 150], [8, 256], [20, 362], [180, 452], [700, 488], [1560, 452], [1900, 362]]; x.beginPath(); P.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]))); x.closePath(); x.fillStyle = m4Grad(x, [0, 0], [0, 512], [[0, '#4a515b'], [0.45, '#2b3038'], [1, '#101318']]); x.fill(); x.save(); x.clip();
  for (let i = 0; i < 230; i++) { const w = 40 + k() * 190, h = 18 + k() * 62, X = k() * 2048, Y = k() * 512; x.fillStyle = ['rgba(88,97,110,0.3)', 'rgba(12,14,19,0.34)', 'rgba(60,67,78,0.35)'][(k() * 3) | 0]; x.fillRect(X, Y, w, h); x.strokeStyle = 'rgba(4,5,8,0.5)'; x.lineWidth = 2; x.strokeRect(X, Y, w, h); }
  x.fillStyle = 'rgba(5,6,9,0.85)'; x.fillRect(120, 246, 1780, 20); for (let i = 0; i < 9; i++) x.fillRect(220 + i * 190, 90, 12, 332); x.restore(); x.strokeStyle = '#05070a'; x.lineWidth = 8; x.stroke();
}); }
function m4drawBuild(scene, C) {
  const D = M4DRAW.depth, T = C.m1.T, K = M4STORY, V = { C, t: 0, txt: [], dome: [], gun: [], ore: [], say: null, out: 0, all: [] }, im = (key, depth) => { if (!key) return null; const o = scene.add.image(0, 0, key).setDepth(depth); V.all.push(o); return o; }, gr = depth => { const o = scene.add.graphics().setDepth(depth); V.all.push(o); return o; };
  V.uranus = im(m4drawUranus(scene), D.uranus); if (V.uranus) V.uranus.setPosition(T.x + K.uranus.at[0], T.y + K.uranus.at[1]).setScale(K.uranus.r / 470);
  V.moon = im(m4drawMoon(scene), D.moon); if (V.moon) V.moon.setScale(K.moon.r / 735); V.shade = gr(D.shade);
  K.domes.forEach((d, i) => { const v = i ? 1 + i % 3 : 0, a = im(m4drawDome(scene, v, false), D.dome), b = im(m4drawDome(scene, v, true), D.lit); [a, b].forEach(o => { if (o) o.setScale(d[2] / 84).setRotation(i ? i * 1.3 : 0.1); }); V.dome.push({ a, b, d }); });
  V.docks = im(m4drawDocks(scene), D.build); V.power = im(m4drawPower(scene), D.build); if (V.docks) V.docks.setScale(1.15); if (V.power) V.power.setScale(0.95);
  for (let i = 0; i < K.guns.n; i++) { const g = m4Gun(i), a = im(m4drawGun(scene, 0), D.gun), b = im(m4drawGun(scene, 1), D.gun + 0.02); [a, b].forEach(o => { if (o) o.setPosition(T.x + g.x, T.y + g.y); }); V.gun.push({ a, b, g, rot: Math.atan2(-g.y, -g.x) }); }
  const ok = m3drawOre(scene); for (let i = 0; i < 5; i++) V.ore.push(im(ok, D.ore));
  V.lane = gr(D.lane); V.beam = gr(D.beam); V.shot = gr(D.shot); V.mk = gr(D.marks).setScrollFactor(0); const vk = m4drawVisitors(scene); V.vsh = im(vk, D.shadow); V.vis = im(vk, D.visit); [V.vsh, V.vis].forEach(o => { if (o) o.setScale(K.visit.len / 2048, K.visit.wide / 512).setVisible(false); }); if (V.vsh) V.vsh.setTint(0x000000).setAlpha(0.45);
  V.num = scene.add.text(W / 2, 190, '', uiFont(92, '#ff5c50', { fontStyle: 'bold', stroke: '#02060d', strokeThickness: 8 })).setOrigin(0.5).setScrollFactor(0).setDepth(D.marks).setVisible(false); V.all.push(V.num);
  return V;
}
// a searchlight fades out along its way: five lengths of it over one another, each with a round end (one length had a hard square edge where it stopped)
function m4drawBeam(g, x, y, a, reach, half, col, k) { [1, 0.6, 0.3].forEach(w => [0.3, 0.5, 0.68, 0.84, 1].forEach(l => { g.fillStyle(col, 0.026 * k); g.slice(x, y, reach * l, a - half * w, a + half * w, false); g.fillPath(); })); }
function m4drawMark(scene, V, i, p, name, col, h) { const d = m3D(p, h); m3drawMark(scene, V, i, p, name, col, true, d); const t = V.txt[i]; if (t && !/ km$/.test(String(t.text))) t.setText(name + '  ' + campKmText(d) + ' km'); }   // (its distance is told when it is on the screen too)
function m4storyFrame(scene, dt) {
  const C = scene && scene.camp; if (!C || !C.m1 || C.m1.m4 !== true || !scene.hud || !scene.add || !scene.textures || !scene.cameras) return; let V = scene.hud.m4; if (!V || V.C !== C) { if (V) m4drawDrop(V); V = scene.hud.m4 = m4drawBuild(scene, C); }
  const M = C.m1, T = M.T, K = M4STORY, D = M4DRAW, main = scene.cameras.main, z = main && main.zoom > 0 ? main.zoom : 1, ms = Math.max(0, Math.min(100, +dt || 0)), t = C.t / 1000, h = m3storyHale(C), snd = k => { if (typeof sfx === 'function') sfx(k); }; V.t += ms / 1000;
  // the moon, and everything that stands on it
  const q = m4Moon(C), on = (o, p) => { if (o) o.setPosition(q.x + p[0], q.y + p[1]); }; on(V.moon, [0, 0]); on(V.docks, K.docks); on(V.power, K.power); let out = 0;
  V.dome.forEach((e, i) => { on(e.a, e.d); on(e.b, e.d); const k = m4Dome(C, i) * (M.f.rise ? Math.max(0, Math.min(1, q.k * 2.6 - 0.5 - i / 40)) : 0); if (M.darkAt && k === 0) out++; if (e.b) e.b.setAlpha(k).setVisible(k > 0); });
  if (M.darkAt && !V.dark) { V.dark = true; snd('shieldDown'); } if (out > V.out) { V.out = out; snd('cruiseOff'); }                                  // (one low fall for each dome)
  V.shade.clear(); if (out) V.shade.fillStyle(0x000004, 0.5 * out / 40).fillCircle(q.x, q.y, K.moon.r);
  // the lane's lights, running in; the station's core; the people on the quay
  const g = V.lane; g.clear(); const L = m4Len('lane'), lane = M.f.letin && !M.darkAt; if (lane) for (let s = 0, i = 0; s < L; s += 380, i++) { const p = m3Line(K.lane, s), lit = 0.35 + 0.65 * Math.max(0, Math.sin(t * 3 - i * 0.7)), r = Math.max(9, 4 / z); [-1, 1].forEach(d => { const x = T.x + p.x - Math.sin(p.rot) * 150 * d, y = T.y + p.y + Math.cos(p.rot) * 150 * d; g.fillStyle(D.color.lane, 0.14 * lit).fillCircle(x, y, r * 4).fillStyle(D.color.lane, 0.4 + 0.6 * lit).fillCircle(x, y, r); }); }
  const sp = M.station && scene.sp && scene.sp[M.station]; if (sp && sp.setAlpha) sp.setAlpha(0);                                                       // (the station's own picture is drawn here, not the tower it is in the rules)
  const px = q.x + K.power[0], py = q.y + K.power[1], st = M.station && C.by[M.station], dead = !!M.darkAt; if (!dead) { const b = 0.75 + 0.25 * Math.sin(t * 5); g.fillStyle(0x8fe9ff, 0.2 * b).fillCircle(px, py, 120).fillStyle(0xd8fbff, b).fillCircle(px, py, 34); if (st && st.hp > 0 && M.f.guns) g.lineStyle(4, D.color.power, 0.8).strokeCircle(px, py, 150); }
  if (!dead) for (let i = 0; i < 26; i++) { const a = Math.sin(t * 0.12 + i * 2.1), x = q.x + K.docks[0] - 440 + i * 35, y = q.y + K.docks[1] - 60 + (i % 4) * 34; g.fillStyle(i % 5 ? 0xd9e6ee : 0xffb454, 0.9).fillCircle(x + a * 46, y, 5); }
  const way = D.oreWay, wl = m3Len(way); V.ore.forEach((o, i) => { if (!o) return; const s = (t * 46 + i * wl / 5) % wl, p = m3Line(way, s), k = dead ? 0 : Math.min(1, s / 160, (wl - s) / 260); o.setVisible(k > 0).setAlpha(k).setPosition(q.x + p.x, q.y + p.y).setRotation(p.rot + Math.PI / 2).setScale(D.ore / 90); });
  // the searchlights: the drift's, then every one of them on him
  const b = V.beam; b.clear(); const red = D.color.red, all = M.f.lights && !M.f.letin; if (!V.siren && M.f.lights) { V.siren = true; snd('siren'); }
  if (M.ph === 'drift' || M.act === 'm4rise' || M.ph === 'moon') for (let i = 0; i < K.lights.n; i++) { const l = m4Light(C, i), x = T.x + l.x, y = T.y + l.y, k = M.litBy === i && M.litAt && C.t - M.litAt < 2600 ? 2.2 : 1; m4drawBeam(b, x, y, l.a, K.lights.reach, K.lights.half, red, k); b.fillStyle(0x2a3038, 1).fillCircle(x, y, 34).fillStyle(red, 1).fillCircle(x, y, 15); }
  if (M.ph === 'moon' || M.act === 'm4hail') D.rim.forEach((p, i) => { const x = T.x + p[0], y = T.y + p[1], rest = Math.atan2(-p[1] - 350, -6800 - p[0]) + 1.1 * Math.sin(t * 0.7 + i * 2), k = all ? Math.min(1, (C.t - M.f.lights) / 450) : 0, want = Math.atan2(h.y - y, h.x - x), a = rest + campWrap(want - rest) * k; if (!M.f.letin) m4drawBeam(b, x, y, a, 2300, 0.1, red, 1 + k); b.fillStyle(0x2a3038, 1).fillCircle(x, y, 40).fillStyle(M.f.letin ? 0x7dffb0 : red, 1).fillCircle(x, y, 17); });
  // the guns and their shots
  V.gun.forEach((e, i) => { const live = m4GunOn(C, i), gx = T.x + e.g.x, gy = T.y + e.g.y, s = live && M.shots.filter(v => !v.done && v.from[0] === e.g.x && v.from[1] === e.g.y).pop(), want = s ? Math.atan2(s.y - gy, s.x - gx) : live && m3D(h, { x: gx, y: gy }) < K.guns.reach ? Math.atan2(h.y - gy, h.x - gx) : e.rot; e.rot += campWrap(want - e.rot) * Math.min(1, ms / 180); if (e.b) e.b.setRotation(e.rot).setTint(live || !M.f.guns ? 0xffffff : 0x55595f); if (e.was && !live && !dead) snd('cruiseOff'); e.was = live; if (live) b.fillStyle(red, 0.22 + 0.12 * Math.sin(t * 6 + i)).fillCircle(gx, gy, 70).fillStyle(red, 1).fillCircle(gx, gy, Math.max(11, 4 / z)); });
  const f = V.shot; f.clear(); M.shots.forEach(s => {
    if (s.done) { const k = 1 - (C.t - s.done) / 350; f.fillStyle(0xffd27a, 0.6 * k).fillCircle(s.x, s.y, s.r * (1.1 - 0.4 * k)); f.lineStyle(Math.max(6, 4 / z), 0xff8a5c, k).lineBetween(T.x + s.from[0], T.y + s.from[1], s.x, s.y); return; }
    const k = Math.max(0, Math.min(1, (C.t - s.born) / (s.at - s.born))); f.lineStyle(Math.max(2, 1.2 / z), red, 0.16 + 0.3 * k).lineBetween(T.x + s.from[0], T.y + s.from[1], s.x, s.y); f.fillStyle(red, 0.08 + 0.2 * k).fillCircle(s.x, s.y, s.r); f.lineStyle(Math.max(4, 2.4 / z), red, 0.95).strokeCircle(s.x, s.y, s.r); f.lineStyle(Math.max(3, 1.8 / z), 0xffffff, 0.85).strokeCircle(s.x, s.y, Math.max(4, s.r * (1 - k)));   // (the white ring closes: it lands when it is shut)
  });
  // the visitors
  const w = m4VisitAt(C), seen = !!w && !w.gone; if (V.vis) V.vis.setVisible(seen); if (V.vsh) V.vsh.setVisible(seen); if (seen) { if (V.vis) V.vis.setPosition(w.x, w.y).setRotation(w.a); if (V.vsh) V.vsh.setPosition(w.x + 90, w.y + 130).setRotation(w.a); if (!V.hum) { V.hum = true; snd('thrusters'); } }
  // the count, and what to do next
  const n = M.act === 'm4hail' && M.count ? M.count.v : 0; V.num.setVisible(n > 0); if (n > 0) V.num.setText(String(n)).setColor(n > 3 ? '#ff5c50' : '#ffffff');
  V.mk.clear(); let k = 0; const W_ = M4STORY.marks; if (!M.act && !C.result && M.ph !== 'over') { if (M.ph === 'choice') { m4drawMark(scene, V, k++, m4storyAt(C, 'place:m4power'), W_.power, D.color.power, h); m4drawMark(scene, V, k++, m4storyAt(C, 'place:m4run'), W_.run, D.color.run, h); } else { const p = m4storyGoal(C); if (p) m4drawMark(scene, V, k++, p, p.name, D.color.goal, h); } }
  for (let i = k; i < V.txt.length; i++) V.txt[i].setVisible(false);
  if (M.say && V.say !== M.sayAt) { V.say = M.sayAt; if (typeof toast === 'function') toast(scene, M.say, '#ffd37a'); }   // (a short note: once each)
}
function m4drawDrop(V) { V.all.concat(V.txt).forEach(o => { try { if (o) o.destroy(); } catch (e) { /* gone */ } }); }
