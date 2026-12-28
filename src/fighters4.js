// ---------- THE FIGHTERS, ROUND 4 AND 5: one long faceted hull for the three pilots, told apart by colour (card orch-fighters-r4; Troy, 17 Dec 2026: "i love xwings, awings.. vipers from bsg.. some ships in elite dangerous") ----------
// Round 4 drew a ship for each pilot and a plain faceted one for the wing. Troy chose the faceted one for all three, changed his way: "stretch it out.. make the canopy bigger.. the wings more obvious.. and the fighter longer so it's easier to see".
//   Hale, Pim, Noor   the FACET: one hull of flat plates, about a third longer than the old picture and no wider in the body, a big framed canopy, swept wing plates that stand well out from the hull.
//                     Whole plates carry the colour: Hale a blue nose and blue wings with a gold line down the spine; Pim orange wings with a yellow centre line; Noor purple wings with lilac tips.
//   the wing (a fighter that is not a pilot's first ship)   the TUB: a plainer, rounder, older grey hull at the old size, with plain white-blue engines, so that the three stand out.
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
  C: { hale: { c: '#2468e0', trim: '#f2b632', glow: '#5aa8ff' }, pim: { c: '#ff8420', trim: '#ffe45c', glow: '#ff9a40' }, noor: { c: '#7e48c8', trim: '#e6d4ff', glow: '#a98bff' }, grey: { c: '#8f98a4', trim: '#b6bdc7', glow: '#bfe6ff' } }, // the accent, the trim, the engines' glow (the grey wing's engines are a plain white-blue)
  M: { noz: '#444c58', rim: '#e8edf2', line: '#141c28', tub: '#7b838e', wing: '#666e79' }, // a nozzle, the canopy's frame, a plate's edge, and the grey wing's old hull and stubby wings
  cast: { wedge: 'hale', kara: 'noor', apollo: 'pim' },   // by the pilot's id (CAMP.pilots)
  uni: { noor: { main: '#7e48c8', dark: '#58308f', light: '#a98bff', trim: '#e6d4ff' } }, // Noor's uniform while the switch is on (it was teal with pink trim)
  worn: false, was: {}, seen: null,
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
function fighters4Design(C, u) { fighters4Uniform(); if (C && C.ships) FIGHTERS4.seen = C; const who = fighters4Who(C, u); return who ? fighters4Designs()[who] : null; }
function fighters4Trail(C, u) { const S = FIGHTERS4.seen, who = fighters4Who(C || (S && S.ships && S.ships.indexOf(u) >= 0 ? S : null), u); // (a caller with no battle to hand, the thin trails: the one the painter last drew, if the ship is in it)
  return who && who !== 'grey' ? parseInt(FIGHTERS4.C[who].glow.slice(1), 16) : 0; }

