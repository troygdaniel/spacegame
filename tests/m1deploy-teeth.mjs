// smoke: Mission 1 keeps its teeth at the player's pace (src/m1deploy.js m1deployTeeth, switch CAMP.flags.m1teeth; night helper H, 19 Dec 2026): in the page's configuration a player who presses nothing loses to the nine mercenaries once the runner got away, the good player still wins, ?m1teeth=0 is the mission before, and a battle at pace 1 never has the rule
// Run: node tests/m1deploy-teeth.mjs   (exit code 1 on a failed check; about 40 s: five flights of Mission 1 by the bot players of tools/m1deploy-bot.mjs)
import { m1deployPlay } from '../tools/m1deploy-bot.mjs';
import { nodeGame, NODEGAME_PAGE } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(detail).slice(0, 700) + ')' : ''}`); } };
const brief = r => [r.result, r.t, r.frMin, JSON.stringify(r.st)].join(' ');
{
  const idle = m1deployPlay(1, 'careless', { page: true }), off = m1deployPlay(1, 'careless', { page: true, addr: '&m1teeth=0' }), good = m1deployPlay(1, 'good', { page: true }), p1 = m1deployPlay(1, 'careless'), mid = m1deployPlay(3, 'middling', { page: true });
  console.log('   idle: ' + brief(idle) + '\n   off:  ' + brief(off) + '\n   good: ' + brief(good) + '\n   mid:  ' + brief(mid) + '\n   p1:   ' + brief(p1));
  check('1 the page, pressing nothing: the runner gets away, all nine mercenaries come keen (no fight pace), each hit on the transport costs her more, and she is LOST', idle.result === 'lost' && idle.st.run === 'gone' && idle.st.keen === 9 && idle.st.teeth > 0, brief(idle));
  check('2 the page with ?m1teeth=0: the same player wins as he did before the rule (no ship is keen, no hit costs more)', off.result === 'won' && off.st.run === 'gone' && off.st.keen === undefined && off.st.teeth === undefined, brief(off));
  check('3 the page, the good player: he sends Pim, flies the runner down, and wins; with the runner caught the rule never acts', good.result === 'won' && good.st.run === 'caught' && good.st.pim === 'player' && good.st.keen === undefined, brief(good));
  check('4 the page, the middling player (flies and shoots, orders nobody) who catches the runner wins: the rule is about the runner, not about orders', mid.result === 'won' && mid.st.run === 'caught' && mid.st.keen === undefined, brief(mid));
  check('5 a battle at pace 1 (the bots\' old flights, the other suites) never has the rule: nobody keen, nothing added, whatever became of the runner', p1.st.run === 'gone' && p1.st.keen === undefined && p1.st.teeth === undefined, brief(p1));
}
{
  const g = nodeGame(Object.assign({}, NODEGAME_PAGE, { store: new Map() })), J = e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`));
  const v = J(`(() => { location = { search: '?lab=1&preview=1', pathname: '/play/index.html' }; campFleetQInstall(false); campWeInstall(false);
    const mk = pace => { const C = campNew(1, [], pace ? { seed: 1, pace } : { seed: 1 }); campCockpitStartPilot(C); return C; }, a = mk(CAMP.pace.start), b = mk(0), o = { flag: CAMP.flags.m1teeth, start: CAMP.pace.start, on: m1deployTeethOn(a), p1: m1deployTeethOn(b), K: M1DEPLOY.teeth };
    CAMP.flags.m1teeth = false; o.flagOff = m1deployTeethOn(a); CAMP.flags.m1teeth = true; location = { search: '?lab=1&preview=1&m1teeth=0', pathname: '/play/index.html' }; o.addrOff = m1deployTeethOn(a);
    location = { search: '?lab=1&preview=1', pathname: '/play/index.html' };
    // a keen ship is left alone by the fight pace: a mercenary beside a foe keeps its whole pace, its twin slows to CAMP.pace.fight
    const f = a.ships.find(u => u.team === 'earth' && u.kind === 'fighter'), s1 = campSpawn(a, 'skiff', f.x + 300, f.y), s2 = campSpawn(a, 'skiff', f.x - 300, f.y); s1.keen = true; a.fightAt = 0; campFightPace(a); o.fp = [s1.fp || 1, s2.fp]; return o; })()`);
  check('6 the switch: on in the table, for a battle made at the page\'s pace mode only; the table\'s false and ?m1teeth=0 turn it off', v.flag === true && v.start === 'normal' && v.on === true && v.p1 === false && v.flagOff === false && v.addrOff === false && v.K.keen === true && v.K.k === 3, JSON.stringify(v));
  check('7 a keen ship beside a foe keeps its whole pace where its twin flies at the fight pace', v.fp[0] === 1 && Math.abs(v.fp[1] - CAMPFIGHT(g)) < 0.01, JSON.stringify(v.fp));
  check('8 the game was quiet', g.errors.length === 0, g.errors.join(' | '));
}
function CAMPFIGHT(g) { return g.run('CAMP.pace.fight'); }
console.log(failed ? `${failed} of ${n} checks failed` : `all ${n} checks passed`);
process.exit(failed ? 1 : 0);
