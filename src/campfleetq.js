// ---------- FLEET ORDERS: you fly only Hale; Q commands the fleet (card space-game-q-fleet-orders; Troy, 7 Dec 2026: "the cruiser is becoming less the vessel I want to fly, more a fighter") ----------
// A lab / preview-lane mode (CAMP.cockpit.fleetq 1, on only in the lab, on a lane address with lab=1 or preview=1, or with fqShip 1; the shipped game and every node suite keep the old Q list). The Q list has FOUR orders:
//   1  Fly to the goal          the cruiser's autopilot to the objective (the old row, unchanged); the pilots guard the cruiser
//   2  With me                  the cruiser follows Hale; the pilots guard Hale, and attack the target he has picked
//   3  Defend the cruiser       the pilots guard the cruiser, and HALE FLIES HOME to it on autopilot (any flight key takes the stick back)
//   4  Dock                     every pilot is recalled and Hale flies home and docks; docked, the cruiser's shield and hull, Hale's hull and his pulses refill by themselves; a spot picked on the map
//                               sends the cruiser there in a burn; any flight key launches Hale at once. (The old Repair hull, Emergency shields and Dock at the outpost orders are gone while this is on.)
//   The cruiser is never hand-flown: the arrows do nothing for it (it is always on autopilot); it takes CAMP.cockpit.fqTough of every hit (very hard to kill, not unkillable) and the screen says CRUISER UNDER ATTACK.
//   Hale moves on his own ONLY for orders 3 and 4; a key of the stick (turn, thrust, brake, boost, fire) gives it back at once.
//   campFleetQOn(C)             is the mode on for this battle
//   campFleetQRows()            the four rows of the Q list (the lab's address swaps them into CAMP_PANELS at load)
//   campFleetQDo(C, mode, how, dry)   one order: { ok, say }
//   campFleetQBefore(C, dt)     once a tick before the autopilot: the cruiser's hand-flying is switched off, a key while docked launches Hale
//   campFleetQStep(C, dt)       once a tick before the cockpit: the orders' upkeep, Hale's way home, the dock's refill, the warning
//   campFleetQHurt(C, dmg)      the damage the cruiser takes (campHurt asks)
//   campFleetQBlocks(C, name)   the old orders that are gone while it is on (repair, emergency, dock)
//   W and E (lab lane): W is Noor and Pim (no Hale, he is the one you fly), E is the ships you protect (no Me: E1 the transport, E2 the miner); Enter sends the picked pilot to guard a friend or attack an enemy
//   campFleetQPick(C)           the ship the top-left panel shows: the E pick, else the W pilot, { name, doing, hull, shield } (null: the panel hides)
//   campFleetQDoing(C, u)       what a ship of yours is doing, in a few words
const CAMPFLEETQ = { modes: ['go', 'with', 'defend', 'dock'], keys: ['turn', 'thrust', 'brake', 'boost', 'fire', 'strafe', 'reverse'], gone: ['repair', 'emergency', 'dock'] };
const campFqNum = (k, d) => { const v = typeof CAMP === 'object' && CAMP && CAMP.cockpit ? +CAMP.cockpit[k] : NaN; return Number.isFinite(v) ? v : d; };
const campFleetQAddr = () => { try { return typeof location === 'object' && !!location && (/[?&](lab|preview)=1/.test(String(location.search || '')) || (typeof CAMP === 'object' && !!CAMP && !!CAMP.flags && !!CAMP.flags.laneall && !/[?&]laneall=0(?:&|$)/.test(String(location.search || '')))); } catch (e) { return false; } };
const campFleetQOn = C => !!C && campFqNum('fleetq', 0) >= 1 && !!C.carrier && (!!C.lab || campFqNum('fqShip', 0) >= 1 || campFleetQAddr());
const campFleetQState = C => C.fq || (C.fq = { ap: '', mode: 'go', home: '', wrote: '', docked: false, since: 0, warnAt: -1e9, hp: null, sh: null, nextOrders: 0 });
// (`as`: the old row a line of text means by {digitgoal}, {rowgoal}, {digitdock}, {rowdock}: src/data_controls.js campKeyRowAs)
const campFleetQRows = () => [
  { id: 'fq1', fq: 'go', as: 'goal', label: 'Fly to the goal', help: 'The cruiser flies to the objective; the pilots guard it' },
  { id: 'fq2', fq: 'with', label: 'With me', help: 'The cruiser follows Hale; the pilots guard Hale and attack his target' },
  { id: 'fq3', fq: 'defend', label: 'Defend the cruiser', help: 'The pilots guard the cruiser and Hale flies home to it' },
  { id: 'fq4', fq: 'dock', as: 'dock', label: 'Dock', help: 'Everyone comes home and docks: shields, hull and pulses refill' }
].filter(r => !(r.fq === 'with' && typeof campWeStatic === 'function' && campWeStatic())).concat(campFleetQWithMe3() ? [{ id: 'fq2', fq: 'with', we: 'form', label: (typeof CAMP_MEKEYS === 'object' && CAMP_MEKEYS.on ? 'With me' : 'With me (or W)') /* (where W flies him to the cruiser, src/campmekeys.js, the row names no second key) */, help: 'Form on me, as the W key: the wing guards Hale and the cruiser follows him' }] : []).sort((a, b) => (a.fq === 'dock') - (b.fq === 'dock')); // (With me is the W key where W and E order the wing: src/campwemouse.js; the list was then 1 Fly to the goal, 2 Defend the cruiser, 0 Dock)
// "3 WITH ME" (Troy, 18 Dec 2026, playing: "should we add '3' on me?"): where With me went to the W key the list has it again as its THIRD row, "With me (or W)", and the row does exactly what W does (campWeForm, by
// src/camppanel.js campPanelRun's `we`): 1 Fly to the goal, 2 Defend the cruiser, 3 With me, 0 Dock (Dock stays last). Every mission. Switch: CAMP.flags.withme3 (on), ?withme3=0: the rows as they were.
function campFleetQWithMe3() { let off = false; try { off = typeof location === 'object' && !!location && /[?&]withme3=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || '')); } catch (e) {} return !off && typeof CAMP === 'object' && !!CAMP.flags && CAMP.flags.withme3 === true && typeof campWeStatic === 'function' && campWeStatic(); }
const campFleetQBlocks = (C, name) => campFleetQOn(C) && CAMPFLEETQ.gone.indexOf(name) >= 0;
const campFleetQHale = C => (typeof campCockpitFlown === 'function' ? campCockpitFlown(C) : null);
const campFleetQPilots = C => C.ships.filter(u => u.team === 'earth' && u.kind === 'fighter' && u.hp > 0 && !u.docked && !u.cockpit);
// `soft` is the upkeep of With me and Dock (every 600 ms): it never takes a pilot off an order someone ELSE gave him that is still going (card space-game-mining-stuck-formup, Troy 8 Dec 2026: "mining ... gets stuck when they form up": the upkeep put the Mine order back to guard Hale within a second, so Mine after With me never held). An order a key press gives (not soft) always replaces the old one. u.fqWrote: the order the upkeep itself wrote last.
const campFleetQSetOrders = (C, order, soft) => { campFleetQPilots(C).forEach(u => { const o = typeof order === 'function' ? order(u) : order, was = JSON.stringify(u.order || null), now = JSON.stringify(o); if (soft && u.order && was !== u.fqWrote && was !== now && typeof campWingBusy === 'function' && campWingBusy(C, u.order)) return; if (was !== now) { u.order = o; u.move = null; } u.fqWrote = now; }); };

