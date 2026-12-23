// ---------- CLICK ORDERS for the two ships of your own: Hale's fighter and the cruiser (card space-game-hale-click-orders; Troy, 12 Dec 2026) ----------
// Troy: "clicking my ship .. and clicking a target.. let it auto-'do' the thing. just like it would when i instruct my ships to fire on targets, mine.. guard etc. only thing differs.. is that if i start to fly, i take
// control." and, of the cruiser: "i want to select it.. and have it guard me on demand, or other ships..etc".
// Two left clicks: the first on HALE'S FIGHTER (the one you fly) or on THE CRUISER picks who; the second says what:
//                        HALE (flown for you, by the pilots' own flying)                         THE CRUISER (her autopilot, as the Q list's orders fly her)
//   a hostile            attack it: the pilots' own attack (campWingAI: the dogfight, the runs)  close to turret range of it and keep with it (her guns and missiles fire by themselves)
//   a rock               mine that rock, then the rest of what lies about (the pilots' Mine)      fly to it: her lasers cut what is in their reach
//   a ship of yours      guard it: in formation beside it, meeting what comes near (Guard)       guard it: alongside it, at its speed, until another order (Hale too: "guard me")
//   the cruiser / Hale   Hale: DOCK (the Q list's own way home into the bay); in a fight, GUARD   the cruiser on Hale: guard him
//   a place              fly to that point and hold there                                        fly to the place
//   empty space          fly to that point and hold there (the pilots' Hold)                     fly there (the waypoint flag, as a click on nothing always set it)
//   the ship picked      the pick is let go (no order)
// The pick is for ONE order and lasts CAMPCLICKORD.selMs: the second click gives the order and the pick is over. A new order to a ship replaces its old one.
// THE STICK: any flight key (turn, thrust, brake, boost, slide, fire, the volley) ends Hale's order at once and he flies on from the speed and the heading he has (nothing is reset). Tab, Q, N, Esc are no flight keys.
// A key held down as the order is given does not end it: the next press does. A Q order that flies him (1, 3, 4), C or X replaces a click order, and a click order replaces those.
// THE CRUISER has no stick: her order ends when it is done (a place reached, the hostile dead), replaced (another click order, a Q order, the map) or the mission ends. Story code that keeps her somewhere (mission 1.1's
// station behind the transport, src/m1story.js) already stands aside for any trip of the autopilot, and takes her back when the trip is over; a click order is such a trip, no more.
// HOW HALE IS FLOWN: no second pilot was written. While his order stands the cockpit's own step stands aside (one line in src/campcockpit.js) and the fighter is stepped by campWingAI with the order in u.order, exactly as
// Noor's and Pim's are (for that one call he is not "the flown ship", so the dogfight rules take him as a pilot). No key is written: his stick is the player's hand alone, which is how a key is known to be his.
// HOW THE CRUISER IS FLOWN: the trip is the autopilot's (campNavGo); on a trip a click gave, her speed is EASED to the speed the way left asks for (campClickOrdDrive, the same rule as mission 1.1's keeper and Hale's
// Q 1): the engine burns once as a share, no key is tapped. Beside a ship that moves the fleet orders' own cruise control (campFleetQDrive) has her, as under Q 1.
// HE STAYS ON AUTO (Troy, 16 Dec 2026: "for hale .. once i attack .. and kill a target.. keep him on auto"; with ace flight only, src/aceflight.js; off: the order ends and the stick is free, as before). When the hostile of an ATTACK order the
// player gave (a click, or Enter) is dead, gone, or ran past the leash, the order does not end: he takes the next one (campClickOrdNext: what a guarding pilot would meet, or one near him in the fight he is in; a hostile on Noor's or Pim's tail
// first, by the wing's own rule, campAceCover), and with none left he flies to his place by the cruiser and keeps it (the way home of Q 1, src/campfleetq.js: C.fq.home is 'auto'), and goes for what comes near; with nothing hostile about he fetches the ore of wrecks first, as Noor and Pim do. It lasts until another order or a flight
// key. Nothing is said and no event is sent for a new target; the red line goes to it. The story's own orders to him (campClickOrdHaleGive called by a level) end as they did.
// Only where the fleet orders are on (the lab and the lane pages: campFleetQOn). Switch: CAMP.flags.clickord (the N panel), ?clickord=0 in the address. Off: nothing here runs, every click is what it was.
// Pure (no Phaser): tests/campclickord.mjs, tests/campclickordsmooth.mjs. The picture is src/campclickorddraw.js.
//   campClickOrdOn(C)                      is it on for this battle
//   campClickOrdHit(C, wx, wy, zoom)       what a world point is on: { kind: 'hale' | 'cruiser' | 'hostile' | 'friend' | 'rock' | 'place' | 'point', id, unit, x, y, name }
//   campClickOrdClick(C, wx, wy, zoom, button)   one left click: { used, ok, say } (used false: the click is the old click's)
//   campClickOrdGive(C, who, hit)          the order itself ('hale' | 'cruiser'): { ok, verb, say } or { ok: false, none: true } for a pair that is left out
//   campClickOrdFlies(C, u, dt)            once a tick from campCockpitStep: true while the order flies Hale (the cockpit's own flight is skipped)
//   campClickOrdDrive(C, dt)               once a tick after the autopilot: the cruiser's eased flying on a trip a click gave
//   campClickOrdEnd(C, who, why)           the order of 'hale' or 'cruiser' is over ('stick', 'done', 'replaced', 'lost')
//   campClickOrdFlying(C)                  true while a click order flies Hale (the exhaust's painter asks: src/look3dpaint.js)
//   campClickOrdShow(C)                    what the picture draws: { sel, list: [{ who, unit, kind, to: { x, y, r }, at }] }
const CAMPCLICKORD = {
  keys: ['turn', 'thrust', 'brake', 'boost', 'fire', 'strafe', 'reverse', 'zv'],   // the flight keys of the fighter's stick: any of them is his hand
  fight: 3000,                                                                      // px: a hostile this near the cruiser or Hale is a fight: an order on the cruiser is then GUARD her, not dock
  selMs: 10000,                                                                     // a pick with no second click is let go after this
  auto: { next: 1200, stop: ['tower', 'mother'], back: 0.8 },                         // on auto: px, the next hostile this near him is taken while he is in a fight; never one of these kinds unless it comes to him or the cruiser; past the leash he goes home, and fights again inside this share of it
  cruiser: { gain: 0.35, ease: 4, burn: 0.03, line: 0.6, back: 40, turn: 0.6 }      // her eased flying: the speed asked is the target's plus `gain` of the way left; what she is short of is closed at `ease` times itself a second, never quicker than her engine; a speeding-up along the nose of `burn` of the engine's push or more is the engine's own (a share); the nose within `line` rad; `back`: px/s she may back off at when too near; `turn`: of the autopilot's steer
};
function campClickOrdAddrOff() { try { return typeof location !== 'undefined' && !!location && /[?&]clickord=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || '')); } catch (e) { return false; } }
const campClickOrdOn = C => !!C && !!C.carrier && typeof campFlag === 'function' && campFlag('clickord') && !campClickOrdAddrOff() && typeof campFleetQOn === 'function' && campFleetQOn(C);
const campClickOrdState = C => C.clickord || (C.clickord = { sel: '', selAt: 0, hale: null, cruiser: null, n: 0 });
const campClickOrdHale = C => (typeof campCockpitFlown === 'function' ? campCockpitFlown(C) : null);
const campClickOrdName = (C, who) => { if (who === 'cruiser') return typeof campOrderLineCruiser === 'function' ? campOrderLineCruiser() : 'Cruiser'; const f = campClickOrdHale(C); return (f && typeof campCockpitName === 'function' && campCockpitName(f)) || (f && typeof campPilotName === 'function' && campPilotName(f)) || 'Hale'; };
const campClickOrdUnitName = u => (typeof campPilotName === 'function' && campPilotName(u)) || (u && u.kind === 'freighter' && typeof campConvoyName === 'function' && campConvoyName(u)) || (u && u.cname) || (typeof campNavUnitName === 'function' ? campNavUnitName(u) : String(u && u.id));
const campClickOrdWord = k => { const key = { attack: 'camp.corner.enter.attack', guard: 'camp.corner.enter.guard', mine: 'camp.corner.enter.mine' }[k]; if (key) return String(uiText(key)).toLowerCase(); if (k === 'dock') { const r = typeof campFleetQRows === 'function' ? campFleetQRows().find(x => x.fq === 'dock') : null; return String(r ? r.label : 'Dock').toLowerCase(); } return ''; };
const campClickOrdSay = (C, who, verb, name) => [campClickOrdName(C, who), campClickOrdWord(verb), name].filter(Boolean).join('  ');

