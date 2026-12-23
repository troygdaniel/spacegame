// ---------- THE SPEECH BOX LOW ON THE SCREEN, AND NO BARS OF HIS OWN IN THE MIDDLE (Troy, 18 Dec 2026) ----------
// Troy, of a picture of the flight (the speaker's box in the middle of a tall window, his own bars under it): "think we need to move the speech down.. and think we can remove the hale shield/hull.. since its on the left".
//   HIS BARS   the name, the numbers and the two bars of the ship he flies (src/camphealth.js, the middle of the foot of the 1280 by 720 view) are not drawn while the crew tabs at the left edge are up
//              (src/campcrewtabs.js: his tab has his shield and hull, their numbers when it is grown, a red flash when he is hit and an amber pulse under 40 percent of the hull). With no tabs
//              (?crewtabs=0, ?juice=0, ?pagehud=0, a battle where W and E do not order the wing) they are drawn exactly as before.
//   THE BOX    the speaker's box over the flight (src/m1scene.js m1sceneFootY, src/avatarboxdraw.js; the ship camera beside it, src/m1look.js, is level with it) then stands at the foot of the WINDOW,
//              not of the 1280 by 720 view (a tall window has room under that view: src/fillwindow.js): its foot is the box's own gap (M1SCENE_FOOT.gap) over the ROW OF THE EDGE PILLS, the lowest row
//              a pill at the edge ("2 Miner . 543 km") can stand in, which is itself over the bottom key row (src/camppagehud.js campPageHudEdgeFit and its floor, campPageHudKeyRowTop). So it is never on a
//              pill, never on the key row, and above the "Hale selected" panel at the bottom left (src/campselpanel.js: lower than the pills' row). It still stands OVER the docking panel while that is
//              up and over the target's bars where a battle has them (the Flight Lab: src/camptbars.js), and is never pushed up into the goal panel: all of that is m1sceneFootY's own, as before.
// THE SWITCH: CAMP.flags.speechlow (ON), ?speechlow=0 in the address: the box over his bars and his bars drawn, as on 17 Dec. Picture only: nothing here is read by the sim.
// Pure (no Phaser, no page): tests/speechlow.mjs.
//   campSpeechLowOn()                   the switch
//   campSpeechLow(C)                    is it so in this battle: the switch, and the crew tabs are up in it (both halves ask this one question)
//   campSpeechLowChip(bottom, keyTop)   PURE: the lowest row of the edge pills { y0, y1 } in the 1280 by 720 view's numbers; bottom: the window's foot there (H plus the safe area's offset), keyTop: the key row's top there (0: not known, CAMPSPEECHLOW.keys is taken)
//   campSpeechLowTop(scene)             what the box stands on: the top of that row now
const CAMPSPEECHLOW = { addr: 'speechlow', memo: { s: null, v: null }, keys: 52, edge: 6, pill: 32, margin: 40, foot: 8, side: 10, pillGap: 6, cine: 8, cam: 128, ease: 0.25 }; // keys: the key row's top over the window's foot where the page has not said (1.1em under it, 2.5em high, of a 14 px em); edge, pill, margin: the pills' own numbers where their code is not loaded
function campSpeechLowAddrOff() {
  try {
    const s = typeof location !== 'undefined' && location && typeof location.search === 'string' ? location.search : '', M = CAMPSPEECHLOW.memo;
    if (M.s !== s) { M.s = s; M.v = /[?&]speechlow=(0|off|false|no)(?:&|#|$)/i.test(s); }
    return M.v;
  } catch (e) { return false; }
}
const campSpeechLowOn = () => typeof CAMP === 'object' && !!CAMP && !!CAMP.flags && !!CAMP.flags.speechlow && !campSpeechLowAddrOff();
const campSpeechLowTabs = C => typeof campCrewTabsOn === 'function' && campCrewTabsOn(C) && (typeof campJuiceOn !== 'function' || campJuiceOn('crewtabs')) && (typeof campPageHudOn !== 'function' || campPageHudOn()); // the tabs are drawn in this battle (src/campcrewtabsdraw.js)
const campSpeechLow = C => !!C && campSpeechLowOn() && campSpeechLowTabs(C);
function campSpeechLowChip(bottom, keyTop) {
  const K = CAMPSPEECHLOW, b = bottom > 0 ? bottom : (typeof H === 'number' ? H : 720), floor = keyTop > 0 && keyTop < b ? keyTop : b - K.keys;
  const h = typeof campPageHudPillSize === 'function' ? campPageHudPillSize('').h : K.pill, m = typeof CAMP === 'object' && CAMP && CAMP.nav && CAMP.nav.arrow && CAMP.nav.arrow.margin > 0 ? CAMP.nav.arrow.margin : K.margin;
  const mid = Math.min(b - m, floor - h / 2 - K.edge); // a pill's middle on the bottom edge: the edge arrow's own margin, and whole above the floor (campPageHudEdgeFit's clamp)
  return { y0: Math.floor(mid - h / 2), y1: Math.ceil(mid + h / 2) };
}
// ---- THE LOWEST THING IN THE BOTTOM CENTRE, CENTRED AS ONE UNIT (Troy, 18 Dec 2026, of a play screen and a cinematic: "this also doesnt look centered.. and should it be lower?") ----
//   IN PLAY     the box stands right at the foot of the window (CAMPSPEECHLOW.foot px over it), not over the pills' row: while a line is up the pills at the foot sit just OVER the box (campSpeechLowPillFloor: the page's own
//               floor for them, src/camppagehud.js), and come back down when it ends (the pills' own CSS ease). The UNIT is centred on the window: the ship camera's window beside the box and the box together
//               (campSpeechLowDx: the box stands half the camera's width to the right while the camera is up; eased, no jump). It keeps clear of the key strip at the bottom right: the box may be no wider than
//               leaves CAMPSPEECHLOW.side px to the strip (campSpeechLowCap); where even its least width does not fit, it stands over the pills' row as before.
//   IN A CINEMATIC  the box is centred on the window (it was) and its foot is CAMPSPEECHLOW.cine px over the lower black bar, where the bar really is: at the window's foot in a window taller than 16 to 9 too
//               (campSpeechLowCineY; the box stood a bar's height higher there). Never on the bar's "Space pauses  Enter skips".
// All under the same switch (?speechlow=0: every place as before). Pure but for the scene's own numbers it is handed.
// ---- THE CAPTION MAY USE THE WIDTH, AND COVERS THE KEY PILLS WHILE A LINE IS UP (Troy, 23 Dec 2026, mock B: "quiet key pill; the caption sits above it, full width") ----
// The box kept clear of the key row at the bottom right, so beside a wide row it was narrow (its words in four rows) or was sent up over the pills' row. Now, in play, it stands at the very foot whatever the
// key row is, as wide as its line up to CAMPSPEECHLOW.wide.max px (the words wrap to two or three rows, and the box grows a row at a time: nothing is cut), and it may lie OVER the key row, the key strip and
// the hint chips: those are page elements, which a browser draws over the canvas the box is painted on, so while the box stands on one that one is not shown (campCapWideVeil; it is back the moment the
// line ends; the key strip has done so by itself since 19 Dec, src/campkeystrip.js). It still keeps clear of the "Hale selected" panel at the bottom left (a canvas panel: src/campselpanel.js).
// A cinematic is as it was. THE SWITCH: CAMP.flags.capwide (ON; set here), ?capwide=0 in the address: the box clear of the key row, as on 18 Dec. Picture only.
//   campCapWideOn()                 the switch (and the low speech box's own)
//   campCapWideMax(scene)           the most width the box may have now, px of the 1280 by 720 view
//   campCapWideCovers(talk, q)      PURE: does the box { x, y, w, h } (its middle) lie on the rectangle q { x, y, w, h } (its middle)
//   campCapWideVeil(s, el, r, k)    a page element under the box is not shown while it is (r: the canvas's rectangle on the page, k: screen px a game px); true when it is veiled
if (typeof CAMP === 'object' && CAMP && CAMP.flags && CAMP.flags.capwide === undefined) CAMP.flags.capwide = true;
CAMPSPEECHLOW.wide = { max: 900, edge: 16, sel: 10 }; // the widest box; the least room at each side of the window; the room kept to the selection panel at the bottom left
function campCapWideAddrOff() { try { return typeof location !== 'undefined' && !!location && /[?&]capwide=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || '')); } catch (e) { return false; } }
const campCapWideOn = () => campSpeechLowOn() && !!CAMP.flags.capwide && !campCapWideAddrOff();
function campCapWideMax(scene) {
  const K = CAMPSPEECHLOW.wide, w = typeof W === 'number' ? W : 1280, sel = scene && scene.juice && scene.juice.selpanel && scene.juice.selpanel.on && typeof CAMPSELPANEL === 'object';
  const left = sel ? CAMPSELPANEL.x + CAMPSELPANEL.w + K.sel : K.edge, was = typeof AVBOX === 'object' && AVBOX && AVBOX.foot ? AVBOX.foot.max : 600; // (the unit is centred: its left end is the nearest to that panel)
  const V = scene && scene.hud && scene.hud.m1look, c = V && V.comm, cam = sel && c && c.on && c.rect && c.rect.w > 0 ? c.rect.w + (typeof M1LOOK === 'object' && M1LOOK && M1LOOK.comm ? M1LOOK.comm.gap : 8) : 0; // (the ship camera's window stands at the box's left: beside that panel the unit is the two)
  return Math.max(was, Math.min(K.max, Math.floor(2 * (w / 2 - left) - cam))); // never narrower than the box was before this (the table's own most)
}
const campCapWideCovers = (talk, q) => !!talk && !!q && talk.w > 0 && talk.h > 0 && q.w > 0 && q.h > 0 && Math.abs(talk.x - q.x) < (talk.w + q.w) / 2 && Math.abs(talk.y - q.y) < (talk.h + q.h) / 2;
function campCapWideVeil(s, el, r, k) {
  if (!el || typeof campPageHudSet !== 'function') return false;
  let under = false;
  if (campCapWideOn() && r && k > 0 && typeof el.getBoundingClientRect === 'function' && !(el.style && el.style.display === 'none') && typeof campPageHudTalkRect === 'function') {
    const TR = campPageHudTalkRect(s, typeof fillOx === 'function' ? fillOx() : 0, typeof fillOy === 'function' ? fillOy() : 0), q = TR ? el.getBoundingClientRect() : null;
    under = !!q && q.width > 0 && q.height > 0 && campCapWideCovers(TR, { x: (q.left - r.left + q.width / 2) / k, y: (q.top - r.top + q.height / 2) / k, w: q.width / k, h: q.height / k });
  }
  campPageHudSet(el, 'visibility', under ? 'hidden' : ''); // (hidden, not taken away: it keeps its place, so what is measured from it, the pills' floor, does not jump)
  return under;
}
function campSpeechLowCap(scene) { // the most width the box may have at the very foot: the unit (the camera's window and the box) centred, its right end clear of the key strip; Infinity where the page has not said where the strip is
  if (campCapWideOn()) return campCapWideMax(scene); // (Troy, 23 Dec 2026: it may lie over the key row, and use the width)
  const K = CAMPSPEECHLOW, kl = scene && scene.pageKeyLeft > 0 ? scene.pageKeyLeft : 0; if (!kl) return Infinity;
  return Math.floor(2 * (kl - K.side - (typeof W === 'number' ? W : 1280) / 2) - K.cam);
}
const campSpeechLowAtFoot = scene => campSpeechLowCap(scene) >= (typeof AVBOX === 'object' && AVBOX && AVBOX.foot ? AVBOX.foot.min : 300);
function campSpeechLowDx(scene) { // how far right of the window's middle the BOX stands so that the unit is in the middle: half the camera's window and its gap while that window is up
  const V = scene && scene.hud && scene.hud.m1look, c = V && V.comm; if (!c || !c.on || !c.rect || !(c.rect.w > 0)) return 0;
  return (c.rect.w + (typeof M1LOOK === 'object' && M1LOOK && M1LOOK.comm ? M1LOOK.comm.gap : 8)) / 2;
}
const campSpeechLowEase = (was, to) => { const d = to - (+was || 0); return Math.abs(d) < 0.5 ? to : (+was || 0) + d * CAMPSPEECHLOW.ease; }; // one frame of the box's way sideways
const campSpeechLowCineY = h => (typeof H === 'number' ? H : 720) + (typeof fillOy === 'function' ? fillOy() : 0) - (typeof M1SCENE === 'object' && M1SCENE ? M1SCENE.bar : 92) - CAMPSPEECHLOW.cine - (h > 0 ? h : 96) / 2; // the box's middle in a cinematic
// the floor of the pills at the foot (the page's game px, as the page hands campPageHudEdgeFit): the key row's top as ever; while the speaker's box { x, y, w, h } (its middle) reaches under that, the box's top less a gap
function campSpeechLowPillFloor(talk, keyTop, pageH) {
  const base = keyTop > 0 ? keyTop : 0, lim = base > 0 ? base : (pageH > 0 ? pageH : 720) - CAMPSPEECHLOW.keys; // (the key row's top where the page has not measured it)
  if (!talk || !(talk.h > 0) || talk.y + talk.h / 2 <= lim) return base;
  return Math.max(1, Math.round(talk.y - talk.h / 2 - CAMPSPEECHLOW.pillGap));
}
function campSpeechLowTop(scene) {
  const oy = typeof fillOy === 'function' ? fillOy() : 0, kt = scene && scene.pageKeyTop > 0 ? scene.pageKeyTop : 0;
  if (campSpeechLowAtFoot(scene)) return (typeof H === 'number' ? H : 720) + oy - CAMPSPEECHLOW.foot + (typeof M1SCENE_FOOT === 'object' ? M1SCENE_FOOT.gap : 10); // right at the foot (m1sceneFootY takes its gap off again)
  return campSpeechLowChip((typeof H === 'number' ? H : 720) + oy, kt).y0;
}
