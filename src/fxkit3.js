// ---------- THE THIRD ROUND OF LOOKS' SMALL DRAWING KIT (Troy, 28 Dec 2026: the look mocks 28, 29 and 31) ----------
// Three looks draw with it: src/seemissile.js (missiles you can follow), src/seeboost.js (a boost you can see) and src/feelmiss.js (near misses you can feel). Each is a feature of its own
// with its own switch; this file has NO switch and draws nothing by itself. It adds to the damage looks' kit (src/hurtkit.js: the one atlas and the pools of plain Images) what those three need:
//   fxKit3Frame(name, draw)        a cell of the damage looks' atlas painted once under a name (made again by itself when the atlas is made again); 'h0', the soft light, when the atlas is full
//   fxKit3Smoke()                  a white puff of smoke WITH BODY (the mocks' own: whole at its middle, 0.8 at 45 percent, 0.28 at 80, clear at its edge): tint it to the smoke's colour
//   fxKit3White()                  a white light with a hard middle: tint it to a pale colour
//   fxKit3G(s, name, depth)        a Graphics of this scene for thin lines, IN THE PLAIN BLEND (made once a battle under that name), or null where none can be made
//   fxKit3Oval(g, x, y, rx, ry, rot)   an oval ring in straight pieces (a Graphics has no turned oval); the pieces drawn
//   fxKit3Ease(x), fxKit3Clamp(x, a, b)   the mocks' own smooth step (0 to 1) and clamp
// EVERY LIGHT OF THE THREE LOOKS IS IN THE PLAIN BLEND (the brief, and commit 3da00def): an added picture on the world camera's own layer darkens the whole square round itself, so a light is
// a soft round picture laid over, which changes nothing where it is clear. THE PICTURE ONLY: nothing here reads or writes the sim.
const FXKIT3 = {
  smoke: [[0, 1], [0.45, 0.8], [0.8, 0.28], [1, 0]],   // the puff's strength from its middle to its edge
  oval: 20                                             // straight pieces in an oval ring
};
const fxKit3Clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
const fxKit3Ease = x => { x = fxKit3Clamp(x, 0, 1); return x * x * (3 - 2 * x); };
function fxKit3Frame(name, draw) {
  if (typeof HURTKIT !== 'object' || !HURTKIT.ct || typeof hurtKitCell !== 'function') return null;
  const F = HURTKIT.F, X = F.fx3 || (F.fx3 = {}); return X[name] || (X[name] = hurtKitCell(draw));
}
function fxKit3Smoke() {
  return fxKit3Frame('smoke', c => { const g = c.createRadialGradient(48, 48, 0, 48, 48, 48); FXKIT3.smoke.forEach(q => g.addColorStop(q[0], 'rgba(255,255,255,' + q[1] + ')')); c.fillStyle = g; c.fillRect(0, 0, 96, 96); });
}
const fxKit3White = () => (typeof HURTKIT === 'object' && HURTKIT.ct && typeof hurtKitHard === 'function' ? hurtKitHard([255, 255, 255]) : null);
function fxKit3G(s, name, depth) {
  if (!s || !s.add || typeof s.add.graphics !== 'function') return null;
  const all = s._fx3g || (s._fx3g = {}); let g = all[name];
  if (!g || (g.active === false && !g.scene)) { g = s.add.graphics(); if (!g || typeof g.lineBetween !== 'function') return null; if (typeof g.setDepth === 'function') g.setDepth(depth); all[name] = g; }
  return g;
}
function fxKit3Oval(g, x, y, rx, ry, rot) {
  const n = FXKIT3.oval, c = Math.cos(rot || 0), s = Math.sin(rot || 0); let px = x + rx * c, py = y + rx * s, k = 0;
  for (let i = 1; i <= n; i++) { const a = i / n * Math.PI * 2, ex = Math.cos(a) * rx, ey = Math.sin(a) * ry, qx = x + ex * c - ey * s, qy = y + ex * s + ey * c; g.lineBetween(px, py, qx, qy); px = qx; py = qy; k++; }
  return k;
}