function campClickOrdHit(C, wx, wy, zoom) {
  if (!C || !C.carrier || !isFinite(wx) || !isFinite(wy)) return null;
  const z = zoom > 0 ? zoom : 1, ring = CAMP.click.hit / z, f = campClickOrdHale(C), c = C.carrier, near = (u, r) => Math.hypot(u.x - wx, u.y - wy) <= Math.max(r || 0, ring);
  if (f && near(f, f.r)) return { kind: 'hale', id: f.id, unit: f, x: f.x, y: f.y, name: campClickOrdName(C, 'hale') }; // (he may sit on the cruiser's picture: the small ship has the click first)
  const h = typeof campClickHit === 'function' ? campClickHit(C, wx, wy, z) : null;
  if (h && h.kind === 'hostile' && h.unit) return { kind: 'hostile', id: h.unit.id, unit: h.unit, x: h.unit.x, y: h.unit.y, name: campClickOrdUnitName(h.unit) };
  if (h && (h.kind === 'friendly' || h.kind === 'pilot') && h.unit && h.unit !== c) return { kind: 'friend', id: h.unit.id, unit: h.unit, x: h.unit.x, y: h.unit.y, name: campClickOrdUnitName(h.unit), ward: h.kind === 'friendly' ? h.id : '', pilot: h.kind === 'pilot' };
  // AN ALLY WHO FLIES WITH YOU and is not on the list of ships you protect: the two escorts of 1.1 (Troy, 16 Dec 2026: "clicking pim (or noor) .. and right clicking blake or his peer.. doesnt allow me to guard blake with pim")
  const al = h ? null : C.ships.filter(u => u.kind === 'bodyguard' && u.hp > 0 && near(u, u.r)).sort((a, b) => Math.hypot(a.x - wx, a.y - wy) - Math.hypot(b.x - wx, b.y - wy))[0];
  if (al) { const nm = typeof M1STORY === 'object' && M1STORY.bodyguards && M1STORY.bodyguards.names[al.slot | 0]; return { kind: 'friend', id: al.id, unit: al, x: al.x, y: al.y, name: nm || campClickOrdUnitName(al), ward: '', pilot: false, ally: true }; }
  if (c.hp > 0 && near(c, c.r)) return { kind: 'cruiser', id: c.id, unit: c, x: c.x, y: c.y, name: campClickOrdName(C, 'cruiser') };
  if (h && h.kind === 'field' && h.rock) return { kind: 'rock', id: h.rock.id, unit: null, x: h.rock.x, y: h.rock.y, r: h.rock.r || 0, name: typeof uiText === 'function' ? uiText('camp.nav.rock', { n: String(h.rock.id).replace(/^rock-/, '') }) : String(h.rock.id), field: h.id };
  const p = typeof campWpAt === 'function' ? campWpAt(C, wx, wy, z) : null;
  if (p) { const q = campPlaces(C.level)[String(p.id).slice(6)]; return { kind: 'place', id: p.id, unit: null, x: q ? q.x : wx, y: q ? q.y : wy, r: q ? q.r || 60 : 0, name: p.name, px: wx, py: wy }; }
  return { kind: 'point', id: '', unit: null, x: Math.round(wx), y: Math.round(wy), name: typeof uiText === 'function' ? uiText('camp.nav.wp.name') : 'Waypoint' };
}

