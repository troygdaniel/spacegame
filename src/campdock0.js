// ---------- KEY 0: HALE'S MENU FOR THE CRUISER: THE FLIGHT DECK AND THE HANGAR (Troy, 14 Dec 2026) ----------
// Troy: "click to dock and it autopilots ... the air puffs to take off and dock"; then, having flown it: "0 to bring up the options.. 0 to confirm", "no need to use 789", and "stay zoomed while i land into the cruiser".
// 0 (CAMP_KEYS.dock0) OPENS a small menu of what he can do now; Up and Down move the highlight; ENTER confirms (Troy, 14 Dec 2026, later: "hitting 0-enter should work... not 0-0"); the likeliest choice is lit first, so
// 0 then Enter does the obvious thing. Esc, a flight key, or 0 again closes it. While it is open Enter is the menu's: it is not the order key (attack, guard, form up) until the menu is shut. Only the fighter HE flies (Hale); Noor and Pim dock and launch as they always did.
//   IN FLIGHT     Request docking (lit) / Cancel. Hale asks ('asked'), Arjun answers in CAMPDOCK0.answer ms ('cleared'), and the moment no flight key is down the AUTOPILOT has him ('flying'): the fleet orders' own
//                 way home (src/campfleetq.js campFleetQHome, the thing the right click "Hale on the cruiser" gives: nothing is forked), with the gas jets of campDock0Puffs. ANY FLIGHT KEY hands the stick back
//                 ('cancelled'). On the way the menu is Continue approach (lit) / Break off. Too far out (CAMPDOCK0.near px) she says so.
//   THE FLIGHT DECK   the way home ends ON THE DECK, a spot on top of the cruiser's hull (campDock0Pad: NOTHING is drawn there, on or round her: Troy, 14 Dec 2026, "never this"; she looks as she always did, he sits on her), not in the bay: 'landing' (CAMPDOCK0.landMs: he is eased onto the pad, nose with hers), then 'deck'.
//                 He sits there, alive and in his seat, carried by the cruiser; the stick does nothing. ON THE DECK HIS SHIELD FILLS FAST (campDock0DeckBenefit: the ONE place for what a stop on the deck is
//                 worth; hull and ammunition need the hangar). Menu: Launch (lit) / Lower to hangar. Launch: he lifts off with the jets ('out'), no lift.
//   THE HANGAR    Lower to hangar ('lowering'): he sinks into her hull (CAMPDOCK0.sinkMs: his own picture smaller and fading, no doors, nothing drawn on her); then he is 'hangar', which IS the fleet orders' docked state
//                 (campFleetQDocked): the cruiser's shield and hull and his pulses refill there, as they did when he was "docked". Menu: Refuel / Rearm and repair / Raise to flight deck (the first one not done is
//                 lit, then Raise). Raise to flight deck ('raising') is the same played back: he comes up out of her hull; then the deck and its menu.
//                 A flight key does not launch him from the hangar (campDock0Holds: campFleetQBefore asks). REFUEL AND REARM ARE ONLY HERE (Troy, 14 Dec 2026), and nothing mends his hull on the deck: the cruiser's slow mend of the fighter he flies
//                 (src/campcockpitmend.js; Troy, 27 Nov 2026) still runs beside her in flight but no longer loads the rack, and stops on the deck (campDock0Mends), the repair field tech does not reach him on the deck, and Rearm and repair loads the rack.
//   EVERY WAY IN AND OUT IS THIS ONE (15 Dec 2026). IN: the right click "Hale on the cruiser" and the Q list's Dock are the same autopilot, from any distance and with no wait for an answer (the order is the request: Arjun clears him
//                 as it starts), and end on the flight deck, not in the bay. OUT: an order of the Q list that sends the fleet out (campDock0Go) raises him from the hangar, stands him CAMPDOCK0.orderMs on the deck and lifts him
//                 off by itself, then flies him as the order says; on the deck it lifts him off; half way down the lift turns round. Noor, Pim and the cruiser do their part of both orders at once, as they always did: under the
//                 Q list's Dock the cruiser's shield and hull refill as soon as he is on the deck (src/campfleetq.js campFleetQStep), and a launch off the deck sends the pilots that order called in out again.
//   THE VIEW      the camera eases in on him as the autopilot brings him home and STAYS in through the landing, the deck, the lift and the hangar, until he has launched and is clear (campDock0Zoom); then it
//                 eases back to the zoom he had (campDock0ZoomEase). A zoom key he presses meanwhile is his.
// ONE BUTTON (Troy, 15 Dec 2026: "the docking/undocking seems clunky. too many buttons to push"): THIS IS HOW IT PLAYS NOW; the menu above is kept behind ?dockone=0 (CAMP.flags.dockone off).
//   IN            0 (or the right click, or the Q list's Dock), from any distance: the autopilot has him at once. No menu, no Enter, no request, no "release the stick": a flight key he was still holding is not read until he lets it go
//                 (campDock0Held); a NEW flight key, or 0 again, hands the stick back. Enter in the first CAMPDOCK0.enterMs after 0 (the old way's second press) is swallowed, so it is never the order key by mistake.
//   ABOARD        the crew does it all by itself: he lands; if he needs it (campDock0Needs: hull, rack, pulses) he is lowered, fuelled, armed and mended and raised again, in about four seconds; then he sits on the deck, ready.
//   OUT           0 or Up, at ANY moment aboard: he leaves by the shortest way (on the deck at once; on the lift it turns round), and the stick is his. The cruiser's own shield and hull refill all the while he is aboard (campDock0Refills).
// PURE (no Phaser): the picture is src/campdock0draw.js; tests/campdock0.mjs. Words: content/text/dock0.md (dock0.*), shown, not said.
// Switch: CAMP.flags.dock0 (on), ?dock0=0 in the address. Off: no key 0, no deck, and a flight key launches Hale from the bay, exactly as before. Only where the fleet orders are on (campFleetQOn: lab and lane pages).
//   campDock0On(C)              is it on for this battle
//   campDock0KeyCode(C, code)   every key the scene gets: { used } (0: open the menu, or close it; with the menu open Enter confirms, Up and Down move it, Esc closes it (all used), a flight key closes it (not used: it still flies))
//   campDock0Press(C)           0 itself: { used, ok, menu: true (it opened) | closed: true };   campDock0Confirm(C)   Enter on the open menu: { used, ok, did: '<choice>' }
//   campDock0Menu(C)            the open menu: { where: 'flight' | 'approach' | 'deck' | 'hangar', i, rows: [{ id, state: 'sel' | 'open' | 'done' }] } or null
//   campDock0MenuOpen(C)        is the menu up (the scene: the arrows are the menu's, the ship coasts)
//   campDock0One(C)             is the one button way on;  campDock0OneKey(C, code, owned)  its keys (owned: an open list has the arrows);  campDock0Leave(C)  0 or Up aboard
//   campDock0Step(C, dt)        once a tick, after the fleet orders' own step;  campDock0Glue(C)  once a tick after the cockpit's: he is where the pad is
//   campDock0Land(C, f)         the fleet orders' way home asks as it reaches the cruiser: true, he lands on the deck (whoever asked: 0, the right click, the Q list); false with the switch off: the bay, as ever
//   campDock0Go(C)              an order of the Q list sends the fleet out (src/campfleetq.js campFleetQOut): true when he is aboard and leaves by the lift and the deck, false: not ours
//   campDock0OnPad(C, u)        is he on the pad or the lift, alive (u: is it this ship; none: anybody);   campDock0Mends(C)   may the cruiser's slow mend reach the fighter he flies now
//   campDock0State(C)           '' | 'asked' | 'cleared' | 'flying' | 'cancelled' | 'landing' | 'deck' | 'lowering' | 'hangar' | 'raising' | 'out'
//   campDock0Holds(C)           in the hangar: a flight key does not launch him
//   campDock0Pad(C)             the deck spot (a place, never a picture): { x, y, rot, sink (0 on the deck to 1 down in the hull), on: is he on it, id } or null
//   campDock0Sprite(C)          his own sprite at the cruiser: { id, deck (0 his own size to 1 the deck's small one), sink, lift, alpha, over } or null;  campDock0SpriteScale(S, hisLen, herLen)  the factor for his sprite's scale
//   campDock0Puffs(C)           the gas jets to draw now: [{ x, y, a, len, w, alpha, kind }] (kind: 'turn' | 'brake' | 'slide' | 'settle' | 'out')
//   campDock0Panel(C)           the small panel's words: { head, rows: [{ text, state }], hint, key } or null
//   campDock0Zoom(C, own)       the zoom the view should have now (own: his own zoom), or 0 for his own;  campDock0ZoomEase(Z, target, want, dtMs)  one frame of the ease
const CAMPDOCK0 = {
  near: 2600,                                   // px: the cruiser takes a request from inside this
  answer: 700,                                  // ms: Arjun's answer comes this long after the request
  release: 6000,                                // ms: a flight key still down this long after the clearance: it lapses
  linger: 1500,                                 // ms: 'cancelled' stands this long (the panel says so), then nothing
  twiceMs: 600,                                 // ms: one button: a second 0 this soon after the first is the same press (it does not break off)
  enterMs: 1500,                                // ms: one button: Enter this soon after 0 is swallowed
  readyMs: 350,                                 // ms: one button: he stands this long on the deck before the crew takes him down
  menuMs: 8000,                                 // ms: a menu nobody touches closes by itself
  landMs: 900,                                  // ms: from the end of the way home onto the pad
  sinkMs: 1100,                                 // ms: Lower to hangar (he sinks into her hull) and Raise to flight deck (he comes up out of it)
  stepMs: 450,                                  // ms: Refuel, Rearm and repair
  orderMs: 400,                                 // ms: an order of the Q list that launches him: he stands this long on the deck, then lifts off by himself
  mendBeside: 1,                                // the cruiser's slow mend of the fighter he flies within 700 px of her (CAMP.cockpit.mend; Troy's yes, 27 Nov 2026): 1, it runs in flight as it did (never on the deck); 0, only the hangar mends him
  outMs: 1400,                                  // ms: the jets of the way out; the view stays in this long after the launch
  kick: 120,                                    // px/s: the speed a launch off the deck gives him, along the cruiser's nose
  clears: 3,                                    // dock0.clear.1 to .3: the clearance lines, in turn
  deckLen: 0.2,                                 // ON THE CRUISER HE IS DRAWN SMALL (Troy, 14 Dec 2026: "fighter too big.. way smaller"): his picture is this share of HER picture's length, a fighter on a carrier (one fifth). The picture only: his hit circle, his speed and every rule are as they were
  deckNear: 520,                                // px from the deck spot inside which his picture eases from its own size to the deck's on the way in (no pop); on the way out it eases back over outMs
  pad: { fw: -0.3, rt: 0, shrink: 0.4, fade: 1 }, // the deck spot on her hull: where (shares of CAMP.bay.dockAt along her nose and to her right: a little aft of her middle); how much smaller his picture is at the bottom of the lift, and how much of it has faded there (1: gone into the hull)
  deck: { shield: 5 },                          // ON THE DECK: his shield fills at this many times its rate in flight, with no wait after a hit (src/campfshield.js). The one number of the deck's benefit
  menus: { flight: ['request', 'cancel'], approach: ['keep', 'abort'], deck: ['launch', 'lower'], hangar: ['fuel', 'arm', 'raise'] },
  flightCodes: ['ArrowLeft', 'ArrowRight', 'Space', 'ShiftLeft', 'ShiftRight', 'KeyA', 'KeyD'], // a flight key that closes the menu (Up and Down are the menu's while it is up)
  zoom: { on: 0, max: 1.3, fit: 0.36, rate: 3, eps: 0.01 }, // the view of the dock: as close as this zoom; on the way in, the zoom at which the way left to the cruiser is this share of the screen's height; the ease closes this share of the gap a second; within eps of his own zoom on the way back it is let go
  puff: { turn: 0.08, slide: 0.08, beat: 240, on: 150, len: 16, lenBrake: 20, w: 2.2, settle: 240, lift: 500 } // the stick's turn and slide past which a jet shows; ms of a jet's on-off beat and how much of it is on; px of a jet at full, of a braking jet; its width; px from the cruiser inside which the four corner jets settle him; ms of the corner jets as he lifts off
};
function campDock0AddrOff() { try { return typeof location !== 'undefined' && !!location && /[?&]dock0=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || '')); } catch (e) { return false; } }
const campDock0On = C => !!C && !!C.carrier && typeof campFlag === 'function' && campFlag('dock0') && !campDock0AddrOff() && typeof campFleetQOn === 'function' && campFleetQOn(C);
const campDock0OneAddrOff = () => { try { return typeof location !== 'undefined' && !!location && /[?&]dockone=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || '')); } catch (e) { return false; } };
const campDock0One = C => campDock0On(C) && campFlag('dockone') && !campDock0OneAddrOff();
const campDock0Key = () => (typeof CAMP_KEYS === 'object' && CAMP_KEYS && CAMP_KEYS.dock0 ? CAMP_KEYS.dock0.k : '0');
const campDock0S = C => C.dock0 || (C.dock0 = { st: '', at: 0, n: 0, did: {}, run: '', until: 0, menu: null, go: false });
const campDock0Hale = C => (typeof campCockpitFlown === 'function' ? campCockpitFlown(C) : null);
const campDock0Say = (C, key, who, sfx, vars) => { C.events.push({ type: 'dock0', key, vars: Object.assign({ key: campDock0Key() }, vars || {}), who: who || 'arjun', sfx: sfx || '' }); };
const campDock0State = C => (C && C.dock0 ? C.dock0.st : '');
const campDock0Holds = C => campDock0On(C) && !!C.fq && !!C.fq.docked;
const campDock0Stick = C => { const I = C.cockpit && C.cockpit.input; return !!I && typeof CAMPFLEETQKEYS === 'function' && CAMPFLEETQKEYS(I); }; // a flight key is down on his stick
const campDock0SS = (a, b, t) => { const u = Math.max(0, Math.min(1, (t - a) / ((b - a) || 1))); return u * u * (3 - 2 * u); };
const campDock0Aboard = st => st === 'landing' || st === 'deck' || st === 'lowering' || st === 'raising'; // he is on the pad, alive: the cruiser carries him
const campDock0OnPad = (C, u) => !!C && !!C.dock0 && campDock0Aboard(C.dock0.st) && campDock0On(C) && (!u || campDock0Hale(C) === u);
const campDock0Mends = C => !campDock0On(C) || (CAMPDOCK0.mendBeside > 0 && !campDock0OnPad(C));

