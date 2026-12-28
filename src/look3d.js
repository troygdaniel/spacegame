// ---------- The 3D-from-above look for Troy's own ships: the pure half (card space-game-look3d-build; PROMPT 24, the cloud's mock-ups docs/look3d-mockups.html; Troy picked fighter A, the Lance, and cruiser A, the Sloop, 28 Nov 2026) ----------
// The camera stays straight above. The ships are still flat drawings, but they are lit, they roll when they turn, they cast a soft shadow, and their engines and flaps move. Only YOUR ships (the cruiser and the three
// pilots' fighters, in the commander's view and flown with C); the enemies come in a later round. All of it is behind ONE switch, ON by default since card space-game-chatter-look3d-default-on (Troy, 29 Nov 2026): the table's CAMP.flags.look3d, the player's choice (Settings, Flight, 3D look) and the address ?look3d=0 (off) or ?look3d=1 (on) say it, in that order of weight reversed (address, choice, table). Off, nothing in this file does anything (every function asks lookOn
// first or is a table), the Campaign draws what it drew, and every node test that has no word of it sees today's look (tests/nodegame.mjs turns the flag off unless a test asks for nodeGame({ look3d: 'table' })). The drawing is src/look3dpaint.js (the cloud's painter, ported); the scene's hook is look3dSync there.
// This file is the SWITCH, the DESIGNS (the mock's tables, in units of the hull's length, nose at +x), and the maths of the look: what a ship is doing (its turn, its thrust, how high it is) as numbers. Pure, no Phaser:
// tests/look3d.mjs runs it in plain Node.
//   look3dOn()                is the look on now: a test's look3dSet, else the address (?look3d=1, on, yes, true or bare is on; 0, off, no, false is off; any other value says nothing; the last one counts), else the player's choice (look3dSetPref), else CAMP.flags.look3d    look3dAddr(s)   does an address ask for it (s: a search string, else the page's own); look3dAddrVal(s) what it says: null, true or false
//   look3dSet(on)             the tests' and the tools' way: true or false whatever the address says, null gives it back to the address, the choice and the table
//   L3D.designs               { carrier: the Sloop, fighter: the Lance }: { name, seed, w (half width, for the light band), big, parts, canopy | bridge, engines, flaps, lines, deck }
//   look3dDesign(kind)        the design of a kind ('carrier', 'fighter'), or null (every other ship keeps its look)       look3dOwn(u)   is the unit one of Troy's: team earth, a carrier or a fighter
//   look3dQuiet(u, sp)        true for a ship of his whose sprite wears the look (not far out, where it is its signal shape): the Campaign's engine flames, trails, ribbons, sparks, puffs and glow are not drawn for it (src/shiplookfx.js, src/campfeel.js, src/campfeelfx.js ask)
//   look3dStep(st, v, dt)     PURE: one frame of a ship's state st { rot, turn, roll, thrust, ... } for what the sim says v { rot, turnMax, speed, vmax, push (0..1, the stick's thrust, null: from the speed), steer (-1..1, the stick's turn,
//                             null: from the nose's own turning), boost }, dt ms: the turn eases toward its share of the ship's own best turn, the roll is the turn times L3D.rollMax, the thrust eases to the stick or the speed
//   look3dBox(kind)           the canvas a ship is drawn in, in units of the hull's length: { x0, x1, y0, y1 }: the hull, the longest exhaust, the bend of a hard turn and the shadow
//   look3dLeastK(kind, zoom)  the factor a ship is drawn up by so its hull is at least L3D.least px (a pilot 40, the cruiser 110) long on the screen: 1 when zoomed in far enough, more as the view goes out; the scene's sprite takes it as its far-view factor (sp._k)
//   look3dSize(kind, bakeL)   the canvas in px for a hull bakeL px long: { w, h, px, py (where the middle of the hull is in it), L }; look3dBakeL(kind) is bakeL (L3D.bake x the sim's own length)
//   look3dAlt(v)              how high a fighter is above the deck, 0..1 (the shadow's distance and the picture's size): climbing for L3D.alt.climb ms after its launch event (a pilot that was out at the start is up), and coming down over the last L3D.alt.land px of a landing
//   look3dShadow(rot, alt, L, big)  the soft shadow's offset in the ship's frame (the light is fixed on the screen: up and to the left), its blur and its darkness
//   look3dMouth()             where a fighter leaves: the berth nearest the bow, on the centre line, in px from the cruiser's centre (the sim's mouth while the look is on); look3dMounts()  the eight turrets' places on the Sloop's slim hull
//   look3dBerths(n)           the berths a cruiser has fighters in: [[x, y]] in units of the hull's length, the stern's first, the bow's last (so the bow's is the one that leaves first)
const L3D = {
  addr: 'look3d',                                          // the address's name for the switch: ?look3d=1 is on
  memo: { s: null, v: null },                              // the page's address (null: no word of it), read again only when it changed (the switch is asked many times a frame)
  store: 'longhaul.look3d', pref: null, prefLoaded: false,  // the player's choice in this browser ('1' or '0'), read once
  forced: null,                                            // look3dSet: true or false whatever the address says; null: the address
  C: { metal: '#9fbfe6', metalDk: '#6a8cb8', deck: '#4a6a94', glass: '#132235', glow: '#2fb4ff', mine: '#c4e0ff', stripe: '#2fb4ff', dark: '#0b1220' }, // (card space-game-look3d-whos-who: a stronger blue cast on his hulls, one blue stripe, a clear bright blue engine glow; hostiles' engines are the Campaign's pink) // the mock's colour table (the Campaign's own: yours is pale blue metal with a blue engine glow; no pink, amber or gold)
  rollMax: 0.7,                                            // rad: how far a ship rolls at its hardest turn (the mock's banking left is 0.62)
  ease: { turn: 0.012, thrust: 0.01 },                     // per ms: the thrust's ease (about 90% of the way in 230 ms); the turn is a SPRING (below)
  spring: { w: 14, zeta: 0.6, max: 1.2 },                  // card space-game-look3d-smooth-bank: the turn (and with it the roll, the exhaust's bend and the flaps) follows the turn asked like a spring, so letting go does not snap the ship level: it eases back over about 0.4 s with a little overshoot. w rad/s (the period is 0.45 s), zeta the damping, max how far past 1 it may swing
  idle: 0.15,                                              // the thrust of a ship at rest (the mock's)
  alt: { climb: 900, land: 40 },                           // ms a launched fighter takes to climb off the deck (from its launch event); px over which a landing fighter comes down (from dockAt + this)
  land: { ms: 950, astern: 23, split: 0.5 },               // a landing: how long the ghost takes, how far astern of the deck's stern end it goes round to, and the share of the time spent getting there (then forward onto the berth)
  least: { fighter: 0, carrier: 0 },                    // THE LEAST SIZE ON THE SCREEN (card space-game-look3d-min-size; Troy, 28 Nov 2026, flying it zoomed out: "the ships are dots"): at any zoom his ship is drawn at least this many px long (the hull), growing as he zooms out and its true size when he zooms in. Drawing only: the sim, the hit circles and the turrets' places are untouched. Tune by eye: these two numbers
  bake: { carrier: 3, fighter: 4 },                        // times the sim's own length the picture is painted at: the cruiser's hull is then 294 px long in her picture, a fighter's 88, so both stay sharp up to the closest zoom (a flown fighter is shown 3 times closer)
  light: [-0.7, -1],                                       // where the light comes from on the screen (the shadow falls the other way: down and to the right, as in the mock: x 0.7, y 1)
  designs: null                                            // below
};
L3D.designs = {
  fighter: { name: 'Lance', seed: 11, w: 0.3, big: 0,       // A: twin engine pods set out on the wing roots, a needle nose with two small canards, short swept wings, one stripe on the right wing
    parts: [
      { p: [[.02, .07], [-.16, .3], [-.27, .3], [-.25, .075]], c: L3D.C.metalDk, h: .2 },
      { p: [[.25, .04], [.16, .14], [.11, .14], [.13, .05]], c: L3D.C.metalDk, h: .25 },
      { p: [[-.06, .085], [-.1, .152], [-.43, .152], [-.47, .118], [-.43, .082]], c: L3D.C.metal, h: .45 },
      { p: [[.5, 0], [.34, .032], [.1, .058], [-.1, .074], [-.3, .068], [-.37, .04], [-.37, 0]], c: L3D.C.metal, h: .55 },
      { p: [[-.08, .19], [-.105, .226], [-.235, .226], [-.215, .19]], c: L3D.C.stripe, h: .22, one: 1, flat: 1 }
    ],
    canopy: [.13, 0, .075, .027], engines: [[-.47, .118, .034]], flaps: [[-.255, .1, -.27, .285]],
    lines: [[.3, .02, .1, .04], [-.1, .0, -.1, .07], [-.2, .09, -.2, .15], [-.3, .09, -.3, .15], [-.1, .12, -.2, .26]] },
  carrier: { name: 'Sloop', seed: 5, w: 0.15, big: 1,       // A: one slim hull that tapers to a fine bow, the flight deck down the middle with three berths in a row and a clear run off the bow, the raised bridge aft, two small swept fins
    parts: [
      { p: [[-.3, .158], [-.4, .269], [-.455, .269], [-.42, .144]], c: L3D.C.metalDk, h: .15 },
      { p: [[.5, 0], [.44, .029], [.3, .086], [.05, .149], [-.25, .168], [-.42, .139], [-.5, .086], [-.5, 0]], c: L3D.C.metal, h: .4, s: 1 },
      { p: [[.3, 0], [.3, .072], [-.27, .086], [-.27, 0]], c: L3D.C.deck, h: .45, flat: 1 },
      { p: [[.3, .072], [.3, .091], [-.27, .106], [-.27, .086]], c: L3D.C.stripe, h: .45, flat: 1 }, // the one blue stripe along each deck edge
      { p: [[-.29, 0], [-.3, .082], [-.43, .072], [-.455, 0]], c: L3D.C.mine, h: 1 }
    ],
    deck: { x0: -.25, x1: .28, y: 0, spots: [[-.19, 0], [-.04, 0], [.11, 0]], rot: 0, park: Math.PI }, bridge: [-.37, 0, .045, .034], engines: [[-.5, .053, .038]], flaps: [],
    lines: [[.36, .0, .36, .058], [.05, .082, .05, .149], [-.2, .091, -.2, .168], [.47, .0, .3, .0]] }
};
const L3D_FIGHTER_BERTH = 0.085; // a parked fighter's length as a share of the cruiser's (the mock's: three of them fit the deck's berths)
function look3dBerthK(kc, kf) { const t = typeof CAMP === 'object' && CAMP.size ? CAMP.size : null, c = t && t.carrier ? t.carrier.len : 98, f = t && t.fighter ? t.fighter.len : 22; return L3D_FIGHTER_BERTH * c * (kc > 1 ? kc : 1) / (f * (kf > 1 ? kf : 1)); } // a fighter on the deck is drawn this share of its flying size (0.38: 8 px of 22; with the least sizes, kc and kf the factors the cruiser and the pilot are drawn up by, the berth's size is the cruiser's)
// the factor a ship is drawn up by so that its hull is at least L3D.least px long on the screen at this camera zoom: 1 when it is already that big (zoomed in) or the kind has no least size
function look3dLeastK(kind, zoom) {
  const want = L3D.least[kind]; if (!(want > 0)) return 1;
  const t = typeof CAMP === 'object' && CAMP.size ? CAMP.size[kind] : null, len = t && t.len > 0 ? t.len : kind === 'carrier' ? 98 : 22, z = zoom > 0 ? zoom : 1, k = want / (len * z);
  return k > 1 ? k : 1;
}