// THE FORMATIONS (card space-game-q-formations; Troy, 7 Dec 2026: "the wing should look like a wing, with Hale as its leader"): a slot for Hale and one for each of the two pilots, by order.
//   1 fly to goal: a V (arrowhead) on the cruiser, Hale at the point, the pilots back on each side of him   2 with me: a tight echelon on Hale, the pilots close behind him on his right, never ahead of him
//   3 defend: a screen round the cruiser, three places spread round it, Hale on the side of the nearest threat, the pilots a third of the way round each way, noses out
//   1, when the goal is a ship of yours that MOVES (the transport of 1.1) and the cruiser is keeping with her: HALE FLIES BESIDE HER, ON HER LEFT (card space-game-q1-slot-left-of-transport; Troy, 12 Dec 2026: the point of the V is where
//      she flies, so he sat dead centre on her). Abreast of her, her radius and his and besideGap px off her port side, at her speed, his nose on her heading; the pilots keep their V on the cruiser. beside: 0 puts him back on the point of the V.
const CAMPFLEETQFORM = { point: 260, wingBack: 100, wingSide: 100, echBack: 90, echSide: 70, echStep: 1, ring: 260, spread: 2.2, threat: 1800, under: 45, still: 20, beside: 1, besideGap: 45 };
function campFleetQBeside(C) { // Hale's place under order 1 beside the moving ship the cruiser keeps with: { x, y, vx, vy, face } or null (the point of the V then)
  const K = CAMPFLEETQFORM, N = C.nav, c = C.carrier; if (!(K.beside >= 1) || !N || !N.on || !N.moving || typeof campNavStop !== 'function') return null;
  const u = C.by && C.by[N.ref || String(N.of || N.id).replace(/^[a-z]+:/, '')]; if (!u || !(u.hp > 0) || u.docked || u.team === 'alien' || u === c) return null;
  if (campDist(c, u) > campNavStop(N.kind, u) * 3) return null; // the cruiser is still on her way to her: he leads the V until she is there (the same line campFleetQDrive follows her from)
  const f = campFleetQHale(C), vx = u.vx || 0, vy = u.vy || 0, h = Math.hypot(vx, vy) > 5 ? Math.atan2(vy, vx) : Number.isFinite(u.rot) ? u.rot : 0, off = (u.r || 0) + (f ? f.r || 0 : 14) + K.besideGap;
  return { x: u.x + Math.sin(h) * off, y: u.y - Math.cos(h) * off, vx, vy, face: h }; // her left: the port side of her heading (the screen's y runs down)
}
function campFleetQSlotAt(C, who, i) { // who: 'hale' or 'pilot' (i: 0 or 1 of the two pilots); { x, y, vx, vy, face } or null
  if (!campFleetQOn(C) || !C.fq || C.fq.docked || !C.carrier) return null;
  const K = CAMPFLEETQFORM, m = C.fq.mode, c = C.carrier, f = campFleetQHale(C), put = (ref, fw, rt) => { const h = Number.isFinite(ref.rot) ? ref.rot : 0, ci = Math.cos(h), si = Math.sin(h); return { x: ref.x + ci * fw - si * rt, y: ref.y + si * fw + ci * rt, vx: ref.vx || 0, vy: ref.vy || 0, face: h }; };
  const side = i ? 1 : -1;
  if (m === 'go') { const r = (c.r || 0) + K.point, b = who === 'hale' ? campFleetQBeside(C) : null; if (b) return b; return who === 'hale' ? put(c, r, 0) : put(c, r - K.wingBack, side * K.wingSide); }
  if (m === 'with') { if (!f || who === 'hale') return null; return put(f, -(K.echBack * (1 + i * K.echStep)), K.echSide * (1 + i * K.echStep)); }
  if (m === 'defend') {
    let th = Number.isFinite(c.rot) ? c.rot : 0, bd = K.threat; C.ships.forEach(u => { if (u.team === 'alien' && u.hp > 0 && !u.docked) { const d = campDist(u, c); if (d < bd) { bd = d; th = Math.atan2(u.y - c.y, u.x - c.x); } } });
    const go = Math.hypot(c.vx || 0, c.vy || 0), st = C.fq; st.under = go > (st.under ? K.still : K.under);   // she is under way
    // UNDER WAY the screen is a V on her, noses the way she goes (Troy, 16 Dec 2026, playing: "the guard cruiser looks wierd .. the ships formation while the move bakwards or fwds": noses out, the two pilots flew beside her tail first). With a hostile near, or standing still, it is the screen, noses out.
    if (st.under && bd === K.threat) { const r = (c.r || 0) + K.point; return who === 'hale' ? put(c, r, 0) : put(c, r - K.wingBack, side * K.wingSide); }
    const a = who === 'hale' ? th : th + side * K.spread, R = (c.r || 0) + K.ring;
    return { x: c.x + Math.cos(a) * R, y: c.y + Math.sin(a) * R, vx: c.vx || 0, vy: c.vy || 0, face: a };
  }
  return null;
}
// the pilots' slot (src/campflight.js asks first): only while the thing they guard is what this order forms on (the cruiser for 1 and 3, Hale for 2)
function campFleetQSlotFor(C, u, P) {
  if (!campFleetQOn(C) || !C.fq || !P || !u || u.kind !== 'fighter') return null;
  const ref = C.fq.mode === 'with' ? campFleetQHale(C) : C.carrier; if (!ref || P !== ref) return null;
  // NOBODY IS FLOWN (a scene of the story: Hale is on his own, and one of the three): the first of them has Hale's place, the others theirs. They were places 0, 1 and 1: in the President's talk of Mission 1 Noor flew exactly under Pim and could not be seen
  const w = campFleetQPilots(C).sort((a, b) => (a.id < b.id ? -1 : 1)), all = !campFleetQHale(C) && w.length > 2, n = w.indexOf(u) - (all ? 1 : 0), i = Math.min(1, Math.max(0, n)), q = campFleetQSlotAt(C, all && n < 0 ? 'hale' : 'pilot', i);
  return q ? Object.assign(q, { fly: true, rank: i + 1, lead: false }) : null;
}