function campDock0HandsOff(C) { // the autopilot's hand is lifted off his stick (what it wrote last would stand until a new frame of keys)
  const Q = C.fq, I = C.cockpit && C.cockpit.input; if (!Q) return;
  if (I && (Q.wrote !== '' || campDock0One(C))) { I.turn = 0; I.thrust = 0; I.brake = false; I.boost = false; I.strafe = 0; I.fire = false; I.reverse = false; }
  if (Q.home === 'dock') Q.home = ''; Q.wrote = '';
}
function campDock0Engage(C, sure) { // (sure: the dock key, src/campdockkey.js: he docks even in a fight, where a click on her has him guard her) the way home starts: the click orders' own "Hale on the cruiser" where they are on (the selection's panel and the line know it), else the fleet orders' way home itself
  const Q = campFleetQState(C), f = campDock0Hale(C), c = C.carrier; if (!f || !c || !(c.hp > 0) || Q.docked) return false;
  if (typeof campClickOrdOn === 'function' && campClickOrdOn(C) && typeof campClickOrdHaleGive === 'function') {
    const r = campClickOrdHaleGive(C, sure ? { kind: 'cruiser', order: 'dock', id: c.id, unit: c, x: c.x, y: c.y, name: '' } : { kind: 'cruiser', id: c.id, unit: c, x: c.x, y: c.y, name: '' }); if (r && r.ok) return true;
  }
  Q.home = 'dock'; Q.wrote = ''; return true;
}

