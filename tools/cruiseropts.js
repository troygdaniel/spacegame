// ---------- DRAWN 2D cruiser options (card space-game-2d-cruiser-options; Troy, 8 Dec 2026: "dont love the 3d renders... inspired by the 3ds.. but.. not 3d", "want the 2d to match the game") ----------
// Five top-down cruisers drawn in code in the SAME style as the game's own ships (src/campcruiser.js): the pen (campArtPen), the chamfered shaded plate (campArtPlate), the muted palette with the warm small lights, the thin dark outline, flat shading, no neon.
// They are inspired by the rust Corinth cargo transporter Troy picked (chunky engine pods, an open cargo spine, a glass cockpit, a worked-for look) and by the old A, B and C shapes; second-hand working ships, not military, not expensive.
// A drawer is drawer(g, k): g a Phaser Graphics, k pixels to the unit; the hull's middle is the middle of the picture, the nose is +x; the hull is 98 units long and 26 half wide over the pods (CAMP_ART.cruiser): so any of them could replace campCruiserDraw. This file is only for the options page
// (cruiser-options.html); only the one Troy picks goes into the game.
const COPT = {
  len: 98, half: 26, pad: 6,
  rust: [0x2e150e, 0x4b2316, 0x6b341f, 0x8a4a2a, 0xa86238],   // deep burnt rust, matte: five tones from the shadow to the raised middle of a plate
  rustDark: [0x23100b, 0x381a11, 0x4c2517],
  box: [0x1a212a, 0x262f3a, 0x35414f, 0x4b5a6b],             // a dark blue steel cargo box
  vent: 0x4da6d6, glass: 0x0f171b, glassHi: 0x7fb7c4, olive: [0x2f3626, 0x454d35, 0x5c6646, 0x78835c], tan: [0x4d4331, 0x6a5c43, 0x867658, 0xa89472], hazard: 0xc79a2e
};
const coptSize = () => [Math.round((COPT.len + 2 * COPT.pad)), Math.round(2 * COPT.half + 2 * COPT.pad)];   // in units; the texture is this times k
const coptH = (a, b) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };

// shared bits ---------------------------------------------------------------------------------------------------------------------------------------------------------------
function coptWear(p, x1, y1, x2, y2, seed, n, tone, dark) { // scuffs and scorches on a plate: short lighter scratches, a few dark soot patches (a working ship: the same wear never twice)
  for (let i = 0; i < n; i++) { const x = x1 + coptH(i, seed) * (x2 - x1), y = y1 + coptH(i, seed + 1) * (y2 - y1), l = 0.8 + coptH(i, seed + 2) * 2.4, a = (coptH(i, seed + 3) - 0.5) * 0.6; p.line(x, y, x + Math.cos(a) * l, y + Math.sin(a) * l, tone, 0.5, 0.28); }
  for (let i = 0; i < Math.max(1, n >> 2); i++) { const x = x1 + coptH(i, seed + 7) * (x2 - x1), y = y1 + coptH(i, seed + 8) * (y2 - y1), r = 0.8 + coptH(i, seed + 9) * 1.6; p.dot(x, y, r, dark, 0.28); }
}
function coptNozzle(p, x, y, r) { const C = CAMP_HULL; p.dot(x - 0.5, y, r * 2.3, C.engine, 0.05); p.dot(x - 0.5, y, r * 1.6, C.engine, 0.08); p.rect(x - 0.2, y - r, x + r * 1.5, y + r, C.edge); p.rect(x + 0.2, y - r * 0.75, x + r * 1.5, y + r * 0.75, CAMP_HULL.bronze[1]); p.rect(x - 0.1, y - r * 0.65, x + 0.9, y + r * 0.65, C.engine, 0.9); p.rect(x - 0.1, y - r * 0.3, x + 0.4, y + r * 0.3, C.hot, 0.75); }
function coptBay(p, x, hw, d) { const C = CAMP_HULL; p.rect(x - 0.4, -hw - 0.8, x + d, hw + 0.8, C.edge); p.rect(x, -hw, x + d, hw, C.bayDim); p.rect(x, -hw * 0.5, x + d, hw * 0.5, C.bay, 0.5); p.line(x + 0.2, -hw, x + 0.2, hw, C.bay, 0.35, 0.3); } // the stern's bay: a dark slot with a dim warm light in it
function coptGuides(p, x0, n, gap) { const C = CAMP_HULL; for (let i = 0; i < n; i++) { const x = x0 - i * gap; [-1, 1].forEach(s => p.dot(x, s * 4.6, 0.55, C.green, 0.55)); p.dot(x, 0, 0.4, C.glass, 0.4); } }   // guide lights astern of the bay
function coptVents(p, x1, y1, x2, y2, n, col) { const h = (y2 - y1) / n; for (let i = 0; i < n; i++) p.rect(x1, y1 + i * h + h * 0.18, x2, y1 + (i + 1) * h - h * 0.18, col || COPT.vent, 0.85); p.outline([[x1, y1], [x2, y1], [x2, y2], [x1, y2]], CAMP_HULL.edge, 0.45, 0.9); } // a row of lit blue vent slots
function coptCockpit(p, pts, hi) { const C = CAMP_HULL; p.poly(pts, COPT.glass); p.outline(pts, C.edge, 0.55, 0.95); const [a, b] = hi; p.line(a[0], a[1], b[0], b[1], COPT.glassHi, 0.55, 0.45); } // a dark glass canopy with one pale glint
function coptLights(p, x, y) { p.dot(x, -y, 0.9, CAMP_HULL.red, 0.9); p.dot(x, y, 0.9, CAMP_HULL.green, 0.9); }
const coptBoth = fn => { fn(1); fn(-1); };

