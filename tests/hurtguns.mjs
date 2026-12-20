// smoke: getting hurt matters (Troy, 20 Dec 2026): the gun of the fighter he flies is slow under 60 percent of its hull and fires in bursts under 30, it smokes, its hull mends only beside the cruiser, a pod counts down to a new fighter, and there are 3 spare fighters a mission, after which he flies the cruiser
// The rules are src/camphurt.js (CAMP.hurt, CAMP.cockpit.spares, the switches CAMP.flags.hurtguns and CAMP.flags.spares), called by src/campcockpit.js (the gun, the pod, the take), src/campaign.js (the wing's gun while a click
// order flies him) and src/campfleetq.js (the cruiser by hand once he has no fighter). The smoke is src/campjuicehurt.js, the words src/camphurthud.js (content/text/hurtguns.md).
//   A  the table, the switches and the words
//   B  the gun: whole, slow (a third fewer shots), bursts (1.2 s on, 0.8 s dead by the battle clock), the same every run; only the fighter he flies; off by the switch and by ?hurtguns=0
//   C  the hull mends only beside the cruiser
//   D  the spares: three pods bring a fighter back, the fourth does not: no stick, the mission goes on, the cruiser is his by hand (the fleet orders on too); a new battle has three again; the lab and the switch off have no limit
//   E  the words over his bars
//   F  the smoke: thin under 60 percent, thick with sparks under 30, his fighter only, the sim untouched
// Run: node tests/hurtguns.mjs   (exit code 1 on a failed check)
import { nodeGame } from './nodegame.mjs';

let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 600) + ')' : ''}`); } };
const g = nodeGame({ store: new Map(), hurtguns: 'table', spares: 'table' });
const J = e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`));

g.run(`{
  // a flown fighter alone, far from the cruiser (no mend), no hostile: the hull held at a share of the whole
  window.__mk = (share, d) => { CAMP.flags.cockpit = true; const C = window.C = campNew(1, [], { seed: 3 }); for (let i = 0; i < 90; i++) campStep(C, 1 / 30); C.events.length = 0; C.ships = C.ships.filter(u => u.team !== 'alien'); C.bullets.length = 0;
    const f = C.ships.find(u => u.team === 'earth' && u.kind === 'fighter' && u.hp > 0 && !u.docked); campCockpitTake(C, f.id); f.x = 0; f.y = 0; f.vx = 0; f.vy = 0; f.rot = 0; f.hp = f.maxHp * share; C.carrier.x = -(d === undefined ? 6000 : d); C.carrier.y = 0; C.carrier.vx = 0; C.carrier.vy = 0; window.__f = f; return C; };
  // Space held for secs: the times of his shots (ms from the start), the hull held at the share
  window.__fire = (share, secs) => { const C = __mk(share), f = __f, t0 = C.t, out = []; C.cockpit.input.fire = true; C.cockpit.nextShot = C.t;
    for (let i = 0; i < secs * 30; i++) { f.hp = f.maxHp * share; f.x = 0; f.y = 0; f.vx = 0; f.vy = 0; C.ships = C.ships.filter(x => x.team !== 'alien'); campStep(C, 1 / 30); C.events.forEach(e => { if (e.type === 'wingshot' && e.id === f.id) out.push(Math.round(e.t !== undefined ? e.t : C.t)); }); C.events.length = 0; C.bullets.length = 0; }
    return { n: out.length, at: out, t0 }; };
}`);

console.log('A. the table, the switches and the words');
check('1 the numbers: slow under 60 percent (gap x1.5), bursts under 30 (1.2 s on, 0.8 s dead), 3 spare fighters; both switches ON', J('[CAMP.hurt.low, CAMP.hurt.bad, CAMP.hurt.slowK, CAMP.hurt.burst.join("/"), CAMP.cockpit.spares, CAMP.flags.hurtguns, CAMP.flags.spares]').join() === '0.6,0.3,1.5,1200/800,3,true,true');
check('2 the words are in the content tables and shown only (the voice pack never says them)', J(`[uiText('camp.hurt.wait', { n: 14 }), uiText('camp.hurt.none'), uiText('camp.hurt.spares', { n: 2 }), uiText('camp.hurt.gun1'), uiText('camp.hurt.gun2')]`).join('|') === 'New fighter in 14 s|No fighters left. You fly the cruiser.|Spares 2|Guns slow: repair at the cruiser|Guns failing: repair at the cruiser' && J(`(() => { const f = voicePackFamily('camp.hurt.wait'); return !!f && !!f.why && !f.voice; })()`) === true);

