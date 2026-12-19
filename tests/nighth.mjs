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
// ---- (b) the WATCHING label keeps clear of the caption's box ----
{
  const m = mk(), src = readFileSync(ROOT + '/src/campfocus.js', 'utf8');
  const b = m.J(`(() => { const y0 = H - CAMPFOCUS.mark.y, band = { x: 640, y: 664, w: 520, h: 96 }, comm = { x: 320, y: 664, w: 110, h: 96 }, dock = { x: 640, y: 585, w: 200, h: 30 }, far = { x: 80, y: y0, w: 100, h: 60 };
    const f = r => campFocusLabelY(y0, 100, 12, W / 2, r); return { y0, none: f([]), far: f([far]), band: f([band, comm]), both: f([band, comm, dock]), dockOnly: f([dock]), top: 664 - 48, gap: CAMPFOCUS.mark.gap }; })()`);
  check('5 with nothing at the bottom centre the label stands where it did, and a box that is not under it does not move it', b.none === b.y0 && b.far === b.y0 && b.dockOnly === b.y0, JSON.stringify(b));
  check('6 with the caption\'s box up it stands just above the box (its foot the gap above the box\'s top): never on the speaker\'s name', b.band === b.top - 12 - b.gap && b.band < b.y0, JSON.stringify(b));
  check('7 and with "DOWN ARROW  dock" over the box too, above that', b.both === 585 - 15 - 12 - b.gap, JSON.stringify(b));
  check('8 the paint asks: the caption\'s box (low or high), the window beside it and the dock prompt are the boxes it keeps clear of', /campFocusLabelY\(H - K\.mark\.y, M\.t\.width \/ 2, M\.t\.height \/ 2, W \/ 2, rects\)/.test(src) && /s\.m1s && s\.m1s\.band/.test(src) && /m1lookCommPageRect\(s, 0, 0\)/.test(src) && /s\.juice\.keylaunch/.test(src));
  const pr = m.J(`(() => { const s = { focusMark: { t: { visible: true }, rect: { x: 640, y: 600, w: 186, h: 22 } } }, a = campFocusPageRect(s, 95, 55); s.focusMark.t.visible = false; return [a, campFocusPageRect(s, 0, 0), campFocusPageRect(null, 0, 0)]; })()`);
  check('8b the label is a panel to the page\'s edge pills while it is up (its rectangle in the page\'s px), and none when it is not; the page HUD asks for it', JSON.stringify(pr) === JSON.stringify([{ x: 735, y: 655, w: 186, h: 22 }, null, null]) && /campFocusPageRect\(s, typeof fillOx === 'function' \? fillOx\(\) : 0, soy\)/.test(readFileSync(ROOT + '/src/camppagehud.js', 'utf8')), JSON.stringify(pr));
  check('9 the game was quiet', m.g.errors.length === 0, m.g.errors.join(' | '));
}
console.log(failed ? `${failed} of ${n} checks failed` : `NIGHT H PASS (${n} checks)`);
process.exit(failed ? 1 : 0);
