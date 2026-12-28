// smoke: One next mission (src/feat_onenext.js): the switch, its row on the N panel, its words, the address word, and off in a suite that does not ask for it
// Made by tools/new-feature.mjs. Add the feature's own checks below; keep them about what the game DOES (call the functions), not about how the source is written.
// Run: node tests/feat-onenext.mjs   (exit code 1 on a failed check)
import { nodeGame } from './nodegame.mjs';

let failed = 0;
const check = (name, cond, detail = '') => { if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 300) + ')' : ''}`); } };
const g = nodeGame({ onenext: 'table' }), J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));

check('the switch is in the table with its default', J('CAMP.flags.onenext') === true);
check('the N panel has its row, in its group, with its words', J("(campTuneRow('onenext') || {}).group") === 'view' && J("uiText('camp.ui.tune.row.onenext')") === 'One next mission' && J("campTuneDefault('onenext')") === true);
check('the address turns it off and on, whatever the table says', (() => { g.run("location = { search: '?onenext=0' }"); const a = J("campFeatureOn('onenext')"); g.run("location = { search: '?onenext=1' }"); const b = J("campFeatureOn('onenext')"); g.run("location = { search: '' }"); return a === false && b === true; })());
check('a suite that does not ask for it has it off', nodeGame().run('CAMP.flags.onenext') === false);
check('nothing was said on the error console', g.errors.length === 0, g.errors.join(' | '));

// ---------- the two rules (Troy, 27 Dec 2026). A page on the play link, where level 1 has the story's five missions; a save is written as the game writes it, then loaded by the game ----------
const LINK = '?preview=1&intro=1';
const PAGE = `
  location = { search: '__LINK__', pathname: '/x' }; campMissions(1);
  window.__res = s => ({ score: s, bonuses: [], t: 100, hull: 300, lost: 0, tries: 1 });
  window.__put = o => localStorage.setItem(CAMP.store, JSON.stringify(Object.assign({ level: 1, mission: 0, levelDone: 0, techs: [], found: [], ore: 600, credits: 0, bonus: { fighters: 0 }, results: {}, revealed: false }, o)));
  window.__words = n => (!n ? [] : n.k === 'text' ? [n.text] : (n.kids || []).flatMap(__words));
  window.__tiles = n => (!n ? [] : n.k === 'tile' ? [__words(n).join(' / ')] : (n.kids || []).flatMap(__tiles));
  window.__see = hand => { const P = campProgressLoad(), H = campHubNew(P, {}); if (hand) hand(H, P); const t = campHubTarget(P, H), ready = __words(scrReadyModel(P, H, { room: true })); H.open = 'board';
    return { at: [P.level, P.mission, P.levelDone], target: t, card: ready.find(w => / mission \\d+ of /.test(w)), title: campHubBrief(P, t.level, t.i).title,
      head: __words(scrBriefModel(P, { t, brief: campHubBrief(P, t.level, t.i), moments: [] }))[0], wall: wroomBoard(P).rows.map(r => r.n + ' ' + r.state).join(' | '),
      list: __tiles(scrHubPickModel(P, H, {})).slice(0, 6), board: campHubBoard(P).filter(r => !r.head).map(r => r.level + '.' + r.n + ' ' + r.state).join(' | '), kept: [Object.keys(P.results).join(), P.ore, P.credits, P.techs.join()] }; };
