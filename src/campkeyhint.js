// ---------- Campaign: the key badge over the target a key acts on (card space-game-key-hint-badges; Troy, 29 Nov 2026: yes to a small key over the thing the key does something to) ----------
// A newcomer sees ships and does not know which key does what to which. ONE small badge, with the real key's cap, stands over the ONE target the key would act on right now, never over every object:
//   a target is held (a hostile [ ] \ picked, or a friend E picked): the badge is ENTER's (the order: the pilots attack it, guard it, or mine it), over that ship;
//   nothing is held and a hostile is seen near: the badge is \'s (the nearest threat), over the nearest hostile;
//   nothing is held, no hostile is near and a ship you protect is in the mission: the badge is E's (the friends' pick), over the nearest ship you protect.
// Each badge fades with use: its alpha goes 1, 2/3, 1/3 and then it is gone for good once its key has been pressed CAMP_KEYHINT.uses times (the count of each is kept in this browser, with the other local settings: localStorage, optional).
// A Settings row (Key hints, On and Off; on by default) turns every badge off; so does the switch that turns the key row's hints off (CAMP.flags.hints). No sim number is read or written: it is a picture and a count.
// The caps are the key table's (CAMP_KEYS), never a letter written here. The drawing is src/campkeyhintdraw.js.
//   campKeyHintOn() / campKeyHintSet(on)   the Settings row's switch (default on, kept in localStorage under CAMP_KEYHINT.store)
//   campKeyHintCount(id) / campKeyHintUse(id)   how many times the key of a badge has been pressed (it is counted at the key: src/camppanel.js); campKeyHintAlpha(id) the badge's strength now (1 to 0)
//   campKeyHintNow(C)   PURE (but for the counts): the ONE badge due now, { id, key (the cap), unit (the ship it stands over), alpha } or null
//   campKeyHintReset()  forget the counts and the switch (the tests, and a player who wants them back)
const CAMP_KEYHINT = {
  store: 'longhaul.keyhints',  // the localStorage key: { on: bool, n: { near: 2, order: 5, friends: 0 } }
  uses: 3,                     // presses of a badge's key after which that badge is gone
  range: 1400,                 // px from the eye: the nearest hostile wears the \ badge only inside this
  ids: ['order', 'near', 'friends']
};
const CAMP_KEYHINT_STATE = { loaded: false, on: true, n: {} };
function campKeyHintLoad() {
  const S = CAMP_KEYHINT_STATE; if (S.loaded) return S;
  S.loaded = true;
  try {
    const raw = JSON.parse(localStorage.getItem(CAMP_KEYHINT.store) || 'null');
    if (raw && typeof raw === 'object') { S.on = raw.on !== false; CAMP_KEYHINT.ids.forEach(id => { const v = raw.n && +raw.n[id]; if (v > 0) S.n[id] = Math.min(999, Math.floor(v)); }); }
  } catch (e) { /* storage is optional: the badges start as new */ }
  return S;
}
function campKeyHintSave() { try { const S = CAMP_KEYHINT_STATE; localStorage.setItem(CAMP_KEYHINT.store, JSON.stringify({ on: S.on, n: S.n })); } catch (e) { /* storage is optional */ } }
const campKeyHintOn = () => campKeyHintLoad().on;
function campKeyHintSet(on) { const S = campKeyHintLoad(); S.on = !!on; campKeyHintSave(); return S.on; }
const campKeyHintCount = id => campKeyHintLoad().n[id] | 0;
function campKeyHintUse(id) { // the key of a badge was pressed: one more use (a press that did nothing counts too: the player knows the key)
  if (CAMP_KEYHINT.ids.indexOf(id) < 0) return 0;
  const S = campKeyHintLoad(); if (S.n[id] >= 999) return S.n[id];
  S.n[id] = (S.n[id] | 0) + 1; campKeyHintSave(); return S.n[id];
}
const campKeyHintAlpha = id => Math.max(0, 1 - campKeyHintCount(id) / CAMP_KEYHINT.uses);
function campKeyHintReset() { const S = CAMP_KEYHINT_STATE; S.loaded = true; S.on = true; S.n = {}; try { localStorage.removeItem(CAMP_KEYHINT.store); } catch (e) { /* storage is optional */ } }
const campKeyHintCap = id => (typeof CAMP_KEYS === 'object' && CAMP_KEYS[id] && CAMP_KEYS[id].k) || '';
function campKeyHintNow(C) {
  if (!C || !C.carrier || C.result || !campKeyHintOn() || (typeof campFlag === 'function' && !campFlag('hints'))) return null;
  const mk = (id, cap, unit) => { const a = campKeyHintAlpha(id); return unit && cap && a > 0 ? { id, key: cap, unit, alpha: a } : null; };
  const held = typeof campHeldNow === 'function' ? campHeldNow(C) : null; // the ONE target held (the enemy or the friend): the order key acts on it, if the pilots can take it
  if (held) {
    const r = typeof campSelOrder === 'function' ? campSelOrder(C, 'engage', 'key', true) : null;
    return r && r.ok && held.unit ? mk('order', campKeyHintCap('order'), held.unit) : null;
  }
  const eye = typeof campEye === 'function' ? campEye(C) : C.carrier, hs = typeof campTgtList === 'function' ? campTgtList(C) : [];
  const near = hs.find(u => u.hp > 0 && campDist(u, eye) <= CAMP_KEYHINT.range);
  if (near) return mk('near', campKeyHintCap('near'), near);
  const fr = (typeof campFriList === 'function' ? campFriList(C) : []).filter(e => e.unit && e.unit.hp > 0);
  if (typeof campWeOn === 'function' && campWeOn(C)) return null; // (E is no pick there: src/campwemouse.js)
  return fr.length ? mk('friends', campKeyHintCap('friendlies'), fr[0].unit) : null;
}
