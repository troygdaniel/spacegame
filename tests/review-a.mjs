// smoke: the review fixes of 26 Dec 2026 (docs/night/review-a-26dec.md): one section an item, A1 the right words in the lean 1.1's first fight
// Run: node tests/review-a.mjs   (exit code 1 on a failed check)
import { nodeGame, NODEGAME_PAGE } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(detail).slice(0, 700) + ')' : ''}`); } };
const mkJ = g => e => JSON.parse(g.run(`(() => { try { return JSON.stringify((${e})); } catch (x) { return JSON.stringify('THROWS ' + x.message); } })()`));
const page = (more = {}) => nodeGame(Object.assign({}, NODEGAME_PAGE, { store: new Map(), quickroad: 'table', m11lean: 'table', duel: 'table' }, more));
const LANE = "location = { search: '?lab=1&preview=1', pathname: '/play/index.html' }; CAMP.cockpit.fleetq = 1; campFleetQInstall(false); campWeInstall(false);";   // the lane page's own, as tests/duel.mjs sets it
const NEW = LANE + ' window.C = campNew(1, [], { seed: 1, found: [], rank: 0, power: campPowerLoad(), pace: CAMP.pace.start, credits: 0 }); campCockpitStartPilot(C);';

console.log('A1. the right words in the first fight');
{
  const g = page(), J = mkJ(g); g.run(NEW);
  const amb = J('(() => { for (let i = 0; i < 60 * 200 && !(C.m1.dep && C.m1.dep.raidAt != null); i++) { campStep(C, 1 / 60); C.events.length = 0; } const sc = C.m1.table.scenes.find(s => s.id === "ambush"), a = m1duelSceneLines(C, sc) || sc.lines; return { row: !!C.m1.duelRow, lines: a.map(l => l.who + ": " + l.text), foes: C.ships.filter(u => u.team === "alien" && u.hp > 0).map(u => u.kind + (u.boat ? "B" : "")) }; })()');
  check('the lean 1.1 with the duel: three skiffs, and the scene has three lines that say nothing of boats or a formation', amb.row && amb.foes.join() === 'skiff,skiff,skiff' && amb.lines.length === 3 && !amb.lines.some(t => /boat|formation|torpedo/i.test(t)) && /Three fighters/.test(amb.lines[0]), JSON.stringify(amb));
  check('the bonus: no "No torpedo hits" (none is fired); "No ships lost" in its place, with the game\'s own words', J('[!C.L.bonus.some(b => b.type === "torpedoes"), C.L.bonus.some(b => b.id === "wing" && b.type === "lost" && b.n === 0), C.L.bonus.length === 3, scrBonusText({ type: "lost", n: 0 }) === "No ships lost"]').every(Boolean), J('C.L.bonus'));
  check('the briefings: the walkthrough, the ship\'s note and the walk-in beat do not say torpedo boats; the Expect list is three skiffs', J('(() => { const w = campBriefWalk(1, 0).steps.join(" "), nt = campBriefNote(1, 0, 1), r = campMissionRow(1, 0), e = campBriefEnemies(1, 0); return [!/torpedo/i.test(w), /Three fighters/.test(w), !/torpedo/i.test(nt), /three fighters/.test(nt), r.waves.find(x => x.ambush).ships.skiff === 3 && !r.waves.find(x => x.ambush).ships.tboat, !r.bonus.some(b => b.type === "torpedoes"), !/tboat/i.test(JSON.stringify(e)), e.line === "Expect 3 pirate skiffs."]; })()').every(Boolean), JSON.stringify(J('[campBriefWalk(1, 0).steps, campBriefNote(1, 0, 1), campBriefEnemies(1, 0)]')));
  check('the shipped tables are not written', J('[M1FLOW.scenes.find(s => s.id === "ambush").lines.length === 4, CAMP.levels[1].missions[0].bonus.some(b => b.id === "torp"), UI_TEXT["camp.bf.1.1.w2"].indexOf("torpedo boats") > 0]').every(Boolean));
  check('off (?rightwords=0, or the switch): every word as it was', J('(() => { CAMP.flags.rightwords = false; const sc = C.m1.table.scenes.find(s => s.id === "ambush"); const r = [m1duelSceneLines(C, sc) === null, /torpedo boats/.test(campBriefWalk(1, 0).steps.join(" ")), campMissionRow(1, 0).bonus.some(b => b.type === "torpedoes")]; CAMP.flags.rightwords = true; const was = location; location = { search: "?rightwords=0" }; r.push(!rvwordsOn()); location = was; return r; })()').every(Boolean));
  const g2 = nodeGame(Object.assign({}, NODEGAME_PAGE, { store: new Map(), duel: 'table' })), J2 = mkJ(g2);
  check('without the lean 1.1 (the duel alone) nothing is changed: the briefing and the bonus are the old ones', J2('[!rvwordsDuel11(), /torpedo boats/.test(campBriefWalk(1, 0).steps.join(" ")), campMissionRow(1, 0).bonus.some(b => b.type === "torpedoes")]').every(Boolean));
  check('the fire key is not called turrets on the Controls tab, the briefing\'s key list or the H page', J('[UI_TEXT["scr.ctl.campaign.1"] === "Fire", !/turret/i.test(UI_TEXT["camp.bf.key.fire"]), !/turret/i.test(CONTROLS.find(c => c.id === "campaign").rows[1].t)]').every(Boolean));
}

console.log(failed ? `\n${failed} of ${n} FAILED` : `\nall ${n} ok`);
process.exit(failed ? 1 : 0);
