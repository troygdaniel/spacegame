// ---------- ACE FLIGHT: the fighters that fly themselves fly real dogfights (card orch-ace-flight; Troy, 16 Dec 2026: "make the flying AMAZING.. the dogfights.. the manuevers..etc. especially when im not manuslly flying") ----------
// Troy commands more than he flies: he sends Hale, Noor and Pim with a click, W or Q and watches. Before, a duel was six short moves (approach, attack, break, flip, jink, extend: src/campdogfight.js) that look alike from straight above, the small jets
// backwards and sideways let a ship slide and drift tail-first, and nothing one ship did was answered by the other. Now:
//   THE FLIGHT   the path follows the nose: a turn begins and ends smoothly, is a clean arc, costs speed, and a straight wins it back (campAceMove). A fighter is faster than it was in a fight (CAMP.ace.fast).
//   THE MOVES    each is a shape that lasts long enough to be seen, is chosen by what is happening (how far, who points at whom, who is behind whom, how long they have circled), and is ANSWERED by the other ship:
//     merge      two fighters nose to nose: they fire, pass each other port side to port side on a knife edge, and each turns back in its own way          hook     the hard turn back in after a pass
//     break      a hostile on the tail: a hard turn across its nose                          roll     a barrel roll: the path swings aside in a corkscrew, out of the line of fire; close in, with the throttle cut, the one behind flies past
//     scissors   the one behind is too close and about to fly past: both weave across each other's path, nose to nose, three times                       weave    under fire from farther off: an S, left and right
//     immel      (Immelmann) up and over into a half loop, and a half roll upright at the top: back the way it came, higher       split   (split-S) a half roll, then down and under: back the way it came, lower
//     loop       the whole loop: the one behind flies past underneath, and the looper comes out on ITS tail
//     yoyo       the target turns inside him: he pulls up, rolls, and cuts down across the corner                                  extend   an endless circle is broken off: straight out on full burn, then round for a new pass
//     flip       the FLIP AND BURN, the one move that does not follow the nose: the ship spins end for end at speed, fires at the one behind it, and burns against its own way (Battlestar's Vipers). Rare on purpose; a hostile does it only at a fighter that flies itself
//     dive       a wingman leaves his own foe to clear a friend's tail: flat out, straight at the hostile behind the friend
//   A loop is read from above by what a camera straight up would see: the path over the ground slows, narrows to a hairpin and comes back, and the ship's picture is shortened as it stands on its tail (src/aceflightlook.js draws it; the loop here is flown leaning to a
//   side by CAMP.ace.lean, so the path is a narrow hairpin and the nose never jumps).
//   ATTACK RUNS  at a ship that is no fighter (a transport, the cruiser, a gunship) the same flight is flown in runs: in on the nose firing, off to a side over it, out, and round again (campAceRun). It was a ring round the target with the nose held on it, sliding sideways.
// WHO: the wing's fighters while a pilot or an order flies them (Hale too, under a click order, src/campclickord.js), and the hostile fighters (CAMP.ace.kinds), except against the ship whose stick Troy holds: there every enemy flies as before. HIS OWN HAND IS NOT TOUCHED:
// nothing here runs for a ship he flies, and the moment he takes the stick the manoeuvre is gone (campAceTick).
// ORDERS WIN: the foe is the one the order names (campWingAI, src/campaign.js), and a new order, a recall, a guard's leash or the boarding before a slip ends a manoeuvre the same tick. Only a pilot with no named target leaves his foe to clear a friend's tail.
// Deterministic: only the battle's own seeded numbers (C.rng), and none is read with the switch off. No hull, damage or range is changed; a pass is short, so the guns fire in quicker bursts (CAMP.ace.burst), set so that fights are won and last as before.
// THE PILOTS have a light character, by numbers only (CAMP.ace.pilots): Hale is bold (the head-on pass, the flip and burn), Noor is precise (quick to answer, the yo-yo, close on a tail), Pim is flashy (rolls and loops).
// The switch: CAMP.flags.aceflight: false in the table (the plain Node tests and the bots), ON where Troy plays (campLanePage, below), the N panel's row 'Ace flying'; the address ?aceflight=0 is the old flying, ?aceflight=1 the new anywhere.
//   campAceOn()                        the switch
//   campAceIs(u)                       a fighter that flies itself: the wing's, or a hostile fighter (never the ship whose stick he holds)
//   campAceTakes(C, u, tgt)            does u fly this fight this way
//   campAceSteer(C, u, tgt, bs)        one tick of one ship against tgt (bs: its shot's speed): { ace: true, mode, fire, aim, burst, go: how campAceMove flies it }
//   campAceMove(C, u, m, dt)           flies it
//   campAceCover(C, u, foe)            the hostile on a friend's tail that this pilot should clear, else foe
//   campAceHome(C, u, home, dt)        a fighter far from its place flies there the same way (true when it did)
//   campAceTick(C)                     once a tick, after the cockpit: a ship in his hand has no manoeuvre
const CAMPACE_MOVES = ['merge', 'hook', 'break', 'roll', 'scissors', 'weave', 'immel', 'split', 'loop', 'yoyo', 'extend', 'flip', 'dive'];
CAMP.ace = {
  kinds: ['fighter', 'raider', 'drone', 'skiff', 'cutter'],   // who flies like this
  fast: 1.5, fastMax: 1.05,              // a fighter's top speed in a fight, times the fight pace's (CAMP.pace.fight halves it); never over fastMax times its own top speed away from a fight
  turn: 1.3, hard: 1.65,                 // the turn rate, times the ship's own; and again in a hard move
  swing: 11,                             // rad/s2: how quickly a turn builds up and dies away (a smooth way into every arc)
  slip: 0.1, slipMax: 0.3, pull: 10,     // s the path lags the nose in a turn, the most of it (rad), and how fast a path that is off the nose swings onto it (a second)
  push: 1.5, bleed: 0.3,                 // the engine, times the ship's own accel; the share of its speed a full turn costs a second
  slow: 0.5,                             // the least share of its top speed it flies at (it never stops in a fight)
  lead: { earth: 0.9, alien: 0.6 },      // how much of the lead the nose takes
  trail: 170,                            // px: how far behind a tail it sits
  gun: { on: 0.26, far: 1.0, settle: { earth: 0.35, alien: 0.2 } }, // rad: it fires with the nose this near the aim; within this share of its gun's range; settle: in a duel the nose must have been on him this long (s) before the first shot, so a hard turn out of the line saves a ship
  burst: { earth: 2.0, alien: 1.6, run: 0.22, runFoe: 0.8 }, // times the wait between shots (a burst while the nose is on): in a duel, the wing's and the hostiles'; in an attack run, the same two
  tail: { range: 430, nose: 0.5, behind: 1.5 }, // a ship is ON HIS TAIL when it is this near (px), its nose is within this of him (rad), and it is more than this off his nose (rad)
  react: [0.15, 0.45],                   // s after someone is on his tail before a pilot answers
  rest: [0.5, 1.1],                      // s between two moves: he flies the chase
  lean: 0.46,                            // rad a loop leans to its side: the hairpin's width, and how short the ship is drawn at the steepest
  loopT: 1.55, loopR: [60, 130],         // s a half loop takes, and the least and most radius it has (px)
  loopEase: 0.14,                        // the share of a loop's time in which its turning builds up, and the same at its end
  half: 0.4,                             // s a half roll takes
  rollT: 1.15, rollW: 78,                // the barrel roll: s, and px it swings aside
  flipT: 1.35, flipEvery: 9, flipTurn: 8.5, flipPush: 3.2, // the flip and burn: s, at most once in this many s, rad/s of the spin, the burn times its accel
  scissorT: 0.85, scissorN: 3, scissorA: 0.95,  // the scissors: s a leg, the legs, rad off the line they fly along
  hunt: { secs: [4, 7], sway: 0.35, home: 230, pull: 0.85, off: 700, after: 1.1, turn: 0.75, gain: 1.22, hard: 1.5, rest: [0.9, 1.7], run: 0.7, tether: { fetch: 250, guard: 600, escort: 600 } }, // THE CHASE: a fighter with a hostile on its tail runs for it for this long (s), curving left and right (rad), back toward the middle of the fight when it is this far from it (px), one move every `rest` s, then
                                         // turns the tables or is lost; over when the hunter is `off` px away. after: rad two that turn for each other's tails turn before the one that is losing runs. turn: the prey's turn rate, gain and hard: the hunter's speed and turn until it has closed up, times; run: how often a hostile at its attack run gives it up for this; tether: px from what he fetches or guards past which he chases no farther
  mergeEvery: 5,                         // s between two head-on passes of one ship: the rest of the time it turns for the other's tail
  circle: 6.2,                           // rad the line between two fighters may turn round one way before one breaks the circle off
  clear: 62,                             // px two fighters keep between them where they can
  run: { in: 120, side: 0.95, out: 430, peel: 0.75, come: 0.85, behind: 0.88 }, // behind: the share of its plain top speed it has after a ship that runs on full burn; come: the share of its speed a HOSTILE comes in at until it is there, so the help has the time it had to get there first; an attack run at a big ship: it breaks off this near it (px, past its radius), this far off the line (rad), and turns in again this far out (px)
  cover: { range: 900, every: 4, mine: 260 }, // a pilot clears the tail of a friend this near (px), at most once in this many s, and not while his own foe is this near in front of him
  // what is done, by what is happening: the chances, side by side (a pilot's own numbers multiply them)
  close: { roll: 3, scissors: 3, break: 2, loop: 1.4 },           // on his tail and near
  mid: { break: 3, roll: 1.6, split: 1.3, immel: 1.1, loop: 1.2, flip: 1.1, weave: 1.1 }, // on his tail, farther off
  small: { break: 3, roll: 2.2, weave: 1.2, split: 1 },           // the same for a hostile at its attack run, or with Troy's own fighter behind it
  behind: { flip: 1.2, immel: 2, split: 1.6, hook: 2.2 },         // his foe is behind him, not shooting
  after: { hook: 3, immel: 2.2, split: 1.4, flip: 0.9, extend: 0.8 }, // the two have just passed head-on
  pilots: {                              // the wing's character: react times the waits, and the chances times these
    wedge: { react: 0.9, flip: 2, merge: 1.2, break: 1.2, extend: 0.8 },                  // Hale: bold
    kara: { react: 0.7, yoyo: 1.6, break: 1.5, scissors: 1.3, loop: 0.6, roll: 0.7 },     // Noor: precise
    apollo: { react: 1.1, roll: 2, loop: 1.9, split: 1.4, break: 0.6 }                    // Pim: flashy
  }
};
if (typeof campLanePage === 'function' && campLanePage()) CAMP.flags.aceflight = true; // ON on the page Troy plays (as CAMP.enemyFly.on, src/campenemyfly.js); a Node test or a bot has the table's false