// Hale's way home: the stick is written for him, and ends when a key of the stick is pressed; true while it flies
// PAST HIS PLACE (card space-game-hale-overshoots-place, 16 Dec 2026; with ace flight only, src/aceflight.js): he cannot back up, so past a place that stands still he used to drift until the cruiser moved on. Now he curves round, nose first, and comes into it again. past: px ahead of the place;
// wait: s in which a place that moves comes up to him by itself (then he lets it); round: the share of thrust his flame shows; wide, back: px beside and behind it he comes round by; carrot: px ahead of him, on the line into it, he steers at; rate, pace: rad/s and px/s of it
// (the numbers of the way: ease: px/s short of the wished speed at which the thrust is full (under it a share); band: px/s under the wished speed that ask for no thrust; gain: the share of the way left he may close at each second
//  with no coast (as it was); coastK: with the coast, this share of the coast's own rate; run: the same share before the one brake; over: px/s over the line that pulls the brake; hold, holdOut, holdV: he is in his place inside hold px
//  and under holdV px/s (and stays so out to holdOut); holdGain, holdCap, holdRate: there his speed is the place's plus holdGain of the gap (at most holdCap px/s), closed at holdRate a second; nearMid: px inside the stop
//  distance he holds at beside a thing C or X sent him to; lead, dockLead: px/s he may still close at as he reaches his slot, the bay; boostOn, boostOff: px/s under which the boost starts on a long way, and at which it ends)
const CAMPFLEETQFLY = { ease: 80, band: 6, gain: 0.9, coastK: 0.92, run: 1.5, over: 30, hold: 70, holdOut: 130, holdV: 90, holdGain: 1.5, holdCap: 90, holdRate: 4, nearMid: 75, lead: 45, dockLead: 30, boostOn: 380, boostOff: 500, past: 45, wait: 2.5, round: 0.12, rate: 2.2, wide: 125, back: 40, carrot: 95, pace: 130 };
const campFleetQTurn = (err, wr, top) => Math.max(-1, Math.min(1, (Math.max(-2.5, Math.min(2.5, err * 1.5)) - wr) / (top > 0 ? top : 3.6) * 0.8)); // the turn key for a heading error and the turn he has already (rad/s): smooth, no swinging past
// `top`: how fast the ship he flies turns with the key full down (rad/s). Troy, 16 Dec 2026, of Hale guarding the President's ship: "hale's ship shivers, not sure why". It was 3.6 for every ship, and Hale's new ship turns at 4.9 (CAMP.hale): each
// tick's correction came out 1.09 times the one before it, the other way, so his nose never came to rest: 4.7 degrees left and right every tick, a side jet puffing on each side
const campFleetQTurnTop = (C, f) => (typeof m1storyHaleShip === 'function' && CAMP.hale && m1storyHaleShip(C, f) ? CAMP.hale.turn : CAMP.cockpit.turn) || 3.6; // (as campCockpitStep picks it)
function campFleetQHome(C, dt) {
  const S = C.fq, f = campFleetQHale(C); if (!S.home || !f) return false;
  const I = C.cockpit.input; let now = JSON.stringify(CAMPFLEETQ.keys.map(k => I[k] || 0));
  if (S.home === 'dock' && now !== S.wrote && typeof campDock0Held === 'function') { campDock0Held(C, I, S.wrote === ''); now = JSON.stringify(CAMPFLEETQ.keys.map(k => I[k] || 0)); } // one button docking (src/campdock0.js): a key he was holding as the dock began is not read until he lets it go
  if (S.wrote !== '' && now !== S.wrote && CAMPFLEETQKEYS(I)) { const au = S.home === 'auto'; S.home = ''; S.wrote = ''; if (!au) C.events.push({ type: 'fqhome', stage: 'end' }); return false; } // a key: the stick is his again
  if (S.wrote === '' && CAMPFLEETQKEYS(I)) { S.home = ''; return false; }
  if (S.wrote === '') S.fly = null; const K = CAMPFLEETQFLY, Y = S.fly || (S.fly = { ph: 'run', brk: false, bo: false, hold: false, round: 0 }), wrote = () => { S.wrote = JSON.stringify(CAMPFLEETQ.keys.map(x => I[x] || 0)); return true; }, cl01 = x => Math.max(0, Math.min(1, x)); // (a new order or a new flight starts the way's own memory again)
  const sl = S.home === 'dock' || S.home === 'near' ? null : campFleetQSlotAt(C, 'hale', 0); // (home 'auto': a click attack that is over, src/campclickord.js: his place of the order that stands, or beside the cruiser when it gives him none)
  const nt = S.home === 'auto' && !sl ? C.carrier : S.home === 'near' ? (S.near && C.by[S.near] && C.by[S.near].hp > 0 && !C.by[S.near].docked ? C.by[S.near] : C.carrier) : null; // (L: the picked target, else the cruiser)
  const k = sl, c = nt || (k ? { x: k.x, y: k.y, vx: k.vx, vy: k.vy, r: 0 } : C.carrier), d = campDist(f, c), stop = S.home === 'dock' ? CAMP.bay.dockAt : nt ? 170 + (nt.r || 0) + (f.r || 0) : k ? 30 : (+CAMP.nav.stopFriend || 120) + (C.carrier.r || 0) + (f.r || 0) + 60; // (his slot in the formation of the order; the cruiser itself when there is none)
  if (S.home === 'dock' && d < CAMP.bay.dockAt) return (typeof campDock0Land === 'function' && campDock0Land(C, f)) || campFleetQDocked(C, f); // (he lands on the flight deck, whoever sent him, src/campdock0.js; with that switched off it is the bay)
  const rx = f.vx - (c.vx || 0), ry = f.vy - (c.vy || 0), v = Math.hypot(rx, ry); // his speed relative to the cruiser
  // the settle's turn: the wish is one and a half times the error a second, within the ship's turn rate (about 3.6 rad/s), less what it turns already
  const wr = campAimWrap(f.rot - (S.fr == null ? f.rot : S.fr)) / Math.max(dt, 1e-3); S.fr = f.rot; // how fast his nose is turning now (rad/s): the settle brakes the turn so the nose does not swing past
  const coast = typeof campCoastKeep === 'function' ? -Math.log(campCoastKeep(C, 1)) : 0, gC = coast > 0.2 ? Math.min(K.gain, K.coastK * coast) : K.gain; // the share of the room a second he may still close at: where the engine-off coast slows him (lab and lane), a little under the coast's own rate, so the coast alone brings him down the last of the way and the brake is one pull, not taps
  // IN HIS PLACE (card space-game-q1-smooth-follow; Troy, 12 Dec 2026: "it isnt a smooth follow like his fighters.. its bursts.. like he is hitting the gas.. waiting.. then hitting it again"): the engine used to be let go in the slot, the coast bled his speed, he fell out
  // of the back of it and a full tap of thrust put him back, three times a second. Now, in his slot (or beside the thing C or X sent him to), he flies as the wingmen do (campStation) and as the cruiser beside the transport does (campFleetQDrive):
  // his velocity eases to the place's own plus a share of the gap, the engine still, no key written on and off.
  const spot = k ? d : Math.abs(d - stop + K.nearMid);
  if ((k || nt || S.home === 'near') && (Y.hold ? spot < K.holdOut : spot < K.hold && v < K.holdV) && S.home !== 'dock') {
    Y.hold = true; Y.brk = false; Y.bo = false; if (C.cockpit) C.cockpit.settle = false; // (the launch's settle would stop him dead: the autopilot's hand is a hand)
    const to = k ? d : d - stop + K.nearMid, g = Math.max(-K.holdCap, Math.min(K.holdCap, to * K.holdGain)), ux = d > 1e-6 ? (c.x - f.x) / d : 0, uy = d > 1e-6 ? (c.y - f.y) / d : 0, kk = Math.min(1, K.holdRate * dt);
    f.vx += ((c.vx || 0) + ux * g - f.vx) * kk; f.vy += ((c.vy || 0) + uy * g - f.vy) * kk;
    const fe = k ? campAimWrap(k.face - f.rot) : campAimWrap(Math.atan2(c.y - f.y, c.x - f.x) - f.rot), still = Math.abs(fe) <= 0.1 && Math.abs(wr) <= 0.25; // the nose settles on the formation's heading (or on the thing he holds beside)
    I.thrust = 0; I.brake = false; I.boost = false; I.strafe = 0; I.fire = false; I.reverse = false; I.turn = still ? 0 : campFleetQTurn(fe, wr, campFleetQTurnTop(C, f));
    if (campFleetQDefend(C, f, I, wr)) return wrote(); // a hostile in his reach: he turns to it and fires from his place (below), and the stick is not handed back while he does
    if (S.home === 'defend' && still && d <= stop && v < 15) { S.home = ''; S.wrote = ''; I.turn = 0; return false; } // order 3 gives him the stick once he is in his slot (order 1 keeps him there until a key)
    return wrote();
  }
  Y.hold = false;
  if (!k && !nt && d <= stop && v < 40 && S.home === 'defend') { S.home = ''; S.wrote = ''; return false; } // there: the stick is his again (order 1 keeps him with the cruiser until a key)
  if (k && S.home !== 'dock' && typeof campAceOn === 'function' && campAceOn()) { // past his place, and it is not coming: round, nose first
    const cf = Math.cos(k.face), sf = Math.sin(k.face), past = (f.x - k.x) * cf + (f.y - k.y) * sf; // px he is ahead of it, along its heading
    if (!Y.round && d < 420 && past > K.past && past > ((k.vx || 0) * cf + (k.vy || 0) * sf) * K.wait && rx * (k.x - f.x) + ry * (k.y - f.y) < K.lead * d) { const lat = -(f.x - k.x) * sf + (f.y - k.y) * cf; Y.round = 1; Y.brk = false; Y.side = Math.abs(lat) > 25 ? Math.sign(lat) : campAimWrap(f.rot - k.face) < 0 ? -1 : 1; }
    if (Y.round) { // a racetrack: back beside his place, and round into it from behind
      const lat = -(f.x - k.x) * sf + (f.y - k.y) * cf, W = K.wide * Y.side; if (Y.round === 1 && past < -K.back) Y.round = 2;
      const ax = Y.round === 1 ? -K.back - 60 : Math.min(0, past + K.carrot), ay = Y.round === 1 ? W : 0, err = campAimWrap(Math.atan2(k.y + sf * ax + cf * ay - f.y, k.x + cf * ax - sf * ay - f.x) - f.rot), fe = Math.abs(campAimWrap(k.face - f.rot));
      if (Y.round === 2 && fe < 0.5 && Math.abs(lat) < 45) Y.round = 0; else {
        const sp = Math.max(60, Math.min(K.pace, v + 260 * dt)), e = Math.min(1, 5 * dt); f.vx += ((k.vx || 0) + Math.cos(f.rot) * sp - f.vx) * e; f.vy += ((k.vy || 0) + Math.sin(f.rot) * sp - f.vy) * e; // (his path is where his nose points, as in his place his speed is the place's)
        I.fire = false; I.strafe = 0; I.reverse = false; I.boost = false; Y.bo = false; I.brake = false; I.thrust = K.round; I.turn = Math.max(-K.rate, Math.min(K.rate, err * 1.6)) / 3.6; return wrote();
      }
    }
  } else Y.round = 0;
  if (k && d < 420 && S.home !== 'dock') { // NEAR THE SLOT (card space-game-m1-rapid-loop, Troy: Hale wiggled left and right getting centred): the nose turns to the formation's heading, and the last of the way is STRAFED and thrust in the slot's own frame, as a pilot would
    const fe = campAimWrap(k.face - f.rot); I.turn = campFleetQTurn(fe, wr, campFleetQTurnTop(C, f)); I.fire = false; I.reverse = false; I.boost = false; I.thrust = 0; I.brake = false; I.strafe = 0; Y.bo = false;
    const cl = d > 1 ? (rx * (k.x - f.x) + ry * (k.y - f.y)) / d : 0, lim = gC * d + K.lead; // how fast he closes on the slot, and how fast he may for the way left (lead: he comes into his place still moving, and is eased to a stop there)
    Y.brk = Y.brk ? cl > lim : cl > lim + K.over; // too fast for the way left: ONE pull of the brake down to that speed (it slows him whichever way the nose points), then the coast and a little thrust
    if (Y.brk) I.brake = true;
    else if (Math.abs(fe) < 0.5) {
      const ca = Math.cos(f.rot), sa = Math.sin(f.rot), ex = k.x - f.x, ey = k.y - f.y, fwd = ex * ca + ey * sa, lat = -ex * sa + ey * ca, vf = rx * ca + ry * sa, vl = -rx * sa + ry * ca;
      const wf = Math.max(0, Math.min(900, gC * fwd + K.lead)), wl = Math.max(-110, Math.min(110, lat * 1.5));
      if (Math.abs(lat) > 5 || Math.abs(vl) > 15) I.strafe = Math.max(-1, Math.min(1, (wl - vl) / 70));
      I.thrust = cl01((wf - K.band - vf) / K.ease); // (he cannot back up: the speed he wants is never behind him, and the closing speed falls with the way left) the thrust is a SHARE, as much as the speed he is short of: it eases off, it is not a key tapped
    }
    return wrote();
  }
  const rw = typeof campRockSteerTo === 'function' ? campRockSteerTo(C, f, c) : c; // (round a rock that lies across his way: src/camprocksteer.js; the speed and the braking are still for the way to the place itself)
  const want = Math.atan2(rw.y - f.y, rw.x - f.x), err = campAimWrap(want - f.rot), room = Math.max(0, d - stop), g = nt ? Math.min(0.35, gC) : gC; // (to a thing he is to hold close to he slows from further out)
  I.fire = false; I.strafe = rw.round ? Math.max(-1, Math.min(1, (-(rw.x - f.x) * Math.sin(f.rot) + (rw.y - f.y) * Math.cos(f.rot)) / 60)) : 0; I.reverse = false; // (round a rock: he slides clear of it as well as turning)
  const cl = d > 1 ? (rx * (c.x - f.x) + ry * (c.y - f.y)) / d : 0; // how fast he closes on it (negative: it is getting away): a target that runs from him is chased, not braked for
  // the way there: full thrust while there is room to stop in (the run), then ONE pull of the brake down to the speed the way left allows, then the coast with a share of thrust under it. (It was thrust 1 or the brake, turn about each frame at the line.)
  if (Y.ph === 'run' && cl > K.run * room) { Y.ph = 'arrive'; Y.brk = true; }
  const lead = S.home === 'dock' ? K.dockLead : k ? K.lead : 0; // (the bay is flown INTO, not up to)
  if (Y.ph === 'arrive') Y.brk = Y.brk ? cl > g * room + lead : cl > g * room + lead + K.over;
  if (Y.brk || (room <= 0 && v > 20) || (nt && cl < -60 && v > 80)) { I.thrust = 0; I.brake = true; I.boost = false; Y.bo = false; I.turn = nt ? campFleetQTurn(err, wr, campFleetQTurnTop(C, f)) : 0; } // too fast for the room, or (L) flying past or away from the thing he is to hold close to: brake, and come round
  else {
    const lim = Math.min(900, (Y.ph === 'run' ? K.run : g) * room + lead);
    I.brake = false; I.turn = Math.abs(err) > 0.6 && Math.abs(wr) < 2.5 ? Math.sign(err) : campFleetQTurn(err, wr, campFleetQTurnTop(C, f)); I.thrust = Math.abs(err) < 0.7 && (room > 0 || S.home === 'dock') ? cl01((lim - K.band - cl) / K.ease) : 0;
    Y.bo = d > 1800 && Math.abs(err) < 0.3 && v < (Y.bo ? K.boostOff : K.boostOn) && I.thrust >= 1; I.boost = Y.bo; // the boost is one push up to speed at the start of a long way, not on and off about a line
  }
  return wrote();
}
// HALE DEFENDS HIMSELF WHILE THE FLEET CODE FLIES HIM (Troy's status page, 12 Dec 2026 evening; seen that afternoon: under Q 1 beside the transport skiffs came within 137 px, his shield went to 0 and his hull from 216 to 199,
// and he never fired). In his place (the hold above: his slot of the order, or beside the thing C or X sent him to) he now does what a pilot HOLDING a point does (campWingAI, the order 'hold': "turn to what is in range and
// fire"): the nearest hostile within the fighter's gun range and 40 px is turned to, and the pilots' own gun (campWingFire: its range, its aim, its gaps, its damage) fires when the nose is on it. He does NOT leave his place:
// his speed is still eased to the place's own, only the nose turns, by the autopilot's own smooth turn (no key is tapped). With no hostile in reach the nose goes back to the formation's heading. The stick is as it was:
// any flight key takes it at once. No new pilot was written. Only where the fleet orders are on (lab and lane pages), so no bot table or pinned fight can move.
// Switch: CAMP.flags.haledefend (on), the address ?haledefend=0. Off: he holds his place and never fires, as before.
function campFleetQDefendOn() { let on = typeof campFlag === 'function' && campFlag('haledefend'); try { if (on && typeof location === 'object' && location && /[?&]haledefend=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || ''))) on = false; } catch (e) { /* no address */ } return on; }
function campFleetQDefend(C, f, I, wr) { // true while a hostile is in his reach (the stick's turn is written for it, and a shot is fired when it may be)
  if (!campFleetQDefendOn() || !f || typeof campWingFire !== 'function' || typeof campFoes !== 'function') return false;
  const k = CAMP[f.kind]; if (!k || !(k.range > 0)) return false;
  const fo = campNearest(campFoes(C), f, k.range + 40); if (!fo) return false;
  const face = Math.atan2(fo.y - f.y, fo.x - f.x);
  I.turn = campFleetQTurn(campAimWrap(face - f.rot), wr, campFleetQTurnTop(C, f));
  campWingFire(C, f, k, fo, campDist(f, fo), face, true);
  return true;
}
function CAMPFLEETQKEYS(I) { return CAMPFLEETQ.keys.some(k => !!I[k]); }