// ---- Hale ----
function campClickOrdEnd(C, who, why) {
  const S = C && C.clickord; if (!S) return false;
  if (who === 'cruiser') { const had = !!S.cruiser; S.cruiser = null; return had; }
  const O = S.hale; if (!O) return false; S.hale = null;
  if (C.fq && C.fq.home === 'auto') { if (why !== 'stick') campClickOrdLift(C); C.fq.home = ''; C.fq.wrote = ''; } // (on auto, on his way to his place: the hand that flew him there lets go)
  const f = C.by && C.by[O.id];
  if (f && O.kind !== 'dock') { f.order = O.was || null; f.run = null; f.move = null; f.tow = f.tow > 1 ? 1 : f.tow; if (f.tow === 1 && typeof campPaceShip === 'function') campPaceShip(C, f); } // the pilot's own order is back for the day the stick is handed on
  if (C.cockpit && f && C.cockpit.id === f.id) { const K = C.cockpit; K.vmax = Math.max(+K.vmax || 0, Math.hypot(f.vx || 0, f.vy || 0)); K.settle = false; K.tw = 0; } // the stick takes him as he flies: his speed is his top for now and fades to the stick's own (no wall), his heading his
  if (why === 'stick' && f && typeof campCockpitBanner === 'function') campCockpitBanner(C, 'take', f); // "Flying Hale": the stick is his again
  C.events.push({ type: 'clickord', who: 'hale', stage: 'end', why: why || '' });
  return true;
}
const campClickOrdLift = C => { const I = C.cockpit && C.cockpit.input; if (I) { I.turn = 0; I.thrust = 0; I.brake = false; I.boost = false; I.strafe = 0; I.fire = false; I.reverse = false; } };
// IS THERE A FIGHT, for an order on the cruiser (Troy, 17 Dec 2026: a right click on her in a fight sent Hale into the bay; "guard her"): a hostile that flies, out of its bay and not running away, within `fight` px of her or of him. A tower or a mothership far from both is no fight.
function campClickOrdFight(C, f) { const c = C.carrier, K = CAMPCLICKORD; return campFoes(C).some(t => !t.docked && !t.running && K.auto.stop.indexOf(t.kind) < 0 && Math.min(campDist(t, c), campDist(t, f)) < K.fight); }
function campClickOrdHaleGive(C, hit) {
  const f = campClickOrdHale(C), S = campClickOrdState(C), Q = typeof campFleetQState === 'function' ? campFleetQState(C) : null; if (!f || !Q || Q.docked || C.result) return { ok: false, none: true };
  const wingT = spec => (typeof campWingTarget === 'function' ? campWingTarget(C, spec) : null);
  let verb = '', tg = null, name = hit.name;
  if (hit.kind === 'hostile') { verb = 'attack'; tg = wingT(hit.id); }
  else if (hit.kind === 'rock') { verb = 'mine'; tg = wingT(hit.id); }
  else if (hit.kind === 'friend') { verb = 'guard'; tg = wingT(hit.id); }
  else if (hit.kind === 'cruiser') { verb = hit.order !== 'dock' && campClickOrdFight(C, f) ? 'guard' : 'dock';   /* (hit.order 'dock': the dock key, src/campdockkey.js: D docks him in a fight too) */ if (verb === 'guard') { tg = wingT(hit.id); name = campClickOrdName(C, 'cruiser'); } } // (in a fight he guards her, else he docks)
  else if (hit.kind === 'place' || hit.kind === 'point') { verb = 'hold'; const x = hit.kind === 'place' ? hit.px : hit.x, y = hit.kind === 'place' ? hit.py : hit.y; tg = wingT({ x: Math.round(x), y: Math.round(y) }); }
  const asked = hit.order || ''; if (asked === 'escort' && verb === 'guard') verb = 'escort'; else if (asked === 'guard' && verb === 'hold') { verb = 'guard'; tg = wingT(hit.kind === 'place' ? hit.id : { x: hit.x, y: hit.y, r: hit.r || 0, name: hit.name }); } // Enter's own orders where a click's is another (src/camphalepick.js): a ship, twice: escort; a place or a field, guard it
  if (!verb) return { ok: false, none: true };
  if (verb !== 'dock' && (!tg || (CAMP.wing.verbs[verb].kinds || []).indexOf(tg.kind) < 0)) return { ok: false, none: true }; // a pair the pilots' own table does not take is left out: nothing happens
  campClickOrdEnd(C, 'hale', 'replaced');
  const I = C.cockpit && C.cockpit.input; if (I && Q.wrote !== '') { I.turn = 0; I.thrust = 0; I.brake = false; I.boost = false; I.strafe = 0; I.fire = false; I.reverse = false; } // a Q order that was flying him wrote his stick: that hand is lifted (as campFleetQDo does)
  Q.home = ''; Q.wrote = '';
  const base = JSON.stringify(CAMPCLICKORD.keys.map(k => (I && I[k]) || 0));
  if (verb === 'dock') { Q.home = 'dock'; S.hale = { id: f.id, kind: 'dock', target: C.carrier.id, at: C.t, base, was: null }; } // the Q list's own way home into the bay (src/campfleetq.js campFleetQHome: smooth, and any key of the stick ends it)
  else {
    const o = CAMPWING_ORDER[verb](C, f, tg, 0); o.tg = { kind: tg.kind, id: tg.id, ref: tg.ref, name: tg.name, x: tg.x, y: tg.y };
    S.hale = { id: f.id, kind: verb === 'hold' || (verb === 'guard' && !hit.unit) ? 'go' : verb === 'escort' ? 'guard' : verb, target: hit.unit ? hit.unit.id : hit.kind === 'rock' ? hit.id : '', to: verb === 'hold' || (verb === 'guard' && !hit.unit) ? { x: tg.x, y: tg.y } : null, at: C.t, base, was: f.order || null, order: o };
    f.order = o; f.run = null; f.move = null;
    if (hit.kind === 'hostile' && typeof campTgtHold === 'function') campTgtHold(C, hit.id); // it is THE target held, as a click on a hostile always made it (the bracket, the display)
    else if (hit.kind === 'friend' && hit.ward && typeof campFriShip === 'function') campFriShip(C, hit.ward);
    else if (hit.kind === 'rock' && hit.field && typeof campFriHoldField === 'function') campFriHoldField(C, hit.field);
  }
  S.n++; C.events.push({ type: 'clickord', who: 'hale', stage: 'give', verb: S.hale.kind, target: S.hale.target });
  return { ok: true, verb: S.hale.kind, say: campClickOrdSay(C, 'hale', verb === 'hold' ? '' : verb, verb === 'dock' ? '' : name) };
}
function campClickOrdHaleOver(C, O, f) { // is the order done by itself
  if (O.kind === 'attack') { const t = C.by[O.target]; return !t || !(t.hp > 0) || !!t.docked; }
  if (O.kind === 'guard') { const t = C.by[O.target]; return !t || !(t.hp > 0) || !!t.docked || !!t.arrived; }
  if (O.kind === 'mine') return !(C.pickups && C.pickups.length) && !(C.rocks || []).some(r => r.hp > 0);
  return false; // go: he holds there until a key
}
// ---- he stays on auto (the top of this file) ----
// `sent` is where his target was when he was sent, and its wave: THAT FIGHT IS HIS UNTIL IT IS OVER (Troy, 16 Dec 2026, playing 1.2: "selecting attack in the mission with the miners didn't engage them, and hale was docked, i don't recall asking for that").
// With his first raider dead he flew home and stood by the cruiser while the others still loaded ore: they were more than `next` from where the chase had ended, or the fight itself (3,300 px from Ceres) was past the leash, which was always measured from the
// cruiser. Now the rest of the wave he was sent at is next however far the chase took him, and the leash is measured from there as well as from the cruiser.
function campClickOrdNext(C, O, u) { // the hostile he goes for now, or null: what comes within a guard's reach of the cruiser or of him, else, in a fight, the nearest within `next` of him, else the rest of the wave he was sent at
  const K = CAMPCLICKORD.auto, F = CAMP.flight, c = C.carrier, foes = campFoes(C).filter(t => !t.docked), W = O.sent, a = W || c, out = Math.min(campDist(u, c), campDist(u, a));
  if (F.leash > 0) { if (out > F.leash) O.back = true; else if (out < F.leash * K.back) O.back = false; if (O.back) return null; }
  const on = foes.filter(t => !t.running && K.stop.indexOf(t.kind) < 0 && !(F.leash > 0 && Math.min(campDist(t, c), campDist(t, a)) > F.leash));
  return campNearest(foes, c, F.reach) || campNearest(foes, u, F.self) || (O.fight ? campNearest(on, u, K.next) : null) || (W && W.wave != null ? campNearest(on.filter(t => t.wave === W.wave), u) : null);
}
function campClickOrdAutoStep(C, O, u, down) { // true: the pilots' own flying has him this tick; false: the way to his place has (or the order is over)
  const Q = campFleetQState(C), I = C.cockpit.input;
  if (!O.auto) { O.auto = true; O.homing = false; O.fight = true; if (O.sent && C.by[O.target] && C.by[O.target].hp > 0 && C.by[O.target].running) O.sent = null; /* (he let a runner go at the leash: that fight is over) */ O.order = { type: 'attack', target: '' }; u.run = null; }
  if (O.homing) {
    if (Q.home !== 'auto') { O.homing = false; campClickOrdEnd(C, 'hale', Q.home ? 'replaced' : 'stick'); return false; } // a key of the stick (the way home read it), or a Q order
    if (I.zv || (Q.wrote !== '' && CAMPFLEETQKEYS(I) && JSON.stringify(CAMPFLEETQ.keys.map(k => I[k] || 0)) !== Q.wrote)) { campClickOrdEnd(C, 'hale', 'stick'); return false; } // HIS HAND, this very tick
  }
  if (typeof campAutoCollectWatch === 'function') campAutoCollectWatch(C, u); // (when his hull last fell: he runs no errand under fire, on his way home either)
  const t = campClickOrdNext(C, O, u), ore = !t && !down && !O.back && typeof campAutoCollect === 'function' ? campAutoCollect(C, u, campFoes(C), C.carrier) : null; // ORE A WRECK LEFT (Troy, 16 Dec 2026): no hostile to meet, so he fetches it by Noor's and Pim's own rule (src/campautocollect.js), then goes home
  O.fight = !!t;
  if (!t && !ore && !down) {
    if (!O.homing) { O.homing = true; O.kind = 'guard'; O.target = ''; u.order = O.order = { type: 'guard', at: { kind: 'carrier' } }; u.move = null; campClickOrdLift(C); Q.home = 'auto'; Q.wrote = ''; }
    return false;
  }
  if (O.homing) { O.homing = false; campClickOrdLift(C); Q.home = ''; Q.wrote = ''; O.base = JSON.stringify(CAMPCLICKORD.keys.map(() => 0)); }
  if (!t) { O.kind = ore ? 'fetch' : 'guard'; O.target = ''; if (O.order.type !== 'guard') O.order = { type: 'guard', at: { kind: 'carrier' } }; } // the pilots' Guard flies the errand (or a key is still down from before the order: Guard until it is let go)
  else { if (O.order.type !== 'attack') O.order = { type: 'attack', target: '' }; O.kind = 'attack'; O.target = t.id; O.order.target = campNearest(campFoes(C), u) === t ? '' : t.id; } // ('' is the pilots' own choice: the nearest, their partner, or the one on a friend's tail)
  u.order = O.order; return true;
}
function campClickOrdFlies(C, u, dt) {
  const S = C && C.clickord, O = S && S.hale; if (!O) return false;
  if (!u || O.id !== u.id || !campClickOrdOn(C)) { campClickOrdEnd(C, 'hale', 'lost'); return false; }
  const I = C.cockpit.input, now = JSON.stringify(CAMPCLICKORD.keys.map(k => I[k] || 0)), Q = C.fq;
  if (O.kind === 'dock') return false; // (the way home is the Q list's: it flies him and reads the keys itself; campClickOrdDrive sees it end)
  if (Q && Q.home && !(O.homing && Q.home === 'auto') && !(O.homing && !Q.home)) { campClickOrdEnd(C, 'hale', 'replaced'); return false; } // a Q order, C or X flies him now
  const down = CAMPCLICKORD.keys.some(k => !!I[k]);
  if (down && now !== O.base && !O.homing) { campClickOrdEnd(C, 'hale', 'stick'); return false; } // HIS HAND: the order is over and the stick is his, this very tick
  if (!down) O.base = now; // (a key that was down as the order was given has been let go: the next press is his hand)
  if (O.auto || (O.keep && O.kind === 'attack' && typeof campAceOn === 'function' && campAceOn() && (campClickOrdHaleOver(C, O, u) || !u.order || u.order !== O.order))) { if (!campClickOrdAutoStep(C, O, u, down && !O.homing)) return false; } // he stays on auto
  else if (campClickOrdHaleOver(C, O, u) || !u.order || u.order !== O.order) { campClickOrdEnd(C, 'hale', 'done'); return false; } // done (or the pilots' rules ended it themselves: a runner past the leash)
  const fl = C.flights, rep = CAMP.flags.repair, K = C.cockpit;
  K.settle = false; u.cockpit = false; CAMP.flags.repair = false; // for this one call he is a pilot of the wing (the dogfight takes him as one), and he does not break off to be mended: the player decides that
  try { campWingAI(C, u, dt); } finally { u.cockpit = true; CAMP.flags.repair = rep; if (C.flights !== fl) C.flights = fl || null; } // (the flights' list of this tick is the other pilots': he is not in it for them)
  u.repair = false; if (O.auto && O.kind === 'attack' && u.ace && u.ace.at === C.t && u.ace.tgt && C.by[u.ace.tgt]) O.target = u.ace.tgt; // (the one he really went for: the picture's line goes to it)
  const B = K.boost; if (B) { B.on = false; if (C.t >= B.until) B.en = Math.min(CAMP.cockpit.store.max, B.en + CAMP.cockpit.store.regen * dt); if (B.locked && B.en >= CAMP.cockpit.store.max * CAMP.cockpit.store.back) B.locked = false; B.flare = Math.max(0, B.flare - dt * 3); B.th += (0 - B.th) * Math.min(1, dt * 8); B.fx += (0 - B.fx) * Math.min(1, dt * 10); } // the boost store fills as it does with the key up
  if (typeof campCockpitMendTick === 'function') campCockpitMendTick(C, dt);
  if (K.aim) K.aim = null; // (the stick's own gun marker: the pilots' aim is not it)
  return true;
}
const campClickOrdAuto = (C, u) => { const O = C && C.clickord && C.clickord.hale; return !!O && !!O.auto && !!u && O.id === u.id; }; // he is on auto: nobody has the stick (the order ends the tick a key is touched)
const campClickOrdFlying = C => { const O = C && C.clickord && C.clickord.hale; return !!O && O.kind !== 'dock' && !!C.cockpit && C.cockpit.id === O.id; };