// ---- one button (Troy, 15 Dec 2026) ----
function campDock0Held(C, I, first) { // the way home to the deck begins (first): the flight keys down now were down before it: each is not read until it is let go, so a thrust still held does not end the dock as it starts
  if (!I || !campDock0One(C)) return; const D = campDock0S(C), ks = CAMPFLEETQ.keys;
  if (first) D.held = ks.filter(k => !!I[k]).map(k => [k, Math.sign(+I[k] || 0)]);
  if (!D.held || !D.held.length) return;
  D.held = D.held.filter(h => Math.sign(+I[h[0]] || 0) === h[1]); // let go, or turned the other way: it is a key again
  D.held.forEach(h => { I[h[0]] = typeof I[h[0]] === 'boolean' ? false : 0; });
}
// DOCKING IS THE REAL REPAIR, AND IT TAKES TIME (Troy, 21 Dec 2026: "docking is the better option.. docking and repair takes time.. not so quick"; CAMP.flags.slowmend, ?slowmend=0: the quick checks, as before).
// He goes below hurt: the share of his hull missing is kept (D.fix), and "Rearm and repair" takes that share of CAMP.repair.dockSecs (15 s for a whole hull; never under flownMin, 2 s) with ore. With no ore to
// spare it takes CAMP.repair.slow times as long, never under today's slow check, and the two checks together never over CAMP.repair.dockMax (30 s). The price is the turn-round's, as it was. UNTIL IT IS DONE HE
// CANNOT LEAVE: 0 and Up do nothing, the menu's Raise is refused, and an order of the Q list that sends the fleet out is kept and takes him up the moment he is whole. The panel counts the seconds down.
//   campDock0FixShare(C, f)   the share of his hull missing as he goes below (0: whole, or the switch is off)
//   campDock0StepMs(C, id)    ms the check `id` ('fuel' | 'arm') takes now
//   campDock0FixHolds(C)      is he held in the hangar by a repair
//   campDock0FixWait(C)       whole seconds until the repair is done (0: none)
const campDock0SlowMend = () => typeof campSlowMendOn === 'function' && campSlowMendOn() && typeof CAMP.repair === 'object' && +CAMP.repair.dockSecs > 0;
const campDock0FixShare = (C, f) => (campDock0SlowMend() && f && f.maxHp > 0 && f.hp < f.maxHp - 0.5 ? Math.max(0, Math.min(1, 1 - Math.max(0, f.hp) / f.maxHp)) : 0);
function campDock0StepMs(C, id) {
  const D = C.dock0, K = CAMPDOCK0, R = CAMP.repair, paid = !D || D.paid == null ? true : !!D.paid, quick = paid ? K.stepMs : Math.max(K.stepMs, campRepairMs(false) / 2);
  if (id !== 'arm' || !D || !(D.fix > 0) || !campDock0SlowMend()) return quick;
  const fix = Math.max(+R.dockMin || 0, D.fix * R.dockSecs) * 1000; if (paid) return Math.max(quick, fix);
  return Math.max(K.stepMs, Math.min(Math.max(quick, fix * Math.max(1, +R.slow || 1)), (+R.dockMax > 0 ? R.dockMax * 1000 : Infinity) - quick));
}
const campDock0FixHolds = C => !!C && !!C.dock0 && C.dock0.fix > 0 && !!C.fq && !!C.fq.docked && !C.dock0.did.arm && campDock0On(C) && campDock0SlowMend();
function campDock0FixWait(C) {
  if (!campDock0FixHolds(C)) return 0; const D = C.dock0, left = D.run ? Math.max(0, D.until - C.t) : 0;
  const ms = D.run === 'arm' ? left : left + (D.run === 'fuel' || D.did.fuel ? 0 : campDock0StepMs(C, 'fuel')) + campDock0StepMs(C, 'arm');
  return Math.max(1, Math.ceil(ms / 1000));
}
function campDock0Needs(C, f) { // is there anything for the crew to do below: a hurt hull, room in the rack and the ore to fill it, pulses spent
  if (f.hp < f.maxHp - 0.5) return true;
  if ((C.missiles | 0) < Math.min(C.magazine | 0, CAMP.missile.max) && typeof campMissileCost === 'function' && (campMissileOre(C) >= campMissileCost() || (typeof campDockReloadOn === 'function' && campDockReloadOn()))) return true; // (the dock's reload, 19 Dec 2026: room in the rack is enough: he goes below, and the deck says what the ore paid for, or that it paid for none)
  const L = typeof campZvOn === 'function' && campZvOn(C) && C.cockpit ? C.cockpit.lock : null; return !!L && L.ch < campLockNum('zvCap', 24) - 1;
}
const campDock0Refills = C => campDock0One(C) && campDock0OnPad(C); // the cruiser mends herself while he is aboard, on the deck as in the hangar
function campDock0Leave(C) { // out, from wherever he is aboard; the stick is his
  const D = campDock0S(C), Q = campFleetQState(C); if (!Q.docked && !campDock0OnPad(C)) return false;
  if (campDock0FixHolds(C)) return false; // his hull is being mended below: not until it is done (the panel counts it down)
  if (Q.mode === 'dock') { Q.mode = 'go'; Q.nextOrders = 0; if (typeof campWingOrder === 'function') campWingOrder(C, 'all', 'guard', null, 'key'); } // the Q list's Dock is over: the pilots come out with him
  D.svc = ''; if (!campDock0Go(C)) return false; D.go = 'stick';
  if (D.st === 'deck') campDock0Do(C, 'launch'); return true;
}
function campDock0OneKey(C, code, owned) {
  const D = campDock0S(C), Q = campFleetQState(C), K = CAMPDOCK0, zero = campKeyIs('dock0', code), aboard = !!Q.docked || campDock0OnPad(C), since = D.key0 == null ? 1e9 : C.t - D.key0;
  if (!zero) {
    if ((code === 'Enter' || code === 'NumpadEnter') && since < K.enterMs) return { used: true };
    if (code === 'ArrowUp' && !owned && aboard && !D.go && D.st !== 'landing') return { used: true, ok: campDock0Leave(C), did: 'launch' }; // (not while he lands: a thrust key then is the way in's, not a wish to leave)
    return { used: false };
  }
  if (C.result) return { used: false }; const twice = since < K.twiceMs; D.key0 = C.t;
  if (aboard) return { used: true, ok: !D.go && campDock0Leave(C), did: 'launch' };
  const f = campDock0Hale(C); if (!f || !(f.hp > 0)) return { used: false };
  if (Q.home === 'dock') return twice ? { used: true, ok: false } : { used: true, ok: campDock0Do(C, 'abort'), did: 'abort' };
  if (D.st === 'out') return { used: true, ok: false };
  return { used: true, ok: campDock0Engage(C), did: 'dock' };
}
function campDock0Crew(C) { // the crew's work, with no word from him: down, fuel, arms, up. Told by the step, on the deck and in the hangar
  const D = C.dock0; if (!campDock0One(C) || D.go || D.svc !== 'todo') return;
  if (D.st === 'deck') { if (C.t - D.at >= CAMPDOCK0.readyMs) campDock0Do(C, 'lower'); return; }
  if (D.st !== 'hangar' || D.run) return;
  const next = ['fuel', 'arm'].find(id => !D.did[id]); if (next) { campDock0Do(C, next); return; }
  D.svc = ''; campDock0Do(C, 'raise', true);
}
const campDock0Quiet = C => campDock0One(C) ? '' : null; // one button: the lift's and the checks' own lines are not shown (four in three seconds); the sounds stay

