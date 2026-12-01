// smoke: the walk-in's landing after a win (timeline, skip key, radio lines, reaction facts, switch) and a clean Retry five times (plain Node, no Chrome)
// Card space-game-walkin-landing-and-loss (Troy, 1 Dec 2026). src/walkland.js is the pure half of the landing: about ten seconds in six phases, one key (Enter or Space) skips it, four radio lines say the names the
// content gives (never one baked into the code), the ready room is told how the win went (clean, losses or close), and one switch turns it off. The Retry half: a lost mission flown again starts from a state
// with nothing left over, five times in a row.
// Run: node tests/walkland.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame } from './nodegame.mjs';

let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 400) + ')' : ''}`); } };
const g = nodeGame();
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));

// ---- the timeline
const plan = J('walkLandPlan()');
check('about ten seconds in all (9 to 11 s)', plan.total >= 9000 && plan.total <= 11000, plan.total);
check('six phases in order: approach, glide, pad, clamps, canopy, door, with no gap between them', plan.phases.map(p => p.id).join() === 'approach,glide,pad,clamps,canopy,door' && plan.phases.every((p, i) => p.from === (i ? plan.phases[i - 1].to : 0) && p.to > p.from), JSON.stringify(plan.phases));
const at = ms => J(`walkLandAt(${JSON.stringify(ms)})`);
check('it begins small and far with the stars rushing, nothing clamped, canopy shut, door shut, no fade', (() => { const a = at(0); return a.id === 'approach' && a.k < 0.15 && a.speed > 0.9 && a.clamp === 0 && a.canopy === 0 && a.door === 0 && a.fade === 0 && a.inside === false; })());
let mono = true, last = null;
for (let ms = 0; ms <= plan.total; ms += 50) { const a = at(ms); if (last && (a.k < last.k - 1e-9 || a.clamp < last.clamp - 1e-9 || a.canopy < last.canopy - 1e-9 || a.door < last.door - 1e-9 || a.engine > last.engine + 1e-9 || a.speed > last.speed + 1e-9)) mono = false; last = a; }
check('the cruiser only grows, the clamps, canopy and door only close or open further, the engines and the rush only fall (every 50 ms)', mono);
const end = at(plan.total);
check('it ends clamped, canopy up, door open, engines off, stars still, faded out', end.id === 'door' && end.clamp === 1 && end.canopy === 1 && end.door === 1 && end.engine === 0 && end.speed === 0 && end.fade === 1, JSON.stringify(end));
check('the ship is inside the bay from the pad on, and outside before', at(plan.phases[1].to - 1).inside === false && at(plan.phases[2].from).inside === true);
check('the ship comes down onto the pad and stays there', at(plan.phases[2].from).ship.y < at(plan.phases[2].to).ship.y && at(plan.phases[3].from).ship.y === at(plan.total).ship.y);
check('a time past the end or a bad one does not throw and holds the end', at(1e9).id === 'door' && at(-5).id === 'approach' && at('x').id === 'approach');

// ---- the one key
const key = (code, ms, extra = {}) => J(`walkLandKey(${JSON.stringify(Object.assign({ code }, extra))}, ${ms})`);
check('Enter, Numpad Enter and Space skip it once it has begun', key('Enter', 1000) === 'skip' && key('NumpadEnter', 1000) === 'skip' && key('Space', 1000) === 'skip');
check('a press in the first grace ms is the card\'s own key still held: nothing', key('Enter', 100) === '' && key('Space', 0) === '');
check('any other key, a repeat and a modified key do nothing (it never traps, it never skips by accident)', key('KeyA', 1000) === '' && key('Enter', 1000, { repeat: true }) === '' && key('Enter', 1000, { altKey: true }) === '' && key('Space', 1000, { metaKey: true }) === '' && key('Escape', 1000) === '');
check('no event does not throw', J('walkLandKey(null, 1000)') === '');

// ---- the radio lines: names from the content
const vars = J('walkLandVars(null, null)');
check('the names are the content\'s rows (tower, call, cruiser) and the pad is 1 to 4', vars.tower === J(`uiText('walk.land.tower')`) && vars.call === J(`uiText('walk.land.call')`) && vars.ship === J(`uiText('walk.land.ship')`) && vars.pad >= 1 && vars.pad <= 4, JSON.stringify(vars));
const calls = J(`walkLandCalls(walkLandVars(null, null))`);
check('four lines, in time order, each inside the landing, each filled in (no { left over), each said by the tower', calls.length === 4 && calls.every((c, i) => c.at >= 0 && c.at < plan.total && (!i || c.at > calls[i - 1].at) && !/[{}]/.test(c.text) && c.text.startsWith(vars.tower)), JSON.stringify(calls));
check('the pad called when it clears you and at the touch is the same one', calls[0].text.includes('Pad ' + vars.pad) && calls[2].text.includes('Pad ' + vars.pad));
g.run(`UI_TEXT['walk.land.tower'] = 'Deck boss'; UI_TEXT['walk.land.call'] = 'Ace';`);
check('rename the tower and the call in the content and the lines follow (no name is in the code)', J(`walkLandCalls(walkLandVars(null, null))[3].text`) === 'Deck boss: Welcome home, Ace.', J(`walkLandCalls(walkLandVars(null, null))[3].text`));
const src = readFileSync(new URL('../src/walkland.js', import.meta.url), 'utf8') + readFileSync(new URL('../src/walklandscene.js', import.meta.url), 'utf8');
check('neither file has a pilot, the tower, the cruiser or the call written into it', !/Wedge|Kara|Apollo|Hale|Noor|Pim|Flight control|Welcome home/.test(src));
check('the same mission always lands on the same pad, and the pads are spread', J('walkLandPad(1, 0)') === J('walkLandPad(1, 0)') && new Set([0, 1, 2, 3, 4, 5].map(m => J(`walkLandPad(1, ${m})`))).size >= 3);

// ---- what the ready room is told
const react = (hp, lost, kills) => J(`(() => { const C = campNew(1, [], { seed: 3 }); C.carrier.hp = C.carrier.maxHp * ${hp}; C.lostShips = ${lost}; C.kills = ${kills}; C.t = 192000; return walkLandReaction(C); })()`);
check('a win with the hull whole and no ship lost is clean', react(1, 0, 12).mood === 'clean' && react(1, 0, 12).kills === 12 && react(1, 0, 12).seconds === 192);
check('a win with ships lost is "losses"', react(0.8, 2, 12).mood === 'losses' && react(0.8, 2, 12).lost === 2);
check('a win with the hull under the line is "close", whatever else (close comes first)', react(0.2, 0, 12).mood === 'close' && react(0.2, 3, 12).mood === 'close' && react(0.2, 0, 12).hullPct === 20);
check('the line is the tune: just above it is not close', react(0.36, 0, 3).mood === 'clean' && react(0.34, 0, 3).mood === 'close');
check('no battle says clean and does not throw', J('walkLandReaction(null)').mood === 'clean' && J('walkLandReaction({})').mood === 'clean');

// ---- the switch
check('with no switch in the game the landing is on', J('walkLandOn()') === true);
g.run(`window.walkinOn = () => false;`);
check('the spine\'s switch off turns it off', J('walkLandOn()') === false);
g.run(`window.walkinOn = () => true;`);
check('and on turns it on', J('walkLandOn()') === true);

// ---- Retry: the same start every time, five in a row (a lost mission flown again has nothing left over)
const snap = () => J(`(() => { const C = campNew(1, [], { seed: 3, mission: 0 }); return JSON.stringify(C); })()`);
const first = snap();
let same = true, detail = '';
for (let i = 1; i <= 5; i++) {
  g.run(`(() => { const C = campNew(1, [], { seed: 3, mission: 0 }); campStep(C, 40); C.carrier.hp = 0; campStep(C, 2); if (!C.result) campEnd(C, 'lost', 'carrier'); })()`); // a try that is lost
  const now = snap(); if (now !== first) { same = false; detail += ' try ' + i + ' differs'; }
}
check('five Retries in a row each start from exactly the first start (after a lost try each time)', same, detail);
check('a lost try leaves nothing in the game\'s tables: CAMP is as it was', (() => { const a = J('JSON.stringify(CAMP)'), b = (() => { g.run(`(() => { const C = campNew(1, [], { seed: 3, mission: 0 }); campStep(C, 30); campEnd(C, 'lost', 'carrier'); })()`); return J('JSON.stringify(CAMP)'); })(); return a === b; })());

check('no errors in the game scripts', g.errors.length === 0, g.errors.join(' | '));
console.log(failed ? `WALK LAND FAIL (${failed} of ${n})` : `WALK LAND PASS (${n} checks)`);
process.exit(failed ? 1 : 0);
