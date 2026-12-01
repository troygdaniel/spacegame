// ---------- Campaign: the ancient gates and their quiet zone (card space-game-ancient-gates-quiet-zone; Troy, 30 Nov 2026, by text) ----------
// The way into a system is a GATE: a wormhole built long ago by a civilization that came BEFORE the aliens the player meets. It is always on. Round it the space is QUIET: ordinary engines work (thrust, turn, brake),
// and nothing high-energy does. No weapon fires (turrets, the beam, the flown fighter's gun, the wing's guns, the aliens' guns, missiles, torpedoes) and no fast drive burns (Shift's boost, the map's Fast burn, overdrive,
// the warp blink). A shot or a missile that comes in from outside dies at the ring. So a gate cannot be camped, and the ring is a place to RETREAT to: nobody can fight in it. A hostile that hunts the cruiser while
// the cruiser is in the ring has lost it (the pursuit rule of src/campaign.js: it breaks off and goes back), one that hunts a ship of yours in the ring drops it, and one that finds itself in the ring flies out.
// Nothing spawns in the ring. KINETIC CHOICE: nothing fires at all, missiles and torpedoes too (a warhead and its fuze are as energetic as a gun; any exception would make the ring's edge a firing line again).
// The table is CAMP.levels[n].gates = [{ id, place, name, r }] (the place is one of the level's places; r defaults to CAMP.gate.r) and the numbers are CAMP.gate. The switch is CAMP.flags.gates: off, C.gates
// is [] and nothing here does anything (the sim's numbers are today's). The pure half: no Phaser, no page (tests/campgate.mjs runs it in Node); src/campgatedraw.js draws the ring.
//   campGateRows(level)        the level's gates with their places worked out: [{ id, x, y, r, name }]
//   campGateNew(C)             at campNew: C.gates (the rows, or none with the switch off), C.gateIn, C.gateSparks
//   campQuiet(C, p)            the gate whose ring holds the point p ({ x, y }), else null (cheap: null at once when the level has none)
//   campGateNear(C, p, pad)    the gate whose ring, with pad px more, holds p (the hostiles that broke off turn away from it)     campGateNo(C)  the 'quiet zone' line, rate-limited
//   campQuietCross(C, x0, y0, x1, y1)   true when a step goes from outside every ring to inside one (a shot or a missile coming in)
//   campGateSpark(C, x, y)     a shot died at the ring: a small spark for the drawing
//   campGateTick(C, dt)        once a tick: the words on the first entry, the key that does nothing, the sparks' age, the hostiles in the ring flying out
//   campGateHides(C, u)        true when the ship u (yours) is in a ring: the aliens do not turn on it
//   campGateMarks(C)           the gates' marks for the Tab map: [{ type: 'gate', id, x, y, r, name }]      campGateHold(C)  how far the hold for the jump back out has come, 0 to 1      campGateAt(C, p, pad)  the gate whose centre is within pad of p

function campGateRows(level) {
  const L = CAMP.levels[level], pl = typeof campPlaces === 'function' ? campPlaces(level) : {}, out = [];
  ((L && L.gates) || []).forEach(g => { const p = pl[g.place]; if (!p) return; out.push({ id: g.id, x: p.x, y: p.y, r: g.r || CAMP.gate.r, name: g.name || CAMP.gate.name }); });
  return out;
}

function campGateNew(C) {
  C.gates = campFlag('gates') ? campGateRows(C.level) : [];
  C.gateIn = false; C.gateSaid = false; C.gateLine2At = null; C.gateLine3At = null; C.gateNoAt = -1e9; C.gateSparks = []; C.gateHoldAt = null; C.gateJumpAt = -1e9; C.gateHold = 0; C.gateArmed = false;
}

