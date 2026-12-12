// smoke: a radio scene left on stage when a mission ends is dropped before the next flight (src/m1scene.js m1sceneReset, called by src/campaignscene.js before makeCamp)
// Card space-game-handoff-orch-to-3-game (12 Dec 2026; seen in a driven run, docs/night/readyroom-12dec.md): scene.m1s outlived the flight and its frame threw in the next one.
//   A. the reset stops the voices, destroys the pieces, clears scene.m1s and the camera/bars state; a piece that throws on destroy does not stop it
//   B. a scene with nothing on stage, or no scene, is a no-op
//   C. the campaign scene calls it before it makes the new battle
// Run: node tests/m1scenereset.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame } from './nodegame.mjs';
let failed = 0;
const check = (name, cond, detail = '') => { if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(detail).slice(0, 400) + ')' : ''}`); } };
const g = nodeGame();
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));

console.log('A. a scene left on stage is dropped');
const A = J(`(() => {
  const log = [], piece = n => ({ destroy() { log.push('d:' + n); } }), bad = { destroy() { throw new Error('already gone'); } };
  const scene = {}; m1sceneState(scene).bars = { top: piece('top') };
  scene.m1s = { over: false, cur: { h: { stop() { log.push('stop:cur'); } } }, cutting: { h: { stop() { throw new Error('gone'); } } }, band: piece('band'), name: bad, txt: piece('txt') };
  m1sceneReset(scene);
  return { m1s: scene.m1s, log, fresh: m1sceneState(scene).bars === null };
})()`);
check('scene.m1s is cleared', A.m1s === null, A.m1s);
check('the voice that was playing is stopped', A.log.includes('stop:cur'), A.log);
check('the pieces are destroyed, past one that throws', A.log.includes('d:band') && A.log.includes('d:txt'), A.log);
check('the camera/bars state starts fresh for the new flight', A.fresh === true);

console.log('B. nothing on stage');
const B = J(`(() => { const s = {}; let ok = true; try { m1sceneReset(s); m1sceneReset(null); m1sceneReset(undefined); } catch (e) { ok = String(e); } return { ok, m1s: s.m1s }; })()`);
check('no scene, or none on stage: no throw', B.ok === true, B.ok);
check('and scene.m1s stays empty', B.m1s === null || B.m1s === undefined, B.m1s);

console.log('C. the campaign scene drops it before the new battle');
const cs = readFileSync(new URL('../src/campaignscene.js', import.meta.url), 'utf8');
const iR = cs.indexOf('m1sceneReset(this)'), iM = cs.indexOf('this.camp = this.makeCamp()');
check('create() calls m1sceneReset just before makeCamp', iR > 0 && iM > iR && iM - iR < 300, `${iR} ${iM}`);

console.log(failed ? `\n${failed} FAILED` : '\nall passed');
process.exit(failed ? 1 : 0);