console.log('B. the gun');
const whole = J('__fire(1, 12)'), at61 = J('__fire(0.61, 12)'), slow = J('__fire(0.5, 12)'), bad = J('__fire(0.2, 12)'), bad2 = J('__fire(0.2, 12)');
check('3 whole, and at 61 percent: the gun as ever', whole.n > 20 && at61.n === whole.n, `${whole.n} ${at61.n}`);
check('4 at half his hull: a third fewer shots (the gap is 1.5 times as long)', Math.abs(slow.n - whole.n / 1.5) <= 1.5, `${slow.n} of ${whole.n}`);
const cyc = 2000, inDead = bad.at.filter(t => (t % cyc) >= 1200 + 40).length;
check('5 at a fifth: the gun cuts out in bursts: no shot in the dead 0.8 s of every 2 s of the battle clock, and about 60 percent of the slow gun\'s shots', inDead === 0 && bad.n < slow.n * 0.75 && bad.n > slow.n * 0.4, `${bad.n} of ${slow.n}, in the dead part ${inDead}`);
check('6 the same every run (the battle clock, no random number)', JSON.stringify(bad.at) === JSON.stringify(bad2.at));
check('7 only the fighter he flies: a wing pilot at a fifth of his hull, and his own handed back, have a whole gun', J(`(() => { const C = __mk(0.2), f = __f, m = C.ships.find(u => u.team === 'earth' && u.kind === 'fighter' && u !== f && u.hp > 0); const a = [campHurtStage(C, f), campHurtGunK(C, f)]; let b = [0, 1]; if (m) { m.hp = m.maxHp * 0.1; b = [campHurtStage(C, m), campHurtGunK(C, m)]; } campCockpitGive(C, 'hand'); return a.concat(b, [campHurtStage(C, f), campHurtGunK(C, f), campHurtGunDead(C, f)]); })()`).join() === '2,1.5,0,1,0,1,false');
check('8 a jammed trigger says so to the scene (a gunjam event), and never when the gun is only slow', J(`(() => { const run = share => { const C = __mk(share), f = __f; C.cockpit.input.fire = true; let k = 0; for (let i = 0; i < 90; i++) { f.hp = f.maxHp * share; campStep(C, 1 / 30); k += C.events.filter(e => e.type === 'gunjam').length; C.events.length = 0; } return k; }; return [run(0.2) > 0, run(0.5)]; })()`).join() === 'true,0');
g.run('CAMP.flags.hurtguns = false;'); const off = J('__fire(0.2, 12)'); g.run(`CAMP.flags.hurtguns = true; location = { search: '?campaign=1&hurtguns=0' };`); const addr = J('__fire(0.2, 12)'); g.run(`location = { search: '' };`);
check('9 the switch off, or ?hurtguns=0: a fighter at a fifth fires as a whole one', off.n === whole.n && addr.n === whole.n && J('campHurtOn()') === true, `${off.n} ${addr.n} ${whole.n}`);
check('10 the wing\'s own gun, while a click order flies him, keeps the same rule: dead in the dead part of a burst, 1.5 times the gap', J(`(() => { const C = __mk(0.2), f = __f, foe = { r: 10 }, k = CAMP.fighter; f.cockpit = false; /* as src/campclickord.js makes the call */ C.t = 2000 * 50 + 1500; f.nextShot = 0; const dead = campWingFire(C, f, k, foe, 10, f.rot, true); C.t = 2000 * 50 + 100; f.nextShot = 0; const live = campWingFire(C, f, k, foe, 10, f.rot, true), gap = f.nextShot - C.t; f.hp = f.maxHp; f.nextShot = 0; campWingFire(C, f, k, foe, 10, f.rot, true); const g0 = f.nextShot - C.t; return [dead, live, gap >= k.delay[0] * 1.5 - 1e-6 && gap <= k.delay[1] * 1.5 * 3, g0 <= k.delay[1] * 3]; })()`).join() === 'false,true,true,true');

console.log('C. the hull mends only beside the cruiser');
const mend = J(`(() => { const run = d => { const C = __mk(0.4, d), f = __f, h0 = f.hp; for (let i = 0; i < 300; i++) { f.x = 0; f.y = 0; f.vx = 0; f.vy = 0; C.carrier.x = -d; C.carrier.y = 0; C.carrier.vx = 0; C.carrier.vy = 0; campStep(C, 1 / 30); C.events.length = 0; } return Math.round((f.hp - h0) / f.maxHp * 1000) / 1000; }; return [run(6000), run(CAMP.mend.range + 200), run(300)]; })()`);
check('11 ten seconds far from her (6,000 px, and just outside her mend ring): his hull does not mend; beside her it does', mend[0] === 0 && mend[1] === 0 && mend[2] > 0.1, JSON.stringify(mend));

