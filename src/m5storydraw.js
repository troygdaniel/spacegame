// ---------- MISSION 5's PICTURES (src/m5story.js has the rules; rough art for a try-out, 17 Dec 2026). PLAY LANE ONLY ----------
// m5storyFrame(scene, dt)  from the Campaign scene's update: in Mission 5 of the story, and in no other battle, it draws Neptune, the thin trail of spilled ore, the sun as one bright star behind, the two clocks and the radio's hiss, THE RING (a disc of black over
// the stars, its built rim, its three marks, the year of ore stacked by the last), the other sky in it, their ships (Mission 4's blind hull, src/m4storydraw.js, at their sizes: the big ones are thirty cruisers long), the few that turn and the rings of their
// shots, the old relay, their ships beside the road home, and the mark of where to go with the distance to it. The last thing it draws is the black.
// THE RING GROWS: a flat map cannot show a thing coming nearer, so while he flies at it the ring is drawn SMALLER THAN IT IS, about his own ship: far off it is a black circle a little way ahead, and it swells as he closes until, at its edge, it is its true size
// (M5DRAW.eye; m5drawLook). The way to it is the same way on the map: only the picture is drawn in. From the edge on everything is where it is.
// Pictures only: nothing here is read by the rules, and NOTHING IS DRAWN ON THE CRUISER: their ships keep off her in the rules (m5Hull), and a shot's ring is under the ships, as Mission 4's.
const M5DRAW = {
  depth: { disc: 1, sky: 1.02, rim: 1.05, ore: 1.2, nep: 1.3, trail: 2.2, relay: 2.4, shot: 4.5, hunt: 78, shadow: 79, hull: 80, top: 82, marks: 96, black: 300 },
  color: { goal: 0xffd37a, relay: 0x9fe9ff, road: 0xffb454, red: 0xff3b30, mark: 0x9fd8ff, ore: 0xe0ab5c, grey: 0x9aa7b4 },
  clockY: 560,                                                // the two clocks, and the radio's line under them: low in the middle, over Hale's bars. (At 208, under the radio words, they lay on the arrow and the name of where to go)
  stars: { cell: 190, n: 2, most: 700, tones: [0xffd9a0, 0xb8ffcf, 0xffffff, 0xffb38a, 0x9dffe6] },   // the other sky's stars: two to a cell of the map, at most `most` cells drawn
  eye: 330,                                                   // px ON THE SCREEN: how far ahead of him the ring's edge seems to be while it is far off (inside the frame at any zoom)
  // THEIR SHIPS BESIDE THE ROAD HOME, each [which side of her, px farther out than the nearest of its side, px ahead of her (its middle: it is about 4000 long, so the nearest two have their noses just behind her: "you're only just ahead")].
  // They keep station ON HER, not on the road: the nearest of a side has its edge `off` px from her middle, and when she steers at them the whole side gives way at once (m5storyFrame), so none is ever over her.
  // relay, ceres: px farther out again on the relay's side once she is stopping there, and on both sides at Ceres when they are there first (their ships are not drawn over the relay or over Ceres)
  slip: [[-1, 0, -2200], [1, 0, -2300], [-1, 900, -3600], [1, 950, -3400], [-1, 150, -7000], [1, 100, -6600]], off: 260, relay: 320, ceres: 450,
  behind: [[-1, 0, -2600], [1, 50, -3300], [-1, 1000, -4300], [1, 1000, -5000], [-1, 2000, -6000]]          // and the first of them at Ceres, behind her
};
const m5Clamp = v => Math.max(0, Math.min(1, v));
function m5drawNeptune(scene) { // deep blue, banded, one dark storm
  return m3drawCanvas(scene, 'm5nep', 1200, 1200, x => {
    const c = 600, r = 470; x.save(); x.beginPath(); x.arc(c, c, r, 0, 7); x.clip(); x.fillStyle = m4Grad(x, [0, c - r], [0, c + r], [[0, '#3d6fd6'], [0.4, '#2f58bd'], [0.7, '#24449a'], [1, '#162b66']]); x.fillRect(0, 0, 1200, 1200);
    const k = m1rocksRng(58); for (let i = 0; i < 24; i++) { x.fillStyle = k() < 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(8,20,70,0.08)'; x.fillRect(0, c - r + k() * 2 * r, 1200, 10 + k() * 46); } x.fillStyle = 'rgba(6,14,52,0.55)'; x.beginPath(); x.ellipse(c + 120, c + 90, 110, 52, 0.1, 0, 7); x.fill();
    const g = x.createRadialGradient(c + 210, c - 240, 60, c, c, r * 1.02); g.addColorStop(0, 'rgba(255,255,255,0.22)'); g.addColorStop(0.5, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,4,18,0.86)'); x.fillStyle = g; x.fillRect(0, 0, 1200, 1200); x.restore();
  });
}
function m5drawDisc(scene) { return m3drawCanvas(scene, 'm5disc', 1024, 1024, x => { m4Disc(x, 512, 512, 500, '#000000'); }); }   // the black
function m5drawSky(scene) { // the other sky: thick with stars of the wrong colours, two suns close together, a band of light across it; darker to the rim, as a thing seen through a hole is
  return m3drawCanvas(scene, 'm5sky', 2048, 2048, x => {
    const c = 1024, r = 1000, k = m1rocksRng(505); x.save(); x.beginPath(); x.arc(c, c, r, 0, 7); x.clip(); const g = x.createRadialGradient(c - 200, c + 100, 80, c, c, r); g.addColorStop(0, '#241238'); g.addColorStop(0.55, '#0c1a2a'); g.addColorStop(1, '#03070c'); x.fillStyle = g; x.fillRect(0, 0, 2048, 2048);
    x.save(); x.translate(c, c); x.rotate(-0.5); for (let i = 0; i < 9; i++) { x.fillStyle = 'rgba(150,255,210,' + (0.012 + i * 0.004) + ')'; x.fillRect(-1100, -260 + i * 26, 2200, 520 - i * 52); } x.restore();
    for (let i = 0; i < 900; i++) { const a = k() * 6.283, d = Math.sqrt(k()) * r; x.fillStyle = ['#ffd9a0', '#b8ffcf', '#ffffff', '#ffb38a', '#9dffe6'][(k() * 5) | 0]; x.globalAlpha = 0.05 + k() * 0.13; x.beginPath(); x.arc(c + Math.cos(a) * d, c + Math.sin(a) * d, 2 + k() * 7, 0, 7); x.fill(); } x.globalAlpha = 1;   // (a haze of far light: this canvas is drawn twelve times its size, so its stars are not here but in m5drawStars, sharp)
    [[760, 820, 150, 'rgba(255,170,90,'], [850, 900, 80, 'rgba(190,235,255,']].forEach(q => { const h = x.createRadialGradient(q[0], q[1], 4, q[0], q[1], q[2]); h.addColorStop(0, q[3] + '1)'); h.addColorStop(0.25, q[3] + '0.75)'); h.addColorStop(1, q[3] + '0)'); x.fillStyle = h; x.fillRect(q[0] - q[2], q[1] - q[2], q[2] * 2, q[2] * 2); });
    const e = x.createRadialGradient(c, c, r * 0.6, c, c, r); e.addColorStop(0, 'rgba(0,0,0,0)'); e.addColorStop(1, 'rgba(0,0,0,0.92)'); x.fillStyle = e; x.fillRect(0, 0, 2048, 2048); x.restore();
  });
}
const m5Hash = (a, b, k) => { let h = (Math.imul(a, 374761393) + Math.imul(b, 668265263) + Math.imul(k, 1013904223)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function m5drawStars(g, C, main, z, lit, t) { // the other sky's stars, sharp at any zoom: the ones of the cells of the map that are in the frame and in the ring (a cell's stars come from its number: the same each time)
  const T = C.m1.T, R = M5STORY.R * 0.985, S = M5DRAW.stars, cx = main.scrollX + W / 2, cy = main.scrollY + H / 2, hw = W / 2 / z + S.cell, hh = H / 2 / z + S.cell; if (Math.hypot(cx - T.x, cy - T.y) > R + Math.hypot(hw, hh)) return;
  const i0 = Math.floor((cx - hw - T.x) / S.cell), i1 = Math.floor((cx + hw - T.x) / S.cell), j0 = Math.floor((cy - hh - T.y) / S.cell), j1 = Math.floor((cy + hh - T.y) / S.cell), step = Math.max(1, Math.ceil((i1 - i0 + 1) * (j1 - j0 + 1) / S.most));   // (far out, every `step`th cell: the count is kept down)
  for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { if (step > 1 && ((i * 7 + j * 13) % step + step) % step) continue; for (let n = 0; n < S.n; n++) {
    const x = (i + m5Hash(i, j, n * 3 + 1)) * S.cell, y = (j + m5Hash(i, j, n * 3 + 2)) * S.cell, d = Math.hypot(x, y); if (d > R) continue; const q = m5Hash(i, j, n * 3 + 3), r = (0.9 + 2.3 * q * q * q) / z, a = lit * (0.5 + 0.5 * q) * (0.82 + 0.18 * Math.sin(t * (1 + q * 3) + q * 40)) * Math.min(1, (R - d) / 900 + 0.25);
    g.fillStyle(S.tones[(q * 97 | 0) % S.tones.length], a); if (r * z > 2) g.fillCircle(T.x + x, T.y + y, r); else g.fillRect(T.x + x - r, T.y + y - r, r * 2, r * 2); } }
}
function m5drawStock(scene) { // the ore: square stacks in straight rows, far too many of them
  return m3drawCanvas(scene, 'm5stock', 640, 1024, x => {
    const k = m1rocksRng(88); for (let j = 0; j < 12; j++) for (let i = 0; i < 7; i++) { const X = 18 + i * 88, Y = 14 + j * 84; x.fillStyle = '#161b21'; x.fillRect(X, Y, 76, 72); x.strokeStyle = '#39434d'; x.lineWidth = 3; x.strokeRect(X, Y, 76, 72); for (let n = 0; n < 15; n++) m4Disc(x, X + 12 + (n % 4) * 17 + k() * 5, Y + 12 + ((n / 4) | 0) * 16 + k() * 5, 6 + k() * 4, ['#c98b3f', '#e0ab5c', '#8c5c28', '#a8742f'][(k() * 4) | 0]); }
  });
}
function m5drawRelay(scene) { // the old relay: a hub, a dish, two long panels with cells missing
  return m3drawCanvas(scene, 'm5relay', 360, 360, x => {
    const c = 180, k = m1rocksRng(31); [[20, 150], [220, 150]].forEach(p => { x.fillStyle = '#1c2a44'; x.fillRect(p[0], p[1], 120, 60); x.strokeStyle = '#0a0f18'; x.lineWidth = 3; x.strokeRect(p[0], p[1], 120, 60); for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) { if (k() < 0.22) { x.fillStyle = '#0a0f18'; x.fillRect(p[0] + i * 20 + 2, p[1] + j * 20 + 2, 16, 16); } x.strokeRect(p[0] + i * 20, p[1] + j * 20, 20, 20); } });
    x.fillStyle = m4Grad(x, [130, 130], [230, 230], [[0, '#8c949c'], [1, '#353c44']]); x.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + 0.39; x[i ? 'lineTo' : 'moveTo'](c + Math.cos(a) * 52, c + Math.sin(a) * 52); } x.closePath(); x.fill(); x.strokeStyle = '#090c10'; x.lineWidth = 5; x.stroke();
    m4Disc(x, c, c - 78, 46, '#59626b'); x.stroke(); m4Disc(x, c, c - 78, 30, '#2a3138'); m4Disc(x, c, c - 78, 8, '#aab4bd'); x.fillStyle = '#6b747d'; x.fillRect(c - 4, c + 50, 8, 86); m4Disc(x, c, c + 140, 7, '#ffb454');
  });
}
function m5drawBuild(scene, C) {
  const D = M5DRAW.depth, K = M5STORY, T = C.m1.T, V = { C, t: 0, s: null, txt: [], hull: [], hunt: [], slip: [], sf: [], ore: [], pts: [], say: null, all: [] }, im = (key, depth) => { if (!key) return null; const o = scene.add.image(0, 0, key).setDepth(depth); V.all.push(o); return o; }, gr = depth => { const o = scene.add.graphics().setDepth(depth); V.all.push(o); return o; };
  V.ea = Math.atan2(K.e.y, K.e.x); V.nep = im(m5drawNeptune(scene), D.nep); if (V.nep) V.nep.setPosition(T.x + K.w.nep[0], T.y + K.w.nep[1]).setScale(K.neptune.r / 470).setRotation(V.ea + 0.85);   // (its lit side to the sun)
  V.disc = im(m5drawDisc(scene), D.disc); V.sky = im(m5drawSky(scene), D.sky); if (V.sky) V.sky.setAlpha(0).setRotation(V.ea); V.rim = gr(D.rim); const sk = m5drawStock(scene); for (let i = 0; i < 4; i++) V.ore.push(im(sk, D.ore));
  V.trail = gr(D.trail); V.relay = im(m5drawRelay(scene), D.relay); if (V.relay) V.relay.setPosition(T.x + K.w.relay[0], T.y + K.w.relay[1]).setRotation(V.ea + 0.4); V.shot = gr(D.shot);
  const hk = m4drawVisitors(scene), one = d => im(hk, d); C.m1.fleet.forEach(() => { const a = one(D.shadow), b = one(D.hull); if (a) a.setTint(0x000000).setVisible(false); if (b) b.setVisible(false); V.hull.push({ a, b, al: 1 }); });
  for (let i = 0; i < K.hunt.n; i++) { const o = one(D.hunt); if (o) o.setScale(K.hunt.len / 2048, K.hunt.wide / 512).setTint(0xffc4ba).setVisible(false); V.hunt.push(o); }
  for (let i = 0; i < M5DRAW.slip.length + M5DRAW.behind.length; i++) { const o = one(D.hull), len = 3800 + (i % 3) * 400, w = Math.round(len * 0.2); if (o) o.setScale(len / 2048, w / 512).setVisible(false); V.slip.push(o); V.sf.push({ ds: null, w }); }
  V.top = gr(D.top); V.mk = gr(D.marks).setScrollFactor(0); V.hud = gr(D.marks).setScrollFactor(0);
  V.ck = [0, 1].map(i => { const o = scene.add.text(W / 2 + (i ? 130 : -130), M5DRAW.clockY, '', uiFont(15, i ? '#ffd166' : '#c9a3ff', { fontStyle: 'bold', stroke: '#02060d', strokeThickness: 4 })).setOrigin(0.5).setScrollFactor(0).setDepth(D.marks).setVisible(false); V.all.push(o); return o; });
  V.rd = scene.add.text(W / 2 - 122, M5DRAW.clockY + 24, 'RADIO', uiFont(12, '#5b7a92', { fontStyle: 'bold', stroke: '#02060d', strokeThickness: 3 })).setOrigin(1, 0.5).setScrollFactor(0).setDepth(D.marks).setVisible(false); V.all.push(V.rd);
  V.black = typeof scene.add.rectangle === 'function' ? scene.add.rectangle(W / 2, H / 2, W * 4, H * 4, 0x000000, 1).setScrollFactor(0).setDepth(D.black).setAlpha(0) : null; if (V.black) V.all.push(V.black);
  const k = m1rocksRng(77); ['dark', 'bend', 'gate'].forEach(key => { const pts = K.w[key], L = m3Len(pts); for (let s = 60; s < L; s += 90 + k() * 90) { const p = m3Line(pts, s); V.pts.push([T.x + p.x + (k() - 0.5) * 70, T.y + p.y + (k() - 0.5) * 70, 2.5 + k() * k() * 6, k()]); } });   // the spilled ore: a speck every hundred px or so
  return V;
}
function m5drawMark(scene, V, i, p, name, col, h) { const d = m3D(p, h); m3drawMark(scene, V, i, p, name, col, true, d); const t = V.txt[i]; if (t && !/ km$/.test(String(t.text))) t.setText(name + '  ' + campKmText(d) + ' km'); }   // (its distance is told when it is on the screen too)
const m5drawClock = s => { const n = Math.floor(27682 + s), p = v => ('0' + v).slice(-2); return p(Math.floor(n / 3600) % 24) + ':' + p(Math.floor(n / 60) % 60) + ':' + p(n % 60); };
// THE CHOICE, SEEN (Troy, 17 Dec 2026: he met it frozen, and the two marks lay one on the other): the two lanes are painted on the road either side of her. They stay where they are while she slides, so steering shows; the one she will take is lit, and its words say which key
function m5drawLanes(scene, V, C, tr, z, main) {
  const M = C.m1, R = M.road, L = M5STORY.lanes, D = M5DRAW, wl = m5WarnLeft(R), take = m5Frac(C) >= 0.8 ? 'warn' : 'race', at = (s, side) => ({ x: R.A.x + R.dir.x * s + R.n.x * side, y: R.A.y + R.dir.y * s + R.n.y * side });
  const scr = p => typeof camzoomScreen === 'function' && scene._cz ? camzoomScreen(scene, p.x, p.y) : { x: p.x - main.scrollX, y: p.y - main.scrollY };
  ['warn', 'race'].forEach((w, i) => {
    const on = take === w, col = w === 'warn' ? D.color.relay : D.color.road, side = R[w], half = 210, a = at(R.s - 3200, side - half), b = at(R.s + 5200, side - half), c = at(R.s + 5200, side + half), d = at(R.s - 3200, side + half);
    tr.fillStyle(col, on ? 0.2 : 0.05).fillTriangle(a.x, a.y, b.x, b.y, c.x, c.y).fillTriangle(a.x, a.y, c.x, c.y, d.x, d.y); tr.lineStyle((on ? 4 : 2) / z, col, on ? 0.95 : 0.45).lineBetween(a.x, a.y, b.x, b.y).lineBetween(d.x, d.y, c.x, c.y);
    for (let n = 0; n < 5; n++) { const s = R.s + 500 + n * 620 + (C.t * 0.5) % 620, p = at(s + 130, side), q = at(s, side - 90), r = at(s, side + 90); tr.lineStyle(5 / z, col, (on ? 0.9 : 0.3) * Math.min(1, (3700 - (s - R.s)) / 900)).lineBetween(q.x, q.y, p.x, p.y).lineBetween(r.x, r.y, p.x, p.y); }
    const left = (w === 'warn') === wl, t = m3drawText(scene, V, i), q = scr(at(R.s + 60, side)), x = left ? Math.min(q.x - 120, W / 2 - 190) : Math.max(q.x + 120, W / 2 + 190);
    t.setVisible(true).setColor('#' + ('00000' + col.toString(16)).slice(-6)).setAlpha(on ? 1 : 0.75).setText(left ? L.left + L[w] : L[w] + L.right).setPosition(Math.max(150, Math.min(W - 150, x)), H / 2 + (left ? -20 : 20));
  });
  const t = m3drawText(scene, V, 2); t.setVisible(M.left != null && M.left < 30).setColor('#ffffff').setAlpha(1).setText(L.time.replace('{n}', Math.max(0, Math.ceil(M.left || 0)))).setPosition(W / 2, H / 2 + 118); return 3;
}
function m5storyFrame(scene, dt) {
  const C = scene && scene.camp; if (!C || !C.m1 || C.m1.m5 !== true || !scene.hud || !scene.add || !scene.textures || !scene.cameras) return; let V = scene.hud.m5; if (!V || V.C !== C) { if (V) m5drawDrop(V); V = scene.hud.m5 = m5drawBuild(scene, C); }
  const M = C.m1, T = M.T, K = M5STORY, D = M5DRAW, f = M.f, main = scene.cameras.main, z = main && main.zoom > 0 ? main.zoom : 1, ms = Math.max(0, Math.min(100, +dt || 0)), t = C.t / 1000, h = m3storyHale(C), ph = M.ph, R = M.road, c = C.carrier, px = n => Math.max(n, n / z); V.t += ms / 1000;
  // THE RING: how big it looks from here, and how much of it is seen yet
  const far = ph === 'dark' || ph === 'bend' || ph === 'gate', rim = Math.max(0, m5Rim(C, h)), eye = D.eye / z, want = far ? eye / (rim + eye) : 1, near = far ? 0.25 + 0.75 * m5Clamp(1 - rim / 20000) : 1; V.s = V.s == null ? want : V.s + (want - V.s) * Math.min(1, ms / (far ? 90 : 900)); const s = V.s, X = p => ({ x: h.x + (p.x - h.x) * s, y: h.y + (p.y - h.y) * s });
  const seen = ph === 'dark' ? 0 : ph === 'bend' ? m5Clamp((M.prog - 0.5) * 3.5) : 1, o = X(T), lit = f.light ? m5Clamp((C.t - f.light) / 2500) : 0; if (V.disc) V.disc.setPosition(o.x, o.y).setScale(K.R * s / 500).setAlpha(seen).setVisible(seen > 0 && !R); if (V.sky) V.sky.setPosition(o.x, o.y).setScale(K.R * s / 1000).setAlpha(lit).setVisible(lit > 0 && !R);
  const g = V.rim; g.clear();
  if (seen > 0 && !R) {
    g.lineStyle(Math.max(12 * s, 3 / z), 0x263341, seen * near).strokeCircle(o.x, o.y, K.R * s); g.lineStyle(Math.max(4 * s, 1.5 / z), 0x61758a, 0.8 * seen * near).strokeCircle(o.x, o.y, (K.R + 16) * s);   // (far off it is only where the stars are not: its rim comes up as he nears)
    const mid = far ? h : { x: main.scrollX + W / 2, y: main.scrollY + H / 2 }, a0 = Math.atan2(mid.y - T.y, mid.x - T.x), da = 0.0085, n0 = Math.round(a0 / da); g.lineStyle(Math.max(5 * s, 1.5 / z), 0x3c4a59, 0.9 * seen); for (let i = -34; i <= 34; i++) { const a = (n0 + i) * da, q = (n0 + i) % 4 ? 46 : 96, ci = Math.cos(a), si = Math.sin(a); g.lineBetween(o.x + ci * K.R * s, o.y + si * K.R * s, o.x + ci * (K.R + q) * s, o.y + si * (K.R + q) * s); }   // it was built: ribs along the rim, a longer one every fourth
    K.w.mk.forEach((m, i) => { const p = X(m3P(C, m)), on = f.light ? m5Clamp((C.t - f.light - i * 350) / 600) : 0, b = 0.2 + 0.09 * Math.sin(t * 2 + i * 2.1) + (ph === 'edge' && M.mk > i ? 0.22 : 0); g.fillStyle(0x141b23, seen).fillCircle(p.x, p.y, 52 * s); g.fillStyle(D.color.mark, (b * 0.45 + on * 0.35) * seen).fillCircle(p.x, p.y, (110 + on * 220) * s); g.fillStyle(0xeaf7ff, Math.min(1, b + on) * seen).fillCircle(p.x, p.y, (24 + on * 22) * s); });   // the three marks: faint, a little more as he passes one, all of them full when it answers
  }
  if (lit > 0 && !R) m5drawStars(g, C, main, z, lit, t);
  V.ore.forEach((im, i) => { if (!im) return; const a = (K.ore.from + (i + 0.5) * (K.ore.to - K.ore.from) / 4) * Math.PI / 180, d = K.R + (K.ore.deep[0] + K.ore.deep[1]) / 2, p = X(m5Map(C, Math.cos(a) * d, Math.sin(a) * d)); im.setVisible(seen > 0 && !R).setAlpha(seen).setPosition(p.x, p.y).setRotation(V.ea + a + Math.PI / 2).setScale(s * 1.12, s * (K.ore.deep[1] - K.ore.deep[0]) / 1024); });
  // the trail of spilled ore; the sun, one bright star behind them (at Ceres: bright again)
  const tr = V.trail; tr.clear(); if (!R) { V.pts.forEach(p => { if (Math.abs(p[0] - h.x) > 2600 || Math.abs(p[1] - h.y) > 2600) return; const a = 0.55 + 0.45 * Math.sin(t * 1.3 + p[3] * 40); tr.fillStyle(D.color.ore, 0.1 * a).fillCircle(p[0], p[1], px(p[2] * 2.6)); tr.fillStyle(p[3] < 0.3 ? 0xc98b3f : D.color.ore, 0.5 + 0.4 * a).fillCircle(p[0], p[1], px(p[2] * 0.6)); }); }
  const home = ph === 'home' || ph === 'over', sunA = far ? 1 : ph === 'edge' ? m5Clamp(1 - m3storyAge(C) / 3) : home ? m5Clamp(m3storyAge(C) / 4) : 0;
  if (sunA > 0) { const P = typeof campPlaces === 'function' ? campPlaces(K.level) : {}, S = P.sun || { x: -27354, y: -9956 }, dx = home ? S.x - h.x : K.e.x, dy = home ? S.y - h.y : K.e.y, dl = Math.hypot(dx, dy) || 1, d = 430 / z, x = h.x + dx / dl * d, y = h.y + dy / dl * d * 0.62, k = home ? 2.6 : 1; tr.fillStyle(0xfff1c9, 0.1 * sunA).fillCircle(x, y, 22 * k / z); tr.fillStyle(0xfff6dd, 0.22 * sunA).fillCircle(x, y, 9 * k / z); tr.fillStyle(0xffffff, sunA).fillCircle(x, y, 3.2 * k / z); tr.lineStyle(1.2 / z, 0xfff1c9, 0.5 * sunA).lineBetween(x - 15 * k / z, y, x + 15 * k / z, y).lineBetween(x, y - 15 * k / z, x, y + 15 * k / z); }
  // Pim's calls into the hiss, and what comes back; the relay, and its warning going out
  (M.pings || []).forEach(at => { const a = (C.t - at) / 1000, u = m1storyUnit(C, 'Pim'); if (a < 0 || a > 1.8 || !u) return; tr.lineStyle(px(2), 0x8ff0a4, 0.8 * (1 - a / 1.8)).strokeCircle(u.x, u.y, 60 + a * 520); });
  const nw = C.m1scene && C.m1scene.now; if (M.act === 'm5open' && nw && nw.who === "Pim's voice" && V.echo == null) V.echo = C.t; if (V.echo != null) { const a = (C.t - V.echo) / 1000, p = m3P(C, K.w.mk[2]); if (a < 2.6) [0, 0.5, 1].forEach(q => { const b = a - q; if (b > 0 && b < 1.6) tr.lineStyle(px(2.5), 0x8ff0a4, 0.9 * (1 - b / 1.6)).strokeCircle(p.x, p.y, 80 + b * 700); }); }
  if (ph === 'hold' && V.relay) { const p = m5Relay(C); [0, 0.33, 0.66].forEach(q => { const b = (t * 0.7 + q) % 1; tr.lineStyle(px(2), D.color.relay, 0.7 * (1 - b)).strokeCircle(p.x, p.y, 60 + b * 420); }); tr.lineStyle(px(5), D.color.relay, 0.95).beginPath(); tr.arc(p.x, p.y, 200, -Math.PI / 2, -Math.PI / 2 + Math.max(0.02, M.msg) * 6.283); tr.strokePath(); }
  // THEIR SHIPS: over everything of ours but never over the cruiser; the one over him is seen through, so that he can see himself
  const hl = h !== c ? m5Loc(C, h) : null; M.fleet.forEach((H, i) => {
    const e = V.hull[i], q = R ? null : m5Hull(C, H); if (!e || !e.b) return; if (!q) { e.b.setVisible(false); if (e.a) e.a.setVisible(false); return; }
    const over = !!hl && Math.abs(hl.u - q.u) < q.len * 0.52 && Math.abs(hl.v - q.v) < q.wide * 0.56; e.al += ((over ? 0.34 : 1) - e.al) * Math.min(1, ms / 260);
    e.b.setVisible(true).setPosition(q.x, q.y).setRotation(V.ea).setScale(q.len / 2048, q.wide / 512).setAlpha(q.k * e.al); if (e.a) e.a.setVisible(true).setPosition(q.x + 60, q.y + 85).setRotation(V.ea).setScale(q.len / 2048, q.wide / 512).setAlpha(0.4 * q.k * e.al);
  });
  const top = V.top; top.clear(); V.hunt.forEach((im, i) => { const q = M.hunt && M.hunt[i]; if (!im) return; im.setVisible(!!q); if (!q) return; im.setPosition(q.x, q.y).setRotation(q.rot); const nx = q.x + Math.cos(q.rot) * K.hunt.len * 0.42, ny = q.y + Math.sin(q.rot) * K.hunt.len * 0.42; top.fillStyle(D.color.red, 0.25 + 0.15 * Math.sin(t * 7 + i)).fillCircle(nx, ny, px(26)); top.fillStyle(D.color.red, 1).fillCircle(nx, ny, px(8)); });   // the few that turned: the same blind hull, small, one red light at the nose
  // the shots: a ring where each will land, a white ring that closes on it as it comes. One that will land under a big hull (where the hull will be THEN) is grey, on the hull: the hull has it
  const sh = V.shot; sh.clear(); M.shots.forEach(q => {
    if (q.done) { const k = 1 - (C.t - q.done) / 350; if (q.stopped) { top.fillStyle(0xcfd8e2, 0.5 * k).fillCircle(q.x, q.y, q.r * (0.9 - 0.4 * k)); return; } sh.fillStyle(0xffd27a, 0.6 * k).fillCircle(q.x, q.y, q.r * (1.1 - 0.4 * k)); sh.lineStyle(Math.max(6, 4 / z), 0xff8a5c, k).lineBetween(q.from[0], q.from[1], q.x, q.y); return; }
    const k = m5Clamp((C.t - q.born) / (q.at - q.born)), cov = m5Under(C, q, q.at), G = cov ? top : sh, col = cov ? D.color.grey : D.color.red; if (!cov) { sh.lineStyle(Math.max(2, 1.2 / z), col, 0.16 + 0.3 * k).lineBetween(q.from[0], q.from[1], q.x, q.y); sh.fillStyle(col, 0.08 + 0.2 * k).fillCircle(q.x, q.y, q.r); }
    G.lineStyle(Math.max(4, 2.4 / z), col, cov ? 0.7 : 0.95).strokeCircle(q.x, q.y, q.r); G.lineStyle(Math.max(3, 1.8 / z), 0xffffff, cov ? 0.45 : 0.85).strokeCircle(q.x, q.y, Math.max(4, q.r * (1 - k)));
  });
  // THE ROAD HOME: their ships beside her, only just ahead; behind her when she races; gone on ahead when she stops; and the rings of the shots that come up the road
  V.slip.forEach((im, i) => {
    if (!im) return; if (!R) { im.setVisible(false); return; } const A = i < D.slip.length, L = A ? D.slip[i] : D.behind[i - D.slip.length], e = V.sf[i], warned = M.choice === 'warn'; if (e.ds == null) e.ds = A ? L[2] : -14000;
    const least = D.off + e.w / 2 + L[1], want = least + (warned && home ? D.ceres : warned && L[0] === Math.sign(R.warn - R.race) ? D.relay : 0); e.out = e.out == null ? want : Math.max(least, e.out + (want - e.out) * Math.min(1, ms / 700));
    const to0 = R.side + L[0] * e.out; e.lat = e.lat == null ? to0 : e.lat + (to0 - e.lat) * Math.min(1, ms / 900); e.lat = L[0] < 0 ? Math.min(e.lat, R.side - least) : Math.max(e.lat, R.side + least); const lat = e.lat;   // (it follows her across the road, a little late; it is never nearer than `least`)
    if (A && warned && !home) e.ds = R.leg === 2 ? 14000 : e.ds + (K.road.v1 - R.v) * ms / 1000; else {   // (she stops: they go on, and are at Ceres before her)
      const to = !A ? (f.arrive ? L[2] : -14000) : warned ? 1900 + i * 1100 : M.choice === 'race' ? L[2] + (2 - M.lead) * 700 : L[2]; e.ds += (to - e.ds) * Math.min(1, ms / 1000 * (A ? 0.9 : 1.4)); }   // (racing: they fall back as her lead grows, and come up beside her as she loses it)
    const sx = R.s + e.ds; im.setVisible(Math.abs(e.ds) < 12000).setPosition(R.A.x + R.dir.x * sx + R.n.x * lat, R.A.y + R.dir.y * sx + R.n.y * lat).setRotation(R.ang);
  });
  if (R) M.rr.forEach(q => { const p = m5Ring(C, q); if (q.done) { const k = 1 - (C.t - q.done) / 350; sh.fillStyle(0xffd27a, 0.6 * k).fillCircle(p.x, p.y, q.r * (1.1 - 0.4 * k)); return; } sh.fillStyle(D.color.red, 0.1 + 0.22 * p.k).fillCircle(p.x, p.y, q.r); sh.lineStyle(Math.max(4, 2.4 / z), D.color.red, 0.95).strokeCircle(p.x, p.y, q.r); sh.lineStyle(Math.max(3, 1.8 / z), 0xffffff, 0.85).strokeCircle(p.x, p.y, Math.max(4, q.r * (1 - p.k))); });
  // the two clocks, four seconds apart, and the radio: hiss, then nothing
  const ck = !!f.clocks && f.out == null, hud = V.hud; hud.clear(); V.ck.forEach((o, i) => { o.setVisible(ck); if (ck) o.setText((i ? 'HALE  ' : 'LONG HAUL  ') + m5drawClock(t - (i ? 4 : 0))); });
  const radio = ph !== 'dark' && f.out == null && !R; V.rd.setVisible(radio); if (radio) { const x0 = W / 2 - 110, y0 = D.clockY + 24, hiss = !f.hush; hud.lineStyle(2, hiss ? 0x8ff0a4 : 0x5b7a92, 0.85).beginPath(); hud.moveTo(x0, y0); for (let i = 1; i <= 44; i++) hud.lineTo(x0 + i * 5, y0 + (hiss ? Math.sin(i * 12.9898 + Math.floor(t * 24) * 78.233) * 43758.5453 % 1 * 7 : 0)); hud.strokePath(); }
  // what to do next, and the black
  V.mk.clear(); let k = 0; const W_ = K.marks; if (!M.act && !C.result && ph !== 'over') { if (ph === 'choice' && R) k = m5drawLanes(scene, V, C, tr, z, main); else { const p = m5storyGoal(C); if (p) m5drawMark(scene, V, k++, p, p.name, D.color.goal, h); } }
  for (let i = k; i < V.txt.length; i++) V.txt[i].setVisible(false);
  if (V.black) V.black.setAlpha(f.black ? m5Clamp((C.t - f.black) / 350) : 0);
  if (M.say && V.say !== M.sayAt) { V.say = M.sayAt; if (typeof toast === 'function') toast(scene, M.say, '#ffd37a'); }   // (a short note: once each)
}
function m5drawDrop(V) { V.all.concat(V.txt).forEach(o => { try { if (o) o.destroy(); } catch (e) { /* gone */ } }); }
