// ---------- KEY 0: HALE ASKS TO DOCK, AND RUNS HIS OWN CHECKS BEFORE HE LAUNCHES (Troy, 14 Dec 2026) ----------
// Troy: "click to dock and it autopilots ... the air puffs to take off and dock. same for undocking ... flight checks before u launch.. not long ... fuel up, lower launch bay, raise launch bay, undock."
// ONE KEY, 0 (CAMP_KEYS.dock0; D is taken: it slides his fighter). Only the fighter HE flies (Hale); Noor and Pim dock and launch as they always did.
//   IN FLIGHT   0 near the cruiser: Hale asks to come aboard ('asked'). Arjun answers in CAMPDOCK0.answer ms ('cleared'). The moment no flight key is down the AUTOPILOT has him ('flying'): it is the fleet
//               orders' own way home into the bay (src/campfleetq.js campFleetQHome, the very thing the right click "Hale on the cruiser" gives: nothing is forked), so it turns, slows and lines up as that does,
//               and the small gas jets of campDock0Puffs are drawn on his hull as it does. ANY FLIGHT KEY hands the stick back ('cancelled', one line); so does 0 again. In the bay he is 'docked'.
//               Too far from the cruiser (CAMPDOCK0.near px): she says so, and nothing starts. A flight key still held CAMPDOCK0.release ms after the clearance: the clearance lapses.
//   DOCKED      the pre-launch checks, EACH ITS OWN KEY, in any order (Troy, 14 Dec 2026, later: "the menu should allow me to do any of those actions.. 7-0"), CAMPDOCK0.stepMs ms each: 7 Refuel, 8 Rearm and repair,
//               9 Lower to the launch bay, 0 Launch. Launch needs the bay lowered (9): before that 0 says so in one line and nothing happens. 7 and 8 are his to do or to leave. A check that is done stays done (ticked).
//               (7, 8 and 9 are ours only while he is docked with no list open: E then a digit is still the friends pick, and 7 is still the tune kit's under ?debug=1.)
//   THE VIEW    while the autopilot flies him in the camera eases in on him and the bay (campDock0Zoom: closer as he nears, up to CAMPDOCK0.zoom.max), and again from the bay lowered until he is clear of it;
//               then it eases back to the zoom he had (campDock0ZoomEase). A zoom key he presses meanwhile is his: the view is let go and not put back.
//               A flight key no longer launches him while this is on (campDock0Holds: src/campfleetq.js campFleetQBefore asks); an order of the Q list that sends the fleet out still does, as it did.
//               However he came to be docked (0, the right click, the Q list's Dock) the checks are the way out.
// PURE (no Phaser): the picture is src/campdock0draw.js; tests/campdock0.mjs. Words: content/text/dock0.md (dock0.*), shown, not said.
// Switch: CAMP.flags.dock0 (on), ?dock0=0 in the address. Off: no key 0, and a flight key launches Hale from the bay, exactly as before. Only where the fleet orders are on (campFleetQOn: lab and lane pages),
// so no node suite's fight and no bot table moves.
//   campDock0On(C)            is it on for this battle
//   campDock0Code(C, code)    the check (or '0') a KeyboardEvent.code means now: 'fuel' | 'arm' | 'lower' | 'launch' | ''
//   campDock0Press(C, which)  the key (which: a check's id; none: 0, the request in flight and Launch in the bay): { used, ok } (used false: the key is not ours); what is said comes as events { type: 'dock0', key, vars, who: 'hale' | 'arjun' | 'deck', sfx }
//   campDock0Step(C, dt)      once a tick, after the fleet orders' own step
//   campDock0State(C)         '' | 'asked' | 'cleared' | 'flying' | 'cancelled' | 'docked' | 'out' (out: just launched, the jets of the way out)
//   campDock0Holds(C)         docked with the checks to do: a flight key does not launch him
//   campDock0Checks(C)        the checklist: [{ id, key, state: 'done' | 'run' | 'open' | 'wait' }] (open: its key does it now; wait: Launch before the bay is lowered); null when he is not docked
//   campDock0Zoom(C, own)     the zoom the view should have now for the dock (own: his own zoom), or 0 when it should be his own
//   campDock0ZoomEase(Z, target, want, dtMs)   one frame of the view's ease: Z is its memory ({} at first), want the camera's wished zoom now; the wished zoom to set, or null to leave it alone
//   campDock0Puffs(C)         the gas jets to draw now: [{ x, y, a, len, w, alpha, kind }] (world px; a: the way the gas goes; kind: 'turn' | 'brake' | 'slide' | 'settle' | 'out' | 'bay')
//   campDock0Panel(C)         the small panel's words: { head, rows: [{ text, state }], hint, key } or null
const CAMPDOCK0 = {
  near: 2600,                                   // px: the cruiser takes a request from inside this
  answer: 700,                                  // ms: Arjun's answer comes this long after the request
  release: 6000,                                // ms: a flight key still down this long after the clearance: it lapses
  linger: 1500,                                 // ms: 'cancelled' stands this long (the panel says so), then nothing
  steps: ['fuel', 'arm', 'lower', 'launch'],    // the checks: a key each (CAMP_KEYS dockfuel, dockarm, docklower, dock0)
  keys: { fuel: 'dockfuel', arm: 'dockarm', lower: 'docklower', launch: 'dock0' },
  zoom: { max: 1.3, fit: 0.36, rate: 3, eps: 0.01 }, // the view of the dock: as close as this zoom; on the way in, the zoom at which the way left to the bay is this share of the screen's height; the ease closes this share of the gap a second (about a second to be there); within eps of his own zoom on the way back it is let go
  stepMs: 450,                                  // ms: a check takes this long (the next press is taken when it is done)
  outMs: 1400,                                  // ms: the jets of the way out, after the launch
  clears: 3,                                    // dock0.clear.1 to .3: the clearance lines, in turn
  puff: { turn: 0.08, slide: 0.08, beat: 240, on: 150, len: 16, lenBrake: 20, w: 2.2, settle: 240, bayLen: 26 } // the stick's turn and slide past which a jet shows; ms of a jet's on-off beat and how much of it is on; px of a jet at full, of a braking jet; its width; px from the bay inside which the four corner jets settle him; px of a jet at the bay's door
};
function campDock0AddrOff() { try { return typeof location !== 'undefined' && !!location && /[?&]dock0=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || '')); } catch (e) { return false; } }
const campDock0On = C => !!C && !!C.carrier && typeof campFlag === 'function' && campFlag('dock0') && !campDock0AddrOff() && typeof campFleetQOn === 'function' && campFleetQOn(C);
const campDock0Key = () => (typeof CAMP_KEYS === 'object' && CAMP_KEYS && CAMP_KEYS.dock0 ? CAMP_KEYS.dock0.k : '0');
const campDock0S = C => C.dock0 || (C.dock0 = { st: '', at: 0, n: 0, did: {}, run: -1, until: 0 });
const campDock0KeyOf = id => { const k = typeof CAMP_KEYS === 'object' && CAMP_KEYS ? CAMP_KEYS[CAMPDOCK0.keys[id]] : null; return k ? k.k : ''; };
function campDock0Code(C, code) { // 0 is ours whenever the switch is on; 7, 8 and 9 only while he is docked
  if (!campDock0On(C) || typeof campKeyIs !== 'function') return '';
  if (campKeyIs('dock0', code)) return 'launch';
  if (!campDock0Holds(C)) return '';
  return ['fuel', 'arm', 'lower'].find(id => campKeyIs(CAMPDOCK0.keys[id], code)) || '';
}
const campDock0Hale = C => (typeof campCockpitFlown === 'function' ? campCockpitFlown(C) : null);
const campDock0Say = (C, key, who, sfx, vars) => { C.events.push({ type: 'dock0', key, vars: Object.assign({ key: campDock0Key() }, vars || {}), who: who || 'arjun', sfx: sfx || '' }); };
const campDock0State = C => (C && C.dock0 ? C.dock0.st : '');
const campDock0Holds = C => campDock0On(C) && !!C.fq && !!C.fq.docked;
const campDock0Stick = C => { const I = C.cockpit && C.cockpit.input; return !!I && typeof CAMPFLEETQKEYS === 'function' && CAMPFLEETQKEYS(I); }; // a flight key is down on his stick

