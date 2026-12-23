// ---------- THE BAY'S COUNTDOWN: how long until he is ready, while he is aboard (Troy, 22 Dec 2026, playing: "while "in the bay" .. a countdown would be good") ----------
// Aboard the cruiser (after D or 0 docks him) the crew works by itself and the small docking panel (src/campdock0.js campDock0Panel, drawn by src/campdock0draw.js) said only where he was. Now its one line of words
// counts the seconds down, with a plain word for what is counted. EVERY CLOCK THAT RUNS WHILE HE IS ABOARD, and its length (CAMPDOCK0 and CAMP.repair, read when asked, never copied here):
//   landing        CAMPDOCK0.landMs (0.9 s): eased onto the deck                                              "Landing: 1 s"
//   the turn-round only when he needs it (campDock0Needs: hull, rack, pulses): he stands CAMPDOCK0.readyMs (0.35 s) on the deck, the lift takes him down (sinkMs, 1.1 s), Refuel and Rearm and repair
//                  (stepMs, 0.45 s each with ore; with no ore to spare half of CAMP.repair.time x slow each, 8 s), the lift brings him up (sinkMs, 1.1 s): about 3.5 s with ore.
//                  He may leave at any moment of it (0 or Up), so the line says both:                              "Ready in 3 s   0 or Up: launch now"
//   the repair     a hurt hull is mended below (CAMP.flags.slowmend: CAMP.repair.dockSecs, 15 s for a whole hull, a share for a part, at least dockMin 2 s; with no ore x slow, at most dockMax 30 s) and he
//                  CANNOT leave until it is done. That line was counted already and is kept as it is (dock0.one.fix: "Repairing your fighter: 7 s"; campDock0FixWait). This file adds nothing to it.
//   leaving        the lift up when he, or an order, has asked to go (what is left of sinkMs; an order then stands him CAMPDOCK0.orderMs, 0.4 s, on the deck):   "Launch in 1 s"
//   nothing timed  on the deck, ready: how to launch, as before (dock0.one.out: "0 or Up: launch").
// NOT IN THE BAY, and not changed: shot down, the pilot's pod is away CAMP.repair.pod (20 s) and the line over his bars already counts it ("New fighter in 14 s", src/camphurthud.js); at a mission's start he
// sits in the bay until HIS OWN KEY launches him (src/campkeylaunch.js): that wait has no clock, it ends on his key, and its prompt already says which.
// The number is the sim's own: what is left of the stage he is in plus the stages still to come, each from the same function the step uses (campDock0StepMs), with the ore's answer and the hull's share read
// ahead the way the step will read them. A VIEW: nothing here writes to the battle. Pure (no Phaser): tests/baycount.mjs.
// Switch: CAMP.flags.baycount (ON; set here), ?baycount=0 in the address: the panel's line as it was. Only the one button way (campDock0One); the old menu (?dockone=0) is as it was.
//   campBayCountOn()        the switch
//   campBayCount(C)         null (nothing is timed), or { id: 'land' | 'ready' | 'launch', ms, secs, free: may he leave now }
//   campBayCountLine(C)     the panel's line for it, or ''
const CAMPBAYCOUNT = { addr: 'baycount', flag: 'baycount' };
if (typeof CAMP === 'object' && CAMP && CAMP.flags && CAMP.flags.baycount === undefined) CAMP.flags.baycount = true;
function campBayCountAddrOff() { try { return typeof location !== 'undefined' && !!location && new RegExp('[?&]' + CAMPBAYCOUNT.addr + '=(0|off|false|no)(?:&|#|$)', 'i').test(String(location.search || '')); } catch (e) { return false; } }
const campBayCountOn = () => typeof CAMP === 'object' && !!CAMP && !!CAMP.flags && !!CAMP.flags[CAMPBAYCOUNT.flag] && !campBayCountAddrOff();
function campBayCountWork(C) { // ms of the checks still to come below: Refuel, then Rearm and repair
  const D = C.dock0, below = D.st === 'hangar', f = typeof campDock0Hale === 'function' ? campDock0Hale(C) : null;
  // not below yet, or below with no check begun: the ore's answer and the hull's share as the step will find them
  const K = CAMP.repair, can = !(K.ore > 0) || (typeof campMendFunds === 'function' && typeof campOreSpare === 'function' ? (C.docked ? campMendFunds(C) : campOreSpare(C)) >= K.ore : true);
  const as = { dock0: { paid: below && D.paid != null ? D.paid : can, fix: below ? D.fix : campDock0FixShare(C, f), did: {} } };
  return ['fuel', 'arm'].reduce((a, id) => a + (below && D.did && D.did[id] ? 0 : below && D.run === id ? Math.max(0, D.until - C.t) : campDock0StepMs(as, id)), 0);
}
function campBayCount(C) {
  if (!campBayCountOn() || !C || !C.dock0 || C.result || typeof campDock0On !== 'function' || !campDock0On(C) || !campDock0One(C)) return null;
  const D = C.dock0, K = CAMPDOCK0, st = D.st, left = ms => Math.max(0, ms - (C.t - D.at)), out = (id, ms, free) => (ms > 0 ? { id, ms, secs: Math.max(1, Math.ceil(ms / 1000)), free } : null);
  if (typeof campDock0FixHolds === 'function' && campDock0FixHolds(C)) return null; // the repair that holds him has its own line (campDock0FixWait)
  if (D.go) return st === 'raising' ? out('launch', left(K.sinkMs) + (D.go === 'stick' ? 0 : K.orderMs), false) : st === 'deck' && D.go !== 'stick' ? out('launch', left(K.orderMs), false) : null;
  const todo = D.svc === 'todo';
  if (st === 'landing') return todo ? out('ready', left(K.landMs) + K.readyMs + K.sinkMs + campBayCountWork(C) + K.sinkMs, false) : out('land', left(K.landMs), false);
  if (st === 'raising') return out('ready', left(K.sinkMs), true);
  if (!todo) return null;
  if (st === 'deck') return out('ready', left(K.readyMs) + K.sinkMs + campBayCountWork(C) + K.sinkMs, true);
  if (st === 'lowering') return out('ready', left(K.sinkMs) + campBayCountWork(C) + K.sinkMs, true);
  if (st === 'hangar') return out('ready', campBayCountWork(C) + K.sinkMs, true);
  return null;
}
function campBayCountLine(C) {
  const M = campBayCount(C); if (!M || typeof uiText !== 'function') return '';
  const key = typeof campDock0Key === 'function' ? campDock0Key() : '', t = uiText('baycount.' + M.id + (M.id === 'ready' && M.free ? '.free' : ''), { n: M.secs, key });
  return t && t.indexOf('baycount.') !== 0 ? t : '';
}