// ---- the cruiser ----
function campClickOrdCruiserRow(C, hit) { // the autopilot's own row for what was clicked (src/campnav.js campNavRows), so the trip is one it already knows
  const rows = typeof campNavRows === 'function' ? campNavRows(C) : [], f = campClickOrdHale(C);
  if (hit.kind === 'hale' && f) return { id: 'ship:' + f.id, of: 'ship:' + f.id, kind: 'ship', ref: f.id, name: hit.name, moving: true, x: f.x, y: f.y }; // (the row "Cruiser, come to me" flies: src/campcockpit.js campCockpitCome)
  if (hit.kind === 'hostile' || hit.kind === 'friend') return rows.find(r => r.ref === hit.id && r.id !== 'goal' && r.kind !== 'wing') || null;
  if (hit.kind === 'rock') return rows.find(r => r.kind === 'rock' && r.ref === hit.id) || null;
  if (hit.kind === 'place') return rows.find(r => r.id === hit.id) || null;
  if (hit.kind === 'point') { if (typeof campWpSet !== 'function' || !campWpSet(C, hit.x, hit.y)) return null; return campWpRow(C); } // the flag a click on nothing always set
  return null;
}
function campClickOrdCruiserGive(C, hit) {
  const S = campClickOrdState(C), c = C.carrier; if (!c || !(c.hp > 0) || C.result) return { ok: false, none: true };
  const verb = hit.kind === 'hostile' ? 'attack' : hit.kind === 'hale' || hit.kind === 'friend' ? 'guard' : hit.kind === 'rock' ? 'mine' : hit.kind === 'place' || hit.kind === 'point' ? 'go' : '';
  if (!verb) return { ok: false, none: true };
  const row = campClickOrdCruiserRow(C, hit); if (!row) return { ok: false, none: true };
  const n0 = C.events.length, N = campNavGo(C, row, false); if (!N) return { ok: false, none: true };
  for (let i = C.events.length - 1; i >= n0; i--) if (C.events[i].type === 'nav') C.events.splice(i, 1); // (the autopilot's own line speaks of a steering key; she has none here: the order's sentence is said instead)
  N.click = true; c.park = false;
  S.cruiser = { kind: verb, target: hit.unit ? hit.unit.id : hit.kind === 'rock' ? hit.id : '', nav: N.id, at: C.t };
  S.n++; C.events.push({ type: 'clickord', who: 'cruiser', stage: 'give', verb, target: S.cruiser.target });
  return { ok: true, verb, say: campClickOrdSay(C, 'cruiser', verb === 'go' ? '' : verb, hit.name) };
}
function campClickOrdDrive(C, dt) {
  const S = C && C.clickord; if (!S) return;
  if (S.sel && typeof campHalePickSync === 'function') campHalePickSync(C); // (Hale picked, and the stick given up or taken again: the pick goes with him, src/camphalepick.js)
  if (S.hale && (!C.cockpit || C.cockpit.id !== S.hale.id || (S.hale.kind === 'dock' && (!C.fq || C.fq.home !== 'dock')))) { if (S.hale.kind === 'dock') { const dk = !!(C.fq && C.fq.docked); S.hale = null; C.events.push({ type: 'clickord', who: 'hale', stage: 'end', why: dk ? 'done' : 'stick' }); } else campClickOrdEnd(C, 'hale', 'lost'); } // (his order's upkeep when the cockpit's step no longer asks: he docked, was lost, or the stick moved to another ship)
  if (!S.cruiser) return;
  const N = C.nav; if (!N || !N.on || !N.click || N.id !== S.cruiser.nav) { campClickOrdEnd(C, 'cruiser', 'done'); return; } // the trip is over, or another took its place (a Q order, the map): so is the order
  if (C.result || !campClickOrdOn(C) || typeof campNavTarget !== 'function') return;
  const c = C.carrier, t = campNavTarget(C, N); if (!c || !(c.hp > 0) || !t) return;
  const K = CAMPCLICKORD.cruiser, stop = campNavStop(N.kind, t), dx = t.x - c.x, dy = t.y - c.y, dist = Math.hypot(dx, dy) || 1;
  if (N.moving && dist <= stop * 2.2) return; // beside a ship that moves: the fleet orders' own cruise control has her (campFleetQDrive: her speed eased to the ship's, the engines still)
  const fx = typeof campPowerFx === 'function' ? campPowerFx(C) : { speed: 1, accel: 1 }, maxSp = CAMP.carrier.speed * fx.speed, foe = S.cruiser.kind === 'attack', tvx = foe ? 0 : t.vx || 0, tvy = foe ? 0 : t.vy || 0, inp = C.input; // (a hostile darts about: on the way to it she flies at where it is, not with each of its turns)
  const g = Math.max(-K.back, Math.min(maxSp, (dist - stop) * K.gain)); // the speed she may close at for the way left
  let wx = tvx + dx / dist * g, wy = tvy + dy / dist * g; const w = Math.hypot(wx, wy); if (w > maxSp) { wx *= maxSp / w; wy *= maxSp / w; }
  const ex = wx - c.vx, ey = wy - c.vy, e = Math.hypot(ex, ey), cap = CAMP.carrier.accel * fx.accel * dt, st = Math.min(cap, e * Math.min(1, K.ease * dt)); // one step toward the speed asked: a share of what she is short of, never more than her engine gives
  const head = w > 8 ? Math.atan2(wy, wx) : c.rot, diff = campWrap(head - c.rot), ux = e > 1e-6 ? ex / e : 0, uy = e > 1e-6 ? ey / e : 0, ca = Math.cos(c.rot), sa = Math.sin(c.rot);
  inp.turn = Math.max(-1, Math.min(1, diff * CAMP.nav.steer * K.turn)); inp.brake = false; inp.strafe = 0; inp.boost = false; inp.reverse = false; inp.thrust = 0;
  const along = (ux * ca + uy * sa) * st, share = cap > 0 ? along / cap : 0;
  const lit = S.cruiser.lit = Math.abs(diff) < K.line && share >= (S.cruiser.lit ? K.burn / 3 : K.burn); // (once lit the burn fades out to a third of the line it was lit at: one burn, not a flicker about the line)
  if (lit) { inp.thrust = Math.min(1, share); c.vx += ux * st - ca * along; c.vy += uy * st - sa * along; } // a real speeding-up along the nose is the ENGINE's, a share of its push (campCarrier gives it); the rest of the step is eased
  else { const nx = c.vx + ux * st, ny = c.vy + uy * st; if (Math.abs(diff) < K.line || Math.hypot(nx, ny) <= Math.hypot(c.vx, c.vy) + 1e-9) { c.vx = nx; c.vy = ny; } } // slowing and sideways: eased, the engine still; a speeding-up waits for the nose, as the thrust did
}

