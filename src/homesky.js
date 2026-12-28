// ---------- EARTH AND THE MOON AT THE START: the rules (Troy, 28 Dec 2026: mock 24 of the look page; the picture is src/homeskydraw.js) ----------
// The first part of Mission 1.1 (the launch at the Lunar Base and the road's first stretch: src/m1look.js m1lookPart) had the Moon's limb filling the sky and a small far Earth.
// Mission 1 now LEAVES HOME: Earth is huge in the upper right of the sky, with a thin blue air round it and city lights on its night side; the Moon is beyond, smaller, in the
// upper left; the Lunar Base is a painted shipyard that turns (src/outpostart.js); and five ships of the yard's traffic cross the sky in their lanes, each with a blinking lamp.
// While this look is up the limb and the small Earth of src/m1look.js are not drawn (that file is untouched: it shows them again the frame this look is off).
// LOOKS ONLY. Only the camera, the mission clock and the places are read. Pure: no Phaser, no page (tests/feat-homesky.mjs calls these).
// Switch: the feature `homesky` (src/feat_homesky.js), a row under `cinebg`; ?homesky=0 is the start as it was.
//   homeSkyOn()                      the switch (the feature and the masters over it)
//   homeSkyPart(C)                   PURE: is this battle in the first part of 1.1
//   homeSkyOf(C)                     PURE: the place Luna of the battle's level, or null
//   homeSkyFade(k, on, ms)           PURE: the look's strength after ms more: it comes in over HOMESKY.fade.on ms and goes over .off
//   homeSkyAt(W, p, mx, my, z, u, t, out)   PURE: a world of the sky (HOMESKY.earth or .moon) for a view whose middle is (mx, my) at zoom z: [dx, dy, r] px from the view's middle
//   homeSkyCities()                  PURE: the city lights on the disc: [{ x, y (shares of the radius), ph, dark (0 to 1: how deep in the night side) }], the night side's only
//   homeSkyCityA(c, t)               PURE: a city's strength at t s
//   homeSkyShip(i, t, out)           PURE: the i-th ship of the traffic at t s: [x, y (mock px from the view's middle), rot, lamp (its lamp's strength)]
const HOMESKY = {
  fade: { on: 900, off: 1200 },               // ms (src/m1look.js M1LOOK.fade's own)
  moon: { world: { kind: 'rock', seed: 3, r: 900 }, id: 'luna',     // (the picture is the one the backdrop paints for the limb, src/cinebg.js cineBgStory: the same spec, so it is painted once for both)
    at: [-490, -330], r: 230, par: 0.012, sway: 0, swayRate: 0, depth: -7.9 },
  earth: { world: { kind: 'rock', seed: 2, r: 150, R: 300, pad: 1.1 }, id: 'earth', at: [680, -510], r: 600, par: 0.03, sway: 20, swayRate: 0.04, depth: -7.89,
    air: { in: -2, out: 7, ink: 'rgba(120,190,255,0.45)' },                // the thin blue air: a ring from 2 px inside the limb to 7 px outside it (of a 600 px Earth)
    halo: { k: 1.08, color: [90, 160, 255], a: 0.35, depth: -7.895 } },   // and a soft blue glow behind it
  city: { n: 700, reach: 0.96, grid: 6, odds: 0.45, night: -0.12, from: 0.15, gain: 4, rx: 2.2, ry: 1.6, color: [255, 196, 110], a: 0.55, wave: 0.25, depth: -7.885 },
  yard: { s: 0.7, spin: 0.04, depth: 2, cull: 200 },
  traffic: { n: 5, kinds: ['tender', 'miner'], L: [24, 2], rate: 0.05, lag: 0.2, y: [-112, 56], bob: 10, reach: 600, thr: 0.6, color: [255, 214, 150], tail: 40, depth: -7.8, a: 0.9, near: [2500, 5000],
    lamp: { r: 3, up: 6, rate: 1.5, low: 0.2, colors: [[255, 80, 80], [90, 255, 140]] } }
};
function homeSkyOn() { return typeof campFeatureOn === 'function' && campFeatureOn('homesky'); }
function homeSkyPart(C) { return typeof m1lookPart === 'function' ? m1lookPart(C) : !!C && !C.result && C.level === 1 && !!C.L && C.L.id === 'escort' && !!C.m1 && !C.m1.m2 && C.m1.hail === 'wait'; }
function homeSkyOf(C) { const pl = C && typeof campPlaces === 'function' ? campPlaces(C.level) : null, p = pl ? pl.luna : null; return p && isFinite(p.x) && isFinite(p.y) ? p : null; }
function homeSkyFade(k, on, ms) { const F = HOMESKY.fade, v = (k > 0 ? k : 0) + (on ? ms / F.on : -ms / F.off); return v < 0 ? 0 : v > 1 ? 1 : v; }
function homeSkyAt(W, p, mx, my, z, u, t, out) { out = placeKitSkyAt(W.at, W.par, p, mx, my, z, u, out || [0, 0, 0]); if (W.sway) out[0] -= W.sway * u * Math.sin((+t || 0) * W.swayRate); out[2] = W.r * u; return out; }
function homeSkyCities() {
  const K = HOMESKY.city, h = placeKitHash, L = typeof CINE_LOOK === 'object' && CINE_LOOK ? CINE_LOOK.sun : [-0.75, -0.66], out = [];
  for (let i = 0; i < K.n; i++) { const x = h(i * 2.3 + 40) * 2 - 1, y = h(i * 3.7 + 41) * 2 - 1; if (x * x + y * y > K.reach) continue;
    if (h(Math.floor(x * K.grid) * 13 + Math.floor(y * K.grid) * 7) < K.odds) continue;              // (cities gather: whole squares of the ground have none)
    const lit = x * L[0] + y * L[1]; if (lit > K.night) continue;                                      // the day side shows no lights
    const dark = (-lit - K.from) * K.gain; if (!(dark > 0)) continue; out.push({ x, y, ph: h(i * 5.1) * 9, dark: dark > 1 ? 1 : dark }); }
  return out;
}
function homeSkyCityA(c, t) { const K = HOMESKY.city; return (K.a + K.wave * Math.sin(t + c.ph)) * c.dark; }
function homeSkyShip(i, t, out) { // odd ones cross from the right, even ones from the left; each bobs a little in its lane
  const K = HOMESKY.traffic, v = t * K.rate + i * K.lag, q = v - Math.floor(v), odd = i % 2 === 1; out = out || [0, 0, 0, 0];
  out[0] = (odd ? 1 - 2 * q : 2 * q - 1) * K.reach; out[1] = K.y[0] + K.y[1] * i + Math.sin(q * 6 + i) * K.bob; out[2] = odd ? Math.PI : 0; out[3] = Math.floor(t * K.lamp.rate + i) % 2 ? 1 : K.lamp.low; return out;
}
