// ---------- THE BOMBERS ARE PLAIN TO SEE (Troy, 20 Dec 2026: "make the bombers visually obvious") ----------
// A torpedo boat (src/camptorpedo.js: it flies past the fighters at the transport, a miner or the cruiser) is the bomber he hunts. Each one that is on its way (campTorpedoThreats) wears:
//   a pulsing red ring (the same size on the screen at any zoom), faster while it arms its tube;  a small BOMBER tag over it;  a thin dashed red line from it to the ship it goes for.
// Drawing only: the sim is read (the threats list), nothing is written. Switch: CAMP.flags.bombermark (ON, set here), ?bombermark=0 in the address: none.
//   campBomberMarks(C)              PURE: [{ id, x, y, tx, ty, arming }] the boats to mark now and where their prey is
//   campBomberPulse(t, arming)      PURE: 0..1, the ring's pulse at t ms
// With the new ship look on every hostile mark is pink (red is retired there, tests/shiplookpink.mjs): the ring and the line take the look's hostile colour and the tag its light pink; with the look off they are the red of the table.
function campBomberLook() { return typeof slookOn === 'function' && slookOn() && typeof SLOOK === 'object' && SLOOK && SLOOK.C ? SLOOK : null; }
function campBomberColor() { const L = campBomberLook(); return L && typeof slookInt === 'function' ? slookInt(L.C.foe) : CAMPBOMBER.color; }
function campBomberText() { const L = campBomberLook(); return L && L.text && L.text.foe ? L.text.foe : CAMPBOMBER.text; }
const CAMPBOMBER = { color: 0xff4a3a, text: '#ff9c8c', r: 22, w: 2.2, pulse: 900, armPulse: 300, a: [0.45, 1], line: { w: 1.3, a: 0.6, dash: 12, gap: 9 }, label: { size: 11, dy: 34 }, depth: 8.5 };
if (typeof CAMP === 'object' && CAMP && CAMP.flags && CAMP.flags.bombermark === undefined) CAMP.flags.bombermark = true;
function campBomberAddrOff() { try { return typeof location !== 'undefined' && !!location && /[?&]bombermark=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || '')); } catch (e) { return false; } }
const campBomberOn = () => typeof CAMP === 'object' && !!CAMP && !!CAMP.flags && !!CAMP.flags.bombermark && !campBomberAddrOff();
function campBomberMarks(C) {
  if (!C || !C.by || typeof campTorpedoThreats !== 'function') return [];
  return campTorpedoThreats(C).filter(t => t.kind === 'boat').map(t => { const u = C.by[t.id], g = C.by[t.target]; return u && g ? { id: u.id, x: u.x, y: u.y, tx: g.x, ty: g.y, arming: !!u.arming } : null; }).filter(Boolean);
}
function campBomberPulse(t, arming) { const P = arming ? CAMPBOMBER.armPulse : CAMPBOMBER.pulse; return 0.5 - 0.5 * Math.cos(((+t || 0) % P) / P * Math.PI * 2); }
function campBomberClear(s) { const Q = s && s.juice && s.juice.bomber; if (!Q) return; if (Q.g) { Q.g.clear(); Q.g.setVisible(false); } Object.keys(Q.tags).forEach(id => Q.tags[id].setVisible(false)); }
if (typeof campJuicePart === 'function') campJuicePart({
  id: 'bombermark', flag: 'bombermark',
  reset(s) { s.juice.bomber = { g: null, tags: {} }; },
  idle(s) { campBomberClear(s); },
  frame(s) {
    const Q = s.juice.bomber, C = s.camp, K = CAMPBOMBER; if (!Q || !C) return;
    if (!campBomberOn() || s.mode !== 'play' || s.mp || !s.add) { campBomberClear(s); return; }
    const L = campBomberMarks(C), cam = s.cameras && s.cameras.main, z = cam && cam.zoom > 0 ? cam.zoom : 1, now = (s.time && s.time.now) || 0;
    if (!L.length && !Q.g) return; // nothing to mark and nothing drawn yet: no layer is made
    if (!Q.g) { const g0 = typeof s.add.graphics === 'function' ? s.add.graphics() : null; if (!g0 || typeof s.add.text !== 'function' || ['setDepth', 'setVisible', 'clear', 'lineStyle', 'strokeCircle', 'lineBetween'].some(f => typeof g0[f] !== 'function')) return; Q.g = g0.setDepth(K.depth); } // (a scene that cannot draw it, a test's stand-in, is left alone: the piece never throws)
    const g = Q.g; g.clear(); g.setVisible(L.length > 0); const seen = {};
    L.forEach(m => {
      const p = campBomberPulse(now, m.arming), a = K.a[0] + (K.a[1] - K.a[0]) * p, r = (K.r + 4 * p) / z;
      g.lineStyle(K.w / z, campBomberColor(), a).strokeCircle(m.x, m.y, r);
      const dx = m.tx - m.x, dy = m.ty - m.y, d = Math.hypot(dx, dy), step = (K.line.dash + K.line.gap) / z;
      if (d > r * 2) { g.lineStyle(K.line.w / z, campBomberColor(), K.line.a); for (let s0 = r; s0 < d - r; s0 += step) { const s1 = Math.min(d - r, s0 + K.line.dash / z); g.lineBetween(m.x + dx / d * s0, m.y + dy / d * s0, m.x + dx / d * s1, m.y + dy / d * s1); } }
      let t = Q.tags[m.id];
      if (!t) t = Q.tags[m.id] = s.add.text(0, 0, typeof uiText === 'function' ? uiText('camp.bomber.tag') : 'BOMBER', { fontFamily: 'monospace', fontSize: K.label.size + 'px', color: campBomberText(), fontStyle: 'bold' }).setOrigin(0.5).setDepth(K.depth);
      t.setPosition(m.x, m.y - K.label.dy / z).setScale(1 / z).setAlpha(0.6 + 0.4 * p).setVisible(true); seen[m.id] = 1;
    });
    Object.keys(Q.tags).forEach(id => { if (!seen[id]) { Q.tags[id].destroy(); delete Q.tags[id]; } });
  }
});