console.log('D. the spares');
g.run(`{
  window.__wait = (C, secs) => { for (let i = 0; i < secs * 30 && !C.result; i++) { C.ships = C.ships.filter(x => x.team !== 'alien'); campStep(C, 1 / 30); C.events.length = 0; } };
  window.__down = C => { const u = campCockpitFlown(C); C.events.length = 0; u.hp = 1; campHurt(C, u, 50); const ev = C.events.filter(e => e.type === 'pod')[0] || null; const r = { pod: !!ev, out: !!(ev && ev.out), spares: ev ? ev.spares : null, left: campSparesLeft(C), wait: campCockpitPodWait(C), mending: (C.repairs || []).filter(x => x.pod).length, grounded: campGrounded(C), lost: C.lost | 0 }; C.events.length = 0; return r; };
}`);
const D = J(`(() => { const C = __mk(1, 400), out = { start: campSparesLeft(C), pods: [] };
  for (let k = 0; k < 3; k++) { out.pods.push(__down(C)); out['refuse' + k] = campCockpitTake(C) === false; __wait(C, CAMP.repair.pod + 3); if (!C.cockpit) campCockpitTake(C); out['back' + k] = !!campCockpitFlown(C) && campCockpitFlown(C).hp >= campCockpitFlown(C).maxHp - 1e-6; }
  out.last = __down(C); __wait(C, CAMP.repair.pod + 10);
  out.after = { take: campCockpitTake(C), cycle: campCockpitCycle(C, 1), flown: !!campCockpitFlown(C), result: C.result || '', cruiser: C.carrier.hp > 0, mending: (C.repairs || []).filter(x => x.pod).length, wait: campCockpitPodWait(C) };
  out.fresh = campSparesLeft(campNew(1, [], { seed: 4 })); out.lab = campSparesLeft(campNew('lab', [], { seed: 3 })); return out; })()`);
check('12 a mission starts with 3 spare fighters; each of the first three pods uses one (2, 1, 0 left), counts down 20 s and brings a whole fighter back', D.start === 3 && D.pods.map(p => [p.pod, p.out, p.spares, p.left, p.wait, p.mending].join(':')).join(' ') === 'true:false:2:2:20:1 true:false:1:1:20:1 true:false:0:0:20:1' && D.refuse0 && D.back0 && D.back1 && D.back2, JSON.stringify(D));
check('13 shot down with none left: the pod is flown (nothing is charged), no fighter is mended for him, the event says out', D.last.pod && D.last.out && D.last.mending === 0 && D.last.grounded && D.last.wait === 0 && D.last.lost === D.pods[0].lost, JSON.stringify(D.last));
check('14 from then on C gives him no fighter (not the wing\'s either), the mission is not lost by it and goes on', D.after.take === false && D.after.cycle === false && D.after.flown === false && D.after.result === '' && D.after.cruiser && D.after.mending === 0, JSON.stringify(D.after));
check('15 a new battle (a retry, the next mission) has 3 again; the Flight Lab has no limit', D.fresh === 3 && D.lab === -1);
const noLim = J(`(() => { CAMP.flags.spares = false; const C = __mk(1, 400); let ok = campSparesLeft(C) === -1; for (let k = 0; k < 5; k++) { const d = __down(C); ok = ok && d.pod && !d.out && d.spares == null && !d.grounded; __wait(C, CAMP.repair.pod + 3); if (!C.cockpit) campCockpitTake(C); ok = ok && !!campCockpitFlown(C); } CAMP.flags.spares = true; location = { search: '?spares=0' }; const a = campSparesLeft(C); location = { search: '' }; CAMP.cockpit.spares = -1; const b = campSparesLeft(C); CAMP.cockpit.spares = 3; return [ok, a, b]; })()`);
check('16 the switch off, ?spares=0 or a table of -1: no limit, five pods bring five fighters back, as before', noLim.join() === 'true,-1,-1', JSON.stringify(noLim));
const fq = J(`(() => { const k0 = [CAMP.cockpit.fleetq, CAMP.cockpit.fqShip]; CAMP.cockpit.fleetq = 1; CAMP.cockpit.fqShip = 1; const fly = grounded => { const C = __mk(1, 400); CAMP.cockpit.spares = grounded ? 0 : 3; const d = __down(C); CAMP.cockpit.spares = 3; C.nav = null; const c = C.carrier; c.vx = 0; c.vy = 0; const r0 = c.rot; for (let i = 0; i < 60; i++) { C.input.thrust = 1; C.input.turn = 1; campStep(C, 1 / 30); C.events.length = 0; } const sp = Math.hypot(c.vx, c.vy); __wait(C, CAMP.repair.pod + 5); return { on: campFleetQOn(C), grounded: d.grounded, sp: Math.round(sp), turned: Math.abs(c.rot - r0) > 0.05, back: !!campCockpitFlown(C), result: C.result || '' }; };
  const a = fly(true), b = fly(false); CAMP.cockpit.fleetq = k0[0]; CAMP.cockpit.fqShip = k0[1]; return [a, b]; })()`);
