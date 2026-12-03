// smoke: the walk-in's landing after a win (timeline, radio lines, reaction facts, the spine's shape) and a clean Retry five times (plain Node, no Chrome)
// Card space-game-walkin-landing-and-loss (Troy, 1 Dec 2026). src/walkland.js is the pure half of the landing: about ten seconds in six phases, four radio lines say the names the
// content gives (never one baked into the code), the ready room is told how the win went (clean, losses or close). The Retry half: a lost mission flown again starts from a state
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

// ---- the radio lines: names from the content
const vars = J('walkLandVars(null, null)');
check('the names are the content\'s rows (tower, call, cruiser) and the pad is 1 to 4', vars.tower === J(`uiText('walk.land.tower')`) && vars.call === J(`uiText('walk.land.call')`) && vars.ship === J(`uiText('walk.land.ship')`) && vars.pad >= 1 && vars.pad <= 4, JSON.stringify(vars));
const calls = J(`walkLandCalls(walkLandVars(null, null))`);
// the landing through the slot (Troy, 2 Dec 2026: an Elite Dangerous docking, the launch played the other way): the frame the launch's painter takes
const fr = ms => J(`walkLandAt(${JSON.stringify(ms)}).fr`);
check('it opens straight above the ship in the games own top-down view: the ship at rest at 0, the camera at height 90 degrees, round 90 degrees, nose to -x, clamps clear', (() => { const f = fr(0); return f.x === 0 && f.dir === -1 && Math.abs(f.cam.theta - Math.PI / 2) < 1e-9 && Math.abs(f.cam.phi - Math.PI / 2) < 1e-9 && f.cam.e === 1 && f.clamp === 1 && f.z === 0 || false; })(), JSON.stringify(fr(0)));
check('the camera drops round behind the ship by the end of the approach (low, behind: phi 0) and the ship is moving', (() => { const f = fr(2900); return f.cam.theta < 0.5 && f.cam.phi < 0.05 && f.speed > 0.3 && f.x < -1; })(), JSON.stringify(fr(2900)));
check('the ship goes through the slot (-7.2) in the glide and rests on the pad (-15) with the clamps held, thrust off, at the end', (() => { let slotAt = null; for (let ms = 0; ms <= 10000; ms += 50) { const f = fr(ms); if (slotAt === null && f.x <= -7.2) slotAt = ms; } const e = fr(10000); return slotAt > 2400 && slotAt < 5400 && Math.abs(e.x + 15) < 1e-6 && e.clamp === 0 && e.thrust === 0; })(), JSON.stringify(fr(10000)));
check('the ship only ever goes in (x never rises), the clamps only close, and nothing is ever NaN', (() => { let last = null; for (let ms = 0; ms <= 10000; ms += 25) { const f = fr(ms); if (last && (f.x > last.x + 1e-9 || f.clamp > last.clamp + 1e-9)) return false; if (![f.x, f.z, f.thrust, f.wake, f.cam.theta, f.cam.phi, f.cam.T[0]].every(Number.isFinite)) return false; last = f; } return true; })());
check('ONE line (Troy, 2 Dec 2026: the docking speech was too much), inside the landing, filled in (no { left over), said by the tower', calls.length === 1 && calls.every((c, i) => c.at >= 0 && c.at < plan.total && (!i || c.at > calls[i - 1].at) && !/[{}]/.test(c.text) && c.text.startsWith(vars.tower)), JSON.stringify(calls));
check('the line is short (under 40 characters)', calls[0].text.length < 40, calls[0].text);
g.run(`UI_TEXT['walk.land.tower'] = 'Deck boss'; UI_TEXT['walk.land.call'] = 'Ace';`);
check('rename the tower and the call in the content and the lines follow (no name is in the code)', J(`walkLandCalls(walkLandVars(null, null))[0].text`) === 'Deck boss: Cleared in, Ace.', J(`walkLandCalls(walkLandVars(null, null))[0].text`));
const src = readFileSync(new URL('../src/walkland.js', import.meta.url), 'utf8') + readFileSync(new URL('../src/walklanding.js', import.meta.url), 'utf8');
check('neither file has a pilot, the tower, the cruiser or the call written into it', !/Wedge|Kara|Apollo|Hale|Noor|Pim|Flight control|Welcome home/.test(src));
check('the same mission always lands on the same pad, and the pads are spread', J('walkLandPad(1, 0)') === J('walkLandPad(1, 0)') && new Set([0, 1, 2, 3, 4, 5].map(m => J(`walkLandPad(1, ${m})`))).size >= 3);

