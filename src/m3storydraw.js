// ---------- MISSION 3's PICTURES (src/m3story.js has the rules; rough art for a try-out, 16 Dec 2026). PLAY LANE ONLY ----------
// m3storyFrame(scene, dt)  from the Campaign scene's update: in Mission 3 of the story, and in no other battle, it draws the dust of Saturn's rings, the ice (the big pieces are M3STORY.big: the same ones the rules hide him behind), the station with its
// lights on, the green lights of the lane, the ore ships with no cockpits, the fire on the small ship, and the marks of what to do next with their words (in the choice both marks are always on the screen: at its edge when the place is off it; in every other part the game's own arrow points the way).
// Pictures only: nothing here is read by the rules, nothing can be hit, and nothing is drawn on the cruiser. Every picture is painted on a canvas once.
const M3DRAW = {
  depth: { dust: 0.6, small: 1.2, station: 1.6, big: 2, ore: 2.6, glow: 2.4, fire: 4.2, marks: 96 }, ice: { n: 5, size: 256, r: 100 }, small: { n: 420, x: [-17500, 6800], y: 1900, r: [5, 46], clear: 120, seed: 77 },
  ore: 74, least: 9, color: { goal: 0xffd37a, her: 0xff8fa8, ore: 0xffb454 }, edge: { x: 150, top: 178, foot: 150 }
};
function m3drawCanvas(scene, key, w, h, paint) { if (scene.textures.exists(key)) return key; const tex = scene.textures.createCanvas(key, w, h), x = tex && tex.getContext ? tex.getContext() : null; if (!x) return ''; paint(x); if (tex.refresh) tex.refresh(); return key; }
function m3drawIce(scene, v) { // a piece of ice: many flat sides, light from the upper left, a few thin cracks
  const K = M3DRAW.ice, c = K.size / 2; return m3drawCanvas(scene, 'm3ice-' + v, K.size, K.size, x => {
    const r = m1rocksRng(500 + v * 31), n = 8 + (v % 4), a0 = r() * 6, p = []; for (let i = 0; i < n; i++) { const a = a0 + i / n * 6.283, d = K.r * (0.82 + r() * 0.3); p.push([c + Math.cos(a) * d, c + Math.sin(a) * d]); }
    const g = x.createLinearGradient(c - K.r, c - K.r, c + K.r, c + K.r); g.addColorStop(0, '#c9dbe0'); g.addColorStop(0.45, '#6f8892'); g.addColorStop(1, '#22343d'); x.beginPath(); p.forEach((q, i) => (i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]))); x.closePath(); x.fillStyle = g; x.fill();
    x.strokeStyle = '#0c161b'; x.lineWidth = 4; x.stroke(); x.strokeStyle = 'rgba(255,255,255,0.16)'; x.lineWidth = 2.5; for (let i = 0; i < 4; i++) { const q = p[(r() * n) | 0]; x.beginPath(); x.moveTo(c + (r() - 0.5) * 60, c + (r() - 0.5) * 60); x.lineTo(q[0], q[1]); x.stroke(); }
  });
}
function m3drawStation(scene) { // a ring of lit windows on six arms, a dock open at the end of each
  return m3drawCanvas(scene, 'm3station', 800, 800, x => {
    const c = 400, q = 260, metal = (a, b) => { const g = x.createLinearGradient(c - q, c - q, c + q, c + q); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
    for (let i = 0; i < 6; i++) { x.save(); x.translate(c, c); x.rotate(i / 6 * 6.283 + 0.3); x.fillStyle = metal('#5d6f78', '#1a242b'); x.fillRect(0, -q * 0.045, q * 1.3, q * 0.09); x.fillStyle = '#26343c'; x.fillRect(q * 1.18, -q * 0.17, q * 0.26, q * 0.34); x.fillStyle = '#05080b'; x.fillRect(q * 1.24, -q * 0.11, q * 0.2, q * 0.22); x.fillStyle = '#ffd58c'; for (let k = 0; k < 5; k++) x.fillRect(q * (0.42 + k * 0.13), -q * 0.012, q * 0.04, q * 0.024); x.restore(); }
    x.lineWidth = q * 0.2; x.strokeStyle = metal('#8598a0', '#1c282f'); x.beginPath(); x.arc(c, c, q * 0.86, 0, 7); x.stroke(); x.lineWidth = q * 0.02; x.strokeStyle = '#0a1116'; [0.76, 0.96].forEach(k => { x.beginPath(); x.arc(c, c, q * k, 0, 7); x.stroke(); });
    x.fillStyle = '#ffd58c'; for (let i = 0; i < 48; i++) { x.save(); x.translate(c, c); x.rotate(i / 48 * 6.283); x.fillRect(q * 0.82, -q * 0.016, q * 0.08, q * 0.032); x.restore(); }
    const h = x.createRadialGradient(c - q * 0.1, c - q * 0.12, 0, c, c, q * 0.34); h.addColorStop(0, '#90a3ab'); h.addColorStop(1, '#1d2a31'); x.fillStyle = h; x.beginPath(); x.arc(c, c, q * 0.32, 0, 7); x.fill(); x.fillStyle = '#ffe2a8'; x.beginPath(); x.arc(c, c, q * 0.05, 0, 7); x.fill();
  });
}
function m3drawOre(scene) { // an ore ship with no cockpit: a blind hull, two arms, its load, one red slot (nose up on the canvas)
  return m3drawCanvas(scene, 'm3ore', 200, 300, x => {
    const s = 180; x.translate(100, 122); const g = x.createLinearGradient(0, s * 0.4, 0, s * 0.95); g.addColorStop(0, 'rgba(255,106,90,0.85)'); g.addColorStop(1, 'rgba(255,106,90,0)'); [-0.17, 0.17].forEach(e => { x.fillStyle = g; x.beginPath(); x.moveTo((e - 0.06) * s, s * 0.42); x.lineTo((e + 0.06) * s, s * 0.42); x.lineTo(e * s, s * 0.93); x.fill(); });
    const h = x.createLinearGradient(-s * 0.3, 0, s * 0.3, 0); h.addColorStop(0, '#7b8992'); h.addColorStop(0.5, '#46525a'); h.addColorStop(1, '#222b31'); x.fillStyle = h; x.strokeStyle = '#080c0f'; x.lineWidth = 4;
    const poly = p => { x.beginPath(); p.forEach((q, i) => (i ? x.lineTo(q[0] * s, q[1] * s) : x.moveTo(q[0] * s, q[1] * s))); x.closePath(); x.fill(); x.stroke(); }; poly([[0, -0.6], [0.17, -0.36], [0.19, 0.4], [-0.19, 0.4], [-0.17, -0.36]]); [-1, 1].forEach(d => poly([[d * 0.18, -0.12], [d * 0.44, 0.02], [d * 0.44, 0.36], [d * 0.18, 0.3]]));
    const r = m1rocksRng(9); for (let i = 0; i < 11; i++) { x.fillStyle = ['#c98b3f', '#e0ab5c', '#8c5c28'][(r() * 3) | 0]; x.beginPath(); x.arc((r() - 0.5) * s * 0.24, -s * 0.1 + r() * s * 0.4, s * (0.035 + r() * 0.03), 0, 7); x.fill(); } x.fillStyle = '#ff5646'; x.fillRect(-s * 0.09, -s * 0.34, s * 0.18, s * 0.03);
  });
}
function m3drawSmall() { // PURE: the small pieces, [x, y, r, variant, turn, drift]: none on Noor's way, on the lane or in the station
  const K = M3DRAW.small, r = m1rocksRng(K.seed), ways = [M3STORY.path1, M3STORY.path2, M3STORY.exit, M3STORY.exitore, M3STORY.lane.pts], out = [], near = (x, y) => { let d = Math.hypot(x, y) - M3STORY.station.r; ways.forEach(w => { for (let i = 1; i < w.length; i++) { const a = w[i - 1], b = w[i], dx = b[0] - a[0], dy = b[1] - a[1], k = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy))); d = Math.min(d, Math.hypot(x - a[0] - dx * k, y - a[1] - dy * k)); } }); return d; };
  for (let i = 0; i < K.n; i++) { const x = K.x[0] + r() * (K.x[1] - K.x[0]), y = (r() * 2 - 1) * K.y * (0.35 + 0.65 * r()), q = K.r[0] + (K.r[1] - K.r[0]) * Math.pow(r(), 2.4), v = (r() * M3DRAW.ice.n) | 0, t = r() * 6.28, f = r() * 2 - 1; if (near(x, y) > K.clear + q) out.push([x, y, q, v, t, f]); }
  return out;
}
function m3drawBuild(scene, C) {
  const D = M3DRAW.depth, T = C.m1.T, V = { C, small: [], big: [], ore: [], txt: [], say: null, t: 0 };
  V.dust = scene.add.graphics().setDepth(D.dust); const r = m1rocksRng(4); for (let i = 0; i < 46; i++) { const y = T.y + (r() * 2 - 1) * 2300, h = 14 + r() * 110, x0 = T.x - 27000 - r() * 10, w = 42000 + r() * 10, c = [0xb7a27e, 0x8f9fa6, 0xcbb894][(r() * 3) | 0]; V.dust.fillStyle(c, 0.02 + r() * 0.05).fillRect(x0, y, w, h); }
  const ice = (q, depth) => { const key = m3drawIce(scene, q[3]); if (!key) return null; const im = scene.add.image(T.x + q[0], T.y + q[1], key).setDepth(depth); im.setScale(q[2] / M3DRAW.ice.r).setRotation(q[4]); return im; };
  m3drawSmall().forEach(q => { const im = ice(q, D.small); if (im) V.small.push({ im, q }); }); M3STORY.big.forEach((b, i) => { const im = ice([b[0], b[1], b[2], i % M3DRAW.ice.n, i * 1.7, 0], D.big); if (im) V.big.push({ im, q: [b[0], b[1], b[2], 0, i * 1.7, i % 2 ? 0.25 : -0.2] }); });
  const st = m3drawStation(scene); if (st) V.station = scene.add.image(T.x, T.y, st).setDepth(D.station).setScale(M3STORY.station.r / 374);
  V.glow = scene.add.graphics().setDepth(D.glow); V.fire = scene.add.graphics().setDepth(D.fire); V.mk = scene.add.graphics().setScrollFactor(0).setDepth(D.marks);
  return V;
}
function m3drawText(scene, V, i) { let t = V.txt[i]; if (!t) t = V.txt[i] = scene.add.text(0, 0, '', uiFont(15, '#ffd37a', { fontStyle: 'bold', stroke: '#02060d', strokeThickness: 4 })).setOrigin(0.5).setScrollFactor(0).setDepth(M3DRAW.depth.marks); return t; }
function m3drawMark(scene, V, i, p, name, col, edge, dist) { // one mark: a ring and its words where the place is; off the screen, when `edge`, an arrow and its words at the edge
  const main = scene.cameras.main, z = scene._cz ? main.zoom : 1, s = typeof camzoomScreen === 'function' && scene._cz ? camzoomScreen(scene, p.x, p.y) : { x: p.x - main.scrollX, y: p.y - main.scrollY }, g = V.mk, E = M3DRAW.edge, t = m3drawText(scene, V, i), css = '#' + ('00000' + col.toString(16)).slice(-6), W_ = W, H_ = H;
  const inside = s.x > 30 && s.x < W_ - 30 && s.y > 60 && s.y < H_ - 60; if (!inside && !edge) { t.setVisible(false); return; } t.setVisible(true).setColor(css);
  if (inside) { const r = Math.max(26, Math.min(120, (p.r || 60) * z + 12)) + 3 * Math.sin(V.t * 4); g.lineStyle(3, col, 0.9).strokeCircle(s.x, s.y, r); t.setText(name).setPosition(Math.max(90, Math.min(W_ - 90, s.x)), s.y - r - 16 < 70 ? s.y + r + 16 : s.y - r - 16); return; }
  const dx = s.x - W_ / 2, dy = s.y - H_ / 2, a = Math.atan2(dy, dx), k = Math.min((W_ / 2 - E.x) / Math.max(1e-6, Math.abs(dx)), ((dy < 0 ? H_ / 2 - E.top : H_ / 2 - E.foot)) / Math.max(1e-6, Math.abs(dy))), x = W_ / 2 + dx * k, y = H_ / 2 + dy * k, at = (d, o) => [x + Math.cos(a + o) * d, y + Math.sin(a + o) * d], A = at(30, 0), B = at(16, 2.4), D = at(16, -2.4);
  g.fillStyle(col, 1).fillTriangle(A[0], A[1], B[0], B[1], D[0], D[1]); t.setText(name + '  ' + campKmText(dist) + ' km').setPosition(x, y + (dy < 0 ? 30 : -30));
}
function m3storyFrame(scene, dt) {
  const C = scene && scene.camp; if (!C || !C.m1 || C.m1.m3 !== true || !scene.hud || !scene.add || !scene.textures || !scene.cameras) return; let V = scene.hud.m3; if (!V || V.C !== C) { if (V) m3drawDrop(V); V = scene.hud.m3 = m3drawBuild(scene, C); }
  const M = C.m1, T = M.T, main = scene.cameras.main, z = main && main.zoom > 0 ? main.zoom : 1, t = C.t / 1000, D = M3DRAW; V.t += Math.max(0, Math.min(100, +dt || 0)) / 1000;
  V.small.forEach(e => e.im.setPosition(T.x + e.q[0] + Math.sin(t * 0.05 + e.q[4]) * 60 * e.q[5], T.y + e.q[1] + t * 0.6 * e.q[5]).setRotation(e.q[4] + t * 0.12 * e.q[5])); V.big.forEach(e => e.im.setRotation(e.q[4] + t * 0.02 * e.q[5])); if (V.station) V.station.setRotation(t * 0.015);
  // the lane: pairs of green lights, lit one after another down the line; and its ships
  const K = M3STORY.lane, L = m3Len(K.pts), g = V.glow, on = !['ring1', 'hide', 'ring2', 'station'].includes(M.ph); V.lane = on ? Math.min(1, (V.lane || 0) + Math.max(0, Math.min(100, +dt || 0)) / 2500) : 0;   // (nobody is there until they have looked: the lane comes to life after the station's talk)
  g.clear(); if (V.lane) for (let s = 60, i = 0; s < L; s += K.lights, i++) { const p = m3Line(K.pts, s), lit = 0.35 + 0.65 * Math.max(0, Math.sin(t * 3 - i * 0.7)), r = Math.max(9, 4 / z); [-1, 1].forEach(d => { const x = T.x + p.x - Math.sin(p.rot) * K.side * d, y = T.y + p.y + Math.cos(p.rot) * K.side * d; g.fillStyle(0x46ff9a, 0.14 * lit * V.lane).fillCircle(x, y, r * 4).fillStyle(0x46ff9a, (0.4 + 0.6 * lit) * V.lane).fillCircle(x, y, r); }); }
  const key = m3drawOre(scene); M.ore.forEach((o, i) => { let im = V.ore[i]; if (!im && key) im = V.ore[i] = scene.add.image(0, 0, key).setDepth(D.depth.ore); if (!im) return; const p = m3storyOreAt(C, o), a = o.gone ? Math.max(0, 1 - (C.t - o.gone) / 500) : Math.min(1, o.s / 260), go = o.gone ? (C.t - o.gone) / 500 : 0; im.setVisible(a * V.lane > 0).setAlpha(a * V.lane).setPosition(p.x + Math.cos(p.rot) * go * 900, p.y + Math.sin(p.rot) * go * 900).setRotation(p.rot + Math.PI / 2).setScale(Math.max(D.ore, D.least / z) / 90, Math.max(D.ore, D.least / z) / 90 * (1 + go * 5)); });
  for (let i = M.ore.length; i < V.ore.length; i++) V.ore[i].setVisible(false);
  // the small ship on fire; going aboard she gets smaller (v.m3in)
  const v = m3storyVoice(C), f = V.fire, vs = v && v.m3in > 0 && scene.sp && scene.sp[v.id]; if (vs) { if (!vs._m3b) vs._m3b = vs.scaleX || 1; vs.setScale(vs._m3b * (1 - 0.6 * v.m3in)).setAlpha(Math.min(1, (1 - v.m3in) * 4)); }
 f.clear(); if (v && M.burning) for (let i = 0; i < 6; i++) { const a = t * 2.2 + i * 1.7, k = ((t * 1.3 + i / 6) % 1), x = v.x - Math.cos(v.rot || 0) * (10 + 46 * k) + Math.cos(a) * 7, y = v.y - Math.sin(v.rot || 0) * (10 + 46 * k) + Math.sin(a) * 7; f.fillStyle(k < 0.4 ? 0xffd27a : 0xff6a2c, 0.75 * (1 - k)).fillCircle(x, y, Math.max(5, 3 / z) * (1.5 - k)); }
  // what to do next, with its words
  V.mk.clear(); const h = m3storyHale(C), quiet = M.act || C.result || M.ph === 'over', W_ = M3STORY.marks; let n = 0; const put = (k, name, col, edge) => { const p = m3storyAt(C, 'place:m3' + k); if (p) m3drawMark(scene, V, n++, p, name, col, edge, m3D(p, h)); };
  if (!quiet) {
    if (M.ph === 'choice') { put('her', W_.her, D.color.her, true); put('ore', W_.ore, D.color.ore, true); }
    else if (M.ph === 'hide') { if (!M.hid && M.hs !== 'fight') put('hide', W_.hide, D.color.goal, false); }
    else if (M.ph === 'plan') { for (let i = M.mark + 1; i <= 3; i++) put('k' + i, W_.k.replace('{n}', i), i === M.mark + 1 ? D.color.goal : 0x8a7a55, false); }
    else if (M.ph === 'lane') { if (!M.f.lane) put('look', W_.look, D.color.goal, false); } else if (M.ph === 'save') put('her', W_.her, D.color.her, false); else if (M.ph === 'ore') put('ore', W_.ore, D.color.ore, false);
  }
  for (let i = n; i < V.txt.length; i++) V.txt[i].setVisible(false);
  if (M.say && V.say !== M.sayAt) { V.say = M.sayAt; if (typeof toast === 'function') toast(scene, M.say, '#ffd37a'); }   // (a short note: once each)
}
function m3drawDrop(V) { [V.dust, V.station, V.glow, V.fire, V.mk].concat(V.small.map(e => e.im), V.big.map(e => e.im), V.ore, V.txt).forEach(o => { try { if (o) o.destroy(); } catch (e) { /* gone */ } }); }