check('17 with the fleet orders on (the cruiser is never hand-flown there): out of fighters, the arrows fly the cruiser; with a spare left they do not, and Hale has the stick again by himself after the wait', fq[0].on && fq[0].grounded && fq[0].sp > 5 && fq[0].turned && !fq[0].back && fq[0].result === '' && fq[1].on && !fq[1].grounded && fq[1].sp === 0 && !fq[1].turned && fq[1].back, JSON.stringify(fq));

console.log('E. the words over his bars');
const hud = J(`(() => { const C = __mk(1, 6000), f = __f, o = {}; o.whole = campHurtHudModel(C); f.hp = f.maxHp * 0.5; o.slow = campHurtHudModel(C); f.hp = f.maxHp * 0.2; o.bad = campHurtHudModel(C); f.hp = f.maxHp; C.carrier.x = -400;
  __down(C); o.wait0 = campHurtHudModel(C); __wait(C, 5.5); o.wait5 = campHurtHudModel(C); __wait(C, CAMP.repair.pod); campCockpitTake(C); C.spares = 0; __down(C); o.none = campHurtHudModel(C);
  CAMP.flags.spares = false; CAMP.flags.hurtguns = false; const C2 = __mk(0.2); o.off = campHurtHudModel(C2); CAMP.flags.spares = true; CAMP.flags.hurtguns = true; return o; })()`);
check('18 whole: only the spares ("Spares 3"); hurt: the gun\'s word, slow then failing', hud.whole && hud.whole.sparesText === 'Spares 3' && hud.whole.gun === 0 && !hud.whole.waitText && hud.slow.gunText === 'Guns slow: repair at the cruiser' && hud.bad.gunText === 'Guns failing: repair at the cruiser' && hud.bad.gun === 2, JSON.stringify(hud));
check('19 in the pod: "New fighter in 20 s", counting down (15 s five and a half seconds later), with the spares left', hud.wait0.waitText === 'New fighter in 20 s' && hud.wait0.spares === 2 && hud.wait5.waitText === 'New fighter in 15 s', JSON.stringify([hud.wait0, hud.wait5]));
check('20 none left: "No fighters left. You fly the cruiser." and no count; both switches off: no line at all', hud.none.none === true && hud.none.noneText === 'No fighters left. You fly the cruiser.' && hud.none.wait === 0 && hud.none.spares === -1 && hud.off === null, JSON.stringify([hud.none, hud.off]));
const dom = J(`(() => { const mk = () => { const e = { children: [], style: {}, className: '', textContent: '', appendChild(c) { this.children.push(c); return c; } }; return e; }; const doc0 = document; document = { createElement: mk };
  const C = __mk(0.2, 6000), root = mk(), S = { camp: C, mode: 'play', mp: false, pageHud: { root }, game: { canvas: { getBoundingClientRect: () => ({ left: 0, top: 0, width: 1280, height: 720 }) } } };
  const a = campHurtHudSync(S), H = S.pageHud.hurt, r1 = [root.children.length, H.el.className, H.el.style.display, H.spares.textContent, H.gun.textContent, H.gun.className, H.line.style.display, parseFloat(H.el.style.top) > 300 && parseFloat(H.el.style.top) < 720];
  S.mode = 'pause'; const b = campHurtHudSync(S), r2 = H.el.style.display; document = doc0; return [a, r1, b, r2]; })()`);
check('21 the page line: made once under the page HUD\'s root, over his bars, three ship marks and the failing gun in words; hidden when the flight is not on', dom[0] === true && dom[1].join('|') === '1|ph-hurt||Spares ▲▲▲|Guns failing: repair at the cruiser|ph-hurt-gun bad|none|true' && dom[2] === false && dom[3] === 'none', JSON.stringify(dom));