// ---- what the ready room is told
const react = (hp, lost, kills) => J(`(() => { const C = campNew(1, [], { seed: 3 }); C.carrier.hp = C.carrier.maxHp * ${hp}; C.lostShips = ${lost}; C.kills = ${kills}; C.t = 192000; return walkLandReaction(C); })()`);
check('a win with the hull whole and no ship lost is clean', react(1, 0, 12).mood === 'clean' && react(1, 0, 12).kills === 12 && react(1, 0, 12).seconds === 192);
check('a win with ships lost is "losses"', react(0.8, 2, 12).mood === 'losses' && react(0.8, 2, 12).lost === 2);
check('a win with the hull under the line is "close", whatever else (close comes first)', react(0.2, 0, 12).mood === 'close' && react(0.2, 3, 12).mood === 'close' && react(0.2, 0, 12).hullPct === 20);
check('the line is the tune: just above it is not close', react(0.36, 0, 3).mood === 'clean' && react(0.34, 0, 3).mood === 'close');
check('no battle says clean and does not throw', J('walkLandReaction(null)').mood === 'clean' && J('walkLandReaction({})').mood === 'clean');

// ---- the spine's shape
check('the landing is registered with the spine as the real scene, not the stub', J("!!WALKIN.scenes.landing && WALKIN.scenes.landing.stub !== true && typeof WALKIN.scenes.landing.enter === 'function' && typeof WALKIN.scenes.landing.update === 'function' && typeof WALKIN.scenes.landing.done === 'function'"));
check('it is done at the end of its time and not before', J(`(() => { const s = WALKIN.scenes.landing; return s.done({ t: 9999 }) === false && s.done({ t: ${plan.total} }) === true; })()`));
check('a win walks landing, ready room, briefing, launch (the spine\'s order)', J("walkNew('won', {}).steps.join()") === 'landing,readyroom,briefing,launch');
check('the won walk carries the reaction to the ready room in its ctx', J("walkNew('won', { reaction: { mood: 'close' } }).ctx.reaction.mood") === 'close');

check('the landing takes how the win went from the battle in the walk\'s ctx (ctx.camp) and puts it in ctx.reaction, for the ready room\'s pilot', J(`(() => { const C = campNew(1, [], { seed: 3 }); C.carrier.hp = C.carrier.maxHp * 0.2; const w = walkNew('won', { level: 1, mission: 1, camp: C }); walkTick(w, { title() {}, say() {}, reset() {} }, 100); return w.ctx.reaction && w.ctx.reaction.mood; })()`) === 'close');

g.run(`walkinSet(true)`);
const chips = on => { g.run(`walkinSet(${on})`); return g.run(`JSON.stringify(scrWonModel(campNew(1, [], { seed: 3 }), null, { sc: { score: 1, bonuses: [] }, title: 'T', mdone: false }))`); };
check('the mission-complete card says one thing when the walk is on: Enter, Home (both keys go home through the landing); off it says Briefing and Ready room as ever', (() => { const on = chips(true), off = chips(false); return on.includes('Home') && !on.includes('BRIEFING') && !/Ready room/i.test(on) && /Briefing/i.test(off) && /Ready room/i.test(off); })());
g.run(`walkinSet(null)`);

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
