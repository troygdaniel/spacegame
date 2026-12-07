// smoke: the weapon ladder (plain Node, no browser): five gun tiers for the fighter he flies, unlocked by his own kills, each x1.6 harder, with a look and a sound of their own; ON in the Flight Lab, OFF in the shipped game; tier 1 is today's gun to the byte
// Card space-game-weapon-ladder (Troy, 5 Dec 2026; src/campladder.js, src/campladderdraw.js, src/audio.js ladderShot / ladderUp). The picture, the sound and the banner are checked by what the code says (the scene is not run here); the numbers and the events are run.
// Run: node tests/campladder.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { nodeGame, ROOT } from './nodegame.mjs';
let failed = 0;
const check = (name, cond, detail = '') => { if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 400) + ')' : ''}`); } };
const g = nodeGame(), J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`)), src = f => readFileSync(join(ROOT, f), 'utf8');
const close = (a, b) => Math.abs(a - b) < 1e-9;
// a battle with the stick of a fighter: the lab (ladder on) or level 1 (the shipped game); the gun fires one shot and the bullet is read back
g.run(`window.__mk = (lab) => { CAMP.flags.cockpit = true; if (lab) campLabEnsure(); const C = window.C = campNew(lab ? 'lab' : 1, [], { seed: 3 }); if (!lab) campOrder(C, 'launch'); for (let i = 0; i < 90; i++) campStep(C, 1 / 30); C.events.length = 0;
  const u = C.ships.find(x => x.team === 'earth' && x.kind === 'fighter' && x.hp > 0 && !x.docked); campCockpitTake(C, u.id); C.cockpit.settle = false; return C; };
window.__shot = (C, kills) => { C.ownKills = kills; C.bullets.length = 0; C.events.length = 0; C.cockpit.input.fire = true; C.cockpit.nextShot = 0; for (let i = 0; i < 12 && !C.bullets.length; i++) { C.ships.forEach(x => { if (x.team === 'alien') x.hp = 1e9; }); campStep(C, 1 / 30); } C.cockpit.input.fire = false; const b = C.bullets.find(x => x.from === C.cockpit.id); return { b: b ? { dmg: b.dmg, tier: b.tier, keys: Object.keys(b).sort().join() } : null, ev: C.events.filter(e => e.type === 'wingshot').map(e => ({ tier: e.tier, keys: Object.keys(e).sort().join() })) }; };`);

console.log('A. the table');
check('the switches: labtiers OFF, weapontiers OFF (Troy 6 Dec: fighter lasers stay the same; the rows stay to try it)', J('[CAMP.flags.labtiers, CAMP.flags.weapontiers]').join() === 'false,false');
g.run('CAMP.flags.labtiers = true;'); // the rest of the suite tries the ladder in the lab, so it is switched on by hand
check('the numbers: x1.6 a tier, 5 kills for tier 2, no tier forced, a 2 s moment', JSON.stringify(J('CAMP.ladder')) === '{"step":1.6,"kills":5,"set":0,"moment":2000}');
check('the N panel has the five rows, each with words', ['weapontiers', 'labtiers', 'ladderstep', 'ladderkills', 'ladderset'].every(id => J(`CAMP_TUNE.rows.some(r => r.id === '${id}' && r.group === 'cockpit')`) && J(`typeof uiText('camp.ui.tune.row.${id}')`) === 'string' && !/^camp\./.test(J(`uiText('camp.ui.tune.row.${id}')`))));
check('five tiers with their own colour, bolts that grow, and names from content', J('CAMPLADDER.tiers.length') === 5 && new Set(J('CAMPLADDER.tiers.map(t => t.color)')).size === 5 && J('CAMPLADDER.tiers.map(t => t.size)').every((s, i, a) => i === 0 || s > a[i - 1]) && J('CAMPLADDER.keys.every(k => !/^camp\\./.test(uiText(k)))'));

