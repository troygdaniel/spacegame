// smoke: the missions list opens with nothing chosen (card space-game-m1-polish; Troy, 8 Dec 2026: "mission select: nothing preselected; a click selects, keys still work once used")
// Run: node tests/camphublit.mjs   (exit code 1 on a failed check)
import { nodeGame } from './nodegame.mjs';
import { belt } from './fixtures/campbelt.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 400) + ')' : ''}`); } };
const g = nodeGame(); belt(g, 1); // (the belt as level 1, as tests/campreplay.mjs)
const J = e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`));
g.run(`localStorage.removeItem(CAMP.store);`);
const fresh = () => g.run(`var P = campProgressNew(); P.level = 1; P.mission = 2; P.techs = ['shield']; P.ore = 55; P.bonus = { fighters: 1, escorts: 0 }; P.results = { '1.1': { score: 900, bonuses: ['swift', 'clean'], t: 100, hull: 500, lost: 0, tries: 2, replays: 0 }, '1.2': { score: 640, bonuses: [], t: 90, hull: 300, lost: 1, tries: 1, replays: 0 } };`);
fresh(); g.run(`var HH = campHubNew(P); HH.row = 0;`);
g.run(`campHubKey(HH, P, 'Enter', {});`);
check('Enter on Missions opens the list with nothing lit', J('HH.open') === 'board' && J('HH.lit') === false);
check('a first Up or Down only lights the mission the cursor was on (nothing moves, nothing opens)', (() => { const c = J('HH.cur'); g.run(`campHubKey(HH, P, 'ArrowDown', {});`); return J('HH.lit') === true && J('HH.cur') === c && J('HH.open') === 'board' && J('HH.pick') === null; })());
check('then the keys work as ever (Down moves the cursor)', (() => { g.run(`HH.cur = 0; campHubKey(HH, P, 'ArrowDown', {});`); return J('HH.cur') === 1; })());
g.run(`HH.open = ''; campHubKey(HH, P, 'Enter', {});`);
check('closing and opening again starts unlit again', J('HH.lit') === false);
check('a first Enter only lights; the second picks and opens the briefing', (() => { const a = J(`campHubKey(HH, P, 'Enter', {})`); const second = J(`campHubKey(HH, P, 'Enter', {})`); return a.action === '' && J('HH.lit') === true && second.action === 'brief'; })());
g.run(`HH.open = ''; HH.pick = null; campHubKey(HH, P, 'Enter', {});`);
check('a first click lights the mission clicked and opens nothing', (() => { g.run('HH.cur = 2'); const r = J(`campHubClickMission(HH, P, 0)`); return r.used && r.moved && !r.action && J('HH.cur') === 0 && J('HH.lit') === true && J('HH.pick') === null; })());
check('a second click on it is Enter (picks the replay and opens its briefing)', J(`campHubClickMission(HH, P, 0)`).action === 'brief');
check('the screens draw no lit tile while nothing is chosen: the new look (src/scrhub.js) and the old list (src/camphubscene.js) read H.lit', g.run('scrHubPickModel.toString().includes("H.lit === false")') === true && g.run('CampHub.prototype.pageBoard.toString().includes("H.lit !== false")') === true);
console.log(failed ? `failed: ${failed} of ${n}` : 'all checks passed'); process.exit(failed ? 1 : 0);