// C and X (card space-game-m1-rapid-loop note 4; Troy, 7 Dec 2026: "C = fly to the cruiser (no more swapping pilots), X = fly to the picked target; no docking"): Hale alone flies to the cruiser (C) or the target he has picked (X, a hostile or a friend) and holds close to it; the cruiser and the pilots keep what they were doing; any flight key takes the stick back
function campFleetQHaleTo(C, what) {
  if (!campFleetQOn(C)) return false; const S = campFleetQState(C), f = campFleetQHale(C); if (!f || S.docked) return false;
  const t = what === 'target' ? ((C.tgt && C.by[C.tgt] && C.by[C.tgt].hp > 0 && !C.by[C.tgt].docked && C.by[C.tgt]) || (C.fsel && C.by[C.fsel] && C.by[C.fsel].hp > 0 && !C.by[C.fsel].docked && C.by[C.fsel]) || null) : null;
  if (what === 'target' && !t) return false;
  S.home = 'near'; S.near = t ? t.id : ''; S.wrote = ''; C.events.push({ type: 'fqhome', stage: 'near' }); return true;
}
// docking: Hale goes into the bay (the stick goes back to the cruiser, which stays on autopilot), everything refills while he is aboard
function campFleetQDocked(C, f) {
  const S = C.fq; S.docked = true; S.since = C.t; S.home = ''; S.wrote = '';
  if (typeof campCockpitGive === 'function') campCockpitGive(C, 'hand');
  f.hp = 0; f.docked = true; f.run = null; f.cockpit = false; C.bay.fighters++; C.events.push({ type: 'dock', id: f.id }); C.events.push({ type: 'fqdock', stage: 'in' });
  S.haleKind = f.kind; S.haleSquad = f.squad || ''; S.haleId = f.id; S.haleOrder = null;
  return true;
}
function campFleetQLaunch(C, alone) { // any key of the stick while docked: Hale is out at once (no queue, no delay), whole, with the stick
  if (typeof campGrounded === 'function' && campGrounded(C)) return false; // no fighters left for him (src/camphurt.js)
  const S = C.fq; S.docked = false; C.nextLaunch = 0;
  const k = S.haleKind || 'fighter'; let u = S.haleId && C.by && C.by[S.haleId] && C.by[S.haleId].docked ? C.by[S.haleId] : null;
  const before = new Set(C.ships.map(x => x.id));
  const o = typeof campLaunch === 'function' ? campLaunch(C, u ? u.kind : k, { type: 'guard', at: { kind: 'carrier' } }, S.haleSquad || undefined) : null;
  if (!o) return false; if (u) { C.ships = C.ships.filter(x => x !== u); delete C.by[u.id]; } if (C.bay.fighters > 0) C.bay.fighters--;
  if (typeof campCockpitTake === 'function') campCockpitTake(C, o.id);
  C.events.push({ type: 'fqdock', stage: 'out' });
  if (alone) return true; // (the crew raises him by itself, src/campdock0.js: nobody else leaves, and the dock order stands)
  if (S.mode === 'dock') { S.mode = 'go'; S.nextOrders = 0; } // the dock order is over: its upkeep (recall) must not call them in again
  if (typeof campWingOrder === 'function' && (C.bay.fighters | 0) > 0) campWingOrder(C, 'all', 'guard', null, 'key'); // the rest of the wing leaves the bay too, guarding the cruiser
  return true;
}
// an order that sends the fleet out: aboard, Hale leaves by the lift and the flight deck (src/campdock0.js campDock0Go); with that switched off he is out of the bay at once
function campFleetQOut(C) { if (typeof campDock0Go === 'function' && campDock0Go(C)) return; if (C.fq.docked) campFleetQLaunch(C); }
function campFleetQRefill(C, dt) { // docked: the cruiser's shield and hull, and Hale's pulses, fill by themselves in fqRefill seconds
  const c = C.carrier, secs = Math.max(0.5, campFqNum('fqRefill', 4)), k = Math.min(1, dt / secs);
  if (c.hp < c.maxHp) c.hp = Math.min(c.maxHp, c.hp + c.maxHp * k);
  const mx = typeof campShieldMax === 'function' ? campShieldMax(C) : C.shield; if (C.shield < mx) C.shield = Math.min(mx, C.shield + mx * k);
  if (typeof campZvRefill === 'function' && C.cockpit == null && C.fq.pulse !== C.t) { C.fq.pulse = C.t; if (C.cockpit) campZvRefill(C); }
}

