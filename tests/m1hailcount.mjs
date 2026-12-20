// smoke: Arjun counts the mercenaries right at the hail (night change 12b, 19 Dec 2026; src/m1hailcount.js): with the three groups on there are 18 and he says "Seventeen more behind him."; the number is counted from the tables and is what stands on the field; ?m1groups=0 or ?m1hailcount=0 is the old line, to the letter; no other line of the hail changes
// Run: node tests/m1hailcount.mjs   (exit code 1 on a failed check)
import { nodeGame, NODEGAME_PAGE } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(detail).slice(0, 700) + ')' : ''}`); } };
function hail(addr = '') {
  const g = nodeGame(Object.assign({}, NODEGAME_PAGE, { store: new Map() }));
  const o = JSON.parse(g.run(`{ (() => { location = { search: '?lab=1&preview=1${addr}', pathname: '/play/index.html' }; CAMP.cockpit.fleetq = 1; campFleetQInstall(false); campWeInstall(false);
    const C = campNew(1, [], { seed: 2, mission: 0, found: [], rank: 0, power: campPowerLoad(), pace: CAMP.pace.start, credits: 0 }); campCockpitStartPilot(C);
    // (the ambush is passed: what is left of it is taken off, and the story's own clock brings the hail)
    campQuickApply(C, campQuickBeats().findIndex(b => b.id === 'hail')); let t = 0; while (C.m1.hail !== 'scene' && t < 240) { if (C.m1.hail === 'wait') C.ships.forEach(u => { if (u.team === 'alien' && u.hp > 0) { u.deathless = false; u.hp = 0; } }); campStep(C, 1 / 30); t += 1 / 30; } for (let i = 0; i < 90; i++) campStep(C, 1 / 30);
    const L = C.m1scene.lines, own = storyfixHail(M1STORY.hail.lines, C), G = C.m1.grp && C.m1.grp.merc;
    return JSON.stringify({ state: C.m1.hail, groups: m1groupsOn(C), count: m1hailCount(C), field: (C.m1.fleet || []).length + (G ? G.flank.length : 0), arjun: (L.find(l => l.who === 'Arjun' && /behind him/.test(l.text || '')) || {}).text || '', same: L.length === own.length && L.filter((l, i) => l.text !== own[i].text).length, table: M1STORY.hail.lines.find(l => /behind him/.test(l.text || '')).text });
  })() }`));
  o.errors = g.errors.slice(0, 2); return o;
}
const a = hail();
check('1 the three groups on: 18 stand there at the hail, the count is 18, and Arjun says seventeen more', a.state === 'scene' && a.groups && a.count === 18 && a.field === 18 && a.arjun === 'Too far to touch. Seventeen more behind him.', JSON.stringify(a));
check('2 only that one line of the hail changed, and the table keeps its own words', a.same === 1 && a.table === 'Too far to touch. Eight more behind him.', JSON.stringify(a));
const b = hail('&m1groups=0');
check('3 ?m1groups=0: nine stand there and the line is the old one, to the letter (its recording plays)', !b.groups && b.count === 9 && b.field === 9 && b.arjun === 'Too far to touch. Eight more behind him.' && b.same === 0, JSON.stringify(b));
const c = hail('&m1hailcount=0');
check('4 ?m1hailcount=0: the old words, whatever the count', c.count === 18 && c.arjun === 'Too far to touch. Eight more behind him.' && c.same === 0, JSON.stringify(c));
check('5 nothing was thrown', !a.errors.length && !b.errors.length && !c.errors.length, a.errors.concat(b.errors, c.errors).join(' | '));
console.log(`M1HAILCOUNT ${failed ? 'FAIL' : 'OK'} (${failed ? failed + ' of ' : ''}${n})`); process.exit(failed ? 1 : 0);
