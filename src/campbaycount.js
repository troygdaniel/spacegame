// ---------- THE BAY'S COUNTDOWN: how long until he is ready, while he is aboard (Troy, 22 Dec 2026, playing: "while "in the bay" .. a countdown would be good"; then "the left side.. thats where the timer should show.. bay countdown.. for hale") ----------
// Aboard the cruiser (after D or 0 docks him) the crew works by itself and nothing said how long. Now a small row ON THE LEFT, with the ship he flies (the page HUD's left panel, .ph-ship; the row is
// .ph-bay, drawn by src/campbaycountdraw.js right under that panel, or in its place when the panel is not up), says "Hale" and counts the seconds down with a plain word for what is counted.
// The small docking panel in the middle (src/campdock0.js campDock0Panel) is as it was. EVERY CLOCK THAT RUNS WHILE HE IS ABOARD, and its length (CAMPDOCK0 and CAMP.repair, read when asked, never copied here):
//   landing        CAMPDOCK0.landMs (0.9 s): eased onto the deck                                              "Landing 1"
//   the turn-round only when he needs it (campDock0Needs: hull, rack, pulses): he stands CAMPDOCK0.readyMs (0.35 s) on the deck, the lift takes him down (sinkMs, 1.1 s), Refuel and Rearm and repair
//                  (stepMs, 0.45 s each with ore; with no ore to spare half of CAMP.repair.time x slow each, 8 s), the lift brings him up (sinkMs, 1.1 s): about 3.5 s with ore.
//                  He may leave at any moment of it (0 or Up), so the row says both:                              "Ready in 3" and, smaller, "0 or Up: launch now"
//   the repair     a hurt hull is mended below (CAMP.flags.slowmend: CAMP.repair.dockSecs, 15 s for a whole hull, a share for a part, at least dockMin 2 s; with no ore x slow, at most dockMax 30 s) and he
//                  CANNOT leave until it is done: the game's own count of it (campDock0FixWait, the same number the docking panel's "Repairing your fighter: 7 s" shows)      "Repairs 7"
//   leaving        the lift up when he, or an order, has asked to go (what is left of sinkMs; an order then stands him CAMPDOCK0.orderMs, 0.4 s, on the deck):   "Launch in 1"
//   nothing timed  on the deck, ready: how to launch                                                           "0 or Up: launch"
// NOT IN THE BAY, and not changed: shot down, the pilot's pod is away CAMP.repair.pod (20 s) and the line over his bars already counts it ("New fighter in 14 s", src/camphurthud.js); at a mission's start he
// sits in the bay until HIS OWN KEY launches him (src/campkeylaunch.js): that wait has no clock, it ends on his key, and its prompt already says which. Only Hale's own wait is shown: no wingman's.
// The number is the sim's own: what is left of the stage he is in plus the stages still to come, each from the same function the step uses (campDock0StepMs), with the ore's answer and the hull's share read
// ahead the way the step will read them. A VIEW: nothing here writes to the battle. Pure (no Phaser): tests/baycount.mjs.
// Switch: CAMP.flags.baycount (ON; set here), ?baycount=0 in the address: no row. Only the one button way (campDock0One); the old menu (?dockone=0) is as it was.
//   campBayCountOn()        the switch
//   campBayCount(C)         null (nothing is timed), or { id: 'land' | 'ready' | 'launch' | 'fix', ms, secs, free: may he leave now }
//   campBayCountRow(C)      the left row while he is aboard: null (he is not), or { who, line, note, n (the seconds, 0: nothing is timed), id }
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
  if (typeof campDock0FixHolds === 'function' && campDock0FixHolds(C)) { const n = campDock0FixWait(C); return n > 0 ? { id: 'fix', ms: n * 1000, secs: n, free: false } : null; } // the repair that holds him: the game's own count of it (campDock0FixWait)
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
const CAMPBAYCOUNT_ABOARD = ['landing', 'deck', 'lowering', 'hangar', 'raising'];
function campBayCountRow(C) {
  if (!campBayCountOn() || !C || !C.dock0 || C.result || typeof uiText !== 'function' || typeof campDock0On !== 'function' || !campDock0On(C) || !campDock0One(C) || CAMPBAYCOUNT_ABOARD.indexOf(C.dock0.st) < 0) return null;
  const M = campBayCount(C), key = typeof campDock0Key === 'function' ? campDock0Key() : '', T = (k, v) => { const t = uiText('baycount.' + k, v); return t && t.indexOf('baycount.') !== 0 ? t : ''; };
  const who = (typeof campNumName === 'function' && campNumName(C, 'hale')) || 'Hale';
  if (!M) return C.dock0.go ? null : { who, id: '', n: 0, line: T('out', { key }), note: '' }; // nothing is timed: how to launch (he is leaving with no clock left: nothing)
  return { who, id: M.id, n: M.secs, line: T(M.id, { n: M.secs }), note: M.free ? T('now', { key }) : '' };
}