`;
const page = (link, store) => { const q = nodeGame({ onenext: 'table', m1story: 'table', storyfix: 'table', walkin: 'table', store: store || new Map() }); q.run(PAGE.replace('__LINK__', link)); q.P = e => JSON.parse(q.run(`JSON.stringify((() => { ${e} })()) ?? 'null'`)); return q; };
const TROY = `__put({ level: 2, mission: 0, ore: 450, credits: 120, results: { '1.1': __res(2550), '1.2': __res(0), '1.3': __res(0) } });`;

// A. the save stands on the first mission never flown
{
  const q = page(LINK); q.P(TROY + ' return 1;'); const v = q.P('return __see()');
  check('A the play link\'s level 1 has five missions (the story joined on)', q.P('return campMissions(1).length') === 5);
  check('A a save at level 2 with 1.1 to 1.3 flown, and 1.4 and 1.5 joined on under it, loads standing on 1.4', JSON.stringify(v.at) === '[1,3,0]', JSON.stringify(v.at));
  check('A nothing is taken away: the three results, the ore and the credits are as saved', v.kept[0] === '1.1,1.2,1.3' && v.kept[1] === 450 && v.kept[2] === 120, JSON.stringify(v.kept));
  check('A the board has no skipped mission: 1.1 to 1.3 done, 1.4 next, everything after it later', v.board === '1.1 done | 1.2 done | 1.3 done | 1.4 next | 1.5 later | 2.1 later | 2.2 later | 2.3 later | 3.1 later | 3.2 later | 3.3 later', v.board);
  check('A what the room opens is 1.4, The Hidden Moon, as the road (not a replay), and the card says Next · mission 4 of 11', v.target.level === 1 && v.target.i === 3 && v.target.replay === false && v.title === 'The Hidden Moon' && v.card === 'Next · mission 4 of 11', JSON.stringify([v.target, v.card]));
  q.P(`__put({ level: 1, mission: 0, levelDone: 1, results: { '1.1': __res(900), '1.2': __res(800), '1.3': __res(700) } }); return 1;`); const w = q.P('return __see()');
  check('A a level won when it had three missions (the story and the pick still waiting) stands on 1.4 now, not on the level\'s new last mission', JSON.stringify(w.at) === '[1,3,0]' && w.target.i === 3, JSON.stringify(w.at));
  q.P(`__put({ level: 2, mission: 1, results: { '2.1': __res(500) } }); return 1;`); const k = q.P('return __see()');
  check('A a level skipped with the tune kit: the save stands on 1.1, and 2.1, flown, is still on the board to fly again', JSON.stringify(k.at) === '[1,0,0]' && /^1\.1 next/.test(k.board) && / 2\.1 done /.test(k.board), k.board);
  q.P(`__put({ level: 1, mission: 2, results: { '1.1': __res(900), '1.2': __res(800) } }); return 1;`); const f = q.P('return __see()');
  check('A a save with nothing unflown behind it is not touched: 1.1 and 1.2 flown, 1.3 is next', JSON.stringify(f.at) === '[1,2,0]' && f.target.i === 2 && f.target.replay === false && f.card === 'Next · mission 3 of 11', JSON.stringify([f.at, f.card]));
  q.P(`__put({ level: 1, mission: 4, results: { '1.1': __res(9), '1.2': __res(8), '1.3': __res(7), '1.4': __res(6), '1.5': __res(5) } }); return 1;`);
  check('A the story flown to its end stays on its last mission (src/storyjoin.js), as before', JSON.stringify(q.P('return __see()').at) === '[1,4,0]');
  check('A the rule by itself: it says whether it moved the save', q.P(`const a = { level: 2, mission: 0, levelDone: 0, results: { '1.1': __res(1) } }, b = { level: 1, mission: 1, levelDone: 0, results: { '1.1': __res(1) } }; return [campProgressFirst(a), a.level, a.mission, campProgressFirst(b), b.level, b.mission];`).join() === 'true,1,1,false,1,1');
  check('A no error on the console', q.errors.length === 0, q.errors.join(' | '));
  const off = page(LINK + '&onenext=0'); off.P(TROY + ' return 1;'); const o = off.P('return __see()');
  check('A ?onenext=0: the save as it stood (level 2, 1.4 and 1.5 skipped behind it)', JSON.stringify(o.at) === '[2,0,0]' && /1\.4 passed \| 1\.5 passed \| 2\.1 next/.test(o.board), JSON.stringify([o.at, o.board]));
}
// B. one NEXT on every screen
{
  const q = page(LINK); q.P(TROY + ' return 1;');
  const cold = q.P('return __see()');
  check('B opened cold: one Next on the list, on The Hidden Moon; nothing says Skipped or Not flown', cold.list.filter(t => / Next( |$)/.test(t)).join() === 'The Hidden Moon / Next / ESCORT' && !cold.list.some(t => /Skipped|Not flown/.test(t)), JSON.stringify(cold.list));
  check('B opened cold: the wall\'s lit tile is that mission', cold.wall.split(' | ').filter(r => / next$/.test(r)).join() === '4 next', cold.wall);
  q.P('campFlownSet(1, 1); return 1;'); // 1.2 has just been flown again (src/campaign.js campReplayDone and campMissionDone say so)
  const v = q.P('return __see()');
  check('B after 1.2 is flown the room opens 1.3, Poor Noor; the save has not moved', v.target.level === 1 && v.target.i === 2 && v.title === 'Poor Noor' && JSON.stringify(v.at) === '[1,3,0]', JSON.stringify([v.target, v.at]));
  check('B it is the room\'s offer: flown as a replay is (the save stays, the best score is kept), and marked so', v.target.replay === true && v.target.offer === true);
  check('B the room\'s card calls it Next · mission 3 of 11, not Replay', v.card === 'Next · mission 3 of 11', v.card);
  check('B the briefing\'s heading is Mission 3, not Replay', /^Mission 3 · /.test(v.head) && !/Replay/i.test(v.head), v.head);
  check('B the wall lights that tile and no other', v.wall === '1 done | 2 done | 3 next', v.wall);
  check('B the list has ONE Next, on Poor Noor, with its score; The Hidden Moon says Not flown', v.list.filter(t => / Next( |$)/.test(t)).join() === 'Poor Noor / Next / 0 / ESCORT' && v.list.indexOf('The Hidden Moon / Not flown / ESCORT') >= 0 && !v.list.some(t => /Replay|Skipped/.test(t)), JSON.stringify(v.list));
  const hand = q.P('return __see((H, P) => { H.cur = 0; H.lit = true; campHubSelect(H, P); })');
  check('B a mission he picks himself is a Replay as before: 1.1 on the card and the list, and Next goes back to the first one never flown', hand.card === 'Replay · mission 1 of 11' && hand.target.offer === undefined && hand.list[0] === 'The Escort / Replay / 2,550 / ESCORT' && hand.list.filter(t => / Next( |$)/.test(t)).join() === 'The Hidden Moon / Next / ESCORT', JSON.stringify([hand.card, hand.list]));
  const back = q.P('return __see(H => { H.pick = null; })');
  check('B with the room\'s pick taken back (X on the list) Next is the first one never flown, on the card and the list alike', back.card === 'Next · mission 4 of 11' && back.target.replay === false && back.list.filter(t => / Next( |$)/.test(t)).join() === 'The Hidden Moon / Next / ESCORT', JSON.stringify([back.card, back.list]));
  const fresh = page(LINK); fresh.P(`__put({ level: 1, mission: 2, results: { '1.1': __res(900), '1.2': __res(800) } }); campFlownSet(1, 1); return 1;`); const n = fresh.P('return __see()');
  check('B a first time through: after 1.2 the room opens 1.3 as the road, Next on the card, the wall and the list, and it is no offer', n.target.i === 2 && n.target.replay === false && n.target.offer === undefined && n.card === 'Next · mission 3 of 11' && n.wall === '1 done | 2 done | 3 next' && n.list.filter(t => / Next( |$)/.test(t)).join() === 'Poor Noor / Next / ESCORT', JSON.stringify([n.target, n.card, n.wall, n.list]));
  check('B no error on the console', q.errors.length === 0 && fresh.errors.length === 0, q.errors.concat(fresh.errors).join(' | '));
  const off = page(LINK + '&onenext=0'); off.P(TROY + ' campFlownSet(1, 1); return 1;'); const o = off.P('return __see()');
  check('B ?onenext=0: the room\'s pick after 1.2 is headed Replay, as it was', o.card === 'Replay · mission 3 of 11' && /^Replay · /.test(o.head) && o.target.offer === undefined, JSON.stringify([o.card, o.head]));
}

console.log(failed ? `\n${failed} failed` : '\nall passed');
process.exit(failed ? 1 : 0);
