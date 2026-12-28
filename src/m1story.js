// ---------- MISSION 1'S NEW STORY: the overlay (card space-game-m1-bodyguards, step 1; Troy, 7 Dec 2026). PRIVATE: PLAY LANE ONLY, NOT FOR MAIN ----------
// Main is pushed to the public repository and the story is private, so everything of the story lives in THIS FILE (its names, its rows) behind CAMP.flags.m1story, and nothing of it is in a table of the shipped game but the
// bodyguard KIND (a ship, no story in it: CAMP.traffic.kinds.bodyguard, src/camppirates.js campBodyguardAI). Step 1: the transport of 1.1 is escorted the whole way by two big military ships that cannot die yet, in place of the
// patrol of two that turns back at 12 percent. Off, or on any other mission, the mission is as shipped.
//   m1storyOn()        the switch
//   m1storyApply(C)    at campNew, before the traffic is made: the mission's `patrol` rows become the bodyguards' row; true when it changed the mission
const M1STORY = {
  hail: { quiet: 4, contactAt: 2300, back: 150, wide: 90, sweep: { from: 0.6, rate: -0.03 }, chargeS: 2.4, pace: 0.5, fightPace: 0.4, lines: [{"pause": 1, "shot": "hold"}, {"pause": 1.4, "shot": "pullout"}, {"who": "Mercs", "text": "Cruiser. Hand over the freighter and you all go home. Refuse, and none of you do."}, {"who": "Arjun", "text": "Too far to touch. Eight more behind him.", "gap": 1.1}, {"who": "Pim", "text": "We're not thinking about it... are we?", "gap": 0.9}, {"who": "Noor", "text": "Hale?", "gap": 0.5, "shot": "noor"}, {"who": "Hale", "text": "It's just cargo, Pim. Not worth losing anyone over.", "gap": 0.7, "shot": "push"}, {"who": "Hale", "text": "Pim. Drop it and get back here.", "gap": 0.4, "shot": "pim", "do": "pimback"}, {"who": "Pim", "text": "On my way back.", "gap": 0.12}, {"who": "Pim", "text": "The hold's empty. It was a decoy.", "gap": 0.15}, {"who": "Hale", "text": "Unknown ship, this is the cruiser. If we stand down, I want your word that my pilots...", "gap": 1.1, "shot": "push"}, {"who": "Vance", "text": "Negative. Nobody boards her. We hold this ship with our lives.", "gap": -0.4, "cut": true, "shot": "whip", "do": "close"}, {"who": "Noor", "text": "With our lives? No cargo is worth that much.", "gap": 0.35}, {"who": "Hale", "text": "No. It is not. Vance, what's the cargo?", "gap": 1.2, "shot": "freighter"}, {"who": "Vance", "text": "Let's get through this first.", "gap": 0.6}],   // THE HAIL (step 2; the shorter script of 7 Dec, v4), as DATA so a cut is a quick swap: each line has its speaker, its text and the camera's SHOT (a name in `shots`, kept until the next line names another); `gap` is the silence before it (a beat before the heavy lines; negative: it breaks in over the one before, which is stopped dead mid-word) and `do` is an order to the ships ('close': the escorts close up round the transport). Every line has its recording in m1voices/index.js (the generator checked it)
    fleet: ['brute', 'skiff', 'skiff', 'skiff', 'cutter', 'cutter', 'cutter', 'brute', 'brute'], goal: 'convoy:t1',   // the mercenaries (stand-ins of step 3: the pirates' kinds): the leader and eight behind him in a wedge, far ahead of the transport, sweeping across her bow while they talk, facing her; then they CHARGE her
    shots: {   // THE SHOTS: `at` what the camera looks at (fleet, two = both sides, guards, freighter, hale, noor, pim, carrier), `z` the zoom at the start and at the end of the shot, `t` the seconds it takes, `pan` how fast the camera follows (per second: 1 slow, 7 a whip)
      hold: { at: 'hale', z: [1, 1], t: 1, pan: 3 }, pullout: { at: 'fleet', z: [1.0, 0.65], t: 11, pan: 1.1 }, noor: { at: 'noor', z: [1.1, 1.25], t: 4, pan: 2.4 }, pim: { at: 'pim', z: [1.25, 1.15], t: 4, pan: 2.4 },
      push: { at: 'hale', z: [0.9, 1.5], t: 11, pan: 1.6 }, whip: { at: 'guards', z: [0.8, 1.0], t: 8, pan: 7 }, freighter: { at: 'freighter', z: [0.85, 1.35], t: 7, pan: 2 }, wide: { at: 'two', z: [0.6, 0.38], t: 2.4, pan: 1.6 } },
    wider: 0.8, fit: 0.8, station: { ring: 170, weave: 45 }, close: { ox: 70, oy: 95 } },   // wider: every shot's zoom is this share of the table's (0.8: a view a quarter wider, Troy 7 Dec 2026); fit: both sides fit in this much of the screen's width; the wing's station round the transport and its weave; the escorts' close-up beside her nose
  size: { len: 56, hit: 16 },   // 63 px long (a quarter smaller than the first 84, Troy 7 Dec): bigger than a pilot's 50, smaller than the transport's 76(set at its live length, in no size group of campsizes.js: the N panel's sizes do not move it)
  kind: { name: 'Escort', hp: 480, speed: 300, accel: 340, turn: 1.9, color: 0x9fb3c8, range: 820, dmg: 8, shot: [420, 640], bullet: 600, help: 3400, r: 600, ahead: 0, beam: 130, leash: 900 },   // the traffic table's row: a big military escort that rides beside the transport the whole mission, shoots a hostile within `range` of itself and goes for one within `help` of the transport, never farther than `leash` from her (campBodyguardAI, src/camppirates.js)
  look: { name: 'Escort', side: 'neutral', px: 22, p: [[.5, 0], [.34, .06], [.18, .09], [.12, .19], [-.04, .2], [-.08, .31], [-.3, .31], [-.34, .17], [-.5, .15], [-.5, .05], [-.43, 0], [-.5, -.05], [-.5, -.15], [-.34, -.17], [-.3, -.31], [-.08, -.31], [-.04, -.2], [.12, -.19], [.18, -.09], [.34, -.06]], d: [[.34, 0], [.1, .08], [-.3, .1], [-.4, 0], [-.3, -.1], [.1, -.08]], e: [[[.1, .12], [.02, .2], [-.1, .2], [-.04, .1]], [[-.12, -.2], [-.3, -.3], [-.3, -.2]]], g: 'tribar' },   // the bodyguard's flat-cut picture (a military escort, big and plated, with two panels of another paint: a repaint that was not finished): put in the look's table when the story is on, so the shipped table (and its pins) is not changed
  bodyguards: { names: ['Vance', 'Blake'], row: { id: 'guards', kind: 'bodyguard', place: 'luna', off: [160, -120], n: 2, deathless: true, escort: { convoy: 't1' } } } };
// the escort's 3D picture (note 8, Troy 7 Dec: "I liked the original look, just make it 3D"): the ORIGINAL outline above (wings, aft block, the darker facet and the two repainted panels) in the fighters' 3D shading (src/look3dpaint.js), in the neutrals' grey-blue; put in the 3D table when the story starts (m1storyKind)
M1STORY.design = { name: 'Escort', seed: 21, w: 0.31, big: 0,
  parts: [
    { p: [[.1, .1], [.12, .19], [-.04, .2], [-.08, .31], [-.3, .31], [-.34, .17], [-.3, .1]], c: '#6c8197', h: .25 },
    { p: [[-.3, .1], [-.34, .17], [-.5, .15], [-.5, .05], [-.43, 0], [-.3, 0]], c: '#7b90a6', h: .4 },
    { p: [[.5, 0], [.34, .06], [.18, .09], [.1, .1], [-.3, .1], [-.4, .05], [-.4, 0]], c: '#9fb3c8', h: .55 },
    { p: [[.34, 0], [.1, .08], [-.3, .1], [-.4, 0]], c: '#86a0b8', h: .6, flat: 1 },
    { p: [[.1, .12], [.02, .2], [-.1, .2], [-.04, .1]], c: '#c3d0dc', h: .3, one: 1, flat: 1 },
    { p: [[-.12, -.2], [-.3, -.3], [-.3, -.2]], c: '#c3d0dc', h: .3, one: 1, flat: 1 }
  ],
  canopy: [.2, 0, .06, .024], engines: [[-.5, .1, .03]], flaps: [[-.34, .17, -.3, .31]],
  lines: [[.3, 0, .1, .06], [-.1, 0, -.1, .1], [-.2, .1, -.2, .17]] };
