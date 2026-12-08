// ---------- MISSION 1'S NEW STORY: the overlay (card space-game-m1-bodyguards, step 1; Troy, 7 Dec 2026). PRIVATE: PLAY LANE ONLY, NOT FOR MAIN ----------
// Main is pushed to the public repository and the story is private, so everything of the story lives in THIS FILE (its names, its rows) behind CAMP.flags.m1story, and nothing of it is in a table of the shipped game but the
// bodyguard KIND (a ship, no story in it: CAMP.traffic.kinds.bodyguard, src/camppirates.js campBodyguardAI). Step 1: the transport of 1.1 is escorted the whole way by two big military ships that cannot die yet, in place of the
// patrol of two that turns back at 12 percent. Off, or on any other mission, the mission is as shipped.
//   m1storyOn()        the switch
//   m1storyApply(C)    at campNew, before the traffic is made: the mission's `patrol` rows become the bodyguards' row; true when it changed the mission
const M1STORY = { size: { len: 56, hit: 16 },   // 63 px long (a quarter smaller than the first 84, Troy 7 Dec): bigger than a pilot's 50, smaller than the transport's 76(set at its live length, in no size group of campsizes.js: the N panel's sizes do not move it)
  kind: { name: 'Escort', hp: 480, speed: 300, accel: 340, turn: 1.9, color: 0x9fb3c8, range: 820, dmg: 8, shot: [420, 640], bullet: 600, help: 3400, r: 600, ahead: 0, beam: 130, leash: 900 },   // the traffic table's row: a big military escort that rides beside the transport the whole mission, shoots a hostile within `range` of itself and goes for one within `help` of the transport, never farther than `leash` from her (campBodyguardAI, src/camppirates.js)
  look: { name: 'Escort', side: 'neutral', px: 22, p: [[.5, 0], [.34, .06], [.18, .09], [.12, .19], [-.04, .2], [-.08, .31], [-.3, .31], [-.34, .17], [-.5, .15], [-.5, .05], [-.43, 0], [-.5, -.05], [-.5, -.15], [-.34, -.17], [-.3, -.31], [-.08, -.31], [-.04, -.2], [.12, -.19], [.18, -.09], [.34, -.06]], d: [[.34, 0], [.1, .08], [-.3, .1], [-.4, 0], [-.3, -.1], [.1, -.08]], e: [[[.1, .12], [.02, .2], [-.1, .2], [-.04, .1]], [[-.12, -.2], [-.3, -.3], [-.3, -.2]]], g: 'tribar' },   // the bodyguard's flat-cut picture (a military escort, big and plated, with two panels of another paint: a repaint that was not finished): put in the look's table when the story is on, so the shipped table (and its pins) is not changed
  bodyguards: { names: ['Vance', 'Blake'], row: { id: 'guards', kind: 'bodyguard', place: 'luna', off: [160, -120], n: 2, deathless: true, escort: { convoy: 't1' } } } };
