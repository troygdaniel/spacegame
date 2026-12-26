// ---------- A CLICK ON A CREW TAB SWINGS THE CAMERA TO THAT SHIP (Troy, 18 Dec 2026) ----------
// Troy, of the crew tabs at the left edge (src/campcrewtabs.js): "it doesn't bring them into focus when I click on them, and it's not clear what usefulness it is. I like that I can see them."
// Asked "should the camera swing to that ship?": "yes, swing the camera to that ship".
//   A CLICK    on Pim's, Noor's or the cruiser's tab does all it did (the W and E pick, the cruiser's select, the "Orders go to" line: nothing of src/campcrewtabs.js is changed) AND the camera glides to that
//              ship and follows it while it stays picked. NO NEW CAMERA: it is the F key's own glide and follow (src/campfocus.js campFocusTo: half a second, eased, a long way zooms out and comes back, the
//              WATCHING label, the cruiser's arrow, Backspace and a drag of the hand as they always were).
//   ONLY WHEN HE IS OUT OF VIEW (Troy, 18 Dec 2026: "not sure this works all the time.. only when they are out of view. otherwise just select them"): the click always selects; the camera goes only when that ship
//              is not on the screen at the moment of the click: outside the camera's view, or within CAMPTABCAM.inset px of its edge (half off the edge is out of view), or under the tabs' own column at the
//              left. A ship he can see stays where it is and the camera stays on Hale: nothing glides. (campTabCamSeen, pure.)
//   BACK       to Hale by: a click on Hale's tab or on the picked tab again; Esc; one of Hale's flight keys pressed (turn, thrust, brake, boost, fire, strafe, reverse: CAMPFLEETQ.keys, the keys that give the
//              stick back elsewhere; a key he was ALREADY holding as he clicked does not count until he lets it go, or the view would bounce straight back while he flies); the pick let go (the order was
//              given, a click on empty space); that ship lost or gone. The view comes back by the stick's own glide (src/campcockpitcam.js, 0.4 s) and follows Hale again.
//   HALE       flies on his own keys the whole time: nothing here reads a key to act on it or writes the sim. The picture only.
// THE SWITCH: CAMP.flags.tabcam (ON), ?tabcam=0 in the address is off: a click on a tab moves no camera, exactly as before (?crewtabs=0 and ?juice=0 take it away with the tabs).
// The decision is ONE pure function (no Phaser, no page, no clock): tests/tabcam.mjs.
//   campTabCamOn()                 the switch
//   campTabCamKeys(I, wrote)       PURE: the flight keys his own hand holds now (names of CAMPFLEETQ.keys); none while the stick is exactly what an autopilot wrote (`wrote`: C.fq.wrote, C.fq.ap)
//   campTabCamNext(st, inp)        PURE: the next state and what the camera must do: { watch ('' | 'pim' | 'noor' | 'cruiser'), held: [keys], act ('' | 'go' | 'back' | 'drop'), why }
//                                    st:  { watch, held }
//                                    inp: { on, click ('' | 'wing' | 'pim' | 'noor' | 'cruiser': the tab click's pick), picked (the tab picked now), self (the tab of the ship the camera is on anyway),
//                                           alive: { pim, noor, cruiser }, keys: [names], esc, focus (the camera is still on the ship this file sent it to),
//                                           seen (the clicked tab's ship is on the screen now: select only) }
//   campTabCamSeen(view, pt, inset, left)   PURE: is the point on the screen: view { x, y, w, h } the camera's world view, inset the margin and left the covered strip at the left, both in world units
//                                    act: 'go' the camera to the watched ship; 'back' the camera to Hale; 'drop' something else has the view (F, Backspace, a drag, a card): forget, touch nothing
//   campTabCamClick(s, pick)       the scene's side: a tab was clicked (src/campcrewtabsdraw.js)        campTabCamEsc(s)   Esc: true when it brought the view back (the scene then does not pause)
const CAMPTABCAM = { addr: 'tabcam', memo: { s: null, v: null }, tabs: ['pim', 'noor', 'cruiser'], inset: 40, keys: ['turn', 'thrust', 'brake', 'boost', 'fire', 'strafe', 'reverse'] }; // keys: used only where src/campfleetq.js is not loaded
function campTabCamAddrOff() {
  try {
    const s = typeof location !== 'undefined' && location && typeof location.search === 'string' ? location.search : '', M = CAMPTABCAM.memo;
    if (M.s !== s) { M.s = s; M.v = /[?&]tabcam=(0|off|false|no)(?:&|#|$)/i.test(s); }
    return M.v;
  } catch (e) { return false; }
}
const campTabCamOn = () => typeof CAMP === 'object' && !!CAMP && !!CAMP.flags && !!CAMP.flags.tabcam && !campTabCamAddrOff();
const campTabCamKeyNames = () => (typeof CAMPFLEETQ === 'object' && CAMPFLEETQ && Array.isArray(CAMPFLEETQ.keys) ? CAMPFLEETQ.keys : CAMPTABCAM.keys);

// ---- pure ----
function campTabCamKeys(I, wrote) {
  if (!I) return [];
  const names = campTabCamKeyNames();
  if (typeof wrote === 'string' && wrote !== '' && JSON.stringify(names.map(k => I[k] || 0)) === wrote) return []; // an autopilot's stick, not his hand
  return names.filter(k => !!I[k]);
}
function campTabCamNext(st, inp) {
  const K = CAMPTABCAM, watch = st && K.tabs.indexOf(st.watch) >= 0 ? st.watch : '', held0 = st && Array.isArray(st.held) ? st.held : [], I = inp || {};
  const keys = Array.isArray(I.keys) ? I.keys : [], alive = I.alive || {}, out = (w, h, act, why) => ({ watch: w, held: h, act, why });
  if (!I.on) return watch ? out('', [], 'back', 'off') : out('', [], '', '');
  if (I.click === 'wing') return watch ? out('', [], 'back', 'tab') : out('', [], '', ''); // Hale's tab, or the picked one again
  if (K.tabs.indexOf(I.click) >= 0) {
    if (alive[I.click] && I.click !== I.self && I.seen) return watch ? out('', [], 'back', 'seen') : out('', [], '', 'seen'); // he is on the screen: selected, and the camera is Hale's (a view that was on another ship comes back)
    if (alive[I.click] && I.click !== I.self) return out(I.click, keys.slice(), 'go', 'tab'); // (the keys he holds as he clicks are his flying: only a NEW one brings the view back)
    return watch ? out('', [], 'back', 'tab') : out('', [], '', ''); // a ship that is lost, or the one the camera is on anyway: nothing to swing to
  }
  if (!watch) return out('', [], '', '');
  if (!alive[watch]) return out('', [], 'back', 'lost');
  if (!I.focus) return out('', [], 'drop', 'taken');
  if (I.esc) return out('', [], 'back', 'esc');
  if (I.picked !== watch) return out('', [], 'back', 'unpicked');
  if (keys.some(k => held0.indexOf(k) < 0)) return out('', [], 'back', 'fly');
  return out(watch, held0.filter(k => keys.indexOf(k) >= 0), '', ''); // (a held key let go is forgotten: pressed again, it is new)
}

function campTabCamSeen(view, pt, inset, left) {
  if (!view || !pt || !(view.w > 0) || !(view.h > 0)) return false; // (no camera to ask: not seen, the camera goes, as before)
  const m = Math.max(0, +inset || 0), l = Math.max(0, +left || 0);
  return pt.x >= view.x + l + m && pt.x <= view.x + view.w - m && pt.y >= view.y + m && pt.y <= view.y + view.h - m;
}

// ---- the scene's side ----
const campTabCamState = s => (s.tabcam && typeof s.tabcam === 'object' && Array.isArray(s.tabcam.held) ? s.tabcam : (s.tabcam = { watch: '', held: [] }));
function campTabCamShip(C, id) { // the ship of a tab, out and alive, or null
  if (!C || !C.carrier) return null;
  if (id === 'cruiser') return C.carrier.hp > 0 && !C.carrier.gone ? C.carrier : null;
  const sq = typeof campCrewTabsSquad === 'function' ? campCrewTabsSquad(id) : '';
  return (sq && C.ships.find(u => u.team === 'earth' && u.kind === 'fighter' && u.squad === sq && u.hp > 0 && !u.gone)) || null;
}
function campTabCamPicked(C) { // the tab picked now, as the tabs show it (src/campcrewtabs.js campCrewTabsModel reads the same two things)
  const e = typeof campRClickPilot === 'function' ? campRClickPilot(C) : null;
  if (e) return CAMPTABCAM.tabs.find(id => id !== 'cruiser' && campCrewTabsSquad(id) === e.squad) || '';
  return C.clickord && C.clickord.sel === 'cruiser' && typeof campRClickOn === 'function' && campRClickOn(C) ? 'cruiser' : '';
}
function campTabCamInput(s, click, esc) {
  const C = s.camp, st = campTabCamState(s), eye = typeof campEye === 'function' ? campEye(C) : null, cp = C.cockpit && C.cockpit.input ? C.cockpit : null, alive = {}, f = typeof campFocusOf === 'function' ? campFocusOf(s) : null;
  let self = '', seen = false;
  if (click && CAMPTABCAM.tabs.indexOf(click) >= 0) { // is that ship on the screen now (the camera's own view, less a margin and the tabs' column: screen px over the zoom)
    const u = campTabCamShip(C, click), cam = s.cameras && s.cameras.main, v = cam && cam.worldView, z = cam && cam.zoom > 0 ? cam.zoom : 1;
    seen = !!u && !!v && campTabCamSeen({ x: v.x, y: v.y, w: v.width, h: v.height }, u, CAMPTABCAM.inset / z, (typeof campCrewTabsSize === 'function' ? campCrewTabsSize().rest : 0) / z);
  }
  CAMPTABCAM.tabs.forEach(id => { const u = campTabCamShip(C, id); alive[id] = !!u; if (u && eye && u === eye) self = id; });
  return { on: campTabCamOn() && typeof campCrewTabsOn === 'function' && campCrewTabsOn(C) && !C.result, click: click || '', esc: !!esc, picked: campTabCamPicked(C), self, alive, seen,
    keys: campTabCamKeys(cp ? cp.input : C.input, C.fq ? (cp ? C.fq.wrote : C.fq.ap) : ''), focus: !!f && !!st.watch && f.tab === st.watch };
}
function campTabCamBack(s) { // the view back on the ship he flies: the focus is ended (its zoom given back), and the stick's own glide takes the camera there (src/campcockpitcam.js campCamFrame), then the follow
  const f = typeof campFocusOf === 'function' ? campFocusOf(s) : null; if (!f || !f.tab) return false;
  const cam = s.cameras && s.cameras.main, mid = cam && typeof campFocusMid === 'function' ? campFocusMid(cam) : null, C = s.camp, eye = typeof campEye === 'function' ? campEye(C) : null;
  campFocusEnd(s, 'back'); // (the camera follows him from here by the follow's own soft pan: enough by itself where the glide below is not to be had)
  const glide = !!mid && !!eye && s.mode === 'play' && !C.result && typeof campCamState === 'function' && typeof campCockpitOn === 'function' && campCockpitOn() && typeof CAMPCAM === 'object' && CAMPCAM.glide > 0 && !(typeof campCamReduced === 'function' && campCamReduced());
  if (glide && typeof cam.stopFollow === 'function') { cam.stopFollow(); campCamState(s).glide = { id: eye.id, from: { x: mid.x, y: mid.y }, t: 0 }; }
  return true;
}
function campTabCamStep(s, click, esc) { // one decision, done: the answer's act
  const C = s && s.camp; if (!C || !C.carrier) return '';
  const st = campTabCamState(s), r = campTabCamNext(st, campTabCamInput(s, click, esc));
  st.watch = r.watch; st.held = r.held;
  if (r.act === 'go') {
    const u = campTabCamShip(C, r.watch), got = u && typeof campFocusTo === 'function' ? campFocusTo(s, u, 'friend', 'tab') : '';
    const f = got ? campFocusOf(s) : null; if (f) f.tab = r.watch; else { st.watch = ''; st.held = []; return ''; } // (no camera to move: nothing is watched)
    const X = s.camX; if (X && X.glide) X.glide = null; // a glide back to Hale still on its way gives the view up
  } else if (r.act === 'back') campTabCamBack(s);
  return r.act;
}
const campTabCamClick = (s, pick) => campTabCamStep(s, pick || '', false);
function campTabCamEsc(s) { return !!s && !!s.tabcam && !!s.tabcam.watch && campTabCamStep(s, '', true) === 'back'; }
if (typeof campJuicePart === 'function') campJuicePart({
  id: 'tabcam', flag: 'tabcam',
  reset(s) { s.tabcam = { watch: '', held: [] }; },
  idle(s) { if (s.tabcam && s.tabcam.watch) campTabCamStep(s, '', false); }, // (switched off while a ship is watched: the view goes back)
  frame(s) { if (s.tabcam && s.tabcam.watch) campTabCamStep(s, '', false); }
});