function campDock0Lift(C) { // the autopilot's hand is lifted off his stick (what it wrote last would stand until a new frame of keys)
  const Q = C.fq, I = C.cockpit && C.cockpit.input; if (!Q) return;
  if (I && Q.wrote !== '') { I.turn = 0; I.thrust = 0; I.brake = false; I.boost = false; I.strafe = 0; I.fire = false; I.reverse = false; }
  if (Q.home === 'dock') Q.home = ''; Q.wrote = '';
}
function campDock0Engage(C) { // the way home into the bay starts: the click orders' own "Hale on the cruiser" where they are on (the selection's panel and the line know it), else the fleet orders' way home itself
  const Q = campFleetQState(C), f = campDock0Hale(C), c = C.carrier; if (!f || !c || !(c.hp > 0) || Q.docked) return false;
  if (typeof campClickOrdOn === 'function' && campClickOrdOn(C) && typeof campClickOrdHaleGive === 'function') {
    const r = campClickOrdHaleGive(C, { kind: 'cruiser', id: c.id, unit: c, x: c.x, y: c.y, name: '' }); if (r && r.ok) return true;
  }
  Q.home = 'dock'; Q.wrote = ''; return true;
}
function campDock0Press(C, which) {
  if (!campDock0On(C) || C.result) return { used: false };
  const D = campDock0S(C), Q = campFleetQState(C), K = CAMPDOCK0;
  if (Q.docked) { // THE CHECKS: one press, one check, in order
    if (D.st !== 'docked') { D.st = 'docked'; D.did = {}; D.run = -1; }
    const id = K.steps.indexOf(which) >= 0 ? which : 'launch';
    if (D.run >= 0 || D.did[id]) return { used: true, ok: false }; // one is being done, or this one is done: the press is dropped
    if (id === 'launch' && !D.did.lower) { campDock0Say(C, 'dock0.need.lower', 'deck', '', { lower: campDock0KeyOf('lower') }); return { used: true, ok: false, need: 'lower' }; } // the bay is not lowered: one line, and nothing happens
    D.run = K.steps.indexOf(id); D.until = C.t + K.stepMs; D.n++;
    C.events.push({ type: 'dock0', key: '', vars: {}, who: 'deck', sfx: K.steps[D.run] === 'launch' ? 'thrusters' : 'dock', step: K.steps[D.run], stage: 'start' });
    return { used: true, ok: true, step: K.steps[D.run] };
  }
  if (which && which !== 'launch') return { used: false }; // 7, 8 and 9 are the bay's keys only
  const f = campDock0Hale(C), c = C.carrier; if (!f || !(f.hp > 0)) return { used: false };
  if (D.st === 'asked' || D.st === 'cleared' || D.st === 'flying') { // 0 again: he stays out
    if (D.st === 'flying') campDock0Lift(C);
    D.st = 'cancelled'; D.at = C.t; D.n++; campDock0Say(C, 'dock0.cancel.key', 'hale');
    return { used: true, ok: true, cancel: true };
  }
  if (!c || !(c.hp > 0)) return { used: true, ok: false };
  if (Math.hypot(f.x - c.x, f.y - c.y) > K.near) { campDock0Say(C, 'dock0.far'); return { used: true, ok: false, far: true }; }
  D.st = 'asked'; D.at = C.t; D.n++; campDock0Say(C, 'dock0.ask', 'hale');
  return { used: true, ok: true };
}
function campDock0Step(C, dt) {
  if (!C || !C.dock0 && !(C.fq && C.fq.docked)) return; if (!campDock0On(C)) { if (C.dock0) C.dock0.st = ''; return; }
  const D = campDock0S(C), Q = campFleetQState(C), K = CAMPDOCK0, f = campDock0Hale(C), c = C.carrier;
  if (Q.docked) {
    if (D.st !== 'docked') { const mine = D.st === 'flying'; D.st = 'docked'; D.at = C.t; D.did = {}; D.run = -1; campDock0Say(C, 'dock0.docked', 'arjun', mine ? 'dock' : ''); } // (by 0, by the right click or by the Q list's Dock: the checks are the way out)
    if (D.run >= 0 && C.t >= D.until) {
      const id = K.steps[D.run]; D.run = -1;
      if (id === 'launch') { const ok = typeof campFleetQLaunch === 'function' && campFleetQLaunch(C); if (ok) { D.st = 'out'; D.at = C.t; D.did = {}; campDock0Say(C, 'dock0.say.launch', 'arjun'); } } // (a bay that could not let him go this tick: Launch is asked again)
      else { D.did[id] = true; campDock0Say(C, 'dock0.say.' + id, 'deck'); }
    }
    return;
  }
  if (D.st === 'docked') { D.st = 'out'; D.at = C.t; D.did = {}; D.run = -1; return; } // an order of the Q list sent him out: the jets of the way out, no checks
  if (D.st === 'out') { if (C.t - D.at >= K.outMs) D.st = ''; return; }
  if (D.st === 'cancelled') { if (C.t - D.at >= K.linger) D.st = ''; return; }
  if (!D.st) return;
  if (!f || !(f.hp > 0) || !c || !(c.hp > 0) || C.result) { if (D.st === 'flying') campDock0Lift(C); D.st = ''; return; } // he or the cruiser is gone: nothing to say
  if (D.st === 'asked') { if (C.t - D.at >= K.answer) { D.st = 'cleared'; D.at = C.t; D.clear = (D.clear | 0) % K.clears + 1; campDock0Say(C, 'dock0.clear.' + D.clear); } return; }
  if (D.st === 'cleared') {
    if (!campDock0Stick(C)) { if (campDock0Engage(C)) { D.st = 'flying'; D.at = C.t; C.events.push({ type: 'dock0', key: '', vars: {}, who: 'deck', sfx: 'thrusters', stage: 'fly' }); } else D.st = ''; }
    else if (C.t - D.at >= K.release) { D.st = 'cancelled'; D.at = C.t; campDock0Say(C, 'dock0.lapse'); }
    return;
  }
  if (D.st === 'flying' && Q.home !== 'dock') { D.st = 'cancelled'; D.at = C.t; campDock0Say(C, 'dock0.cancel.stick'); } // a flight key: the stick is his (the way home ended itself, src/campfleetq.js)
}
function campDock0Checks(C) {
  if (!campDock0Holds(C)) return null; const D = campDock0S(C), did = D.st === 'docked' ? D.did || {} : {}, run = D.st === 'docked' ? D.run : -1;
  return CAMPDOCK0.steps.map((id, i) => ({ id, key: campDock0KeyOf(id), state: did[id] ? 'done' : i === run ? 'run' : id === 'launch' && !did.lower ? 'wait' : 'open' }));
}