// ---- the pad ----
function campDock0PadAt(C, f) { // where the deck spot is now, in the world: { x, y, rot }
  const c = C.carrier, P = CAMPDOCK0.pad, L = (typeof CAMP === 'object' && CAMP.bay && +CAMP.bay.dockAt) || 40, h = Number.isFinite(c.rot) ? c.rot : 0, ci = Math.cos(h), si = Math.sin(h), fw = P.fw * L, rt = P.rt * L;
  return { x: c.x + ci * fw - si * rt, y: c.y + si * fw + ci * rt, rot: h };
}
function campDock0Lift(C) { // how far down in the hull he is now: 0 on the deck, 1 in the hangar
  const D = C.dock0, K = CAMPDOCK0, t = D ? C.t - D.at : 0;
  if (!D) return 0;
  if (D.st === 'lowering') return campDock0SS(0, K.sinkMs, t);
  if (D.st === 'raising') return 1 - campDock0SS(0, K.sinkMs, t);
  return D.st === 'hangar' || (C.fq && C.fq.docked) ? 1 : 0;
}
function campDock0Pad(C) {
  if (!C || !campDock0On(C) || !C.carrier || !(C.carrier.hp > 0) || C.result) return null;
  const st = campDock0State(C), f = campDock0Hale(C), p = campDock0PadAt(C, f);
  return { x: p.x, y: p.y, rot: p.rot, sink: campDock0Lift(C), on: campDock0Aboard(st), id: campDock0Aboard(st) && f ? f.id : '' };
}
function campDock0Land(C, f) { // the way home has reached the cruiser: he lands ON THE DECK (true), whoever sent him home; with the switch off it is the bay's, as ever (false)
  if (!campDock0On(C) || !f || !(f.hp > 0)) return false;
  const D = campDock0S(C), Q = C.fq, c = C.carrier, h = Number.isFinite(c.rot) ? c.rot : 0, ci = Math.cos(h), si = Math.sin(h), dx = f.x - c.x, dy = f.y - c.y;
  campDock0HandsOff(C); if (Q) { Q.home = ''; Q.wrote = ''; }
  D.st = 'landing'; D.at = C.t; D.menu = null; D.go = false; D.svc = campDock0One(C) && campDock0Needs(C, f) ? 'todo' : ''; D.from = { fw: dx * ci + dy * si, rt: -dx * si + dy * ci, rot: (typeof campAimWrap === 'function' ? campAimWrap(f.rot - h) : f.rot - h) };
  C.events.push({ type: 'dock0', key: '', vars: {}, who: 'deck', sfx: 'thrusters', stage: 'land' });
  return true;
}
function campDock0Hold(C) { // on the pad the stick does nothing, and no order flies him off it
  const Q = C.fq, I = C.cockpit && C.cockpit.input; if (Q) { Q.home = ''; Q.wrote = ''; }
  if (I) { I.turn = 0; I.thrust = 0; I.brake = false; I.boost = false; I.strafe = 0; I.fire = false; I.reverse = false; if ('zv' in I) I.zv = false; }
  if (C.cockpit) C.cockpit.settle = false;
  if (C.clickord && C.clickord.hale && typeof campClickOrdEnd === 'function') campClickOrdEnd(C, 'hale', 'replaced'); // (a click order given to him on the pad: he is not flying)
}
function campDock0Glue(C) { // after the cockpit's own step: he is where the pad is, at the cruiser's speed, his nose with hers
  const D = C && C.dock0; if (!D || !campDock0Aboard(D.st) || !campDock0On(C)) return;
  const f = campDock0Hale(C), c = C.carrier; if (!f || !(f.hp > 0) || !c) return;
  const p = campDock0PadAt(C, f); let x = p.x, y = p.y, rot = p.rot;
  if (D.st === 'landing' && D.from) { const u = campDock0SS(0, CAMPDOCK0.landMs, C.t - D.at), ci = Math.cos(p.rot), si = Math.sin(p.rot), sx = c.x + ci * D.from.fw - si * D.from.rt, sy = c.y + si * D.from.fw + ci * D.from.rt; x = sx + (p.x - sx) * u; y = sy + (p.y - sy) * u; rot = p.rot + D.from.rot * (1 - u); }
  f.x = x; f.y = y; f.vx = c.vx || 0; f.vy = c.vy || 0; f.rot = rot;
}
// WHAT A STOP ON THE DECK IS WORTH (Troy, 14 Dec 2026: "his shields recharge" on the deck, a quick top-up; hull and ammunition still need the hangar). The one place: another benefit of the deck is added here.
function campDock0DeckBenefit(C, f, dt) {
  const K = typeof CAMP === 'object' ? CAMP.fshield : null; if (!f || !K || !(+K.max > 0) || typeof campFShieldOn !== 'function' || !campFShieldOn(C, f)) return 0;
  const was = f.fsh === undefined ? +K.max : f.fsh; if (was >= K.max) return 0;
  f.fsh = Math.min(+K.max, was + K.rate * CAMPDOCK0.deck.shield * dt); return f.fsh - was;
}

