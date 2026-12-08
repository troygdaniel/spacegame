// ---------- MISSION 1'S NEW STORY: the overlay (card space-game-m1-bodyguards, step 1; Troy, 7 Dec 2026). PRIVATE: PLAY LANE ONLY, NOT FOR MAIN ----------
// Main is pushed to the public repository and the story is private, so everything of the story lives in THIS FILE (its names, its rows) behind CAMP.flags.m1story, and nothing of it is in a table of the shipped game but the
// bodyguard KIND (a ship, no story in it: CAMP.traffic.kinds.bodyguard, src/camppirates.js campBodyguardAI). Step 1: the transport of 1.1 is escorted the whole way by two big military ships that cannot die yet, in place of the
// patrol of two that turns back at 12 percent. Off, or on any other mission, the mission is as shipped.
//   m1storyOn()        the switch
//   m1storyApply(C)    at campNew, before the traffic is made: the mission's `patrol` rows become the bodyguards' row; true when it changed the mission
const M1STORY = {
  hail: { quiet: 4, contactAt: 4300, lines: [{"pause": 1}, {"who": "Hale", "text": "Pim, we are clear. Get back here."}, {"who": "Pim", "text": "Hale, mine just broke off, the second yours died. They never wanted the miner."}, {"who": "Pim", "text": "The hold is empty. He says someone paid him to call us. It was a distraction."}, {"who": "Noor", "text": "A distraction from what?"}, {"pause": 1.4}, {"who": "Mercs", "text": "Cruiser. Hand over the freighter and you all go home. Refuse, and none of you do."}, {"who": "Arjun", "text": "Too far to touch. Eight more behind him."}, {"who": "Noor", "text": "Hale?"}, {"who": "Pim", "text": "We are not actually thinking about it. Are we?"}, {"who": "Hale", "text": "It is cargo, Pim. Not worth losing anyone over. Not even you two yahoos."}, {"who": "Hale", "text": "Unknown ship, this is the cruiser. If we stand down, I want your word that my pilots..."}, {"who": "Vance", "text": "Negative. Nobody boards her. We hold this ship with our lives.", "gap": -0.25, "cut": true}, {"who": "Noor", "text": "With our lives? No cargo is worth that much."}, {"who": "Hale", "text": "No. It is not. Vance, what are you carrying?"}, {"who": "Vance", "text": "Let us just get through this. Then we will talk."}],   // THE HAIL (step 2): the end of the miner's scene (the Pim call-back) and the hail, as the script has them; every line has its recording in m1voices/index.js (the generator checked it); Vance's line comes in over the end of Hale's (gap < 0: Hale is cut off)
    fight: { on: { cue: 'hailfight' }, ahead: 2400, ships: { skiff: 3, cutter: 3, brute: 2 }, goal: 'convoy:t1' } },  // when the scene is over the fight goes on: eight hostiles (stand-ins for the mercenaries of step 3) come in on the transport, as a wave row that waits for this cue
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
M1STORY.big = { escort: 104, cruiser: 120 }; M1STORY.was = null;   // the transport 76 to 104, the cruiser 92 to 120 (the size panel's rows)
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
  if (on && !M1STORY.was) { M1STORY.was = { escort: CAMPSIZE.live.escort, cruiser: CAMPSIZE.live.cruiser }; campSizeSet('escort', M1STORY.big.escort); campSizeSet('cruiser', M1STORY.big.cruiser); }
  else if (!on && M1STORY.was) { campSizeSet('escort', M1STORY.was.escort); campSizeSet('cruiser', M1STORY.was.cruiser); M1STORY.was = null; }
}
function m1storyApply(C) {
  const r = m1storyDo(C); m1storySizes(r); return r;
}
function m1storyDo(C) {
  if (!m1storyOn() || !C || !C.L || C.level !== 1 || C.L.id !== 'escort' || !(C.L.traffic || []).some(t => t.kind === 'patrol')) return false;
  const B = M1STORY.bodyguards, rows = (C.L.traffic || []).filter(t => t.kind !== 'patrol');
  C.L = Object.assign({}, C.L, { traffic: [Object.assign({ names: B.names.slice() }, B.row)].concat(rows) });
  m1storyKind();
  const wi = (C.L.waves || []).findIndex(w => w.ambush && w.on && w.on.lane != null);
  C.L = Object.assign({}, C.L, { waves: (C.L.waves || []).concat([Object.assign({}, M1STORY.hail.fight)]) }); C.waves.push({ started: false, at: 0 });
  C.m1 = { hail: wi >= 0 ? 'wait' : 'off', amb: wi, t: 0, contact: '' };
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
  const ex = t.x - c.x, ey = t.y - c.y, dist = Math.hypot(ex, ey);
  let wx = t.vx + K.gain * ex, wy = t.vy + K.gain * ey; const wl = Math.hypot(wx, wy); if (wl > maxSp) { wx *= maxSp / wl; wy *= maxSp / wl; }   // the velocity it wants: hers plus half the gap, as a vector
  const rx = wx - c.vx, ry = wy - c.vy, rl = Math.hypot(rx, ry), aim = rl > 12 ? Math.atan2(ry, rx) : t.h, diff = campWrap(aim - c.rot);   // turn to the change of velocity it needs; with none to make, lie along her heading
  inp.turn = Math.max(-1, Math.min(1, diff * CAMP.nav.steer));
  inp.thrust = Math.abs(diff) < CAMP.nav.align && rl > 6 ? 1 : 0;
  inp.brake = Math.abs(diff) > Math.PI * 0.75 && rl > 20 && Math.hypot(c.vx, c.vy) > 20;
}
// THE HAIL, in the battle (pure: the scene itself, its words and voices, is src/m1scene.js on the flight scene). Once the ambush of the road has come and every hostile is dead and four seconds have passed in quiet, a far contact
// shows on the radar that cannot be targeted, FIRE IS HELD ON ALL SIDES (C.ceasefire: no shot is made by anyone while it lasts; the player keeps his stick) and the scene is asked for (C.m1scene); when the scene is over (done: it ran
// out, or Enter) the contact goes, the fire is let go and the wave row that waits for the cue 'hailfight' comes in.
//   m1storyStep(C, dt)   each tick (campTick), only in a battle the overlay has marked (C.m1)       m1storyBeats()   puts the beat 'hail' in the quick loop's list (?lab=1&quick=1&beat=hail jumps straight to it)
function m1storyStep(C, dt) {
  const M = C && C.m1; if (!M || C.result || M.hail === 'off' || M.hail === 'fight') return;
  const f = C.by['freighter-t1'], hostiles = C.ships.filter(u => u.team === 'alien' && u.hp > 0 && !u.farContact);
  if (M.hail === 'wait') { const st = C.waves[M.amb]; if (st && st.started && !hostiles.length && f && f.hp > 0) { M.hail = 'quiet'; M.t = 0; } return; }
  if (M.hail === 'quiet') {
    if (hostiles.length || !f || f.hp <= 0) { M.hail = 'wait'; return; }
    M.t += dt; if (M.t < M1STORY.hail.quiet) return;
    const h = f.rot || 0, u = campSpawn(C, 'brute', f.x + Math.cos(h) * M1STORY.hail.contactAt, f.y + Math.sin(h) * M1STORY.hail.contactAt);
    if (u) { u.hold = true; u.farContact = true; u.untargetable = true; u.rot = h + Math.PI; M.contact = u.id; }
    M.cord0 = f.cord; f.cord = 'hold'; // the transport stops while the stranger talks (the convoy's own Hold order)
    C.ceasefire = true; C.m1scene = { id: 'hail', lines: M1STORY.hail.lines.slice(), done: false }; M.hail = 'scene'; return;
  }
  if (M.hail === 'scene' && C.m1scene && C.m1scene.done) {
    const u = C.by[M.contact]; if (u) { C.ships = C.ships.filter(x => x !== u); delete C.by[u.id]; }
    if (f) { if (M.cord0) f.cord = M.cord0; else delete f.cord; } C.ceasefire = false; C.cues.hailfight = C.t; M.hail = 'fight';
  }
}
function m1storyBeats() { if (typeof CAMPQUICK === 'object' && m1storyOn() && !CAMPQUICK.beats.some(b => b.id === 'hail')) CAMPQUICK.beats.push({ id: 'hail', name: 'The hail (story)', lane: 0.5 }); }