function campFleetQDo(C, mode, how, dry) {
  if (!C || C.result) return campNo('over'); if (CAMPFLEETQ.modes.indexOf(mode) < 0) return campNo('what');
  const S = campFleetQState(C), f = campFleetQHale(C), bay = !!S.docked;
  if (!dry && typeof campNumWordDrop === 'function') campNumWordDrop(C); // an order of the Q list is the player's new word: a number key's order no longer holds (src/campnumkeys.js)
  if (!dry && f && S.wrote !== '' && C.cockpit) { const I = C.cockpit.input; if (I) { I.turn = 0; I.thrust = 0; I.brake = false; I.boost = false; } S.wrote = ''; } // a new order ends the autopilot's writing of his stick (it would hold the last keys it wrote until a new frame of keys)
  if (mode === 'go') {
    const r = campNavCheck(C, 'the objective'), f0 = campNavFind(C, 'the objective');
    if (!r.ok && f0 && f0.row && f0.row.moving && C.nav == null) { // the goal is a ship that MOVES (the freighter) and the cruiser is already beside her: Fly to the goal is to keep with her, not "you are there"
      if (dry) return { ok: true, say: '' }; campNavGo(C, f0.row, false); S.mode = 'go'; S.wrote = ''; campFleetQOut(C); campFleetQSetOrders(C, { type: 'guard', at: { kind: 'carrier' } }); S.home = campFleetQHale(C) ? 'go' : ''; return { ok: true, say: 'Keeping with ' + f0.row.name };
    }
    if (!r.ok || !r.row) return r; if (dry) return { ok: true, say: '' };
    const auto = campNavAuto(C, Math.hypot(r.row.x - C.carrier.x, r.row.y - C.carrier.y)), g = campNavFly(C, r.row, !!r.fast || auto, how || 'key'); if (!g.ok) return g;
    if (C.nav) C.nav.auto = auto; S.mode = 'go'; S.home = campFleetQHale(C) ? 'go' : ''; S.wrote = ''; campFleetQOut(C); campFleetQSetOrders(C, { type: 'guard', at: { kind: 'carrier' } }); if (campFleetQHale(C)) S.home = 'go'; return { ok: true, say: auto ? uiText('camp.nav.gofast', { name: r.row.name }) : g.say || r.say };
  }
  if (dry) return { ok: true, say: '' };
  if (mode !== 'dock') campFleetQOut(C); // an order out of the bay launches everyone, Hale first
  if (mode === 'with') { S.mode = 'with'; S.home = ''; S.wrote = ''; S.nextOrders = 0; S.force = true; if (f) campCockpitCome(C, how || 'key'); return { ok: true, say: 'With me: the fleet follows Hale' }; }
  if (mode === 'defend') { S.mode = 'defend'; C.nav = null; campFleetQSetOrders(C, { type: 'guard', at: { kind: 'carrier' } }); S.home = f ? 'defend' : ''; S.wrote = ''; return { ok: true, say: 'Defend the cruiser: Hale is flying home' }; }
  if (mode === 'dock') {
    S.mode = 'dock'; S.force = true; C.nav = typeof campDockSlowTrip === 'function' ? campDockSlowTrip(C) : null; /* (she slows for them and keeps her trip: src/campdockslow.js; off: the trip is over) */ campFleetQSetOrders(C, { type: 'recall' }); S.home = f ? 'dock' : ''; S.wrote = '';
    if (!f && !bay) return { ok: true, say: 'Dock: the pilots are coming home' }; return { ok: true, say: 'Dock: everyone is coming home' };
  }
  return campNo('what');
}

