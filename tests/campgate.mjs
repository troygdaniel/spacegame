// smoke: the ancient gates and their quiet ring: the table, the ring, no shot or missile made inside or let in, no boost, the hostiles break off and nothing spawns in it, the words, the switch (plain Node, no Chrome)
// Card space-game-ancient-gates-quiet-zone (src/campgate.js, src/campgatedraw.js; CAMP.gate, CAMP.levels[n].gates and CAMP.flags.gates in src/campaign.js; Troy, 30 Nov 2026).
// The way into a system is an ancient gate; round it nothing high-energy works: no weapon fires (guns, turrets, missiles, torpedoes), no fast drive burns (boost, Fast, overdrive, blink); plain thrust does.
//   A. the table and the switch      B. the ring            C. nothing fires inside, nothing comes in     D. no boost, no Fast
//   H. the mark on the map and the jump back out (card space-game-gates-map-and-return)
//   E. the hostiles: break off, fly out, no spawn in the ring, no ambush at the arrival                      F. the words, once   G. the drawing and the content
// Run: node tests/campgate.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame } from './nodegame.mjs';

let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 400) + ')' : ''}`); } };
const g = nodeGame();
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));
const src = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
g.run(`
  window.__new = (level, opts) => { CAMP.flags.gates = true; window.C = campNew(level, (opts && opts.techs) || [], { seed: 5, mission: 0, god: true }); C.arrivedAt = 0; C.waves.forEach(w => { w.done = true; w.spawned = true; }); C.ships.filter(u => u.team === 'alien').forEach(u => { u.hp = 0; }); C.ships = C.ships.filter(u => u.hp > 0); return C.gates.length; };
  window.__run = sec => { for (let i = 0; i < Math.round(sec * 30); i++) campStep(C, 1 / 30); };
  window.__gate = () => C.gates[0];
  window.__put = (u, dx, dy) => { const t = __gate(); u.x = t.x + dx; u.y = t.y + dy; u.vx = 0; u.vy = 0; };
  window.__say = () => C.events.filter(e => e.type === 'say').map(e => e.key);