// ---- the designs (points in units of the OLD hull's length, nose at +x, one side) ----
const f4Mix = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(String(a).substr(i, 2), 16) * (1 - t) + parseInt(String(b).substr(i, 2), 16) * t).toString(16).padStart(2, '0')).join(''); // PURE
const f4Rgb = h => [1, 3, 5].map(i => parseInt(String(h).substr(i, 2), 16)).join(',');
const f4Whole = P => P.concat(P.slice(1, -1).reverse().map(q => [q[0], -q[1]]));
const f4Part = (P, c, h, flat) => { const sym = P[0][1] === 0 && P[P.length - 1][1] === 0, q = { p: sym ? f4Whole(P) : P, c, h }; if (sym) q.raw = 1; if (flat) q.flat = 1; return q; };
const F4 = {
  // the Facet: its corners [x, y, height]. The edge of the ship is at height 0, the spine (Pn, P0, P1, T) and the middle of each wing (Wc) stand up from it, so every plate is a flat facet that catches the light its own way.
  // 1.3 of the old hull long (the nose at .6, the stern at -.7: the old picture was .97), the body .25 wide as it was, the wings out to .36 a side
  pt: { N: [.6, 0, 0], S0: [.38, .07, 0], S1: [.2, .085, 0], R: [-.7, .13, 0], S3: [-.7, .13, 0], T: [-.7, 0, .04], Pn: [.36, 0, .032], P0: [0, 0, .07], P1: [-.45, 0, .075], W0: [-.3, .36, 0], W1: [-.6, .36, 0], Wc: [-.28, .2, .026] },   // (Troy on round 5: "have the wings take up more of the fighter.. extend back to be with the engines.. and move them closer to the nose": the wing's root runs from beside the canopy (S1) to the stern corner by the nozzles (R), a long-chord delta)
  plates: [['nose', 'N', 'S0', 'Pn'], ['h1', 'Pn', 'S0', 'S1', 'P0'], ['h2', 'P0', 'S1', 'R', 'P1'], ['h3', 'P1', 'R', 'T'], ['w1', 'S1', 'W0', 'Wc'], ['tip', 'W0', 'W1', 'Wc'], ['w3', 'W1', 'R', 'Wc'], ['w2', 'R', 'S1', 'Wc']], // the plates of one side: what it is, then its corners
  spine: [[.6, 0], [.36, .032], [0, .07], [-.45, .075], [-.7, .04]],   // the spine's height along the hull
  can: [.19, .16, .058], eng: [[-.7, .07, .04]],                        // the canopy (its middle, half length, half width: the old one was .075 by .027) and the two engines
  // the Tub: a round hull from ribs [x, half width, height above, depth below], a stubby wing, the old size
  tub: { rows: [[.46, .02, .02, .016], [.4, .06, .04, .03], [.2, .1, .062, .045], [-.15, .115, .07, .05], [-.38, .1, .062, .045], [-.46, .07, .045, .036]], out: [[.46, 0], [.42, .06], [.2, .105], [-.15, .12], [-.4, .105], [-.46, .06], [-.46, 0]], wing: [[.0, .1], [-.14, .27], [-.33, .27], [-.36, .1]], can: [.17, .07, .032], eng: [[-.46, .05, .034]] }
};
function f4Colours(who) { // the colour of each plate of the Facet for a pilot: pale grey metal, and whole plates in the pilot's colour
  const K = FIGHTERS4.C[who], d = (c, t) => f4Mix(c, '#000000', t);
  return { nose: who === 'hale' ? K.c : '#a4acb8', h1: who === 'hale' ? f4Mix('#b3bbc6', K.c, 0.5) : '#b3bbc6', h2: who === 'hale' ? f4Mix('#c2c9d2', K.c, 0.42) : '#c2c9d2', h3: who === 'hale' ? f4Mix('#9aa2ae', K.c, 0.55) : '#9aa2ae', /* Troy, 27 Dec 2026: "make me more blue": Hale's grey hull plates carry his blue too, so he is not taken for Noor */ w1: K.c, w2: d(K.c, 0.1), w3: d(K.c, 0.24), tip: who === 'noor' ? K.trim : f4Mix(K.c, '#ffffff', 0.16) };
}
const f4SpineZ = x => { const S = F4.spine; let i = 0; while (i < S.length - 2 && x < S[i + 1][0]) i++; const a = S[i], b = S[i + 1]; return a[1] + (b[1] - a[1]) * Math.max(0, Math.min(1, (a[0] - x) / (a[0] - b[0]))); };
const f4Lines = who => (who === 'hale' ? [[.04, -.62, .014]] : who === 'pim' ? [[.57, .36, .012], [.04, -.62, .016]] : []); // the line down the spine: [from x, to x, half width] (Hale's gold behind the canopy; Pim's yellow ahead of it and behind it; Noor has none: her lilac wing tips are her sign)
function fighters4Designs() {
  if (FIGHTERS4.designs) return FIGHTERS4.designs;
  const K = FIGHTERS4.C, M = FIGHTERS4.M, T = F4.tub, rgb = g => ({ a: f4Rgb(g), b: f4Rgb(f4Mix(g, '#ffffff', 0.3)), n: f4Rgb(f4Mix(g, '#ffffff', 0.7)) });
  const facet = who => { const c = f4Colours(who), h = { nose: .4, h1: .5, h2: .55, h3: .5, w1: .2, w2: .25, w3: .2, tip: .15 };
    return { name: 'Facet', f4: who, seed: 41, w: .3, big: 0, flaps: [], lines: [], glow: K[who].glow, rgb: rgb(K[who].glow), glass: f4Mix('#1c2f45', K[who].glow, 0.3), canopy: [F4.can[0], 0, F4.can[1], F4.can[2]], engines: F4.eng,
      parts: F4.plates.filter(q => q[0][0] === 'w' || q[0] === 'tip').concat(F4.plates.filter(q => q[0][0] !== 'w' && q[0] !== 'tip')).map(q => f4Part(q.slice(1).map(k => [F4.pt[k][0], F4.pt[k][1]]), c[q[0]], h[q[0]])).concat(f4Lines(who).map(l => f4Part([[l[0], 0], [l[0], l[2]], [l[1], l[2]], [l[1], 0]], K[who].trim, .6, 1))) }; };
  FIGHTERS4.designs = { hale: facet('hale'), pim: facet('pim'), noor: facet('noor'),
    grey: { name: 'Tub', f4: 'grey', seed: 53, w: .3, big: 0, flaps: [], lines: [[.2, 0, .2, .1], [-.15, 0, -.15, .115]], glow: K.grey.glow, rgb: rgb(K.grey.glow), glass: '#1c2f45', canopy: [T.can[0], 0, T.can[1], T.can[2]], engines: T.eng,
      parts: [f4Part(T.wing, M.wing, .2), Object.assign(f4Part(T.out, M.tub, .5), { s: 1 })] } };
  return FIGHTERS4.designs;
}