function campFleetQBefore(C, dt) {
  if (!campFleetQOn(C)) return; const S = campFleetQState(C), I = C.input;
  const now = JSON.stringify(CAMPFLEETQ.keys.map(k => I[k] || 0));
  if (S.docked && !C.cockpit && !(typeof campDock0Holds === 'function' && campDock0Holds(C)) && (I.fire || (CAMPFLEETQKEYS(I) && now !== S.ap))) campFleetQLaunch(C); // a key of the stick launches Hale: the quick way back into the action (with key 0's checks on, src/campdock0.js, the checks launch him and a flight key does not) (what the AUTOPILOT left in the stick last tick, S.ap, is not a key)
  if (C.dockslow && C.dockslow.on) { let a = []; try { a = JSON.parse(S.ap || '[]'); } catch (e) { a = []; } if (CAMPFLEETQ.keys.some((k, i) => k !== 'fire' && I[k] && I[k] !== a[i])) campDockSlowHand(C); } // his hand on her while she slows for a fighter (src/campdockslow.js)
  if (typeof campGrounded === 'function' && campGrounded(C)) return; // NO FIGHTERS LEFT (src/camphurt.js; Troy, 20 Dec 2026: "fight from cruiser"): the cruiser is his to fly by hand for the rest of the mission (the scene's arrows end the autopilot's trip, as they always did for a cruiser he flies; a Q order starts one again)
  CAMPFLEETQ.keys.forEach(k => { if (k !== 'fire' && (typeof I[k] === 'number' || typeof I[k] === 'boolean')) I[k] = typeof I[k] === 'boolean' ? false : 0; }); // the cruiser is never hand-flown: the autopilot (campNavDrive, next) is the only thing that writes its stick
}
// SHOT DOWN, AND BACK (16 Dec 2026, found playing Missions 1 and 2 overnight): his pod goes home and 20 s later his fighter is out again, mended (src/campcockpit.js campCockpitEject). C used to take the stick again, but with the fleet orders on C is "fly to the
// cruiser", so nothing gave it back: he flew as a third pilot of the wing and the player had no ship for the rest of the mission. You fly only Hale here, so the stick is his again as soon as he is out (after a cinematic, when it is over). Under a
// Dock order he flies home with it
function campFleetQPodBack(C) {
  if (typeof campGrounded === 'function' && campGrounded(C)) { C.podBack = ''; return false; } // no fighters left for him (src/camphurt.js)
  const sq = C.podBack; if (!sq || C.t < (C.podUntil || 0) || C.result || (C.m1 && C.m1.act) || (C.m1cine && C.m1cine.on)) return false; if (C.cockpit || C.fq.docked) { C.podBack = ''; return false; }
  const u = C.ships.find(x => x.team === 'earth' && x.kind === 'fighter' && x.squad === sq && x.hp > 0 && !x.docked);
  if (u) { if (!campCockpitTake(C, u.id)) return false; C.podBack = ''; if (C.fq.mode === 'dock') { C.fq.home = 'dock'; C.fq.wrote = ''; } return true; }
  return false;
}
function campFleetQStep(C, dt) {
  if (!campFleetQOn(C)) return; const S = campFleetQState(C); if (C.podBack) campFleetQPodBack(C); const f = campFleetQHale(C), c = C.carrier;
  if (S.mode === 'with' && C.t >= S.nextOrders) { // the fleet keeps with Hale: the pilots guard him, or go for the target he has picked
    S.nextOrders = C.t + 600; const t = f && C.tgt && C.by[C.tgt] && C.by[C.tgt].team === 'alien' && C.by[C.tgt].hp > 0 ? C.by[C.tgt] : null;
    campFleetQSetOrders(C, t ? { type: 'attack', target: t.id } : f ? { type: 'guard', at: { kind: 'ship', id: f.id } } : { type: 'guard', at: { kind: 'carrier' } }, !S.force); S.force = false;
    if (f && !(C.nav && C.nav.on) && campDist(f, c) > 700) campCockpitCome(C, 'key');
  }
  if (S.mode === 'dock' && C.t >= S.nextOrders) { S.nextOrders = C.t + 600; campFleetQSetOrders(C, { type: 'recall' }, !S.force); S.force = false; }
  if (C.missiles > 0 && C.t >= (C.nextRocket || 0) && C.t >= (S.mAt || 0) && c.hp > 0 && !C.result) { // THE CRUISER FIRES ITS MISSILES BY ITSELF at the big enemies in its reach (card space-game-m1-rapid-loop note 3; Troy, 7 Dec 2026), from the cruiser, whoever flies
    S.mAt = C.t + 1000; const tg = typeof campMissileTarget === 'function' ? campMissileTarget(C, c) : null;
    if (tg && typeof campFire === 'function') { C.fqFire = true; try { if (campFire(C, tg)) C.orders.missiles = (C.orders.missiles || 0) + 1; } finally { C.fqFire = false; } }
  }
  if (!(typeof campDock0OnPad === 'function' && campDock0OnPad(C))) campFleetQHome(C, dt); // (on the flight deck or the lift no order flies him: src/campdock0.js)
  S.ap = JSON.stringify(CAMPFLEETQ.keys.map(k => C.input[k] || 0)); // what the autopilot has just set on the cruiser's stick (the next tick's Before knows it from a key)
  if (S.docked || (S.mode === 'dock' && typeof campDock0OnPad === 'function' && campDock0OnPad(C)) || (typeof campDock0Refills === 'function' && campDock0Refills(C))) { campFleetQRefill(C, dt); if (C.nav && C.nav.on && !C.nav.fast && !C.nav.kept && typeof campNavBurn === 'function') { C.nav.fast = true; C.nav.burn = campNavBurn(Math.hypot(C.nav.x - c.x, C.nav.y - c.y), true); } } // docked, a spot picked on the map is flown in a burn (order 4 with Hale on the flight deck is docked too: the cruiser's part of it is as it was)
}
function campFleetQHurt(C, dmg) { // what the cruiser takes of a hit: a fraction (fqTough); the screen says CRUISER UNDER ATTACK at the first hit and again every five seconds it goes on
  if (!campFleetQOn(C)) return dmg; const S = campFleetQState(C);
  if (dmg > 0 && C.t - S.warnAt > 5000) { S.warnAt = C.t; C.events.push({ type: 'fqwarn' }); }
  return dmg * Math.max(0.02, Math.min(1, campFqNum('fqTough', 0.25)));
}