function campQuiet(C, p) {
  const G = C && C.gates; if (!G || !G.length || !p) return null;
  for (let i = 0; i < G.length; i++) { const g = G[i]; if (Math.hypot(p.x - g.x, p.y - g.y) <= g.r) return g; }
  return null;
}
function campGateAt(C, p, pad) { // the gate whose centre is within pad px of p, else null
  const G = C && C.gates; if (!G || !G.length || !p) return null;
  for (let i = 0; i < G.length; i++) { const g = G[i]; if (Math.hypot(p.x - g.x, p.y - g.y) <= pad) return g; }
  return null;
}
function campGateNear(C, p, pad) { // the gate whose ring, with pad px more, holds p, else null (the aliens that broke off turn away from it)
  const G = C && C.gates; if (!G || !G.length || !p) return null;
  for (let i = 0; i < G.length; i++) { const g = G[i]; if (Math.hypot(p.x - g.x, p.y - g.y) <= g.r + (pad || 0)) return g; }
  return null;
}
// THE MARK ON THE MAP (card space-game-gates-map-and-return): the gate and its quiet ring, one mark each; the map draws the ring (r, the quiet radius) and the core
function campGateMarks(C) { return (C && C.gates || []).map(g => ({ type: 'gate', id: 'gate:' + g.id, x: g.x, y: g.y, r: g.r, name: g.name })); }
// THE WAY BACK OUT: the cruiser held within CAMP.gate.jumpR of a gate's centre for CAMP.gate.jumpHold ms jumps back through it: the mission ends as a withdrawal (a 'lost' card that says so; Enter flies it again).
// campGateHold(C) is how far the hold has come, 0 to 1 (the gate's drawing fills its core with it)
const campGateHold = C => (C && C.gateHold) || 0;
function campGateNo(C) { if (C.t - C.gateNoAt >= CAMP.gate.noEvery) { C.gateNoAt = C.t; campSay(C, 'camp.say.gate.no'); } } // a key that does nothing in the ring (a missile): the ship says so, not often
const campGateHides = (C, u) => !!(u && campQuiet(C, u));
function campQuietCross(C, x0, y0, x1, y1) { return !!(C.gates && C.gates.length) && !campQuiet(C, { x: x0, y: y0 }) && !!campQuiet(C, { x: x1, y: y1 }); }
function campGateSpark(C, x, y) { if (C.gateSparks && C.gateSparks.length < CAMP.gate.sparks) C.gateSparks.push({ x, y, at: C.t }); }

// the point of a spawn that falls in a ring is moved out to the ring's edge (plus a margin), straight away from the gate's centre: no ambush at the arrival
function campGateKeepOut(C, x, y) {
  const g = campQuiet(C, { x, y }); if (!g) return { x, y };
  const dx = x - g.x, dy = y - g.y, d = Math.hypot(dx, dy), a = d > 1 ? Math.atan2(dy, dx) : 0, r = g.r + CAMP.gate.margin;
  return { x: g.x + Math.cos(a) * r, y: g.y + Math.sin(a) * r };
}

function campGateTick(C, dt) {
  if (!C.gates || !C.gates.length) return;
  const K = CAMP.gate, c = C.carrier;
  C.gateSparks = C.gateSparks.filter(s => C.t - s.at <= K.sparkMs);
  if (c && c.hp > 0) {
    const inside = !!campQuiet(C, c);
    if (inside && !C.gateSaid) { C.gateSaid = true; campSay(C, 'camp.say.gate.l1'); C.gateLine2At = C.t + K.line2; } // the first time the cruiser is in a ring: who built it, then what it does
    if (C.gateLine2At != null && C.t >= C.gateLine2At) { C.gateLine2At = null; if (inside) { campSay(C, 'camp.say.gate.l2'); C.gateLine3At = C.t + K.line3; } }
    if (!C.gateArmed && !campGateAt(C, c, K.jumpR)) C.gateArmed = true; // the level starts AT the gate: the jump is armed only once the cruiser has been away from the centre, so waiting at the start never jumps
    if (C.gateLine3At != null && C.t >= C.gateLine3At && C.gateArmed) { C.gateLine3At = null; if (inside) campSay(C, 'camp.say.gate.out'); } // the way back: how (said once the jump is armed)
    const at = !C.result && !C.docked && C.gateArmed ? campGateAt(C, c, K.jumpR) : null;
    if (at) {
      if (C.gateHoldAt == null) { C.gateHoldAt = C.t; if (C.t - C.gateJumpAt >= K.jumpSay) { C.gateJumpAt = C.t; campSay(C, 'camp.say.gate.hold'); } }
      C.gateHold = Math.min(1, (C.t - C.gateHoldAt) / K.jumpHold);
      if (C.gateHold >= 1) { campSay(C, 'camp.say.gate.jump'); campEnd(C, 'lost', 'withdraw'); } // the jump: the cruiser and her wing leave; the mission is not done
    } else { C.gateHoldAt = null; C.gateHold = 0; }
    const held = !!(C.input && (C.input.fire || C.input.boost)) || !!(C.cockpit && C.cockpit.input && (C.cockpit.input.fire || C.cockpit.input.boost)); // Space or Shift down in the ring does nothing: say so, not often
    if (inside && held && C.t - C.gateNoAt >= K.noEvery) { C.gateNoAt = C.t; campSay(C, 'camp.say.gate.no'); }
    C.gateIn = inside;
  }
  C.ships.forEach(u => { // a hostile that is in a ring flies out of it, straight away from the gate (its AI does the rest when it is out: it turns on whatever it can reach)
    if (u.team !== 'alien' || u.hp <= 0) return;
    const g = campQuiet(C, u); if (!g) return;
    const a = Math.atan2(u.y - g.y, u.x - g.x), sp = (u.def && (u.def.max || u.def.speed)) || u.vmax || 300;
    u.vx = Math.cos(a) * sp; u.vy = Math.sin(a) * sp; u.x += u.vx * dt; u.y += u.vy * dt; u.rot = a; u.gateOut = C.t;
  });
}
