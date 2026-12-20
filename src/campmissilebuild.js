// ---------- Campaign: missiles cost ore, and R queues them (cards space-game-missiles-cost-ore and space-game-missile-queue; Troy, 24 Nov 2026) ----------
// "Building missiles takes ore. Automatic, but only when down to 0 missiles; and a key to build when not at 0 so he can reload in calm times: R, shown as a row on the Q list." Then: "hitting R multiple times shows me how many are queued."
// The magazine no longer fills itself. A missile is BUILT, and a build costs CAMP.missile.cost ore (20), paid when it starts, and takes CAMP.missile.reload ms (the old reload time, now the build time).
//   AT ZERO the ship builds ONE missile by itself, if the ore allows, so the pilot is never stuck with an empty rack. It does not build while there is one left.
//   R (the order 'reload': the key, the Q list's row Reload missiles, and the words "reload missiles") QUEUES ONE missile; presses add up, at most to the empty slots of the rack (a press with every empty slot spoken for says so), and the queue is
//   built one after another, each 20 ore taken when its build starts. A press the ore cannot pay for (the ore must cover every missile still waiting, with the new one) is refused in words; if the ore runs short LATER (it was spent elsewhere)
//   the queue stops where it is and the radio says so (camp.say.rackdry). Loot (a wreck's missiles) still goes straight into the rack (campMissileAdd, src/campaign.js) and cuts the queue to the slots left.
// The state is plain numbers on the battle: C.reloadAt (when the missile being built is done, ms of the battle's clock; 0: none is building) and C.queued (missiles waiting for their build to start, the one being built not counted).
//   The status line's +n is the missiles on their way: the queue and the one building (pending).
//   campMissileStep(C)          every frame (campMissiles): a build that is done goes into the rack; a new one starts when the queue (or a rack at zero) asks for one and the ore is there
//   campMissileState(C)         what the HUD and the rows say (pure): { state: 'building' | 'noore' | 'ready' | 'full', secs, rack, cost, n, cap, queued, pending }
//   campReloadDo(C, dry)        the order 'reload' (campDo, src/campaign.js): refused in words when the rack is full, every empty slot is queued already, or the ore is short; else it queues one more (and starts it at once when nothing is building)
//   campReloadPlan(C)           what R would do now, pure: { missing, building, queued, pending, free, afford, need, n, ore, cost }  (the empty slots, a build under way, the missiles waiting, both together, the slots no one is on the way to, whether the ore pays one more, the ore it would take, 1 or 0 missiles one press queues, the ore that one costs)
// THEY REBUILD BY THEMSELVES NOW (Troy, 17 Dec 2026: "missiles rebuild automatically"; CAMP.missile.auto): while the rack is not full the ship starts the next build as the last one lands, one at a time, 20 ore and a build time each,
//   and ONLY from the ore over the shield's reserve (CAMP.ore.reserve, campOreSpare: src/campaign.js). With no spare ore the builds stop, a rack at zero included, and the rack empties as he fires; they start again by themselves when ore comes in.
//   R still works as it did (it queues, the count shows +n, its refusals are in words, and it too can spend only the spare ore), but the ship now builds the same missiles without it: nobody needs R any more. A queue that outlives the
//   spare ore is dropped with the old line (camp.say.rackdry); the state 'noore' is now "the rack is not full, nothing is building and the spare ore does not pay one" (the HUD's reason why the missiles stopped).
// The pure half: no Phaser, no page; tests/campmissilecost.mjs and tests/orelife.mjs run it in Node.

const campMissileCost = () => Math.max(0, Math.floor(CAMP.missile.cost || 0)); // ore a missile costs to build (0: they are free, as they were)
const campMissileOre = C => typeof campOreSpare === 'function' ? campOreSpare(C) : Math.floor(C.ore || 0); // the ore a missile may be built from: the whole ore over the shield's reserve (Troy, 17 Dec 2026; it was the whole store)
const campMissileAuto = C => CAMP.missile.auto === true && C.missiles < Math.min(C.magazine, CAMP.missile.max); // the rack is not full: the ship builds the next one by itself

