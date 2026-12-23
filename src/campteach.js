// ---------- The key row teaches: a chip lights, with a few words, at the moment its key first matters (card space-game-chunk12-teach-q; Troy, 26 Nov 2026; brief 8 proposal E and decision 5, docs/fly-and-fighter.html) ----------
// The bottom key row (src/camppagehud.js campPageHudFirst) shows five chips from the first second. A newcomer has no reason to press any of them. A TEACHING chip is one more chip at the left end of the row that is LIT
// (brighter, with a glow) and has a note of two or three words beside it, for as long as its moment lasts, and goes quiet once its key has been used. This card is the mechanism and ONE chip (Q); the next chips
// (the cards after it: Space and C at the first hostiles, E and Enter at the miner's call) are one more row of CAMP_TEACH each, with no new code. No key is moved: the cap is the key table's (campKeyOpens), never a letter written here.
// Pure rule, no Phaser; the key row's hints switch (CAMP.flags.hints) turns the whole row off, teaching chips with it.
//   CAMP_TEACH       the rows: { id, panel (the list whose key it teaches: CAMP_PANELS.panels), word, note (content keys, camp.corner.chip.*), mission (the mission row's id it is for), at, until (s of the mission clock), used(C) }
//   campTeachChips(C)  the chips due now that are ADDED to the row, in order: [{ id, key, word, note, lit: true }]; [] when none is.   campTeachLights(C)  the chips of the row that are LIT where they stand: { <chip id>: note } (card space-game-chunk13-teach-space-c: Space and C at the first hostiles)
//   C.keysUsed       { <list id>: true }: the lists the player has opened (campPanelGo, src/camppanel.js)
const campTeachOrders = C => Object.keys(C.orders || {}).reduce((a, k) => a + (C.orders[k] | 0), 0); // the orders given so far (Enter gives the one order of the pick: card space-game-keys6-enter)
const campTeachEnterIs = (C, verb) => { const en = typeof campPageHudEnterNow === 'function' ? campPageHudEnterNow(C) : null; return !!en && en.verb === verb; }; // what the row's Enter chip says now (src/camppagehud.js campPageHudEnterNow)
const campTeachCall = C => typeof campMinerCall === 'function' && !!campMinerCall(C); // the 1.1 miner's call is live (src/campminer.js)
const campTeachHasSecond = C => { if (typeof campEnterTwice !== 'function') return !!(C.tgt || C.fsel); const h = typeof campTgtNow === 'function' ? campTgtNow(C) : null, fr = h || typeof campFriNow !== 'function' ? null : campFriNow(C); return !!campEnterTwice(C, h, fr).second; }; // a pick that has an Enter-twice order (a ship, a field, an enemy picked by one pilot): not nothing, not the cruiser or your own ship, where guard and escort are the same (card space-game-e-row-cruiser-first)
const CAMP_TEACH = [
  { id: 'q', panel: 'cruiser', word: 'camp.corner.chip.cruiser', note: 'camp.corner.chip.teachq', mission: 'escort', at: 5, until: 120, used: C => !!(C.keysUsed && C.keysUsed.cruiser) }, // 1.1, 5 s in: the transport is leaving; Q opens the cruiser's list, row 1 is "Fly to the goal"
  // the chips that are in the row already are LIT where they stand, with a note (a row with `chip`: the id of the key row's own chip, fly, fire, boost, missile, enter or cockpit); `seen` starts its clock, `for` is how long it lasts after it (s), `keep` (optional) must stay true, `base` (optional) is read when the clock starts and handed to `used`
  { id: 'fire', chip: 'fire', note: 'camp.corner.chip.teachfire', seen: C => campTeachHostile(C), for: 45, used: C => !!(C.keysUsed && C.keysUsed.fire) },     // the first hostiles seen, in any mission: Space, hold to fire (card space-game-chunk13-teach-space-c)
  { id: 'cockpit', chip: 'cockpit', note: 'camp.corner.chip.teachc', seen: C => campTeachHostile(C), for: 45, used: C => !!(C.cockpitTaken || C.cockpit) }, // and C, take a fighter, only while the cockpit switch is on (the chip is in the row only then)
  { id: 'tab', cap: 'map', word: 'camp.corner.chip.map', note: 'camp.corner.chip.teachtab', seen: C => !!C.edgeSeen, keep: C => !!C.edgeNow, for: 45, used: C => !!(C.keysUsed && C.keysUsed.map) }, // a wave arrives off the screen (the hostiles' edge pill is up: campPageModel sets C.edgeSeen, and C.edgeNow while the pill is up), in any mission: Tab is ADDED to the row, lit "wave off screen" while the pill is up, ONCE: up to 45 s from the first time, dark once the wave is on the screen, quiet once the map has been opened (cards space-game-b10-c10-teach-tab and space-game-b12-c1-tab-chip-dark)
  { id: 'r', cap: 'reload', word: 'camp.corner.chip.reload', note: 'camp.corner.chip.teachr', seen: C => C.missiles <= 0, keep: C => C.missiles < C.magazine, for: 60, used: C => !!(C.keysUsed && C.keysUsed.reload) }, // the rack is empty for the first time, in any mission: R is ADDED to the row (it has no chip of its own), lit "rack is empty" while the rack is not full, up to 60 s after the first time; `cap` is the key table's id for its key (card space-game-b10-c9-teach-r)
  { id: 'boost', chip: 'boost', note: 'camp.corner.chip.teachboost', needs: () => !!CAMP.boost.on, seen: C => campTeachFar(C), keep: C => campTeachFar(C), for: 120, used: C => !!(C.keysUsed && C.keysUsed.boost) }, // the ship you escort is more than CAMP_TEACH_FAR km from you (1.1: about 30 s after she leaves): Shift, catch up (card space-game-b10-c7-teach-shift); lit while she is, up to 120 s after the first time
  { id: 'missile', chip: 'missile', note: 'camp.corner.chip.teachmissile', needs: C => C.missiles > 0, seen: C => campTeachBig(C), keep: C => campTeachBig(C), for: 90, used: C => !!(C.keysUsed && C.keysUsed.missile) }, // a torpedo boat or the pirate leader inside missile range of the ship you fly, and a missile in the rack: Z, in range (card space-game-b10-c8-teach-z); lit while one is, up to 90 s after the first time
  // the 1.1 miner's call (card space-game-chunk14-teach-e-enter): E opens the friends' list (the miner is row 2) and Enter sends a pilot; an added chip or a lit one, while the call is live
  { id: 'e', panel: 'friends', word: 'camp.corner.chip.friendly', note: 'camp.corner.chip.teache', mission: 'escort', seen: C => campTeachCall(C), keep: C => campTeachCall(C), for: 90, used: C => !!(C.keysUsed && C.keysUsed.friends) },
  // the one-time chip of Enter twice (card space-game-orders-f5-q-cruiser-only; Troy, 27 Nov 2026, mock F): the FIRST time a target is picked, in any mission, the Enter chip is lit "Enter twice: the other" (20 s), until a second Enter has been given. It comes BEFORE the mission rows below, so one of them (the miner's "send a pilot") shows over it while it is due
  { id: 'twice', chip: 'enter', needs: C => campTeachHasSecond(C), note: 'camp.corner.chip.teachtwice', seen: C => !!(C.tgt || C.fsel), for: 20, used: C => !!(C.keysUsed && C.keysUsed.twice) },
  // 1.2, mining (the same card): the pilots are the miners and mining is W, a pilot; E, a rock field; Enter: W and E are ADDED to the row from 10 s in until each has been used, and Enter is lit "mine it" once a field is held
  { id: 'w', panel: 'fleet', word: 'camp.corner.chip.who', note: 'camp.corner.chip.teachw', mission: 'mine', at: 10, until: 150, used: C => !!(C.keysUsed && C.keysUsed.fleet) },
  { id: 'e2', panel: 'friends', word: 'camp.corner.chip.friendly', note: 'camp.corner.chip.teachefield', mission: 'mine', at: 10, until: 150, used: C => !!(C.keysUsed && C.keysUsed.friends) },
  { id: 'enter2', chip: 'enter', needs: C => campTeachEnterIs(C, 'mine'), note: 'camp.corner.chip.teachmine', mission: 'mine', seen: C => campTeachEnterIs(C, 'mine'), for: 90, base: C => campTeachOrders(C), used: (C, b) => campTeachOrders(C) > (b | 0) },
  { id: 'enter', chip: 'enter', needs: C => campTeachEnterIs(C, 'guard'), note: 'camp.corner.chip.teachenter', mission: 'escort', seen: C => campTeachCall(C), keep: C => campTeachCall(C), for: 90, base: C => campTeachOrders(C), used: (C, b) => campTeachOrders(C) > (b | 0) } // Enter reads Form up until something is picked: once the player has picked the miner (E, then 2) it reads Guard, and THEN it is lit, "send a pilot"
];
const CAMP_TEACH_FAR = 150; // km (the distances the HUD says, a tenth of a px: campNavKm): how far the ship you escort is before Shift is lit
const campTeachFar = C => { const e = typeof campEye === 'function' ? campEye(C) : C.carrier; return !!e && campConvoys(C).some(u => Math.round(campDist(u, e) / 10) > CAMP_TEACH_FAR); }; // an escorted ship (a freighter, alive) is farther than that from the ship you fly
const campTeachBig = C => { const e = typeof campEye === 'function' ? campEye(C) : C.carrier; return !!e && campAliens(C).some(u => u.hp > 0 && (u.boat || u.kind === 'pirateleader') && campDist(u, e) <= CAMP.missile.lock); }; // a torpedo boat or the pirate leader is inside CAMP.missile.lock (the missile's own range, measured from the ship you fly) of you
const campTeachHostile = C => typeof campSightGroups === 'function' && campSightGroups(C, true).length > 0; // a hostile is seen (the hostiles' panel is up)
function campTeachClock(C, r) { // the second the row's moment began (the first time `seen` was true), remembered in C.teachAt (and what `base` read then, C.teachBase); null while it has not
  const T = C.teachAt || (C.teachAt = {});
  if (T[r.id] == null && r.seen(C)) { T[r.id] = C.t; if (r.base) (C.teachBase || (C.teachBase = {}))[r.id] = r.base(C); }
  return T[r.id] == null ? null : (C.t - T[r.id]) / 1000;
}
const campTeachDue = (C, r) => { // is the row's moment on, and not yet used
  if (r.mission && C.L.id !== r.mission) return false;
  if (r.used(C, C.teachBase && C.teachBase[r.id])) return false;
  if (r.needs && !r.needs(C)) return false; // (the chip says what the row needs it to say: Enter only once it reads Guard)
  if (r.seen) { const s = campTeachClock(C, r); return s !== null && s <= r.for && (!r.keep || r.keep(C)); }
  const sec = typeof campMissionClock === 'function' ? campMissionClock(C) : C.t / 1000; return sec >= r.at && sec <= r.until;
};
function campTeachChips(C) { // the chips that are ADDED to the row (the rows with no `chip`: `panel`, the list whose key it teaches, or `cap`, a key's id in the table)
  if (!C || C.result || !C.L) return [];
  const out = [];
  CAMP_TEACH.forEach(r => {
    if (r.chip || !campTeachDue(C, r)) return;
    const key = r.cap ? (typeof campCornerCap === 'function' ? campCornerCap(r.cap) : '') : typeof campKeyOpens === 'function' ? campKeyOpens(r.panel) : ''; if (!key) return; // a key the table has not (the list's panel is off) has no chip; a row with `cap` teaches a key that opens no list (R: the key table's id, reload)
    if (r.panel && campTeachMine(C, r.panel)) { // the list's plain key flies HIM there (src/campmekeys.js): she is ordered by a click, or by Shift and her list's key, and his own three are said beside it (22 Dec 2026)
      if (C.nav && C.nav.on) return; // she is on her way: the click has been made, the list or not
      // TWO SHORT CHIPS, NO NOTE (looked at in Chrome at 1440 by 810, 22 Dec 2026): with a note each the row was 770 px wide and its left end lay under the key strip at the foot of the screen (src/campkeystrip.js). What her digit is, and Shift with her list's key, are in the goal panel's hint at the same moment (camp.hint.go.me)
      out.push({ id: r.id, key: uiText('camp.corner.chip.click'), word: uiText(r.word), note: '', lit: true });
      const mine = CAMPMEKEYS.order.map(i => (CAMP_KEYS[i] || {}).k).filter(Boolean).join(' '); if (mine) out.push({ id: 'me', key: mine, word: uiText('camp.corner.chip.you'), note: '', lit: true });
      return;
    }
    out.push({ id: r.id, key, word: uiText(r.word), note: uiText(r.note), lit: true });
  });
  return out;
}
// the list's own key is one of his three now (Q W E fly the fighter he flies, on for this battle): the chip that taught it says the click instead. False with ?mekeys=0 and on a page without the new keys: the row is as it was
const campTeachMine = (C, panel) => { const p = typeof campKeyList === 'function' ? campKeyList(panel) : null; return !!p && !!p.key && typeof CAMPMEKEYS === 'object' && typeof CAMP_MEKEYS === 'object' && CAMP_MEKEYS.on && typeof campMeKeysOn === 'function' && campMeKeysOn(C) && typeof campKeyListCap === 'function' && campKeyListCap(p) !== p.key; };
function campTeachLights(C) { // the row's own chips to LIGHT, { <chip id>: note }
  const out = {};
  if (!C || C.result || !C.L) return out;
  CAMP_TEACH.forEach(r => { if (r.chip && campTeachDue(C, r)) out[r.chip] = uiText(r.note); });
  return out;
}
