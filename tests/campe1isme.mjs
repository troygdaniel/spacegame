// smoke: E 1 is me (card space-game-e1-is-me; Troy, 4 Dec 2026, in the lab: "i like how e1 is always me in the lab.. we should do that for the game")
import { nodeGame } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 400) + ')' : ''}`); } };
const g = nodeGame({ store: new Map() });
const J = e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`));
g.run(`window.__mk = (level, mission, secs) => { const C = window.C = campNew(level, [], { seed: 3, mission }); C.arrivedAt = 0; for (let i = 0; i < 30 * (secs || 4); i++) campStep(C, 1 / 30); return C; };
  window.__nums = () => campFriNumbered(C).map(e => e.number + ':' + e.name + (e.alive ? '' : '(dark)') + (e.field ? '*' : ''));`);

console.log('A. E 1 is Me in every mission, the ships you protect follow');
check('the switch is on by default (CAMP.eme.on 1)', J('CAMP.eme.on') === 1);
for (const [lv, m, want] of [[1, 0, /^1:Me,/], [1, 1, /^1:Me,2:Rock field 1\*/], [1, 2, /^1:Me,2:Hauler 1/], [2, 0, /^1:Me,2:Rock field 1\*/], [3, 2, /^1:Me,/]]) {
  g.run(`__mk(${lv}, ${m}, 6);`); const s = J('__nums()').join();
  check(`level ${lv}.${m + 1}: ${s}`, want.test(s));
}
g.run(`__mk(1, 2, 30);`);
check('1.3: the three haulers are 2, 3 and 4', J('__nums()').join() === '1:Me,2:Hauler 1,3:Hauler 2,4:Hauler 3', J('__nums()').join());

console.log('B. E 1 holds the ship he flies');
g.run(`__mk(1, 2, 6);`);
check('E then 1 holds Me: the pick is me and the entry is alive', J('(campFriJump(C, 1, 0), campFriNow(C) && { id: campFriNow(C).id, name: campFriNow(C).name })').id === 'me');
check('the held ship is the cruiser while he flies her', J('campFriNow(C).unit === C.carrier') === true);
check('E 2 holds the first ship he protects, not himself', (() => { const f = J('(campFriJump(C, 2, 0), C.fsel)'); return !!f && f !== 'me'; })());
check('Me is never dark while the cruiser lives, and goes dark when she is lost', J('campFriNumbered(C)[0].alive') === true && J('(C.carrier.hp = 0, campFriNumbered(C)[0].alive)') === false);

console.log('C. the N row turns it off');
g.run(`CAMP.eme.on = 0;`); g.run(`__mk(1, 2, 6);`);
check('with the row off the numbering is the old one (the haulers from 1)', /^1:Hauler 1/.test(J('__nums()').join()), J('__nums()').join());
g.run(`CAMP.eme.on = 1;`);
check('a tune row E 1 is me (cockpit group) and its words are in the content', J(`campTuneRows().some(r => r.id === 'e1isme' && r.path === 'eme.on')`) === true && J(`uiText('camp.ui.tune.row.e1isme')`) === 'E 1 is me');

console.log(failed ? `E1 IS ME FAIL (${failed} of ${n})` : `E1 is me: all ${n} ok`);
process.exit(failed ? 1 : 0);