// ---- the gas jets ----
// A jet leaves the hull at a point (fw px along the nose, rt px to his right) and goes the way `da` from his heading. Turning right (the screen's y runs down: a positive turn) the nose is pushed right by a jet
// that leaves its LEFT side and the tail left by one on its right; braking, two jets go forward from the nose; sliding right, two go left from his left side; close to the bay four corner jets settle him.
function campDock0Puffs(C) {
  const out = []; if (!C || !C.dock0 || !campDock0On(C)) return out;
  const D = C.dock0, P = CAMPDOCK0.puff, f = campDock0Hale(C), c = C.carrier, t = C.t;
  const jet = (u, fw, rt, da, len, kind, alpha) => { const h = Number.isFinite(u.rot) ? u.rot : 0, ci = Math.cos(h), si = Math.sin(h); out.push({ x: u.x + ci * fw - si * rt, y: u.y + si * fw + ci * rt, a: h + da, len, w: P.w, alpha: alpha == null ? 0.85 : alpha, kind }); };
  const beat = off => ((t + (off || 0)) % P.beat) < P.on; // short bursts, not a flame
  if (D.st === 'flying' && f && f.hp > 0 && C.cockpit && C.cockpit.input) {
    const I = C.cockpit.input, r = Math.max(8, f.r || 14), tn = +I.turn || 0, sl = +I.strafe || 0, R = Math.PI / 2;
    if (Math.abs(tn) > P.turn && beat(0)) { const s = Math.sign(tn), L = P.len * (0.5 + 0.5 * Math.min(1, Math.abs(tn))); jet(f, r * 0.8, -s * r * 0.35, -s * R, L, 'turn'); jet(f, -r * 0.8, s * r * 0.35, s * R, L, 'turn'); }
    if (I.brake && beat(60)) { jet(f, r, -r * 0.3, -0.35, P.lenBrake, 'brake'); jet(f, r, r * 0.3, 0.35, P.lenBrake, 'brake'); }
    if (Math.abs(sl) > P.slide && beat(120)) { const s = Math.sign(sl), L = P.len * (0.5 + 0.5 * Math.min(1, Math.abs(sl))); jet(f, r * 0.5, -s * r * 0.5, -s * R, L, 'slide'); jet(f, -r * 0.5, -s * r * 0.5, -s * R, L, 'slide'); }
    if (c && Math.hypot(f.x - c.x, f.y - c.y) < P.settle && beat(180)) [[1, -1], [1, 1], [-1, -1], [-1, 1]].forEach(q => jet(f, q[0] * r * 0.7, q[1] * r * 0.45, q[1] * R * 0.8 + (q[0] < 0 ? q[1] * 0.5 : -q[1] * 0.5), P.len * 0.6, 'settle', 0.6));
  }
  if (D.st === 'out' && f && f.hp > 0) { // the way out: two jets back and outward from his tail, fading
    const k = Math.max(0, 1 - (t - D.at) / CAMPDOCK0.outMs), r = Math.max(8, f.r || 14);
    if (k > 0 && beat(0)) { jet(f, -r * 0.8, -r * 0.4, Math.PI - 0.5, P.len * (0.6 + 0.6 * k), 'out', 0.9 * k); jet(f, -r * 0.8, r * 0.4, Math.PI + 0.5, P.len * (0.6 + 0.6 * k), 'out', 0.9 * k); }
  }
  if (D.st === 'docked' && D.run >= 0 && c && c.hp > 0) { const id = CAMPDOCK0.steps[D.run]; if (id === 'lower' || id === 'launch') { // the launch bay: gas at the door as the deck comes down and as it opens
    const m = (typeof CAMP === 'object' && CAMP.bay && CAMP.bay.mouth) || [0, 0], k = Math.max(0, Math.min(1, (D.until - t) / CAMPDOCK0.stepMs));
    [-1, 1].forEach(s => jet(c, m[0], s * (m[1] + 4), s * Math.PI / 2 * (id === 'launch' ? 0.35 : 1), P.bayLen * (0.4 + 0.6 * k), 'bay', 0.5 + 0.4 * k)); } }
  return out;
}

