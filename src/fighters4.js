// ---------- THE FIGHTERS, ROUND 4: a ship of its own for each pilot (card orch-fighters-r4; Troy, 17 Dec 2026: "i love xwings, awings.. vipers from bsg.. some ships in elite dangerous"; of the round 4 mock-up: "oh fun! love it already") ----------
// Until now the three pilots flew one ship, the Lance, in three paints. Now each has a machine of its own, a used one, with colour as an accent on pale worn metal (the outlines are our own, in the spirit of the ships he named):
//   Hale   the VIPER: a long-nosed interceptor. Three engine bells, a tail fin, a gold stripe down the spine, blue wing tips.
//   Pim    the DART: a flat wedge. Two big engines at the corners, a cannon on each wing tip, orange flashes, a yellow centre line.
//   Noor   the CROSS: a slim hull with four blades spread in an X, an engine and a long gun on each, purple bands, lilac tips, a violet engine glow.
//   the wing (a fighter that is not a pilot's first ship)   the FACET: grey plates and nothing else, darker than the three, so that they stand out.
// LOOK ONLY. The ships are as long as they were, they fly, turn, shoot and are hit as they did: no number of the sim is read into a rule or written, no random number, no clock. Nothing is drawn on the cruiser
// (the fighters parked on her deck are the picture they were), and no ship has a jet that points forward.
// The game's own two painters draw them, so the light (from the upper left), the shadow, the roll and the flames are the ones every ship of his has:
//   the flat picture (src/look3dpaint.js look3dPaint) is given a DESIGN of the usual kind (parts, canopy, engines, lines), with the colour of its engines (rgb) and of its canopy (glass);
//   the solid ship of ace flight (src/aceflightbody.js campBodyMesh, which is what the page he plays draws) is given a SHAPE made here from the same outlines (fighters4Mesh), with a few things painted on top of it (fighters4Top).
// Each pilot's engine flame, the thin trail behind it (src/campjuicetrail.js) and the ribbons off the wing tips (src/aceflightlook.js) are in the pilot's own colour.
// Noor is purple everywhere (Troy chose it): while the switch is on her uniform in the cast table (src/crewlook.js) is the same purple, so her portrait and everything that reads the uniform follow.
// THE SWITCH: CAMP.flags.fighters4, false in the table (the plain Node tests and the bots see the ships they pin), ON on the page he plays (campLanePage, below); the address ?fighters4=0 is the old look exactly, ?fighters4=1 the new anywhere.
//   fighters4On()               the switch              fighters4Set(on)   a test's way: true or false whatever the address says, null gives it back
//   fighters4Who(C, u)          PURE: 'hale' | 'noor' | 'pim' | 'grey' for one of his fighters, else null (C may be null: then every pilot's ship is the pilot's own)
//   fighters4Design(C, u)       the design a fighter is painted from, the same object every time; null: the picture it had (off, or not one of his fighters)
//   fighters4Trail(C, u)        the colour of a pilot's trail and ribbons as a number; 0: the side's own (the grey wing, off)
//   fighters4Mesh(S)            the solid shape of a design, for campBodyMesh              fighters4Top(ctx, B, M, o)   what is painted on top of it, from campBodyPaint
//   fighters4Uniform()          puts Noor's uniform on or back, as the switch says (asked at load and whenever a design is)
const FIGHTERS4 = {
  addr: 'fighters4', memo: { s: null, v: null }, forced: null,
  C: { hale: { c: '#3d7fd0', trim: '#f2b632', glow: '#5aa8ff' }, pim: { c: '#ff8420', trim: '#ffe45c', glow: '#ff9a40' }, noor: { c: '#7e48c8', trim: '#e6d4ff', glow: '#a98bff' }, grey: { c: '#8f98a4', trim: '#b6bdc7', glow: '#2fb4ff' } }, // the mock's: the accent, the trim, the engines' glow
  M: { hull: '#cfd6de', pl1: '#b4bdc8', pl2: '#9aa5b2', mech: '#6c7683', noz: '#444c58', gun: '#39414d', deck: '#e2e7ed', dark: '#1a2029', rim: '#e8edf2', line: '#141c28' }, // the metal: the hull's pale plate, two darker plates, the machinery, a nozzle, a gun, Pim's raised deck, a mouth, the canopy's frame, a panel line
  grey: ['#6f7782', '#828a96', '#5f6772', '#929aa6', '#9da5b0', '#767e8a'], // the wing's six plates, from the wing's front one to the tail's middle one
  cast: { wedge: 'hale', kara: 'noor', apollo: 'pim' },   // by the pilot's id (CAMP.pilots)
  uni: { noor: { main: '#7e48c8', dark: '#58308f', light: '#a98bff', trim: '#e6d4ff' } }, // Noor's uniform while the switch is on (it was teal with pink trim)
  worn: false, was: {},
  designs: null, meshes: new Map()
};
if (typeof campLanePage === 'function' && campLanePage() && typeof CAMP === 'object' && CAMP && CAMP.flags) CAMP.flags.fighters4 = true; // ON on the page he plays (as CAMP.flags.aceflight, src/aceflight.js); a Node test or a bot has the table's false

