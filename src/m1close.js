// ---------- MISSION 1'S BATTLE FITS ON ONE SCREEN (Troy, 19 Dec 2026, night change 8). PRIVATE: PLAY LANE ONLY, like the story it belongs to (src/m1story.js) ----------
// Troy: "the map when zoomed out is fun to play, but the ships are small.. thinking it would be good to have the battle elements closer together, so i dont need to zoom out as much.. and i can see the ships",
// and his answer: yes, the whole fight fits on one screen at the zoom where ships are easy to see.
// THAT ZOOM is the pilot's view, the one he has all through Mission 1 with Hale's stick in his hand (campZoomDefault times campFeelCockpitK(1): 0.70 on the game's page, a fighter 35 px long): the screen
// then shows 1834 by 1032 px of the world, the road running up the screen. So the PLACES of the ambush and of the hail are pulled in to fit it. Only places and one speed: no ship, rock or gun changes size, hull or reach.
//   the nest of torpedo boats    1500 px up the road and 1500 off it  ->  220 up and 860 off (still out of the reach of the cruiser's turrets when she stands on that side of the transport: 350 + 500 px)
//   its rocks                    18 of them, 450 to 2500 px off the road, 800 along it  ->  up to 8, 330 to 915 off, 290 along (the same rocks, fewer: the field is a seventh of the size)
//   the row's six of the ambush  2000 px up the road  ->  300 (they come out about that point, some 250 px either way: all inside or at the top edge of the screen)
//   the group from astern        2300 px astern  ->  700 (it comes in over the bottom edge);   the spotter hangs back 1500  ->  620
//   the runner's friends         2400 px off the transport  ->  900
//   the mercenaries of the hail  2300 px ahead while they talk  ->  900 (still "too far to touch": the turrets reach 500)
//   the transport                0.4 of her speed while the ambush lives  ->  0.15 (8 px/s), so the fight stays where it began and does not slide off the screen
// HOW: the numbers live in the tables of src/m1deploy.js, src/m1story.js and the mission's row; m1closeApply(C) writes them when Mission 1's battle is made (from m1storyDo) and puts the tables' own back when
// the switch is off, so a battle made after it is exactly as it was. Only in the battle the game's page makes (the story's Mission 1 with the deploying on, flown at a pace mode: C.fightOn), as the
// teeth of src/m1deploy.js: the bots and the suites at pace 1 are as they were, to the number.
// Switch: CAMP.flags.m1close (ON; set here, so the sim's table is not touched), ?m1close=0 in the address.
//   m1closeOn(C)      is it on for this battle          m1closeApply(C)   at campNew: the near numbers, or the tables' own
const M1CLOSE = {
  raid: { ahead: 220, side: 860, apart: 200, astern: 700, spread: 200, pace: 0.15 },
  rocks: { n: 8, band: [330, 915], along: 290, clear: 140 },
  run: { loiter: 620 },
  teeth: { from: 900 },
  hail: { contactAt: 900 },
  wave: { ahead: 300 },
  own: null                                  // the tables' own numbers, kept the first time they are changed
};
if (typeof CAMP === 'object' && CAMP && CAMP.flags && CAMP.flags.m1close === undefined) CAMP.flags.m1close = true;
function m1closeAddrOff() { try { return typeof location === 'object' && !!location && /[?&]m1close=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || '')); } catch (e) { return false; } }
const m1closeOn = C => !!C && !!C.fightOn && typeof CAMP === 'object' && !!CAMP.flags && CAMP.flags.m1close === true && !m1closeAddrOff() && typeof m1deployOn === 'function' && m1deployOn(C);
function m1closeApply(C) {
  if (typeof M1DEPLOY !== 'object' || typeof M1STORY !== 'object') return false;
  const K = M1CLOSE, on = m1closeOn(C), T = { raid: M1DEPLOY.raid, rocks: M1DEPLOY.rocks, run: M1DEPLOY.run, teeth: M1DEPLOY.teeth, hail: M1STORY.hail };
  if (!K.own) { K.own = {}; Object.keys(T).forEach(g => { K.own[g] = {}; Object.keys(K[g]).forEach(k => { K.own[g][k] = Array.isArray(T[g][k]) ? T[g][k].slice() : T[g][k]; }); }); }
  Object.keys(T).forEach(g => Object.keys(K[g]).forEach(k => { const v = (on ? K : K.own)[g][k]; T[g][k] = Array.isArray(v) ? v.slice() : v; }));
  if (on && C.m1 && C.m1.amb >= 0 && C.L && C.L.waves && C.L.waves[C.m1.amb] && C.L.waves[C.m1.amb].ahead > 0) C.L.waves[C.m1.amb].ahead = K.wave.ahead;   // (the row is this battle's own copy: m1storyDo made it)
  return on;
}
