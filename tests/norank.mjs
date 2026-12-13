// smoke: no rank on the screen (play lane only, src/norank.js): the switch; the debrief has no rank ring or rank line; the ready room has no Rank row, chip or page; the briefing has no Rank line; three sentences are read without the rank; the points, the ladder underneath and the saves are unchanged; with ?norank=0 every screen is as it was
// Card space-game-play-tweaks-13dec (Troy, 13 Dec 2026: "this is a private ship.. runs its own jobs.. like the millennium falcon or firefly", "that ranking from before... remove it").
// Run: node tests/norank.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(detail).slice(0, 900) + ')' : ''}`); } };
const g = nodeGame({ norank: 'table' });
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));
const P = e => J(`(() => { ${e} })()`);
const src = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
g.run(`
  CAMP.flags.screens = true;
  window.__texts = n => { const out = []; (function w(x) { if (!x) return; if (x.k === 'text') out.push(String(x.text)); (x.kids || []).forEach(w); })(n); return out; };
  window.__rings = n => { let c = 0; (function w(x) { if (!x) return; if (x.k === 'ring') c++; (x.kids || []).forEach(w); })(n); return c; };
  window.__P = (pts, extra) => Object.assign(campProgressNew(), { results: pts > 0 ? { '1.1': { score: pts, bonuses: [], t: 100, hull: 500, lost: 0, tries: 1, rank: 1 } } : {} }, extra || {});
  window.__wonM = PP => { const C = campNew(1, [], { seed: 5, mission: 0 }); C.t = 61000; return scrWonModel(C, PP, { sc: campScore(C), title: 'x' }); };
  window.__off = f => { const keep = location; location = { search: '?norank=0' }; try { return f(); } finally { location = keep; } };
`);
const RANKY = /rank|promot|standing|cadet|ensign|lieutenant|captain|commodore|undefined/i;

console.log('A. the switch');
check('ON in the play lane\'s table; the address wins both ways; a node test that does not ask for it starts with it off', /\n    norank: true, /.test(src('src/campaign.js')) && J('norankOn()') === true && J('__off(norankOn)') === false && P(`const keep = location, r = []; CAMP.flags.norank = false; r.push(norankOn()); location = { search: '?x=1&norank=1' }; r.push(norankOn()); location = keep; CAMP.flags.norank = true; return r;`).join() === 'false,true' && JSON.parse(nodeGame().run('JSON.stringify(norankOn())')) === false);
check('the page loads the file after the admiral\'s', /<script src="src\/halerank\.js"><\/script>\n<script src="src\/norank\.js"><\/script>/.test(src('index.html')));

console.log('B. the debrief');
const up = J(`__texts(__wonM(__P(1200, { promo: { from: 0, to: 1 } })))`), flat = J(`__texts(__wonM(__P(1200)))`);
check('the won card has no rank ring and no word of a rank, a promotion or a standing, promoted or not', J(`__rings(__wonM(__P(1200, { promo: { from: 0, to: 1 } })))`) === 0 && J(`__rings(__wonM(__P(1200)))`) === 0 && !up.concat(flat).some(t => RANKY.test(t)), JSON.stringify(up));
check('the score at its top and the other numbers are as they were: the same texts as with ?norank=0 less the ring\'s', (() => { const o = J(`__off(() => __texts(__wonM(__P(1200))))`); return J(`__off(() => __rings(__wonM(__P(1200))))`) === 1 && flat.every(t => o.indexOf(t) >= 0) && o.filter(t => flat.indexOf(t) < 0).join('|') === 'Wing standing|2 of 6'; })(), JSON.stringify(flat));
check('the classic card pushes no rank line (the scene asks the switch before campRankLine), and the tuned run\'s line is read without the rank', /typeof campRankLine === 'function' && !\(typeof norankOn === 'function' && norankOn\(\)\)/.test(src('src/campaignscene.js')) && J(`uiText(norankWord('camp.ui.tune.notkept'))`) === 'Tuned run: the score is not kept.' && J(`__off(() => uiText(norankWord('camp.ui.tune.notkept')))`) === 'Tuned run: the score and the rank are not kept.');

