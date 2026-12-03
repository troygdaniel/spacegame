// smoke: which thruster fires on a turn: the Long Haul's rule, shared with the Campaign's cruiser and fighters (a left turn lights the right-nose and left-tail jets)
// Card space-game-campaign-thrusters-like-longhaul (Troy, 2 Dec 2026: "the thrusters when turning left/right look opposite to what id expect.. the long haul thrusters are way more accurate").
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name + (detail ? '  ' + String(detail).slice(0, 160) : '')); else { failed++; console.log('  FAIL ' + name + (detail ? '  ' + detail : '')); } };
const src = f => readFileSync(ROOT + '/' + f, 'utf8');
const g = nodeGame({ store: new Map() });
const J = e => JSON.parse(g.run(`(() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })()`));
check('the rule file is loaded before the Long Haul\'s feel and the Campaign\'s', /thrusters\.js[\s\S]*feel\.js/.test(src('index.html')) && /thrusters\.js[\s\S]*campfeelfx\.js/.test(src('index.html')));
check('a LEFT turn lights the right-nose and left-tail jets; a right turn the left-nose and right-tail', JSON.stringify(J('thrusterTurnLit(-1)')) === '{"nose":"right","tail":"left"}' && JSON.stringify(J('thrusterTurnLit(1)')) === '{"nose":"left","tail":"right"}');
check('each jet blows away from the way its end must move: the nose jet of a left turn blows RIGHT, the tail jet LEFT', J('thrusterTurn(-1).nose.out') === 1 && J('thrusterTurn(-1).tail.out') === -1);
// the Campaign's ships: fly a ship through a left turn (the heading shrinking) and see where the puffs are and where they go
const fly = (rotStep, dw) => J(`(() => { const U = { x: 0, y: 0, rot: 0, vx: 0, vy: 0, hp: 1000, maxHp: 1000 }, F = campFxNew(); campFxEmitPuffs(F, U, {}, ${dw}, 0, 16.7, 1, 1, true); const out = []; for (let k = 1; k < 30; k++) { U.rot = k * ${rotStep}; campFxEmitPuffs(F, U, { turn: 1 }, ${dw}, k * 16.7, 16.7, 1, 1, true); } const c = Math.cos(U.rot), s = Math.sin(U.rot), px = -s, py = c; return F.puffs.slice(-2).map(q => ({ along: (q.x * c + q.y * s) > 0 ? 'nose' : 'tail', acrossPos: Math.sign(((q.x - 0) * px + (q.y - 0) * py)), acrossVel: Math.sign(q.vx * px + q.vy * py) })); })()`);
for (const [kind, dw] of [['cruiser (32 px)', 32], ['fighter (22 px)', 22]]) {
  const L = fly(-0.03, dw), nose = L.find(q => q.along === 'nose'), tail = L.find(q => q.along === 'tail');
  check(kind + ': in a LEFT turn the nose jet sits on the RIGHT side and blows right, the tail jet sits on the LEFT and blows left', nose && tail && nose.acrossPos === 1 && nose.acrossVel === 1 && tail.acrossPos === -1 && tail.acrossVel === -1, JSON.stringify(L));
  const R = fly(0.03, dw), rn = R.find(q => q.along === 'nose'), rt = R.find(q => q.along === 'tail');
  check(kind + ': in a RIGHT turn the nose jet sits on the LEFT and blows left, the tail jet on the RIGHT and blows right', rn && rt && rn.acrossPos === -1 && rn.acrossVel === -1 && rt.acrossPos === 1 && rt.acrossVel === 1, JSON.stringify(R));
}
check('the Long Haul\'s ship uses the same rule (src/feel.js reads thrusterTurn), so the two cannot drift apart', /thrusterTurn\(side\)/.test(src('src/feel.js')) && /thrusterTurn\(side\)/.test(src('src/campfeelfx.js')));
check('the turn and braking jets are drawn in every look: the 3D look (quiet) calls the emitter too', /campFxEmitPuffs\(F, \{[^}]*\}, inp, dw, t, dt, z, look && look\.wid, quiet\)/.test(src('src/campfeelfx.js')));
check('drawing only: no simulation file is touched by the rule (it is pure, no CAMP table, no Phaser)', !/CAMP\b|Phaser|scene\./.test(src('src/thrusters.js').replace(/\/\/.*$/gm, '')));
console.log(failed ? `\n${failed} of ${n} failed` : `\nall ${n} checks passed`); process.exit(failed ? 1 : 0);