// ---- the menu ----
function campDock0Where(C) { // which menu 0 opens now ('' for none: a lift is moving, a check is being done, he is landing or just out)
  const D = campDock0S(C), Q = campFleetQState(C), f = campDock0Hale(C);
  if (Q.docked) return D.run ? '' : 'hangar';
  if (!f || !(f.hp > 0)) return '';
  if (D.st === 'deck') return 'deck';
  if (D.st === 'asked' || D.st === 'cleared' || D.st === 'flying') return 'approach';
  if (D.st === '' || D.st === 'cancelled') return 'flight';
  return '';
}
function campDock0First(C, where) { const D = campDock0S(C), ids = CAMPDOCK0.menus[where] || []; if (where !== 'hangar') return 0; const i = ids.findIndex(id => id !== 'raise' && !D.did[id]); return i >= 0 ? i : ids.indexOf('raise'); } // the likeliest: in the hangar the first check not done, then Raise; elsewhere the first row
const campDock0MenuOpen = C => !!(C && C.dock0 && C.dock0.menu) && campDock0On(C);
function campDock0Menu(C) {
  if (!campDock0MenuOpen(C)) return null; const D = C.dock0, M = D.menu, ids = CAMPDOCK0.menus[M.where] || [];
  return { where: M.where, i: M.i, rows: ids.map((id, i) => ({ id, state: i === M.i ? 'sel' : D.did[id] && M.where === 'hangar' ? 'done' : 'open', done: !!(D.did[id] && M.where === 'hangar') })) };
}
function campDock0MenuMove(C, dir) { const D = C && C.dock0, M = D && D.menu; if (!M) return false; const n = (CAMPDOCK0.menus[M.where] || []).length; if (!n) return false; M.i = ((M.i + (dir < 0 ? -1 : 1)) % n + n) % n; M.at = C.t; return true; }
function campDock0MenuClose(C) { const D = C && C.dock0; if (!D || !D.menu) return false; D.menu = null; return true; }
function campDock0Do(C, id, alone) { // a choice confirmed (alone, with 'raise': he comes up by himself, the crew's doing: the Q list's Dock stands and the pilots in the bay stay)
  const say = (key, who, snd) => { const q = campDock0Quiet(C); if (q === null) campDock0Say(C, key, who, snd); else C.events.push({ type: 'dock0', key: q, vars: {}, who, sfx: snd || '' }); };
  const D = campDock0S(C), Q = campFleetQState(C), K = CAMPDOCK0, f = campDock0Hale(C), c = C.carrier;
  if (id === 'cancel' || id === 'keep') return true;
  if (id === 'request') {
    if (!f || !c || !(c.hp > 0)) return false;
    if (Math.hypot(f.x - c.x, f.y - c.y) > K.near) { campDock0Say(C, 'dock0.far'); return false; }
    D.st = 'asked'; D.at = C.t; D.n++; campDock0Say(C, 'dock0.ask', 'hale'); return true;
  }
  if (id === 'abort') { if (D.st === 'flying' || campDock0One(C)) campDock0HandsOff(C); D.st = 'cancelled'; D.at = C.t; D.n++; campDock0Say(C, 'dock0.cancel.key', 'hale'); return true; }
  if (id === 'launch') { // off the deck, on his own jets
    if (D.st !== 'deck' || !f || !c) return false;
    const h = Number.isFinite(c.rot) ? c.rot : 0; f.vx = (c.vx || 0) + Math.cos(h) * K.kick; f.vy = (c.vy || 0) + Math.sin(h) * K.kick; f.launchAt = C.t;
    D.st = 'out'; D.at = C.t; D.n++; campDock0Say(C, 'dock0.say.launch', 'arjun', 'thrusters');
    if (Q.mode === 'dock') { Q.mode = 'go'; Q.nextOrders = 0; if (typeof campWingOrder === 'function') campWingOrder(C, 'all', 'guard', null, 'key'); } // the Q list's Dock called everyone in: it is over, and the pilots come out with him (as campFleetQLaunch does from the bay)
    if (D.go === 'stick') { D.go = false; Q.home = ''; Q.wrote = ''; } // 0 or Up: the stick is his
    if (D.go) { D.go = false; Q.home = Q.mode === 'go' || Q.mode === 'defend' ? Q.mode : ''; Q.wrote = ''; } // an order sent him: it flies him from here (With me: the stick is his)
    return true;
  }
  if (id === 'lower') { if (D.st !== 'deck') return false; D.st = 'lowering'; D.at = C.t; D.n++; say('dock0.say.lower', 'deck', 'dock'); return true; }
  if (id === 'fuel' || id === 'arm') { if (!Q.docked || D.run || D.did[id]) return false; if (D.paid == null) D.paid = typeof campRepairPay !== 'function' || campRepairPay(C); /* HIS TURN-ROUND TAKES ORE TOO (Troy, 17 Dec 2026): the price of a fighter's (CAMP.repair.ore, from the ore over the shield's reserve) is paid once a stop in the hangar, at its first check, and the checks are quick; with no ore to spare they are free and slow (the two together CAMP.repair.time x slow s), never refused */ D.run = id; D.until = C.t + campDock0StepMs(C, id) /* (a hurt hull's repair takes its share of CAMP.repair.dockSecs: campDock0StepMs) */; D.n++; C.events.push({ type: 'dock0', key: '', vars: {}, who: 'deck', sfx: 'dock', step: id, stage: 'start' }); return true; }
  if (id === 'raise') { // out of the fleet's docked state, onto the deck spot, down in the hull; then he comes up
    if (!Q.docked || D.run || campDock0FixHolds(C)) return false; // (a hull being mended holds him below)
    D.st = 'raising'; D.at = C.t; // (set first: the step must not read the fleet's launch as an order that sent him out)
    if (!(typeof campFleetQLaunch === 'function' && campFleetQLaunch(C, alone)) || !campDock0Hale(C)) { D.st = 'hangar'; return false; }
    D.n++; campDock0Hold(C); campDock0Glue(C); say('dock0.say.raise', 'deck', 'dock'); return true;
  }
  return false;
}
function campDock0Go(C) { // an order of the Q list sends the fleet out: he leaves by the lift and the deck, and lifts off by himself (the step)
  if (!C || !campDock0On(C) || C.result) return false; const D = campDock0S(C), Q = campFleetQState(C), K = CAMPDOCK0;
  if (Q.docked && campDock0FixHolds(C)) { D.want = true; D.menu = null; return true; } // his hull is being mended below: the order is kept, and takes him up the moment he is whole (the step)
  if (Q.docked) { D.run = ''; D.menu = null; if (!campDock0Do(C, 'raise')) return false; D.go = true; return true; }
  if (!campDock0OnPad(C)) return false;
  if (D.st === 'lowering') { D.st = 'raising'; D.at = C.t - Math.max(0, K.sinkMs - (C.t - D.at)); if (campDock0One(C)) C.events.push({ type: 'dock0', key: '', vars: {}, who: 'deck', sfx: 'dock' }); else campDock0Say(C, 'dock0.say.raise', 'deck', 'dock'); } // half way down: the lift turns round where it is
  D.go = true; D.menu = null;
  if ((C.bay.fighters | 0) > 0 && typeof campWingOrder === 'function') campWingOrder(C, 'all', 'guard', null, 'key'); // the pilots in the bay leave at once, as they do when the order finds him in the hangar
  return true;
}
function campDock0Press(C) { // 0: the menu opens; open already, it closes
  if (!campDock0On(C) || C.result) return { used: false };
  const D = campDock0S(C);
  if (D.menu) { D.menu = null; return { used: true, ok: true, closed: true }; }
  const where = campDock0Where(C);
  if (!where) return { used: !!campDock0Hale(C) || !!(C.fq && C.fq.docked), ok: false };
  D.menu = { where, i: campDock0First(C, where), at: C.t };
  return { used: true, ok: true, menu: true };
}
function campDock0Confirm(C) { // Enter on the open menu: the lit row is done
  if (!campDock0MenuOpen(C) || C.result) return { used: false };
  const D = C.dock0, ids = CAMPDOCK0.menus[D.menu.where] || [], id = ids[D.menu.i], same = campDock0Where(C) === D.menu.where; D.menu = null;
  return { used: true, ok: same && !!id && campDock0Do(C, id), did: id || '' };
}
function campDock0KeyCode(C, code, owned) {
  if (!campDock0On(C) || typeof campKeyIs !== 'function') return { used: false };
  if (campDock0One(C)) return campDock0OneKey(C, code, owned);
  if (campKeyIs('dock0', code)) return campDock0Press(C);
  if (!campDock0MenuOpen(C)) return { used: false };
  if (code === 'Enter' || code === 'NumpadEnter') return campDock0Confirm(C); // (used: Enter is not the order key while the menu is up)
  if (code === 'ArrowUp' || code === 'ArrowDown') { campDock0MenuMove(C, code === 'ArrowUp' ? -1 : 1); return { used: true, moved: true }; }
  if (code === 'Escape') { campDock0MenuClose(C); return { used: true, closed: true }; }
  if (CAMPDOCK0.flightCodes.indexOf(code) >= 0) { campDock0MenuClose(C); return { used: false, closed: true }; } // a flight key: the menu is gone and the key still flies
  return { used: false };
}

