// ---------- KEEP THE STICK (review A3; Troy said yes, 26 Dec 2026). PRIVATE: PLAY LANE ONLY, like the story it shortens ----------
// A story mission takes the stick for its cinematics (the hail of 1.1, about 55 s after about 15 s of fighting; the slip drive, the President and the wreck, about 93 s at the end; the burn of 1.2),
// and it took it again, in full, on every retry.
//   ONCE A SAVE    a cinematic plays in full the first time. Once it has ended (watched, or skipped with Enter) in this browser's save (RVSTICK.store, beside the save), a later flight does not make
//                  him sit through it: the battle RUNS THROUGH IT FAST (C.rvFast: the scene steps the simulation RVSTICK.fast times a frame, about twenty times the pace, so the hail's 55 s are about
//                  3 s), nothing is said, and one line of recap is shown (rv.recap.*; the event { type: 'rvrecap', id, text }). It is NOT stepped over the way Enter does it: with the hail skipped
//                  the mercenaries are on the transport 55 s sooner and from where they stood, and the bot that won 4 of 8 flights won 0 of 8 (measured, 26 Dec). Run through, every ship is where
//                  the watched scene leaves it, so a retry is the same fight as the first flight, to the tick: in node (a bot, a suite) the flag changes nothing at all.
//   UNDER FIRE     a radio scene of the flight (src/m1flow.js) does not begin while the ship he flies is being hit: it waits for RVSTICK.calm s without a hit, RVSTICK.cap s at most.
//   THE NEW FIGHTER the 20 s of a replacement fighter are C.t's own and no scene adds to them; what made "20 s" into a minute was a cinematic that began while he waited (nobody has the stick in
//                  a cinematic, so it was not handed back until it ended: src/campfleetq.js campFleetQPodBack). A cinematic that is run through fast is over in about 3 s, so on a retry the wait is
//                  the 20 s; in a first viewing the cinematic still plays in full and he has the stick when it ends.
// Switch: CAMP.flags.keepstick (on), the address ?keepstick=0, the N panel's row. Pure but for the storage: no Phaser. A bot or a suite flies each battle on a clean storage, so nothing is stepped over there.
//   rvstickOn()                 the switch                         rvstickKey(C, d)       '1.1:hail', '1.2:m2burn': the name a cinematic is remembered by
//   rvstickSeen(key) / rvstickMark(key) / rvstickForget()          the memory           rvstickRecap(key)   its one line
//   rvstickStep(C)              each tick, after the story's       rvstickHold(C, F, sec) a radio scene waits (F: the flow's state, sec: its clock)
//   rvstickFast(C, now)         the flight scene's extra steps of a frame while a seen cinematic runs (now: a clock in ms)
const RVSTICK = { store: 'longhaul.campaign.scenes', calm: 1.5, cap: 8, max: 60, fast: 24, ms: 9, dt: 1 / 60 };   // fast: the most extra steps of the simulation in a frame; ms: and no longer than this in a frame; dt: s a step
function rvstickOn() {
  let on = typeof CAMP === 'object' && !!CAMP && !!CAMP.flags && CAMP.flags.keepstick === true;
  try { if (on && typeof location === 'object' && location && /[?&]keepstick=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || ''))) on = false; } catch (e) { /* no address */ }
  return on;
}
function rvstickList() { try { const a = JSON.parse((typeof localStorage !== 'undefined' && localStorage.getItem(RVSTICK.store)) || '[]'); return Array.isArray(a) ? a.filter(x => typeof x === 'string').slice(0, RVSTICK.max) : []; } catch (e) { return []; } }
const rvstickSeen = key => !!key && rvstickList().indexOf(key) >= 0;
function rvstickMark(key) { if (!key) return false; const a = rvstickList(); if (a.indexOf(key) >= 0) return true; a.push(key); try { localStorage.setItem(RVSTICK.store, JSON.stringify(a.slice(-RVSTICK.max))); return true; } catch (e) { return false; } }
function rvstickForget() { try { if (typeof localStorage !== 'undefined') localStorage.removeItem(RVSTICK.store); } catch (e) { /* storage is optional */ } }
const rvstickKey = (C, d) => (C && C.m1 && d && d.id ? (C.m1.m2 ? '1.2' : C.m1.m3 ? '1.3' : C.m1.m4 ? '2.1' : C.m1.m5 ? '2.2' : '1.1') + ':' + d.id : '');
function rvstickRecap(key) {
  if (typeof uiText !== 'function' || typeof UI_TEXT !== 'object') return '';
  const k = 'rv.recap.' + String(key).replace(':', '.'); return UI_TEXT[k] != null ? uiText(k) : uiText('rv.recap.any');
}
function rvstickStep(C) {
  if (!C || !C.m1) return;
  const R = C.rvstick || (C.rvstick = { cur: null, key: '', seen: null }), d = C.m1scene, cine = !!(C.m1cine && C.m1cine.on);
  if (R.cur && (R.cur.done || R.cur !== d)) { if (R.key && rvstickOn()) rvstickMark(R.key); R.cur = null; R.key = ''; }   // it has ended (watched or skipped): remembered
  if (C.rvFast && (!cine || C.result)) C.rvFast = false;   // the cinematics are over: the pace is his again
  if (!rvstickOn() || C.result || !d || d.done || !cine || R.cur === d || d.rvAsked) return;
  d.rvAsked = true; const key = rvstickKey(C, d); if (!key) return;
  if (R.seen == null) R.seen = rvstickList();   // (what was seen BEFORE this flight: read once a battle)
  if (R.seen.indexOf(key) < 0) { R.cur = d; R.key = key; C.rvFast = false; return; }   // (not seen: it plays, at its own pace)
  d.rvFast = true; C.rvFast = true;   // run through fast: the scene's own engine does not take it (src/m1scene.js), the story's clock says its lines (src/m1flow.js m1flowSim)
  const text = rvstickRecap(key); C.rvRecaps = (C.rvRecaps || 0) + 1;
  if (C.events) C.events.push({ type: 'rvrecap', id: key, text });
}
// the scene's line, after its own step of the battle: the extra steps of this frame while a seen cinematic is on (n: how many it made)
function rvstickFast(C, now) {
  if (!C || !C.rvFast || typeof campStep !== 'function') return 0;
  const t0 = now(); let n = 0;
  while (C.rvFast && !C.result && n < RVSTICK.fast && now() - t0 < RVSTICK.ms) { campStep(C, RVSTICK.dt); n++; }
  return n;
}
function rvstickHold(C, F, sec, ship) {   // (ship: a test's own; else the ship he flies)
  if (!rvstickOn() || !C || !F) return false;
  const me = ship || (typeof campCockpitFlown === 'function' ? campCockpitFlown(C) : null);
  const hit = !!me && me.hurtAt != null && C.t - me.hurtAt < RVSTICK.calm * 1000;
  if (!hit) { F.rvHold = null; return false; }
  if (F.rvHold == null) F.rvHold = sec;
  if (sec - F.rvHold >= RVSTICK.cap) { F.rvHold = null; return false; }   // (capped: it is said now; the wait starts again with the next scene)
  return true;
}
