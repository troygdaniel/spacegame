// smoke: the night's layout tidy-up (Troy, 22 Dec 2026, the night's looks, item 6): the wing's word under his ship stands under his own bars while they are up; "Spares" stands over the speaker's box and over an edge pill while one is on it; the key strip slides left of the bottom key row when the row is wide, and is not drawn where there is no room; his shield ring's bright part is one smooth arc; each as it was with the flag off and with ?tidy=0; no word, key or sim number is touched (plain Node, no Chrome)
// The rule is src/camptidy.js; the askers are src/campwingtag.js, src/camphurthud.js and src/campkeystrip.js, one line each; the switch is CAMP.flags.tidy. Run: node tests/tidy.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(typeof detail === 'string' ? detail : JSON.stringify(detail)).slice(0, 900) + ')' : ''}`); } };
const src = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const mk = (tidy = 'table', more = {}) => { const g = nodeGame({ tidy, store: new Map(), ...more }); const J = e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`)); return { g, J }; };
const on = mk(), off = mk(false), J = on.J;

console.log('A. the switch');
check('1 ON in the table; a node test that has no word of it has it off; ?tidy=0 turns it off, and ?tidy12=0 (another switch) does not', J('[CAMP.flags.tidy, campTidyOn()]').join() === 'true,true' && off.J('campTidyOn()') === false && J(`(() => { const r = []; location = { search: '?preview=1&tidy=0' }; r.push(campTidyOn()); location = { search: '?tidy12=0' }; r.push(campTidyOn()); location = { search: '' }; return r; })()`).join() === 'false,true');

console.log('B. the wing\'s word and his own bars');
check('2 no bars up: the word is where it was (26 px under his ship)', J('[campTidyTagGap(26, false, 40, true), campTidyTagGap(26, false, 200, false)]').join() === '26,26');
check('3 bars up: the word starts under the lower bar\'s foot with a few px between, with a shield (two bars) and without (one); never nearer than it was', J(`(() => { const K = CAMP.ownbars, foot = (len, sh) => len * K.down + K.gap + (sh ? K.shield.h + K.between : 0) + K.h + 1; const a = campTidyTagGap(26, true, 40, true), b = campTidyTagGap(26, true, 40, false), c = campTidyTagGap(26, true, 4, false); return [a >= foot(40, true) + 3, a <= foot(40, true) + 6, b >= foot(40, false) + 3, b < a, c]; })()`).join() === 'true,true,true,true,26');
check('4 a bigger picture of his ship (zoomed in): the word goes down with the bars', J('campTidyTagGap(26, true, 90, true) > campTidyTagGap(26, true, 40, true)') === true);
check('5 OFF: the word is where it was, bars or no bars', off.J('[campTidyTagGap(26, true, 40, true), campTidyTagGap(26, true, 90, false)]').join() === '26,26');
{ // the asker, on a stand-in scene
  const sync = h => h.J(`(() => { const C = campNew(1, [], { seed: 3 }); CAMP.flags.cockpit = true; for (let i = 0; i < 90; i++) campStep(C, 1 / 30); const f = C.ships.find(u => u.team === 'earth' && u.kind === 'fighter' && u.hp > 0 && !u.docked); campCockpitTake(C, f.id); const before = JSON.stringify([f.x, f.y, f.hp, C.t]);
    const T = { y: 0, setVisible() { return T; }, setScale() { return T; }, setPosition(x, y) { T.x = x; T.y = y; return T; }, setText(w) { T.text = w; return T; }, setOrigin() { return T; }, setDepth() { return T; }, setColor() { return T; }, setStyle() { return T; }, text: '' };
    const S = { camp: C, mode: 'play', mp: null, hud: { wingTag: T }, sp: { [f.id]: {} }, cameras: { main: { zoom: 1 } }, juice: { ownbars: { count: 0 } }, add: { text: () => T } };
    C.ships.filter(u => u.team === 'earth' && u.kind === 'fighter' && u.id !== f.id).forEach(u => { u.docked = false; u.order = { type: 'guard', at: C.carrier }; });
    CAMP.flags.ownbars = true; CAMP.flags.juice = true;
    campWingTagSync(S); const a = T.y - f.y; S.juice.ownbars.count = 1; campWingTagSync(S); const b = T.y - f.y; S.cameras.main.zoom = 2; campWingTagSync(S); const c = (T.y - f.y) * 2; S.juice.ownbars.count = 0; campWingTagSync(S); const d = (T.y - f.y) * 2;
    return { a: Math.round(a), b: Math.round(b), c: Math.round(c), d: Math.round(d), key: campWingTag(C), same: before === JSON.stringify([f.x, f.y, f.hp, C.t]) }; })()`);
  const a = sync(mk('table')), b = sync(mk(false));
  check('6 the tag\'s own sync: 26 px with no bars; lower while his bars are up, at any zoom; back at 26 when they have gone; it writes nothing of the battle', a.key !== '' && a.a === 26 && a.b > 30 && a.c >= a.b && a.d === 26 && a.same, a);
  check('7 the same sync with the switch OFF: 26 px every time', b.a === 26 && b.b === 26 && b.c === 26 && b.d === 26, b);
}

console.log('C. "Spares", the speaker\'s box and the pills');
const TR = '{ x: 640, y: 563, w: 710, h: 112 }'; // the speaker's box over the flight at 1280 by 720, as a walk measured it (its top 507)
check('8 the speaker\'s box is on the line (its foot at 591, 18 high, 78 wide about 640): the line\'s foot is a few px over the box\'s top', J(`campTidySparesTop(591, 18, 640, 78, ${TR}, null, 0, 0, 0)`) === 502);
check('9 no box, a box beside the line, a box wholly under it: the line is where it was', J(`[campTidySparesTop(591, 18, 640, 78, null, null, 0, 0, 0), campTidySparesTop(591, 18, 640, 78, { x: 200, y: 563, w: 300, h: 113 }, null, 0, 0, 0), campTidySparesTop(591, 18, 640, 78, { x: 640, y: 664, w: 400, h: 94 }, null, 0, 0, 0)]`).join() === '591,591,591');
check('10 the box at the very foot with a pill lifted over it, on the line: the line stands over the pill; a pill elsewhere along the foot moves nothing', J(`[campTidySparesTop(591, 18, 640, 78, { x: 640, y: 664, w: 400, h: 94 }, [[570, 573, 710, 600]], 1, 0, 0), campTidySparesTop(591, 18, 640, 78, { x: 640, y: 664, w: 400, h: 94 }, [[900, 573, 1040, 600]], 1, 0, 0)]`).join() === '568,591');
check('11 only the first n rectangles of the list are pills (the panels\' own come after them): one past n is not asked; the safe area\'s start is added to a pill\'s numbers', J(`[campTidySparesTop(591, 18, 640, 78, null, [[900, 573, 1040, 600], [570, 573, 710, 600]], 1, 0, 0), campTidySparesTop(591, 18, 640, 78, null, [[570, 533, 710, 560]], 1, 0, 40)]`).join() === '591,568');
check('12 lifted off the box it lands on a pill over the box: lifted again, clear of both; never off the top of the screen', J(`[campTidySparesTop(591, 18, 640, 78, ${TR}, [[570, 470, 710, 500]], 1, 0, 0), campTidySparesTop(30, 18, 640, 78, { x: 640, y: 40, w: 400, h: 60 }, null, 0, 0, 0)]`).join() === '465,18');
check('13 OFF: where it was, whatever is on it', off.J(`[campTidySparesTop(591, 18, 640, 78, ${TR}, [[570, 573, 710, 600]], 1, 0, 0)]`).join() === '591');

console.log('D. the key strip and the bottom key row');
check('14 the row is narrow (it starts right of the strip): the strip stays in the middle; no row: the middle', J('[campTidyStrip(640, 691, 374, 23, 848, 668, 6), campTidyStrip(640, 691, 374, 23, 0, 0, 6)]').join() === '640,640');
check('15 the row is wide (it starts at 432, under the strip): the strip slides left until its right end is 10 px short of the row, whole on the screen', J(`(() => { const c = campTidyStrip(640, 691, 374, 23, 432, 668, 6); return [c, c + 187 <= 432 - 10, c - 187 >= 6]; })()`).join() === '235,true,true');
check('16 the row nearly as wide as the window (no room left of it): no strip (-1); a strip that stands wholly over the row is left alone', J('[campTidyStrip(640, 691, 374, 23, 150, 668, 6), campTidyStrip(640, 630, 374, 23, 150, 668, 6)]').join() === '-1,640');
check('17 OFF: the middle, whatever the row does', off.J('[campTidyStrip(640, 691, 374, 23, 432, 668, 6), campTidyStrip(640, 691, 374, 23, 150, 668, 6)]').join() === '640,640');

console.log('E. nothing else moved, and the wiring');
check('18 the rule file reads no ship and no battle, writes nothing but its own flag, and has no random number; no rule of the battle and no bot names it', (() => { const t = src('src/camptidy.js').replace(/\/\/.*$/gm, ''); return !/\b(C|u|me|s|scene)\.[A-Za-z_]+/.test(t) && !/Math\.random/.test(t) && (t.match(/[A-Za-z_.\]]\s*=(?!=|>)\s*[^=]/g) || []).length > 0 && !/CAMP\.(?!flags\.tidy\b|ownbars\b|flags\b)[a-z]+[A-Za-z.]*\s*=[^=]/.test(t) && ['src/campaign.js', 'src/campcockpit.js', 'tools/campaign-bot.mjs', 'tools/economy-sim.mjs', 'tools/m1deploy-bot.mjs'].every(f => !/campTidy|flags\.tidy\b/.test(src(f))); })());
check('19 each asker asks in one place and only if the rule is on the page; the file is on the page', ['src/campwingtag.js', 'src/camphurthud.js', 'src/campkeystrip.js'].every(f => (src(f).match(/typeof campTidy[A-Za-z]+ === 'function'/g) || []).length === 1) && src('index.html').includes('src="src/camptidy.js"'));
check('20 no word and no key is changed by it: the content and key tables are not in the change (the askers name no new string key)', ['src/camptidy.js'].every(f => !/uiText\(|CAMP_KEYS|data_controls/.test(src(f).replace(/\/\/.*$/gm, ''))));
check('21 his shield ring: with the switch on and a Graphics that can draw an arc, the bright part is ONE arc from the top, clockwise, as long as the shield that is left; a Graphics that cannot, or the switch off, draws the 48 pieces as before; the count the bubble test reads is the same either way', (() => { const t = src('src/campbubbledraw.js'); return /campTidyOn\(\) && typeof g\.arc === 'function'[^\n]*g\.arc\(x, y, R, -Math\.PI \/ 2, -Math\.PI \/ 2 \+ S0\.arc \* Math\.PI \* 2, false\); g\.strokePath\(\);/.test(t) && /else campBubbleRingDraw\(g, x, y, R, -Math\.PI \/ 2, -Math\.PI \/ 2 \+ S0\.arc \* Math\.PI \* 2, n\);\n\s+V\.count\.ring = 1; V\.count\.steady = n;/.test(t); })());
check('nothing was thrown', on.g.errors.length === 0 && off.g.errors.length === 0, on.g.errors.concat(off.g.errors).join(' | '));
console.log(failed ? `\n${failed} of ${n} checks FAILED` : `\nall ${n} checks passed`);
process.exit(failed ? 1 : 0);