function campDock0Step(C, dt) {
  if (!C || (!C.dock0 && !(C.fq && (C.fq.docked || C.fq.home === 'dock')))) return; if (!campDock0On(C)) { if (C.dock0) { C.dock0.st = ''; C.dock0.menu = null; C.dock0.go = false; C.dock0.svc = ''; } return; }
  const D = campDock0S(C), Q = campFleetQState(C), K = CAMPDOCK0, f = campDock0Hale(C), c = C.carrier;
  if (Q.home === 'dock' && f && !Q.docked && D.st !== 'flying' && !campDock0Aboard(D.st)) { // THE RIGHT CLICK OR THE Q LIST'S DOCK is flying him home: the same approach as 0's (the order is the request; Arjun clears him as it starts)
    if (D.st !== 'cleared') campDock0Say(C, 'dock0.clear.3');
    D.st = 'flying'; D.at = C.t; D.n++; D.go = false; C.events.push({ type: 'dock0', key: '', vars: {}, who: 'deck', sfx: 'thrusters', stage: 'fly' });
  }
  if (D.go && Q.mode === 'dock') D.go = false; // told to dock after all: he stays on the deck
  if (D.menu && (C.t - D.menu.at >= K.menuMs || campDock0Where(C) !== D.menu.where)) D.menu = null; // a menu nobody touches, or one whose moment has passed
  if (Q.docked) { // THE HANGAR (the fleet orders' docked state: its refill runs there, src/campfleetq.js campFleetQRefill)
    if (D.st !== 'hangar') { D.st = 'hangar'; D.at = C.t; D.did = {}; D.paid = null; D.run = ''; D.menu = null; D.fix = 0; D.want = false; if (!campDock0One(C)) campDock0Say(C, 'dock0.hangar', 'deck'); } // (by the lift; or he was in the bay already as the switch came on)
    if (D.run && C.t >= D.until) { const id = D.run; D.run = ''; D.did[id] = true; let RL = null; if (id === 'arm') { if (typeof campDockReloadOn === 'function' && campDockReloadOn()) RL = campDockReloadLine(campDockReload(C)); /* the dock's reload (Troy, 19 Dec 2026): the same load, and what it did is kept for the deck's line */ else if (typeof campMissileFillNow === 'function') campMissileFillNow(C); } /* the rack loads for its ore, as it did when the mend beside the cruiser had made him whole */ if (RL) campDock0Say(C, RL.key, 'deck', '', RL.vars); else if (id === 'arm' || !campDock0One(C)) campDock0Say(C, 'dock0.say.' + id, 'deck'); }
    if (D.want && Q.mode === 'dock') D.want = false; if (D.want && !D.run && !campDock0FixHolds(C)) { D.want = false; if (campDock0Go(C)) return; } // the order that came while he was mended: up and out now
    campDock0Crew(C); return;
  }
  if (D.st === 'hangar') { D.st = 'out'; D.at = C.t; D.did = {}; D.paid = null; D.run = ''; D.fix = 0; D.want = false; return; } // something else took him out of the bay: the jets of the way out
  if (D.st === 'out') { if (C.t - D.at >= K.outMs) D.st = ''; return; }
  if (D.st === 'cancelled') { if (C.t - D.at >= K.linger) D.st = ''; return; }
  if (!D.st) return;
  if (!f || !(f.hp > 0) || !c || !(c.hp > 0) || C.result) { if (D.st === 'flying') campDock0HandsOff(C); D.st = ''; D.menu = null; D.go = false; return; } // he or the cruiser is gone: nothing to say
  if (D.st === 'asked') { if (C.t - D.at >= K.answer) { D.st = 'cleared'; D.at = C.t; D.clear = (D.clear | 0) % K.clears + 1; campDock0Say(C, 'dock0.clear.' + D.clear); } return; }
  if (D.st === 'cleared') {
    if (!campDock0Stick(C)) { if (campDock0Engage(C)) { D.st = 'flying'; D.at = C.t; C.events.push({ type: 'dock0', key: '', vars: {}, who: 'deck', sfx: 'thrusters', stage: 'fly' }); } else D.st = ''; }
    else if (C.t - D.at >= K.release) { D.st = 'cancelled'; D.at = C.t; campDock0Say(C, 'dock0.lapse'); }
    return;
  }
  if (D.st === 'flying') { if (Q.home !== 'dock') { if (Q.home || (C.clickord && C.clickord.hale && C.clickord.hale.kind !== 'dock')) { D.st = ''; return; } /* another order flies him now: the stick is not his, so nobody says it is */ D.st = 'cancelled'; D.at = C.t; campDock0Say(C, 'dock0.cancel.stick'); } return; } // a flight key: the stick is his (the way home ended itself, src/campfleetq.js)
  campDock0Hold(C); // landing, deck, lowering, raising: he is on the pad
  const t = C.t - D.at;
  if (D.st === 'landing') { if (t >= K.landMs) { D.st = 'deck'; D.at = C.t; campDock0Say(C, 'dock0.deck', 'arjun', 'dock'); } return; }
  if (D.st === 'deck') { campDock0DeckBenefit(C, f, dt); if (D.go && (D.go === 'stick' || t >= K.orderMs)) campDock0Do(C, 'launch'); else campDock0Crew(C); return; }
  if (D.st === 'lowering') { if (t >= K.sinkMs && typeof campFleetQDocked === 'function') { const miss = campDock0FixShare(C, f); campDock0Glue(C); campFleetQDocked(C, f); D.st = 'hangar'; D.at = C.t; D.did = {}; D.paid = null; D.run = ''; D.fix = miss; D.want = false; /* (the hull missing as he goes below: the repair's time, Troy, 21 Dec 2026) */ if (!campDock0One(C)) campDock0Say(C, 'dock0.hangar', 'deck'); } return; }
  if (D.st === 'raising') { if (t >= K.sinkMs) { D.st = 'deck'; D.at = C.t; if (!D.go && !campDock0One(C)) campDock0Say(C, 'dock0.raised', 'deck'); } }
}

