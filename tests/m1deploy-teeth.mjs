// smoke: Mission 1 keeps its teeth at the player's pace (src/m1deploy.js m1deployTeeth, switch CAMP.flags.m1teeth; night helper H, 19 Dec 2026): in the page's configuration a player who presses nothing loses to the mercenaries, who come WARNED once the runner got away (keen, and the runner's friends with them: no hidden multiplier on the transport's hits; Troy, 19 Dec 2026), the runner's captions are said once each, the goal panel and the lost card say the runner, the good player still wins, ?m1teeth=0 is the mission before, and a battle at pace 1 never has the rule
// Run: node tests/m1deploy-teeth.mjs   (exit code 1 on a failed check; about 40 s: five flights of Mission 1 by the bot players of tools/m1deploy-bot.mjs)
import { m1deployPlay } from '../tools/m1deploy-bot.mjs';
import { nodeGame, NODEGAME_PAGE } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(detail).slice(0, 700) + ')' : ''}`); } };
const brief = r => [r.result, r.t, r.frMin, JSON.stringify(r.st)].join(' ');
{
  const BEFORE = '&m1close=0&m1groups=0&m1boats=0&m1warn=0&m1minerhit=0';   // the mission before the night changes of 19 Dec 2026 (the fight on one screen, the three groups, the boats that move, the torpedo warning, the miner's call): flights 2 and 4 pin the runner's rule on that mission, so a change of those does not move them
  const PAGE = { page: true, foedog: false }; // (land1221, 21 Dec 2026: the page's flights here are flown with CAMP.flags.foedog OFF. The hostile dogfight went ON in the table on 20 Dec, night change 27, and moved these flights (bisected to 663c6dc9): with it on and the old wave the good player loses seed 1 at 132 s. This suite pins the old wave, the page's own ambush being the duel now, so it flies the old ring steer its numbers were measured with, as tests/nodegame.mjs does for every suite that does not ask. The wave WITH the dogfight, the address ?duel=0, is not measured here.)
  const idle = m1deployPlay(1, 'careless', PAGE), off = m1deployPlay(1, 'careless', Object.assign({}, PAGE, { addr: '&m1teeth=0' + BEFORE })), good = m1deployPlay(1, 'good', PAGE), p1 = m1deployPlay(1, 'careless'), mid = m1deployPlay(3, 'middling', Object.assign({}, PAGE, { addr: BEFORE }));
  console.log('   idle: ' + brief(idle) + '\n   off:  ' + brief(off) + '\n   good: ' + brief(good) + '\n   mid:  ' + brief(mid) + '\n   p1:   ' + brief(p1));
  check('1 the page, pressing nothing: the runner gets away, the eighteen (nine before the three groups, src/m1groups.js) come keen (no fight pace) with his four friends beside them, and she is LOST', idle.result === 'lost' && idle.st.run === 'gone' && idle.st.more === 4 && idle.st.keen === 22 && idle.st.teeth === undefined, brief(idle));
  check('1b the captions of that flight: he bolts (the stake), he is through (the cost), the warned wave (the tell); never the payoff', idle.st.said === 'deprun,depgone,depwarned', idle.st.said);
  check('2 the page with ?m1teeth=0 (the mission before the night changes of 19 Dec): the same player wins as he did before the rule (no ship is keen, no hit costs more)', off.result === 'won' && off.st.run === 'gone' && off.st.keen === undefined && off.st.more === undefined && off.st.said === 'deprun,depgone', brief(off));
  check('3 the page, the good player: he sends Pim, flies the runner down, and wins; with the runner caught the rule never acts', good.result === 'won' && good.st.run === 'caught' && good.st.pim === 'player' && good.st.keen === undefined && good.st.more === undefined && good.st.said === 'deprun,depcaught', brief(good));
  check('4 the page (the mission before the night changes of 19 Dec), the middling player (flies and shoots, orders nobody) who catches the runner wins: the rule is about the runner, not about orders', mid.result === 'won' && mid.st.run === 'caught' && mid.st.keen === undefined, brief(mid));
  check('5 a battle at pace 1 (the bots\' old flights, the other suites) never has the rule: nobody keen, nothing added, whatever became of the runner', p1.st.run === 'gone' && p1.st.keen === undefined && p1.st.more === undefined, brief(p1));
}
{
  const g = nodeGame(Object.assign({}, NODEGAME_PAGE, { store: new Map() })), J = e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`));
  const v = J(`(() => { location = { search: '?lab=1&preview=1', pathname: '/play/index.html' }; campFleetQInstall(false); campWeInstall(false);
    const mk = pace => { const C = campNew(1, [], pace ? { seed: 1, pace } : { seed: 1 }); campCockpitStartPilot(C); return C; }, a = mk(CAMP.pace.start), b = mk(0), o = { flag: CAMP.flags.m1teeth, start: CAMP.pace.start, on: m1deployTeethOn(a), p1: m1deployTeethOn(b), K: M1DEPLOY.teeth };
    CAMP.flags.m1teeth = false; o.flagOff = m1deployTeethOn(a); CAMP.flags.m1teeth = true; location = { search: '?lab=1&preview=1&m1teeth=0', pathname: '/play/index.html' }; o.addrOff = m1deployTeethOn(a);
    location = { search: '?lab=1&preview=1', pathname: '/play/index.html' };
    // a keen ship is left alone by the fight pace: a mercenary beside a foe keeps its whole pace, its twin slows to CAMP.pace.fight
    const f = a.ships.find(u => u.team === 'earth' && u.kind === 'fighter'), s1 = campSpawn(a, 'skiff', f.x + 300, f.y), s2 = campSpawn(a, 'skiff', f.x - 300, f.y); s1.keen = true; a.fightAt = 0; campFightPace(a); o.fp = [s1.fp || 1, s2.fp];
    // the runner in words: the lines, the goal panel while he runs, the lost card when he got away
    o.lines = ['deprun', 'depcaught', 'depgone', 'depwarned'].map(k => M1DEPLOY.lines[k].map(l => l.who + ': ' + l.text).join(' / ')); o.scenes = m1deployTable(a, { scenes: [] }).scenes.filter(s => /^dep(run|caught|gone|warned)$/.test(s.id)).map(s => s.id + (s.noRec ? '' : '!'));
    const D = m1deployState(a), tip = st => { D.run = st ? { id: 'x', st } : null; return [m1deployGoalLine(a), m1deployLoseTip(a, 'convoy'), m1deployLoseTip(a, 'carrier'), campLoseLines(a, 'convoy').slice(-1)[0], (campPageHudHint(a) || {}).text || '']; };
    o.story = m1deployStory(a); a.m1.act = null; a.m1.hail = 'wait'; a.m1cine = null; o.run = tip('run'); o.gone = tip('gone'); o.caught = tip('caught'); o.none = tip(''); return o; })()`);
  check('6 the switch: on in the table, for a battle made at the page\'s pace mode only; the table\'s false and ?m1teeth=0 turn it off', v.flag === true && v.start === 'normal' && v.on === true && v.p1 === false && v.flagOff === false && v.addrOff === false && v.K.keen === true && v.K.k === undefined && JSON.stringify(v.K.more) === '{"cutter":4}', JSON.stringify(v));
  check('7 a keen ship beside a foe keeps its whole pace where its twin flies at the fight pace', v.fp[0] === 1 && Math.abs(v.fp[1] - CAMPFIGHT(g)) < 0.01, JSON.stringify(v.fp));
  const RUN = 'Catch the runner before he warns the others', TIP = 'The runner warned them. Catch him next time: boost, and fly round the rocks.';
  check('9 the four captions are short, in character, and text only (no recording)', v.lines.join(' | ') === "Hale: He's running to warn them. Stop him. | Noor: Runner's down. They won't know we're coming. | Noor: He got through. They'll know exactly where we are. | Hale: They knew where to find us." && v.scenes.join() === 'deprun,depcaught,depgone,depwarned', JSON.stringify([v.lines, v.scenes]));
  check('10 while he runs the goal panel says the stake; not before, not after', v.run[0] === RUN && v.run[4] === RUN && v.gone[0] === '' && v.caught[0] === '' && v.none[0] === '' && v.gone[4] !== RUN, JSON.stringify([v.run, v.gone, v.story]));
  check('11 the lost card: the transport lost after he got away says the runner; caught or no runner, or another loss, keeps its own tip (Guard the transport)', v.gone[1] === TIP && v.gone[3] === TIP && v.gone[2] === '' && v.caught[1] === '' && v.none[1] === '' && /^Guard the transport/.test(v.caught[3]) && /^Guard the transport/.test(v.none[3]) && v.run[1] === '', JSON.stringify([v.gone, v.caught, v.none]));
  check('8 the game was quiet', g.errors.length === 0, g.errors.join(' | '));
}
function CAMPFIGHT(g) { return g.run('CAMP.pace.fight'); }
console.log(failed ? `${failed} of ${n} checks failed` : `all ${n} checks passed`);
process.exit(failed ? 1 : 0);
