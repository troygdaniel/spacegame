// ---------- MISSION 1'S NEW STORY: the overlay (card space-game-m1-bodyguards, step 1; Troy, 7 Dec 2026). PRIVATE: PLAY LANE ONLY, NOT FOR MAIN ----------
// Main is pushed to the public repository and the story is private, so everything of the story lives in THIS FILE (its names, its rows) behind CAMP.flags.m1story, and nothing of it is in a table of the shipped game but the
// bodyguard KIND (a ship, no story in it: CAMP.traffic.kinds.bodyguard, src/camppirates.js campBodyguardAI). Step 1: the transport of 1.1 is escorted the whole way by two big military ships that cannot die yet, in place of the
// patrol of two that turns back at 12 percent. Off, or on any other mission, the mission is as shipped.
//   m1storyOn()        the switch
//   m1storyApply(C)    at campNew, before the traffic is made: the mission's `patrol` rows become the bodyguards' row; true when it changed the mission
const M1STORY = { size: { len: 56, hit: 16 },   // 63 px long (a quarter smaller than the first 84, Troy 7 Dec): bigger than a pilot's 50, smaller than the transport's 76(set at its live length, in no size group of campsizes.js: the N panel's sizes do not move it)
  kind: { name: 'Escort', hp: 480, speed: 300, accel: 340, turn: 1.9, color: 0x9fb3c8, range: 820, dmg: 8, shot: [420, 640], bullet: 600, help: 3400, r: 600, ahead: 0, beam: 130, leash: 900 },   // the traffic table's row: a big military escort that rides beside the transport the whole mission, shoots a hostile within `range` of itself and goes for one within `help` of the transport, never farther than `leash` from her (campBodyguardAI, src/camppirates.js)
  look: { name: 'Escort', side: 'neutral', px: 22, p: [[.5, 0], [.34, .06], [.18, .09], [.12, .19], [-.04, .2], [-.08, .31], [-.3, .31], [-.34, .17], [-.5, .15], [-.5, .05], [-.43, 0], [-.5, -.05], [-.5, -.15], [-.34, -.17], [-.3, -.31], [-.08, -.31], [-.04, -.2], [.12, -.19], [.18, -.09], [.34, -.06]], d: [[.34, 0], [.1, .08], [-.3, .1], [-.4, 0], [-.3, -.1], [.1, -.08]], e: [[[.1, .12], [.02, .2], [-.1, .2], [-.04, .1]], [[-.12, -.2], [-.3, -.3], [-.3, -.2]]], g: 'tribar' },   // the bodyguard's flat-cut picture (a military escort, big and plated, with two panels of another paint: a repaint that was not finished): put in the look's table when the story is on, so the shipped table (and its pins) is not changed
  fighter: { size: { len: 66, hit: 17 }, look: { name: 'Escort fighter', side: 'neutral', px: 26, p: [[.5, 0], [.34, .035], [.16, .06], [.07, .09], [-.1, .2], [-.2, .42], [-.31, .43], [-.3, .15], [-.4, .24], [-.5, .23], [-.5, .08], [-.44, 0], [-.5, -.08], [-.5, -.23], [-.4, -.24], [-.3, -.15], [-.31, -.43], [-.2, -.42], [-.1, -.2], [.07, -.09], [.16, -.06], [.34, -.035]], d: [[.33, 0], [.2, .04], [.04, .045], [-.06, .03], [-.06, -.03], [.04, -.045], [.2, -.04]], e: [[[-.12, .27], [-.2, .39], [-.27, .39], [-.22, .22]], [[-.12, -.27], [-.2, -.39], [-.27, -.39], [-.22, -.22]], [[-.28, .06], [-.46, .06], [-.46, -.06], [-.28, -.06]]], g: 'tribar' }, tint: 0xfff0d2 },   // Vance's ship (note 6): a swept-wing fighter, sleek and pale with two bright wing stripes and a bright tail block, 66 px, in the family of the pilots' needles; it is the ship that later becomes Hale's
  bodyguards: { names: ['Vance', 'Blake'], row: { id: 'guards', kind: 'bodyguard', kinds: ['guardfighter', 'bodyguard'], place: 'luna', off: [160, -120], n: 2, deathless: true, escort: { convoy: 't1' } } } };
M1STORY.big = { escort: 104, cruiser: 120 }; M1STORY.was = null;   // the transport 76 to 104, the cruiser 92 to 120 (the size panel's rows)
const m1storyOn = () => typeof campFlag === 'function' && !!campFlag('m1story');
// the bodyguard KIND is put in the tables when the story starts, so the shipped tables (and the tests that pin them) have none: its size, its traffic row, its flat-cut picture and the old look's
function m1storyKind() {
  if (typeof CAMP === 'object' && !CAMP.size.bodyguard) CAMP.size.bodyguard = Object.assign({}, M1STORY.size);
  if (typeof CAMP === 'object' && !CAMP.traffic.kinds.bodyguard) CAMP.traffic.kinds.bodyguard = Object.assign({}, M1STORY.kind);
  if (typeof CAMP === 'object' && !CAMP.size.guardfighter) CAMP.size.guardfighter = Object.assign({}, M1STORY.fighter.size);
  if (typeof CAMP === 'object' && !CAMP.traffic.kinds.guardfighter) CAMP.traffic.kinds.guardfighter = Object.assign({}, M1STORY.kind, { name: 'Escort fighter', color: 0xe9eef5 });
  if (typeof SLOOK === 'object' && SLOOK.K && !SLOOK.K.guardfighter) SLOOK.K.guardfighter = M1STORY.fighter.look;
  if (typeof CAMP_LOOK === 'object' && !CAMP_LOOK.guardfighter && typeof campArtLook === 'function') CAMP_LOOK.guardfighter = Object.assign(campArtLook('guardfighter', 'fighter'), { tint: M1STORY.fighter.tint });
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
  return true;
}

// the cruiser KEEPS STATION behind the transport by itself (note 5; Troy: the cruiser protects the goal), through the map autopilot's own follow (campNavDrive, a ship that moves): from the moment she leaves until she is gone, a point `behind` px astern of her nose that moves with her.
// A steering key (or any trip the player sets) takes it over and it stays off for `rest` ms after, so it never fights the stick; with no trip of the player's and no key it takes the cruiser back.
M1STORY.station = { behind: 380, rest: 8000 };
function m1storyStation(C) {
  const f = C && C.by ? C.by['freighter-t1'] : null; if (!f || f.hp <= 0) return null;
  const h = f.rot || 0, b = M1STORY.station.behind;
  return { x: f.x - Math.cos(h) * b, y: f.y - Math.sin(h) * b, r: 0, vx: f.vx || 0, vy: f.vy || 0 };
}
function m1storyKeep(C) {
  if (!m1storyOn() || !C || C.level !== 1 || !C.L || C.L.id !== 'escort' || C.result || !C.carrier || C.carrier.hp <= 0) return;
  const mine = !!(C.nav && C.nav.id === 'm1station');
  if (C.m1mine && !mine) { C.m1off = C.t + M1STORY.station.rest; C.m1mine = false; return; } // it was ours and is gone: a key took the wheel (or the transport is lost)
  if (mine) return;
  if (C.nav || C.t < (C.m1off || 0) || !(C.convoys || []).some(c => c.started) || !m1storyStation(C)) return;
  const t = m1storyStation(C);
  C.nav = { on: true, id: 'm1station', of: 'm1station', kind: 'm1', name: 'the transport', ref: '', moving: true, x: t.x, y: t.y, since: C.t, fast: false, burn: 1 }; C.m1mine = true;
}