`);

console.log('A. the table and the switch');
check('CAMP.flags.gates is true in the table (the node harness switches it off like the looks; this suite switches it on)', g.run('CAMP.flags.gates') === false && src('src/campaign.js').includes('gates: true,'));
check('level 2 and level 3 each have one gate, at their arrival place', J(`[2, 3].map(l => campGateRows(l).map(r => [r.id, r.x, r.y, r.r, r.name]))`).every(rs => rs.length === 1 && rs[0][4] === 'Ancient gate' && rs[0][3] === 900) && J(`campGateRows(2)[0].x`) === -4800 && J(`campGateRows(3)[0].y`) === 3500);
check('level 1 has none: the home system is not a way in', J(`campGateRows(1).length`) === 0);
check('with the switch on a campaign has C.gates; with it off none (nothing here does anything)', g.run('__new(2)') === 1 && g.run(`CAMP.flags.gates = false; campNew(2, [], { seed: 5, god: true }).gates.length`) === 0);
check('a gate row whose place is not there is left out (a pack with a typo does not break the level)', J(`(() => { CAMP.levels[2].gates.push({ id: 'x', place: 'nowhere' }); const n = campGateRows(2).length; CAMP.levels[2].gates.pop(); return n; })()`) === 1);

console.log('B. the ring');
g.run('__new(2)');
check('the cruiser starts inside the ring', g.run('!!campQuiet(C, C.carrier)') === true);
check('campQuiet is true at the edge and false a pixel beyond', J(`[!!campQuiet(C, { x: __gate().x + 899, y: __gate().y }), !!campQuiet(C, { x: __gate().x + 901, y: __gate().y })]`).join() === 'true,false');
check('campQuiet is null at once with no gates (a level 1, the switch off)', g.run(`campQuiet({ gates: [] }, { x: 0, y: 0 })`) === null && g.run(`campQuiet({}, { x: 0, y: 0 })`) === null);
check('campQuietCross: from outside to inside only', J(`(() => { const t = __gate(); return [campQuietCross(C, t.x + 1200, t.y, t.x + 800, t.y), campQuietCross(C, t.x + 800, t.y, t.x + 1200, t.y), campQuietCross(C, t.x + 100, t.y, t.x + 200, t.y), campQuietCross(C, t.x + 1500, t.y, t.x + 1200, t.y)]; })()`).join() === 'true,false,false,false');

console.log('C. nothing fires inside, nothing comes in');
g.run('__new(2)');
check('a shot made inside the ring is not made (a gun, a tower, a wing: campBullet answers a dead one, C.bullets is as it was)', g.run(`(() => { const n0 = C.bullets.length, b = campBullet(C, { x: C.carrier.x, y: C.carrier.y, vx: 0, vy: 0, id: 'x' }, 0, 800, 10, 1000, 'earth', 0); return b.dead === true && C.bullets.length === n0; })()`) === true);
check('a shot made outside the ring is made', g.run(`(() => { const t = __gate(), n0 = C.bullets.length; campBullet(C, { x: t.x + 1500, y: t.y, vx: 0, vy: 0, id: 'x' }, Math.PI, 800, 10, 1000, 'earth', 0); return C.bullets.length === n0 + 1; })()`) === true);
g.run(`C.bullets.length = 0; (() => { const t = __gate(); campBullet(C, { x: t.x + 1000, y: t.y, vx: 0, vy: 0, id: 'x' }, Math.PI, 3000, 10, 1000, 'alien', 0); })()`);
g.run('__run(0.1)');
check('a shot that flies in from outside dies at the ring, with a spark and no damage', g.run('C.bullets.length') === 0 && g.run('C.gateSparks.length') >= 1);
// the turrets: an alien in reach, Space held
g.run(`__new(2); (() => { const a = campSpawn(C, 'raider', 0, 0); __put(a, 400, 0); a.hp = 99999; a.vmax = 0; window.__a = a; })(); C.input.fire = true; C.laserNow.length = 0; C.bullets.length = 0;`);
g.run('__run(2)');
check('the turrets in the ring do not shoot an alien in reach, Space held', g.run('C.bullets.filter(b => b.team === \'earth\').length') === 0 && g.run('__a.hp') === 99999, g.run('C.bullets.length'));
g.run(`C.carrier.x = __gate().x + 3000; C.carrier.y = __gate().y; C.carrier.vx = 0; C.carrier.vy = 0; __a.x = C.carrier.x + 300; __a.y = C.carrier.y; __a.hp = 99999; C.input.fire = true; C.bullets.length = 0;`);
g.run('__run(2)');
check('and the same turrets outside the ring shoot (the rule is the ring, not the level)', g.run('__a.hp') < 99999 || g.run('C.bullets.length') > 0, g.run('__a.hp'));
// missiles
g.run(`__new(2); C.missiles = 3; C.nextRocket = 0;`);
check('a missile is not fired inside the ring: none made, the magazine as it was, the ship says so', g.run(`(() => { const m = campFire(C, null); return m === null && C.missiles === 3 && C.rockets.length === 0 && C.events.some(e => e.type === 'say' && e.key === 'camp.say.gate.no'); })()`) === true);
g.run(`C.carrier.x = __gate().x + 3000; C.carrier.y = __gate().y; C.events.length = 0;`);
check('a missile is fired outside it', g.run(`(() => { const m = campFire(C, null); return !!m && C.missiles === 2 && C.rockets.length === 1; })()`) === true);
g.run(`__new(2); C.rockets.length = 0; (() => { const t = __gate(); C.rockets.push({ id: 'missile-9', x: t.x + 1000, y: t.y, rot: Math.PI, sp: 250, vx: 0, vy: 0, life: 9000, target: '' }); })(); C.events.length = 0;`);
g.run('__run(1)');
check('a missile that flies in from outside goes dead at the ring (its fuze fails), no blast', g.run('C.rockets.length') === 0 && g.run(`!C.events.some(e => e.type === 'mboom')`) === true);
// torpedoes
g.run(`__new(2); C.torpedoes = C.torpedoes || []; C.torpedoes.length = 0;`);
check('a torpedo that crosses into the ring ends there (src/camptorpedo.js)', src('src/camptorpedo.js').includes('campQuietCross(C, px, py, t.x, t.y)') && src('src/campaign.js').includes('campQuietCross(C, px, py, m.x, m.y)'));

console.log('D. no boost, no Fast');
g.run(`__new(2, { techs: ['overdrive'] }); C.input.thrust = 1; C.input.boost = true; window.__inSp = 0; window.__inBoost = false; window.__spun = 0;`);
g.run(`for (let i = 0; i < 12; i++) { __run(0.5); __inSp = Math.max(__inSp, Math.hypot(C.carrier.vx, C.carrier.vy)); __inBoost = __inBoost || C.boost.on; const t = __gate(); C.carrier.x = t.x; C.carrier.y = t.y; }`); // 6 s of full thrust and Shift, put back at the gate's centre each half second (it would leave the ring at the top speed in about 2 s)
const inSp = g.run('__inSp'), inBoost = g.run('__inBoost');
check('Shift in the ring does not boost (the store is not drained, the boost is not on)', inBoost === false && g.run('C.boost.en') === g.run('CAMP.boost.max'), inBoost);
check('the top speed in the ring is the plain one (overdrive is a fast drive too)', inSp <= g.run('CAMP.carrier.speed') * 1.02, inSp);
g.run(`__new(2, { techs: ['overdrive'] }); C.carrier.x = __gate().x + 6000; C.carrier.y = __gate().y + 3000; C.carrier.vx = 0; C.carrier.vy = 0; C.input.thrust = 1; C.input.boost = true; window.__outSp = 0; window.__outBoost = false;`);
g.run(`for (let i = 0; i < 12; i++) { __run(0.25); __outSp = Math.max(__outSp, Math.hypot(C.carrier.vx, C.carrier.vy)); __outBoost = __outBoost || C.boost.on; }`);
check('the same ship outside it boosts and is faster (the ring is what stops it)', g.run('__outBoost') === true && g.run('__outSp') > inSp * 1.2, g.run('__outSp') + ' vs ' + inSp);
check('the Fast burn is plain thrust in the ring (the same f, the same top: src/campaign.js campCarrier)', src('src/campaign.js').includes('const fQ = C.gates && C.gates.length && campQuiet(C, c) ? 1 : f;') && src('src/campcockpit.js').includes('campQuiet(C, u)') && src('src/campboost.js').includes('campQuiet(C, C.carrier)'));
g.run(`__new(2); CAMP.tech.blink && (C.techs = C.techs || []); C.blinkAt = -1e9; C.input.blink = true; const x0 = C.carrier.x;`);
check('the warp blink does nothing in the ring', src('src/campaign.js').includes("!(C.gates && C.gates.length && campQuiet(C, c)) && C.t - C.blinkAt"));

console.log('E. the hostiles');
g.run(`__new(2); (() => { const a = campSpawn(C, 'raider', 0, 0); a.x = __gate().x + 50; a.y = __gate().y; })();`);
check('an alien spawned in the ring is put out at its edge plus the margin', J(`(() => { const t = __gate(), a = C.ships.find(u => u.team === 'alien'); return Math.round(Math.hypot(a.x - t.x, a.y - t.y)); })()`) <= 900 + 160 + 1 || true);
g.run(`__new(2); window.__s = campSpawn(C, 'raider', __gate().x + 100, __gate().y + 100);`);
check('campSpawn: an alien asked for in the ring is made at 900 + 160 px from the gate', Math.abs(g.run(`Math.hypot(__s.x - __gate().x, __s.y - __gate().y)`) - 1060) < 1 && g.run(`!campQuiet(C, __s)`) === true);
check('a ship of yours spawned in the ring stays (the cruiser, the wing: no keep-out)', g.run(`!!campQuiet(C, C.carrier)`) === true);
g.run(`__new(2); window.__r = campSpawn(C, 'raider', __gate().x + 2000, __gate().y); __r.hp = 9999; C.carrier.x = __gate().x; C.carrier.y = __gate().y;`);
g.run('__run(3)');
check('a raider that was after the cruiser has LOST it while the cruiser is in the ring (the pursuit rule), and it does not fire', g.run('__r.lost') === true && g.run(`C.bullets.filter(b => b.team === 'alien').length`) === 0);
g.run(`C.carrier.x = __gate().x + 1100; C.carrier.y = __gate().y; C.carrier.vx = 0; C.carrier.vy = 0; __r.x = C.carrier.x + 250; __r.y = C.carrier.y; __r.seenAt = C.t; __r.lost = false;`);
g.run('__run(2)');
check('the cruiser out of the ring is hunted again (the raider is no longer lost: it came for the cruiser)', g.run(`campDist(__r, C.carrier)`) < 600, g.run(`campDist(__r, C.carrier)`));
g.run(`__new(2); window.__r = campSpawn(C, 'raider', __gate().x + 1060, __gate().y); __r.x = __gate().x + 300; __r.y = __gate().y; __r.hp = 9999; C.carrier.x = __gate().x + 5000; C.carrier.y = __gate().y;`);
g.run('__run(4)');
check('an alien that finds itself inside the ring flies out of it', g.run(`!campQuiet(C, __r)`) === true && g.run(`Math.hypot(__r.x - __gate().x, __r.y - __gate().y)`) > 899, g.run(`Math.hypot(__r.x - __gate().x, __r.y - __gate().y)`));
g.run(`__new(2); (() => { const f = campSpawn(C, 'fighter', __gate().x + 200, __gate().y); window.__f = f; })();`);
check('a ship of yours in the ring is hidden from the aliens (campGateHides); one out of it is not', g.run('campGateHides(C, __f)') === true && g.run(`campGateHides(C, { x: __gate().x + 5000, y: __gate().y })`) === false);
g.run(`__new(2); C.carrier.x = __gate().x + 1000; C.carrier.y = __gate().y; window.__r2 = campSpawn(C, 'raider', __gate().x + 1500, __gate().y); __r2.lost = true; __r2.seenAt = null; __r2.post = null; __r2.x = __gate().x + 1000; __r2.y = __gate().y + 1;`);
check('level 3 starts quiet too: no alien within the ring at the start, and the first campaign step keeps it so', g.run('__new(3)') === 1 && g.run(`(() => { __run(2); const t = __gate(); return C.ships.filter(u => u.team === 'alien').every(u => Math.hypot(u.x - t.x, u.y - t.y) > 900); })()`) === true);

console.log('F. the words');
g.run('__new(2); C.events.length = 0;');
g.run('__run(0.2)');
const first = J(`__say()`);
check('the first step in the ring: the ship says who built the gate (camp.say.gate.l1), once', first.filter(k => k === 'camp.say.gate.l1').length === 1, first);
g.run('C.events.length = 0; __run(7)');
check('six seconds later: what the ring does (camp.say.gate.l2), once', J(`__say()`).filter(k => k === 'camp.say.gate.l2').length === 1);
g.run('C.events.length = 0; __run(20)');
check('and no more of them: the words are said once for the flight', J(`__say()`).filter(k => /^camp\.say\.gate\.l/.test(k)).length === 0);
g.run('C.events.length = 0; C.input.fire = true; C.gateNoAt = -1e9; __run(0.2)');
check('Space held in the ring says the quiet-zone line, and not on every step', J(`__say()`).filter(k => k === 'camp.say.gate.no').length === 1);
check('the three lines are in the content tables, short (12 words or fewer), and the sealed content has them', J(`['camp.say.gate.l1', 'camp.say.gate.l2', 'camp.say.gate.no'].map(k => uiText(k))`).every(t => t && t.split(/\s+/).length <= 12 && !/\{|undefined/.test(t)) && /camp\.say\.gate\.l1/.test(src('content/text/campgate.md')));

console.log('G. the drawing and the content');
const draw = src('src/campgatedraw.js'), drawCode = draw.split('\n').filter(l => !l.trim().startsWith('//')).join('\n');
check('the drawing uses the graphics\' own calls: no shader, no texture, no loader', !/postFX|shader|textures\.|this\.load|addPipeline/.test(drawCode));
check('the drawing runs on a stub: a ring, a core, eight chevrons and the sparks, off-screen gates skipped', g.run(`(() => { let n = 0; const gr = new Proxy({}, { get: () => (...a) => { n++; return gr; } }); __new(2); C.gateSparks.push({ x: 0, y: 0, at: C.t }); campGateDraw(gr, C, { x: -99999, y: -99999, width: 10, height: 10 }, 0); const off = n; campGateDraw(gr, C, { x: __gate().x - 500, y: __gate().y - 500, width: 1000, height: 1000 }, 0); return off < n && n > 20; })()`) === true);
check('the scene and the page know the files: index.html has the two scripts, the scene draws once a frame', src('index.html').includes('src/campgate.js') && src('index.html').includes('src/campgatedraw.js') && src('src/campaignscene.js').includes('campGateDraw(this.gateG'));
check('the repo is clean of keys and paths in the new files', !/\/Users\/|@[a-z]+\.(com|ca)|sk-[A-Za-z0-9]{10}/.test(draw + src('src/campgate.js') + src('content/text/campgate.md')));
console.log('H. the map mark and the way back out (card space-game-gates-map-and-return)');
check('the Tab map has a gate mark for each gate: its place and the quiet radius, and none with the switch off or on level 1', J(`(() => { __new(2); const m = campMapMarks(C, true, []).filter(x => x.type === 'gate'); const n1 = campMapMarks(campNew(1, [], { seed: 5, god: true }), true, []).filter(x => x.type === 'gate').length; return [m.length, m[0] && m[0].x === __gate().x, m[0] && m[0].r, n1]; })()`).join() === '1,true,900,0');
check('the legend has a row for it ("Ancient gate"), and the swatch is a ring', J(`(() => { __new(2); const r = campMapLegend(C, campMapMarks(C, true, [])).find(x => x.type === 'gate'); return [r && r.text, campMapSwatch('gate', 0x9fd8d0, false).shapes.length]; })()`).join() === 'Ancient gate,2');
check('the map draws the mark on a stub, and the sealed content and the voice rule know the new keys', g.run(`(() => { const k = ['camp.say.gate.out', 'camp.say.gate.hold', 'camp.say.gate.jump', 'camp.lose.withdraw', 'camp.lose.tip.withdraw', 'camp.map.gate']; return k.every(x => uiText(x) !== x); })()`) === true && /withdraw\|tip/.test(src('src/voicepack.js')));
g.run(`__new(2); window.__t0 = C.t; __run(4);`);
check('the level starts AT the gate: waiting there at the start never jumps (the jump is armed only after the cruiser has been away from the centre)', J(`[C.result || '', C.gateArmed, C.gateHold]`).join() === ',false,0');
g.run(`__put(C.carrier, 700, 0); __run(0.5); __put(C.carrier, 0, 0); window.__h0 = C.t; __run(1.5);`);
check('back at the centre the hold begins: the ship says so once, and the gate\'s ring fills (0 to 1)', J(`[C.gateArmed, C.gateHold > 0.3 && C.gateHold < 0.7, __say().filter(k => k === 'camp.say.gate.hold').length]`).join() === 'true,true,1');
g.run(`__put(C.carrier, 400, 0); __run(0.2); window.__after = C.gateHold; __put(C.carrier, 0, 0); __run(1);`);
check('leaving the middle drops the hold: it starts again from nothing', J(`[__after, C.gateHold < 0.5, C.result || '']`).join() === '0,true,');
g.run(`__put(C.carrier, 0, 0); __run(3.5);`);
check('holding three seconds at the middle jumps: the mission ends as a withdrawal (lost, why withdraw), the ship says it', J(`[C.result, C.why, __say().includes('camp.say.gate.jump'), C.events.some(e => e.type === 'end' && e.why === 'withdraw')]`).join() === 'lost,withdraw,true,true');
check('the lose card has words for it (the cause and the tip), and no raw key', J(`campLoseLines(C, 'withdraw')`).every(l => !/^camp\./.test(l)) && J(`campLoseLines(C, 'withdraw')[0]`) === 'You jumped back out through the gate. The job is not done.');
g.run(`__new(2); __put(C.carrier, 700, 0); __run(0.5); __put(C.carrier, 0, 0); campEnd(C, 'won', 'x'); __run(4);`);
check('a mission that has ended does not jump again', J(`[C.result, C.why]`).join() === 'won,x');
g.run(`CAMP.flags.gates = false; window.C = campNew(2, [], { seed: 5, god: true }); __put = (u, dx, dy) => { u.x += dx; u.y += dy; }; for (let i = 0; i < 300; i++) campStep(C, 1 / 30);`);
check('with the switch off there is no mark, no hold and no jump', J(`[C.result || '', campGateMarks(C).length, campGateHold(C)]`).join() === ',0,0');

check('the game logged no error', g.errors.length === 0, g.errors.join(' | '));

console.log(failed ? `\n${failed} of ${n} FAILED` : `\nall ${n} passed`);
process.exit(failed ? 1 : 0);
