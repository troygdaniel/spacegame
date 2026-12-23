// Is the fighter he flies under fire when pirates are near him, counted over a bot's run (Troy, 22 Dec 2026: "they arent engaging me sometimes, but just waiting"). Three strings of the sim's own code for
// tools/m1deploy-bot.mjs and tools/m2bot.mjs, as tools/wary-stat.mjs is:
//   PRESSURE_STAT.pre    before the loop: PS
//   PRESSURE_STAT.each   each tick (C the battle). The ticks that count: he flies a fighter, it is OUTSIDE the reach of the cruiser's guns (the turrets' reach and 80 px: the danger zone of src/campwary.js), and a
//                        pirate fighter (skiff, cutter, brute; not a boat, not the ship with nobody in it, not one that runs, not one far off the story has not shown yet) is within 650 px of him,
//                        and the story is not holding the fight (a cease-fire, a film, Mission 2 before Hale's line).
//     downs   how many times the fighter he flies was shot down
//     near    seconds of that
//     idle    of those, the seconds on which NO pirate has shot at him in the last 2.5 s (a shot: its gun fired with its nose within 0.5 rad of him and him within 900 px)
//     worst   the longest unbroken stretch of idle seconds
//     why     the idle seconds, by what the near pirates were doing (summed over them): 'duel-circle' (the duel's others, which circle and do not shoot), 'm1hold' / 'm2hold' (a group that waits its turn),
//             'wary-edge' / 'wary-leave' (at the edge of her reach, or flying out of it), 'on-him' (it has picked him and has not shot: a turn, a pass, the way in), 'other:<kind>' (it has picked another ship)
// It only reads the battle: the wins and the ends are what they are without it.
export const PRESSURE_STAT = {
  pre: `const PS = { near: 0, idle: 0, worst: 0, run: 0, why: {}, last: {}, ns: {}, downs: 0, was: false }, PK = ['skiff', 'cutter', 'brute'];`,
  each: `{ const h = C.cockpit && C.by ? C.by[C.cockpit.id] : null, live = !!h && h.hp > 0 && !h.docked && h.kind === 'fighter';
      const P = C.ships.filter(u => u.hp > 0 && u.faction === 'pirate' && PK.indexOf(u.kind) >= 0 && !u.boat && !u.unmanned);
      P.forEach(u => { const was = PS.ns[u.id]; PS.ns[u.id] = u.nextShot; if (!live || was === undefined || !(u.nextShot > was) || !(u.nextShot > C.t)) return; const d = campDist(u, h); if (d < 900 && Math.abs(campWrap(Math.atan2(h.y - u.y, h.x - u.x) - u.rot)) < 0.5) PS.last[u.id] = C.t; });
      if (PS.was && !live && !(h && h.hp > 0)) PS.downs++; PS.was = live;
      const story = !!C.ceasefire || !!(C.m1cine && C.m1cine.on) || !!(C.m1 && C.m1.m2 && !C.m1.stood);
      const out = live && !story && C.carrier && C.carrier.hp > 0 && campDist(h, C.carrier) > campReach(C) + 80, near = out ? P.filter(u => !u.running && !u.farContact && campDist(u, h) <= 650) : [];
      if (near.length) { PS.near += 1 / 60;
        if (near.some(u => C.t - (PS.last[u.id] == null ? -1e9 : PS.last[u.id]) < 2500)) PS.run = 0;
        else { PS.idle += 1 / 60; PS.run += 1 / 60; if (PS.run > PS.worst) PS.worst = PS.run;
          near.forEach(u => { const t = u.duel || u.m1hold || u.m2hold ? null : campPirateTarget(C, u), k = u.duel ? 'duel-' + (u.duelMode || '') : u.m1hold ? 'm1hold:' + (u.m1hold.kind || '') : u.m2hold ? 'm2hold:' + (u.m2hold.kind || '') : u.wary && !u.wary.in && u.wary.leave ? 'wary-leave' : u.wary && !u.wary.in && u.wary.want ? 'wary-edge' : t === h ? 'on-him' : 'other:' + (t ? t.kind : 'none'); PS.why[k] = (PS.why[k] || 0) + 1 / 60; }); } }
      else PS.run = 0; }`,
  out: `{ downs: PS.downs, near: Math.round(PS.near), idle: Math.round(PS.idle), worst: Math.round(PS.worst * 10) / 10, why: Object.fromEntries(Object.entries(PS.why).map(e => [e[0], Math.round(e[1])])) }`
};
export const pressureStatLine = rows => { let near = 0, idle = 0, worst = 0, downs = 0; const why = {}; rows.forEach(r => { const p = r.press || {}; downs += p.downs || 0; near += p.near || 0; idle += p.idle || 0; worst = Math.max(worst, p.worst || 0); Object.keys(p.why || {}).forEach(k => { why[k] = (why[k] || 0) + p.why[k]; }); });
  return `   on him: shot down ${downs} times in ${rows.length} flights; pirates near him outside her reach ${near} s, nobody shooting at him for ${idle} s of it (${near ? Math.round(100 * idle / near) : 0}%), the longest such stretch ${worst} s; what the near ones were doing then (ship seconds): ${Object.keys(why).sort((a, b) => why[b] - why[a]).map(k => k + ' ' + why[k]).join(', ') || 'nothing'}`; };
