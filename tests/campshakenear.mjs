// smoke: the view shakes for what is near it (src/campshakenear.js, night of 18 Dec 2026): a hit the cruiser's shield takes and a torpedo going off by her shake the view whole when on the screen, less toward its edge, not at all far off; capped; none with reduced motion; the plain shake with the switch off or ?shakenear=0; both call sites use it; nothing of the sim read or written (plain Node, no Chrome)
// Run: node tests/campshakenear.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 500) + ')' : ''}`); } };
const g = nodeGame(); g.run('campLabEnsure();');
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));

console.log('A. the switch and the rule');
check('1 the switch is ON', J('CAMP.flags.shakenear') === true && J('campShakeNearOn()') === true);
check('2 whole near the middle, less toward the edge, nothing far off; whole when there is nothing to measure', J(`(() => { const K = CAMPSHAKENEAR, c = 700; return [campShakeNearK(0, c), campShakeNearK(c * K.full, c), campShakeNearK(c * (K.full + K.none) / 2, c), campShakeNearK(c * K.none, c), campShakeNearK(5000, c), campShakeNearK(NaN, c), campShakeNearK(10, 0)]; })()`).join() === '1,1,0.5,0,0,1,1');

console.log('B. on a view');
g.run(`CAMP.flags.cockpit = true; window.C = campNew(1, [], { seed: 3 }); C.god = true; campStep(C, 2); window.me = C.ships.find(u => u.team === 'earth' && u.kind === 'fighter' && u.hp > 0); campCockpitTake(C, me.id);
  window.shakes = []; window.cam = { zoom: 1, width: 1280, height: 720, midPoint: { x: 1000, y: 1000 }, shake(ms, k) { shakes.push([ms, k]); } }; window.S = { camp: C, mode: 'play', cameras: { main: cam } };
  window.corner = Math.hypot(1280, 720) / 2;`);
const snap = g.run('JSON.stringify(C)');
check('3 at the middle of the view: the shake as it was', J('campShakeNear(S, 1000, 1000, 60, 0.002)') === 0.002 && J('shakes.join()') === '60,0.002');
check('4 far off the screen: no shake at all', (g.run('shakes.length = 0;'), J('campShakeNear(S, 1000 + corner * 2, 1000, 60, 0.002)') === 0 && J('shakes.length') === 0));
check('5 toward the edge: a smaller one, the same time', (g.run('shakes.length = 0;'), J('(() => { const k = campShakeNear(S, 1000 + corner * (CAMPSHAKENEAR.full + CAMPSHAKENEAR.none) / 2, 1000, 260, 0.006); return Math.abs(k - 0.003) < 1e-9 && shakes.length === 1 && shakes[0][0] === 260; })()') === true));
check('6 with the view out (zoom 0.5) the same world distance is nearer the middle: it shakes again', (g.run('shakes.length = 0; cam.zoom = 0.5;'), J('campShakeNear(S, 1000 + corner * 0.9, 1000, 60, 0.002)') === 0.002) && (g.run('cam.zoom = 1;'), true));
check('7 never stronger than the cap; a shake too small to see is not made', (g.run('shakes.length = 0;'), J('campShakeNear(S, 1000, 1000, 100, 0.05)') === J('CAMPSHAKENEAR.cap') && J('campShakeNear(S, 1000 + corner * (CAMPSHAKENEAR.none - 0.01), 1000, 60, 0.002)') === 0 && J('shakes.length') === 1));
check('8 with no middle on the camera the ship the view is on stands in: his fighter near, the far cruiser hit is still', (g.run('shakes.length = 0; cam.midPoint = null;'), J('campShakeNear(S, me.x, me.y, 60, 0.002)') === 0.002 && J('campShakeNear(S, me.x + 5000, me.y, 60, 0.002)') === 0) && (g.run('cam.midPoint = { x: 1000, y: 1000 };'), true));
check('9 with reduced motion these do not shake', (g.run('shakes.length = 0; window.mm = globalThis.matchMedia; globalThis.matchMedia = () => ({ matches: true });'), J('campMomentsStill()') === true && J('campShakeNear(S, 1000, 1000, 60, 0.002)') === 0 && J('shakes.length') === 0) && (g.run('globalThis.matchMedia = mm;'), J('campMomentsStill()') === false));
check('10 the switch off, or ?shakenear=0: the plain shake, wherever it is', (g.run('shakes.length = 0; CAMP.flags.shakenear = false;'), J('campShakeNear(S, 99999, 0, 60, 0.002)') === 0.002) && (g.run(`CAMP.flags.shakenear = true; location = { search: '?shakenear=0' };`), J('campShakeNear(S, 99999, 0, 260, 0.006)') === 0.006 && J('shakes.join()') === '60,0.002,260,0.006') && (g.run(`location = { search: '' };`), true));
check('11 no camera: nothing, and no throw', J('campShakeNear(null, 0, 0, 60, 0.002)') === 0 && J('campShakeNear({ camp: C, cameras: {} }, 0, 0, 60, 0.002)') === 0);
check('12 the sim is not written by any of it', g.run('JSON.stringify(C)') === snap);
const strip = f => readFileSync(ROOT + '/src/' + f, 'utf8');
check('13 the cruiser\'s shield hit and the torpedo by her both go through it, and keep the plain shake as the way back', /e\.type === 'shieldhit' && e\.x === this\.camp\.carrier\.x\) \{ if \(typeof campShakeNear === 'function'\) campShakeNear\(this, e\.x, e\.y, 60, 0\.002\); else this\.cameras\.main\.shake\(60, 0\.002\);/.test(strip('campaignscene.js')) && /campShakeNear\(scene, e\.x, e\.y, 260, 0\.006\); else scene\.cameras\.main\.shake\(260, 0\.006\);/.test(strip('camptorpedoscene.js')));
const code = strip('campshakenear.js').split('\n').filter(l => !/^\s*\/\//.test(l)).join('\n');
check('14 the file writes nothing to a ship and reads no random number', !/\.hp\s*[-+]?=[^=]|Math\.random|campRand|\.events\.push/.test(code));
check('15 no error was logged', g.errors.length === 0, JSON.stringify(g.errors).slice(0, 300));
console.log(failed ? `\n${failed} of ${n} FAILED` : `\nall ${n} passed`);
process.exit(failed ? 1 : 0);