M1STORY.big = { escort: 104, cruiser: 120, stopFriend: 300 }; M1STORY.was = null;   // the transport 76 to 104, the cruiser 92 to 120 (the size panel's rows)
const m1storyOn = () => typeof campFlag === 'function' && !!campFlag('m1story');
// the bodyguard KIND is put in the tables when the story starts, so the shipped tables (and the tests that pin them) have none: its size, its traffic row, its flat-cut picture and the old look's
function m1storyKind() {
  if (typeof CAMP === 'object' && !CAMP.size.bodyguard) CAMP.size.bodyguard = Object.assign({}, M1STORY.size);
  if (typeof CAMP === 'object' && !CAMP.traffic.kinds.bodyguard) CAMP.traffic.kinds.bodyguard = Object.assign({}, M1STORY.kind);
  if (typeof SLOOK === 'object' && SLOOK.K && !SLOOK.K.bodyguard) SLOOK.K.bodyguard = M1STORY.look;
  if (typeof CAMP_LOOK === 'object' && !CAMP_LOOK.bodyguard && typeof campArtLook === 'function') CAMP_LOOK.bodyguard = campArtLook('bodyguard', 'patrol');
}
// the bigger ships of the story (note 5): the transport (the escort size, which the friendly miners share) and the cruiser are made bigger through the size panel's own numbers while 1.1 runs, and given back when any other mission starts
function m1storySizes(on) {
  if (typeof CAMPSIZE !== 'object' || typeof campSizeSet !== 'function') return;
  if (on && !M1STORY.was) { M1STORY.was = { escort: CAMPSIZE.live.escort, cruiser: CAMPSIZE.live.cruiser }; campSizeSet('escort', M1STORY.big.escort); campSizeSet('cruiser', M1STORY.big.cruiser); M1STORY.was.stopFriend = CAMP.nav.stopFriend; CAMP.nav.stopFriend = M1STORY.big.stopFriend; }   // (stopFriend: how near a trip to a friend ends: the bigger hulls would touch at the old 130)
  else if (!on && M1STORY.was) { campSizeSet('escort', M1STORY.was.escort); campSizeSet('cruiser', M1STORY.was.cruiser); CAMP.nav.stopFriend = M1STORY.was.stopFriend; M1STORY.was = null; }
}
function m1storyApply(C) {
  const r = m1storyDo(C); m1storySizes(r); return r;
}
function m1storyDo(C) {
  if (!m1storyOn() || !C || !C.L || C.level !== 1 || C.L.id !== 'escort' || !(C.L.traffic || []).some(t => t.kind === 'patrol')) return false;
  const B = M1STORY.bodyguards, rows = (C.L.traffic || []).filter(t => t.kind !== 'patrol');
  C.L = Object.assign({}, C.L, { traffic: [Object.assign({ names: B.names.slice() }, B.row)].concat(rows) });
  m1storyKind();
  if (C.carrier && !(C.carrier.rot > 0 || C.carrier.rot < 0)) { const pl = typeof campPlaces === 'function' ? campPlaces(C.level) : null, cv = (C.L.convoys || [])[0], a = pl && cv ? pl[cv.from] : null, b = pl && cv ? pl[cv.to] : null; if (a && b) C.carrier.rot = Math.atan2(b.y - a.y, b.x - a.x); }   // the cruiser starts pointed along the transport's road (note 11)
  return true;
}

// the cruiser KEEPS STATION behind the transport by itself (note 5; Troy: the cruiser protects the goal, and he never hand-flies it): from the moment she leaves until she is lost, a point `behind` px astern of her nose that moves with her.
// It is not a trip of the map autopilot (a key could cancel that): it sets the cruiser's stick every tick, matches her speed and closes the gap by a smooth rule (the speed it wants is hers plus a share of the gap), so the distance stays near-constant. Only a trip the player has set on the map is left alone.
M1STORY.station = { behind: 380, gain: 0.5, near: 160 };
function m1storyStation(C) {
  const f = C && C.by ? C.by['freighter-t1'] : null; if (!f || f.hp <= 0) return null;
  const h = f.rot || 0, b = M1STORY.station.behind;
  return { x: f.x - Math.cos(h) * b, y: f.y - Math.sin(h) * b, h, vx: f.vx || 0, vy: f.vy || 0 };
}
function m1storyKeep(C) {
  if (!m1storyOn() || !C || C.level !== 1 || !C.L || C.L.id !== 'escort' || C.result || !C.carrier || C.carrier.hp <= 0 || C.nav) return;
  if (!(C.convoys || []).some(c => c.started)) return;
  const t = m1storyStation(C); if (!t) return;
  const c = C.carrier, K = M1STORY.station, inp = C.input, maxSp = CAMP.carrier.speed * (typeof campPowerFx === 'function' ? campPowerFx(C).speed : 1);
  const ux = Math.cos(t.h), uy = Math.sin(t.h), nx = -uy, ny = ux, ex = t.x - c.x, ey = t.y - c.y;
  const eL = ex * ux + ey * uy, eT = ex * nx + ey * ny, vf = t.vx * ux + t.vy * uy, vL = c.vx * ux + c.vy * uy - vf, vT = c.vx * nx + c.vy * ny;   // her frame: along her road and across it; the speeds are the cruiser's relative to her
  const diff = campWrap(t.h - c.rot);                                                      // the nose always lies along her road: steady, never swinging round to chase the gap (note 11)
  inp.turn = Math.max(-1, Math.min(1, diff * 1.2));
  const wantL = Math.max(-60, Math.min(maxSp - vf, K.gain * eL));                           // along: her speed plus a share of the gap
  inp.thrust = Math.abs(diff) < 0.6 && vL < wantL - 3 ? 1 : 0;
  inp.brake = vL > wantL + 8 && Math.abs(diff) < 0.6;
  const wantT = Math.max(-40, Math.min(40, K.gain * eT));                                   // across: slide sideways with the jets (A and D), so the nose stays put
  inp.strafe = Math.abs(wantT - vT) > 3 ? Math.max(-1, Math.min(1, (wantT - vT) * 0.2)) : 0;
}