function campReloadPlan(C) {
  const cost = campMissileCost(), have = campMissileOre(C), building = C.reloadAt > 0 ? 1 : 0, queued = Math.max(0, C.queued || 0), missing = Math.max(0, C.magazine - C.missiles), pending = building + queued, free = Math.max(0, missing - pending);
  const need = (queued + 1) * cost, afford = cost <= 0 || have >= need; // the ore must pay every missile still waiting, with the one this press adds (the build under way is paid)
  const n = free > 0 && afford ? 1 : 0;
  return { missing, building, queued, pending, free, afford, need, n, ore: n * cost, cost };
}

// the build and the queue, once a frame
function campMissileStep(C) {
  const cost = campMissileCost();
  if (C.reloadAt && C.t >= C.reloadAt) { C.reloadAt = 0; C.missiles = Math.min(CAMP.missile.max, C.missiles + 1); C.events.push({ type: 'mbuilt' }); } // the missile is done: into the rack
  const room = Math.max(0, C.magazine - C.missiles) - (C.reloadAt ? 1 : 0); // the empty slots no build is on its way to
  if ((C.queued || 0) > room) C.queued = Math.max(0, room); // the rack was filled from outside (loot): the queue is cut to the slots left
  if (C.reloadAt || !((C.queued || 0) > 0 || C.missiles <= 0 || campMissileAuto(C))) return; // building already, or nothing asks for one: a rack that is not full builds by itself (CAMP.missile.auto; off: only a rack at zero)
  if (campMissileOre(C) >= cost) { C.ore -= cost; C.reloadAt = C.t + campReload(C); if (C.queued > 0) C.queued--; return; } // the ore is paid now, the missile is done in a build time
  if (C.queued > 0) { C.queued = 0; campSay(C, 'camp.say.rackdry', { n: C.missiles }); } // the queue ran out of ore: it stops where it is, and says so
}

// a fighter is recharged (its mend is done, at the cruiser or in the hands of the pilot): the rack loads AT ONCE for the ore (card space-game-recharge-missiles-instant; Troy, 5 Dec 2026: "when recharging a fighter, if there is enough ore.. give me the missiles immediately").
// The build under way is finished now (it was paid), the queue is built now (each missile paid as it is), and the empty slots left are filled while the ore pays, CAMP.missile.cost each as ever; short of ore it stops where the ore does and today's build/queue goes on.
// Returns how many missiles went in. The repair time and the shield are not touched.
function campMissileFillNow(C) {
  if (!C || !C.magazine) return 0;
  const cost = campMissileCost(), was = C.missiles, room = () => Math.max(0, Math.min(C.magazine, CAMP.missile.max) - C.missiles);
  if (C.reloadAt > 0 && room() > 0) { C.reloadAt = 0; C.missiles++; } // the one under way is paid: it is done now
  while (room() > 0 && (cost <= 0 || campMissileOre(C) >= cost)) { C.ore -= cost; C.missiles++; if ((C.queued || 0) > 0) C.queued--; } // the queued ones first, then any empty slot
  if ((C.queued || 0) > room()) C.queued = room();
  if (typeof campZvRefill === 'function') campZvRefill(C); // the fighter's pulse charge is full too (src/camplockon.js, card space-game-z-volley)
  if (C.missiles > was) { C.events.push({ type: 'mbuilt' }); }
  return C.missiles - was;
}