// 1. CORINTH: the rust cargo ship in two dimensions: a spine of dark steel cargo boxes with the cargo bay open down the middle, rust straps over the joints, a glass cockpit block at the bow, two small pods forward and two big armoured engine pods aft with lit vents,
//    the bay between them at the stern -------------------------------------------------------------------------------------------------------------------------------------
function coptCorinth(g, k) {
  const p = campArtPen(g, (COPT.len + 2 * COPT.pad) * k / 2, (2 * COPT.half + 2 * COPT.pad) * k / 2, k), C = CAMP_HULL, R = COPT.rust, D = COPT.box;
  coptBoth(s => { [-38, -30, 22].forEach(x => p.rect(x - 1.6, Math.min(s * 8, s * 13) - 0.3, x + 1.6, Math.max(s * 8, s * 13) + 0.3, C.dark)); });             // struts under everything
  campArtPlate(p, -30, -9.5, 36, 9.5, [D[0], D[1], D[2]], 1.4);                                                                                               // the cargo boxes: one long dark plate
  for (let x = -30 + 6.6; x < 36; x += 6.6) p.line(x, -9.5, x, 9.5, C.edge, 0.7, 0.55);
  p.rect(-28, -2.4, 34, 2.4, 0x0b0f14, 0.95); [-1.2, 0, 1.2].forEach(y => p.line(-27, y, 33, y, COPT.tan[2], 0.7, 0.45)); p.line(-28, -2.4, 34, -2.4, D[3], 0.5, 0.4); // the open cargo bay down the middle: dark, with the pipes in it
  [-23.4, -10.2, 3, 16.2, 29.4].forEach((x, i) => { campArtPlate(p, x - 1.7, -11, x + 1.7, 11, [R[0], R[2], R[3]], 0.9); p.rect(x - 0.2, -10, x + 0.2, 10, R[4], 0.4); }); // the rust straps over the joints, each its own tone
  for (let i = 0; i < 4; i++) { const x = -26 + i * 14.4; p.rect(x, 5.2, x + 4.2, 7.8, D[3], 0.55); p.rect(x + 7, -7.8, x + 10, -5.4, D[3], 0.5); } // stencil marks on the boxes
  const nose = [[36, -10], [43, -9.6], [48, -6], [48, 6], [43, 9.6], [36, 10]];                                                                                // the bow: the cockpit block
  p.poly(nose, R[1]); p.poly([[37, -8.4], [43, -8], [46.6, -5], [46.6, 5], [43, 8], [37, 8.4]], R[2]); p.poly([[38, -6], [43, -5.4], [46, -3.4], [46, 3.4], [43, 5.4], [38, 6]], R[3], 0.9); p.outline(nose, C.edge, 0.8, 0.95);
  coptCockpit(p, [[45.8, -3.6], [46.2, 0], [45.8, 3.6], [41.5, 4.8], [41.5, -4.8]], [[45, -2.8], [42.6, -3.8]]); p.line(41, -9.4, 41, 9.4, C.edge, 0.5, 0.5);
  coptBoth(s => {                                                                                                                                             // two small pods forward
    campArtPlate(p, 14, Math.min(s * 11, s * 17), 30, Math.max(s * 11, s * 17), [R[0], R[1], R[2]], 1.3); p.rect(15.5, s * 15.2 - 0.4, 28.5, s * 15.2 + 0.4, R[4], 0.45); coptVents(p, 17, s * 12, 27, s * 12 + s * 1.4, 4);
    coptWear(p, 14, Math.min(s * 11, s * 17), 30, Math.max(s * 11, s * 17), 4 + (s > 0 ? 3 : 9), 5, R[4], 0x000000);
  });
  coptBoth(s => {                                                                                                                                             // the two big armoured pods aft: stepped rust slabs with lit vents down the inner face
    const y1 = Math.min(s * 12.5, s * 26), y2 = Math.max(s * 12.5, s * 26);
    campArtPlate(p, -49, y1, -22, y2, [R[0], R[1], R[2]], 2); campArtPlate(p, -46, y1 + (s > 0 ? 2.4 : 0.8), -25, y2 - (s > 0 ? 0.8 : 2.4), [R[1], R[2], R[3]], 1.4);
    p.rect(-45, s * 25 - 0.5, -26, s * 25 + 0.5, R[4], 0.5); [-38, -32].forEach(x => p.line(x, y1 + 1, x, y2 - 1, C.edge, 0.6, 0.5));
    coptVents(p, -44, s * 12.9, -27, s * 12.9 + s * 1.7, 6);
    p.rect(-24.6, s * 17 - 1.2, -22.4, s * 17 + 1.2, C.dark); p.rect(-24.6, s * 21 - 1.2, -22.4, s * 21 + 1.2, C.dark);                                     // a door in the forward face of each
    coptNozzle(p, -49, s * 16.5, 2.1); coptNozzle(p, -49, s * 21.5, 2.1);
    coptWear(p, -48, y1 + 1, -24, y2 - 1, 11 + (s > 0 ? 0 : 5), 11, R[4], 0x000000);
    p.dot(-46, s * 22, 3.2, 0x000000, 0.18);                                                                                                                     // soot behind the nozzles
  });
  campArtPlate(p, -49, -11.5, -30, 11.5, [C.steel[0], C.steel[1], C.steel[2]], 1.6);                                                                           // the bay block between the pods: a steel box with the bay in its stern face
  coptBay(p, -49.6, 4.2, 3.2); coptGuides(p, -52.5, 4, 1.4); [-8, -6.2, 6.2, 8].forEach(y => p.rect(-36, y - 0.4, -31, y + 0.4, C.dark, 0.7));
  p.rect(-31, -2.8, -29.4, 2.8, R[3], 0.8);
  coptLights(p, 30, 17.6); coptLights(p, -23, 25.4); p.dot(41, 0, 0.6, 0xffffff, 0.75);
}

