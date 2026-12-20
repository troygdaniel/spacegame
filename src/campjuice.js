// ---------- The fight's small feedback: one hook for the pieces of the night feel pass (card space-game-night-feel-12dec; Troy, 12 Dec 2026: "have fun, be creative and keep improving the spacegame", a mix of feel and looks) ----------
// Each piece is a file of its own (src/campjuice*.js) that adds itself here with campJuicePart, has a switch of its own in CAMP.flags and a row on the N panel, and can be taken out alone (its commit reverted, or its switch
// turned off). This file is only the hook: the Campaign scene calls campJuiceReset from create(), campJuiceEvent for every sim event and campJuiceFrame once a frame, and each is passed on to the pieces whose switch is on.
// THE PICTURE AND THE SOUND ONLY: nothing here or in a piece writes to the sim (C, its ships, its shots), reads its random numbers or changes a rule or a number of the flight; the pieces read what the sim already says
// (its events, a ship's place, a shot's place, a gun's next shot). A piece that throws is switched off for the rest of the page with one line in the console, so a mistake in a small effect never stops a flight.
// ?juice=0 in the address turns every piece off at once (the comparison's way back).
//   campJuicePart(p)            a piece adds itself: { id, flag, reset(s), event(s, e, me), frame(s, dt, me, g), idle(s) } (every function is optional; idle is called each frame while the piece is off)
//   campJuiceOn(flag)           is that piece on now: its switch in CAMP.flags, and no ?juice=0
//   campJuiceMe(C)              the fighter he flies, or null (in the cruiser the pieces that speak of HIS shots are quiet: her turrets fire by themselves)
//   campJuiceUnit(s)            world px for each screen px when the view is out, so a mark keeps its size on the screen (as the moments' marks do)
//   campJuiceTouch(id)          times the size of that piece's marks on the screen: CAMP.touch[id] (the muzzle flash and the kill tally are 2), 1 when it has none
//   campJuiceSound(fn)          plays fn(t) through the game's own sound path (the effects volume, mute) when sound can play; false when it cannot
//   campJuiceG(s)               the one Graphics the pieces' marks are drawn on (ADD, over the ships), cleared at the start of each frame
const CAMPJUICE = { parts: [], depth: 7.6, memo: { s: null, off: false } };
function campJuicePart(p) { if (!p || !p.id) return; const i = CAMPJUICE.parts.findIndex(q => q.id === p.id); if (i >= 0) CAMPJUICE.parts[i] = p; else CAMPJUICE.parts.push(p); }
function campJuiceAddrOff(search) { // ?juice=0 (off, false, no): every piece is off; the page's own address is read again only when it changed
  try {
    const own = typeof search !== 'string', s = own ? (typeof location !== 'undefined' && location && typeof location.search === 'string' ? location.search : '') : search, M = CAMPJUICE.memo;
    if (own && M.s === s) return M.off;
    const m = /[?&#]juice=([^&#]*)/i.exec(s), off = !!m && ['0', 'off', 'false', 'no'].indexOf(String(m[1]).toLowerCase()) >= 0;
    if (own) { M.s = s; M.off = off; }
    return off;
  } catch (e) { return false; }
}
const campJuiceOn = flag => typeof campFlag === 'function' && campFlag(flag) && !campJuiceAddrOff();
const campJuiceMe = C => (typeof campCockpitFlown === 'function' ? campCockpitFlown(C) : null) || null;
const campJuiceUnit = s => { const z = s && s.cameras && s.cameras.main && s.cameras.main.zoom > 0 ? s.cameras.main.zoom : 1; return z < 1 ? 1 / z : 1; };
// THE SMALL TOUCHES' SIZE (night change 20; Troy, 19 Dec 2026: "the muzzle flash and kill tally twice the size"): CAMP.touch has one number for each piece that reads it, times its size on the screen.
// 1 is the size it was made at; a piece with no number is 1. Set here, so the sim's table is not touched (the pieces' switches are set the same way). Picture only.
if (typeof CAMP === 'object' && CAMP && CAMP.touch === undefined) CAMP.touch = { muzzle: 0.8, killtally: 2 }; /* muzzle 0.8: Troy 20 Dec, "reduce the muzzle fire.. distracting" (it was 2) */ // the flash at his nose, the tally beside his fighter: twice the size
const campJuiceTouch = id => { const k = typeof CAMP === 'object' && CAMP && CAMP.touch ? +CAMP.touch[id] : 1; return k > 0 && k <= 8 ? k : 1; };
const campJuiceStill = () => typeof campMomentsStill === 'function' && campMomentsStill(); // the player wants no motion: the pieces draw nothing that travels and shake nothing
function campJuiceSound(fn) {
  try {
    if (typeof G !== 'object' || G.muted || !(G.volume > 0) || typeof FX !== 'object' || !(FX.vol > 0) || typeof audioReady !== 'function' || !audioReady()) return false;
    if (typeof AUD === 'object' && AUD.ducked) return false; // the pause menu
    resumeAudio(); syncMaster(); fn(AC.currentTime); return true;
  } catch (e) { return false; }
}
function campJuiceG(s) {
  if (!s || !s.add || typeof s.add.graphics !== 'function') return null;
  if (!s.juiceG || (s.juiceG.active === false && !s.juiceG.scene)) s.juiceG = s.add.graphics().setDepth(CAMPJUICE.depth).setBlendMode('ADD');
  return s.juiceG;
}
function campJuiceRun(p, name, a, b, c, d) { // one call of one piece; a piece that throws is off from then on
  if (p.dead || typeof p[name] !== 'function') return;
  try { p[name](a, b, c, d); } catch (e) { p.dead = true; try { console.error('campjuice: the piece "' + p.id + '" is switched off: ' + (e && e.message)); } catch (e2) { /* no console */ } }
}
function campJuiceReset(s) { if (!s) return; s.juice = { ok: true }; s.juiceG = null; CAMPJUICE.parts.forEach(p => campJuiceRun(p, 'reset', s)); } // from the scene's create: a new battle has none of the last one's marks
function campJuiceEvent(s, e) {
  if (!s || !s.camp || !e || !s.juice || s.juice.ok !== true) return; // (ok: the reset made it; a test's stand-in scene that answers every name with itself has no true)
  const me = campJuiceMe(s.camp);
  CAMPJUICE.parts.forEach(p => { if (campJuiceOn(p.flag)) campJuiceRun(p, 'event', s, e, me); });
}
function campJuiceFrame(s, dt) {
  if (!s || !s.camp || !s.juice || s.juice.ok !== true) return;
  const g = campJuiceG(s), me = campJuiceMe(s.camp); if (g && typeof g.clear === 'function') g.clear();
  CAMPJUICE.parts.forEach(p => { if (campJuiceOn(p.flag)) campJuiceRun(p, 'frame', s, dt, me, g); else campJuiceRun(p, 'idle', s); });
}