// ---- the gas jets ----
// A jet leaves the hull at a point (fw px along the nose, rt px to his right) and goes the way `da` from his heading. Turning right (the screen's y runs down: a positive turn) the nose is pushed right by a jet
// that leaves its LEFT side and the tail left by one on its right; braking, two jets go forward from the nose; sliding right, two go left from his left side; settling onto the pad and lifting off it, four corner jets.
function campDock0Puffs(C) {
  const out = []; if (!C || !C.dock0 || !campDock0On(C)) return out;
  const D = C.dock0, P = CAMPDOCK0.puff, f = campDock0Hale(C), c = C.carrier, t = C.t, R = Math.PI / 2;
  const jet = (u, fw, rt, da, len, kind, alpha) => { const h = Number.isFinite(u.rot) ? u.rot : 0, ci = Math.cos(h), si = Math.sin(h); out.push({ x: u.x + ci * fw - si * rt, y: u.y + si * fw + ci * rt, a: h + da, len, w: P.w, alpha: alpha == null ? 0.85 : alpha, kind }); };
  const beat = off => ((t + (off || 0)) % P.beat) < P.on; // short bursts, not a flame
  if (!f || !(f.hp > 0)) return out;
  const r = Math.max(8, f.r || 14), corners = (kind, a) => [[1, -1], [1, 1], [-1, -1], [-1, 1]].forEach(q => jet(f, q[0] * r * 0.7, q[1] * r * 0.45, q[1] * R * 0.8 + (q[0] < 0 ? q[1] * 0.5 : -q[1] * 0.5), P.len * 0.6, kind, a));
  if (D.st === 'flying' && C.cockpit && C.cockpit.input) {
    const I = C.cockpit.input, tn = +I.turn || 0, sl = +I.strafe || 0;
    if (Math.abs(tn) > P.turn && beat(0)) { const s = Math.sign(tn), L = P.len * (0.5 + 0.5 * Math.min(1, Math.abs(tn))); jet(f, r * 0.8, -s * r * 0.35, -s * R, L, 'turn'); jet(f, -r * 0.8, s * r * 0.35, s * R, L, 'turn'); }
    if (I.brake && beat(60) && !(typeof campFlipBurnOn === 'function' && campFlipBurnOn(C))) { jet(f, r, -r * 0.3, -0.35, P.lenBrake, 'brake'); jet(f, r, r * 0.3, 0.35, P.lenBrake, 'brake'); }
    if (Math.abs(sl) > P.slide && beat(120)) { const s = Math.sign(sl), L = P.len * (0.5 + 0.5 * Math.min(1, Math.abs(sl))); jet(f, r * 0.5, -s * r * 0.5, -s * R, L, 'slide'); jet(f, -r * 0.5, -s * r * 0.5, -s * R, L, 'slide'); }
    if (c && Math.hypot(f.x - c.x, f.y - c.y) < P.settle && beat(180)) corners('settle', 0.6);
  }
  if (D.st === 'landing' && beat(0)) corners('settle', 0.75 * (1 - campDock0SS(0, CAMPDOCK0.landMs, t - D.at) * 0.6)); // onto the pad
  if (D.st === 'out') { // off the deck: the four corner jets lift him, then two jets back and outward from his tail, fading
    const k = Math.max(0, 1 - (t - D.at) / CAMPDOCK0.outMs);
    if (t - D.at < P.lift && beat(120)) corners('settle', 0.8);
    if (k > 0 && beat(0)) { jet(f, -r * 0.8, -r * 0.4, Math.PI - 0.5, P.len * (0.6 + 0.6 * k), 'out', 0.9 * k); jet(f, -r * 0.8, r * 0.4, Math.PI + 0.5, P.len * (0.6 + 0.6 * k), 'out', 0.9 * k); }
  }
  return out;
}

