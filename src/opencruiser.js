// THE TITLE'S CRUISER, WORN IN (card space-game-title-briefing-one-shot; PLAY LANE ONLY, NOT FOR MAIN). Troy, 8 Dec 2026: "the cruiser may need some treatment to look better. its a bit dull looking", then, the same evening:
// "make sure the ship doesnt look TOO good.. as in TOO expensive. b/c the ship is not a military grade ship." So this is not a new ship and not a warship: it is the opening's own side-on cruiser (src/openart.js OPENART.ship) with DEPTH
// (raised ribs, the shadow her upper works cast on her back, her engines' light on her stern) and a WORKING LIFE (plates of another colour bolted over old damage, a stripe that has worn through, scratches, soot behind the vents,
// a pipe run along her belly, a gun bolted on that is not her make, one engine bell from another yard), and three more running lights. Painted over her picture once, on the same layer; the lights each frame.
// Her shape, her viewport and everything the camera goes in through are untouched. Drawn with paths: no image. No simulation number is read or changed.
// SWITCH  CAMP.flags.opencruiser (on), ?opencruiser=0 shows her as she was.
const OPENCRUISER = {
  addr: 'opencruiser',
  ribs: { x0: 404, x1: 1000, step: 74, w: 5 },                                        // raised ribs along her hull (her units: 1160 by 420)
  plates: [ // x, y, w, h, the plate's colour: each is a patch over old damage, in whatever paint was to hand
    [452, 150, 60, 22, 'rgba(150,92,56,0.42)'], [548, 190, 40, 16, 'rgba(214,226,236,0.34)'], [724, 172, 50, 20, 'rgba(52,74,88,0.46)'], [842, 196, 46, 15, 'rgba(160,146,96,0.36)'],
    [300, 150, 44, 28, 'rgba(112,136,112,0.34)'], [146, 222, 54, 26, 'rgba(150,92,56,0.36)'], [936, 222, 40, 14, 'rgba(214,226,236,0.26)'], [690, 228, 34, 14, 'rgba(52,74,88,0.4)']
  ],
  worn: [[232, 30], [412, 22], [566, 46], [806, 26], [958, 20]],                       // where the stripe has worn through: x and how long
  soot: [[118, 170, 70, 26], [112, 236, 78, 24], [500, 168, 46, 9], [784, 181, 60, 8], [1010, 204, 40, 6], [330, 262, 60, 10]], // x, y, rx, ry: behind the engines, and streaks running aft from a vent
  gun: { x: 598, y: 143 },                                                             // the gun bolted on her back (its foot's middle, on her top line)
  pipe: { x0: 524, x1: 812, y: 259 },                                                  // a pipe run along her belly
  lights: [[486, 95, '#ffb454', 1.9, 0.0], [72, 139, '#ffffff', 2.6, 1.3], [470, 291, '#ff5a46', 1.4, 0.6]] // x, y, colour, how fast it blinks, where in its turn it starts
};
function openCruiserOn() { // the address (?opencruiser=0 or =1), then the table's switch
  try { const m = typeof location !== 'undefined' && location && /[?&]opencruiser=([^&#]*)/.exec(String(location.search || '')); if (m) { const v = typeof addrSwitch === 'function' ? addrSwitch(m[1]) : null; if (v !== null) return v; } } catch (e) {}
  return typeof campFlag === 'function' && !!campFlag('opencruiser');
}
// a light's brightness at t seconds (0 to 1): a short flash each turn, dim between
const openCruiserBlink = (t, rate, at) => { const u = ((t * rate / 6.283 + at) % 1 + 1) % 1; return u < 0.12 ? 1 : 0.14; };
// over her picture, once (ctx in her units, straight after OPENART.ship)
function openCruiserPaint(ctx) {
  const A = OPENART, C = OPENCRUISER, S = A.SHIP;
  // the engine bell from another yard: bronze, banded
  { const [x, y, r] = S.noz[2]; ctx.save(); ctx.beginPath(); ctx.moveTo(x + 22, y - r * 0.7); ctx.lineTo(x - 18, y - r); ctx.lineTo(x - 18, y + r); ctx.lineTo(x + 22, y + r * 0.7); ctx.closePath(); ctx.clip(); ctx.fillStyle = 'rgba(176,112,58,0.6)'; ctx.fillRect(x - 20, y - r, 44, 2 * r); ctx.fillStyle = 'rgba(20,10,4,0.55)'; [x - 6, x + 8].forEach(bx => ctx.fillRect(bx, y - r, 2.5, 2 * r)); ctx.restore(); }
  ctx.save(); A.hullPath(ctx); ctx.clip();
  // depth: her upper works throw a shadow on her back; her engines light her stern; raised ribs, each with a lit edge and a shadow
  let g = ctx.createLinearGradient(0, 132, 0, 158); g.addColorStop(0, 'rgba(4,10,18,0.42)'); g.addColorStop(1, 'rgba(4,10,18,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(140, 132); ctx.lineTo(378, 132); ctx.lineTo(430, 158); ctx.lineTo(140, 158); ctx.fill();
  g = ctx.createLinearGradient(56, 0, 250, 0); g.addColorStop(0, 'rgba(255,150,60,0.22)'); g.addColorStop(1, 'rgba(255,150,60,0)'); ctx.fillStyle = g; ctx.fillRect(56, 120, 200, 170);
  for (let x = C.ribs.x0; x <= C.ribs.x1; x += C.ribs.step) { if (Math.abs(x - 660) < 40) continue; const w = C.ribs.w; ctx.fillStyle = 'rgba(240,248,255,0.13)'; ctx.beginPath(); ctx.moveTo(x, 96); ctx.lineTo(x + 1.6, 96); ctx.lineTo(x - 4.4, 296); ctx.lineTo(x - 6, 296); ctx.fill();
    ctx.fillStyle = 'rgba(120,140,158,0.07)'; ctx.beginPath(); ctx.moveTo(x + 1.6, 96); ctx.lineTo(x + w, 96); ctx.lineTo(x + w - 6, 296); ctx.lineTo(x - 4.4, 296); ctx.fill(); ctx.fillStyle = 'rgba(4,10,18,0.24)'; ctx.beginPath(); ctx.moveTo(x + w, 96); ctx.lineTo(x + w + 3, 96); ctx.lineTo(x + w - 3, 296); ctx.lineTo(x + w - 6, 296); ctx.fill(); }
  // a working life: patches, each bolted at its corners
  C.plates.forEach(([x, y, w, h, col], i) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); ctx.strokeStyle = 'rgba(6,12,22,0.5)'; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1); ctx.fillStyle = 'rgba(240,248,255,0.22)'; ctx.fillRect(x + 1, y + 1, w - 2, 1);
    ctx.fillStyle = 'rgba(6,12,22,0.7)'; [[3, 3], [w - 3, 3], [3, h - 3], [w - 3, h - 3]].forEach(([bx, by]) => { ctx.beginPath(); ctx.arc(x + bx, y + by, 0.9, 0, 7); ctx.fill(); }); if (i % 3 === 0) { ctx.fillStyle = 'rgba(70,36,16,0.3)'; ctx.fillRect(x + w * 0.3, y + h, 2, 9 + i); } }); // (rust runs down from some)
  // the stripe has worn through, and is scratched
  C.worn.forEach(([x, w]) => { const y = 210 + (x - 140) * 0.0047; ctx.fillStyle = 'rgba(96,118,136,0.92)'; ctx.fillRect(x, y - 1.5, w, 7.5); ctx.fillStyle = 'rgba(47,216,204,0.5)'; ctx.fillRect(x + w * 0.3, y + 1, w * 0.25, 1.5); });
  ctx.strokeStyle = 'rgba(240,248,255,0.2)'; ctx.lineWidth = 0.8; for (let i = 0; i < 22; i++) { const x = 160 + A.rnd(i + 900) * 880, y = 150 + A.rnd(i + 930) * 110, l = 8 + A.rnd(i + 960) * 22; if (Math.abs(x - 660) < 50 && Math.abs(y - 196) < 30) continue; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - l, y + l * (0.12 + A.rnd(i + 990) * 0.2)); ctx.stroke(); }
  // soot: behind the engines, and running aft from the vents
  C.soot.forEach(([x, y, rx, ry]) => { ctx.save(); ctx.translate(x, y); ctx.scale(1, ry / rx); const s = ctx.createRadialGradient(0, 0, 0, 0, 0, rx); s.addColorStop(0, 'rgba(8,8,10,0.5)'); s.addColorStop(0.6, 'rgba(8,8,10,0.22)'); s.addColorStop(1, 'rgba(8,8,10,0)'); ctx.fillStyle = s; ctx.beginPath(); ctx.arc(0, 0, rx, 0, 7); ctx.fill(); ctx.restore(); });
  // the pipe run along her belly, with its clamps and one bend up to the pod
  { const p = C.pipe; ctx.fillStyle = '#6f5f4c'; ctx.fillRect(p.x0, p.y, p.x1 - p.x0, 3.6); ctx.fillStyle = 'rgba(255,236,200,0.35)'; ctx.fillRect(p.x0, p.y, p.x1 - p.x0, 1); ctx.fillStyle = 'rgba(4,8,14,0.5)'; ctx.fillRect(p.x0, p.y + 3.6, p.x1 - p.x0, 1.6);
    ctx.fillStyle = '#6f5f4c'; ctx.fillRect(p.x1 - 3.6, p.y - 8, 3.6, 8); ctx.fillStyle = '#2c3540'; for (let x = p.x0 + 18; x < p.x1 - 8; x += 44) ctx.fillRect(x, p.y - 1.2, 4, 6.2); }
  ctx.restore();
  // the gun bolted on her back: an olive foot, a low housing, two barrels (not her make, not her paint)
  { const G = C.gun; ctx.fillStyle = '#4a5440'; ctx.fillRect(G.x - 15, G.y - 5, 30, 6); ctx.fillStyle = '#5f6b52'; ctx.beginPath(); ctx.moveTo(G.x - 10, G.y - 5); ctx.lineTo(G.x - 6, G.y - 14); ctx.lineTo(G.x + 9, G.y - 14); ctx.lineTo(G.x + 13, G.y - 5); ctx.fill(); ctx.fillStyle = 'rgba(240,248,255,0.3)'; ctx.fillRect(G.x - 6, G.y - 14, 15, 1.2);
    ctx.strokeStyle = '#39422f'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(G.x + 8, G.y - 11); ctx.lineTo(G.x + 40, G.y - 16); ctx.moveTo(G.x + 9, G.y - 8); ctx.lineTo(G.x + 41, G.y - 12.5); ctx.stroke(); ctx.fillStyle = 'rgba(6,12,22,0.75)'; [-12, -4, 4, 12].forEach(b => { ctx.beginPath(); ctx.arc(G.x + b, G.y - 2, 0.9, 0, 7); ctx.fill(); }); }
}
// her extra running lights, each frame (her units; t in seconds; after OPENART.shipBurn)
function openCruiserLights(ctx, t) {
  const A = OPENART; OPENCRUISER.lights.forEach(([x, y, col, rate, at]) => { const b = openCruiserBlink(t, rate, at); A.glow(ctx, x, y, 11, 11, col, 0.85 * b); ctx.fillStyle = col; ctx.globalAlpha = 0.5 + 0.5 * b; ctx.fillRect(x - 1.2, y - 1.2, 2.4, 2.4); ctx.globalAlpha = 1; });
}