console.log('B. the tier follows his kills (in the lab)');
g.run('__mk(true);');
const T = k => J(`(() => { C.ownKills = ${k}; return campLadderTier(C); })()`);
check('0 kills: tier 1; 5: tier 2; 15: tier 3; 30: tier 4; 50: tier 5; many: still 5', [0, 4, 5, 14, 15, 29, 30, 49, 50, 999].map(T).join() === '1,1,2,2,3,3,4,4,5,5');
check('the kills a tier needs are 0, 5, 15, 30, 50', J('[1, 2, 3, 4, 5].map(campLadderNeed)').join() === '0,5,15,30,50');
check('the damage is x1.6 a tier: 1, 1.6, 2.56, 4.096, 6.5536', [0, 5, 15, 30, 50].every((k, i) => close(J(`(() => { C.ownKills = ${k}; return campLadderDmg(C); })()`), Math.pow(1.6, i))));
check('the row Weapon tier forces a tier whatever the kills; 0 gives the kills back', (g.run('CAMP.ladder.set = 4; C.ownKills = 0;'), J('campLadderTier(C)')) === 4 && (g.run('CAMP.ladder.set = 0;'), J('campLadderTier(C)')) === 1);
check('the bar: at 10 kills it is on tier 2 going for tier 3, halfway (5 of 15, from 5)', (g.run('C.ownKills = 10;'), JSON.stringify(J('campLadderNext(C)'))) === '{"tier":3,"have":10,"need":15,"from":5,"frac":0.5}');
check('at the top the bar is full and there is no next tier', (g.run('C.ownKills = 80;'), JSON.stringify(J('campLadderNext(C)'))) === '{"tier":null,"have":80,"need":50,"from":50,"frac":1}');

console.log('C. the gun');
const base = J('CAMP.fighter.damage * (C.by[C.cockpit.id].str || 1) * CAMP.cockpit.damageK');
const s1 = J('__shot(C, 0)'), s5 = J('__shot(C, 50)'), s3 = J('__shot(C, 15)');
check('tier 1 is today\'s gun to the byte: the same damage, a bullet with no tier mark, an event with no tier', s1.b && close(s1.b.dmg, base) && s1.b.tier === undefined && !/tier/.test(s1.b.keys) && s1.ev.length >= 1 && s1.ev.every(e => e.tier === undefined && !/tier/.test(e.keys)), JSON.stringify(s1));
check('tier 5 hits x6.5536 and says so: the bullet and the shot event carry tier 5', s5.b && close(s5.b.dmg, base * Math.pow(1.6, 4)) && s5.b.tier === 5 && s5.ev.every(e => e.tier === 5), JSON.stringify(s5));
check('tier 3 hits x2.56 with tier 3 on the bullet', s3.b && close(s3.b.dmg, base * 2.56) && s3.b.tier === 3, JSON.stringify(s3));
check('the step row moves it live: x2 a tier makes tier 3 four times', (g.run('CAMP.ladder.step = 2;'), close(J('__shot(C, 15)').b.dmg, base * 4)) && (g.run('CAMP.ladder.step = 1.6;'), true));
check('the pilots\' own guns and the cruiser\'s turrets are not changed: the ladder is in the flown gun\'s line only', !/campLadder/.test(src('src/campaign.js').replace(/\/\/[^\n]*/g, '')) || (src('src/campaign.js').match(/campLadder/g) || []).length === 0, (src('src/campaign.js').match(/campLadder\w*/g) || []).join());

console.log('D. the unlock moment');
g.run('__mk(true); C.cockpit.settle = false;');
const up = J(`(() => { C.ownKills = 0; campStep(C, 1 / 30); C.events.length = 0; C.ownKills = 5; campStep(C, 1 / 30); const a = C.events.filter(e => e.type === 'ladderup'); C.events.length = 0; campStep(C, 1 / 30); const again = C.events.filter(e => e.type === 'ladderup').length; C.events.length = 0; C.ownKills = 50; campStep(C, 1 / 30); const jump = C.events.filter(e => e.type === 'ladderup').map(e => e.tier); return { a, again, jump }; })()`);
check('crossing 5 kills pushes one ladderup for tier 2 with the damage (x1.6) and not again', up.a.length === 1 && up.a[0].tier === 2 && close(up.a[0].dmg, 1.6) && up.again === 0, JSON.stringify(up));
check('a jump of tiers says the tier he has now (tier 5), once', up.jump.join() === '5');
check('a tier that goes down (the row lowered it) says nothing', J(`(() => { C.events.length = 0; CAMP.ladder.set = 2; campStep(C, 1 / 30); CAMP.ladder.set = 0; return C.events.filter(e => e.type === 'ladderup').length; })()`) === 0);

