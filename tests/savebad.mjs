// smoke: a hand-edited or damaged Campaign save and address: names that are not techs (constructor, __proto__, toString) never become techs, and nothing throws
// Bug-day card space-game-bugday-saves-interruptions (1 Dec 2026). CAMP.tech is a plain object, so a bare CAMP.tech[id] answers for the names every object has
// (constructor, toString, hasOwnProperty, __proto__): a save or an address that said so got a "tech" with no name, no words and a blank row in the refit.
//   A. campIsTech: the real ids yes; the object's own names, other types and the empty string no
//   B. campProgressLoad keeps the real techs of a hand-edited save and drops the names every object has
//   C. the address ?campaign=2&tech=... says the name is not a tech and starts with the real ones only
//   D. a new level started with such names in its list does not carry them; the refit and the hub list show only real techs
// No Chrome: node tests/savebad.mjs (the game's scripts in plain Node, tests/nodegame.mjs)
import { nodeGame } from './nodegame.mjs';
let bad = 0;
const check = (name, ok, extra = '') => { console.log((ok ? '  ok   ' : '  FAIL ') + name + (extra ? '  ' + extra : '')); if (!ok) bad++; };
const NAMES = ['constructor', '__proto__', 'toString', 'hasOwnProperty', 'valueOf', 'isPrototypeOf'];

// A
{
  const g = nodeGame();
  const real = JSON.parse(g.run(`JSON.stringify(Object.keys(CAMP.tech))`));
  check('A the table has techs to test with', real.length >= 4, real.join());
  check('A every real tech id is a tech', JSON.parse(g.run(`JSON.stringify(Object.keys(CAMP.tech).map(campIsTech))`)).every(Boolean));
  NAMES.forEach(n => check('A "' + n + '" is not a tech', g.run(`campIsTech(${JSON.stringify(n)})`) === false));
  check('A numbers, null, objects, arrays and "" are not techs', JSON.parse(g.run(`JSON.stringify([0, 1, null, undefined, {}, [], ['shield'], ''].map(campIsTech))`)).every(x => x === false));
}
// B
{
  const first = JSON.parse(nodeGame().run(`JSON.stringify(Object.keys(CAMP.tech).slice(0, 2))`));
  const raw = { level: 2, mission: 0, techs: [...NAMES, first[0], 5, null, first[1], first[0]], ore: 10 };
  const g = nodeGame({ store: new Map([['longhaul.campaign', JSON.stringify(raw)]]) });
  const P = JSON.parse(g.run(`JSON.stringify(campProgressLoad())`));
  check('B a hand-edited save keeps the real techs once each, in order', JSON.stringify(P.techs) === JSON.stringify(first), JSON.stringify(P.techs));
  check('B and nothing else of the save is lost', P.level === 2 && P.ore === 10);
  check('B nothing threw', g.errors.length === 0, g.errors.join(' | '));
}
// C
{
  const g = nodeGame();
  const plan = JSON.parse(g.run(`JSON.stringify(campAddrPlan('?campaign=2&tech=constructor,shield,__proto__'))`));
  check('C the address keeps only the real tech', JSON.stringify(plan.techs) === '["shield"]', JSON.stringify(plan.techs));
  check('C and says the others are not techs', /not there: constructor, __proto__/.test(plan.say || ''), plan.say);
}
// D
{
  const g = nodeGame();
  const r = JSON.parse(g.run(`(() => {
    const C = campNew(2, ['shield', 'constructor', '__proto__', 'toString']);
    const P = campProgressNew(); P.techs = ['shield']; ['constructor', 'toString'].forEach(t => P.techs.push(t));
    const hub = campHubRefit ? campHubRefit(P) : null;
    return JSON.stringify({ techs: C.techs, hubTechs: hub && hub.techs ? hub.techs.map(t => t.id) : null });
  })()`));
  check('D campNew drops the names every object has', JSON.stringify(r.techs) === '["shield"]', JSON.stringify(r.techs));
  check('D the refit list shows only real techs', !r.hubTechs || JSON.stringify(r.hubTechs) === '["shield"]', JSON.stringify(r.hubTechs));
  check('D nothing threw', g.errors.length === 0, g.errors.join(' | '));
}
console.log(bad ? `\n${bad} FAILED` : '\nall ok');
process.exit(bad ? 1 : 0);
