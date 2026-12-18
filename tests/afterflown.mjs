// smoke: the ready room offers the mission AFTER THE ONE JUST FLOWN (Troy, 18 Dec 2026; src/camphub.js campHubAfterFlown): flew 1.1 again with 1.1 to 1.3 done: 1.2, not the furthest 2.1; a first time through, a page opened cold, coming in from the title: the save's own next, as ever (plain Node, no Chrome)
// Troy, after flying the first mission from a save that was further on: "took me to a future mission". Run: node tests/afterflown.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(detail).slice(0, 900) + ')' : ''}`); } };
const src = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
function mk(opts) {
  const g = nodeGame(opts);
  g.run(`{ window.__sc = { score: 2400, hullLeft: 590, shipsLost: 0, t: 100, bonuses: [{ id: 'a', ok: true }, { id: 'b', ok: true }] };
    window.__save = (level, mission, ...ids) => { const P = campProgressNew(); ids.forEach(id => { P.results[id] = { score: 2400, bonuses: ['a', 'b'], t: 100, hull: 500, lost: 0, tries: 1 }; }); P.level = level; P.mission = mission; P.levelDone = 0; campFlownClear(); return P; };
    window.__look = P => { const H = campHubNew(P), t = campHubTarget(P, H), L = campHubLaunch(P, H), nx = campHubNext(P), W = wroomBoard(P), sel = campHubSelectable(P)[H.cur]; return { af: campHubAfterFlown(P), target: (t.level) + '.' + (t.i + 1), replay: L.replay, launch: L.level + '.' + (L.mission + 1), save: nx.level + '.' + (nx.i + 1), cur: sel ? sel.level + '.' + sel.n : '', wall: W.rows.filter(r => r.state === 'next').map(r => r.id).join(), wallLevel: W.level }; }; }`);
  const P = e => JSON.parse(g.run(`{ JSON.stringify((() => { ${e} })()) ?? 'null' }`));
  return { g, P };
}
// the old missions, no story: the rule alone
const A = mk({ storyfix: 'table' });
A.g.run(`{ CAMP.flags.m1story = false; CAMP.flags.m2story = false; }`);
console.log('A. the rule (the story\'s board off: every mission is a mission in order)');
{ const r = A.P(`const P = __save(2, 0, '1.1', '1.2', '1.3'); const cold = __look(P); campReplayDone(P, 1, 0, __sc); const a = __look(P); campReplayDone(P, 1, 1, __sc); const b = __look(P); campReplayDone(P, 1, 2, __sc); const c = __look(P); return { cold, a, b, c, lvl: [P.level, P.mission] };`);
  check('1 the page opened cold (no mission just flown): the furthest, as today', r.cold.af === null && r.cold.launch === '2.1' && r.cold.replay === false && r.cold.cur === '2.1', JSON.stringify(r.cold));
  check('2 just flew 1.1 with 1.1 to 1.3 done: the room offers 1.2 (Space and Enter fly it, as a replay; the cursor and the wall are on it)', r.a.launch === '1.2' && r.a.replay === true && r.a.cur === '1.2' && r.a.wall === '1.2' && r.a.wallLevel === 1, JSON.stringify(r.a));
  check('3 just flew 1.2: 1.3', r.b.launch === '1.3' && r.b.replay === true && r.b.wall === '1.3', JSON.stringify(r.b));
  check('4 just flew 1.3: 2.1, the save\'s own next (no pick: it is the road, not a replay)', r.c.af === null && r.c.launch === '2.1' && r.c.replay === false && r.c.wall === '2.1' && r.c.wallLevel === 2, JSON.stringify(r.c));
  check('5 the save did not move for any of it, and the furthest mission is still on the list (X on the board goes back to it)', r.lvl.join() === '2,0' && r.a.save === '2.1' && A.P(`const P = __save(2, 0, '1.1', '1.2', '1.3'); campReplayDone(P, 1, 0, __sc); const H = campHubNew(P); H.open = 'board'; H.row = H.rows.indexOf('board'); const k = campHubKey(H, P, 'KeyX', {}); const L = campHubLaunch(P, H); return [campHubSelectable(P).some(r => r.state === 'next' && r.level === 2), k.used, L.level + '.' + (L.mission + 1), L.replay];`).join() === 'true,true,2.1,false'); }
{ const r = A.P(`const P = __save(1, 0); campMissionDone(P, 1, 0, __sc); const a = __look(P); campMissionDone(P, 1, 1, __sc); const b = __look(P); return { a, b };`);
  check('6 a fresh save, 1.1 just won: 1.2, the road (nothing changes the first time through); then 1.3', r.a.af === null && r.a.launch === '1.2' && r.a.replay === false && r.b.af === null && r.b.launch === '1.3' && r.b.replay === false, JSON.stringify(r)); }
{ const r = A.P(`const P = __save(1, 2, '1.1', '1.2'); campReplayDone(P, 1, 0, __sc); const a = __look(P); campReplayDone(P, 1, 1, __sc); const b = __look(P); return { a, b };`);
  check('7 1.3 is next, 1.1 flown again: 1.2; 1.2 flown again: 1.3, the road', r.a.launch === '1.2' && r.a.replay === true && r.b.af === null && r.b.launch === '1.3' && r.b.replay === false, JSON.stringify(r)); }