// 2. HAULER: three big bronze cargo modules end to end behind a short neck and a cab, a pair of side pods aft with the bay; grey steel and bronze, the game's own colours -----------------------------------------------------------------------------
function coptHauler(g, k) {
  const p = campArtPen(g, (COPT.len + 2 * COPT.pad) * k / 2, (2 * COPT.half + 2 * COPT.pad) * k / 2, k), C = CAMP_HULL, S = C.steel, B = C.bronze;
  coptBoth(s => { [-30, -14, 4, 20].forEach(x => p.rect(x - 1.4, s * 9, x + 1.4, s * 13.5, C.dark)); });
  [[-34, -12.5], [-12, 8.5], [10, 30]].forEach(([a, b], i) => { // three modules: bronze boxes, each with its own tone and ribs
    const t = [[B[0], B[1], B[2]], [S[0], S[1], S[2]], [B[0], B[1], B[3]]][i];
    campArtPlate(p, a, -13, b, 13, t, 1.6); for (let x = a + 4.4; x < b - 2; x += 4.4) p.line(x, -12.2, x, 12.2, C.edge, 0.55, 0.45); p.rect(a + 1.5, -1.2, b - 1.5, 1.2, C.dark, 0.5); coptWear(p, a, -12, b, 12, 20 + i * 5, 8, S[3], 0x000000);
  });
  [[-12.5, -12], [8.5, 10]].forEach(([a, b]) => p.rect(a - 0.4, -10, b + 0.4, 10, C.dark));                                   // the couplings between the modules
  const neck = [[30, -6], [38, -5], [38, 5], [30, 6]]; p.poly(neck, S[1]); p.outline(neck, C.edge, 0.7, 0.95); p.line(33, -5.5, 33, 5.5, C.edge, 0.5, 0.5);        // the neck
  campArtPlate(p, 37, -8, 47, 8, [S[1], S[2], S[3]], 1.8); p.poly([[47, -5], [49, -2.4], [49, 2.4], [47, 5]], S[3]);                                        // the cab, a stepped block at the bow
  coptCockpit(p, [[48.6, -2.2], [48.8, 0], [48.6, 2.2], [44, 3.6], [44, -3.6]], [[47.5, -1.6], [45, -2.6]]); [-6, -4, 4, 6].forEach(y => p.rect(38, y - 0.4, 42, y + 0.4, C.window, 0.85));
  coptBoth(s => { campArtPlate(p, -49, Math.min(s * 14, s * 22), -26, Math.max(s * 14, s * 22), [B[0], B[1], B[2]], 1.6); p.rect(-47, s * 21 - 0.4, -28, s * 21 + 0.4, B[3], 0.55); for (let x = -44; x < -29; x += 5) p.rect(x, s * 17.6, x + 1.6, s * 18.6, C.dark, 0.75); coptNozzle(p, -49, s * 18, 2.2); coptWear(p, -48, Math.min(s * 14, s * 22), -27, Math.max(s * 14, s * 22), 40 + (s > 0 ? 3 : 8), 7, B[3], 0x000000); });
  campArtPlate(p, -49, -10, -33, 10, [S[0], S[1], S[2]], 1.6); coptBay(p, -49.6, 4, 3); coptGuides(p, -52.5, 4, 1.4); [-3, 3].forEach(y => coptNozzle(p, -49, y * 2.2 + (y > 0 ? 3 : -3), 1.6));
  coptLights(p, -27, 21.6); coptLights(p, 36, 7.6);
}

