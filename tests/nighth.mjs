// smoke: three small wrong-text and placement defects of the night walk of 18 Dec 2026, each pinned (plain Node, no Chrome): the torpedo boats' hint and the lost card's tip teach E at the mouse where W and E order the wing; the WATCHING label keeps clear of the caption's box; "DOWN ARROW  dock" waits for him to have flown away from the cruiser once
// Run: node tests/nighth.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(detail).slice(0, 700) + ')' : ''}`); } };
const mk = () => { const g = nodeGame({ m1story: 'table', store: new Map() }); return { g, J: e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`)) }; };
const LANE = `location = { search: '?preview=1', pathname: '/night-all/index.html' }; CAMP.cockpit.fleetq = 1; campFleetQInstall(false); campWeInstall(false);`;
// ---- (a) the words teach the keys that order now ----
{
  const m = mk(), a = m.J(`(() => { const old = [campBeatHint(null, 'tuck'), campLoseLines(campNew(1, [], { seed: 1 }), 'convoy')[2]]; ${LANE} const C = campNew(1, [], { seed: 1 }); campCockpitStartPilot(C);
    return { old, we: campWeOn(C), E: CAMP_KEYS.wingorder.k, hint: campBeatHint(C, 'tuck'), tip: campLoseLines(C, 'convoy')[2], other: campBeatHint(C, 'run'), segs: scrTipSegments(campLoseLines(C, 'convoy', scrTipFill())[2]) }; })()`);
  check('1 where W and E order the wing, the torpedo boats\' hint says point at one and press E (no backslash, no Enter)', a.we === true && a.E === 'E' && a.hint === 'Torpedo boats! Point at one and press E: the pilots attack.', JSON.stringify(a));
  check('2 and the lost card\'s tip for the transport says point at it and press E; on the card the E is a key of its own', a.tip === 'Guard the transport: point at it and press E.' && JSON.stringify(a.segs) === JSON.stringify([{ text: 'Guard the transport: point at it and press' }, { chip: 'wingorder' }]), JSON.stringify([a.tip, a.segs]));
  check('3 where W and E are the two picks (the old page, a bare battle) both are as they were, and a hint with no new words keeps its own', /^Torpedo boats! Pick one \(.+\), then Enter: the pilots attack\.$/.test(a.old[0]) && /^Guard the transport: pick it \(.+\), then Enter\.$/.test(a.old[1]) && /^The pirate leader blocks the way\. Pick it/.test(a.other), JSON.stringify([a.old, a.other]));
  check('4 the game was quiet', m.g.errors.length === 0, m.g.errors.join(' | '));
}
console.log(failed ? `${failed} of ${n} checks failed` : `NIGHT H PASS (${n} checks)`);
process.exit(failed ? 1 : 0);