console.log('E. a hit and the shipped game');
const hit = J(`(() => { campLabSpawn(C, 'skiff', 1, 'ahead'); const e = C.ships.find(u => u.team === 'alien'); const mk = t => { C.events.length = 0; const u = C.by[C.cockpit.id]; campBullet(C, u, Math.atan2(e.y - u.y, e.x - u.x), 600, 1, 1000, 'earth', 14, t ? { tier: t } : undefined).x = e.x - 3; const b = C.bullets[C.bullets.length - 1]; b.y = e.y; b.vx = 600; b.vy = 0; b.rot = 0; campBullets(C, 1 / 60); return C.events.filter(x => x.type === 'ladderhit').map(x => x.tier); }; return { t1: mk(0), t4: mk(4) }; })()`);
check('a tier 4 shot that hits makes a ladderhit (for the spark), a tier 1 shot makes none', hit.t4.join() === '4' && hit.t1.length === 0, JSON.stringify(hit));
g.run('window.C1 = __mk(false);');
check('in level 1 (the shipped game) the ladder is OFF: 999 kills is still tier 1, a shot is today\'s shot', J('(() => { C1.ownKills = 999; return campLadderTier(C1); })()') === 1 && (() => { const s = J('__shot(C1, 999)'); return s.b && s.b.tier === undefined && close(s.b.dmg, base) && s.ev.every(e => e.tier === undefined); })());
check('the switch Weapon tiers turns it on in a shipped battle, off again after', (g.run('CAMP.flags.weapontiers = true;'), J('(() => { C1.ownKills = 15; return campLadderTier(C1); })()')) === 3 && (g.run('CAMP.flags.weapontiers = false;'), J('campLadderTier(C1)')) === 1);
check('the lab switch off: the lab has today\'s gun', (g.run('__mk(true); CAMP.flags.labtiers = false;'), J('(() => { C.ownKills = 999; return campLadderTier(C); })()')) === 1 && (g.run('CAMP.flags.labtiers = true;'), true));

console.log('F. what is seen and heard (by what the code says)');
const sc = src('src/campaignscene.js'), dr = src('src/campladderdraw.js'), au = src('src/audio.js'), ix = src('index.html');
check('both files are loaded by the page, after the cockpit files', /campcockpitmend\.js[\s\S]*campladder\.js[\s\S]*campladderdraw\.js/.test(ix));
check('the scene draws a tier shot with its own bolt and trail, flashes the muzzle in the tier\'s colour, sparks a hit, and plays the moment', /b\.tier > 1 && typeof campLadderBullet/.test(sc) && /campLadderMuzzle\(this, e, u\)/.test(sc) && /type === 'ladderhit'[^\n]*campLadderHit/.test(sc) && /type === 'ladderup'[^\n]*campLadderUp/.test(sc) && /campLadderSync\(this\)/.test(sc) && /ladder-shot-/.test(dr) && /ADD/.test(dr));
check('each tier has its own gun sound and there is an unlock sound, both in the table of sounds', J('typeof SFX.ladderShot') === 'function' && J('typeof SFX.ladderUp') === 'function' && /ladderShot: \{ group/.test(au) && /ladderUp: \{ group/.test(au) && /e\.tier > 1\) this\.battleSound\('cockpit', 'ladderShot', e\.tier\)/.test(sc));
check('the bar is at the bottom right (not over the bottom-centre health bars), names its next tier, and the banner can be skipped by a click or Enter and fades out at its time', /x = Wd - K\.right - K\.w/.test(dr) && /pointerdown/.test(dr) && /keydown-ENTER/.test(dr) && /CAMP\.ladder\.moment/.test(dr));
check('the moment never blocks flying: it is a flash and two texts, with no pause, no modal and no input taken', !/paused|pause\(|setInteractive|battleWait|C\.pause/.test(dr));
console.log(failed ? `\nCAMPLADDER FAIL (${failed})` : '\nCAMPLADDER PASS');
process.exit(failed ? 1 : 0);