// 3. BARGE: a wide flat working hull with an armoured prow, side sponsons with two small turrets, an open hold in the middle (crates in rows), three nozzles; rust brown with hazard stripes ----------------------------------------------------------------
function coptBarge(g, k) {
  const p = campArtPen(g, (COPT.len + 2 * COPT.pad) * k / 2, (2 * COPT.half + 2 * COPT.pad) * k / 2, k), C = CAMP_HULL, R = COPT.rust, S = C.steel;
  const hull = [[-46, -19], [30, -19], [42, -12], [49, -5], [49, 5], [42, 12], [30, 19], [-46, 19]];
  p.poly(hull, R[1]); p.poly([[-44, -17], [29, -17], [40, -10.5], [47, -4], [47, 4], [40, 10.5], [29, 17], [-44, 17]], R[2], 0.9); p.outline(hull, C.edge, 0.85, 0.95);
  campArtPlate(p, -34, -11, 18, 11, [0x0b0f14, 0x141a21, 0x202934], 1.2);                                                                                       // the open hold
  for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) { const x = -32 + c * 8.4, y = -9.4 + r * 6.4, t = coptH(r, c) > 0.5 ? COPT.tan : COPT.olive; campArtPlate(p, x, y, x + 7, y + 5.4, [t[0], t[1], t[2]], 0.6); p.line(x + 3.5, y + 0.4, x + 3.5, y + 5, C.edge, 0.4, 0.35); }
  p.rect(-36, -12, 20, -11, COPT.hazard, 0.75); p.rect(-36, 11, 20, 12, COPT.hazard, 0.75); for (let x = -35; x < 19; x += 3) { p.line(x, -12, x + 1.6, -11, 0x1b1405, 0.7, 0.4); p.line(x, 12, x + 1.6, 11, 0x1b1405, 0.7, 0.4); } // hazard stripes along the hold
  p.poly([[30, -17], [41, -10.5], [48, -4.4], [48, 4.4], [41, 10.5], [30, 17], [27, 12], [27, -12]], R[3]); p.outline([[30, -17], [41, -10.5], [48, -4.4], [48, 4.4], [41, 10.5], [30, 17]], C.edge, 0.7, 0.9); p.line(27, -12, 27, 12, C.edge, 0.6, 0.5); p.line(36, -9, 36, 9, C.edge, 0.5, 0.45); // the armoured prow
  campArtPlate(p, 31, -4.6, 41, 4.6, [S[0], S[1], S[2]], 1.2); coptCockpit(p, [[40.4, -3], [40.8, 0], [40.4, 3], [36, 3.6], [36, -3.6]], [[39.5, -2.2], [37, -2.8]]); // the bridge block on the prow
  coptBoth(s => { campArtPlate(p, -30, Math.min(s * 19, s * 25), 4, Math.max(s * 19, s * 25), [R[0], R[1], R[2]], 1.3); p.dot(-18, s * 22, 2.6, C.edge); p.dot(-18, s * 22, 2.0, S[2]); p.rect(-18, s * 22 - 0.35, -12, s * 22 + 0.35, C.dark); p.dot(-6, s * 22, 2.6, C.edge); p.dot(-6, s * 22, 2.0, S[2]); p.rect(-6, s * 22 - 0.35, 0, s * 22 + 0.35, C.dark); coptWear(p, -29, Math.min(s * 19, s * 25), 3, Math.max(s * 19, s * 25), 60 + (s > 0 ? 1 : 4), 6, R[4], 0x000000); }); // sponsons with two turrets
  campArtPlate(p, -49, -9, -43, 9, [S[0], S[1], S[2]], 1.2); [-12, 0, 12].forEach(y => coptNozzle(p, -49, y * 0.75, 2.0)); coptBay(p, -49.8, 3.4, 2.6);
  [-12, 12].forEach(y => coptNozzle(p, -46, y, 1.8)); coptWear(p, -44, -17, 28, 17, 71, 16, R[4], 0x000000); coptLights(p, 29, 17.6);
}

