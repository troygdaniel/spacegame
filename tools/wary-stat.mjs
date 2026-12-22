// The pirates and the reach of the cruiser's guns, counted over a bot's run (src/campwary.js, CAMP.flags.wary; Troy, 22 Dec 2026). Two strings of the sim's own code for tools/m1deploy-bot.mjs and tools/m2bot.mjs:
//   WARY_STAT.pre    before the loop: W = { all, in, out, bare, died, kills }
//   WARY_STAT.each   each tick, BEFORE the events are thrown away (C the battle):
//     all    seconds the pirate fighters (skiff, cutter, brute; not a boat, not the leader, not the ship with nobody in it, not one that waits its turn or runs) were alive in the fight, summed over them
//     in     of those, the seconds inside her guns' reach (campReach, to the ship's edge, as the turrets measure)
//     out    of those, the seconds inside while flying straight OUT of it (a run is over, or a turn of a fight outside carried it over the line)
//     bare   of those, the seconds inside with NO reason of the rule and not on the way out (with the rule off: all of them)
//     died   pirate fighters killed by the cruiser's guns          kills   pirate fighters killed by anyone
// It only reads the battle: the wins and the ends are what they are without it.
export const WARY_STAT = {
  pre: `const W = { all: 0, in: 0, out: 0, bare: 0, died: 0, kills: 0 }, WK = ['skiff', 'cutter', 'brute'];`,
  each: `if (C.carrier && C.carrier.hp > 0) { const R = campReach(C), c = C.carrier; C.ships.forEach(u => { if (u.hp <= 0 || u.faction !== 'pirate' || WK.indexOf(u.kind) < 0 || u.boat || u.unmanned || u.running || u.m1hold || u.m2hold || u.farContact || u.sfQuiet) return; W.all += 1 / 60; if (campDist(u, c) - u.r > R) return; W.in += 1 / 60; if (typeof campWaryWhy === 'function' && campWaryWhy(C, u)) return; if (u.wary && u.wary.leave && typeof campWaryOn === 'function' && campWaryOn()) W.out += 1 / 60; else W.bare += 1 / 60; }); }
    C.events.forEach(e => { if (e.type === 'boom' && e.fac === 'pirate' && WK.indexOf(e.kind) >= 0) { W.kills++; if (C.carrier && e.by === C.carrier.id) W.died++; } });`,
  out: `{ all: Math.round(W.all), in: Math.round(W.in), out: Math.round(W.out), bare: Math.round(W.bare), died: W.died, kills: W.kills }`
};
export const waryStatLine = rows => { const s = { all: 0, in: 0, out: 0, bare: 0, died: 0, kills: 0 }; rows.forEach(r => Object.keys(s).forEach(k => { s[k] += (r.reach || {})[k] || 0; })); return `   her reach: pirate fighters inside it ${s.in} s of ${s.all} s flown (${s.all ? Math.round(100 * s.in / s.all) : 0}%), ${s.out} s of it on the way out, ${s.bare} s with no reason; killed by her guns ${s.died} of ${s.kills} killed`; };
