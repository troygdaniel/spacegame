// ---------- NO LAUNCH AT A MISSION'S START: THE FLIGHT BEGINS WITH THE THREE OUT BESIDE THE CRUISER (Troy, 23 Dec 2026) ----------
// Troy, playing: "the undocking.. its a waste of time.. i skip it. just load the mission with the ships beside the cruiser."
// A mission's flight no longer begins with a launch. No picture of the bay, no lifts, no catapult, no flight status check, nothing to skip: the flight starts at once with Hale (the fighter he flies), Noor and Pim
// out beside the cruiser, each in the place its formation gives it, at her speed, nose with hers, and he has the stick.
//   SKIPPED   only the launch at the START of a flight, in every form it had: the walk-in's last scene 'launch' (src/walklaunch.js: the rear bay's launch src/rearbaydraw.js 'long' and 'short' with its hatches
//             src/launchac.js, its side view src/hangarplay.js and its held check src/campkeylaunch.js; the old pictures src/walklaunchdraw.js and src/bayview.js). The walk ends at that scene and the mission starts.
//   KEPT      everything else: the docking after a win (rbayStart 'dock', src/walkin.js), key 0 / D and the launch after a repair (src/campdock0.js), the fighters going aboard before a slip and coming out after
//             it (src/slipdock.js), the cruiser at an outpost (src/dockfly.js), the walk-in's rooms and briefing, the intro film, the opening. First Flight and the Flight Lab (C.lab) never had a launch: untouched.
//   THE PLACES are not new numbers. The fleet orders' formation where they are on (src/campfleetq.js: order 1's V on the cruiser, Hale at its point, a pilot back on each side), else a flight's own place beside
//             her (src/campflight.js); both through campFlightSlot, so a place that would lie on her is beside her (src/wingspots.js). It is where each of them flew to by itself after the launch.
//   THE SIM   nothing but where the three start: their place, her velocity, her heading. The launch settle is not asked for (he is at rest: there is nothing to stop), and the three 'launch' events of the bay's
//             emptying are taken back (no bay light, no beep, no climb off the deck: they were out). u.launchAt stays, so the dock prompt waits as it did after a launch (src/campkeylaunch.js).
//   THE STORY reads the battle's clock (C.t), which never ran during the launch (the scene's mode 'bay' did not step the sim): every beat, timer and hint comes when it did, counted from the flight's first frame.
//             The lines that were the bay's own (deck control's check, "cleared to launch", the launch's caption) are not shown or said.
// THE SWITCH: CAMP.flags.startout (ON), ?startout=0 in the address: the launch as it was, to the number. (CAMP.bay.startOut is another thing: the sim's own rule that the bay is emptied at a mission's start.)
// PURE (no Phaser, no page, no clock): tests/startout.mjs. Called by the scene when it makes the battle (src/campaignscene.js makeCamp, after campCockpitStartPilot; never by campNew: the bots and the suites start
// as they always did) and asked by the walk's launch scene and the scene's afterIntro.
//   startoutOn()            the switch
//   startoutSlot(C, u)      PURE: the place u starts in beside the cruiser: { x, y, face } or null
//   startoutPlace(C)        puts the pilots that are out there; returns how many it put (0: off, a lab battle, no cruiser)
const STARTOUT = { addr: 'startout', memo: { s: null, v: null } };
function startoutAddrOff() {
  try {
    const s = typeof location !== 'undefined' && location && typeof location.search === 'string' ? location.search : '', M = STARTOUT.memo;
    if (M.s !== s) { M.s = s; M.v = /[?&]startout=(0|off|false|no)(?:&|#|$)/i.test(s); }
    return M.v;
  } catch (e) { return false; }
}
const startoutOn = () => typeof CAMP === 'object' && !!CAMP && !!CAMP.flags && !!CAMP.flags.startout && !startoutAddrOff();
function startoutSlot(C, u) {
  const c = C && C.carrier; if (!c || !u) return null;
  let s = null;
  if (u.cockpit && typeof campFleetQOn === 'function' && campFleetQOn(C) && typeof campFleetQSlotAt === 'function') { if (typeof campFleetQState === 'function') campFleetQState(C); s = campFleetQSlotAt(C, 'hale', 0); } // the point of the V (the fleet orders' own state is made as its first tick makes it)
  if (!s && typeof campFlightSlot === 'function') s = campFlightSlot(C, u, c);
  if (!s || !Number.isFinite(s.x) || !Number.isFinite(s.y)) return null;
  return { x: s.x, y: s.y, face: Number.isFinite(c.rot) ? c.rot : 0 };
}
function startoutPlace(C) {
  if (!startoutOn() || !C || C.lab || !C.carrier || !(C.carrier.hp > 0) || !Array.isArray(C.ships)) return 0;
  const c = C.carrier, num = u => parseInt(String(u.id).split('-')[1], 10) || 0;
  const out = C.ships.filter(u => u.team === 'earth' && u.kind === 'fighter' && u.hp > 0 && !u.docked && u.launchAt === C.t).sort((a, b) => (a.cockpit ? -1 : b.cockpit ? 1 : num(a) - num(b))); // the ones the bay let out as the battle was made; the flown one first
  const put = {}; let n = 0;
  out.forEach(u => {
    const s = startoutSlot(C, u); if (!s) return;
    u.x = s.x; u.y = s.y; u.vx = c.vx || 0; u.vy = c.vy || 0; u.rot = s.face; put[u.id] = true; n++;
  });
  if (!n) return 0;
  if (C.cockpit && put[C.cockpit.id]) C.cockpit.settle = false;                                           // he is at rest beside her: no launch to settle
  if (Array.isArray(C.events)) C.events = C.events.filter(e => !(e && e.type === 'launch' && put[e.id])); // they were out: the bay let nobody go
  return n;
}
