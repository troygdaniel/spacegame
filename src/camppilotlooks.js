// ---------- NOOR'S AND PIM'S FIGHTERS LOOK A LITTLE DIFFERENT (card space-game-pim-gives-room-ships-differ; Troy, 12 Dec 2026: "have the ships look a little different so i can tell them apart (noor, pim)") ----------
// The three pilots' fighters were one picture: in mission 1.1 nobody could say which wingman was which. Now each wing pilot's fighter wears the colour of that pilot's own uniform (the cast table, src/crewlook.js:
// Noor's teal, Pim's orange), and each in a different SHAPE, so that the colour is not the only sign:
//   Noor   a TEAL HULL: her fuselage, her two engine pods and her two canards are the hull's metal tinted four fifths of the way to her teal (still worn metal: the light, the scuffs and the panel lines are as they were),
//          with a stripe of the uniform's deeper teal down the spine, nose to tail; her wings are plain
//          (12 Dec, seen in the game twice: the stripe alone could not be made out at flight size, and with the pods and canards teal she was still too like Hale; Pim's orange wings read at once. Now the whole body is teal)
//   Pim    orange across the WINGS: the outer two thirds of both wings
//   16 Dec 2026 (Troy, playing: "noors and pims.. make them more colorfully differnt"): each WHOLE ship is painted now, wings and body, in a brighter paint of the same colour, with the bright trim of the pilot's own uniform:
//          Noor all teal, her deep stripe, PINK wing tips; Pim all orange, a broad PALE YELLOW band across both wings
//   Hale   as he was: the one small blue patch on the right wing (his uniform is blue, and it is the hull's own stripe colour). He is the ship the player flies, and from mission 1.2 on his ship is the escort's, half
//          as long again (src/m1story.js m1storyHaleShip): that picture is not touched here.
// The same ship, the same size, the same blue engines (blue is "yours"): only painted parts of the hull differ. Where the fighter is painted, it wears the look: the 3D-from-above picture (src/look3dpaint.js: the flight,
// the launch and the docking from the bow and the stern, which are the sim's own ships; a landing fighter's ghost), and with the 3D look off the flat picture gets the same sign as two small strokes over it (campPilotLooksSync).
// Far out, where a ship is its signal shape, and on the Tab map, nothing is added (the map's dots keep their own colours).
// DRAWING ONLY: no number of the sim is read into a rule or written. The switch: CAMP.flags.pilotlooks (on), and the address ?pilotlooks=0. Off: the pictures are today's, the same design object as before.
//   campPilotLooksOn()                the switch
//   campPilotLook(u)                  PURE: a wing pilot's look { who, color, deep, cue: 'spine' | 'wings' | 'patch', own (true: the hull is painted differently) }, or null (not a pilot's fighter, or off)
//   campPilotLooksDesign(u, base)     PURE: the design a pilot's fighter is painted from (base: the fighter's own, L3D.designs.fighter): the same object every time; null for "the kind's own" (Hale, any other ship, off)
//   campPilotLooksStrokes(u, L, look) PURE: the flat picture's sign: [{ x0, y0, x1, y1, w, color, a }] in the world, for a hull L px long
//   campPilotLooksSync(scene)         once a frame: the flat picture's sign (nothing while the 3D look paints the ship)
const PILOTLOOKS = {
  cast: { red: { who: 'hale', cue: 'patch' }, green: { who: 'noor', cue: 'spine' }, yellow: { who: 'pim', cue: 'wings' } },   // by squad (the pilot's one ship): who it is in the cast, and the shape of the sign
  spine: [[.44, 0], [.34, .022], [.1, .036], [-.36, .036]],                    // Noor's stripe: one side of it, in units of the hull's length, nose at +x (the fuselage is .074 wide a side: the stripe is half of it)
  along: [0, 1, 2, 3], tint: 0.85, paint: { noor: '#0cdca6', pim: '#ff8420' },
  tips: [[-.109, .235], [-.16, .3], [-.27, .3], [-.264, .235]],                 // Noor's pink wing tips
                                                  // and the parts of the fighter's design that are TINTED her colour: the canards, the engine pods and the fuselage (L3D.designs.fighter.parts): the metal mixed `tint` of the way to her teal, still painted as worn metal (the light band, the scuffs, the panel lines over it), so it is the same class of ship with a teal hull
  wings: [[-.043, .15], [-.16, .3], [-.27, .3], [-.257, .15]],                  // Pim's: the outer two thirds of a wing, from its leading edge to its trailing edge
  flat: { spine: [.42, -.36], wings: [-.17, .28], w: 0.07, wSpine: 0.14, a: 0.95, aSpine: 0.8, depth: 4.45, minPx: 14 },   // the flat picture's strokes: Noor's from x .42 to -.36 along the nose, as wide as the fuselage (wSpine) and a little see-through (aSpine: the picture's lines show); Pim's at x -.17, .28 out to each side; w: its width, of the hull; not drawn under minPx on the screen
  memo: {}
};
function campPilotLooksOn() {
  let on = typeof CAMP === 'object' && !!CAMP && !!CAMP.flags && CAMP.flags.pilotlooks === true;
  try { if (on && typeof location === 'object' && location && /[?&]pilotlooks=0(?:&|$)/.test(String(location.search || ''))) on = false; } catch (e) { /* no address */ }
  return on;
}
function campPilotLook(u) {
  if (!u || u.kind !== 'fighter' || u.team !== 'earth' || !u.pilot || !campPilotLooksOn()) return null;
  const c = PILOTLOOKS.cast[u.squad]; if (!c) return null;
  const P = typeof CREWLOOK === 'object' && CREWLOOK && CREWLOOK.CAST ? CREWLOOK.CAST.find(p => p.id === c.who) : null; if (!P || !P.uni) return null;
  const own = c.cue !== 'patch'; // (Hale's sign is the patch his hull has always had, in the hull's own stripe blue: his uniform's blue is its neighbour)
  return { who: c.who, trim: P.uni.trim, color: own || typeof L3D !== 'object' ? P.uni.light : L3D.C.stripe, deep: P.uni.main, cue: c.cue, own };
}
const campPilotLooksMix = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(String(a).substr(i, 2), 16) * (1 - t) + parseInt(String(b).substr(i, 2), 16) * t).toString(16).padStart(2, '0')).join(''); // PURE: colour a mixed t of the way to colour b
function campPilotLooksDesign(u, base) {
  const k = campPilotLook(u); if (!k || !k.own || !base || !base.parts) return null;
  const key = k.who + '|' + (base.name || '') + '|' + k.color, M = PILOTLOOKS.memo; if (M[key] && M[key].base === base) return M[key].d;
  const paint = PILOTLOOKS.paint[k.who] || k.color, sign = k.cue === 'spine' ? [{ p: PILOTLOOKS.tips, c: k.trim, h: .22, flat: 1 }, { p: PILOTLOOKS.spine, c: k.deep, h: .56, flat: 1 }] : [{ p: PILOTLOOKS[k.cue], c: k.trim, h: .22, flat: 1 }];
  const parts = base.parts.map((q, i) => (PILOTLOOKS.along.indexOf(i) >= 0 ? Object.assign({}, q, { c: campPilotLooksMix(q.c, paint, PILOTLOOKS.tint) }) : q)).filter(q => !(q.one && q.flat)).concat(sign); // (the whole ship is painted, still as worn metal; the one blue patch goes: the pilot's own sign takes its place, on both sides)
  const d = Object.assign({}, base, { parts, pilot: k.who }); M[key] = { base, d }; return d;
}
function campPilotLooksStrokes(u, L, look) {
  const F = PILOTLOOKS.flat; if (!u || !look || !look.own || !(L > 0)) return [];
  const c = Math.cos(u.rot || 0), s = Math.sin(u.rot || 0), at = (fx, fy) => [u.x + (c * fx - s * fy) * L, u.y + (s * fx + c * fy) * L], col = parseInt(String(look.color).slice(1), 16), sp = look.cue === 'spine', w = Math.max(1.5, L * (sp ? F.wSpine : F.w));
  const seg = (a, b) => ({ x0: a[0], y0: a[1], x1: b[0], y1: b[1], w, color: col, a: sp ? F.aSpine : F.a });
  return look.cue === 'spine' ? [seg(at(F.spine[0], 0), at(F.spine[1], 0))] : [seg(at(F.wings[0], -F.wings[1]), at(F.wings[0], F.wings[1]))];
}
function campPilotLooksSync(scene) {
  const C = scene && scene.camp, cam = scene && scene.cameras && scene.cameras.main, F = PILOTLOOKS.flat; if (!C || !cam || !scene.add || !scene.hud) return;
  const V = scene.hud.pilotlooks; if (V) V.clear();
  if (!campPilotLooksOn() || scene.mp) return;
  const z = cam.zoom > 0 ? cam.zoom : 1; let g = V;
  C.ships.forEach(u => {
    const look = campPilotLook(u), sp = look && look.own && u.hp > 0 && !u.docked && scene.sp ? scene.sp[u.id] : null;
    if (!sp || sp._l3 === true || sp._sg === true || sp._ps === true || sp.visible === false || !(sp.alpha > 0.5)) return; /* (_ps: a painted ship has the pilot's paint in its own picture, src/paintships.js) */ // (the 3D look paints it into the hull; a signal shape far out has none)
    const L = Math.max(sp.displayWidth || 0, sp.displayHeight || 0) * 0.86; if (!(L * z >= F.minPx)) return;
    if (!g) { g = scene.hud.pilotlooks = scene.add.graphics().setDepth(F.depth); }
    campPilotLooksStrokes(u, L, look).forEach(o => { g.lineStyle(o.w, o.color, o.a); g.lineBetween(o.x0, o.y0, o.x1, o.y1); });
  });
}