// ---- the click ----
function campClickOrdGive(C, who, hit) { if (who === 'hale') { const r = campClickOrdHaleGive(C, hit); if (r.ok && r.verb === 'attack') { const H = C.clickord.hale, t = hit.unit; H.keep = true; H.sent = t ? { x: t.x, y: t.y, wave: t.wave } : null; } return r; } return who === 'cruiser' ? campClickOrdCruiserGive(C, hit) : { ok: false, none: true }; }
function campClickOrdClick(C, wx, wy, zoom, button) {
  const none = { used: false };
  if (typeof campRClickOn === 'function' && campRClickOn(C)) return campRClickClick(C, wx, wy, zoom, button); // LEFT SELECTS, RIGHT ORDERS (src/camprclick.js; CAMP.flags.rclick): the selection stays, and the order is this file's own campClickOrdGive
  if (button !== 'left' || !campClickOrdOn(C) || C.result) return none;
  const S = campClickOrdState(C); if (S.sel && C.t - S.selAt > CAMPCLICKORD.selMs) S.sel = '';
  const hit = campClickOrdHit(C, wx, wy, zoom); if (!hit) return none;
  if (!S.sel) {
    if (hit.kind !== 'hale' && hit.kind !== 'cruiser') return none; // nothing of yours picked: the click is the old click's
    if (hit.kind === 'hale' && C.fq && C.fq.docked) return none;
    S.sel = hit.kind; S.selAt = C.t; S.n++; return { used: true, ok: true, say: hit.name };
  }
  if (hit.kind === S.sel) { S.sel = ''; return { used: true, ok: true, say: '' }; } // the picked ship again: the pick is let go
  const r = campClickOrdGive(C, S.sel, hit);
  if (!r.ok) return { used: true, ok: false, say: '' }; // a pair that is left out: nothing happens, and the pick stands
  S.sel = ''; return { used: true, ok: true, say: r.say, verb: r.verb };
}
function campClickOrdShow(C) {
  const S = C && C.clickord; if (!S || !campClickOrdOn(C)) return { sel: '', selUnit: null, list: [], n: 0 };
  const keep = typeof campRClickOn === 'function' && campRClickOn(C), sel = S.sel && (keep || C.t - S.selAt <= CAMPCLICKORD.selMs) ? S.sel : '', f = campClickOrdHale(C), list = []; // (left selects, right orders: no clock lets the selection go)
  const at = (O, who, unit) => { if (!O || !unit || !(unit.hp > 0)) return; const t = O.target && C.by[O.target] && C.by[O.target].hp > 0 ? C.by[O.target] : O.target ? (C.rocks || []).find(r => r.id === O.target && r.hp > 0) : null; const to = t ? { id: t.id, x: t.x, y: t.y, r: t.r || 0 } : O.to ? { x: O.to.x, y: O.to.y, r: 0 } : who === 'cruiser' && C.nav ? { x: C.nav.x, y: C.nav.y, r: 0 } : null; if (to) list.push({ who, unit, kind: O.kind, to, at: O.at }); };
  at(S.hale, 'hale', f && S.hale && S.hale.id === f.id ? f : null); at(S.cruiser, 'cruiser', C.carrier);
  if (S.wing) Object.keys(S.wing).forEach(id => { const W = S.wing[id], u = C.by[id], o = u && u.hp > 0 && !u.docked ? u.order : null; const t = W.guard && C.by[W.guard] && C.by[W.guard].hp > 0 ? C.by[W.guard] : null; if (W.guard) { if (o && o === W.order && t) list.push({ who: 'pilot', unit: u, kind: 'guard', to: { x: t.x, y: t.y, r: t.r || 0 }, at: W.at }); else delete S.wing[id]; } else if (o && o.type === 'hold' && o.at && o.at.x === W.x && o.at.y === W.y) list.push({ who: 'pilot', unit: u, kind: 'go', to: { x: W.x, y: W.y, r: 0 }, at: W.at }); else delete S.wing[id]; }); // a wing pilot sent to a point by a right click (src/camprclick.js): the line stands while that Hold is his order; told to GUARD a ship of yours by one (CAMP.flags.rguard): while that very Guard is his order and the ship lives
  return { sel, selUnit: sel === 'hale' ? f : sel === 'cruiser' ? C.carrier : null, list, n: S.n };
}