function look3dAddrVal(search) { // what the address says (addrSwitch, src/common.js): null when ?look3d is not there or says nothing known, true for 1, on, yes, true and a bare ?look3d, false for 0, off, no, false; the last one counts
  try {
    const own = typeof search !== 'string', s = own ? (typeof location !== 'undefined' && location && typeof location.search === 'string' ? location.search : '') : search, M = L3D.memo;
    if (own && M.s === s) return M.v;
    let v = null;
    s.replace(/^[?#]/, '').split('&').forEach(p => { const eq = p.indexOf('='), k = (eq < 0 ? p : p.slice(0, eq)).trim().toLowerCase(); if (k === L3D.addr) v = addrSwitch(eq < 0 ? '' : p.slice(eq + 1)); }); // (a bare ?look3d is on; the last one counts)
    if (own) { M.s = s; M.v = v; }
    return v;
  } catch (e) { return null; } // an address nobody can read says nothing: the player's choice and the table decide
}
const look3dAddr = search => look3dAddrVal(search) === true; // ?look3d=1 (and its spellings) asks for the look
// the player's own choice (Settings, Flight: 3D look On or Off), kept in this browser; null until he has chosen (the table's switch CAMP.flags.look3d decides then)
function look3dPref() {
  if (!L3D.prefLoaded) { L3D.prefLoaded = true; try { const v = localStorage.getItem(L3D.store); L3D.pref = v === '1' ? true : v === '0' ? false : null; } catch (e) { L3D.pref = null; } }
  return L3D.pref;
}
function look3dSetPref(on) { L3D.pref = on === null || on === undefined ? null : !!on; L3D.prefLoaded = true; try { if (L3D.pref === null) localStorage.removeItem(L3D.store); else localStorage.setItem(L3D.store, L3D.pref ? '1' : '0'); } catch (e) { /* storage is optional */ } return look3dOn(); }
function look3dSet(on) { L3D.forced = on === null || on === undefined ? null : !!on; return look3dOn(); }
function look3dOn() { // a test's look3dSet, then the address (?look3d=1 or =0), then the player's choice, then the table's switch (ON since card space-game-chatter-look3d-default-on, Troy, 29 Nov 2026)
  if (L3D.forced !== null) return L3D.forced;
  const a = look3dAddrVal(); if (a !== null) return a;
  const p = look3dPref(); if (p !== null) return p;
  return typeof campFlag === 'function' && !!campFlag('look3d');
}
const look3dDesign = kind => L3D.designs[kind] || null;
const look3dOwn = u => !!u && ((u.team === 'earth' && ((u.kind === 'carrier' && !(typeof artShips === 'function' && artShips('carrier'))) || u.kind === 'fighter')) || (u.kind === 'bodyguard' && typeof m1storyOn === 'function' && m1storyOn())); // (the story's two escorts wear the fighter's 3D picture, src/m1story.js)
const look3dDKind = (kind, u, C) => kind === 'bodyguard' ? 'guard' : (kind === 'fighter' && u && typeof m1storyHaleShip === 'function' && m1storyHaleShip(C, u) && (typeof m1storyKind === 'function' && m1storyKind(), L3D.designs.guard)) ? 'guard' : kind; // the design a kind is painted from
// how long a ship's picture is, for the rings, arcs, bars and tags the Campaign sizes by its sprite: the hull's own length with the flat look's margin (L + 6) times the far view's factor for a sprite that wears the look (its canvas holds the exhaust and the shadow, so its width is not the hull's); else the sprite's own
const look3dSpriteLen = (sp, u) => { if (sp && sp._l3 === true && u) { const t = typeof CAMP === 'object' && CAMP.size ? CAMP.size[u.kind] : null; return ((t && t.len > 0 ? t.len : 22) + 6) * (sp._k > 1 ? sp._k : 1); } return sp && sp.displayWidth > 0 ? Math.max(sp.displayWidth, sp.displayHeight || 0) : 0; };
const look3dQuiet = (u, sp) => look3dOn() && look3dOwn(u) && !!sp && (sp._l3 === true || sp._ps === true); /* (_ps: one of his that wears its painted picture, src/paintships.js: the cinematic flame and the nozzles' heat are its exhaust, so the Campaign's own are quiet for it as they were) */ // the Campaign's own engine pictures (the flames, the trails, the ribbons, the sparks and puffs, the glow) are quiet for a ship that wears the look: the look draws the exhaust (the line ahead and the streaks, which say speed, stay)

const look3dClamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
const look3dWrap = a => { a = (a + Math.PI) % (2 * Math.PI); if (a < 0) a += 2 * Math.PI; return a - Math.PI; }; // an angle in -PI..PI
function look3dStep(st, v, dt) { // one frame of a ship's state: what it is doing, as numbers (see the header)
  dt = dt > 0 ? Math.min(dt, 250) : 16.7;
  const first = st.rot === undefined || st.rot === null;
  const rate = first ? 0 : look3dWrap(v.rot - st.rot) / (dt / 1000), best = Math.max(0.5, +v.turnMax || 2.2); // rad/s the nose turns now, against the ship's own best
  const share = v.steer !== null && v.steer !== undefined ? look3dClamp(+v.steer || 0, -1, 1) : look3dClamp(rate / best, -1, 1);
  const kh = 1 - Math.exp(-dt * L3D.ease.thrust), S = L3D.spring, h = dt / 1000, n = Math.max(1, Math.ceil(h / 0.008)), hh = h / n; // (a few small steps: the spring stays stable on a long frame)
  let x = st.turn || 0, sv = st.tv || 0;
  for (let i = 0; i < n; i++) { sv += (S.w * S.w * (share - x) - 2 * S.zeta * S.w * sv) * hh; x += sv * hh; }
  st.turn = look3dClamp(x, -S.max, S.max); st.tv = sv;
  st.roll = st.turn * L3D.rollMax;
  const want = v.push !== null && v.push !== undefined ? look3dClamp(+v.push || 0, 0, 1) : look3dClamp((+v.speed || 0) / Math.max(1, +v.vmax || 1), 0, 1);
  const goal = look3dClamp(L3D.idle + (1 - L3D.idle) * want * (v.boost ? 1 : 0.85) , 0, 1);
  st.thrust = (st.thrust === undefined ? goal : st.thrust) + (goal - (st.thrust === undefined ? goal : st.thrust)) * kh;
  st.rot = v.rot;
  return st;
}
// the canvas a ship is painted in: from the nose to the longest exhaust behind, the width of the wings and the bend of a hard turn, with the shadow's reach (units of the hull's length)
function look3dBox(kind) {
  if (kind === 'carrier') return { x0: -1.28, x1: 0.62, y0: -0.5, y1: 0.5 };   // the exhaust of a cruiser is half a fighter's (the mock's big: 0.5), so its trail ends about 0.7 hull astern
  return { x0: -1.95, x1: 0.62, y0: -1.0, y1: 1.0 };                          // a fighter's at full thrust ends about 1.4 hulls astern and bends nearly one hull to the side in a hard turn
}
function look3dBakeL(kind) { const t = typeof CAMP === 'object' && CAMP.size ? CAMP.size[kind] : null; const len = t && t.len > 0 ? t.len : kind === 'carrier' ? 98 : 22; return Math.round((typeof campSizeBaseLen === 'function' ? campSizeBaseLen(kind, len) : len) * (L3D.bake[kind] || 3)); } // (a bake keeps the length of 2 Dec: the live sizes, src/campsizes.js, draw the same texture larger)
// the share a kind's picture is drawn larger than its bake: the live length (CAMP.size, src/campsizes.js) over the 2 Dec length it was baked from. 1 when the sizes are the 2 Dec ones
// (card space-game-fighters-as-big-as-enemies: the 3D picture was always drawn at the 2 Dec hull, 22 and 32 px, whatever the live size: Troy's fighters stayed small against the enemies)
function look3dLiveK(kind) { if (kind === 'bodyguard') { const t = typeof CAMP === 'object' && CAMP.size ? CAMP.size.bodyguard : null, f = CAMP.size.fighter, b = typeof campSizeBaseLen === 'function' ? campSizeBaseLen('fighter', f.len) : f.len; return t && t.len > 0 && b > 0 ? t.len / b : 1; } /* (the story's escort: its own length over the fighter's base, the fighter's picture) */ const t = typeof CAMP === 'object' && CAMP.size ? CAMP.size[kind] : null; if (!(t && t.len > 0)) return 1; const b = typeof campSizeBaseLen === 'function' ? campSizeBaseLen(kind, t.len) : t.len; return b > 0 ? t.len / b : 1; }
function look3dSize(kind, bakeL) {
  const L = bakeL > 0 ? bakeL : look3dBakeL(kind), b = look3dBox(kind);
  return { w: Math.ceil((b.x1 - b.x0) * L), h: Math.ceil((b.y1 - b.y0) * L), px: -b.x0 * L, py: -b.y0 * L, L };
}
// how high a fighter is, 0 on the deck and 1 in flight: the shadow's distance and the picture's size (the mock's alt)
function look3dAlt(v) { // v: { age (ms since it left the deck, null: it was out at the start), dist (px from the cruiser's centre, null: no cruiser), dock (CAMP.bay.dockAt), recall (it is flying home) }
  const K = L3D.alt; let up = 1, down = 1;
  if (v.age !== null && v.age !== undefined) { const s = look3dClamp(v.age / K.climb, 0, 1); up = s * s * (3 - 2 * s); }
  if (v.recall && v.dist !== null && v.dist !== undefined) { const s = look3dClamp((v.dist - (v.dock || 63)) / K.land, 0, 1); down = s * s * (3 - 2 * s); }
  return Math.min(up, down);
}
// the shadow: the light is fixed on the screen, so in the ship's own frame (the canvas turns with the ship) its offset is turned back by the ship's heading. Farther from the deck the shadow is farther, softer and lighter
function look3dShadow(rot, alt, L, big) {
  const off = (big ? 5 : 3) + (big ? 10 : 16) * alt * (L / 120 + 0.6), dx = off * 0.7, dy = off, c = Math.cos(-rot), s = Math.sin(-rot);
  return { x: dx * c - dy * s, y: dx * s + dy * c, blur: Math.max(2, L * (0.03 + 0.05 * alt)), alpha: 0.55 - 0.2 * alt, off };
}
// where a fighter leaves, and the turrets: on the Sloop's slim hull (the old pods are gone). px from the cruiser's centre in her frame (x along the nose, y to the side); the carrier's drawn length is CAMP.size.carrier.len
function look3dLen() { return typeof CAMP === 'object' && CAMP.size && CAMP.size.carrier ? CAMP.size.carrier.len : 98; }
function look3dMouth() { const D = L3D.designs.carrier.deck, L = look3dLen(); return [D.spots[2][0] * L, 0]; }
const L3D_MOUNTS = [[.306, -.062], [.306, .062], [.1, -.11], [.1, .11], [-.08, -.12], [-.08, .12], [-.265, -.134], [-.265, .134]]; // in units of the hull's length: along the hull's sides where it is wide enough (the old table's eight, brought in from the pods to the Sloop's edge)
let L3D_MOUNTS_MEMO = null; // (asked every step of the sim: made once for a cruiser's length)
function look3dMounts() { const L = look3dLen(); if (!L3D_MOUNTS_MEMO || L3D_MOUNTS_MEMO.L !== L) L3D_MOUNTS_MEMO = { L, m: L3D_MOUNTS.map(m => [Math.round(m[0] * L * 10) / 10, Math.round(m[1] * L * 10) / 10]) }; return L3D_MOUNTS_MEMO.m; }
// THE LANDING (a fighter lands from astern): when the sim docks a fighter (it vanishes about dockAt px from the cruiser's centre, from whatever side), the look carries it on as a ghost over L3D.land.ms: from where it was, round to a point
// L3D.land.astern px behind the deck's stern end, then forward along the centre line onto the berth it takes; it comes down as it goes and its picture shrinks to the berth's size. All in the cruiser's own frame (px, x along her nose): it turns with her.
//   look3dLandPath(p, from, berth, L)  PURE: where the ghost is at p (0 to 1 of the way): { x, y, rot (relative to the cruiser's nose), alt }; from { x, y, rot } (the fighter's place and heading in her frame when it docked), berth [x, y] in px, L her length in px
function look3dLandPath(p, from, berth, L) {
  p = look3dClamp(p, 0, 1); const D = L3D.designs.carrier.deck, A = { x: D.x0 * L - L3D.land.astern, y: 0 }, ease = q => q * q * (3 - 2 * q), split = L3D.land.split;
  const seg = (a, b, q) => ({ x: a.x + (b.x - a.x) * q, y: a.y + (b.y - a.y) * q });
  let pt, alt;
  if (p < split) { const q = ease(p / split); pt = seg(from, A, q); alt = 1 - 0.6 * q; } else { const q = ease((p - split) / (1 - split)); pt = seg(A, { x: berth[0], y: berth[1] }, q); alt = 0.4 * (1 - q); }
  const q2 = look3dClamp(p + 0.02, 0, 1), ahead = p >= 1 ? pt : (q2 < split ? seg(from, A, ease(q2 / split)) : seg(A, { x: berth[0], y: berth[1] }, ease((q2 - split) / (1 - split))));
  const turn = Math.atan2(ahead.y - pt.y, ahead.x - pt.x), still = Math.hypot(ahead.x - pt.x, ahead.y - pt.y) < 1e-9;
  const rot = still ? 0 : p < split ? from.rot + look3dWrap(turn - from.rot) * look3dClamp(p / (split * 0.5), 0, 1) : turn + look3dWrap((D.park || 0) - turn) * ease(look3dClamp((p - split) / (1 - split), 0, 1)); // heading: from its own to the path's tangent, and on the berth nose to the stern (deck.park: the berths face the stern door)
  return { x: pt.x, y: pt.y, rot, alt };
}
function look3dBerths(n) { return L3D.designs.carrier.deck.spots.slice(0, Math.max(0, Math.min(3, n | 0))).map(s => s.slice()); }