// ---- the panel's words ----
function campDock0Panel(C) {
  if (!C || !campDock0On(C) || C.result || typeof uiText !== 'function') return null;
  const D = C.dock0, st = D ? D.st : '', key = campDock0Key(), list = campDock0Checks(C);
  if (list) {
    const rn = list.find(r => r.state === 'run'), la = list.find(r => r.id === 'launch'), nx = la.state === 'open' ? la : list.find(r => r.id === 'lower' && r.state === 'open'); // the hint: what is being done, else the way out (Launch, or the bay first)
    const rows = list.map(r => ({ text: r.key + '  ' + uiText('dock0.row.' + r.id), state: r.state }));
    const hint = rn ? uiText('dock0.hint.run', { step: uiText('dock0.row.' + rn.id) }) : nx ? uiText('dock0.hint.next', { key: nx.key, step: uiText('dock0.row.' + nx.id) }) : '';
    return { head: uiText('dock0.panel.checks'), rows, hint, key: 'c|' + list.map(r => r.state[0]).join('') };
  }
  if (st === 'asked' || st === 'cleared' || st === 'flying' || st === 'cancelled') return { head: uiText('dock0.panel.dock'), rows: [], hint: uiText('dock0.hint.' + st, { key }), key: 'd|' + st };
  return null;
}

// ---- the view ----
function campDock0Zoom(C, own) {
  if (!C || !C.dock0 || !campDock0On(C) || C.result) return 0;
  const D = C.dock0, Z = CAMPDOCK0.zoom, f = campDock0Hale(C), c = C.carrier, o = own > 0 ? own : 0;
  if (D.st === 'flying' && f && c) { const d = Math.hypot(f.x - c.x, f.y - c.y) + (c.r || 0), z = Math.min(Z.max, (typeof H === 'number' ? H : 720) * Z.fit / Math.max(1, d)); return z > o ? z : 0; } // closer as he nears: he and the bay are both on the screen all the way in; never further out than his own zoom
  if (D.st === 'out' || (D.st === 'docked' && C.fq && C.fq.docked && ((D.did && D.did.lower) || (D.run >= 0 && CAMPDOCK0.steps[D.run] === 'lower')))) return Z.max > o ? Z.max : 0; // from the bay lowered until he is clear of it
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