// ---- the solid shapes (for src/aceflightbody.js: a faceted solid from its plates; the Tub from ribs and a wing, as that file's own two ships are) ----
const f4Dk = c => f4Mix(c, '#000000', 0.14);
const f4Both = (P, f) => [1, -1].forEach(s => f(P.map(q => [q[0], q[1] * s]), s));
const f4Rows = (B, rows, y, o) => campBodyLoft(B, rows.map(q => campBodyRib(q[0], y, q[1], q[2], q[3], o.z || 0)), o);
const f4Skin = c => (i, j) => (j > 4 ? f4Dk(c) : c);
function f4Bell(B, x, y, z, r, glow) { // an engine bell: it flares toward its mouth; the soot on the hull in front of it and the lit rim are painted on top
  const M = FIGHTERS4.M, ring = (xx, rr) => { const o = []; for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * 2 * Math.PI; o.push([xx, y + Math.cos(a) * rr, z + Math.sin(a) * rr]); } return o; };
  campBodyLoft(B, [ring(x + 0.04, r * 0.8), ring(x - 0.035, r * 1.08)], { c: M.noz, c1: f4Mix(glow, '#ffffff', 0.55), m: -0.04 });
  B.nozzles.push([x - 0.035, y, z, r * 0.68]);
  B.top.push({ p: [[x + 0.07, y, z + r]], soot: r * 2.2 });
  B.top.push({ p: [[x - 0.022, y - r * 0.8, z + r * 0.7], [x - 0.04, y - r * 0.8, z + r * 0.7], [x - 0.04, y + r * 0.8, z + r * 0.7], [x - 0.022, y + r * 0.8, z + r * 0.7]], c: f4Mix(glow, '#ffffff', 0.55), lit: 1 });
}
function f4Canopy(B, cx, rx, ry, zb, glow, hi) { // the glass in its pale frame: dark at the back, lighter toward the front, with a faint tint of the pilot's colour (the grey wing's is plain); hi: how high it stands
  const M = FIGHTERS4.M, k = hi || 1, rows = [[cx + rx, 0.003, 0.003], [cx + rx * 0.45, ry, 0.026 * k], [cx - rx * 0.6, ry, 0.03 * k], [cx - rx, ry * 0.5, 0.014 * k]], t = c => (glow ? f4Mix(c, glow, 0.3) : c);
  const tone = [t('#6d8fb2'), t('#35506e'), t('#0c1624')];
  campBodyLoft(B, rows.map(q => [[q[0], q[1], zb - 0.008], [q[0], q[1] * 0.6, zb + q[2]], [q[0], -q[1] * 0.6, zb + q[2]], [q[0], -q[1], zb - 0.008]]), { c: (i, j) => (j === 1 ? tone[i] : j === 3 ? '#0c1624' : f4Mix(tone[i], '#0c1624', 0.45)), k: 1, m: 0.1 });
  const half = [[cx + rx, 0], [cx + rx * 0.45, ry], [cx - rx * 0.6, ry], [cx - rx, ry * 0.5]];
  B.top.push({ p: half.concat(half.slice().reverse().map(q => [q[0], -q[1]])).map(q => [q[0], q[1], zb]), c: M.rim, a: 0.95, w: 0.013, px: 0.8, shut: 1, lit: 1 });
  [0.1, -0.5].forEach(f => B.top.push({ p: [[cx + rx * f, -ry, zb], [cx + rx * f, -ry * 0.6, zb + 0.028 * k], [cx + rx * f, ry * 0.6, zb + 0.028 * k], [cx + rx * f, ry, zb]], c: M.rim, a: 0.7, w: 0.007, px: 0.5, lit: 1 }));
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
  if (who !== 'grey') {
    const c = f4Colours(who), list = [], T = F4.pt.T, S3 = F4.pt.S3;
    [1, -1].forEach(s => {
      F4.plates.forEach(q => { const V = q.slice(1).map(k => [F4.pt[k][0], F4.pt[k][1] * s, F4.pt[k][2]]); list.push({ v: V, c: c[q[0]], out: [0, 0, 1], k: 1 }); list.push({ v: V.map(p => [p[0], p[1], -p[2] * 0.6]), c: f4Mix(q[0][0] === 'w' || q[0] === 'tip' ? f4Mix(c[q[0]], '#8a929e', 0.5) : c[q[0]], '#000000', 0.34), out: [0, 0, -1], k: -1 });
        B.top.push({ p: V.map(p => [p[0], p[1], p[2] + 0.002]), c: M.line, a: 0.5, w: 0.006, px: 0.7, shut: 1 }); });   // (each plate has a thin dark edge, so the wings and the facets read at flight size)
      list.push({ v: [[T[0], 0, T[2]], [S3[0], S3[1] * s, 0], [T[0], 0, -T[2] * 0.6]], c: '#3a414b', out: [-1, 0, 0], k: 0 });   // the flat of the stern
    });
    f4Faces(B, list);
    [1, -1].forEach(s => f4Bell(B, F4.eng[0][0], F4.eng[0][1] * s, 0.006, F4.eng[0][2], K.glow));
    f4Canopy(B, F4.can[0], F4.can[1], F4.can[2], f4SpineZ(F4.can[0]) - 0.012, K.glow, 1.3);
    f4Lines(who).forEach(l => { const xs = [l[0]].concat(F4.spine.map(q => q[0]).filter(x => x < l[0] && x > l[1]), [l[1]]); B.top.push({ p: xs.map(x => [x, l[2], f4SpineZ(x) + 0.003]).concat(xs.slice().reverse().map(x => [x, -l[2], f4SpineZ(x) + 0.003])), c: K.trim }); });
  } else {
    const T = F4.tub, zw = 0;
    f4Both(T.wing, P => campBodyLoft(B, [P.map(q => [q[0], q[1], zw + 0.014]), P.map(q => [q[0], q[1], zw - 0.014])], { k: 0, c: M.wing, m: -0.1 }));
    f4Rows(B, T.rows, 0, { c: f4Skin(M.tub), c1: '#2a313b' });
    [1, -1].forEach(s => f4Bell(B, T.eng[0][0], T.eng[0][1] * s, 0.004, T.eng[0][2], K.glow));
    f4Canopy(B, T.can[0], T.can[1], T.can[2], 0.052, null);
    [.2, -.15].forEach(x => { let i = 0; while (i < T.rows.length - 2 && x < T.rows[i + 1][0]) i++; const a = T.rows[i], b = T.rows[i + 1], t = (a[0] - x) / (a[0] - b[0]), w = (a[1] + (b[1] - a[1]) * t) * 0.9, zt = a[2] + (b[2] - a[2]) * t; B.top.push({ p: [-1, -.5, .5, 1].map(k => [x, k * w, (Math.abs(k) < 1 ? zt : zt * 0.3) + 0.004]), c: M.line, a: 0.4, w: 0.005, px: 0.6 }); });   // two worn panel seams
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