console.log('F. the smoke');
check('22 the puffs: none whole, thin under 60 percent, thick (quicker, bigger, stronger) under 30; each fades to nothing; the drift is a number of the count, not a random one', J('[campJuiceHurtEvery(0), campJuiceHurtEvery(1) > campJuiceHurtEvery(2), campJuiceHurtEvery(2) > 0, campJuiceHurtAt(0, 2).a > campJuiceHurtAt(0, 1).a, campJuiceHurtAt(500, 2).r > campJuiceHurtAt(500, 1).r, campJuiceHurtAt(CAMPJHURT.thin.ms, 1), campJuiceHurtAt(CAMPJHURT.thick.ms - 1, 2).a < 0.01, campJuiceHurtJit(7) === campJuiceHurtJit(7), Math.abs(campJuiceHurtJit(7)) <= 1]').join() === '0,true,true,true,true,,true,true,true');
g.run(`{ const C = __mk(1, 6000); window.me = __f; me.vx = 200; window.mate = C.ships.find(u => u.team === 'earth' && u.kind === 'fighter' && u !== me && u.hp > 0);
  window.drawn = []; window.GR = { clear() { drawn.length = 0; }, fillStyle(c, a) { this.c = c; this.a = a; }, fillCircle(x, y, r) { drawn.push({ c: this.c, a: this.a, x, y, r }); }, lineStyle() {}, lineBetween() {}, setVisible() { return this; }, setDepth() { return this; }, setBlendMode() { return this; } };
  window.S = { camp: C, mode: 'play', add: { graphics: () => GR }, cameras: { main: { zoom: 1, shake() {} } }, sp: {} }; CAMP.flags.hullsmoke = false; campJuiceReset(S);
  window.frames = k => { for (let i = 0; i < k; i++) { C.t += 16.67; campJuiceFrame(S, 16.67); } }; window.Q = () => S.juice.hurt; }`);
const snap = g.run('JSON.stringify(C)');
const sm = J(`(() => { const o = {}; frames(40); o.whole = Q().list.length; me.hp = me.maxHp * 0.5; frames(60); o.thin = Q().list.length; o.thinLv = Q().list.every(p => p.level === 1 && !p.spark); o.behind = Q().list.every(p => (p.x - me.x) * Math.cos(me.rot) + (p.y - me.y) * Math.sin(me.rot) < 0); o.grey = drawn.length > 0 && drawn.every(d => d.c === CAMPJHURT.thin.color);
  me.hp = me.maxHp * 0.2; frames(80); o.thick = Q().list.length; o.sparks = Q().list.some(p => p.spark); o.hot = drawn.some(d => d.c === CAMPJHURT.spark.color); o.dark = drawn.some(d => d.c === CAMPJHURT.thick.color); o.cap = Q().list.length <= CAMPJHURT.cap;
  me.hp = me.maxHp; if (mate) mate.hp = mate.maxHp * 0.1; frames(90); o.mate = Q().list.length; if (mate) mate.hp = mate.maxHp; me.hp = me.maxHp * 0.2; frames(30); CAMP.flags.hurtguns = false; frames(1); o.off = Q().list.length; CAMP.flags.hurtguns = true; frames(30); location = { search: '?juice=0' }; frames(1); o.juice0 = Q().list.length; location = { search: '' }; me.hp = me.maxHp; return o; })()`);
check('23 whole: no smoke; at half: a thin grey trail behind him, no sparks', sm.whole === 0 && sm.thin >= 3 && sm.thinLv && sm.behind && sm.grey, JSON.stringify(sm));
check('24 at a fifth: more of it, dark, with sparks; never over the cap', sm.thick > sm.thin && sm.sparks && sm.hot && sm.dark && sm.cap, JSON.stringify(sm));
check('25 a hurt wing pilot draws none of it (it is his own fighter\'s); the switch off or ?juice=0 clears it', sm.mate === 0 && sm.off === 0 && sm.juice0 === 0, JSON.stringify(sm));
check('26 the picture wrote nothing to the sim (but the clock the test stepped and the hull it set)', (g.run('window.t1 = C.t; C.t = JSON.parse(' + JSON.stringify(snap) + ').t;'), g.run('JSON.stringify(C)') === snap));
check('27 no error was logged', g.errors.length === 0, g.errors.join(' | '));

console.log(failed ? `\n${failed} of ${n} checks FAILED` : `\nall ${n} checks passed`);
process.exit(failed ? 1 : 0);
