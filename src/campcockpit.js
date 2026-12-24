// ---------- Taking the stick of a pilot's fighter (card space-game-fly-fighter-l1; Troy, 26 Nov 2026: "I love how the Long Haul ship flies": fly a pilot's fighter with the Wren's feel and leave the cruiser heavy) ----------
// The C key takes the stick of a pilot's fighter and hands it back. While he holds it the arrows, Space and Shift fly THAT fighter (the Wren's flight numbers, the pilot's own guns: CAMP.cockpit) and the camera is on it; the
// cruiser keeps flying its last order (the autopilot, or coasting to a stop) and its turrets fire by themselves (CAMP.cockpit.turrets). W, E, Enter, Q, Z and R work as always (they address the cruiser, the other pilots and
// the ships you protect: the fighter he flies is left out of "the pilots"). Behind CAMP.flags.cockpit, ON for every player since card space-game-cockpit-default-on (the address ?cockpit=0 is the tests' way back): with it off nothing here runs and the C key does nothing.
// No Phaser here: tests/campcockpit.mjs runs it in Node. The scene writes C.cockpit.input from the keys (src/campaignscene.js); a bot sets the same five fields.
//   C.cockpit                null, or { id (the fighter), k (the hull multiplier it was taken with), input: { turn (-1 to 1), thrust (0 to 1), brake, boost, fire }, boost: { en, locked, on, until, th, flare, fx } (the store and its
//                            look: the same fields as the cruiser's C.boost, src/campboost.js), vmax (the top speed now, px/s), nextShot (ms), since (ms) }
//   campCockpitOn()          is the switch on (CAMP.flags.cockpit, or ?cockpit=1 in the address; ?cockpit=0 is off whatever the flag says)
//   campCockpitTake(C, id)   take the stick of fighter `id`; with no id the one the W pick names (a pilot), else Red 1 (Wedge), else any fighter that is out. true when it is taken (a second take hands the first back)
//   campCockpitGive(C, why)  hand it back: why 'hand' (the key), 'dead' (the fighter was lost), 'result' (the mission ended). The pilot's own flying carries on from where he is
//   campCockpitStep(C, dt)   once a tick, from campTick right after the cruiser: the fighter's own flight (the Wren's: thrust only while the key is down, the boost store, the drag), its guns, and the hand-back if it was lost
//   campEye(C)               the ship the camera is on and the page HUD reads: the fighter he flies, else the cruiser
//   campCockpitAuto(C)       true while the cruiser's turrets should fire by themselves (he is away and CAMP.cockpit.turrets is 'auto'): campTurrets reads it
//   AUTO-TARGET (card space-game-fly-fighter-aim-help; src/campcockpitaim.js): the gun finds a hostile within CAMP.cockpit.aimCone degrees of the nose and sends each shot along the lead point to it (C.cockpit.aim, set every tick)
// The fighter's hull is CAMP.cockpit.hpK times the pilot's while he flies it, and the current hull is scaled by the same ratio at both ends (taking at 20 of 36 gives 40 of 72, giving at 40 of 72 gives 20 of 36): the stick
// can neither heal nor hurt a pilot. Events (for the scene): { type: 'cockpit', stage: 'take' | 'give' | 'dry', id, why }.
const CAMPCOCKPIT = { addr: 'cockpit', memo: { s: null, v: null } };
const CAMP_COCKPIT_LIFE = 1400; // ms a flown shot flies (the guns' reach, src/campcockpitaim.js, is its flight)
function campCockpitAddrVal(search) { // the value of ?cockpit in the address, lower case: null when it is not there, '' for a bare ?cockpit (the last one counts); the page's own address is read again only when it changed
  try {
    const own = typeof search !== 'string', s = own ? (typeof location !== 'undefined' && location && typeof location.search === 'string' ? location.search : '') : search, M = CAMPCOCKPIT.memo;
    if (own && M.s === s) return M.v;
    let v = null; s.replace(/^[?#]/, '').split('&').forEach(p => { const eq = p.indexOf('='), k = (eq < 0 ? p : p.slice(0, eq)).trim().toLowerCase(); if (k === CAMPCOCKPIT.addr) v = eq < 0 ? '' : p.slice(eq + 1).trim().toLowerCase(); });
    if (own) { M.s = s; M.v = v; }
    return v;
  } catch (e) { return null; }
}
const campCockpitAddrOn = search => ['', '1', 'on', 'true', 'yes'].indexOf(campCockpitAddrVal(search)) >= 0;
const campCockpitAddrOff = search => ['0', 'off', 'false', 'no'].indexOf(campCockpitAddrVal(search)) >= 0;
const campCockpitOn = () => !campCockpitAddrOff() && ((typeof campFlag === 'function' && campFlag('cockpit')) || campCockpitAddrOn());

const campCockpitInput = () => ({ turn: 0, thrust: 0, brake: false, boost: false, fire: false });
const campCockpitHull = () => Math.max(0.1, +CAMP.cockpit.hpK || 1); // the hull multiplier a take uses (never zero or negative)
function campEye(C) { const S = C && C.cockpit, u = S && C.by ? C.by[S.id] : null; return u && u.hp > 0 ? u : (C ? C.carrier : null); }
const campEyeSprite = s => { const C = s && s.camp, e = C && C.carrier ? campEye(C) : null; return s && s.sp && e ? s.sp[e.id] || null : null; }; // the sprite of the ship the camera is on (the cruiser's, or the fighter's while he holds its stick): where a camera that comes home (a drag, F, a peek) goes back to
const campCockpitFlown = C => { const S = C && C.cockpit, u = S && C.by ? C.by[S.id] : null; return u && u.hp > 0 ? u : null; }; // the fighter he flies, or null
const campCockpitAuto = C => !!C && (!!C.cockpit || (typeof campFleetQOn === 'function' && campFleetQOn(C))) && CAMP.cockpit.turrets === 'auto'; // (with the fleet orders on the cruiser is always on its own: docked, with Hale in the bay, C.cockpit is null and its guns still fire by themselves: card space-game-cruiser-fires-docked)

// the fighter a take with no id names: the pilot the W pick holds (his squad's first ship out), else Red 1 (Wedge), else the first fighter that is out
function campCockpitPick(C) {
  const f = typeof campSelNow === 'function' ? campSelNow(C) : null, own = id => typeof campWingShips === 'function' ? campWingShips(C, id) : [];
  const picked = f && f.kind === 'pilot' && f.unit && f.unit.hp > 0 && !f.unit.cockpit ? f.unit : null;
  if (picked) return picked;
  const red = own('red')[0]; if (red) return red;
  return C.ships.filter(u => u.team === 'earth' && u.kind === 'fighter' && u.hp > 0 && !u.docked && !u.cockpit).sort((a, b) => (a.id < b.id ? -1 : 1))[0] || null;
}

const campCockpitName = u => { try { return u && u.squad && typeof campSelLabel === 'function' ? campSelLabel(CAMP_SELPILOT + u.squad) : ''; } catch (e) { return ''; } };
const campCockpitBanner = (C, code, u, s) => C.events.push({ type: 'ctl', code, name: campCockpitName(u), s: s || 0, lab: !!C.lab }); // the banner whenever the stick changes hands (the scene shows it: camp.ctl.<code>)
// C IS A CYCLE (card space-game-control-changes-clear; Troy, 4 Dec 2026: "c will flip through all the fighters and cruiser"): the cruiser, fighter 1, 2, 3, back to the cruiser; a fighter that is lost, docked or mending (a pod) is skipped; Shift+C goes the other way
const campCockpitStops = C => [{ kind: 'cruiser', id: '' }].concat(C.ships.filter(u => u.team === 'earth' && u.kind === 'fighter' && u.hp > 0 && !u.docked && (!u.cockpit || (C.cockpit && C.cockpit.id === u.id))).sort((a, b) => (a.id < b.id ? -1 : 1)).map(u => ({ kind: 'fighter', id: u.id })));
const campCockpitBannerKey = e => 'camp.ctl.' + (e.code === 'lost' && e.lab ? 'lostlab' : e.code); // the words of a ctl event: the lab's lost fighter says press C or F2
function campCockpitNext(C, dir) { // the stop the next press goes to: { kind, id, name } (the cruiser: kind 'cruiser'); null when no fighter is out to fly
  if (!C) return null; const st = campCockpitStops(C); if (st.length < 2) return null; const cur = C.cockpit ? Math.max(0, st.findIndex(x => x.id === C.cockpit.id)) : 0, to = st[(cur + (dir < 0 ? -1 : 1) + st.length) % st.length];
  return { kind: to.kind, id: to.id, name: to.kind === 'cruiser' ? '' : campCockpitName(C.by[to.id]) };
}
function campCockpitCycle(C, dir) { // one press of C: true when the stick moved (the banner is the take's or the hand back's own)
  const to = campCockpitNext(C, dir); if (!to) return false; if (to.kind === 'cruiser') return campCockpitGive(C, 'hand'); return campCockpitTake(C, to.id);
}
function campCockpitTake(C, id, start) { // start: the scene's first take of a battle (campCockpitStartPilot): the event says so, and the run is not a tuned one for it (campCockpitTakeTunes)
  if (!C || !C.carrier || C.carrier.hp <= 0 || C.result || !campCockpitOn()) return false;
  if (C.podUntil && C.t < C.podUntil) return false; // his pilot is mending after a pod (campCockpitEject): C waits
  if (typeof campGrounded === 'function' && campGrounded(C)) return false; // no fighters left for him (src/camphurt.js): he flies the cruiser for the rest of the mission
  const u = id ? (C.by ? C.by[id] : null) : campCockpitPick(C);
  if (!u || u.kind !== 'fighter' || u.team !== 'earth' || u.hp <= 0 || u.docked) return false;
  if (C.cockpit) { if (C.cockpit.id === u.id) return true; campCockpitGive(C, 'switch'); } // (the banner of the take names the new pilot: the hand back inside a switch says nothing)
  const K = CAMP.cockpit, k = campCockpitHull();
  C.cockpit = { id: u.id, k, input: campCockpitInput(), boost: { en: K.store.max, locked: false, on: false, until: 0, th: 0, flare: 0, fx: 0 }, vmax: K.speed, nextShot: C.t, since: C.t, settle: +K.settleWithin > 0 && u.launchAt != null && C.t - u.launchAt <= K.settleWithin };
  C.flights = null; C.cockpitTaken = true; // the flights of the tick are made again without this ship; cockpitTaken: once taken, the first-minute tip is not shown
  if (typeof campOrderLineQuiet === 'function') campOrderLineQuiet(C); C.fsel = ''; C.tgt = ''; // TAKING THE STICK LETS GO OF THE PICKED TARGET (card space-game-b14-c14-15-e-pick, chunk 15; Troy yes, 27 Nov 2026): a sentence like "All pilots mine Rock field 1" no longer waits for one Enter in the hardest fighter fight; the line is dark until he picks again (a pick made WHILE flying is kept: this runs once, at the take)
  u.cockpit = true; u.hp *= k; u.maxHp = (u.maxHp || u.hp / k) * k; // the hull is the pilot's times hpK, from where it is
  if (typeof campFShieldSwap === 'function') campFShieldSwap(C, u, false); // and the shield it has is CAMP.fshield.flownK times the pilot's, by the same share (src/campfshield.js)
  const m = u.mate && C.by[u.mate]; if (m && m.mate === u.id) m.mate = null; u.mate = null; u.run = null; // out of any duel: nobody is paired with a ship the pilot's own AI is not flying
  if (typeof campMinerPilots === 'function') campMinerPilots(C); // 1.2 only (the row's pilotsGuardMiners): the other two pilots each guard a miner, unless he has given a pilot an order (card space-game-b12-c10-12-pilots-guard-miners, src/campminerpilots.js)
  const ev = { type: 'cockpit', stage: 'take', id: u.id, x: u.x, y: u.y }; if (start === true) ev.start = true;
  if (C.level === 1 && C.L && C.L.mid === 'mine' && !C.pricePaid) { C.pricePaid = true; ev.price = 'camp.price.stick'; } // 1.2 only: taking a pilot has a price here (a miner is lost when a pilot leaves the wing) and nothing said so: the first time, once a mission, the scene shows one line (card space-game-chunk11-12-price-line; BRIEF 8 decision 10); shown only, never voiced
  campCockpitBanner(C, 'take', u);
  C.events.push(ev);
  return true;
}

function campCockpitGive(C, why) {
  const S = C && C.cockpit; if (!S) return false;
  const u = C.by ? C.by[S.id] : null;
  if (u) {
    if (typeof campFShieldSwap === 'function') campFShieldSwap(C, u, true); // the shield goes back to the pilot's size by the same share (before the stick is let go: src/campfshield.js)
    u.cockpit = false;
    if (u.hp > 0) { u.hp /= S.k; u.maxHp = (u.maxHp || u.hp * S.k) / S.k; } // back to the pilot's own hull by the same ratio
    u.run = null; u.mate = null; // its own flying starts fresh: the pairing is made again next tick
  }
  C.cockpit = null; C.flights = null; // (the flights are made again with it back in its squad)
  C.events.push({ type: 'cockpit', stage: 'give', id: S.id, why: why || 'hand' });
  if (!why || why === 'hand') campCockpitBanner(C, 'hand', u);
  return true;
}

// START AS HALE (card space-game-start-as-hale-launch-from-cruiser; Troy, 5 Dec 2026: "the cruiser is becoming less the vessel i want to fly, more a fighter. i may want to always start the game being a fighter ... Hale, Noor, Pim"): a battle begins with the stick of Red 1 (Hale, the red squad's leader), who has just left the bay: the launch settle (CAMP.cockpit.settleWithin) stops him by himself. Called by the scene when it makes the battle (never by campNew: the bots and the suites start as they always did). The Flight Lab (C.lab) keeps its own start; C still cycles to any craft, the cruiser too. Behind CAMP.flags.starthale (the N switch 'Start as Hale').
function campCockpitStartPilot(C) {
  if (!C || C.lab || C.cockpit || !(CAMP.flags && CAMP.flags.starthale) || typeof campCockpitOn !== 'function' || !campCockpitOn()) return false;
  return campCockpitTake(C, null, true);
}
// does this take make the run a tuned one (its score and rank not kept; card space-game-fly-fighter-l1)? Any take Troy makes does (C), but the one the battle starts with does not: a plain start as Hale is a normal run (card space-game-hale-start-side-effects; the N rows that are changed still mark it, as before). e: the 'cockpit' event of the take.
function campCockpitTakeTunes(e) { return !!e && e.stage === 'take' && e.start !== true; }
// MATCH TARGET SPEED (card space-game-match-target-speed; Troy, 5 Dec 2026: "automatically match the speed of the enemy that im targeting (unless its a tower, or fixed position)... if i accelerate i briefly close the distance and get back to the same speed as the enemy"; and, via ORCH, "speed matching alone is wrong when he flies a different direction"): with a hostile targeted (his pick C.tgt, else the auto target) that moves, and the nose within CAMP.cockpit.matchAngle of the way it is going, his velocity (speed AND direction) closes on the target's at matchRate of the gap a second. His thrust still wins for a moment (a thrust of 720 against a pull of matchRate times the gap); steering the nose away, a tower or a fixed target, the brake (DOWN, the autopilot's), the launch settle or no target: no matching. Only the fighter he flies.
function campCockpitMatch(C, u, S, inp, dt) {
  const K = CAMP.cockpit; if (!(CAMP.flags && CAMP.flags.matchspeed) || !(+K.matchRate > 0) || S.settle || inp.brake || inp.reverse) return false;
  const t = (typeof campTgtNow === 'function' ? campTgtNow(C) : null) || (typeof campCockpitAutoUnit === 'function' ? campCockpitAutoUnit(C) : null);
  if (!t || t.hp <= 0 || t.docked || t.kind === 'tower') return false;
  const tv = Math.hypot(t.vx || 0, t.vy || 0); if (tv < (+K.matchMin || 0)) return false;
  if (Math.abs(campAimWrap(Math.atan2(t.vy, t.vx) - u.rot)) > campAimRad(K.matchAngle)) return false; // he is not flying with it
  const k = Math.min(1, K.matchRate * dt); u.vx += ((t.vx || 0) - u.vx) * k; u.vy += ((t.vy || 0) - u.vy) * k;
  return true;
}
function campCockpitStep(C, dt) {
  const S = C && C.cockpit; if (!S) return;
  const u = C.by ? C.by[S.id] : null;
  if (!u || u.hp <= 0) { if (u) u.cockpit = false; C.cockpit = null; C.events.push({ type: 'cockpit', stage: 'give', id: S.id, why: 'dead' }); campCockpitBanner(C, 'lost', u); return; } // lost: the camera goes back to the cruiser (the pilot is lost as always: campKill)
  if (C.result || !C.carrier || C.carrier.hp <= 0) { campCockpitGive(C, 'result'); return; }
  if (typeof campClickOrdFlies === 'function' && campClickOrdFlies(C, u, dt)) return; // a click order flies him (src/campclickord.js): the pilots' own flying steps the fighter, until a flight key
  const K = CAMP.cockpit, St = K.store, inp = S.input, B = S.boost;
  if (typeof campFaceStep === 'function') campFaceStep(C, u, S, inp, dt); // the ship turns once onto a target he just picked (src/camplockon.js; card space-game-z-volley)
  let tin = Math.max(-1, Math.min(1, +inp.turn || 0));
  if (K.turnEase > 0) { const w = S.tw || 0; if (Math.abs(tin) >= Math.abs(w) || tin * w < 0) S.tw = tin; else S.tw = w + (tin - w) * (1 - Math.exp(-dt * 1000 / K.turnEase)); tin = S.tw; } // card space-game-look3d-smooth-bank (Troy, 28 Nov 2026: "as soon as I let go of the arrow keys it sharply goes straight"): the turn rate eases OUT over about turnEase ms after the key is released (a held key, or a turn the other way, is as quick as ever); 0 is today's stop
  const FL = typeof campFlag === 'function' && campFlag('fluid') ? CAMP.fluid : null; // FLUID FLIGHT (src/campfluid.js; off: nothing below changes anything)
  const ratio = FL ? Math.min(1, Math.hypot(u.vx || 0, u.vy || 0) / Math.max(1, K.speed)) : 0;
  if (FL) tin = campFluidTurn(S, tin, ratio, dt, FL);
  const HL = typeof m1storyHaleShip === 'function' && CAMP.hale && m1storyHaleShip(C, u) ? CAMP.hale : null; // HALE'S NEW SHIP (card space-game-ship-handling-audit): its own turn, thrust and size (only that ship)
  if (HL) u.r = (CAMP.size.fighter.hit > 0 ? CAMP.size.fighter.hit : u.r) * HL.size; // (the hit circle goes with the picture: src/look3dpaint.js draws the same share)
  const turnK = HL ? HL.turn : K.turn, accelK = HL ? HL.accel : K.accel;
  const FB = typeof campFlipBurn === 'function' ? campFlipBurn(C, u, S, inp, turnK, K.speed, dt) : null; if (FB) { tin = 0; S.tw = 0; } // FLIP AND BURN (src/campflipburn.js; off: null and nothing below changes): DOWN held, the rule turns him tail-first and burns; the turn key waits
  u.rot += tin * turnK * dt; // the Wren's turn: the key's whole rate the moment it is down (classic handling)
  const th = Math.max(0, Math.min(1, +inp.thrust || 0)) * (typeof campEffortThrust === 'function' ? campEffortThrust(C, u, tin, dt) : 1) * (typeof campBuildThrust === 'function' ? campBuildThrust(C, S, +inp.thrust || 0, dt) : 1); // the build-up of a held UP (src/campbuild.js) and the effort of a turn-and-burn (src/campeffort.js; off in the shipped game)
  const thF = FL ? campFluidThrust(S, th, dt, FL) : th; // (fluid: the burn builds and fades)
  const ok = !!inp.boost && th > 0 && !B.locked && B.en > 0 && !(C.gates && C.gates.length && campQuiet(C, u)); // Shift with thrust, with energy in the store (not in a gate's ring: src/campgate.js)
  B.on = ok;
  if (ok) { B.en = Math.max(0, B.en - St.drain * dt); B.until = C.t + St.pause; if (B.en <= 0) { B.locked = true; C.events.push({ type: 'cockpit', stage: 'dry', id: u.id }); } }
  else if (C.t >= B.until) B.en = Math.min(St.max, B.en + St.regen * dt);
  if (B.locked && B.en >= St.max * St.back) B.locked = false;
  const target = (ok ? K.boost : K.speed) * campDriftTop();
  S.vmax = target >= S.vmax ? target : Math.max(target, S.vmax - K.fall * dt); // up at once, down at `fall` px/s each second: letting go is a fade, not a wall
  const thL = FB && FB.burn ? 1 : th; // (the flame's own number: the flip's burn is the main engine, lit)
  B.flare = thL > 0 && B.th <= 0.02 ? 1 : Math.max(0, B.flare - dt * 3); B.th += (thL - B.th) * Math.min(1, dt * 8); B.fx += ((ok ? 1 : 0) - B.fx) * Math.min(1, dt * 10); // the look's own numbers, as the cruiser's boost keeps them
  if (typeof campBoostKick === 'function') campBoostKick(C, u, S, ok); // the moment the boost lights he is thrown forward (src/campboostkick.js; off: nothing)
  const a = accelK * (ok ? K.boostAccel : 1) * (typeof campBoostKickPush === 'function' ? campBoostKickPush(C, S, ok, thF, inp.thrust) : thF); // (and while it burns the engine gives the stick's whole push)
  u.vx += Math.cos(u.rot) * a * dt; u.vy += Math.sin(u.rot) * a * dt;
  u.efBrake = typeof campEffortBrake === 'function' ? campEffortBrake(C, u) : 1; // (read by the brake in src/campstrafe.js; not on the input, which is his hand's alone)
  const along0 = u.vx * Math.cos(u.rot) + u.vy * Math.sin(u.rot), rv = FL && !FB ? campFluidReverse(S, !!(inp.reverse && inp.brake) && !(+inp.thrust > 0), along0, dt, FL) : 0; // fluid: DOWN held, nearly stopped, backs up (src/campfluid.js)
  const sr = typeof campStrafeStep === 'function' ? campStrafeStep(u, rv > 0 || FB ? Object.assign({}, inp, { reverse: false }) : inp, accelK, dt, K.speed) : { stop: false }; // (backing up: the brake lets go)
  if (FB) sr.stop = true; // (flip and burn: the engine alone stops him: no jets, no drag)
  if (rv > 0) { const b = -FL.reverse * rv * accelK * dt; u.vx += Math.cos(u.rot) * b; u.vy += Math.sin(u.rot) * b; const fix = campFluidBackTop(u.vx * Math.cos(u.rot) + u.vy * Math.sin(u.rot), K.speed, FL); u.vx += Math.cos(u.rot) * fix; u.vy += Math.sin(u.rot) * fix; } // A and D slide, the back arrow backs up once it has stopped him (src/campstrafe.js)
  if (S.settle && (th > 0 || inp.strafe || inp.reverse || inp.brake)) S.settle = false; // his own hand on the ship ends the settle
  let keep = sr.stop ? 1 : (S.settle ? Math.pow(K.settleKeep, dt) : inp.brake && !(rv > 0) ? Math.pow(K.brakeDrag, dt) : (th > 0 || typeof campCoastKeep !== 'function' ? campDriftKeep(dt) : Math.min(campDriftKeep(dt), campCoastKeep(C, dt)))); if (FL && !sr.stop && !S.settle && !inp.brake && th <= 0) keep = campFluidKeep(keep, ratio, FL); // the glide curve (src/campfluid.js)
  u.vx *= keep; u.vy *= keep; if (S.settle && Math.hypot(u.vx, u.vy) < 2) { u.vx = 0; u.vy = 0; S.settle = false; } // a launched fighter he takes settles to a stop in about a second; after that it drifts only from his own thrust // (sr.stop: DOWN held, the brake's jets stop him on their own, no drag: src/campstrafe.js)
  if (!sr.stop) campCockpitMatch(C, u, S, inp, dt); // the targeted hostile's velocity pulls his (not while DOWN's jets stop him)
  const cap = S.vmax, sp = Math.hypot(u.vx, u.vy); if (sp > cap) { u.vx *= cap / sp; u.vy *= cap / sp; }
  if (typeof campTurnGrip === 'function') campTurnGrip(C, u, tin, dt); // turning grips the drift (src/campbuild.js)
  if (typeof campNoseGrip === 'function') campNoseGrip(C, u, inp, th, dt); // with UP held his path swings round to his nose (src/campnosegrip.js; off: nothing)
  u.x += u.vx * dt; u.y += u.vy * dt;
  if (typeof campCockpitMendTick === 'function') campCockpitMendTick(C, dt); // the cruiser slowly mends him while he is beside her (src/campcockpitmend.js)
  if (typeof campLadderTick === 'function') campLadderTick(C); // the weapon ladder: a tier that came up says so (src/campladder.js; off: nothing)
  const A = typeof campCockpitAim === 'function' ? campCockpitAim(C, true) : null; // the hostile the guns track now, if the auto-target finds one in its cone (src/campcockpitaim.js; the cone 0: none steers)
  const lk = typeof campLockTick === 'function' ? campLockTick(C, u, inp, dt) : 0; // the lock-on volley mode (src/camplockon.js; off: 0): 1 = Space is locking, no plain shot; 2 = a tap, one plain shot
  const HG = typeof campHurtGunK === 'function' ? campHurtGunK(C, u) : 1, HD = HG > 1 && campHurtGunDead(C, u); // A HURT FIGHTER'S GUN (src/camphurt.js; off: 1 and false): slower under 60 percent of the hull, dead in bursts under 30
  if (HD && inp.fire && !lk && C.t >= S.nextShot && !(C.t < (S.jamAt || 0) + 400)) { S.jamAt = C.t; C.events.push({ type: 'gunjam', id: u.id, x: u.x, y: u.y }); } // (the trigger is down and nothing leaves: the scene may say so; at most one event each 400 ms)
  if (HD && C.t > S.nextShot) S.nextShot = C.t; // (a dead gun keeps no shots owing: the first one back is one shot, not two)
  if (!HD && (lk === 2 || (inp.fire && !lk)) && C.t >= S.nextShot) { // the pilot's own gun: his damage and rate (times damageK, rateK), one shot a mean delay, along the nose, or along the lead point to the hostile the auto-target tracks
    const F = CAMP.fighter, helped = typeof campCockpitShotAim === 'function' && !!campCockpitShotAim(A); // (the one answer to who this shot is sent at: src/campcockpitaim.js; the ghost brackets read the same)
    const gap = (F.delay[0] + F.delay[1]) / 2 / Math.max(0.1, +K.rateK || 1) * HG;
    S.nextShot = Math.max(S.nextShot + gap, C.t); // on a schedule of one gap, so the rate does not depend on the tick (never a burst after a pause: not before now)
    const tier = typeof campLadderTier === 'function' ? campLadderTier(C) : 1; // the weapon ladder (src/campladder.js): tier 1 is today's gun, a bullet and an event exactly as they were
    campBullet(C, u, helped ? A.shot : u.rot, helped && A.speed > 0 ? A.speed : F.bullet * C.shot, F.damage * (u.str || 1) * (+K.damageK || 1) * (helped ? (+K.aimK || 1) : 1) * (tier > 1 ? campLadderDmg(C) : 1), CAMP_COCKPIT_LIFE, 'earth', 14, (tier > 1 || (A && A.turret)) ? Object.assign(tier > 1 ? { tier } : {}, A && A.turret ? { turretId: A.id } : {}) : undefined);
    C.events.push(tier > 1 ? { type: 'wingshot', x: u.x, y: u.y, kind: u.kind, id: u.id, tier } : { type: 'wingshot', x: u.x, y: u.y, kind: u.kind, id: u.id });
  }
}

// Q 7 FROM A FIGHTER: "Cruiser, come to me" (card space-game-b7-hud-q-cockpit; Troy, 26 Nov 2026): the cruiser is on its own while he flies, so its list's last row (Form up on me: the pilots form up on the cruiser) means the other way round: the cruiser flies to the fighter and keeps station
// alongside it (the autopilot's trip to a moving ship of yours, CAMP.nav.stopFriend). how: 'key' (the toast is the caller's), dry: only say whether it can be done. campNo codes and the words of the refusals are the Q list's own (`there`: it is already beside him).
function campCockpitCome(C, how, dry) {
  const f = campCockpitFlown(C); if (!f) return campNo('what');
  if (campDist(f, C.carrier) <= CAMP.nav.stopFriend + (C.carrier.r || 0) + (f.r || 0) + 40) return campNo('there');
  if (dry) return { ok: true, say: '' };
  campNavGo(C, { id: 'ship:' + f.id, of: 'ship:' + f.id, kind: 'ship', ref: f.id, name: typeof campNavUnitName === 'function' ? campNavUnitName(f) : f.id, moving: true, x: f.x, y: f.y }, false);
  return { ok: true, code: 'comehere', say: uiText('camp.corner.comesay') };
}

// THE POD (card space-game-chunk5-pod-eject; Troy, 26 Nov 2026, brief 8 proposal B): the fighter he flies is shot down (campKill asks first). No pilot dies: the stick goes back to the cruiser (the camera's follow is the glide), the fighter is taken off the board the way a hurt one that landed is (src/camprepair.js: C.repairs,
// mended CAMP.repair.pod, 20 s, then out again whole, in its squad, as itself), and C waits until then (C.podUntil). Nothing is charged: campKill's lost-ship count and the score never see it. The scene draws the pod and the white frame
// from the events { type: 'boom', pod: true } (the kill effect) and { type: 'pod', id, x, y, name, until }. false (and today's death) when CAMP.cockpit.pod is off, the mission is over or the cruiser is gone.
function campCockpitEject(C, u) {
  const S = C && C.cockpit, K = CAMP.cockpit;
  if (!S || !u || S.id !== u.id || !K.pod || C.result || !C.carrier || C.carrier.hp <= 0 || u.kind !== 'fighter') return false;
  const name = typeof campSelLabel === 'function' ? campSelLabel(CAMP_SELPILOT + (u.squad || '')) : '';
  const spare = typeof campSparesUse !== 'function' || campSparesUse(C); // SPARE FIGHTERS (src/camphurt.js): each pod uses one; false: none is left, so no fighter comes back for him
  campCockpitGive(C, 'pod'); // (the hull is not scaled back: the pilot is whole when he returns)
  u.hp = 0; u.docked = true; u.repair = false; u.pod = true;
  if (!spare) { // he is safe aboard and flies the cruiser for the rest of the mission; nothing is charged and the mission is not lost
    C.grounded = true; C.podBack = '';
    C.events.push({ type: 'boom', x: u.x, y: u.y, big: false, id: u.id, kind: u.kind, team: u.team, pod: true });
    C.events.push({ type: 'pod', id: u.id, x: u.x, y: u.y, name, s: 0, until: C.t, out: true });
    return true;
  }
  const ms = (CAMP.repair.pod || CAMP.repair.time) * 1000; // (the pod's own wait: the ore rule of a turn-round, CAMP.repair.time and .ore, does not shorten it)
  (C.repairs = C.repairs || []).push({ kind: u.kind, until: C.t + ms, total: ms, order: u.order || null, squad: u.squad || '', stay: false, paid: true, pod: true });
  C.podUntil = C.t + ms; C.podBack = u.squad || 'red';                             // (podBack: whose stick it was; with the fleet orders on he gets it back by himself: src/campfleetq.js campFleetQPodBack)
  C.events.push({ type: 'boom', x: u.x, y: u.y, big: false, id: u.id, kind: u.kind, team: u.team, pod: true });
  const ev = { type: 'pod', id: u.id, x: u.x, y: u.y, name, s: Math.round(ms / 1000), until: C.podUntil }, left = typeof campSparesLeft === 'function' ? campSparesLeft(C) : -1; if (left >= 0) ev.spares = left; // (spares: how many are left after this one, when they are counted)
  C.events.push(ev);
  return true;
}
const campCockpitPodWait = C => C && C.podUntil && C.t < C.podUntil ? Math.ceil((C.podUntil - C.t) / 1000) : 0; // seconds until his pilot is back (0: none)