// 4. TUG: a long slim truss with a cab at the bow, two clamp arms holding a cargo drum amidships, a big engine bell block aft with the bay; olive and grey, brown trim --------------------------------------------------------------------------------------
function coptTug(g, k) {
  const p = campArtPen(g, (COPT.len + 2 * COPT.pad) * k / 2, (2 * COPT.half + 2 * COPT.pad) * k / 2, k), C = CAMP_HULL, O = COPT.olive, S = C.steel, T = COPT.tan;
  campArtPlate(p, -30, -3.4, 42, 3.4, [S[0], S[1], S[2]], 1.2); for (let x = -26; x < 40; x += 6) { p.line(x, -3.4, x + 3, 0, C.edge, 0.5, 0.4); p.line(x + 3, 0, x + 6, -3.4, C.edge, 0.5, 0.4); p.line(x, 3.4, x + 3, 0, C.edge, 0.5, 0.4); p.line(x + 3, 0, x + 6, 3.4, C.edge, 0.5, 0.4); } // the truss
  coptBoth(s => { const y1 = Math.min(s * 3.4, s * 18), y2 = Math.max(s * 3.4, s * 18); campArtPlate(p, -18, y1, 28, y2, [O[0], O[1], O[2]], 2); p.rect(-16, s * 16.8 - 0.4, 26, s * 16.8 + 0.4, O[3], 0.5); for (let x = -12; x < 26; x += 7.6) p.line(x, y1 + 0.8, x, y2 - 0.8, C.edge, 0.55, 0.5); coptWear(p, -17, y1, 27, y2, 90 + (s > 0 ? 0 : 3), 8, O[3], 0x000000); }); // the clamp arms
  p.dot(5, 0, 12.5, C.edge); p.dot(5, 0, 11.7, T[0]); p.dot(5, 0, 9.4, T[1]); p.dot(5, 0, 6.4, T[2], 0.85); [-8, -3, 2, 7].forEach(x => p.line(5 + x * 0.9, -10.6, 5 + x * 0.9, 10.6, C.edge, 0.5, 0.4)); p.line(-7, 0, 17, 0, C.edge, 0.5, 0.45); // the cargo drum held in the clamps
  [[-4, 8.4], [14, 8.4]].forEach(([x, y]) => { p.rect(x - 1.4, y - 5.6, x + 1.4, y - 1.4, C.dark); p.rect(x - 1.4, -y + 1.4, x + 1.4, -y + 5.6, C.dark); });
  const cab = [[42, -5], [47, -4], [49, -1.6], [49, 1.6], [47, 4], [42, 5]]; p.poly(cab, O[2]); p.poly([[43, -3.6], [46.4, -3], [47.6, -1.2], [47.6, 1.2], [46.4, 3], [43, 3.6]], O[3], 0.9); p.outline(cab, C.edge, 0.7, 0.95);
  coptCockpit(p, [[48.4, -1.6], [48.6, 0], [48.4, 1.6], [45, 2.8], [45, -2.8]], [[47.6, -1.2], [45.6, -2]]);
  campArtPlate(p, -49, -13, -30, 13, [O[0], O[1], O[2]], 2.2); coptBay(p, -49.7, 3.6, 3); coptGuides(p, -52.5, 4, 1.4); [-9, 9].forEach(y => { p.dot(-47.6, y, 3.4, C.edge); p.dot(-47.6, y, 2.6, S[0]); p.dot(-47.6, y, 1.6, C.engine, 0.9); p.dot(-47.6, y, 0.8, C.hot, 0.8); }); // two big engine bells
  [[-44, -7], [-44, 7], [-38, -9.8], [-38, 9.8]].forEach(([x, y]) => p.rect(x, y - 0.5, x + 5, y + 0.5, C.dark, 0.7)); coptWear(p, -48, -12, -31, 12, 110, 10, O[3], 0x000000); coptLights(p, 28, 18.6); coptLights(p, 47, 4);
}

