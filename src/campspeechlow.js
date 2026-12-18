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
const CAMPSPEECHLOW = { addr: 'speechlow', memo: { s: null, v: null }, keys: 52, edge: 6, pill: 32, margin: 40 }; // keys: the key row's top over the window's foot where the page has not said (1.1em under it, 2.5em high, of a 14 px em); edge, pill, margin: the pills' own numbers where their code is not loaded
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
function campSpeechLowTop(scene) {
  const oy = typeof fillOy === 'function' ? fillOy() : 0, kt = scene && scene.pageKeyTop > 0 ? scene.pageKeyTop : 0;
  return campSpeechLowChip((typeof H === 'number' ? H : 720) + oy, kt).y0;
}