// ---- the panel's words ----
function campDock0Panel(C) {
  if (!C || !campDock0On(C) || C.result || typeof uiText !== 'function') return null;
  const D = C.dock0, st = D ? D.st : '', key = campDock0Key(), M = campDock0Menu(C), T = k => uiText(k, { key }), fixN = campDock0FixWait(C), fixT = fixN ? uiText(D.paid === false ? 'dock0.one.fixslow' : 'dock0.one.fix', { n: fixN }) : ''; // (fixN: his hull is being mended below and he cannot leave: the seconds left, said in the hint's place)
  if (M) return { head: T('dock0.head.' + M.where), rows: M.rows.map(r => ({ text: T('dock0.menu.' + r.id), state: r.state, done: r.done })), hint: T('dock0.hint.menu'), key: 'm|' + M.where + '|' + M.i + '|' + M.rows.map(r => (r.done ? 1 : 0)).join('') };
  if (!D || !st) return null;
  if (campDock0One(C)) { // one button: what is happening, and the one key
    if (st === 'out' || st === 'asked' || st === 'cleared') return null;
    if (st === 'flying' || st === 'cancelled') return { head: T('dock0.head.approach'), rows: [], hint: T('dock0.hint.' + st), key: 'o|' + st };
    const busy = D.svc === 'todo' && !D.go && st !== 'landing', rows = busy ? ['fuel', 'arm'].map(id => ({ text: T('dock0.menu.' + id), state: st === 'hangar' && D.did[id] ? 'done' : D.run === id ? 'run' : 'open', done: st === 'hangar' && !!D.did[id] })) : [];
    return { head: T('dock0.head.' + (busy ? 'hangar' : 'deck')), rows, hint: fixT || (typeof campBayCountLine === 'function' && campBayCountLine(C)) /* THE BAY'S COUNTDOWN (src/campbaycount.js, ?baycount=0): the seconds until he is ready, or gone */ || T(D.go ? 'dock0.one.leaving' : st === 'landing' ? 'dock0.hint.landing' : 'dock0.one.out'), key: 'o|' + st + '|' + (busy ? 1 : 0) + (D.go ? 1 : 0) + '|' + rows.map(r => r.state[0]).join('') + (fixN ? '|' + fixN : '') };
  }
  if (st === 'hangar') {
    const rows = ['fuel', 'arm'].map(id => ({ text: T('dock0.menu.' + id), state: D.did[id] ? 'done' : D.run === id ? 'run' : 'open', done: !!D.did[id] }));
    return { head: T('dock0.head.hangar'), rows, hint: D.run === 'arm' && fixT ? fixT : D.run ? uiText('dock0.hint.run', { step: T('dock0.menu.' + D.run) }) : T('dock0.hint.open'), key: 'h|' + rows.map(r => r.state[0]).join('') + (D.run === 'arm' && fixN ? '|' + fixN : '') };
  }
  if (st === 'deck') return { head: T('dock0.head.deck'), rows: [], hint: T('dock0.hint.open'), key: 'k' };
  if (st === 'out') return null;
  return { head: T('dock0.head.' + (st === 'lowering' || st === 'raising' ? 'lift' : 'approach')), rows: [], hint: T('dock0.hint.' + st), key: 's|' + st };
}

// ---- the view ----
function campDock0Zoom(C, own) {
  if (!C || !C.dock0 || !campDock0On(C) || C.result || !CAMPDOCK0.zoom.on) return 0;   // (on 0: the simple view, his own zoom all the way. Troy, 16 Dec 2026: "the ships docking.. do the simple one.. not the zoomed in one"; 1: the close view of 14 Dec)
  const D = C.dock0, Z = CAMPDOCK0.zoom, f = campDock0Hale(C), c = C.carrier, o = own > 0 ? own : 0;
  if (D.st === 'flying' && f && c) { const d = Math.hypot(f.x - c.x, f.y - c.y) + (c.r || 0), z = Math.min(Z.max, (typeof H === 'number' ? H : 720) * Z.fit / Math.max(1, d)); return z > o ? z : 0; } // closer as he nears: he and the cruiser are both on the screen all the way in; never further out than his own zoom
  if (campDock0Aboard(D.st) || D.st === 'hangar' || D.st === 'out') return Z.max > o ? Z.max : 0; // the landing, the deck, the lift, the hangar, and until he is clear after the launch
  return 0;
}
function campDock0ZoomEase(Z, target, want, dtMs) {
  const K = CAMPDOCK0.zoom, k = Math.min(1, K.rate * Math.max(0, +dtMs || 0) / 1000);
  if (!Z.on) { if (!(target > 0) || !(want > 0)) return null; Z.on = true; Z.back = want; Z.cur = want; Z.last = want; Z.hand = false; } // the dock's view starts: his own zoom is remembered
  if (Z.hand) { if (!(target > 0)) Z.on = false; return null; } // he took the zoom himself: it is his until this dock is over
  if (Math.abs(want - Z.last) > 1e-9) { Z.hand = true; if (!(target > 0)) Z.on = false; return null; } // a zoom key or the wheel moved it since our last frame: let go, and nothing is put back
  const to = target > 0 ? target : Z.back;
  Z.cur += (to - Z.cur) * k;
  if (!(target > 0) && Math.abs(Z.cur - Z.back) <= K.eps * Z.back) { Z.on = false; Z.last = Z.back; return Z.back; } // home: his own zoom, exactly
  Z.last = Z.cur; return Z.cur;
}

// ---- his picture on the lift ----
// What the picture does to HIS OWN sprite, and nothing else (over: drawn above the cruiser's picture, a fighter of ours being under it otherwise); null when he is not at her.
function campDock0Sprite(C) {
  if (!C || !C.dock0 || !campDock0On(C) || !C.carrier || !(C.carrier.hp > 0) || C.result) return null;
  const D = C.dock0, K = CAMPDOCK0, f = campDock0Hale(C); if (!f || !(f.hp > 0)) return null;
  let deck = 0; // how much of the deck's small size he has: 0 his own size, 1 the deck's
  if (campDock0Aboard(D.st)) deck = 1;
  else if (D.st === 'flying') { const p = campDock0PadAt(C, f); deck = 1 - campDock0SS(((typeof CAMP === 'object' && CAMP.bay && +CAMP.bay.dockAt) || 40) * 1.4, K.deckNear, Math.hypot(f.x - p.x, f.y - p.y)); } // the last of the way in
  else if (D.st === 'out') deck = 1 - campDock0SS(0, K.outMs, C.t - D.at); // clearing her after the launch
  if (!(deck > 0)) return null;
  const sink = campDock0Aboard(D.st) ? campDock0Lift(C) : 0;
  return { id: f.id, deck, sink, lift: 1 - K.pad.shrink * sink, alpha: 1 - K.pad.fade * sink, over: true };
}
// the factor his sprite's own scale is multiplied by: hisLen and herLen are the two pictures' lengths on the screen at their own scales (px). On the deck his is CAMPDOCK0.deckLen of hers; never drawn BIGGER than his own
function campDock0SpriteScale(S, hisLen, herLen) {
  if (!S) return 1; const full = hisLen > 0 && herLen > 0 ? Math.min(1, CAMPDOCK0.deckLen * herLen / hisLen) : 1;
  return (1 + (full - 1) * S.deck) * S.lift;
}