M1STORY.hale = { k: 1.45 };   // Hale's own ship from mission 1.2 on (Vance gave it to him at the end of 1.1; Troy 8 Dec 2026: "make it look like the escort"): his fighter wears the escort's 3D picture, drawn k times the fighter's length (50 px to about 72: between his old fighter and the escort's 104); the picture only, the hit circle and the handling are the fighter's
// is this fighter Hale's new ship (the wing's lead, the one Troy flies) in a battle that is not mission 1.1 (or in the lab)? Noor and Pim keep their own; 1.1 keeps his old fighter
function m1storyHaleShip(C, u) { return m1storyOn() && !!u && u.kind === 'fighter' && u.pilot === 'wedge' && !!C && !(C.level === 1 && C.L && C.L.id === 'escort' && !C.lab) && !(typeof m2refuseOld === 'function' && m2refuseOld(C)); }   // (src/m2refuse.js: in Mission 2 he flies his old fighter until the ambush)
M1STORY.big = { escort: 104, cruiser: 180, stopFriend: 300 }; M1STORY.was = null;   // the transport 76 to 104, the cruiser 92 to 120, then 180 on 8 Dec: Troy "the cruiser is too small", about 1.5x (the size panel's rows)
const m1storyOn = () => typeof campFlag === 'function' && !!campFlag('m1story');
// both escorts are the one bodyguard kind (note 8, Troy via ORCH 7 Dec: the original grey-blue design, drawn in the fighters' 3D look when it is on: src/look3d.js look3dOwn). The bodyguard KIND is put in the tables when the story starts, so the shipped tables (and the tests that pin them) have none: its size, its traffic row, its flat-cut picture and the old look's
function m1storyKind() {
  if (typeof CAMP === 'object' && !CAMP.size.bodyguard) CAMP.size.bodyguard = Object.assign({}, M1STORY.size);
  if (typeof CAMP === 'object' && !CAMP.traffic.kinds.bodyguard) CAMP.traffic.kinds.bodyguard = Object.assign({}, M1STORY.kind);
  if (typeof L3D === 'object' && L3D.designs && !L3D.designs.guard) { L3D.designs.guard = M1STORY.design; L3D.bake.guard = 4; }
  if (typeof SLOOK === 'object' && SLOOK.K && !SLOOK.K.bodyguard) SLOOK.K.bodyguard = M1STORY.look;
  if (typeof CAMP_LOOK === 'object' && !CAMP_LOOK.bodyguard && typeof campArtLook === 'function') CAMP_LOOK.bodyguard = campArtLook('bodyguard', 'patrol');
}
// the bigger ships of the story (note 5): the transport (the escort size, which the friendly miners share) and the cruiser are made bigger through the size panel's own numbers while 1.1 runs, and given back when any other mission starts
function m1storySizes(on) {
  if (typeof CAMPSIZE !== 'object' || typeof campSizeSet !== 'function') return;
  if (on && M1STORY.was && M1STORY.was.look) m1storySizes(false);   // (from Mission 2's: given back first)
  if (on && !M1STORY.was) { M1STORY.was = { escort: CAMPSIZE.live.escort, cruiser: CAMPSIZE.live.cruiser }; campSizeSet('escort', M1STORY.big.escort); campSizeSet('cruiser', M1STORY.big.cruiser); M1STORY.was.stopFriend = CAMP.nav.stopFriend; CAMP.nav.stopFriend = M1STORY.big.stopFriend; }   // (stopFriend: how near a trip to a friend ends: the bigger hulls would touch at the old 130)
  else if (!on && M1STORY.was) { campSizeSet('escort', M1STORY.was.escort); campSizeSet('cruiser', M1STORY.was.cruiser); CAMP.nav.stopFriend = M1STORY.was.stopFriend; M1STORY.was = null; }
}
// MISSION 2 (Troy, 17 Dec 2026: the cruiser is the same size in every mission): she is DRAWN as long as in 1 and 3 there. A change of the look only: her hit circle, the docking distance, the launch mouth and the turrets' table stay the numbers Mission 2
// was made and played with (the whole of m1storySizes there moved the fights), and so do the escorts and the miners. Given back by m1storySizes(false) when another mission starts.
function m1storyCruiserLook() {
  if (typeof CAMPSIZE !== 'object' || typeof campSizeSet !== 'function') return;
  m1storySizes(false); M1STORY.was = { escort: CAMPSIZE.live.escort, cruiser: CAMPSIZE.live.cruiser, stopFriend: CAMP.nav.stopFriend, look: true };
  const hit = CAMP.size.carrier.hit, B = CAMP.bay, at = B.dockAt, mouth = B.mouth, mounts = CAMP.carrier.mounts, slots = CAMP.convoyOrders.slots;
  campSizeSet('cruiser', M1STORY.big.cruiser);
  CAMP.size.carrier.hit = hit; B.dockAt = at; B.mouth = mouth; CAMP.carrier.mounts = mounts; CAMP.convoyOrders.slots = slots;
}
function m1storyApply(C) {
  const r = m1storyDo(C), m2 = !!(C && C.m1 && C.m1.m2); m1storySizes(r); if (m2) m1storyCruiserLook();
  if (r && !m2 && typeof m1groupsApply === 'function') m1groupsApply(C);   // MISSION 1'S THREE GROUPS (src/m1groups.js, CAMP.flags.m1groups): its numbers in the story's tables; off, the tables' own
  if (r && !m2 && typeof m11wavesApply === 'function') m11wavesApply(C);   /* THE MERCENARIES COME IN WAVES (src/m11waves.js): is it on for this battle, and the story's two latest ends for a longer fight */
  return r;
}
function m1storyDo(C) {
  if (!m1storyOn() || !C || !C.L || C.level !== 1 || C.L.id !== 'escort' || !(C.L.traffic || []).some(t => t.kind === 'patrol')) return false;
  const lean = typeof m11leanOn === 'function' && m11leanOn(); if (lean) C.L = m11leanLevel(C.L);   // MISSION 1.1, LEAN (src/m11lean.js, CAMP.flags.m11lean): one bodyguard, no miner
  const B = lean ? m11leanRow(M1STORY.bodyguards) : M1STORY.bodyguards, T = M1STORY.timing, rows = (C.L.traffic || []).filter(t => t.kind !== 'patrol').map(t => t.id === 'dm' && T.minerHp > 0 ? Object.assign({}, t, { hp: Math.round((t.hp || 24) * T.minerHp) }) : t);
  // THE TIMELINE (card space-game-m1-timing; Troy, 8 Dec 2026: "the fights and the talk do not line up"): the old probe (two skiffs when the patrol turned back) and the price (boats after the miner's call) are not in this mission, and the two waves that stay (the miner's pirates and the ambush) do not come by the road or the clock: they start on a CUE that
  // the story's own lines fire (src/m1flow.js: the miner's call, and the ambush once Pim is far away), so nothing hostile comes while anyone is talking and the next fight never begins on top of the last
  const dm = rows.find(t => t.id === 'dm'), far = w => !w.ambush && dm && dm.at && w.from ? { from: [dm.at[0] + (w.from[0] - dm.at[0]) * T.farK, dm.at[1] + (w.from[1] - dm.at[1]) * T.farK] } : {};   // (the miner's pirates are seen closing for some seconds)
  const waves = (C.L.waves || []).filter(w => w.beat === 'distress' || w.ambush).map(w => Object.assign({}, w, far(w), { on: { cue: w.ambush ? T.ambushCue : T.distressCue } })), cues = (C.L.cues || []).map(c => c && c.name === 'distress' ? Object.assign({}, c, { on: { cue: T.distressCue } }) : c);
  C.L = Object.assign({}, C.L, { traffic: (B.row.n > 0 ? [Object.assign({ names: B.names.slice() }, B.row)] : []).concat(rows), waves, cues, rivals: [], bonus: (C.L.bonus || []).filter(b => b.type !== 'rival') }); // (the pirate leader of the old road is not in the script, and the mercenaries are the fight: no rival, and no bonus for killing one)
  if (lean && typeof rvwordsLevel === 'function') C.L = rvwordsLevel(C.L);   // (review A1, src/rvwords.js: with the duel on no torpedo is fired, so the bonus is "No ships lost")
  C.waves = waves.map(() => ({ started: false, at: 0 }));
  m1storyKind();
  const wi = waves.findIndex(w => w.ambush);
  C.m1 = { hail: wi >= 0 ? 'wait' : 'off', amb: wi, t: 0, contact: '' }; if (lean) C.m1.lean = true;
  if (typeof m1closeApply === 'function') m1closeApply(C);   // MISSION 1'S BATTLE FITS ON ONE SCREEN (src/m1close.js, CAMP.flags.m1close): the places of the ambush and the hail, pulled in; off, the tables' own
  if (typeof storyfixM1Table === 'function') { const T = storyfixM1Table(); if (T) C.m1.table = T; }
  if (typeof m1deployTable === 'function' && typeof M1FLOW === 'object') { const T0 = C.m1.table || M1FLOW, T = m1deployTable(C, T0); if (T !== T0) C.m1.table = T; }   // MISSION 1'S DEPLOYING (src/m1deploy.js, CAMP.flags.m1deploy): its text-only captions join the scene table; off, the table is untouched   // THE STORY FIXES (src/storyfix.js): the flow's scene table with the fixes' scenes; off, none is set and the flow's own table stands
  if (lean && typeof M1FLOW === 'object') C.m1.table = m11leanTable(C.m1.table || M1FLOW);   // (the lean 1.1: the scenes of the escorts, Blake and the miner are not in the table)
  if (C.carrier && !(C.carrier.rot > 0 || C.carrier.rot < 0)) { const pl = typeof campPlaces === 'function' ? campPlaces(C.level) : null, cv = (C.L.convoys || [])[0], a = pl && cv ? pl[cv.from] : null, b = pl && cv ? pl[cv.to] : null; if (a && b) C.carrier.rot = Math.atan2(b.y - a.y, b.x - a.x); }   // the cruiser starts pointed along the transport's road (note 11)
  return true;
}

