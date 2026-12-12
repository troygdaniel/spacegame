// smoke: the near miss of the fighter he flies (src/campjuicemiss.js, the night feel pass): a hostile shot that came at him and passes close without hitting is a miss once, a far one, his own side's, one fired away from him and one that hits are not; the streak fades; the real sim's shots give misses; nothing of the sim written (plain Node, no Chrome)
// Run: node tests/campjuicemiss.mjs   (exit code 1 on a failed check)
import { nodeGame } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 500) + ')' : ''}`); } };
const g = nodeGame(); g.run('campLabEnsure();');
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));
g.run(`window.me = { id: 'me', x: 0, y: 0, vx: 0, vy: 0, r: 8, hp: 10 }; window.sh = o => Object.assign({ x: -100, y: 20, vx: 500, vy: 0, team: 'alien' }, o || {}); window.ps = o => campJuiceMissPass(sh(o), me);`);

console.log('A. the switch and the rule');
check('1 the switch is ON in the table, on the N panel (Systems) with its words', J('CAMP.flags.nearmiss') === true && J(`CAMP_TUNE.rows.some(r => r.id === 'nearmiss' && r.kind === 'flag' && r.flag === 'nearmiss' && r.group === 'systems')`) && J(`uiText('camp.ui.tune.row.nearmiss')`) === 'Near miss whoosh and streak');
check('2 a shot still closing is coming; just past him 20 px to the side it is a miss; long past it is gone', J('ps()') === 'coming' && J('ps({ x: 5 })') === 'miss' && J('ps({ x: CAMPJMISS.past + 1 })') === 'gone');
check('3 a shot that passes wide is gone; one inside his hit circle is not a miss (it hits, or the sim says it did not); the band is measured from the hit circle, so a bigger ship has the same band', J('ps({ x: 5, y: 8 + 2 + CAMPJMISS.near + 1 })') === 'gone' && J('ps({ x: 5, y: 6 })') === 'gone' && J('ps({ x: 5, y: -(8 + 2 + CAMPJMISS.near - 1) })') === 'miss' && J(`campJuiceMissPass(sh({ x: 5, y: 40 }), Object.assign({}, me, { r: 24 }))`) === 'miss' && J(`campJuiceMissPass(sh({ x: 5, y: 20 }), Object.assign({}, me, { r: 24 }))`) === 'gone');
check('4 his own side\'s shots, a dead shot and a shot that stands still are never one', J(`ps({ x: 5, team: 'earth' })`) === 'gone' && J(`ps({ x: 5, team: 'neutral' })`) === 'gone' && J('ps({ x: 5, dead: true })') === 'gone' && J('ps({ x: 5, vx: 0 })') === 'gone' && J('campJuiceMissPass(null, me)') === 'gone');
check('5 what counts is the motion between the two: flying past a slower shot from behind, it is coming while it is ahead of him and a miss as he passes it', (g.run('me.vx = 600;'), J('ps({ x: 5 })') === 'coming' && J('ps({ x: -5 })') === 'miss') && (g.run('me.vx = 0;'), true));

console.log('B. in a battle');
g.run(`CAMP.flags.cockpit = true; window.C = campNew('lab', [], { seed: 3 }); C.god = true; campStep(C, 2); window.me2 = C.ships.find(u => u.team === 'earth' && u.kind === 'fighter' && u.hp > 0); campCockpitTake(C, me2.id);
  window.lines = []; window.G0 = { clear() { lines.length = 0; return this; }, lineStyle(w, c, a) { this.st = [w, c, a]; return this; }, lineBetween(a, b, c, d) { lines.push([a, b, c, d, this.st[1], this.st[2]]); return this; }, fillStyle() { return this; }, fillCircle() { return this; } };
  window.S = { camp: C, mode: 'play', add: { graphics: () => G0 }, cameras: { main: { zoom: 1 } } }; campJuiceReset(S); S.juiceG = G0;
  window.fly = (y, team) => { const b = { x: me2.x - 60, y: me2.y + y, vx: 600 + me2.vx, vy: me2.vy, dmg: 0, life: 1e6, team: team || 'alien', from: 'x', rot: 0 }; C.bullets.push(b); let made = 0; for (let i = 0; i < 20; i++) { const n0 = S.juice.miss.streaks.length; b.x += 10; campJuiceFrame(S, 16); if (S.juice.miss.streaks.length > n0) made++; } C.bullets.splice(C.bullets.indexOf(b), 1); return made; };`);
const snap = g.run('JSON.stringify(C)');
check('6 a hostile shot flown past him 18 px to the side makes one streak, once', J('fly(18)') === 1);
check('7 the streak is drawn along the shot\'s path beside him, pale pink, and fades away', (g.run('fly(-20); campJuiceFrame(S, 16);'), J('lines.length') >= 1 && J('lines.every(l => l[4] === CAMPJMISS.streak.color && l[5] <= CAMPJMISS.streak.a && Math.hypot(l[2] - l[0], l[3] - l[1]) > CAMPJMISS.streak.len) && lines.some(l => Math.abs(l[3] - (me2.y - 20)) < 6)')) && (g.run('C.t += CAMPJMISS.streak.ms + 1; campJuiceFrame(S, 16); C.t -= CAMPJMISS.streak.ms + 1;'), J('lines.length') === 0 && J('S.juice.miss.streaks.length') === 0));
check('8 a wide shot, a friend\'s shot and a shot fired away from him make none', J('fly(80)') === 0 && J(`fly(18, 'earth')`) === 0 && J(`(() => { const b = { x: me2.x + 10, y: me2.y + 18, vx: 600, vy: 0, team: 'alien' }; C.bullets.push(b); const n0 = S.juice.miss.streaks.length; campJuiceFrame(S, 16); C.bullets.pop(); return S.juice.miss.streaks.length - n0; })()`) === 0);
check('9 none in the cruiser, out of play, or with the switch off', (g.run('window.cp = C.cockpit; C.cockpit = null;'), J('fly(18)') === 0) && (g.run('C.cockpit = cp; S.mode = "pause";'), J('fly(18)') === 0) && (g.run('S.mode = "play"; CAMP.flags.nearmiss = false;'), J('fly(18)') === 0) && (g.run('CAMP.flags.nearmiss = true;'), J('fly(18)') === 1));
check('10 at most the cap of streaks is kept', J('(() => { for (let i = 0; i < 12; i++) fly(18 + i % 5); return S.juice.miss.streaks.length; })()') <= J('CAMPJMISS.streak.cap'));
check('11 the sim is not written by any of it', (g.run('S.juice.miss.streaks.length = 0;'), g.run('JSON.stringify(C)') === snap));
const real = J(`(() => { const e = campSpawn(C, 'raider', me2.x + 260, me2.y); e.hp = e.maxHp = 1e6; let made = 0, shots = 0, hits = 0; for (let i = 0; i < 3600; i++) { const n0 = S.juice.miss.streaks.length, s0 = e.nextShot; campStep(C, 1 / 60); hits += C.events.filter(v => v.type === 'hit' && v.id === me2.id).length; C.events.length = 0; if (e.nextShot !== s0) shots++; campJuiceFrame(S, 16); if (S.juice.miss.streaks.length > n0) made++; } return { made, shots, hits }; })()`);
check('12 the real sim: a raider firing at him for a minute gives some near misses, and far fewer than its shots (it is a moment, not a noise)', real.made >= 1 && real.made < real.shots, JSON.stringify(real));
check('13 the piece is alive (it never threw) and no error was logged', J(`!CAMPJUICE.parts.find(p => p.id === 'nearmiss').dead`) === true && g.errors.length === 0, JSON.stringify(g.errors).slice(0, 300));
console.log(failed ? `\n${failed} of ${n} FAILED` : `\nall ${n} passed`);
process.exit(failed ? 1 : 0);