// 5. PATCHWORK: the old carrier's own shape (long core, two flight pods, an engine block) rebuilt as a second-hand ship: every plate a different tone (rust, olive, grey, tan), a tower with a glass cockpit, bolted-on boxes and pipes ---------------------------------------------------------
function coptPatch(g, k) {
  const p = campArtPen(g, (COPT.len + 2 * COPT.pad) * k / 2, (2 * COPT.half + 2 * COPT.pad) * k / 2, k), C = CAMP_HULL, S = C.steel, R = COPT.rust, O = COPT.olive, T = COPT.tan;
  const tones = [[R[0], R[1], R[2]], [O[0], O[1], O[2]], [S[0], S[1], S[2]], [T[0], T[1], T[2]], [R[1], R[2], R[3]], [O[1], O[2], O[3]]];
  coptBoth(s => { [-26, -4, 12].forEach(x => p.rect(x - 2, Math.min(s * 11, s * 13) - 0.4, x + 2, Math.max(s * 11, s * 13) + 0.4, C.dark)); });
  coptBoth(s => { const y1 = Math.min(s * 13, s * 26), y2 = Math.max(s * 13, s * 26); [[-34, -20], [-20, -4], [-4, 10], [10, 18]].forEach(([a, b], i) => { campArtPlate(p, a, y1, b, y2, tones[(i * 2 + (s > 0 ? 1 : 0)) % 6], 1.3); coptWear(p, a, y1, b, y2, 130 + i + (s > 0 ? 0 : 7), 5, S[3], 0x000000); }); p.rect(-33, s * 24.6, 17, s * 25.4, tones[1][2], 0.5); coptNozzle(p, -34, s * 19.5, 2.0); p.rect(-25.4, s * 18 - 1, -23.6, s * 18 + 1, C.dark); });
  const core = [[-34, -11], [34, -11], [43, -10], [49, -6.5], [49, 6.5], [43, 10], [34, 11], [-34, 11]]; p.poly(core, S[1]); p.outline(core, C.edge, 0.8, 0.95);
  [[-34, -22], [-22, -10], [-10, 3], [3, 16], [16, 28], [28, 36]].forEach(([a, b], i) => { const t = tones[(i * 5 + 2) % 6]; campArtPlate(p, a + 0.2, -10.4, b - 0.2, 10.4, t, 0.9); coptWear(p, a, -10, b, 10, 150 + i * 3, 4, S[3], 0x000000); });
  p.poly([[34, -10.4], [43, -9.4], [48, -6.2], [48, 6.2], [43, 9.4], [34, 10.4]], R[2], 0.97); p.outline([[34, -10.4], [43, -9.4], [48, -6.2], [48, 6.2], [43, 9.4], [34, 10.4]], C.edge, 0.7, 0.9);
  coptCockpit(p, [[47.4, -3.4], [47.8, 0], [47.4, 3.4], [42, 4.6], [42, -4.6]], [[46.4, -2.6], [43.4, -3.6]]);
  p.rect(-30, -2.4, 42, 2.4, S[0], 0.95); p.line(-30, -2.4, 42, -2.4, S[3], 0.5, 0.5); p.line(-30, 2.4, 42, 2.4, C.edge, 0.7, 0.5);
  campArtPlate(p, -20, -8, -6, 8, [S[0], S[1], S[2]], 1.4); campArtPlate(p, -18, -6, -8, 6, [R[1], R[2], R[3]], 0.9); for (let y = -6.6; y < 6; y += 1.9) p.rect(-9.7, y, -8.5, y + 0.9, C.window, 0.9); // the tower, windows along its front
  [[10, -7, 17, -5], [22, 5.6, 29, 8], [-1, -9.4, 5, -8]].forEach(([a, b, c, d], i) => { campArtPlate(p, a, b, c, d, tones[(i + 3) % 6], 0.5); }); p.line(2, 6, 12, 6, T[3], 0.7, 0.55); p.line(2, 7.4, 12, 7.4, T[3], 0.7, 0.55); // bolted-on boxes and a pipe run
  campArtPlate(p, -49, -9, -34, 9, [S[0], S[1], S[2]], 1.6); coptBay(p, -49.6, 3.8, 3); coptGuides(p, -52.5, 4, 1.4); [-5.6, 5.6].forEach(y => coptNozzle(p, -49, y, 1.8)); coptLights(p, -33, 25.4); coptLights(p, 30, 12.6);
}

const COPT_OPTIONS = [
  { id: 'A', name: 'CORINTH', draw: coptCorinth, note: 'The rust cargo ship in 2D: dark cargo boxes on a spine with the bay open down the middle, rust straps over the joints, a glass cockpit block, two big armoured engine pods with lit vents, the bay between them at the stern.' },
  { id: 'B', name: 'HAULER', draw: coptHauler, note: 'Three big cargo modules end to end behind a short neck and a cab; two side pods aft. In the game\'s own steel and bronze.' },
  { id: 'C', name: 'BARGE', draw: coptBarge, note: 'A wide flat working hull: armoured prow, an open hold with crates in rows and hazard stripes, side sponsons with two small turrets, three nozzles. Rust brown.' },
  { id: 'D', name: 'TUG', draw: coptTug, note: 'A slim truss with a cab, two clamp arms holding a cargo drum, big engine bells and the bay aft. Olive and grey.' },
  { id: 'E', name: 'PATCHWORK', draw: coptPatch, note: 'The old carrier\'s shape rebuilt second-hand: every plate its own tone (rust, olive, grey, tan), a tower with a glass cockpit, bolted-on boxes.' }
];