console.log('C. the ready room');
check('the room\'s rows are Missions, Refit and Launch: no Rank row; with ?norank=0 the four', J(`campHubNew(__P(1200)).rows`).join() === 'board,refit,launch' && J(`campHubRows(__P(1200)).map(r => r.id + r.n)`).join() === 'board1,refit2,launch3' && J(`__off(() => campHubNew(__P(1200)).rows)`).join() === 'board,refit,rank,launch' && J(`campHubNew(__P(1200), { rows: ['board', 'rank', 'launch'] }).rows`).join() === 'board,launch');
check('a dock\'s rows are its own, untouched', J(`campHubNew(__P(1200), { rows: CAMP_DOCK.rows }).rows`).join() === J('CAMP_DOCK.rows').join());
const ready = J(`(() => { const PP = __P(1200), H = campHubNew(PP); return __texts(scrReadyModel(PP, H, {})); })()`), ready0 = J(`__off(() => { const PP = __P(1200), H = campHubNew(PP); return __texts(scrReadyModel(PP, H, {})); })`);
check('the room\'s card has the Missions and Refit chips and no Rank chip or rank\'s name; off, it has Rank', ready.indexOf('Missions') >= 0 && ready.indexOf('Refit') >= 0 && !ready.some(t => RANKY.test(t)) && ready0.indexOf('Rank') >= 0, JSON.stringify(ready));
check('the keys go round the two chips and up to the card; digit 3 is the card (Launch), and nothing opens a Rank page', P(`const PP = __P(1200), H = campHubNew(PP), r = []; campHubKey(H, PP, 'ArrowRight', {}); r.push(H.rows[H.row]); campHubKey(H, PP, 'ArrowRight', {}); r.push(H.rows[H.row]); campHubKey(H, PP, 'Digit3', {}); r.push(H.rows[H.row]); campHubKey(H, PP, 'Digit4', {}); r.push(H.rows[H.row], H.open); return r;`).join() === 'refit,board,launch,launch,');
check('the old mission list\'s rows do not end in a rank\'s name; off, they do', P(`const PP = __P(1200); return campHubBoard(PP).filter(r => r.rank).length;`) === 0 && P(`const PP = __P(1200); return __off(() => campHubBoard(PP).filter(r => r.rank).map(r => r.rank));`).join() === 'Ensign');
const keys = J(`(() => { const m = scrKeysModel([], 'ready'); return m.groups.map(g => g.rows.map(r => [r.t, r.chips.length])); })()`), keys0 = J(`__off(() => { const m = scrKeysModel([], 'ready'); return m.groups.map(g => g.rows.map(r => [r.t, r.chips.length])); })`);
check('the keys page of the room says Choose Missions or Refit and shows two digit chips; off, the old line and three', JSON.stringify(keys).indexOf('["Choose Missions or Refit",2]') >= 0 && JSON.stringify(keys).indexOf('["Jump to a chip",2]') >= 0 && !RANKY.test(JSON.stringify(keys)) && JSON.stringify(keys0).indexOf('["Choose Missions, Refit or Rank",2]') >= 0 && JSON.stringify(keys0).indexOf('["Jump to a chip",3]') >= 0, JSON.stringify(keys));

console.log('D. the briefing and Settings');
const rd = J(`campBriefReady(__P(1200), 1, 0)`), rd0 = J(`__off(() => campBriefReady(__P(1200), 1, 0))`);
check('the briefing\'s ready list has no Rank line and no hole: one line fewer than with ?norank=0, the rest the same', !rd.lines.some(t => RANKY.test(t) || !t) && rd0.lines.length === rd.lines.length + 1 && rd0.lines.filter(t => !/^Rank: /.test(t)).join('|') === rd.lines.join('|') && rd0.lines.some(t => t === 'Rank: Ensign'), JSON.stringify(rd.lines));
check('the Settings\' reset hint is read without the rank; off, as it was', J(`uiText(norankWord('scr.sett.r.campaignhint'))`) === 'Missions and score. Long Haul is kept.' && J(`__off(() => uiText(norankWord('scr.sett.r.campaignhint')))`) === 'Missions, score and rank. Long Haul is kept.' && /norankWord\('scr\.sett\.r\.campaignhint'\)/.test(src('src/scrsettings.js')));

console.log('E. nothing underneath changes');
check('the points, the step of the ladder and the wing it gives are the same on and off; a mission still starts with the step\'s stronger pilots', P(`const PP = __P(1200), a = [campPoints(PP), campRank(PP).i, campRankWing(PP).fighters, campBriefReady(PP, 1, 0).wing.fighters], b = __off(() => [campPoints(PP), campRank(PP).i, campRankWing(PP).fighters, campBriefReady(PP, 1, 0).wing.fighters]); const s0 = campNew(1, [], { seed: 5, mission: 0, rank: 0 }).strength, s1 = campNew(1, [], { seed: 5, mission: 0, rank: 1 }).strength; return JSON.stringify(a) === JSON.stringify(b) && a[1] === 1 && s1 === s0 + CAMP.ranks[1].fighters;`));
check('a won mission still keeps its rank in the save\'s result (the save is unchanged)', P(`const PP = campProgressNew(); campMissionDone(PP, 1, 0, { score: 1200, bonuses: [], t: 100, hullLeft: 90, shipsLost: 0 }); return PP.results['1.1'].rank;`) === 1);
check('the three new words are in the file and the table, the same, and shown only; the old words are untouched', (() => { const rows = src('content/text/norank.md').split('\n').map(l => /^\| (nr\.[a-z.]+) \| (.*) \|$/.exec(l)).filter(Boolean); return rows.length === 3 && rows.every(r => J(`UI_TEXT[${JSON.stringify(r[1])}]`) === r[2] && J(`(voicePackFamily(${JSON.stringify(r[1])}) || {}).spoken || null`) === null) && J(`UI_TEXT['camp.ui.rank']`) === 'Rank: {name}   {points} points   next: {next} at {at}' && J(`UI_TEXT['camp.rank.ensign']`) === 'Ensign'; })());
check('the story\'s own words stay: the ship still welcomes the Commander and the admiral\'s plate is still in the table', J(`UI_TEXT['open.airlock.1']`) === 'Welcome aboard, Commander Hale.' && J(`UI_TEXT['scr.adm.plate']`) === 'ADMIRAL HALE  -  YOU');
check('the game was quiet', g.errors.length === 0, g.errors.join(' | '));

console.log(`\n${n - failed} of ${n} checks passed`);
process.exit(failed ? 1 : 0);