// ---- the switch ----
function fighters4AddrVal() { // what the address says: null (no word of it), true or false; read again only when the address changed
  try { const s = typeof location === 'object' && location && typeof location.search === 'string' ? location.search : '', M = FIGHTERS4.memo; if (s !== M.s) { const m = /[?&]fighters4=([^&#]*)/i.exec(s); M.s = s; M.v = m && typeof addrSwitch === 'function' ? addrSwitch(m[1]) : null; } return M.v; } catch (e) { return null; }
}
function fighters4Set(on) { FIGHTERS4.forced = on === null || on === undefined ? null : !!on; return fighters4On(); }
function fighters4On() {
  if (FIGHTERS4.forced !== null) return FIGHTERS4.forced;
  const a = fighters4AddrVal(); if (a !== null) return a;
  return typeof CAMP === 'object' && !!CAMP && !!CAMP.flags && CAMP.flags.fighters4 === true;
}
function fighters4Uniform() { // Noor's uniform: purple while the switch is on, her own again when it is off
  const on = fighters4On(), F = FIGHTERS4; if (on === F.worn || typeof CREWLOOK !== 'object' || !CREWLOOK || !CREWLOOK.CAST) return on;
  Object.keys(F.uni).forEach(id => { const p = CREWLOOK.CAST.find(q => q.id === id); if (!p || !p.uni) return; if (on) { F.was[id] = p.uni; p.uni = Object.assign({}, p.uni, F.uni[id]); } else if (F.was[id]) { p.uni = F.was[id]; delete F.was[id]; } });
  F.worn = on; return on;
}

// ---- who flies what ----
const fighters4Num = u => (typeof campFlightNum === 'function' ? campFlightNum(u) : parseInt(String(u.id).split('-').pop(), 10) || 0);
function fighters4Who(C, u) {
  if (!u || u.kind !== 'fighter' || u.team !== 'earth' || !fighters4On()) return null;
  const who = FIGHTERS4.cast[u.pilot]; if (!who) return 'grey';
  if (C && C.ships) { const n = fighters4Num(u); for (const s of C.ships) if (s !== u && s.kind === 'fighter' && s.team === 'earth' && s.hp > 0 && s.pilot === u.pilot && fighters4Num(s) < n) return 'grey'; } // a second ship of a squad is one of the wing: the pilot's own is the first
  return who;
}
function fighters4Design(C, u) { fighters4Uniform(); const who = fighters4Who(C, u); return who ? fighters4Designs()[who] : null; }
function fighters4Trail(C, u) { const who = fighters4Who(C, u); return who && who !== 'grey' ? parseInt(FIGHTERS4.C[who].glow.slice(1), 16) : 0; }

// ---- the designs (the mock's tables: points in units of the hull's length, nose at +x, one side; a part whose first and last points are on the centre line is the whole part) ----
const f4Mix = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(String(a).substr(i, 2), 16) * (1 - t) + parseInt(String(b).substr(i, 2), 16) * t).toString(16).padStart(2, '0')).join(''); // PURE
const f4Rgb = h => [1, 3, 5].map(i => parseInt(String(h).substr(i, 2), 16)).join(',');
const f4Band = (q, a, b) => { const l = (p, r, k) => [p[0] + (r[0] - p[0]) * k, p[1] + (r[1] - p[1]) * k]; return [l(q[0], q[1], a), l(q[0], q[1], b), l(q[3], q[2], b), l(q[3], q[2], a)]; }; // a band across a wing, from the share a to the share b of its span
const f4Whole = P => P.concat(P.slice(1, -1).reverse().map(q => [q[0], -q[1]]));
const f4Part = (P, c, h, flat) => { const sym = P[0][1] === 0 && P[P.length - 1][1] === 0, q = { p: sym ? f4Whole(P) : P, c, h }; if (sym) q.raw = 1; if (flat) q.flat = 1; return q; };
const f4Gun = (x0, x1, y, hw) => [[x0, y - hw], [x1, y - hw], [x1, y + hw], [x0, y + hw]];
const F4 = { // the outlines both painters share (the mock's, moved so that the middle of each hull is at 0)
  hale: { wing: [[-.18, .09], [-.42, .34], [-.54, .34], [-.48, .1]], hull: [[.58, 0], [.52, .025], [.22, .05], [-.06, .075], [-.3, .085], [-.5, .065], [-.5, 0]], block: [[-.28, 0], [-.28, .13], [-.34, .15], [-.58, .15], [-.58, 0]], intake: [[-.08, .07], [-.11, .118], [-.3, .128], [-.3, .07]] },
  pim: { hull: [[.49, 0], [.43, .045], [-.17, .27], [-.31, .27], [-.35, .1], [-.35, 0]], pod: [[-.09, .135], [-.13, .25], [-.47, .25], [-.5, .2], [-.47, .135]], deck: [[.23, 0], [.13, .06], [-.27, .075], [-.33, 0]], flash: [[.33, .07], [-.07, .22], [-.14, .22], [.23, .075]] },
  noor: { fore: [[-.17, .06], [-.01, .5], [-.1, .5], [-.3, .06]], aft: [[-.3, .06], [-.43, .43], [-.51, .43], [-.45, .06]], hull: [[.53, 0], [.47, .022], [.17, .04], [-.13, .06], [-.43, .065], [-.49, .04], [-.49, 0]] },
  grey: { a: [[.3, .1], [-.1, .3], [0, .09]], b: [[0, .09], [-.1, .3], [-.34, .3], [-.3, .12]], c: [[-.3, .12], [-.34, .3], [-.44, .16]], d: [[.44, 0], [.3, .1], [0, .09], [0, 0]], e: [[0, 0], [0, .09], [-.3, .12], [-.3, 0]], f: [[-.3, 0], [-.3, .12], [-.44, .16], [-.44, 0]] }
};
function fighters4Designs() {
  if (FIGHTERS4.designs) return FIGHTERS4.designs;
  const M = FIGHTERS4.M, K = FIGHTERS4.C, G = FIGHTERS4.grey, H = F4.hale, P = F4.pim, N = F4.noor, Y = F4.grey;
  const rgb = g => ({ a: f4Rgb(g), b: f4Rgb(f4Mix(g, '#ffffff', 0.3)), n: f4Rgb(f4Mix(g, '#ffffff', 0.7)) }), glass = g => f4Mix(g, '#0c1624', 0.55);
  const guns = L => L.reduce((o, g) => o.concat([{ p: f4Gun(g[0], g[1], g[2], .007), c: M.gun, h: .3, flat: 1 }, { p: f4Gun(g[0], g[0] + .11, g[2], .018), c: M.mech, h: .3, flat: 1 }]), []);
  const make = (who, name, seed, w, parts, canopy, engines, lines) => ({ name, f4: who, seed, w, big: 0, parts, canopy, engines, flaps: [], lines, rgb: rgb(K[who].glow), glass: who === 'grey' ? '#1c2f45' : glass(K[who].glow), glow: K[who].glow });
  FIGHTERS4.designs = {
    hale: make('hale', 'Viper', 41, .3, [f4Part(H.wing, M.pl1, .2), f4Part(H.block, M.pl2, .4), f4Part(H.intake, M.mech, .45), f4Part(H.hull, M.hull, .55),
      f4Part([[.52, 0], [.52, .012], [-.12, .022], [-.12, 0]], K.hale.trim, .56, 1), f4Part(f4Band(H.wing, .78, 1), K.hale.c, .2, 1), f4Part(f4Band(H.wing, .58, .66), K.hale.trim, .2, 1),
      { p: f4Gun(-.54, -.3, 0, .011), c: M.mech, h: .9, raw: 1, flat: 1 }].concat(guns([[-.12, .12, .1]])),
    [.09, 0, .1, .036], [[-.58, 0, .042], [-.58, .1, .042]], [[.36, 0, .36, .038], [.22, 0, .22, .05], [-.16, 0, -.16, .08], [-.38, 0, -.38, .15], [-.28, .16, -.5, .22]]),
    pim: make('pim', 'Dart', 43, .3, [f4Part(P.hull, M.hull, .4), f4Part(P.pod, M.pl2, .5), f4Part(P.deck, M.deck, .6),
      f4Part(P.flash, K.pim.c, .42, 1), f4Part([[-.17, .135], [-.17, .25], [-.23, .25], [-.23, .135]], K.pim.c, .52, 1), f4Part([[.47, 0], [.47, .01], [.15, .014], [.15, 0]], K.pim.trim, .62, 1), f4Part([[-.11, 0], [-.11, .014], [-.33, .014], [-.33, 0]], K.pim.trim, .62, 1)].concat(guns([[-.27, .15, .29]])),
    [0, 0, .085, .045], [[-.5, .192, .055]], [[.28, 0, .23, .1], [.03, .08, -.02, .2], [-.27, .08, -.27, .135], [-.35, .135, -.35, .25]]),
    noor: make('noor', 'Cross', 47, .3, [f4Part(N.aft, M.pl1, .12), f4Part(N.fore, M.pl1, .28), f4Part([[-.13, .07], [-.13, .115], [-.48, .115], [-.48, .07]], M.pl2, .4), f4Part([[-.21, .125], [-.21, .17], [-.48, .17], [-.48, .125]], M.pl2, .3), f4Part(N.hull, M.hull, .55),
      f4Part(f4Band(N.fore, .5, .62), K.noor.c, .28, 1), f4Part(f4Band(N.fore, .9, 1), K.noor.trim, .28, 1), f4Part(f4Band(N.aft, .5, .64), K.noor.c, .12, 1), f4Part(f4Band(N.aft, .9, 1), K.noor.trim, .12, 1),
      f4Part([[.39, 0], [.39, .028], [.33, .032], [.33, 0]], K.noor.c, .56, 1), f4Part([[-.23, 0], [-.23, .02], [-.43, .02], [-.43, 0]], K.noor.c, .56, 1),
      { p: [0, 1, 2, 3, 4, 5, 6, 7].map(i => [-.16 + .022 * Math.cos(i * Math.PI / 4), .022 * Math.sin(i * Math.PI / 4)]), c: K.noor.trim, h: .8, raw: 1, flat: 1 }].concat(guns([[-.11, .27, .5], [-.47, -.17, .43]])),
    [.01, 0, .085, .034], [[-.48, .0925, .026], [-.48, .1475, .026]], [[.17, 0, .17, .04], [-.13, 0, -.13, .06], [-.33, 0, -.33, .065], [-.28, .07, -.28, .17]]),
    grey: make('grey', 'Facet', 53, .3, [f4Part(Y.a, G[0], .2), f4Part(Y.b, G[1], .25), f4Part(Y.c, G[2], .2), f4Part(Y.d, G[3], .5), f4Part(Y.e, G[4], .55), f4Part(Y.f, G[5], .5)], [.14, 0, .07, .03], [[-.44, .08, .036]], [])
  };
  return FIGHTERS4.designs;
}

// ---- the solid shapes (for src/aceflightbody.js: the same builders its own two ships are made with, a hull from its ribs, a wing from its top and its bottom) ----
const f4Dk = c => f4Mix(c, '#000000', 0.14);
const f4Both = (P, f) => [1, -1].forEach(s => f(P.map(q => [q[0], q[1] * s]), s));
const f4Rows = (B, rows, y, o) => campBodyLoft(B, rows.map(q => campBodyRib(q[0], y, q[1], q[2], q[3], o.z || 0)), o); // a hull: rows of [x, half width, height above, depth below], nose first
const f4Skin = c => (i, j) => (j > 4 ? f4Dk(c) : c);
function f4Z(rows, x, y, z0) { // how high the top of a hull is at a place on it (a rib is flat across its middle half, then falls to its edge)
  let i = 0; while (i < rows.length - 2 && x < rows[i + 1][0]) i++;
  const a = rows[i], b = rows[i + 1], t = Math.max(0, Math.min(1, (a[0] - x) / (a[0] - b[0]))), w = a[1] + (b[1] - a[1]) * t, zt = a[2] + (b[2] - a[2]) * t, r = Math.min(1, Math.abs(y) / Math.max(1e-6, w));
  return (z0 || 0) + (r <= 0.5 ? zt : r <= 0.8 ? zt * (1 - 0.38 * (r - 0.5) / 0.3) : zt * 0.62 * (1 - (r - 0.8) / 0.2)) + 0.004;
}
function f4Lay(B, rows, P, c, o) { // paint laid on a hull's top: the outline P (a whole one), bent over the ribs it crosses
  const out = [], xs = rows.map(q => q[0]), z0 = o && o.z || 0;
  P.forEach((a, i) => { const b = P[(i + 1) % P.length]; out.push(a); xs.filter(x => (x - a[0]) * (x - b[0]) < -1e-9).sort((p, q) => (a[0] > b[0] ? q - p : p - q)).forEach(x => { const t = (x - a[0]) / (b[0] - a[0]); out.push([x, a[1] + (b[1] - a[1]) * t]); }); });
  B.top.push(Object.assign({ p: out.map(q => [q[0], q[1], f4Z(rows, q[0], q[1], z0)]), c }, o && o.d));
}
const f4Line = (B, rows, x0, y0, x1, y1, z0) => [1, -1].forEach(s => { if (s < 0 && y0 === 0 && y1 === 0) return; const n = 6, p = []; for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, y = (y0 + (y1 - y0) * i / n) * s; p.push([x, y, rows ? f4Z(rows, x, y, z0) : (z0 || 0)]); } B.top.push({ p, c: FIGHTERS4.M.line, a: 0.42, w: 0.005, px: 0.6 }); }); // a panel line
const f4Seam = (B, rows, x, z0) => { let i = 0; while (i < rows.length - 2 && x < rows[i + 1][0]) i++; const a = rows[i], b = rows[i + 1], w = (a[1] + (b[1] - a[1]) * (a[0] - x) / (a[0] - b[0])) * 0.96; B.top.push({ p: [-1, -.8, -.5, 0, .5, .8, 1].map(k => [x, k * w, f4Z(rows, x, k * w, z0)]), c: FIGHTERS4.M.line, a: 0.42, w: 0.005, px: 0.6 }); }; // one right across a hull
function f4Plate(B, P, zf, t, o) { campBodyLoft(B, [P.map(q => [q[0], q[1], zf(q[1]) + t / 2]), P.map(q => [q[0], q[1], zf(q[1]) - t / 2])], Object.assign({ k: 0 }, o)); } // a wing: zf(y) how high it is that far out
function f4Mark(B, P, zf, t, c) { B.D.push({ p: P.map(q => [q[0], q[1], zf(q[1]) + t / 2 + 0.003]), c, up: 1 }); B.D.push({ p: P.map(q => [q[0], q[1], zf(q[1]) - t / 2 - 0.003]), c, up: -1 }); } // paint on a wing, above and below
function f4Box(B, x0, x1, y, hw, z0, z1, o) { const ring = x => [[x, y + hw, z0], [x, y + hw, z1], [x, y - hw, z1], [x, y - hw, z0]]; campBodyLoft(B, [ring(x1), ring(x0)], Object.assign({ k: 1 }, o)); }
function f4Guns(B, x0, x1, y, z) { const M = FIGHTERS4.M; [1, -1].forEach(s => { f4Box(B, x0, x1, y * s, 0.007, z, z + 0.014, { c: M.gun, c0: M.dark }); f4Box(B, x0, x0 + 0.11, y * s, 0.018, z - 0.006, z + 0.026, { c: M.mech }); }); } // a barrel and the block it is mounted in, on each side
function f4Bell(B, x, y, z, r, glow) { // an engine bell: it flares toward its mouth; the soot on the hull in front of it and the lit rim are painted on top
  const M = FIGHTERS4.M, ring = (xx, rr) => { const o = []; for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * 2 * Math.PI; o.push([xx, y + Math.cos(a) * rr, z + Math.sin(a) * rr]); } return o; };
  campBodyLoft(B, [ring(x + 0.04, r * 0.8), ring(x - 0.035, r * 1.08)], { c: M.noz, c1: f4Mix(glow, '#ffffff', 0.55), m: -0.04 });
  B.nozzles.push([x - 0.035, y, z, r * 0.68]);
  B.top.push({ p: [[x + 0.07, y, z + r]], soot: r * 2.2 });
  B.top.push({ p: [[x - 0.022, y - r * 0.8, z + r * 0.7], [x - 0.04, y - r * 0.8, z + r * 0.7], [x - 0.04, y + r * 0.8, z + r * 0.7], [x - 0.022, y + r * 0.8, z + r * 0.7]], c: f4Mix(glow, '#ffffff', 0.55), lit: 1 });
}
function f4Canopy(B, cx, rx, ry, zb, glow) { // the glass: dark at the back, the pilot's colour toward the front (the grey wing's is plain), in a pale frame
  const M = FIGHTERS4.M, rows = [[cx + rx, 0.003, 0.003], [cx + rx * 0.45, ry, 0.026], [cx - rx * 0.6, ry, 0.03], [cx - rx, ry * 0.5, 0.014]];
  const tone = [glow ? f4Mix(glow, '#ffffff', 0.35) : '#5d7c9c', glow || '#35506e', glow ? f4Mix(glow, '#0c1624', 0.7) : '#0c1624'];
  campBodyLoft(B, rows.map(q => [[q[0], q[1], zb - 0.008], [q[0], q[1] * 0.6, zb + q[2]], [q[0], -q[1] * 0.6, zb + q[2]], [q[0], -q[1], zb - 0.008]]), { c: (i, j) => (j === 1 ? tone[i] : j === 3 ? '#0c1624' : f4Mix(tone[i], '#0c1624', 0.45)), k: 1, m: 0.1 });
  const half = [[cx + rx, 0], [cx + rx * 0.45, ry], [cx - rx * 0.6, ry], [cx - rx, ry * 0.5]];
  B.top.push({ p: half.concat(half.slice().reverse().map(q => [q[0], -q[1]])).map(q => [q[0], q[1], zb]), c: M.rim, a: 0.9, w: 0.011, px: 0.7, shut: 1, lit: 1 });
  [0.1, -0.5].forEach(k => B.top.push({ p: [[cx + rx * k, -ry, zb], [cx + rx * k, -ry * 0.6, zb + 0.028], [cx + rx * k, ry * 0.6, zb + 0.028], [cx + rx * k, ry, zb]], c: M.rim, a: 0.6, w: 0.005, px: 0.5, lit: 1 }));
}
function f4Faces(B, list) { // a faceted solid: [{ v: its corners, c, out: the way it faces (its corners are put that way round), k, m }]
  const nrm = V => { let x = 0, y = 0, z = 0; V.forEach((p, i) => { const q = V[(i + 1) % V.length]; x += (p[1] - q[1]) * (p[2] + q[2]); y += (p[2] - q[2]) * (p[0] + q[0]); z += (p[0] - q[0]) * (p[1] + q[1]); }); const l = Math.hypot(x, y, z); return l > 1e-7 ? [x / l, y / l, z / l] : null; }, E = {}, F = [];
  list.forEach(q => {
    let V = q.v, N = nrm(V); if (!N) return; if (N[0] * q.out[0] + N[1] * q.out[1] + N[2] * q.out[2] < 0) { V = V.slice().reverse(); N = nrm(V); }
    const at = B.P.length, v = V.map((p, i) => at + i); V.forEach(p => B.P.push(p)); const f = { v, n: N, c: q.c, k: q.k, m: q.m || 0, e: [], i: 0 }; F.push(f);
    v.forEach((p, i) => { const r = v[(i + 1) % v.length], key = [B.P[p], B.P[r]].map(w => w.map(u => u.toFixed(4)).join()).sort().join('|'); (E[key] || (E[key] = [])).push([f, p, r]); });
  });
  Object.keys(E).forEach(k => { const l = E[k]; l.forEach(([f, p, r]) => { const g = l.find(w => w[0] !== f); f.e.push([p, r, g ? g[0] : null]); }); });
  F.forEach(f => B.F.push(f)); return B;
}
function fighters4Mesh(S) {
  if (!S || !S.f4) return null; let B = FIGHTERS4.meshes.get(S); if (B !== undefined) return B;
  const M = FIGHTERS4.M, K = FIGHTERS4.C[S.f4], who = S.f4; B = { P: [], F: [], D: [], top: [], S, z0: 0, nozzles: [], f4: who };
  if (who === 'hale') {
    const hull = [[.58, .004, .004, .004], [.52, .025, .026, .02], [.22, .05, .05, .036], [-.06, .075, .066, .046], [-.3, .085, .07, .05], [-.5, .065, .06, .045]], zw = () => -0.004, W = F4.hale.wing;
    f4Both(W, P => f4Plate(B, P, zw, 0.024, { c: M.pl1, m: -0.1 }));
    f4Both(f4Band(W, .78, 1), P => f4Mark(B, P, zw, 0.024, K.c)); f4Both(f4Band(W, .58, .66), P => f4Mark(B, P, zw, 0.024, K.trim));
    f4Rows(B, [[-.28, .1, .03, .03], [-.34, .15, .05, .044], [-.56, .15, .05, .044], [-.58, .135, .044, .04]], 0, { c: f4Skin(M.pl2), c1: '#2a313b' });   // the engine block
    [1, -1].forEach(s => f4Rows(B, [[-.08, .02, .024, .02], [-.11, .026, .034, .028], [-.3, .026, .034, .028]], 0.094 * s, { c: f4Skin(M.mech), c0: M.dark }));   // an intake down each flank
    f4Rows(B, hull, 0, { c: f4Skin(M.hull), c1: '#39414d' });
    { const w = 0.011, side = d => [[-.3, d, 0.06], [-.43, d * 0.6, 0.17], [-.53, d * 0.6, 0.17], [-.55, d, 0.05]]; campBodyLoft(B, [side(w), side(-w)], { c: M.mech, k: 1, m: 0.04 }); }   // the tail fin
    f4Guns(B, -.12, .12, .1, 0.012);
    [0, .1, -.1].forEach(y => f4Bell(B, -.58, y, 0.012, .042, K.glow));
    f4Canopy(B, .09, .1, .036, f4Z(hull, .09, 0) - 0.008, K.glow);
    f4Lay(B, hull, f4Whole([[.52, 0], [.52, .012], [.2, .017], [.2, 0]]), K.trim); f4Lay(B, hull, f4Whole([[-.02, 0], [-.02, .021], [-.12, .022], [-.12, 0]]), K.trim);   // the gold spine, ahead of the canopy and behind it
    [.36, .22, -.16].forEach(x => f4Seam(B, hull, x)); f4Line(B, null, -.38, .02, -.38, .145, 0.056); f4Line(B, null, -.28, .16, -.5, .22, 0.012);
  } else if (who === 'pim') {
    const wedge = [[.49, .004, .004, .004], [.43, .045, .022, .016], [.13, .1575, .048, .03], [-.17, .27, .06, .038], [-.31, .27, .056, .038], [-.35, .1, .044, .03]], dz = 0.046, deck = [[.23, .004, .004, 0], [.13, .06, .02, 0], [-.27, .075, .024, 0], [-.33, .02, .012, 0]];
    f4Rows(B, wedge, 0, { c: f4Skin(M.hull), c1: '#39414d' });
    f4Rows(B, deck, 0, { z: dz, c: M.deck, c1: M.pl2, k: 1 });
    [1, -1].forEach(s => f4Rows(B, [[-.09, .012, .012, .01], [-.13, .0575, .06, .045], [-.17, .0575, .064, .05], [-.23, .0575, .064, .05], [-.47, .0575, .064, .05], [-.5, .046, .05, .042]], 0.1925 * s, { c: (i, j) => (j > 4 ? f4Dk(M.pl2) : i === 2 ? K.c : M.pl2), c1: '#2a313b' }));   // the two engines, an orange band round each
    f4Guns(B, -.27, .15, .29, 0);
    [1, -1].forEach(s => f4Bell(B, -.5, .1925 * s, 0.008, .055, K.glow));
    f4Canopy(B, 0, .085, .045, dz + 0.018, K.glow);
    f4Both(F4.pim.flash, P => f4Lay(B, wedge, P, K.c));
    f4Lay(B, wedge, f4Whole([[.47, 0], [.47, .01], [.15, .014], [.15, 0]]), K.trim, { z: 0.004 }); f4Lay(B, deck, f4Whole([[-.11, 0], [-.11, .014], [-.33, .014], [-.33, 0]]), K.trim, { z: dz });
    f4Line(B, wedge, .28, 0, .23, .1); f4Line(B, wedge, .03, .08, -.02, .2); f4Line(B, wedge, -.27, .08, -.27, .135);
  } else if (who === 'noor') {
    const hull = [[.53, .004, .004, .004], [.47, .022, .022, .018], [.39, .027, .027, .02], [.33, .031, .031, .022], [.17, .04, .04, .028], [-.13, .06, .055, .04], [-.43, .065, .058, .042], [-.49, .04, .04, .03]];
    const za = y => 0.012 + 0.07 * Math.max(0, Math.abs(y) - 0.06), zb = y => -0.012 - 0.07 * Math.max(0, Math.abs(y) - 0.06), A = F4.noor.fore, R = F4.noor.aft;   // the four blades: the forward pair rise toward their tips, the after pair fall, so seen from an end they are an X
    f4Both(R, P => f4Plate(B, P, zb, 0.016, { c: M.pl1, m: -0.12 })); f4Both(A, P => f4Plate(B, P, za, 0.016, { c: M.pl1, m: -0.06 }));
    f4Both(f4Band(R, .5, .64), P => f4Mark(B, P, zb, 0.016, K.c)); f4Both(f4Band(R, .9, 1), P => f4Mark(B, P, zb, 0.016, K.trim)); f4Both(f4Band(A, .5, .62), P => f4Mark(B, P, za, 0.016, K.c)); f4Both(f4Band(A, .9, 1), P => f4Mark(B, P, za, 0.016, K.trim));
    [1, -1].forEach(s => { f4Rows(B, [[-.13, .01, .012, .012], [-.16, .0225, .03, .026], [-.48, .0225, .03, .026]], 0.0925 * s, { z: 0.014, c: f4Skin(M.pl2), c1: '#2a313b' }); f4Rows(B, [[-.21, .01, .012, .012], [-.24, .0225, .03, .026], [-.48, .0225, .03, .026]], 0.1475 * s, { z: -0.014, c: f4Skin(M.pl2), c1: '#2a313b' }); });   // an engine on each blade
    f4Rows(B, hull, 0, { c: (i, j) => (j > 4 ? f4Dk(M.hull) : i === 2 ? K.c : M.hull), c1: '#39414d' });   // the purple band round the nose is the hull's own plate
    f4Guns(B, -.11, .27, .5, za(.5) - 0.002); f4Guns(B, -.47, -.17, .43, zb(.43) - 0.004);
    [1, -1].forEach(s => { f4Bell(B, -.48, .0925 * s, 0.014, .026, K.glow); f4Bell(B, -.48, .1475 * s, -0.014, .026, K.glow); });
    f4Canopy(B, .01, .085, .034, f4Z(hull, .01, 0) - 0.008, K.glow);
    { const z0 = f4Z(hull, -.16, 0) - 0.006, r = 0.022, ring = (z, rr) => [0, 1, 2, 3, 4, 5, 6, 7].map(i => [-.16 + Math.cos(i * Math.PI / 4) * rr, Math.sin(i * Math.PI / 4) * rr, z]); campBodyLoft(B, [ring(z0, r), ring(z0 + r * 0.7, r * 0.8), ring(z0 + r * 1.1, r * 0.4)], { c: K.trim, k: 1, m: 0.05 }); }   // the small dome behind the canopy
    f4Lay(B, hull, f4Whole([[-.23, 0], [-.23, .02], [-.43, .02], [-.43, 0]]), K.c);
    [.17, -.33].forEach(x => f4Seam(B, hull, x));
  } else {
    const G = FIGHTERS4.grey, pt = { N: [.44, 0, 0], S0: [.3, .1, 0], S1: [0, .09, .04], P0: [0, 0, .06], S2: [-.3, .12, .045], P1: [-.3, 0, .065], S3: [-.44, .16, 0], T: [-.44, 0, .035], W0: [-.1, .3, 0], W1: [-.34, .3, 0] }, list = [];
    const top = [['N', 'S0', 'S1', 'P0', G[3]], ['P0', 'S1', 'S2', 'P1', G[4]], ['P1', 'S2', 'S3', 'T', G[5]], ['S0', 'W0', 'S1', G[0]], ['S1', 'W0', 'W1', 'S2', G[1]], ['S2', 'W1', 'S3', G[2]]];
    [1, -1].forEach(s => {
      top.forEach(q => { const c = q[q.length - 1], V = q.slice(0, -1).map(k => [pt[k][0], pt[k][1] * s, pt[k][2]]); list.push({ v: V, c, out: [0, 0, 1], k: 1 }); list.push({ v: V.map(p => [p[0], p[1], -p[2] * 0.6]), c: f4Mix(c, '#000000', 0.3), out: [0, 0, -1], k: -1 }); });
      list.push({ v: [[-.44, 0, .035], [-.44, .16 * s, 0], [-.44, 0, -.021]], c: '#3a414b', out: [-1, 0, 0], k: 0 });   // the flat of the stern
    });
    f4Faces(B, list);
    [1, -1].forEach(s => f4Bell(B, -.44, .08 * s, 0.004, .036, K.glow));
    f4Canopy(B, .14, .07, .03, 0.04, null);
  }
  FIGHTERS4.meshes.set(S, B); return B;
}
// what is painted on top of a solid ship (from campBodyPaint, after its faces, while her top is toward the camera): stripes, panel lines, the canopy's frame, the lit rim of each engine and the soot ahead of it
function fighters4Top(ctx, B, M, o) {
  if (!B || !B.top || !B.top.length || M[8] <= 0) return;
  const li = CAMPBODY.light, a = -(o.rot || 0), lx = li[0] * Math.cos(a) - li[1] * Math.sin(a), ly = li[0] * Math.sin(a) + li[1] * Math.cos(a), sh = (lx * M[6] + ly * M[7] + li[2] * M[8] - 0.8) * 0.6, L = o.L > 0 ? o.L : 88;
  const X = p => p[0] * M[0] + p[1] * M[3] + p[2] * M[6], Y = p => p[0] * M[1] + p[1] * M[4] + p[2] * M[7];
  for (const d of B.top) {
    if (d.soot) { const x = X(d.p[0]), y = Y(d.p[0]), g = ctx.createRadialGradient(x, y, 0, x, y, d.soot); g.addColorStop(0, 'rgba(10,12,16,.42)'); g.addColorStop(1, 'rgba(10,12,16,0)'); ctx.save(); ctx.globalCompositeOperation = 'source-atop'; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, d.soot, 0, 7); ctx.fill(); ctx.restore(); continue; }   // (only where the ship already is: never on the space round her)
    ctx.beginPath(); d.p.forEach((p, i) => ctx[i ? 'lineTo' : 'moveTo'](X(p), Y(p)));
    const col = d.lit ? d.c : campBodyShade(d.c, sh); ctx.globalAlpha = d.a || 1;
    if (d.w) { if (d.shut) ctx.closePath(); ctx.strokeStyle = col; ctx.lineWidth = Math.max(d.w, (d.px || 0.6) / L); ctx.stroke(); } else { ctx.closePath(); ctx.fillStyle = col; ctx.fill(); }
    ctx.globalAlpha = 1;
  }
}
fighters4Uniform();
