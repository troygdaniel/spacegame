// smoke: Mission 1's battle fits on one screen (src/m1close.js, switch CAMP.flags.m1close; Troy, 19 Dec 2026, night change 8): in the battle the game's page makes, the nest, its rocks, the ambush's ships and the group from astern all lie inside the screen of the pilot's view about the transport; no ship changes size; ?m1close=0 and a battle at pace 1 keep the tables' own numbers
// Run: node tests/m1close.mjs   (exit code 1 on a failed check; about 15 s: three flights to the ambush, nobody at the stick)
import { nodeGame, NODEGAME_PAGE } from './nodegame.mjs';
// (land1221, 21 Dec 2026: the page's flights here are flown with CAMP.flags.foedog OFF. The hostile dogfight went ON in the table on 20 Dec, night change 27, and moved these flights; this suite pins the old wave of Mission 1 (the page's own ambush is the duel now, which NODEGAME_PAGE leaves out), so it flies the old ring steer its numbers were measured with, as tests/nodegame.mjs does for every suite that does not ask (night change 37). The wave WITH the dogfight on, the address ?duel=0, is not measured by this suite.)
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(detail).slice(0, 700) + ')' : ''}`); } };
// fly to the moment the ambush has begun and the group from astern has come; where everything is, as offsets from the transport along the road (a) and across it (s)
const fly = (page, addr = '', pre = '') => { const g = nodeGame(page ? Object.assign({}, NODEGAME_PAGE, { foedog: false, store: new Map() }) : { m1story: 'table', store: new Map() }); return JSON.parse(g.run(`{ (() => {
  location = { search: '?${page ? 'lab=1&' : ''}preview=1${addr}', pathname: '${page ? '/play/index.html' : '/night-all/index.html'}' }; CAMP.cockpit.fleetq = 1; ${pre}
  campFleetQInstall(false); campWeInstall(false);
  const C = campNew(1, [], ${page ? '{ seed: 3, found: [], rank: 0, power: campPowerLoad(), pace: CAMP.pace.start, credits: 0 }' : '{ seed: 3 }'}); campCockpitStartPilot(C);
  const out = { on: typeof m1closeOn === 'function' && m1closeOn(C), raid: Object.assign({}, M1DEPLOY.raid), rocksN: M1DEPLOY.rocks.n, contactAt: M1STORY.hail.contactAt, size: JSON.stringify(CAMP.size), zoom: campZoomDefault() * campFeelCockpitK(1), pts: [], first: null };
  for (let i = 0; i < 60 * 240; i++) { campStep(C, 1 / 60); C.events.length = 0; const D = C.m1.dep, f = C.by['freighter-t1'];
    if (D && D.raidAt != null && !out.first) { const rel = p => ({ a: Math.round((p.x - f.x) * D.nest.ux + (p.y - f.y) * D.nest.uy), s: Math.round((p.x - f.x) * D.nest.nx + (p.y - f.y) * D.nest.ny) });
      out.first = { nest: rel(D.nest), rocks: D.rocks.map(rel), foes: C.ships.filter(u => u.team === 'alien' && u.hp > 0 && u.wave === C.m1.amb).map(rel), carrier: rel(C.carrier), fv: Math.round(f.vmax * 100) / 100, fv0: D.fv0 }; }
    if (D && D.rearAt != null) { const rel = p => ({ a: Math.round((p.x - f.x) * D.nest.ux + (p.y - f.y) * D.nest.uy), s: Math.round((p.x - f.x) * D.nest.nx + (p.y - f.y) * D.nest.ny) }); out.rear = C.ships.filter(u => u.team === 'alien' && u.hp > 0 && u.dep && !(u.m1hold && u.m1hold.kind === 'lurk')).map(rel); break; } }
  return JSON.stringify(out); })() }`)); };
const G0 = '&m1groups=0';   // (the places this file moves are checked on the ambush as src/m1deploy.js makes it; with the three groups of src/m1groups.js, one check below)
const on = fly(true, G0), off = fly(true, '&m1close=0' + G0), p1 = fly(false), flagOff = fly(true, G0, 'CAMP.flags.m1close = false;'), grp = fly(true);
const halfW = 1280 / on.zoom / 2, halfH = 720 / on.zoom / 2, inside = p => Math.abs(p.s) <= halfW && Math.abs(p.a) <= halfH;
console.log(`   the pilot's zoom ${on.zoom.toFixed(3)}: the screen is ${Math.round(halfW * 2)} by ${Math.round(halfH * 2)} px of the world; nest ${JSON.stringify(on.first.nest)}, foes ${JSON.stringify(on.first.foes)}, rear ${JSON.stringify(on.rear)}`);
check('the switch is on in the battle the page makes', on.on === true);
check('the nest is on the screen of the pilot view, the transport in the middle', inside(on.first.nest), JSON.stringify(on.first.nest));
check('every rock of the nest is on that screen', on.first.rocks.length >= 4 && on.first.rocks.length <= 8 && on.first.rocks.every(inside), JSON.stringify(on.first.rocks));
check('every hostile of the ambush is on that screen when it begins, or within 100 px of its top edge', on.first.foes.length >= 8 && on.first.foes.every(p => Math.abs(p.s) <= halfW && Math.abs(p.a) <= halfH + 100), JSON.stringify(on.first.foes));
check('the group from astern comes in over the bottom edge of that screen (no farther than 500 px outside it)', on.rear.length >= 4 && on.rear.every(p => Math.abs(p.s) <= halfW && Math.abs(p.a) <= halfH + 500), JSON.stringify(on.rear));
check('the boats of the nest stay out of the reach of the cruiser when she stands on their side of the transport (350 + 500 px)', on.first.foes.filter(p => Math.abs(p.s) > 800).every(p => Math.hypot(p.a, Math.abs(p.s) - 350) > 520) && on.first.foes.filter(p => Math.abs(p.s) > 800).length === 2, JSON.stringify(on.first.foes));
check('with the three groups (src/m1groups.js): all 24 ships of the ambush are on that screen when it begins', grp.first.foes.length === 24 && grp.first.foes.every(inside), JSON.stringify(grp.first.foes));
check('the transport all but holds while the ambush lives', on.first.fv <= on.first.fv0 * 0.16 && on.first.fv > 0, on.first.fv + ' of ' + on.first.fv0);
check('no ship changed size', on.size === off.size && on.size === p1.size);
check('the mercenaries talk from nearer, still out of the turrets\' reach', on.contactAt === 900 && on.contactAt > 500);
check('?m1close=0: the tables\' own numbers', off.on === false && off.raid.ahead === 1500 && off.raid.side === 1500 && off.raid.astern === 2300 && off.raid.pace === 0.4 && off.rocksN === 18 && off.contactAt === 2300, JSON.stringify(off.raid));
check('the switch off in the table: the same', flagOff.on === false && flagOff.raid.side === 1500 && flagOff.first.rocks.length === 18);
check('a battle at pace 1 (the bots, the suites) is as it was', p1.on === false && p1.raid.side === 1500 && p1.first.nest.s !== on.first.nest.s && Math.abs(Math.abs(p1.first.nest.s) - 1500) < 5, JSON.stringify(p1.first.nest));
console.log(failed ? `m1close: ${failed} of ${n} FAILED` : `m1close: all ${n} ok`);
process.exit(failed ? 1 : 0);
