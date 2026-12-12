// smoke: the night feel pass's hook (src/campjuice.js): pieces add themselves, run only while their switch is on, ?juice=0 turns all off, a piece that throws is switched off alone, nothing of the sim is written (plain Node, no Chrome)
// Run: node tests/campjuice.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';

let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 500) + ')' : ''}`); } };
const g = nodeGame();
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));
const src = f => readFileSync(ROOT + '/' + f, 'utf8');

g.run(`window.T = { log: [] }; CAMP.flags.jtest = true; CAMP.flags.jbad = true;
  campJuicePart({ id: 'jtest', flag: 'jtest', reset: s => T.log.push('reset'), event: (s, e, me) => T.log.push('event:' + e.type + ':' + (me ? me.id : 'none')), frame: (s, dt, me, g) => T.log.push('frame:' + dt), idle: s => T.log.push('idle') });
  campJuicePart({ id: 'jbad', flag: 'jbad', frame: () => { throw new Error('boom'); } });
  window.S1 = { camp: campNew(1, []) };`);
check('1 a piece adds itself once (the same id again replaces it)', (g.run(`campJuicePart({ id: 'jbad', flag: 'jbad', frame: () => { throw new Error('boom'); } })`), J(`CAMPJUICE.parts.filter(p => p.id === 'jbad').length`) === 1));
check('2 before the scene\'s create has called the reset nothing runs, nor on a stand-in scene that answers every name with itself', (g.run(`campJuiceEvent(S1, { type: 'hit' }); campJuiceFrame(S1, 16); const any = new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => 0 : any, apply: () => any }); campJuiceEvent(any, { type: 'hit' }); campJuiceFrame(any, 16);`), J('T.log.length') === 0));
const before = g.run(`JSON.stringify(S1.camp)`);
g.run(`campJuiceReset(S1); campJuiceEvent(S1, { type: 'hit' }); const _e = console.error; console.error = () => {}; campJuiceFrame(S1, 16); campJuiceFrame(S1, 17); console.error = _e;`);
check('3 reset, then the event and the frames reach the piece; with no fighter flown the piece is told so', J('T.log.join()') === 'reset,event:hit:none,frame:16,frame:17', J('T.log.join()'));
check('4 a piece that throws is switched off alone: the other goes on', J(`CAMPJUICE.parts.find(p => p.id === 'jbad').dead`) === true && J(`!CAMPJUICE.parts.find(p => p.id === 'jtest').dead`) === true);
check('5 a piece whose switch is off hears nothing and is told it is idle', (g.run(`T.log.length = 0; CAMP.flags.jtest = false; campJuiceEvent(S1, { type: 'hit' }); campJuiceFrame(S1, 16); CAMP.flags.jtest = true;`), J('T.log.join()') === 'idle'));
check('6 ?juice=0 (off, false, no) turns every piece off; ?juice=1 and no word do not', ['?juice=0', '?campaign=1&juice=off', '?juice=false', '#juice=no'].every(s => J(`campJuiceAddrOff(${JSON.stringify(s)})`) === true) && ['', '?juice=1', '?campaign=1', '?juicy=0'].every(s => J(`campJuiceAddrOff(${JSON.stringify(s)})`) === false)
  && (g.run(`location = { search: '?juice=0' }`), J(`campJuiceOn('jtest')`) === false) && (g.run(`location = { search: '' }`), J(`campJuiceOn('jtest')`) === true));
check('7 the sim is not written: the battle is the same before and after', g.run(`JSON.stringify(S1.camp)`) === before);
check('8 with the stick of a fighter the pieces are given that fighter', J(`(() => { campLabEnsure(); CAMP.flags.cockpit = true; const C = campNew('lab', [], { seed: 3 }); C.god = true; campStep(C, 2); const f = C.ships.find(u => u.team === 'earth' && u.kind === 'fighter' && u.hp > 0); campCockpitTake(C, f.id); return campJuiceMe(C) === f && campJuiceMe({}) === null; })()`) === true);
const sc = src('src/campaignscene.js');
check('9 the scene calls the three hooks: the reset in create, every event, once a frame after the moments', /campJuiceReset\(this\)/.test(sc) && /campJuiceEvent\(this, e\)/.test(sc) && /campMomentsFrame\(this, dt\);[^\n]*\n\s*if \(typeof campJuiceFrame === 'function'\) campJuiceFrame\(this, dt\)/.test(sc));
check('10 the file writes nothing to the sim: no assignment to C. or a ship in it', !/\b(C|me|u)\.[a-zA-Z]+\s*(=[^=]|\+=|-=)/.test(src('src/campjuice.js').split('\n').filter(l => !/^\s*\/\//.test(l)).join('\n')));
check('11 every piece\'s script tag comes after the hook\'s in index.html (a piece adds itself as it loads)', (() => { const tags = [...src('index.html').matchAll(/<script src="src\/(campjuice[a-z]*)\.js"/g)].map(m => m[1]); return tags[0] === 'campjuice' && new Set(tags).size === tags.length; })());
check('no error was logged', g.errors.length === 0, JSON.stringify(g.errors).slice(0, 300));
console.log(failed ? `\n${failed} of ${n} FAILED` : `\nall ${n} passed`);
process.exit(failed ? 1 : 0);