const campFleetQNoMe = () => campFleetQAddr() || CAMPFLEETQ.noMe === true; // (the E list leaves ME out on a lab lane address: camptarget.js campFriMeOn asks)
function campFleetQDoing(C, u) { // what a ship of yours is doing
  if (!u) return ''; const name = id => { const x = C.by && C.by[id]; return x ? ((typeof campPilotName === 'function' && campPilotName(x)) || (typeof campNavUnitName === 'function' ? campNavUnitName(x) : x.id)) : 'a ship'; }; // (a pilot by his name: "guarding Pim", not "Fighter 7")
  if (u.repair) return 'flying home to be mended';
  const o = u.order; if (!o) return u.kind === 'carrier' ? 'on autopilot' : u.cord === 'hold' ? 'holding' : 'under way';
  if (o.type === 'guard') { const at = o.at || { kind: 'carrier' }; return 'guarding ' + (at.kind === 'carrier' ? 'the cruiser' : at.kind === 'place' ? 'a place' : name(at.id)); }
  if (o.type === 'attack') return o.target && C.by && C.by[o.target] && C.by[o.target].hp > 0 ? 'attacking ' + name(o.target) : 'attacking hostiles';
  if (o.type === 'recall') return 'heading home';
  if (o.type === 'escort') return 'escorting ' + name(o.target);
  if (o.type === 'mine') return 'mining';
  if (o.type === 'hold') return 'holding here';
  return o.type;
}
function campFleetQPick(C) { // the ship the top-left panel shows: the E pick (a ship you protect, or the cruiser), else the W pilot; null when nothing is picked
  if (!campFleetQOn(C)) return null; let name = '', u = null, cruiser = false, hale = false; // hale: the one he flies is picked (W 3, src/camphalepick.js): what he does is the click orders' line (you have the stick, attacking ...)
  const fr = C.fsel && typeof campFriNumbered === 'function' ? campFriNumbered(C).find(e => e.id === C.fsel && e.alive && e.unit) : null;
  if (fr) { name = fr.name; u = fr.unit; cruiser = !!fr.cruiser || u === C.carrier; }
  else { const w = typeof campSelNow === 'function' ? campSelNow(C) : null; if (w && w.kind === 'pilot' && w.unit && w.unit.hp > 0) { name = w.label || (typeof campSelLabel === 'function' ? campSelLabel(w.id) : '') || w.name; u = w.unit; hale = !!w.hale; } }
  if (!u) return null;
  const hull = u.maxHp > 0 ? Math.max(0, Math.min(1, u.hp / u.maxHp)) : 0, mx = cruiser && typeof campShieldMax === 'function' ? campShieldMax(C) : 0;
  return { name, doing: cruiser ? 'on autopilot' : hale ? campRClickDoing(C, { who: 'hale', unit: u }) : campFleetQDoing(C, u), hull, hullN: Math.round(u.hp), shield: mx > 0 ? Math.max(0, Math.min(1, C.shield / mx)) : typeof campFShieldOn === 'function' && campFShieldOn(C, u) ? campFShieldFrac(u) : null }; // (a wing fighter's own small shield, lab and lane: src/campfshield.js)
}