// the cruiser KEEPS STATION behind the transport by itself (note 5; Troy: the cruiser protects the goal, and he never hand-flies it): from the moment she leaves until she is lost, a point `behind` px astern of her nose that moves with her.
// It is not a trip of the map autopilot (a key could cancel that): it sets the cruiser's stick every tick, matches her speed and closes the gap by a smooth rule (the speed it wants is hers plus a share of the gap), so the distance stays near-constant. Only a trip the player has set on the map is left alone.
M1STORY.station = { behind: 410, gain: 0.5, near: 160, on: 1, guard: 350, react: 2400, ease: 4, settle: 5, burn: 0.03, back: 30, still: 8 };   // ease: the cruiser's speed eases to the speed the station asks for, what it is short of closed at this many times itself a second (0: the thrust key tapped on and off, as it was before card space-game-cruiser-keep-smooth); settle: eased, it holds this many px nearer her than `behind`, which is where the tapped keys held it on average (405 px), so the mission's course is the one it was; burn: speeding up along her road is the ENGINE's work, the thrust a SHARE (as much of the engine's full push as the eased step asks for: a steady burn that fades, never a key tapped), when the share is this or more (a dash to her side when hostiles come, the start of the run); under it, and in every slowing and sideways step, the speed is eased with the engine still (0: always eased, the engine never burns)
function m1storyStation(C) {
  const f = C && C.by ? C.by['freighter-t1'] : null; if (!f || f.hp <= 0) return null;
  const h = f.rot || 0, K = M1STORY.station, b = K.behind;
  if (K.guard > 0) { let th = null, best = 1e9; C.ships.forEach(u => { if (u.team !== 'alien' || u.hp <= 0 || u.farContact || u.untargetable) return; const d = campDist(u, f), w = d - (u.kind === 'tboat' ? 900 : 0); if (d < K.react && w < best) { best = w; th = u; } }); if (th) { const a = Math.atan2(th.y - f.y, th.x - f.x); return { x: f.x + Math.cos(a) * K.guard, y: f.y + Math.sin(a) * K.guard, h, vx: f.vx || 0, vy: f.vy || 0, th: true }; } }
  return { x: f.x - Math.cos(h) * b, y: f.y - Math.sin(h) * b, h, vx: f.vx || 0, vy: f.vy || 0 };
}
function m1storyKeep(C, q1, st) { // q1: called by m1storyQ1Guard (below) while order 1's own trip keeps the cruiser with her; st: the place to keep then, when it is not the station's own
  if (!m1storyOn() || !(M1STORY.station.on > 0) || !C || C.level !== 1 || !C.L || C.L.id !== 'escort' || C.result || !C.carrier || C.carrier.hp <= 0 || (C.nav && !q1)) return;
  if (!(C.convoys || []).some(c => c.started)) return;
  if (!q1 && typeof m1deployHolds === 'function' && m1deployHolds(C)) return;   // (src/m1deploy.js: the player sent her to a spot and she holds there, off her job, until another order)
  const t = st || m1storyStation(C); if (!t) return;
  const c = C.carrier, K = M1STORY.station, inp = C.input, maxSp = CAMP.carrier.speed * (typeof campPowerFx === 'function' ? campPowerFx(C).speed : 1);
  const ux = Math.cos(t.h), uy = Math.sin(t.h), nx = -uy, ny = ux, ex = t.x - c.x, ey = t.y - c.y;
  const eL = ex * ux + ey * uy, eT = ex * nx + ey * ny, vf = t.vx * ux + t.vy * uy, vL = c.vx * ux + c.vy * uy - vf, vT = c.vx * nx + c.vy * ny;   // her frame: along her road and across it; the speeds are the cruiser's relative to her
  const diff = campWrap(t.h - c.rot);                                                      // the nose always lies along her road: steady, never swinging round to chase the gap (note 11)
  inp.turn = Math.max(-1, Math.min(1, diff * 1.2));
  const wantL = Math.max(-60, Math.min(maxSp - vf, K.gain * (eL + (K.ease > 0 ? K.settle || 0 : 0))));   // along: her speed plus a share of the gap
  const wantT = Math.max(-40, Math.min(40, K.gain * eT));                                   // across: slide sideways, so the nose stays put
  if (!(K.ease > 0)) {   // (ease 0: the keys tapped on and off, as it was before card space-game-cruiser-keep-smooth)
    inp.thrust = Math.abs(diff) < 0.6 && vL < wantL - 3 ? 1 : 0;
    inp.brake = vL > wantL + 8 && Math.abs(diff) < 0.6;
    inp.strafe = Math.abs(wantT - vT) > 3 ? Math.max(-1, Math.min(1, (wantT - vT) * 0.2)) : 0;
    return;
  }
  // EASE, DO NOT TAP (card space-game-cruiser-keep-smooth; 12 Dec 2026): the rule above was flown by writing the thrust KEY as 0 or 1 about a line (and the side jets the same), and with the endless drift one frame of full thrust is a jump of 5.7 px/s that
  // then glides: the cruiser came up to her speed in a dozen steps and then sawed 51 to 57 px/s about her 54, and the wing that guards it followed the saw. Now, as the cruiser beside the transport under a fleet order does (campFleetQDrive) and
  // as Hale in his slot does (campFleetQHome), the speed itself eases to the speed the rule wants: what it is short of is closed at `ease` times itself a second, never quicker than the engine could (CAMP.carrier.accel). No key is tapped: a real speeding-up along her road is given by the engine as a share of its push (`burn`, below), the rest with the engine still.
  // It does not back up (it never could: the old rule had thrust and a brake, no reverse), and along her road it eases only with the nose near it, as the thrust did.
  const dt = C.dt > 0 ? C.dt : 1 / 60, cap = CAMP.carrier.accel * (typeof campPowerFx === 'function' ? campPowerFx(C).accel : 1) * dt, k = Math.min(1, K.ease * dt), step = x => Math.max(-cap, Math.min(cap, x * k));
  const lined = Math.abs(diff) < 0.6, goL = Math.max(wantL, Math.min(vL, -vf)), wL = lined ? step(goL - vL) : 0, share = cap > 0 ? wL / cap : 0, burn = K.burn > 0 && share >= K.burn;   // (burn: the engine gives this step itself, campCarrier, as a share of its full push)
  const dL = burn ? 0 : wL, dT = step(wantT - vT);
  c.vx += ux * dL + nx * dT; c.vy += uy * dL + ny * dT;
  inp.thrust = burn ? Math.min(1, share) : 0; inp.brake = false; inp.strafe = 0;
}
// UNDER ORDER 1 THE CRUISER STILL PUTS HERSELF BETWEEN THE TRANSPORT AND WHAT COMES AT HER (found 12 Dec 2026 evening). The keeper above stands aside for any trip of the autopilot, and Q 1 ("Fly to the goal") in this mission IS a trip
// that never ends: the cruiser keeps with the transport, 300 px off her side (campFleetQDrive), for the rest of the mission, so the keeper's guard (the dash to the side the hostiles come from, `guard` px from her) never ran again.
// Played with no key at all the mission was won on 8 seeds of 8; with Q 1 pressed once and nothing else the transport was lost in the second fight on 7 of 8. Pressing the order the game teaches first must not make the escort worse.
// Now, while that trip is on (order 1, to the transport, not a click's and not a burn) and a hostile is within `react` px of her, the keeper has the cruiser exactly as it has her with no order; with none near, the order's own
// cruise control has her, as before; when the hostiles are gone the keeper first flies her back to the place beside the transport the order had her in (within `back` px), then lets go. Switch: CAMP.flags.q1guard (on), the address ?q1guard=0. Off: as before.
function m1storyQ1GuardOn() { let on = typeof campFlag === 'function' && campFlag('q1guard'); try { if (on && typeof location === 'object' && location && /[?&]q1guard=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || ''))) on = false; } catch (e) { /* no address */ } return on; }
function m1storyQ1Guard(C) { // from campFleetQDrive, each tick: true when the keeper flew the cruiser this tick (the order's own drive then stands aside)
  const N = C && C.nav; if (!N || !N.on || !N.moving || N.click || N.fast || !C.fq || C.fq.mode !== 'go' || !C.m1 || C.m1.m2 || C.m1.m3 || !m1storyQ1GuardOn()) return false;
  const f = C.by ? C.by['freighter-t1'] : null; if (!f || !(f.hp > 0) || (N.ref || String(N.of || N.id).replace(/^[a-z]+:/, '')) !== f.id) return false;
  const c = C.carrier, M = C.m1, t = m1storyStation(C), inp = C.input, h = f.rot || 0, ch = Math.cos(h), sh = Math.sin(h);
  const lift = () => { inp.thrust = 0; inp.brake = false; inp.strafe = 0; inp.boost = false; inp.reverse = false; }; // (the autopilot's own hand this tick is lifted: the keeper writes hers)
  if (t && t.th) { // a hostile near her: the keeper's guard has the cruiser
    if (!M.q1g) { const dx = c.x - f.x, dy = c.y - f.y, fw = dx * ch + dy * sh, rt = -dx * sh + dy * ch, far = Math.hypot(fw, rt), stop = typeof campNavStop === 'function' ? campNavStop(N.kind, f) : far, k = far > 1 ? stop / far : 0; M.q1g = k ? { fw: fw * k, rt: rt * k } : { fw: 0, rt: stop }; } // (the SIDE of her the order had the cruiser on, at the order's own distance (if the fight began while she was still closing, never the spot she was passing)) // (where the order had her, in the transport's own frame: she goes back there after)
    lift(); m1storyKeep(C, true); return true;
  }
  if (!M.q1g) return false;
  // none near any more: the keeper flies her back to the place beside the transport the order had her in (the order's cruise control holds a distance, not a side: left where the fight ended she could sit on Hale's place), then lets go
  // SHE CANNOT BACK UP (the keeper has thrust and side jets, no reverse), so a place ASTERN of where she is is reached only by letting the transport draw ahead. When the transport has all but stopped (the scene after the last fight parks her)
  // that never happens: seen in the browser, 12 Dec night, the cruiser sat with her bow on the transport (46 px off, the pictures overlapping) for the two minutes to the mission's end, creeping out half a px a second. Then the place is taken
  // ABEAM instead: the order's own distance off, on the side she is on, level with where she is now, which the side jets reach in a few seconds with the nose steady. Once only for a return (G.abeam). `still`: 0 is as it was.
  if (!M.q1g.abeam && M1STORY.station.still > 0) { const G0 = M.q1g, dx = c.x - f.x, dy = c.y - f.y, cf = dx * ch + dy * sh, cr = -dx * sh + dy * ch, vf = (f.vx || 0) * ch + (f.vy || 0) * sh;
    if (G0.fw - cf < -M1STORY.station.back && vf < M1STORY.station.still) { const R = Math.hypot(G0.fw, G0.rt), fw = Math.max(-0.6 * R, Math.min(0.6 * R, cf)), side = Math.abs(cr) > 1 ? Math.sign(cr) : (G0.rt < 0 ? -1 : 1); M.q1g = { fw, rt: side * Math.sqrt(Math.max(0, R * R - fw * fw)), abeam: true }; } }
  const G = M.q1g, st = { x: f.x + ch * G.fw - sh * G.rt, y: f.y + sh * G.fw + ch * G.rt, h, vx: f.vx || 0, vy: f.vy || 0 };
  if (Math.hypot(c.x - st.x, c.y - st.y) < M1STORY.station.back && Math.hypot(c.vx - st.vx, c.vy - st.vy) < 8) { M.q1g = null; return false; }
  lift(); m1storyKeep(C, true, st); return true;
}
// THE HAIL, as a CINEMATIC, in the battle (pure: the scene itself, its words, voices, bars and camera, is src/m1scene.js on the flight scene; Troy, 7 Dec 2026: he loses the stick, everyone keeps flying, the camera has a shot per line).
// Once the ambush of the road has come, every hostile is dead and four seconds have passed in quiet: the stick of his fighter is taken (the fighter flies on by itself, with the wing), the bars come in and the HUD goes (C.m1cine), FIRE IS HELD ON ALL
// SIDES (C.ceasefire), the cruiser takes station behind the transport and the transport goes on cruising, the wing weaves into station round her, and the mercenaries (the leader and eight behind him, far ahead, never in the target list) sweep across her bow
// while they talk. The scene is asked for (C.m1scene) and its lines say, as data, the SHOT the camera takes (C.m1cam, a view the scene's camera flies to) and the order to the ships. When the scene is over (it ran out, or Enter) the mercenaries CHARGE, the fire is let go, the camera
// pulls wide for a moment, and then the bars lift, the HUD comes back, the camera goes home and he has the stick again (C.m1.hail 'fight'). State: wait, quiet, scene, charge, fight.
//   m1storyJump(C, line, shot)   the pause's keys put the scene on a line (its shot starts over, held world)     m1storyShotInfo(C)   the shot that is up, for the pause's label
//   m1storyStep(C, dt)   each tick (campTick), only in a battle the overlay has marked (C.m1)       m1storyHold(C, u, dt)   a ship with u.m1hold flies to its place instead of its own AI (campAI asks it first): true when it flew it
//   m1storyUnit(C, who)  the ship that speaks as `who` (the leader of the mercs, Vance, Hale's fighter, Noor's, Pim's, the cruiser for Arjun), or null       m1storyBeats()   puts the beat 'hail' in the quick loop's list (?lab=1&quick=1&beat=hail jumps straight to it)
const m1storyWing = C => C.ships.filter(u => u.team === 'earth' && u.kind === 'fighter' && u.hp > 0 && !u.docked).sort((a, b) => (parseInt(String(a.id).split('-').pop(), 10) || 0) - (parseInt(String(b.id).split('-').pop(), 10) || 0));
const m1storyGuards = C => C.ships.filter(u => u.kind === 'bodyguard' && u.hp > 0);
const m1storyFleet = C => ((C.m1 && C.m1.fleet) || []).map(id => C.by[id]).filter(u => u && u.hp > 0);
const m1storyCenter = list => list.length ? { x: list.reduce((a, u) => a + u.x, 0) / list.length, y: list.reduce((a, u) => a + u.y, 0) / list.length } : null;
function m1storyUnit(C, who) {
  const M = C && C.m1; if (!M) return null;
  if (M.dock && typeof slipdockWho === 'function') { const u = slipdockWho(C, who); if (u !== undefined) return u; }   // (aboard the cruiser for a slip: a voice with no ship on the screen, src/slipdock.js)
  if (M.m3 && typeof m3storyUnit === 'function') { const u = m3storyUnit(C, who); if (u !== undefined) return u; }   // (Mission 3's)
  if (M.m2 && typeof m2storyUnit === 'function') { const u = m2storyUnit(C, who); if (u !== undefined) return u; }   // (Mission 2's cast: the President, Vance and Sato; the voices with no ship)
  if (who === 'Mercs') { const l = C.by[M.contact]; return l && l.hp > 0 ? l : m1storyFleet(C)[0] || null; }
  if (who === 'Pim' && M.pim && M.pim.id && C.by[M.pim.id] && C.by[M.pim.id].hp > 0) return C.by[M.pim.id];   // the pilot that went to the miner stays Pim
  if (who === 'Vance' && M.lean && typeof m11leanVance === 'function') return m11leanVance(C);   // (the lean 1.1, src/m11lean.js: he has no ship: he is aboard the transport and speaks from her)
  if (who === 'Vance' || who === 'Blake') return m1storyGuards(C).find(u => u.cname === who) || null;
  if (who === 'Arjun') return C.carrier || null;
  const w = m1storyWing(C), named = w.find(u => typeof campPilotName === 'function' && campPilotName(u) === who); if (named) return named;
  const hale = (M.stick && C.by[M.stick] && C.by[M.stick].hp > 0 ? C.by[M.stick] : w[0]) || null, rest = w.filter(u => u !== hale);
  return who === 'Hale' ? hale : who === 'Noor' ? rest[0] || null : who === 'Pim' ? rest[1] || rest[0] || null : null;
}
function m1storyAt(C, at) { // where a shot looks: a ship or a point (both sides: the middle of the two, and how far apart they are)
  if (C.m1 && C.m1.m5) { const p = m5storySpot(C, at); if (p) return p; }   // (a shot of Mission 5's own)
  if (C.m1 && C.m1.m4) { const p = m4storySpot(C, at); if (p) return p; }   // (a shot of Mission 4's own)
  if (C.m1 && C.m1.m3 && typeof m3storySpot === 'function') { const p = m3storySpot(C, at); if (p) return p; }   // (a shot of Mission 3's own)
  const f = C.by['freighter-t1'], fl = m1storyCenter(m1storyFleet(C));
  if (at === 'fleet') return fl;
  if (at === 'two') return fl && f ? { x: (fl.x + f.x) / 2, y: (fl.y + f.y) / 2, d: Math.hypot(fl.x - f.x, fl.y - f.y) } : null;
  if (at === 'guards') return m1storyCenter(m1storyGuards(C)) || (C.m1 && C.m1.lean && typeof m11leanVance === 'function' ? m11leanVance(C) : null);   // (the lean 1.1 has no guards: a shot of them is a shot of the transport, where the bodyguard is)
  if (at === 'freighter') return f;
  if (at === 'carrier') return C.carrier;
  if (at === 'torp') { const t = C.by[C.m1.torp]; return t && !t.dead ? t : C.m1.blast || C.by[C.m1.blastOf] || null; }  // (the torpedo that comes, then where it went off)
  if (at === 'blast') return C.m1.blast || m1storyUnit(C, 'Blake') || null;
  return m1storyUnit(C, at === 'hale' ? 'Hale' : at === 'noor' ? 'Noor' : at === 'pim' ? 'Pim' : at === 'vance' ? 'Vance' : at === 'blake' ? 'Blake' : '') || (typeof slipdockAt === 'function' ? slipdockAt(C, at) : null);
}
function m1storyShotView(C) { // the view the shot wants now: where, how near (the zoom runs from the shot's first number to its second over its time), how fast the camera follows
  const M = C.m1, H = M1STORY.hail, sh = H.shots[M.shot] || (typeof M1ACTS === 'object' ? M1ACTS.shots[M.shot] : null); if (!sh) return null;
  const p = m1storyAt(C, sh.at) || C.by['freighter-t1'] || C.carrier; if (!p) return null;
  const k = Math.min(1, Math.max(0, (C.t - M.shotAt) / 1000 / sh.t)), e = k * k * (3 - 2 * k), wd = H.wider > 0 ? H.wider : 1; let z = (sh.z[0] + (sh.z[1] - sh.z[0]) * e) * wd;
  if (sh.at === 'two' && p.d > 0) z = Math.min(z, H.fit * wd * (typeof W === 'number' ? W : 1280) / p.d);
  return { on: true, x: p.x, y: p.y, z: Math.max(0.2, z), pan: sh.pan };
}
function m1storyJump(C, line, shot) { // the scene's pause keys (src/m1scene.js: Space, the arrows, R) put it on a line while the world is held: that line's shot starts over now (the camera glides to it), and its order is given (the escorts closing up)
  const M = C && C.m1; if (!M || M.hail !== 'scene') return false;
  if (shot && (M1STORY.hail.shots[shot] || (typeof M1ACTS === 'object' && M1ACTS.shots[shot]))) { M.shot = shot; M.shotAt = C.t; }
  M.nowSeen = line || null; if (line && line.do === 'close') m1storyClose(C); if (line && line.do === 'pimback') m1storyPimBack(C);
  const v = m1storyShotView(C); if (v) C.m1cam = v; return true;
}
function m1storyShotInfo(C) { // what the pause's label says of the shot that is up: its name, what it looks at, the zoom it runs from and to, over how long, and where the zoom is now
  const M = C && C.m1, sh = M && (M1STORY.hail.shots[M.shot] || (typeof M1ACTS === 'object' ? M1ACTS.shots[M.shot] : null)); if (!sh) return null;
  const v = m1storyShotView(C); const wd = M1STORY.hail.wider > 0 ? M1STORY.hail.wider : 1; return { name: M.shot, at: sh.at, z0: sh.z[0] * wd, z1: sh.z[1] * wd, t: sh.t, pan: sh.pan, z: v ? v.z : sh.z[0] };
}
function m1storyMerc(C, slot) { // where the mercenary of this slot is now: the leader (slot 0) on an arc round the transport that sweeps across her bow, the rest in a wedge behind him, all facing her
  const M = C.m1, H = M1STORY.hail, f = C.by['freighter-t1']; if (!f) return null;
  const g = f.rot || 0, th = H.sweep.from + H.sweep.rate * (M.cineT || 0), lx = f.x + Math.cos(g + th) * H.contactAt, ly = f.y + Math.sin(g + th) * H.contactAt;
  const face = Math.atan2(f.y - ly, f.x - lx), b = face + Math.PI, row = slot ? 1 + Math.floor((slot - 1) / 2) : 0, side = slot ? ((slot - 1) % 2 ? 1 : -1) : 0;
  return { x: lx + Math.cos(b) * H.back * row - Math.sin(b) * H.wide * row * side, y: ly + Math.sin(b) * H.back * row + Math.cos(b) * H.wide * row * side, face };
}
function m1storyHold(C, u, dt) {
  const h = u.m1hold, f = C.by['freighter-t1'];
  if (!h || !C.m1 || !f || f.hp <= 0) { u.m1hold = null; return false; }
  if (h.kind === 'block') { const q = typeof m1actBlockPoint === 'function' ? m1actBlockPoint(C) : null; if (!q) { u.m1hold = null; return false; } campSeek(u, q.x, q.y, dt, q.face); return true; } // (Blake stands in the torpedo's way: src/m1acts.js)
  if (h.kind === 'stand' || h.kind === 'home' || h.kind === 'beside' || h.kind === 'return') return m1storyErrandHold(C, u, h, dt);
  if (h.kind === 'sfboat') return typeof storyfixBoatHold === 'function' && storyfixBoatHold(C, u, dt);   // (THE STORY FIXES, src/storyfix.js fix 4: the boat that is on Blake)
  if (h.kind === 'lurk' || h.kind === 'deprun') return typeof m1deployHold === 'function' && m1deployHold(C, u, dt);   // (Mission 1's deploying, src/m1deploy.js: a boat of the nest, the runner)
  if (h.kind === 'form') return m1storyForm(C, u, dt);
  if (h.kind === 'grp') return typeof m1groupsHold === 'function' && m1groupsHold(C, u, dt);   // (a group that waits its turn: src/m1groups.js)
  if (h.kind === 'ram') return m1storyRam(C, u, dt);
  if (h.kind === 'merc') { const p = m1storyMerc(C, h.slot); if (h.t0 != null && typeof campRestlessHold === 'function' && campRestlessHold(C, u, p.x, p.y, dt, h.t0)) return true; campSeek(u, p.x, p.y, dt, p.face); return true; }   // (h.t0: the back of the wedge that WAITS in the fight, src/m1groups.js; it flies a slow loop about its place, src/camprestless.js, CAMP.flags.restless. In the hail's scene, and with the switch off, the place itself)
  const g = f.rot || 0, t = C.t / 1000, a = h.weave || 0, ox = h.ox + a * 0.6 * Math.cos(t * h.w * 0.7 + h.ph), oy = h.oy + a * Math.sin(t * h.w + h.ph);
  campSeek(u, f.x + Math.cos(g) * ox - Math.sin(g) * oy, f.y + Math.sin(g) * ox + Math.cos(g) * oy, dt, a ? undefined : g); return true; // (a weaving fighter turns to where it is going; the escorts face the way she goes)
}
function m1storyErrandHold(C, u, h, dt) { // the miner's errand (section 4 to 6): the pirates stand off the miner, he flies home, Pim flies beside him
  const T = M1STORY.timing, P = C.m1 && C.m1.pim, t = h.tid ? C.by[h.tid] : null;
  if (h.kind === 'stand') {
    if (!t || t.hp <= 0 || !P || P.bit) { u.m1hold = null; u.untargetable = false; return false; }
    const d = campDist(u, t), a = Math.atan2(t.y - u.y, t.x - u.x); if (d > T.standDist) campSeek(u, t.x - Math.cos(a) * T.standDist, t.y - Math.sin(a) * T.standDist, dt, a); else campSeek(u, u.x, u.y, dt, a);
    return true;
  }
  if (h.kind === 'home') {
    const hm = u.home; if (!hm) { u.m1hold = null; return false; }
    if (campDist(u, hm) <= (hm.r || 0) + T.homeStop) { u.m1hold = null; return false; }   // (home: the miner's own ways go on, and he is no longer crippled)
    campSeek(u, hm.x, hm.y, dt); return true;
  }
  if (h.kind === 'return') {   // Pim, called in: flat out to the transport; there, in the hail he joins the wing's station round her, else he flies his own flight again
    const f = C.by['freighter-t1']; if (!f || f.hp <= 0) { u.m1hold = null; return false; }
    if (campDist(u, f) <= T.joinDist) { const w = m1storyWing(C); u.m1hold = C.m1.hail === 'scene' ? m1storyStationHold(C, u, Math.max(0, w.indexOf(u)), w.length) : null; return !!u.m1hold; }
    campSeek(u, f.x, f.y, dt); return true;
  }
  if (!t || t.hp <= 0) { u.m1hold = null; return false; }   // 'beside': the miner is gone
  const a = (t.rot || 0) + Math.PI / 2; campSeek(u, t.x + Math.cos(a) * T.escortSide, t.y + Math.sin(a) * T.escortSide, dt, t.rot || 0); return true;
}
function m1storyCarrier(C, f) { // the cruiser takes station behind the transport (the stick is not his): the same input a hand would give
  const c = C.carrier, inp = C.input; if (!c || c.hp <= 0 || !inp || (C.nav && C.nav.on)) return;
  const g = f.rot || 0, dx = f.x - Math.cos(g) * 320 - c.x, dy = f.y - Math.sin(g) * 320 - c.y, d = Math.hypot(dx, dy), diff = campWrap(Math.atan2(dy, dx) - c.rot);
  inp.turn = Math.max(-1, Math.min(1, diff * 2)); inp.thrust = d > 160 && Math.abs(diff) < 1.1 ? 1 : 0; inp.brake = d < 70; inp.boost = false; inp.fire = false; inp.strafe = 0; inp.reverse = false;
}
function m1storyBegin(C, f) { // the quiet is over: the cinematic starts
  const M = C.m1, H = M1STORY.hail; M.cineT = 0; M.shot = 'hold'; M.shotAt = C.t; M.nowSeen = null; M.fleet = []; M.stick = C.cockpit ? C.cockpit.id : '';
  if (C.cockpit && typeof campCockpitGive === 'function') campCockpitGive(C, 'cine'); // the stick is taken: his fighter flies on by itself, with the wing
  const fleet0 = typeof m11wavesFleet === 'function' ? m11wavesFleet(C, H.fleet) : H.fleet;   /* THE MERCENARIES COME IN WAVES (src/m11waves.js, the switch m11waves): only the first wave stands at the hail; off, the table's own nine */
  fleet0.forEach((kind, i) => { const p = m1storyMerc(C, i), u = p ? campSpawn(C, kind, p.x, p.y) : null; if (!u) return; u.rot = p.face; u.hp = u.maxHp = (u.maxHp || u.hp) * M1STORY.night.tough; u.farContact = true; u.untargetable = true; u.goal = H.goal; u.m1hold = { kind: 'merc', slot: i }; M.fleet.push(u.id); if (i === 0) M.contact = u.id; if (i === M1STORY.unmanned.slot) { u.unmanned = true; u.hp = u.maxHp = u.maxHp * M1STORY.unmanned.tough; } });
  const w = m1storyWing(C), away = M.pim && (M.pim.st === 'away' || M.pim.st === 'escort') ? M.pim.id : ''; w.forEach((u, i) => { if (u.id !== away) u.m1hold = m1storyStationHold(C, u, i, w.length); });   // (Pim, if he is still with the miner, is called in by Hale's line: m1storyPimBack)
  M.fv0 = f.vmax; f.vmax = f.vmax * H.pace; // the transport cruises on at half her speed while they talk
  C.ceasefire = true; C.m1scene = { id: 'hail', lines: (l => (typeof m11leanHail === 'function' ? m11leanHail(l, C) : l))((l => (typeof m1hailCountLines === 'function' ? m1hailCountLines(l, C) : l))(typeof storyfixHail === 'function' ? storyfixHail(H.lines, C) : H.lines)).slice(), done: false }; C.m1cine = { on: true }; M.hail = 'scene';   // (ARJUN COUNTS THEM RIGHT, src/m1hailcount.js, night change 12b: "Seventeen more behind him." with the three groups on)   // (THE STORY FIXES, src/storyfix.js storyfixHail: the hail without the decoy line; off, the table's own lines)
}
function m1storyClose(C) { m1storyGuards(C).forEach(u => { u.m1hold = { kind: 'station', ox: M1STORY.hail.close.ox, oy: ((u.slot | 0) % 2 ? 1 : -1) * M1STORY.hail.close.oy, weave: 0, w: 1, ph: 0 }; }); } // the escorts close up round the transport's nose
function m1storyRelease(C) { // the scene is over: the mercenaries are hostile ships that can be shot, everyone's fire is let go, and every ship flies its own flight again
  const M = C.m1, f = C.by['freighter-t1']; C.ceasefire = false; C.cues.hailfight = C.t; if (f && M.fv0) { f.vmax = M.fv0; M.fv0 = 0; } // (she goes on at her own speed)
  m1storyFleet(C).forEach(u => { u.m1hold = null; u.farContact = false; u.untargetable = false; });
  m1storyFormSet(C, m1storyFleet(C), M1STORY.night.mercBreak, 'freighter-t1');   // they charge her as one wedge, and break up when they are near her or one is hit (night of 8 Dec)
  m1storyPimBack(C);   // (if the line that calls him in was cut, he is called now)
  m1storyGuards(C).concat(m1storyWing(C)).forEach(u => { if (!(u.m1hold && u.m1hold.kind === 'return')) u.m1hold = null; });   // (Pim, still flying in from the miner, keeps his course until he is at the wing)
  M.hail = 'charge'; M.t = 0; M.shot = 'wide'; M.shotAt = C.t;
}
function m1storyEnd(C) { // the bars lift, the HUD returns, the camera goes home and the stick comes back
  const M = C.m1, tf = C.by['freighter-t1']; if (tf && tf.hp > 0 && M.fv2 == null) { M.fv2 = tf.vmax; tf.vmax = tf.vmax * (M1STORY.hail.fightPace > 0 ? M1STORY.hail.fightPace : 1); } // (the transport goes slowly through the fight: the road to Ceres does not end under the scenes that tell the ending)
  C.m1cam = null; C.m1cine = { on: false }; M.hail = 'fight'; M.fightAt = typeof m1flowClock === 'function' ? m1flowClock(C) : C.t / 1000; M.kills0 = C.kills || 0;
  if (M.stick && !C.cockpit && C.by[M.stick] && C.by[M.stick].hp > 0 && typeof campCockpitTake === 'function') campCockpitTake(C, M.stick, true);
}
function m1storyStep(C, dt) {
  const M = C && C.m1; if (!M || C.result) return;
  if (M.m5) { m5storyStep(C, dt); return; }   // (Mission 5: src/m5story.js)
  if (M.m4) { m4storyStep(C, dt); return; }   // (Mission 4: src/m4story.js)
  if (M.m3) { if (typeof m3storyStep === 'function') m3storyStep(C, dt); return; }   // (and Mission 3: src/m3story.js)
  if (M.m2) { if (typeof m2storyStep === 'function') m2storyStep(C, dt); return; }   // (Mission 2 has its own story: src/m2story.js)
  m1storyNight(C, dt);   // Pim's errand and the formations (night of 8 Dec), in every phase
  if (typeof m1longStep === 'function') m1longStep(C);   // the ambush and the mercenaries come in two parts (src/m1long.js, switch m1longfights)
  if (typeof m1deployStep === 'function') m1deployStep(C, dt);   // deploying his four pieces (src/m1deploy.js, switch m1deploy): the cruiser's job, the mending near her, the raids, the runner, the rocks
  if (typeof m1flowStep === 'function') m1flowStep(C, dt); // the radio scenes of the road (src/m1flow.js)
  if (M.sf && typeof storyfixSaveStep === 'function') storyfixSaveStep(C, dt);   // (THE STORY FIXES, src/storyfix.js fix 4: Pim and the boat on Blake)
  if (M.hail === 'fight') { if (typeof m1actsStep === 'function') m1actsStep(C, dt); return; } // (the cost, the jump and the rest: src/m1acts.js)
  if (M.hail === 'off') return;
  const f = C.by['freighter-t1'], hostiles = C.ships.filter(u => u.team === 'alien' && u.hp > 0 && !u.farContact), H = M1STORY.hail;
  if (M.hail === 'wait') { const st = C.waves[M.amb]; if (st && st.started && !hostiles.length && f && f.hp > 0 && (typeof m1flowReady !== 'function' || m1flowReady(C))) { M.hail = 'quiet'; M.t = 0; if (typeof m1scenePrep === 'function') m1scenePrep(H.lines); } return; } // (the recordings are asked for while it is quiet)
  if (M.hail === 'quiet') {
    if (hostiles.length || !f || f.hp <= 0) { M.hail = 'wait'; return; }
    M.t += dt; if (M.t >= H.quiet) m1storyBegin(C, f); return; // (a radio scene that is still on stage is cut off by it: the engine lets it go when the scene it has is no longer the battle's)
  }
  if (!f || f.hp <= 0) { if (M.hail === 'scene') { if (C.m1scene) C.m1scene.skipped = true; m1storyRelease(C); } m1storyEnd(C); return; } // the transport is lost: no scene is played for her
  if (M.hail === 'scene') {
    M.cineT += dt; m1storyCarrier(C, f);
    const now = C.m1scene && C.m1scene.now;
    if (now && now !== M.nowSeen) { M.nowSeen = now; if (now.shot) { M.shot = now.shot; M.shotAt = C.t; } if (now.do === 'close') m1storyClose(C); if (now.do === 'pimback') m1storyPimBack(C); }
    C.m1cam = m1storyShotView(C);
    if (C.m1scene && C.m1scene.done) { m1storyRelease(C); if (C.m1scene.skipped) m1storyEnd(C); }
    return;
  }
  if (M.hail === 'charge') { M.t += dt; M.cineT += dt; C.m1cam = m1storyShotView(C); if (M.t >= H.chargeS) m1storyEnd(C); }
}
// ---- THE COST (script section 8; night of 8 Dec): the torpedo only Blake can stop ----
// In the fight a torpedo is launched at the transport from beyond reach (an unstoppable one: no shot or missile can kill it, it homes on her) and the only ship that can get to it in time is Blake: he breaks off, flies at it at twice his speed and
// is destroyed with it, far from her. Then, after a breath, the slip drive: a countdown, and the party runs the rest of the road to Ceres in one hard smooth push (a FAST TRIP, not a jump: src/m1acts.js m1actSlipGo; the mercenaries fall behind and are out of the battle, "they did not follow"), and at the stop the transport is delivered (the mission is won). The scene's lines are 7-GEN's; the hooks:
//   m1storyBlakeLaunch(C)  the torpedo is launched (C.cues.blaketorp)     m1storyBlakeRam(C)  Blake goes for it (C.cues.blakeram)     C.cues.blakedead  he is gone      m1storySlip(C)  the slip (C.cues.slip at the start of the count, C.cues.slipped when she is gone)
// With nothing calling them the story does it by itself, in time: the torpedo `blakeAt` s into the fight (or with three mercenaries left), Blake `ramDelay` s after it, the slip `costWait` s after his end, `capT` s into the fight at the latest: the mission always reaches its ending.
function m1storyBlakeUnit(C) { return m1storyGuards(C).find(u => u.cname === 'Blake') || null; }
function m1storyBlakeLaunch(C) {
  const M = C.m1, B = M.blake, f = C.by['freighter-t1'], bl = m1storyBlakeUnit(C); if (!B || B.st !== 'idle' || !f || f.hp <= 0 || !bl) return false;
  const T = CAMP.torpedo.torp, N = M1STORY.night, foe = C.by[M.contact] && C.by[M.contact].hp > 0 ? C.by[M.contact] : m1storyFleet(C)[0] || C.ships.find(u => u.team === 'alien' && u.hp > 0), a = foe ? Math.atan2(foe.y - f.y, foe.x - f.x) : (f.rot || 0);
  const x = f.x + Math.cos(a) * N.torpDist, y = f.y + Math.sin(a) * N.torpDist, rot = Math.atan2(f.y - y, f.x - x), id = 'torpedo-' + (++C.torpId);
  const t = { id, kind: 'torpedo', x, y, rot, sp: T.launch, vx: Math.cos(rot) * T.launch, vy: Math.sin(rot) * T.launch, hp: 1e6, maxHp: 1e6, r: T.r, target: f.id, from: foe ? foe.id : '', fac: 'pirate', life: T.life, dmg: Math.max(T.dmg * C.dmgS, (f.maxHp || f.hp) * 2), m1: true };
  C.torpedoes.push(t); C.by[id] = t; C.torpStat.launched++; C.events.push({ type: 'torpedo', stage: 'launch', id, from: t.from, target: f.id, x, y });
  B.st = 'torp'; B.t = C.t; B.tid = id; C.cues.blaketorp = C.t; return true;
}
function m1storyBlakeRam(C) {
  const M = C.m1, B = M && M.blake, bl = m1storyBlakeUnit(C); if (!B || B.st !== 'torp' || !bl) return false;
  bl.vmax0 = bl.vmax; bl.vmax = bl.vmax * M1STORY.night.ramSpeed; bl.m1hold = { kind: 'ram', tid: B.tid }; B.st = 'ram'; B.t = C.t; C.cues.blakeram = C.t; return true;
}
function m1storyRam(C, u, dt) {
  const B = C.m1.blake, t = C.by[B.tid];
  if (!t || t.dead) { u.m1hold = null; if (u.vmax0) u.vmax = u.vmax0; return false; }   // the torpedo is gone (nobody can do that but him): he goes back
  const d = campDist(u, t);
  if (d <= (u.r || 16) + (t.r || 6) + 20) { // contact: both go
    t.dead = true; C.events.push({ type: 'torpedo', stage: 'shot', id: t.id, from: t.from, target: t.target, x: t.x, y: t.y }); C.events.push({ type: 'tboom', x: t.x, y: t.y, r: CAMP.torpedo.torp.blast });
    u.deathless = false; u.m1hold = null; if (u.vmax0) u.vmax = u.vmax0; campHurt(C, u, 1e6); if (u.hp > 0) u.hp = 0;
    B.st = 'dead'; B.t = C.t; C.cues.blakedead = C.t; return true;
  }
  const lead = Math.min(1.2, d / Math.max(200, u.vmax)); campSeek(u, t.x + (t.vx || 0) * lead, t.y + (t.vy || 0) * lead, dt);
  return true;
}
function m1storySlip(C) {
  const M = C.m1, B = M && M.blake; if (!B || B.st === 'slip' || B.st === 'done') return false;
  B.st = 'slip'; B.t = C.t; C.cues.slip = C.t; if (typeof m1actSlipGo === 'function') m1actSlipGo(C); // (the way out has the same run as the acts' slip: the party goes along the road to Ceres, it does not vanish)
  return true;
}
function m1storySlipped(C) { // she is gone through the slip: delivered (the mission is won), and what is left of the mercenaries is out of the battle
  const M = C.m1, B = M.blake, f = C.by['freighter-t1'];
  C.ceasefire = false; C.ships.forEach(u => { if (u.team === 'alien' && u.hp > 0 && typeof campPirateGone === 'function') campPirateGone(C, u); });
  (C.torpedoes || []).forEach(t => { if (t.m1) t.dead = true; });
  if (f && f.hp > 0) { if (f.cid != null) C.lane[f.cid] = 1; C.delivered++; f.hp = 0; f.arrived = true; C.events.push({ type: 'arrive', x: f.x, y: f.y, id: f.id }); }
  B.st = 'done'; C.cues.slipped = C.t;
}
function m1storyEndgame(C, dt) {
  const M = C.m1, B = M.blake || (M.blake = { st: 'idle', t: 0 }), N = M1STORY.night, f = C.by['freighter-t1'];
  if (M.hail === 'fight' || M.hail === 'charge') M.fightT = (M.fightT || 0) + dt;
  if (M.hail !== 'fight' || B.st === 'done') return;
  if (M.act || (typeof m1actsStep === 'function' && M.fightT < N.capT)) return;   // the acts (src/m1acts.js) tell the cost, the jump and the ending as scenes and are the ones that call for them; this timer is the way out if they never come by capT
  const sec = (C.t - B.t) / 1000, alive = m1storyFleet(C).length;
  if (B.st === 'idle') { if ((M.fightT >= N.blakeAt || alive <= 3) && !m1storyBlakeLaunch(C)) { if (M.fightT >= N.blakeAt + 2) m1storySlip(C); } }   // no Blake to do it (he cannot be lost, but) or no torpedo: straight to the slip
  else if (B.st === 'torp') { if (sec >= N.ramDelay) m1storyBlakeRam(C); }
  else if (B.st === 'ram') { if (sec > 12) m1storySlip(C); }   // (he never reached it: the story goes on)
  else if (B.st === 'dead') { if (sec >= N.costWait) m1storySlip(C); }
  else if (B.st === 'slip') { if (sec >= N.slipT && (!M.slip || M.slip.phase === 'done')) m1storySlipped(C); }   // (delivered once the run has stopped short of Ceres)
  if (M.fightT >= N.capT && B.st !== 'slip' && B.st !== 'done') m1storySlip(C);   // the latest it can come
}
// ---- THE NIGHT OF 8 DEC (card space-game-night-8dec): the gameplay of the script's sections 4, 5 and 6, in the play lane only ----
// PIM'S ERRAND: when the miner's call comes (the distress wave starts) Pim goes to the miner ALONE, by himself (the player never sends him: the wing is one ship short for the ambush), fights the pirates there and stays with the miner (guards him) until Hale calls him back in the hail (C.cues.pimaway / C.cues.pimback are the moments for the radio lines)
// FORMATIONS (ambush and mercenaries): the ships of the group fly as one wedge behind a leader toward the transport, the leader slowed to the slowest, and break up into their own AI when the leader is within `breakAt` px of her, or one of them is hit, or the leader is lost
M1STORY.unmanned = { slot: 4, tough: 1.5 };   // THE SHIP WITH NOBODY IN IT (Troy, 16 Dec 2026): one of the mercenaries' nine, the last of the first five that charge; it never breaks off (src/camppirates.js), and it LOOKS LIKE ANY OTHER of them (Troy: "it looked like a merc")
M1STORY.timing = { distressCue: 'm1distress', ambushCue: 'm1ambush', minerHp: 4, standDist: 800, farK: 2.4, biteMax: 30, pimFar: 1500, ambushWait: 25, escortSide: 90, joinDist: 450, homeStop: 80, lostGone: 6, bitCap: 140 };   // the story's own cues for the two waves; the miner's hull times minerHp (he lasts till Pim is there); the miner's pirates come out `farK` times as far from him as the row had them and stand off `standDist` px (past the 700 px in which they wear him down) until the bite; at the latest `biteMax` s after Hale sends Pim they bite whatever the lines did; the ambush comes when Pim is `pimFar` px from the transport (or `ambushWait` s after the miner's scene); Pim flies `escortSide` px beside the miner; a lost Pim: the miner's pirates leave `lostGone` s later; `bitCap` s after the bite what is left of them is gone
M1STORY.night = { tough: 2.2, ambBreak: 450, mercBreak: 700, lead: 0.65, pim: 1, fhp: 1, blakeAt: 20, ramDelay: 1.8, costWait: 5, slipT: 4, capT: 150, torpDist: 1900, ramSpeed: 2, form: { back: 105, wide: 85 }, pimCheck: 0.5 };   // lead: the leader's speed as a share of the slowest of them (so the wedge is seen for some seconds before it breaks)
function m1storyFormSet(C, list, breakAt, goal) {
  const L = (list || []).filter(u => u && u.hp > 0); if (L.length < 2) return false;
  const lead = L[0], v = Math.min.apply(null, L.map(u => u.vmax || 300));
  L.forEach((u, i) => { u.m1hold = { kind: 'form', lead: lead.id, slot: i, breakAt, goal, t0: C.t, v0: u.vmax }; });
  lead.vmax = v * M1STORY.night.lead;   // the leader goes no faster than the slowest of them, so the wedge holds
  return true;
}
function m1storyFormBreak(C, h) { C.ships.forEach(u => { if (u.m1hold && u.m1hold.kind === 'form' && u.m1hold.lead === h.lead) { if (u.m1hold.v0) u.vmax = u.m1hold.v0; u.m1hold = null; } }); }
function m1storyForm(C, u, dt) {
  const h = u.m1hold, lead = C.by[h.lead], tg = C.by[h.goal];
  if (!lead || lead.hp <= 0 || !tg || tg.hp <= 0) { m1storyFormBreak(C, h); if (u.m1hold) u.m1hold = null; return false; }
  const hit = C.ships.filter(s => s.m1hold && s.m1hold.kind === 'form' && s.m1hold.lead === h.lead && s.hurtAt !== undefined && s.hurtAt >= h.t0), hurt = hit.length >= 3 || lead.hp < (lead.maxHp || lead.hp) * 0.6;   // the wedge holds through stray hits; it breaks when the leader is badly hurt or three of them are hit
  if (hurt || campDist(lead, tg) <= h.breakAt) { m1storyFormBreak(C, h); u.m1hold = null; return false; }
  const F = M1STORY.night.form;
  if (!h.slot) { campSeek(u, tg.x, tg.y, dt, Math.atan2(tg.y - u.y, tg.x - u.x)); return true; }
  const row = 1 + Math.floor((h.slot - 1) / 2), side = (h.slot - 1) % 2 ? 1 : -1, b = lead.rot + Math.PI, nx = -Math.sin(b), ny = Math.cos(b);
  campSeek(u, lead.x + Math.cos(b) * F.back * row + nx * F.wide * row * side, lead.y + Math.sin(b) * F.back * row + ny * F.wide * row * side, dt, lead.rot);
  return true;
}
function m1storyNight(C, dt) {
  m1storyEndgame(C, dt);
  const M = C.m1, L = C.L, tf = C.by['freighter-t1'];
  if (tf && !M.fhp) { M.fhp = 1; if (M1STORY.night.fhp > 0 && M1STORY.night.fhp !== 1) { tf.maxHp = (tf.maxHp || tf.hp) * M1STORY.night.fhp; tf.hp = tf.maxHp; } }   // the transport is armoured (the President is aboard): her hit points times fhp
  const wi = (L.waves || []).findIndex(w => w.beat === 'distress'), P = M.pim || (M.pim = { st: 'idle', id: '', next: 0 }), T = M1STORY.timing;
  if (M.amb >= 0 && C.waves[M.amb] && C.waves[M.amb].started && !M.ambForm) {   // the ambush comes in formation: a torpedo boat leads, the rest behind it
    const g = C.ships.filter(u => u.team === 'alien' && u.hp > 0 && u.wave === M.amb).sort((a, b) => (b.kind === 'tboat') - (a.kind === 'tboat'));
    M.ambForm = true; m1storyFormSet(C, g, M1STORY.night.ambBreak, 'freighter-t1');
  }
  if (wi < 0 || !C.waves[wi]) return;
  m1storyErrand(C, dt, wi, P, T);
}
// PIM'S ERRAND (script sections 4 to 6; card space-game-m1-timing): the miner's call is a scene (src/m1flow.js) and its lines give the orders: the pirates close on the miner and STAND OFF him (no shot, not to be targeted) until Hale sends Pim (m1storyPimGo, on Hale's line); Pim flies off and the pirates bite (m1storyBite, on the miner's line);
// Pim saves him; when the ambush is over he walks the miner home toward Earth, flying beside him (m1storyPimEscort), and stays away until Hale calls him in the hail (m1storyPimBack) and he flies back to the wing. State P.st: idle, away, escort, back, lost
function m1storyMinerOf(C) { const w = (C.L.waves || []).find(x => x.beat === 'distress'); return w ? C.ships.find(u => u.team === 'neutral' && u.hp > 0 && u.tid === (w.victim || 'dm')) || null : null; }
function m1storyMinerFoes(C) { const wi = (C.L.waves || []).findIndex(w => w.beat === 'distress'); return wi < 0 ? [] : C.ships.filter(u => u.team === 'alien' && u.hp > 0 && u.wave === wi); }
function m1storyPimGo(C) { // Hale sends Pim: he is the second of the wing that is not the pilot's
  const M = C.m1, P = M && M.pim; if (!P || P.st !== 'idle') return false;
  const w = m1storyWing(C), hale = (C.cockpit && C.by[C.cockpit.id] && C.by[C.cockpit.id].kind === 'fighter' ? C.by[C.cockpit.id] : w[0]), rest = w.filter(u => u !== hale), pim = rest[1] || rest[0];
  if (!pim || pim.docked) return false;
  const mn = m1storyMinerOf(C); P.st = 'away'; P.id = pim.id; P.at = mn ? { x: mn.x, y: mn.y } : { x: pim.x, y: pim.y }; P.t = C.t; P.next = 0; C.cues.pimaway = C.t; return true;
}
function m1storyBite(C) { // the pirates let go of their stand-off: they bite the miner
  const M = C.m1, P = M && M.pim; if (!P || P.bit) return false;
  P.bit = true; P.bitAt = C.t; C.cues.bite = C.t; m1storyMinerFoes(C).forEach(u => { if (u.m1hold && u.m1hold.kind === 'stand') u.m1hold = null; u.untargetable = false; }); return true;
}
function m1storyPimEscort(C) { // the miner is safe: Pim flies him home, beside him, toward Earth (the miner's own home, the Lunar Base)
  const M = C.m1, P = M && M.pim, pim = P && C.by[P.id], mn = m1storyMinerOf(C); if (!P || P.st !== 'away' || !pim || pim.hp <= 0 || !mn) return false;
  P.st = 'escort'; P.t = C.t; pim.order = null; pim.move = null; pim.m1hold = { kind: 'beside', tid: mn.id }; mn.m1hold = { kind: 'home' }; C.cues.pimescort = C.t; return true;
}
function m1storyPair(C) { // Pim asks Noor to fly with him, and he leads: she takes the wing's own escort order on him (src/campwing.js), so she flies in his flight, beside and a little behind, until she is given another
  const P = C.m1 && C.m1.pim, pim = P && P.id ? C.by[P.id] : null, noor = m1storyUnit(C, 'Noor');
  if (!pim || pim.hp <= 0 || !noor || noor === pim || noor.hp <= 0 || noor.docked || typeof CAMPWING_ORDER !== 'object' || typeof campWingById !== 'function') return false;
  const tg = campWingById(C, pim.id); if (!tg) return false;
  noor.order = CAMPWING_ORDER.escort(C, noor, tg, 1); noor.order.tg = { kind: tg.kind, id: tg.id, ref: tg.ref, name: tg.name, x: tg.x, y: tg.y }; noor.move = null; noor.m1hold = null; C.cues.pimpair = C.t; return true;
}
function m1storyStationHold(C, u, i, n) { const H = M1STORY.hail, an = i / Math.max(1, n) * 2 * Math.PI + 0.6; return { kind: 'station', ox: Math.cos(an) * H.station.ring, oy: Math.sin(an) * H.station.ring, weave: H.station.weave, w: 0.8 + 0.17 * i, ph: i * 2.1 }; } // a wing fighter's place round the transport
function m1storyPimBack(C) { // Hale calls him in: he drops what he is doing and flies to the wing's station round the transport
  const M = C.m1, P = M && M.pim; if (!P || (P.st !== 'away' && P.st !== 'escort')) return false;
  const pu = C.by[P.id]; P.st = 'back'; P.t = C.t; C.cues.pimback = C.t;
  if (pu && pu.hp > 0) { pu.order = null; pu.move = null; pu.m1hold = { kind: 'return' }; }
  return true;
}
function m1storyPimFar(C, d) { // is Pim far from the transport (the ambush comes only when he is well away), or gone
  const P = C.m1 && C.m1.pim, pim = P && C.by[P.id], f = C.by['freighter-t1']; if (!P || P.st === 'idle') return false; if (!pim || pim.hp <= 0 || !f) return true;
  return Math.hypot(pim.x - f.x, pim.y - f.y) >= d;
}
function m1storyErrand(C, dt, wi, P, T) {
  const L = C.L, miner = m1storyMinerOf(C), foes = m1storyMinerFoes(C);
  if (!P.bit) foes.forEach(u => { if (!u.m1hold && miner) { u.m1hold = { kind: 'stand', tid: miner.id }; u.untargetable = true; } });   // the pirates close on the miner and stand off him: seen, not shot at, not shooting
  if (P.st === 'away' && !P.bit && (C.t - P.t) / 1000 >= T.biteMax) m1storyBite(C);   // (the lines never got to it: the call is not left open for ever)
  const F = C.m1.flow; if (!P.bit && foes.length && P.st !== 'away' && F && F.endAt && F.endAt.miner != null && typeof m1flowClock === 'function' && m1flowClock(C) - F.endAt.miner > 8) m1storyBite(C);   // (the call was told and Pim was never sent (he was not there to send): they bite)
  const pim = P.id ? C.by[P.id] : null;
  if (miner && !P.minerU) P.minerU = miner;   // (remember him: a dead ship is no longer among the living)
  if (!P.minerDied && P.minerU && P.minerU.hp <= 0 && (P.st === 'away' || P.st === 'escort')) { P.minerDied = true; C.cues.minerdied = C.t; }   // the miner is dead while Pim is on his errand: the story says so (the scene 'minerlost', src/m1flow.js)
  if (!P.minerGone && P.minerU && P.minerU.hp <= 0 && typeof storyfixM1 === 'function' && storyfixM1()) { P.minerGone = true; campCue(C, 'minergone'); }   // THE STORY FIXES (src/storyfix.js, fix 3): the miner is dead, whatever Pim was doing: the later lines follow it
  if ((P.st === 'away' || P.st === 'escort') && (!pim || pim.hp <= 0)) P.st = 'lost';
  if (P.bit && foes.length) {   // nothing that can finish them off (Pim lost, the miner gone) or a stand that never ends: they are gone, and the fight is over
    const stuck = P.st === 'lost' || !miner; P.stuck = stuck ? (P.stuck || 0) + dt : 0;
    if (P.stuck > T.lostGone || (C.t - P.bitAt) / 1000 > T.bitCap) foes.forEach(u => { if (typeof campPirateGone === 'function') campPirateGone(C, u); });
  }
  if (P.st === 'escort' && !miner) { if (pim) pim.m1hold = null; P.st = 'away'; }   // (the miner is lost on the way: Pim is on his own)
  if (P.st !== 'away') return;
  P.next -= dt; if (P.next > 0) return; P.next = M1STORY.night.pimCheck;
  const foe = foes.sort((a, b) => campDist(a, pim) - campDist(b, pim))[0];
  if (foe && typeof CAMPWING_ORDER === 'object' && typeof campWingById === 'function') { const tg = campWingById(C, foe.id); if (tg) { pim.order = CAMPWING_ORDER.attack(C, pim, tg, 0); pim.order.tg = { kind: tg.kind, id: tg.id, ref: tg.ref, name: tg.name, x: tg.x, y: tg.y }; pim.move = null; return; } }
  if (miner) { pim.order = { type: 'guard', at: { kind: 'ship', id: miner.id } }; pim.move = null; }   // the pirates are done: he stays with the miner until he is told
  else if (P.at && typeof campWingTarget === 'function' && typeof CAMPWING_ORDER === 'object') { const tg = campWingTarget(C, { x: P.at.x, y: P.at.y }); if (tg) { pim.order = CAMPWING_ORDER.guard(C, pim, tg, 0); pim.move = null; } }   // the miner is gone: he holds where he was
}
function m1storyQuick(C, s, sec) { // the quick loop put the game at a place on the road (lane s): the story's waves behind it are passed (the miner's pirates, the ambush), as the row's own waves are
  if (!C.m1) return; const T = M1STORY.timing, at = {}; at[T.distressCue] = 0.31; at[T.ambushCue] = 0.52;
  (C.L.waves || []).forEach((w, i) => { const k = w.on && w.on.cue != null ? at[w.on.cue] : null; if (k != null && k <= s + 0.02 && C.waves[i]) { C.waves[i].started = true; C.waves[i].at = sec; C.waves[i].said2 = true; } });
  if (at[T.distressCue] <= s + 0.02 && C.cues.distress == null) C.cues.distress = C.t;
}
// THE JUMPS (card space-game-m1-polish; Troy, 8 Dec 2026: "jump to any part of the NEW Mission 1"): with the story on the quick loop's list of beats is the story's own parts (the old probe and leader are gone): launch, road, miner, ambush, hail, fight, Blake, slip, President, ship, wreck. The first four are places on the road (the lane is where the transport is); the hail is the lull after the ambush; the rest are the fight and the acts that follow it (m1storyGoTo puts the battle there). The briefing is not a beat (it is the walk-in's room, before the battle): its link is the way in. ?lab=1&quick=1&beat=<id> jumps; P restarts at the beat the N row names, U goes to the next; the links page: m1jump.html
M1STORY.jumps = [
  { id: 'launch', name: 'Launch', lane: 0 }, { id: 'road', name: 'The road', lane: 0.06 }, { id: 'miner', name: "The miner's call", lane: 0.27 }, { id: 'ambush', name: 'The ambush', lane: 0.48 },
  { id: 'hail', name: 'The hail', lane: 0.5 }, { id: 'fight', name: 'The fight', lane: 0.5, m1: 'fight' }, { id: 'blake', name: 'Blake', lane: 0.5, m1: 'cost' }, { id: 'slip', name: 'The slip', lane: 0.5, m1: 'jump' },
  { id: 'president', name: 'The President', lane: 0.5, m1: 'president' }, { id: 'wreck', name: 'The wreck', lane: 0.5, m1: 'wreck' }];
function m1storyBeats() { if (typeof CAMPQUICK === 'object' && m1storyOn() && !CAMPQUICK.beats.some(b => b.id === 'hail')) CAMPQUICK.beats.splice(0, CAMPQUICK.beats.length, ...M1STORY.jumps); }
function m1storyGoTo(C, id) { // the battle was put at lane 0.5 with the road's waves passed: now to the fight (the hail's scene done, the mercenaries charging) and, for an act, into that act
  const M = C && C.m1, f = C && C.by['freighter-t1']; if (!M || !f || !id) return false;
  m1storyBegin(C, f); C.m1scene = null; m1storyRelease(C); m1storyEnd(C); // (the hail's whole scene is skipped: the mercenaries are in the fight, the stick is his)
  if (id === 'fight' || typeof m1actBegin !== 'function') return true;
  M.fv1 = f.vmax; f.vmax = 0.5; // (the transport holds where she is for the acts, as the cost holds her)
  if (id === 'president' || id === 'ship' || id === 'wreck') { M.slipped = true; if (typeof m1actClear === 'function') m1actClear(C); } // (the slip is behind: the mercenaries are gone)
  return m1actBegin(C, id);
}