const CAMPACE_ADDR = { s: null, v: null }; // (the address is read again only when it changed: the switch is asked for each ship each tick)
function campAceOn() {
  try { const s = typeof location === 'object' && location && typeof location.search === 'string' ? location.search : ''; if (s !== CAMPACE_ADDR.s) { const m = /[?&]aceflight=([^&#]*)/i.exec(s); CAMPACE_ADDR.s = s; CAMPACE_ADDR.v = m ? addrSwitch(m[1]) : null; } } catch (e) { CAMPACE_ADDR.v = null; }
  return CAMPACE_ADDR.v !== null ? CAMPACE_ADDR.v : CAMP.flags.aceflight === true;
}
const campAceIs = u => !!u && u.hp > 0 && !campDogByHand(u) && CAMP.ace.kinds.indexOf(u.kind) >= 0 && !u.boat;
const campAceTakes = (C, u, tgt) => campAceOn() && campAceIs(u) && !!tgt && tgt.hp > 0 && !campDogByHand(tgt);
const campAceFlew = (C, u) => !!u.ace && u.ace.at === C.t && campAceOn(); // it flew this way this very tick
function campAceNew(C, u) { return { at: C.t, mv: '', t0: 0, dur: 0, side: 1, w: 0, next: C.t + campDogDraw(C, 0.2, 0.8) * 1000, flipAt: -1e9, coverAt: -1e9, thr: '', thrAt: 0, wind: 0, los: null, tgt: '', order: u.order, n: 0, last: '' }; }
function campAceState(C, u, tgt) { // the ship's flight, made when it first needs one, and begun again after a rest (it flew something else for a while)
  let A = u.ace; if (!A || C.t - A.at > 400) A = u.ace = campAceNew(C, u);
  if (A.order !== u.order) { A.order = u.order; if (u.team === 'earth') campAceEnd(C, A); }           // a new order: whatever he was doing is over
  if (A.tgt !== tgt.id) { A.tgt = tgt.id; A.onAt = 0; A.wind = 0; A.los = null; if (A.mv && A.mv !== 'dive') campAceEnd(C, A); }
  A.at = C.t; return A;
}
function campAceEnd(C, A) { if (A.mv) { A.last = A.mv; A.endAt = C.t; } A.mv = ''; A.mate = ''; }
function campAceTick(C) { if (!campAceOn()) return; const f = C.cockpit && C.by[C.cockpit.id]; if (f && f.ace && campDogByHand(f)) { f.ace = null; } for (const u of C.ships) if (u.ace && u.ace.mv && C.t - u.ace.at > 100) campAceEnd(C, u.ace); } // his hand: at once; and a ship that flies something else now (it is recalled, it docks, it runs) is in no manoeuvre
// what the ship can do now, at the fight's pace: { top (the most it flies at), accel, turn }. Hale under an order is left out of the fight pace (src/campaign.js campFightPace: the stick's ship), so his own is worked out here by the same rule: he flies as Noor and Pim fly
function campAceNums(C, u) {
  const K = CAMP.ace, P = CAMP.pace, A = u.ace; if (A && A.nums && A.nums.t === C.t) return A.nums; let vm = u.vmax, ac = u.accel, tn = u.turn, calm = u.vmax / (u.fp > 0 ? u.fp : 1);
  if (u.byOrder && u.base) { let d = 1e9; for (const s of C.ships) if (s.team === 'alien' && s.hp > 0 && !s.running) d = Math.min(d, Math.hypot(s.x - u.x, s.y - u.y)); const F = C.fightOn ? Math.max(0.05, +P.fight || 1) : 1, f = C.pace * (F + (1 - F) * Math.max(0, Math.min(1, (d - P.engage[0]) / Math.max(1, P.engage[1] - P.engage[0])))); vm = u.base.vmax * f; ac = u.base.accel * f; tn = u.base.turn * f; calm = u.base.vmax * C.pace; }
  const N = { t: C.t, top: Math.min(vm * K.fast, calm * K.fastMax), accel: ac, turn: tn }; if (A) A.nums = N; return N;
}
const campAceStyle = u => (u.team === 'earth' && CAMP.ace.pilots[u.pilot]) || null;

// who is on u's tail: the nearest enemy with its nose on him, behind him
function campAceThreat(C, u) {
  const K = CAMP.ace.tail; let best = null, bd = K.range;
  for (const s of C.ships) {
    if (s.hp <= 0 || s === u || s.docked || s.rot == null || !campDogFoes(u, s) || s.running) continue;
    if (!(CAMP.ace.kinds.indexOf(s.kind) >= 0)) continue;
    const dx = s.x - u.x, dy = s.y - u.y, d = Math.hypot(dx, dy); if (d >= bd || d < 1) continue;
    if (Math.abs(campWrap(Math.atan2(-dy, -dx) - s.rot)) < K.nose && Math.abs(campWrap(Math.atan2(dy, dx) - u.rot)) > K.behind) { best = s; bd = d; }
  }
  return best;
}
// THE HUNT: u runs from T for a while (campAceSteer); over when the time is up, the hunter is gone, far off, or after something else
function campAceHunt(C, u, T) { const A = u.ace, K = CAMP.ace.hunt; A.hunted = C.t + campDogDraw(C, K.secs[0], K.secs[1]) * 1000; A.hunter = T.id; A.wind = 0; A.next = Math.max(A.next, C.t + campDogDraw(C, K.rest[0], K.rest[1]) * 1000); if (T.ace && T.ace.hunter === u.id) T.ace.hunted = 0; }
function campAceHunted(C, u) { const A = u.ace; if (!A || !(A.hunted > 0)) return null; const T = C.by[A.hunter]; if (C.t > A.hunted || !T || T.hp <= 0 || campDogByHand(T) || T.running || (T.ace && T.ace.tgt && T.ace.tgt !== u.id) || Math.hypot(T.x - u.x, T.y - u.y) > CAMP.ace.hunt.off) { A.hunted = 0; return null; } return T; }
// one of a table's moves, by its chances (times the pilot's own); ok: which of them can be done now
function campAcePick(C, u, table, ok) {
  const S = campAceStyle(u), A = u.ace, list = []; let sum = 0;
  Object.keys(table).forEach(k => { if (ok && ok[k] === false) return; const w = table[k] * ((S && S[k]) || 1) * (A.last === k ? 0.35 : 1); if (w > 0) { sum += w; list.push([k, w]); } }); // (the move he did last is less likely: a fight is not the same thing twice)
  let r = C.rng() * sum; for (const [k, w] of list) { r -= w; if (r <= 0) return k; }
  return list.length ? list[list.length - 1][0] : '';
}
// a move begins: what it needs to know is written once, here
function campAceBegin(C, u, A, mv, o) {
  const K = CAMP.ace, t = C.t, sp = Math.hypot(u.vx, u.vy), top = campAceNums(C, u).top;
  A.mv = mv; A.t0 = t; A.n++; A.h0 = u.rot; A.v0 = Math.max(top * 0.62, Math.min(top * 1.1, sp)); A.side = o && o.side ? o.side : C.rng() < 0.5 ? -1 : 1; A.mate = (o && o.mate) || ''; A.leg = 0;
  if (mv === 'immel' || mv === 'split') { A.r = Math.max(K.loopR[0], Math.min(K.loopR[1], A.v0 * K.loopT / Math.PI)); A.loop = Math.PI * A.r / A.v0; A.dur = (A.loop + K.half) * 1000; }
  else if (mv === 'loop') { A.r = Math.max(K.loopR[0], Math.min(K.loopR[1], A.v0 * K.loopT * 0.85 / Math.PI)); A.loop = 2 * Math.PI * A.r / A.v0; A.dur = A.loop * 1000; }
  else if (mv === 'roll') { A.dur = K.rollT * 1000; A.cut = !!(o && o.cut); }
  else if (mv === 'flip') { A.dur = K.flipT * 1000; A.flipAt = t; A.spin = 0; A.fvx = u.vx; A.fvy = u.vy; }
  else if (mv === 'scissors') { A.axis = o.axis; A.dur = K.scissorT * K.scissorN * 1000; A.keep = o.keep; }
  else if (mv === 'weave') A.dur = 1500;
  else if (mv === 'yoyo') A.dur = 1500;
  else if (mv === 'merge') A.dur = 3000;
  else if (mv === 'hook') A.dur = 2200;
  else if (mv === 'break') A.dur = campDogDraw(C, 1.0, 1.5) * 1000;
  else if (mv === 'extend') { A.dur = campDogDraw(C, 0.8, 1.2) * 1000; A.wind = 0; }
  else if (mv === 'dive') A.dur = 2600;
  A.next = t + A.dur + campDogDraw(C, K.rest[0], K.rest[1]) * 1000;
  (C.aceN || (C.aceN = {}))[mv] = ((C.aceN || {})[mv] || 0) + 1;
}

function campAceBoth(C, u, T, side) { const ax = u.rot + campWrap(T.rot - u.rot) / 2; campAceBegin(C, u, u.ace, 'scissors', { side, axis: ax, mate: T.id, keep: 0.62 }); campAceBegin(C, T, T.ace, 'scissors', { side: -side, axis: ax, mate: u.id, keep: 0.8 }); } // the scissors are flown by both: each turns toward the other
// what is he to do now? Asked while no move is on. tgt: the foe; big: an attack run at a ship that is no fighter
function campAceChoose(C, u, A, tgt, big) {
  const K = CAMP.ace, t = C.t, S = campAceStyle(u), react = (S && S.react) || 1, dx = tgt.x - u.x, dy = tgt.y - u.y, d = Math.hypot(dx, dy) || 1, th = Math.atan2(dy, dx), off = campWrap(th - u.rot);
  const T = campAceThreat(C, u); // someone behind him, nose on him
  if (!T) A.thr = ''; else if (A.thr !== T.id) { A.thr = T.id; A.thrAt = t + campDogDraw(C, K.react[0], K.react[1]) * 1000 * react; }
  const flipOk = !big && campAceIs(tgt) && t - A.flipAt >= K.flipEvery * 1000 && !(u.team === 'alien' && T && campDogByHand(T));
  const J = campAceHunted(C, u); if (J) { // he is hunted: one move after another, and the last of them turns the tables
    if (t < A.next) return; const jd = Math.hypot(J.x - u.x, J.y - u.y), side = Math.sign(campWrap(Math.atan2(J.y - u.y, J.x - u.x) - u.rot)) || 1, m = J.ace, can = campAceIs(J) && !!m && t - m.at < 100 && !m.mv && Math.abs(campWrap(J.rot - u.rot)) < 1.1;
    const mv = jd < 210 ? campAcePick(C, u, K.close, { scissors: can }) : campAcePick(C, u, K.mid, { flip: flipOk });
    if (mv === 'scissors') campAceBoth(C, u, J, side); else campAceBegin(C, u, A, mv, { side, cut: jd < 210 }); if (['roll', 'weave', 'break'].indexOf(mv) < 0) A.hunted = 0; else A.next = t + A.dur + campDogDraw(C, K.hunt.rest[0], K.hunt.rest[1]) * 1000; return;
  }
  if (T && t >= A.thrAt && t >= A.next) { // he answers the one behind him
    const td = Math.hypot(T.x - u.x, T.y - u.y), side = Math.sign(campWrap(Math.atan2(T.y - u.y, T.x - u.x) - u.rot)) || 1, hand = campDogByHand(T), m = T.ace, can = !hand && campAceIs(T) && !!m && t - m.at < 100 && !m.mv && m.tgt === u.id && Math.abs(campWrap(T.rot - u.rot)) < 1.1;
    const mv = big || hand ? campAcePick(C, u, K.small) : td < 190 ? campAcePick(C, u, K.close, { scissors: can }) : campAcePick(C, u, K.mid, { flip: flipOk });
    if (!hand && campAceIs(T) && !campAceHunted(C, u) && (!big || (u.team === 'alien' && C.rng() < K.hunt.run))) campAceHunt(C, u, T); // (a hostile at its attack run that has one of yours on its tail breaks the run off and has to be chased)
    if (mv === 'scissors') return campAceBoth(C, u, T, side);
    campAceBegin(C, u, A, mv, { side, cut: td < 200 }); return;
  }
  if (big) return;
  const hot = Math.abs(campWrap(th + Math.PI - tgt.rot)), closing = -((tgt.vx - u.vx) * Math.cos(th) + (tgt.vy - u.vy) * Math.sin(th)), O = tgt.ace && t - tgt.ace.at < 100 ? tgt.ace : null;
  if (Math.abs(off) < 0.55 && hot < 0.6 && d < 620 && d > 170 && closing > 60 && !A.mv && t >= (A.mergeAt || 0) && (!O || !O.mv || O.mv === 'merge')) { A.mergeAt = t + K.mergeEvery * 1000 * (S && S.merge ? 1 / S.merge : 1); campAceBegin(C, u, A, 'merge', { mate: tgt.id, side: 1 }); return; } // nose to nose
  if (t < A.next) return;
  if (O && O.mv === 'break' && t - O.t0 > 250 && d < 330 && Math.abs(off) < 1.5) { if (C.rng() < 0.75 * Math.min(1.3, (S && S.yoyo) || 1)) { campAceBegin(C, u, A, 'yoyo', { side: O.side || 1 }); return; } A.next = t + 700; return; } // it turns inside him: up, over, and down across the corner
  if (O && (O.mv === 'flip') && d < 420 && Math.abs(off) < 0.8 && t - O.t0 > 200) { campAceBegin(C, u, A, 'roll', { side: C.rng() < 0.5 ? -1 : 1 }); return; } // it has spun round and is firing: he rolls past
  if (O && !O.mv && O.tgt === u.id && Math.abs(A.wind) > K.hunt.after && hot + 0.15 < Math.abs(off) && d < 420) { campAceHunt(C, u, tgt); return; } // each turning for the other's tail: the one that is losing the turn rolls out of it and runs, and the other has its tail
  if (Math.abs(A.wind) > K.circle) { const mv = campAcePick(C, u, { extend: 1.2, yoyo: 1.4, immel: 1.2, split: 0.8 }); campAceBegin(C, u, A, mv, { side: Math.sign(A.wind) }); A.wind = 0; return; } // round and round: no more of that
  if (Math.abs(off) > 2 && d < 560) { const mv = campAcePick(C, u, K.behind, { flip: flipOk && d > 150, immel: d > 160, split: d > 160 }); campAceBegin(C, u, A, mv, { side: Math.sign(off) || 1 }); }
}

// the numbers of one tick: go says how it is flown: { head, hard, thr } a turn onto a heading; { vx, vy, rot } a path given; { spin, burn } the flip and burn
function campAceSteer(C, u, tgt, bs) {
  const K = CAMP.ace, A = campAceState(C, u, tgt), t = C.t, dt = C.dt || CAMP.step, big = !campAceIs(tgt), dx = tgt.x - u.x, dy = tgt.y - u.y, d = Math.hypot(dx, dy) || 1, th = Math.atan2(dy, dx);
  if (!big) { A.wind = A.wind * Math.max(0, 1 - 0.14 * dt) + (A.los === null ? 0 : campWrap(th - A.los)); A.los = th; }
  if (A.mv && t >= A.t0 + A.dur) { const was = A.mv; campAceEnd(C, A); if (was === 'extend') campAceBegin(C, u, A, campAcePick(C, u, { immel: 2, hook: 2, split: 1 }), { side: Math.sign(campWrap(th - u.rot)) || 1 }); }
  if (!A.mv) campAceChoose(C, u, A, tgt, big);
  const aim = campDogLead(u, tgt, bs, K.lead[u.team] || 0.8), top = campAceNums(C, u).top, range = u.kind === 'fighter' ? CAMP.fighter.range : u.def.range, nose = Math.abs(campWrap(aim - u.rot)) < K.gun.on;
  if (!nose || d > range * 1.15) A.onAt = 0; else if (!A.onAt) A.onAt = t; const ready = big || (nose && t - A.onAt >= (K.gun.settle[u.team] || 0) * 1000);
  const out = (mode, fire, go) => ({ ace: true, _: A.mode = mode, mode, fire: !!fire && nose && ready && d < range * K.gun.far + (tgt.r || 0), aim, burst: big ? (u.team === 'earth' ? K.burst.run : K.burst.runFoe) : K.burst[u.team] || 1, go });
  if (A.mv) { const go = campAceFly(C, u, A, tgt, aim, th, d, top, dt); if (go) return out(A.mv, go.fire, go); }
  const H = K.hunt, O = tgt.ace, hunter = O && O.hunted > t && O.hunter === u.id; // it runs from him
  if (campAceHunted(C, u)) { // HUNTED: he runs, curving, and does not turn back onto it: one ship streaming after another
    const c = campAceCentre(C, u, tgt), cd = Math.hypot(c.x - u.x, c.y - u.y), in1 = cd > H.home ? campWrap(Math.atan2(c.y - u.y, c.x - u.x) - u.rot) : 0;
    return out('hunted', false, { head: u.rot + Math.sin(t / 520 + (A.n + u.side) * 2.1) * H.sway + Math.max(-H.pull, Math.min(H.pull, in1)), hard: H.turn, thr: 1.1, sway: true });
  }
  if (big) return campAceRun(C, u, A, tgt, aim, th, d, out);
  // THE CHASE: onto its tail. Far off he flies at where it will be; near, at the gun's lead; on its side he comes round for the place behind it
  const off = campWrap(aim - u.rot), tr = tgt.rot || 0, behind = Math.abs(campWrap(Math.atan2(-dy, -dx) - (tr + Math.PI))), tsp = Math.hypot(tgt.vx || 0, tgt.vy || 0); // behind: how far off dead astern of it he is (0: on its tail)
  let head = aim, thr = 1;
  if (behind > 1.1 && d > 120 && d < 520 && Math.abs(off) > 0.5) { const px = tgt.x - Math.cos(tr) * K.trail - u.x, py = tgt.y - Math.sin(tr) * K.trail - u.y; head = Math.atan2(py, px); }
  if (behind < 1.2 && Math.abs(off) < 1.0 && d < 600) thr = Math.max(K.slow + 0.1, Math.min(1.15, (tsp + (d - K.trail) * 0.9) / top)); else if (Math.abs(off) > 1.3) thr = 0.82; // sits behind it at its speed; eases off to turn tighter
  const job = u.team === 'earth' && u.order ? H.tether[u.order.type] : 0; if (job) { const c = campAceCentre(C, u, tgt), cd = Math.hypot(c.x - u.x, c.y - u.y); if (cd > job && Math.hypot(c.x - tgt.x, c.y - tgt.y) > cd) return out('chase', true, { head: Math.atan2(c.y - u.y, c.x - u.x), hard: 1.1, thr: 1, sway: true }); } // he has a job to keep to: he does not follow a runner away from it, he turns back and lets it come
  return out('chase', true, { head, hard: hunter && d > K.trail * 1.3 ? H.hard : Math.abs(off) > 1.2 ? 1.25 : 1, thr: hunter && d > K.trail * 1.5 ? H.gain : thr, sway: true });
}
function campAceCentre(C, u, tgt) { // what a fight stays near: the ship or the place a guarding or escorting pilot looks after (and the hostile he fights is drawn there with him), else the middle of the fight
  if (u.team === 'alien' && !campAceIs(tgt)) return tgt; // a hostile chased off its attack run stays about the ship it came for
  const p = u.team === 'earth' ? u : tgt, o = p && p.team === 'earth' && p.order; if (o && o.type === 'fetch') return campWingLive(C, o.tg) || campAceMiddle(C); // (what he was sent to fetch)
  if (!o || (o.type !== 'guard' && o.type !== 'escort')) return campAceMiddle(C);
  const at = o.type === 'escort' ? { id: o.target } : o.at || { kind: 'carrier' }, s = at.kind === 'carrier' ? C.carrier : at.kind === 'place' ? campPlaces(C.level)[at.id] : at.kind === 'point' ? at : C.by[at.id]; return s && typeof s.x === 'number' ? s : C.carrier;
}
function campAceMiddle(C) { // the middle of the fight: of every fighter that is flying (worked out once a tick)
  if (C.aceMid && C.aceMid.t === C.t) return C.aceMid; let x = 0, y = 0, n = 0; for (const s of C.ships) if (s.hp > 0 && !s.docked && !s.running && CAMP.ace.kinds.indexOf(s.kind) >= 0) { x += s.x; y += s.y; n++; }
  return (C.aceMid = { t: C.t, x: n ? x / n : 0, y: n ? y / n : 0 });
}
function campAceAngle(A, s) { // PURE: how far round the circle of a loop he is, s seconds into the move: it begins and ends softly (the picture asks too: src/aceflightlook.js)
  const q = Math.max(0, Math.min(1, (s - (A.mv === 'split' ? CAMP.ace.half : 0)) / (A.loop || 1))), e = CAMP.ace.loopEase, r = 1 / (1 - e), g = q < e ? r * q * q / (2 * e) : q > 1 - e ? 1 - r * (1 - q) * (1 - q) / (2 * e) : r * (q - e / 2); return g * (A.mv === 'loop' ? 2 : 1) * Math.PI;
}
// one tick of a move that is on; null when it has just ended (the chase goes on this very tick)
function campAceFly(C, u, A, tgt, aim, th, d, top, dt) {
  const K = CAMP.ace, s = (C.t - A.t0) / 1000, p = Math.min(1, s * 1000 / A.dur), M = A.mate ? C.by[A.mate] : null;
  if (A.mv === 'merge') { // port side to port side: aimed a ship's width beside it, then knife edge past it
    if (!M || M.hp <= 0) { campAceEnd(C, A); return null; }
    const ahead = Math.cos(campWrap(th - u.rot)) * d;
    if (ahead < -60 || d > 720) { campAceEnd(C, A); campAceBegin(C, u, A, campAcePick(C, u, K.after, { flip: C.t - A.flipAt >= K.flipEvery * 1000 }), { side: Math.sign(campWrap(th - u.rot)) || 1 }); return campAceFly(C, u, A, tgt, aim, th, d, top, dt); }
    const beside = Math.asin(Math.min(0.9, K.clear / Math.max(d, K.clear * 1.1)));
    return { head: ahead < 70 ? u.rot : th + beside * (d < 330 ? 1 : 0.35), hard: 1, thr: 1.15, fire: d > 190 };
  }
  if (A.mv === 'break') return { head: u.rot + A.side * 1.4, hard: K.hard, thr: 0.86 };
  if (A.mv === 'hook') { const off = campWrap(aim - u.rot); if (s > 0.3 && Math.abs(off) < 0.3) { campAceEnd(C, A); return null; } return { head: Math.abs(off) > 2.2 ? u.rot + A.side * 1.4 : aim, hard: K.hard, thr: 0.85, fire: true }; }
  if (A.mv === 'weave') return { head: A.h0 + A.side * 0.85 * (s < 0.4 || s > 1.15 ? 1 : -1), hard: 1.45, thr: 1.05 };
  if (A.mv === 'extend') { const c = campAceCentre(C, u, tgt), far = Math.hypot(c.x - u.x, c.y - u.y) > K.hunt.home; return { head: far ? Math.atan2(c.y - u.y, c.x - u.x) + A.side * 0.6 : s < 0.5 ? th + Math.PI : u.rot, hard: 1.2, thr: 1.25 }; }
  if (A.mv === 'dive') { if (d < 150 || Math.abs(campWrap(th - u.rot)) > 2) { campAceEnd(C, A); return null; } return { head: aim, hard: 1.35, thr: 1.35, fire: true }; }
  if (A.mv === 'yoyo') { // up (over the ground he slows, and swings wide), then down across the corner, quick, onto the lead
    if (p < 0.42) return { head: aim - A.side * 0.5, hard: 0.8, thr: 0.62 };
    return { head: aim, hard: K.hard, thr: 1.3, fire: true };
  }
  if (A.mv === 'scissors') {
    if (!M || M.hp <= 0 || !M.ace || M.ace.mv !== 'scissors' || M.ace.mate !== u.id) { campAceEnd(C, A); return null; }
    const leg = Math.min(K.scissorN - 1, Math.floor(s / K.scissorT)); A.leg = leg;
    return { head: A.axis + A.side * (leg % 2 ? -1 : 1) * K.scissorA, hard: K.hard * 1.05, thr: A.keep, fire: true };
  }
  if (A.mv === 'roll') { // the corkscrew: aside by rollW, smoothly, the nose along the path
    const T = A.dur / 1000, lat = A.side * K.rollW * 6 * p * (1 - p) / T, v = A.v0 * (A.cut ? 1 - 0.45 * Math.sin(Math.PI * p) : 1.05), c = Math.cos(A.h0), n = Math.sin(A.h0);
    return { vx: c * v - n * lat, vy: n * v + c * lat };
  }
  if (A.mv === 'immel' || A.mv === 'split' || A.mv === 'loop') { // a circle stood on its edge, leaning to one side: seen from above, a hairpin
    const a = campAceAngle(A, s), v = A.v0 * (A.mv === 'split' ? 1 + 0.2 * Math.sin(a) : 1 - 0.12 * Math.sin(a / (A.mv === 'loop' ? 2 : 1)));
    const f = Math.cos(a), l = Math.sin(a) * Math.sin(K.lean) * A.side, c = Math.cos(A.h0), n = Math.sin(A.h0);
    return { vx: (c * f - n * l) * v, vy: (n * f + c * l) * v, loop: true };
  }
  if (A.mv === 'flip') { // spin, then the long burn against the way it was going
    const along = u.vx * Math.cos(th) + u.vy * Math.sin(th);
    if (s > 0.6 && along > top * 0.55) { campAceEnd(C, A); return null; }
    return { spin: aim, burn: Math.abs(campWrap(aim - u.rot)) < 0.6 ? 1 : 0, fire: true };
  }
  campAceEnd(C, A); return null;
}
// AN ATTACK RUN at a ship that is no fighter: in with the nose on it, firing; off to a side when he is near; out; round again, from the other side
function campAceRun(C, u, A, tgt, aim, th, d, out) {
  const K = CAMP.ace, R = K.run, r = tgt.r || 0, off = campWrap(th - u.rot), fl = Math.hypot(tgt.vx || 0, tgt.vy || 0), far = R.out * (1 - Math.min(0.6, fl / (u.vmax || 1))); // far: the way out is shorter from a ship under way, or he would be left behind by it
  if (!A.run || A.runOf !== tgt.id) { A.run = 'in'; A.runOf = tgt.id; A.runSide = C.rng() < 0.5 ? -1 : 1; }
  if (A.run === 'in' && (d < r + R.in || (d < r + R.in * 2 && Math.abs(off) > 0.9))) { A.run = 'peel'; A.runAt = C.t + R.peel * 1000; A.runH = th + A.runSide * R.side; }
  else if (A.run === 'peel' && C.t > A.runAt) A.run = 'out';
  else if (A.run === 'out' && d > r + far) { A.run = 'in'; A.runSide = -A.runSide; if (C.t >= A.next && Math.abs(off) > 2) { campAceBegin(C, u, A, campAcePick(C, u, { immel: 1.4, split: 1, hook: 2 }), { side: Math.sign(off) || 1 }); } }
  if (A.run === 'peel') return out('peel', false, { head: A.runH, hard: 1.3, thr: 1.1 });
  if (A.run === 'out') return out('out', false, { head: A.runH, hard: 0.7, thr: 1.15 });
  if (u.team === 'alien' && u.vmax > 0 && fl > u.vmax * 0.5 && (tgt.vx * Math.cos(th) + tgt.vy * Math.sin(th)) > fl * 0.5 && d > r + R.in * 2) return out('in', true, { head: aim, hard: 1, thr: R.behind * u.vmax / campAceNums(C, u).top, sway: true }); // a ship that runs from him on full burn: he has a little less than his plain top speed, so it can still be outrun ("Lost them.")
  return out('in', true, { head: aim, hard: Math.abs(off) > 1.2 ? 1.3 : 1, thr: u.team === 'alien' && d > r + R.out + 100 ? R.come : d < 420 ? 0.9 : 1.1, sway: d > 320 });
}

// two fighters do not fly through one another: the heading leans away from the nearest one that is close and coming closer
function campAceClear(C, u) {
  const K = CAMP.ace; let b = null, bd = K.clear * 1.7;
  for (const s of C.ships) { if (s === u || s.hp <= 0 || s.docked || K.kinds.indexOf(s.kind) < 0) continue; const d = Math.hypot(s.x - u.x, s.y - u.y); if (d < bd && (s.vx - u.vx) * (s.x - u.x) + (s.vy - u.vy) * (s.y - u.y) < 0) { bd = d; b = s; } }
  if (!b) return 0; const a = campWrap(Math.atan2(b.y - u.y, b.x - u.x) - u.rot); if (Math.abs(a) > 1.9) return 0;
  return -(a === 0 ? (u.id < b.id ? 1 : -1) : Math.sign(a)) * 0.9 * (1 - bd / (K.clear * 1.7));
}
function campAceMove(C, u, m, dt) {
  const K = CAMP.ace, A = u.ace, g = m.go, N = campAceNums(C, u), top = N.top; let sp = Math.hypot(u.vx, u.vy);
  if (g.spin !== undefined) { // THE FLIP AND BURN: the way it goes is kept, the nose spins, the engine burns along the nose
    const e = campWrap(g.spin - u.rot); A.spin = Math.min(K.flipTurn, (A.spin || 0) + K.flipTurn * 7 * dt, 1 + Math.sqrt(2 * K.flipTurn * 7 * Math.abs(e))); const step = A.spin * dt; /* (it winds up and is caught: no snap at either end) */ u.rot = Math.abs(e) <= step ? g.spin : u.rot + (Math.abs(e) > 3 ? A.side : Math.sign(e)) * step; A.w = 0;
    const a = N.accel * K.flipPush * g.burn; u.vx += Math.cos(u.rot) * a * dt; u.vy += Math.sin(u.rot) * a * dt; sp = Math.hypot(u.vx, u.vy); if (sp > top * 1.1) { u.vx *= top * 1.1 / sp; u.vy *= top * 1.1 / sp; }
    u.x += u.vx * dt; u.y += u.vy * dt; return;
  }
  if (g.vx !== undefined) { // a path given: eased onto it, and the nose is the path's own heading
    const k = Math.min(1, (K.pull + 8) * dt); u.vx += (g.vx - u.vx) * k; u.vy += (g.vy - u.vy) * k;
    const want = Math.hypot(u.vx, u.vy) > 4 ? Math.atan2(u.vy, u.vx) : u.rot; const we = Math.max(-12, Math.min(12, campWrap(want - u.rot) * 22)), wd = 120 * dt; A.w += Math.max(-wd, Math.min(wd, we - A.w)); u.rot = campWrap(u.rot + A.w * dt); /* (the nose swings onto the path, it does not jump to it) */
    u.x += u.vx * dt; u.y += u.vy * dt; return;
  }
  // a turn onto a heading: the turn rate builds up and dies away (no corner in the path), slower ships turn a little tighter, a turn costs speed and a straight wins it back
  const lean = g.sway ? campAceClear(C, u) : 0, err = campWrap(g.head + lean - u.rot), wm = N.turn * K.turn * (g.hard || 1) * Math.max(0.85, Math.min(1.35, 1.5 - 0.5 * sp / (top || 1)));
  const want = Math.sign(err) * Math.min(wm, Math.sqrt(2 * K.swing * 0.55 * Math.abs(err))), ds = K.swing * (g.hard > 1.4 ? 1.5 : 1) * dt; A.w += Math.max(-ds, Math.min(ds, want - A.w));
  u.rot += A.w * dt; if (u.rot > Math.PI) u.rot -= 2 * Math.PI; else if (u.rot < -Math.PI) u.rot += 2 * Math.PI;
  const goal = top * Math.max(K.slow, g.thr == null ? 1 : g.thr), a = N.accel * K.push * dt; sp += Math.max(-a, Math.min(a, goal - sp)); sp *= 1 - K.bleed * Math.min(1.6, Math.abs(A.w) / (N.turn * K.turn || 1)) * dt;
  let vd = Math.atan2(u.vy, u.vx); const to = u.rot - Math.max(-K.slipMax, Math.min(K.slipMax, A.w * K.slip)), e = campWrap(to - vd); // the path: just behind the nose
  if (Math.hypot(u.vx, u.vy) < 8) vd = u.rot; else { vd += e * Math.min(1, K.pull * dt); const lag = Math.abs(campWrap(u.rot - vd)); if (lag > 0.5) sp *= 1 - Math.min(0.3, (lag - 0.5) * 4 * dt); } // (a ship that came in sideways from another kind of flight loses speed as its path comes round)
  u.vx = Math.cos(vd) * sp; u.vy = Math.sin(vd) * sp; u.x += u.vx * dt; u.y += u.vy * dt;
}

// A FRIEND'S TAIL IS CLEARED: with no target named in his order, a pilot whose own foe is not right in front of him goes for a hostile that sits behind a friend (Hale too, in Troy's own hand)
function campAceCover(C, u, foe) {
  const K = CAMP.ace.cover, o = u.order; if (!campAceOn() || u.kind !== 'fighter' || !campAceIs(u) || (o && o.type === 'attack' && o.target)) return foe;
  let A = u.ace; if (A && A.mv === 'dive' && C.t - A.at < 100) { const s = C.by[A.tgt]; if (s && s.hp > 0 && !s.running && C.t < A.t0 + A.dur) return s; }
  if (A && (A.mv || C.t - A.coverAt < K.every * 1000)) return foe;
  if (foe && campAceIs(foe) && Math.hypot(foe.x - u.x, foe.y - u.y) < K.mine && Math.abs(campWrap(Math.atan2(foe.y - u.y, foe.x - u.x) - u.rot)) < 0.7) return foe;
  if (campAceThreat(C, u)) return foe;
  let best = null, bd = K.range;
  for (const f of C.ships) { if (f === u || f.hp <= 0 || f.kind !== 'fighter' || f.team !== 'earth' || f.docked) continue; const s = campAceThreat(C, f); if (!s || s === foe || !campAceIs(s)) continue; const d = Math.hypot(s.x - u.x, s.y - u.y); if (d < bd) { bd = d; best = s; } }
  if (!best) return foe;
  if (!A || C.t - A.at > 400) A = u.ace = campAceNew(C, u);
  A.at = C.t; A.order = u.order; A.tgt = best.id; A.wind = 0; A.los = null; A.coverAt = C.t; campAceBegin(C, u, A, 'dive', { side: 1 }); return best;
}
// a fighter that is far from its place in the formation flies to it as it fights, the path behind the nose; near it the formation's own station keeping takes over (src/campaign.js campStation)
function campAceHome(C, u, home, dt) {
  if (!campAceOn() || u.kind !== 'fighter' || u.team !== 'earth' || u.tow > 1 || u.cockpit || !home.fly) return false; // (a slot of a flight only: a rock, ore and a wreck are flown to as before)
  const dx = home.x - u.x, dy = home.y - u.y, d = Math.hypot(dx, dy), near = CAMP.flight.catchUp * 1.5, A = u.ace; if (d < near) return false;
  if (!A || C.t - A.at > 400) u.ace = campAceNew(C, u); const B = u.ace; B.at = C.t; if (B.mv) campAceEnd(C, B); B.tgt = ''; B.order = u.order;
  const hv = Math.hypot(home.vx || 0, home.vy || 0), t = d / Math.max(80, campAceNums(C, u).top), head = Math.atan2(dy + (home.vy || 0) * t, dx + (home.vx || 0) * t), off = Math.abs(campWrap(head - u.rot)); // at where the place will be
  campAceMove(C, u, { go: { head, hard: off > 1 ? 1.3 : 1, thr: Math.min(off > 1.4 && d < 700 ? 0.6 : 1, (hv + (d - near * 0.5) * 1.2) / campAceNums(C, u).top), sway: true } }, dt); return true;
}