// THE DOCK'S RELOAD (Troy, 19 Dec 2026: "docking should reload my missles"; asked what it costs: each one costs ore, and with too little ore it reloads what the ore pays for). Hale's stop in the hangar (src/campdock0.js, the step
// Rearm and repair) calls this where it called campMissileFillNow: the same load, at R's own price (CAMP.missile.cost a missile), from the ore over the shield's reserve (CAMP.missile.dockDeep true: from the whole store), and it
// REMEMBERS what it did so the deck can say it: C.dockReload = { n: missiles bought now, ore: what they cost, left: empty slots still open, built: 1 when a build already under way (paid before) was finished, at }.
// Returns that record, or null when the rack had no room (nothing to say). Switch: CAMP.flags.dockreload (?dockreload=0); off, the callers use campMissileFillNow as before. Pure: tests/dockreload.mjs.
const campDockReloadAddrOff = () => { try { return typeof location !== 'undefined' && !!location && /[?&]dockreload=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || '')); } catch (e) { return false; } };
const campDockReloadOn = () => typeof campFlag === 'function' && campFlag('dockreload') && !campDockReloadAddrOff();
const campDockReloadOre = C => (CAMP.missile.dockDeep === true ? Math.max(0, Math.floor((C && C.ore) || 0)) : campMissileOre(C)); // the ore the dock may spend on missiles
function campDockReload(C) {
  if (!C || !C.magazine) return null;
  const cost = campMissileCost(), room = () => Math.max(0, Math.min(C.magazine, CAMP.missile.max) - C.missiles), was = C.missiles, ore0 = C.ore;
  if (room() <= 0) { if (typeof campZvRefill === 'function') campZvRefill(C); C.dockReload = null; return null; } // a full rack: only the pulses (as campMissileFillNow)
  let built = 0, n = 0;
  if (C.reloadAt > 0) { C.reloadAt = 0; C.missiles++; built = 1; } // the one under way was paid when its build began: it is done now, and is not counted as bought here
  while (room() > 0 && (cost <= 0 || campDockReloadOre(C) >= cost)) { C.ore -= cost; C.missiles++; n++; if ((C.queued || 0) > 0) C.queued--; }
  if ((C.queued || 0) > room()) C.queued = room();
  const R = C.dockReload = { n, ore: Math.round(ore0 - C.ore), left: room(), built, at: C.t };
  if (typeof campZvRefill === 'function') campZvRefill(C); // his pulses too, at their own price (not in the line: it speaks of missiles)
  if (C.missiles > was) C.events.push({ type: 'mbuilt' });
  return R;
}
// THE DECK SAYS WHAT THE RELOAD DID (Troy's batch of 19 Dec 2026, change 16: "3 missiles reloaded, -45 ore"): the key and its numbers for a record of campDockReload, or null when there is nothing to say (a full rack; only a build
// already under way was finished). Keys (content/text/dock0.md, shown in the deck's amber, in place of "Guns loaded. The hull is sound."): dock0.reload.done / .done1 (all, one), .short / .short1 (some: the ore ran short), .none (the ore paid for none)
function campDockReloadLine(R) {
  if (!R) return null;
  const vars = { n: R.n, ore: R.ore, left: R.left };
  if (R.n <= 0) return R.built ? null : { key: 'dock0.reload.none', vars };
  return { key: 'dock0.reload.' + (R.left > 0 ? 'short' : 'done') + (R.n === 1 ? '1' : ''), vars };
}

// what the status block and the Q list's row say: building (with the seconds), no ore (the rack is at zero and nothing is building), ready, or full; queued and pending: the missiles waiting, and those with the one under way
function campMissileState(C) {
  const cost = campMissileCost(), queued = Math.max(0, C.queued || 0), pending = queued + (C.reloadAt > 0 ? 1 : 0), out = { state: 'ready', secs: 0, rack: pending > 0, cost, n: C.missiles, cap: C.magazine, queued, pending };
  if (C.reloadAt > 0) { out.state = 'building'; out.secs = Math.max(0, Math.ceil((C.reloadAt - C.t) / 1000)); return out; }
  if ((C.missiles <= 0 || campMissileAuto(C)) && campMissileOre(C) < cost) { out.state = 'noore'; return out; } // the builds have stopped for want of spare ore (auto off: only said of a rack at zero)
  if (C.missiles >= C.magazine) out.state = 'full';
  return out;
}

// the order 'reload' (R, the Q list's row, "reload missiles"): the refusals in words, else one more missile is queued (and starts at once when nothing is building)
function campReloadDo(C, dry) {
  if (!dry) (C.keysUsed || (C.keysUsed = {})).reload = true; // R has been pressed (the key or the Q list's row; a refusal too): the key row's teaching chip for it goes quiet (src/campteach.js, card space-game-b10-c9-teach-r)
  const P = campReloadPlan(C);
  if (P.missing <= 0) return campNo('rackfull');
  if (P.free <= 0) return campNo('reloading'); // every empty slot has a missile on its way already
  if (!P.afford) return Math.floor(C.ore || 0) >= P.need ? campNo('orereserve', { n: campOreReserve() }) : campNo('noore2', { need: P.need, have: Math.floor(C.ore || 0) }); // the ore does not pay for one more: the store is short, or what is left is the shield's reserve (Troy, 17 Dec 2026), and the words say which
  if (dry) return campYes('reload', { n: P.pending + 1, ore: P.need });
  C.queued = (C.queued || 0) + 1;
  campMissileStep(C); // the first build starts now when nothing was building (the ore is paid): the HUD shows it this frame
  return campYes('reload', { n: P.pending + 1, ore: P.need });
}