// the lab / lane address swaps the Q list's rows for the four, and takes Wedge (Hale) out of the W pick (the node suites have no address, so they keep the old lists; a test passes force)
function campFleetQInstall(force) {
  try {
    if (!(force === true || campFleetQAddr()) || typeof CAMP_PANELS !== 'object' || !CAMP_PANELS || !Array.isArray(CAMP_PANELS.panels)) return false;
    const p = CAMP_PANELS.panels.find(x => x.id === 'cruiser'); if (p) p.rows = campFleetQRows();
    const w = CAMP_PANELS.panels.find(x => x.id === 'fleet'); if (w) w.rows = w.rows.filter(r => r.id !== 'whowedge'); // W 1 is Noor, W 2 is Pim: Hale (the first pilot) is the one you fly; src/camphalepick.js puts him back as W 3 (CAMP.flags.halepick)
    if (force === true) CAMPFLEETQ.noMe = true;
    return true;
  } catch (e) { return false; /* the old lists stay */ }
}
campFleetQInstall(false);

// a trip to a ship that MOVES (the freighter): near it the autopilot's station-keeping flips between chasing and holding and the cruiser spins round it; here the cruiser FOLLOWS her: far off it is the autopilot's run, then a smooth approach on her heading, then (inside two stop distances) cruise control: her speed, her heading, the gap held
function campFleetQDrive(C, dt) {
  if (!campFleetQOn(C)) return; const N = C.nav; if (!N || !N.on || !N.moving || C.result || typeof campNavTarget !== 'function') return;
  if (typeof m1storyQ1Guard === 'function' && m1storyQ1Guard(C)) return; // mission 1.1, hostiles near the transport: the story's keeper puts the cruiser between them and her, as it does with no order (src/m1story.js)
  const c = C.carrier, t = campNavTarget(C, N); if (!t) return;
  const K = CAMP.nav, stop = campNavStop(N.kind, t), dx = t.x - c.x, dy = t.y - c.y, dist = Math.hypot(dx, dy) || 1;
  if (dist > stop * 3) return; // far off: the autopilot's own run at it
  const tvx = t.vx || 0, tvy = t.vy || 0, inp = C.input, tv = Math.hypot(tvx, tvy), h = tv > 5 ? Math.atan2(tvy, tvx) : c.rot;
  if (dist <= stop * 2.2) { // arrived: the cruiser settles beside her like a ship on cruise control, the engines still
    const g0 = Math.max(-25, Math.min(40, (dist - stop) * 0.3)), k0 = Math.min(1, 1.5 * dt);
    c.vx += (tvx + dx / dist * g0 - c.vx) * k0; c.vy += (tvy + dy / dist * g0 - c.vy) * k0;
    inp.turn = Math.max(-1, Math.min(1, campWrap(h - c.rot) * K.steer * 0.6)); inp.thrust = 0; inp.brake = false; return;
  }
  const g = Math.max(-40, Math.min(60, (dist - stop) * 0.35)), vdx = tvx + dx / dist * g, vdy = tvy + dy / dist * g, vd = Math.hypot(vdx, vdy), want = vdx * Math.cos(h) + vdy * Math.sin(h); // want: the speed along her heading the gap asks for
  const heading = want > 10 && vd > 8 ? Math.atan2(vdy, vdx) : h, speedWant = Math.max(0, want), diff = campWrap(heading - c.rot), along = c.vx * Math.cos(heading) + c.vy * Math.sin(heading); // never turn about to chase: past her, the nose stays on her heading and the cruiser slows
  inp.turn = Math.max(-1, Math.min(1, diff * K.steer * 0.6)); inp.thrust = Math.abs(diff) < K.align && along < speedWant - 6 ? 1 : 0; inp.brake = along > speedWant + 12;
}