check('8 coming in from the title forgets the mission flown (the board there is the save\'s); a dock\'s room has no pick; the switch off (?storyfix=0): the save\'s own next', /function campaignStart\(s, level\) \{ if \(typeof campFlownClear === 'function'\) campFlownClear\(\);/.test(src('src/campaignscene.js'))
  && A.P(`const P = __save(2, 0, '1.1', '1.2', '1.3'); campReplayDone(P, 1, 0, __sc); const d = campHubNew(P, { rows: ['board'] }).pick; const keep = location; location = { search: '?storyfix=0' }; let off; try { off = __look(P); } finally { location = keep; } return [d === null, off.launch, off.replay];`).join() === 'true,2.1,false');

console.log('B. with the new story (1.1 and 1.2 are the story so far; 1.3 and 2.1 are older missions)');
const B = mk({ storyfix: 'table', m1story: 'table' });
B.g.run(`{ CAMP.flags.m1story = true; CAMP.flags.m2story = true; }`);
{ const st = B.P(`return [storyfixBoardOn(), storyfixStory().join(), typeof m3storyOn === 'function' && m3storyOn()];`);
  const r = B.P(`const P = __save(2, 0, '1.1', '1.2', '1.3'); campReplayDone(P, 1, 0, __sc); const a = __look(P); a.wallIds = wroomBoard(P).rows.map(r => r.id + ':' + r.state).join(); campReplayDone(P, 1, 1, __sc); const b = __look(P); return { a, b };`);
  check('9 just flew 1.1 (1.1 to 1.3 done, 2.1 next): 1.2, The Envoy; the wall is the story\'s row with 1.2 marked next', st[0] === true && r.a.launch === '1.2' && r.a.replay === true && /(^|,)(1\.2|2):next/.test(r.a.wallIds), JSON.stringify([st, r.a]));
  if (/^1\.1,1\.2$/.test(st[1])) check('10 just flew 1.2, the story\'s last so far: the room is NOT moved on to the older 1.3; it stays as the save says (the card says the story so far ends here)', r.b.af === null && r.b.launch === '2.1' && r.b.replay === false, JSON.stringify(r.b));
  else check('10 (the story is joined past 1.2 on this page: ' + st[1] + ') just flew 1.2: the story\'s next', r.b.launch === '1.3', JSON.stringify(r.b)); }

console.log(failed ? `\nAFTERFLOWN FAIL: ${failed} of ${n} checks failed` : `\nall ${n} checks passed`);
process.exit(failed ? 1 : 0);
