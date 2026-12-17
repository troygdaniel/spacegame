// smoke: mission 2 as Troy flew it on 16 Dec 2026: Q then 1 goes to the miners' claim and not to the President until she calls for help; there the cruiser's turrets fire at the raid; "For the free moons!" is said by a ship in the fight; the ship with no cockpit fights as long as the fight lasts and then makes off; the guards fly nose first when she moves
import { nodeGame } from './nodegame.mjs';
let bad = 0, n = 0; const check = (name, ok, note) => { n++; if (!ok) bad++; console.log((ok ? '  ok   ' : '  FAIL ') + name + (ok || note === undefined ? '' : '  (' + note + ')')); };
const g = nodeGame({ m1story: 'table', storyfix: 'table', store: new Map() });
const O = JSON.parse(g.run(`{ location = { search: '?preview=1', pathname: '/x' }; CAMP.cockpit.fleetq = 1; const C = window.C = campNew(1, [], { seed: 3, mission: 1 }); campCockpitStartPilot(C);
  const o = { goals: [], raidShots: 0, shots: 0, speaker: null, hurt: 0, fought: 0, idle: 0, alone: 0 }; let last = '';
  for (let i = 0; i < 60 * 330 && !C.result; i++) {
    if (i === 120) o.q1 = campFleetQDo(C, 'go', 'key').ok; campStep(C, 1 / 60);
    const gl = campNavGoal(C), id = gl ? gl.id : '', amb = C.cues.m2ambush != null; if (id !== last) { o.goals.push([id, amb]); last = id; } if (i === 1500) { const p = M2STORY.claimAt(C); o.at = Math.hypot(C.carrier.x - p.x, C.carrier.y - p.y); }
    C.events.splice(0).forEach(e => { if (e.type === 'turret') { o.shots++; if (!amb) o.raidShots++; } });
    const now = C.m1scene && C.m1scene.now; if (now && now.who === 'Raider' && !o.speaker) { const u = m2storyUnit(C, 'Raider'); o.speaker = u ? { runner: !!u.m2.runner } : 'none'; }
    const r = C.ships.find(u => u.m2 && u.m2.runner && u.hp > 0); if (r && r.m2hold && r.m2hold.kind === 'sfrun') { if (r.nextShot !== o.ns) { o.fought++; o.ns = r.nextShot; } const more = C.ships.some(x => x !== r && x.team === 'alien' && x.hp > 0 && !x.farContact); if (r.m2hold.hurt && more) { o.hurt++; if (r.m2hold.st) o.idle++; } if (!more && r.m2hold.st) { o.alone++; const p = m2storyPresident(C); if (p) o.out = Math.max(o.out || 0, Math.hypot(r.x - p.x, r.y - p.y)); } }
  } o.result = C.result; JSON.stringify(o); }`));
check('Q then 1 at the start is taken, and the cruiser stands at the miners\' claim within 25 s', O.q1 === true && O.at < 200, JSON.stringify(O.at));
check('the goal is the claim until the mayday, and the President\'s ship from it on', O.goals[0][0] === 'place:claim' && !O.goals[0][1] && O.goals[1] && /^convoy:freighter-p1$/.test(O.goals[1][0]) && O.goals[1][1] === true, JSON.stringify(O.goals));
check('the cruiser\'s turrets fire in the raid, and again in the ambush', O.raidShots > 0 && O.shots > O.raidShots, JSON.stringify([O.raidShots, O.shots]));
check('"For the free moons!" is said by a ship in the fight, not by the one that runs at the end', O.speaker && O.speaker.runner === false, JSON.stringify(O.speaker));
check('the ship with no cockpit shoots all through the fight; hurt, it never stands off while the fight is on; alone, it makes off', O.idle === 0 && O.fought > 20 && O.alone > 0 && O.out > 2000, JSON.stringify([O.hurt, O.fought, O.idle, O.alone, O.out]));
check('the mission is won', O.result === 'won', O.result);
const F = JSON.parse(g.run(`{ const C = window.C = campNew(1, [], { seed: 3 }); campCockpitStartPilot(C); C.ships = C.ships.filter(u => u.team !== 'alien'); campFleetQState(C).mode = 'defend'; const c = C.carrier, f = () => ['hale', 'pilot', 'pilot'].map((w, i) => campFleetQSlotAt(C, w, i === 2 ? 1 : 0).face), off = (a, b) => Math.abs(campWrap(a - b));
  c.rot = 0.7; c.vx = 0; c.vy = 0; const still = f().map(a => off(a, 0.7)); c.vx = 90 * Math.cos(0.7); c.vy = 90 * Math.sin(0.7); const move = f().map(a => off(a, 0.7)); campSpawn(C, 'skiff', c.x + 600, c.y); const foe = f().map(a => off(a, 0.7)); JSON.stringify({ still, move, foe }); }`));
check('Q then 3: standing still they look outward all round; under way all three point the way she goes; with a hostile near it is the screen again', F.still.some(a => a > 1) && F.move.every(a => a < 0.01) && F.foe.some(a => a > 1), JSON.stringify(F));
check('nothing was thrown', g.errors.length === 0, g.errors.slice(0, 2).join(' | '));
console.log(`MISSION2FLY ${bad ? 'FAIL' : 'OK'} (${bad ? bad + ' of ' : ''}${n})`); process.exit(bad ? 1 : 0);
