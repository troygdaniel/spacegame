// not in the smoke: the plain-Node lane page of mission 1.2 that tests/m2attack.mjs, tests/m2mine.mjs and tests/m2guardsteady.mjs import: the page Troy plays (?preview=1, the address there before the scripts load, so ace flight, the slow to dock and the rest of the lane's switches are on), no browser
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';
export function m2Lane() {
  const t = 'table', first = 'src/common.js';
  const g = nodeGame({ m1story: t, storyfix: t, slipdock: t, chatter: t, look3d: t, ceresfar: t, gates: t, replace: { [first]: "location = { search: '?preview=1&intro=1', pathname: '/play/index.html', href: '' };\n" + readFileSync(ROOT + '/' + first, 'utf8') } });
  g.run(`Object.assign(CAMP.cockpit, { turretArc: 315, faceTarget: 1, fleetq: 1 });
    window.__m2 = seed => { const C = window.C = campNew(1, [], { seed, mission: 1 }); campCockpitStartPilot(C); return C; };
    window.__t = (C, n, on) => { for (let i = 0; i < n && !C.result; i++) { campStep(C, 1 / 60); const ev = C.events.splice(0); if (on) ev.forEach(on); } };`);
  let bad = 0, n = 0;
  const check = (name, ok, note = '') => { n++; if (!ok) bad++; console.log((ok ? '  ok   ' : '  FAIL ') + name + (ok || !note ? '' : '  (' + String(note).slice(0, 600) + ')')); };
  const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));
  const done = () => { check('nothing was thrown', g.errors.length === 0, g.errors.slice(0, 2).join(' | ')); console.log(`\n${n - bad} of ${n} checks passed`); process.exit(bad ? 1 : 0); };
  return { g, check, J, done };
}
