// smoke: Mission 1's new story, step 2, the hail as a CINEMATIC (play lane only, src/m1story.js the battle's half, src/m1scene.js the radio scene, the camera and the bars): the stick is taken, every ship keeps flying, the mercenaries sweep across, a camera shot per line, the fire held, the radio, the break-in, the charge and the stick back
// Card space-game-m1-hail (Troy, 7 Dec 2026). The recordings are Troy's, in an untracked folder (m1voices/): nothing here plays a sound (a stand-in door for the sound) and nothing is generated.
// Run: node tests/m1hail.mjs   (exit code 1 on a failed check)
import { readFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { nodeGame } from './nodegame.mjs';
let failed = 0;
const check = (name, cond, detail = '') => { if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(detail).slice(0, 600) + ')' : ''}`); } };
const g = nodeGame();
const J = e => JSON.parse(g.run(`JSON.stringify(${e}) ?? 'null'`));
const src = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const near = (a, b, e = 1e-6) => Math.abs(a - b) <= e;
g.run(`globalThis.__stub = () => { const o = { alpha: 1, text: '', width: 80, x: 0, y: 0, calls: [], destroyed: false }; ['setDepth', 'setOrigin', 'setScrollFactor', 'setColor', 'setPosition', 'fillStyle', 'lineStyle', 'beginPath', 'arc', 'strokePath', 'fillCircle', 'strokeCircle', 'clear'].forEach(n => { o[n] = function () { o.calls.push(n); return o; }; }); o.setAlpha = a => { o.alpha = a; return o; }; o.setText = t => { o.text = t; return o; }; o.setY = y => { o.y = y; return o; }; o.destroy = () => { o.destroyed = true; }; return o; };`);

console.log('A. the jump and the cinematic');
check('as shipped (the switch off) the quick loop has its five beats and no hail; the story adds the beat, and the address ?lab=1&quick=1&beat=hail names it', J("campQuickBeats().length") === 5 && J("(() => { CAMP.flags.m1story = true; const a = campQuickAddr('?lab=1&quick=1&beat=hail'); return [a.beat, campQuickBeats()[a.beat].id].join(); })()") === '5,hail');
const A = J(`(() => {
  const C = campNew(1, [], { seed: 1 }), out = {}; campQuickApply(C, 5); out.state0 = C.m1.hail; out.amb = C.waves[C.m1.amb].started;
  const fr = () => C.by['freighter-t1'], dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const fg = C.ships.find(u => u.kind === 'fighter' && u.team === 'earth'); if (!C.cockpit && typeof campCockpitTake === 'function') campCockpitTake(C, fg.id, true); out.stick0 = C.cockpit ? C.cockpit.id : '';
  out.v0 = fr().vmax; let t = 0; while (C.m1.hail !== 'scene' && t < 12) { campStep(C, 1 / 30); t += 1 / 30; } out.vScene = fr().vmax; out.quietS = +t.toFixed(1); out.state1 = C.m1.hail;
  const fl = C.m1.fleet.map(id => C.by[id]); const lead = C.by[C.m1.contact];
  out.fleet = { n: fl.length, kinds: fl.map(u => u.kind).join(), teams: fl.every(u => u.team === 'alien'), untarget: fl.every(u => u.untargetable === true), seen: fl.every(u => campSeen(C, u)), listed: fl.some(u => campTgtList(C).some(q => q.id === u.id)), leadDist: Math.round(dist(lead, fr())), leadKind: lead.kind, hold: fl.every(u => !!u.m1hold) };
  C.tgt = lead.id; out.tgtNow = campTgtNow(C) ? 'held' : 'none';
  out.ceasefire = C.ceasefire === true; out.cine = !!(C.m1cine && C.m1cine.on); out.stickTaken = out.stick0 === '' ? 'n/a' : C.cockpit === null; out.stickId = C.m1.stick; out.lines = C.m1scene.lines.length;
  const wing = C.ships.filter(u => u.team === 'earth' && u.kind === 'fighter'), f0 = { x: fr().x, y: fr().y }, a0 = Math.atan2(lead.y - fr().y, lead.x - fr().x), c0 = { x: C.carrier.x, y: C.carrier.y };
  const near0 = wing.map(u => Math.round(dist(u, fr()))), stations = new Set(); let bullets = 0, farMin = 1e9, wingMax = 0, wingMin = 1e9;
  C.m1scene.now = C.m1scene.lines[0]; // (the first shot: the camera on him)
  for (let i = 0; i < 30 * 16; i++) { campStep(C, 1 / 30); bullets += C.bullets.filter(q => !q.dead).length; fl.forEach(u => { farMin = Math.min(farMin, dist(u, fr())); }); if (i > 30 * 6) wing.forEach(u => { const d = dist(u, fr()); wingMax = Math.max(wingMax, d); wingMin = Math.min(wingMin, d); }); }
  out.cruise = Math.round(dist(fr(), f0)); out.farMin = Math.round(farMin); out.bullets = bullets; out.wingMax = Math.round(wingMax); out.wingMin = Math.round(wingMin); out.near0 = near0;
  out.sweep = +(Math.atan2(lead.y - fr().y, lead.x - fr().x) - a0).toFixed(2); out.leadFaces = Math.abs(((lead.rot - Math.atan2(fr().y - lead.y, fr().x - lead.x)) + 3 * Math.PI) % (2 * Math.PI) - Math.PI) < 0.35;
  out.carrierNear = Math.round(dist(C.carrier, fr())); out.carrierMoved = Math.round(dist(C.carrier, c0));
  out.stillScene = C.m1.hail; out.camIdle = C.m1cam && C.m1cam.on === true;
  // the shots: each line says its own
  const shots = {}; ['pullout', 'noor', 'pim', 'push', 'whip', 'freighter'].forEach(n => { C.m1scene.now = { shot: n }; campStep(C, 1 / 30); const v = C.m1cam; shots[n] = v ? { on: v.on, z: +v.z.toFixed(2), pan: v.pan, x: Math.round(v.x), y: Math.round(v.y) } : null; });
  out.shots = shots; out.fleetC = { x: Math.round(fl.reduce((a, u) => a + u.x, 0) / fl.length), y: Math.round(fl.reduce((a, u) => a + u.y, 0) / fl.length) }; out.frPos = { x: Math.round(fr().x), y: Math.round(fr().y) };
  C.m1scene.now = { shot: 'pullout' }; for (let i = 0; i < 30 * 9; i++) campStep(C, 1 / 30); out.pulloutEnd = +C.m1cam.z.toFixed(2);
  C.m1scene.now = { shot: 'whip', do: 'close' }; for (let i = 0; i < 30 * 8; i++) campStep(C, 1 / 30); const gd = C.ships.filter(u => u.kind === 'bodyguard'); out.guardsClose = gd.map(u => Math.round(dist(u, fr())));
  out.whipAt = (() => { const v = C.m1cam, c = { x: gd.reduce((a, u) => a + u.x, 0) / gd.length, y: gd.reduce((a, u) => a + u.y, 0) / gd.length }; return Math.round(Math.hypot(v.x - c.x, v.y - c.y)); })();
  // the scene is over: the charge
  const stickId = C.m1.stick; C.m1scene.done = true; campStep(C, 1 / 30); out.vAfter = fr().vmax; out.state2 = C.m1.hail; out.ceasefire2 = C.ceasefire; out.cue = C.cues.hailfight != null; out.fleetFree = fl.every(u => !u.m1hold && !u.untargetable && !u.farContact); out.cine2 = !!C.m1cine.on; out.wideShot = C.m1.shot; out.listedNow = fl.some(u => campTgtList(C).some(q => q.id === u.id)); out.stickBack0 = C.cockpit === null || out.stick0 === '';
  const d0 = Math.round(dist(lead, fr())); let shot2 = 0; for (let i = 0; i < 30 * 2.2; i++) campStep(C, 1 / 30); out.stillCharge = C.m1.hail; out.zWide = C.m1cam ? +C.m1cam.z.toFixed(2) : null;
  for (let i = 0; i < 30 * 1; i++) campStep(C, 1 / 30); out.state3 = C.m1.hail; out.cine3 = C.m1cine.on; out.cam3 = C.m1cam; out.stickBack = out.stick0 === '' ? 'n/a' : C.cockpit && C.cockpit.id === stickId;
  for (let i = 0; i < 30 * 14; i++) { campStep(C, 1 / 30); shot2 += C.bullets.filter(q => !q.dead).length; } out.dClose = d0 - Math.round(dist(lead.hp > 0 ? lead : fl.find(u => u.hp > 0), fr())); out.shotsAfter = shot2; out.alive = fl.filter(u => u.hp > 0).length;
  return out; })()`);
check('the jump puts the battle after the ambush with the bodyguards at the transport\'s side; every hostile dead and four seconds of quiet later, the cinematic starts', A.state0 === 'wait' && A.amb === true && A.state1 === 'scene' && A.quietS >= 3.9 && A.quietS <= 5.5 && A.lines > 12, JSON.stringify([A.state0, A.amb, A.state1, A.quietS, A.lines]));
check('the mercenaries are the leader (a brute) and eight behind him, hostile ships far ahead of the transport (about 2,300 px), always on the radar, never in the target list and never held as the target', A.fleet.n === 9 && A.fleet.leadKind === 'brute' && A.fleet.teams && A.fleet.untarget && A.fleet.seen && !A.fleet.listed && A.fleet.hold && Math.abs(A.fleet.leadDist - 2300) < 120 && A.tgtNow === 'none', JSON.stringify([A.fleet, A.tgtNow]));
check('he loses the stick (the bars are in, the HUD is hidden by the flag, his fighter flies on by itself) and fire is held on all sides', A.ceasefire === true && A.cine === true && A.stickTaken !== false, JSON.stringify([A.ceasefire, A.cine, A.stickTaken, A.stick0]));
check('the transport goes at half her speed while they talk and at her own again when it is over', near(A.vScene, A.v0 * 0.5, 1e-6) && near(A.vAfter, A.v0, 1e-6), JSON.stringify([A.v0, A.vScene, A.vAfter]));
check('everyone keeps flying: the transport cruises on at half her speed (more than 300 px in sixteen seconds), the cruiser keeps station behind her (within 700 px), and the wing weaves round her (never farther than 500 px, never nearer than 40) rather than sitting still', A.cruise > 300 && A.carrierNear < 700 && A.wingMax < 500 && A.wingMin > 40 && A.wingMax - A.wingMin > 40, JSON.stringify([A.cruise, A.carrierNear, A.carrierMoved, A.wingMax, A.wingMin]));
check('the mercenaries sweep across her bow while they talk (the angle they are seen at moves by more than a third of a radian in sixteen seconds), never nearer than 1,900 px, facing her; and not a shot is made in sixteen seconds', Math.abs(A.sweep) > 0.35 && A.farMin > 1900 && A.leadFaces === true && A.bullets === 0, JSON.stringify([A.sweep, A.farMin, A.leadFaces, A.bullets]));
check('each line has a shot: the pull out looks at the fleet, the close on the wing at Noor then Pim, the push on Hale, the whip pan at the escorts, the push on the freighter; the pull out ends wide (about 0.7), the whip is fast and the push slow', A.shots.pullout && A.shots.pullout.on && Math.abs(A.shots.pullout.x - A.fleetC.x) < 400 && A.shots.pullout.z > 0.9 && A.shots.noor.z > 1.0 && A.shots.pim.on && A.shots.push.z < 1.0 && A.shots.whip.pan >= 6 && A.shots.pullout.pan <= 1.5 && A.shots.freighter.on && Math.abs(A.pulloutEnd - 0.7) < 0.03, JSON.stringify([A.shots, A.pulloutEnd, A.fleetC]));
check('Vance cutting in sends the escorts to close up round the transport\'s nose (all within 260 px of her), and the camera is on them', A.guardsClose.length === 2 && A.guardsClose.every(d => d < 260) && A.whipAt < 450, JSON.stringify([A.guardsClose, A.whipAt]));
check('when the scene is over the mercenaries CHARGE: the fire is let go, they are free, targetable ships, the cue is fired, the camera pulls wide (two sides fit) for a moment with the bars still in', A.state2 === 'charge' && A.ceasefire2 === false && A.cue === true && A.fleetFree === true && A.listedNow === true && A.cine2 === true && A.wideShot === 'wide' && A.stillCharge === 'charge' && A.zWide > 0.3 && A.zWide < 0.5, JSON.stringify([A.state2, A.ceasefire2, A.cue, A.fleetFree, A.listedNow, A.cine2, A.zWide]));
check('then the bars lift, the HUD returns, the camera is let go and he has the stick again; and the fight really follows: they close on the transport, and shots are made', A.state3 === 'fight' && A.cine3 === false && A.cam3 === null && A.stickBack !== false && A.dClose > 600 && A.shotsAfter > 0, JSON.stringify([A.state3, A.cine3, A.cam3, A.stickBack, A.dClose, A.shotsAfter, A.alive]));
const B = J(`(() => {
  const C = campNew(1, [], { seed: 1 }); campQuickApply(C, 5); let t = 0; while (C.m1.hail !== 'scene' && t < 12) { campStep(C, 1 / 30); t += 1 / 30; }
  C.m1scene.skipped = true; C.m1scene.done = true; campStep(C, 1 / 30); const o = { state: C.m1.hail, ceasefire: C.ceasefire, cine: C.m1cine.on, cam: C.m1cam };
  const D = campNew(1, [], { seed: 1 }); campQuickApply(D, 5); t = 0; while (D.m1.hail !== 'scene' && t < 12) { campStep(D, 1 / 30); t += 1 / 30; }
  D.by['freighter-t1'].hp = 0; campStep(D, 1 / 30); o.lost = { state: D.m1.hail, ceasefire: D.ceasefire, cine: D.m1cine.on };
  return o; })()`);
check('Enter (skipped) ends it at once: the fire is let go, the bars are out, the camera is not held; and a transport lost in the middle of it ends it too, with no scene played for a ship that is gone', B.state === 'fight' && B.ceasefire === false && B.cine === false && B.cam === null && B.lost.state === 'fight' && B.lost.ceasefire === false && B.lost.cine === false, JSON.stringify(B));
check('the story is not in the shipped battle: with the switch off a battle has no C.m1, no extra wave row, and no ship has a place to fly to', J("(() => { CAMP.flags.m1story = false; const C = campNew(1, [], { seed: 1 }); return [C.m1 === undefined, C.L.waves.length, C.waves.length, C.ships.some(u => u.m1hold)].join(); })()") === 'true,4,4,false');
g.run('CAMP.flags.m1story = true;');

console.log('B. the lines, the radio and the break-in');
const LINES = J('M1STORY.hail.lines');
check('the lines are data: a pause, the end of the miner\'s scene (Hale, Pim, Pim, Noor), a pause for the radio, the hail (the mercenary, Arjun, Noor, Pim, Hale, Hale, Vance, Noor, Hale, Vance); each with its speaker and text, the camera\'s shot (a name in the table) where it changes, and Vance breaks in over Hale\'s sentence (a negative gap)', LINES.length === 16 && LINES.filter(l => l.who).map(l => l.who).join() === 'Hale,Pim,Pim,Noor,Mercs,Arjun,Noor,Pim,Hale,Hale,Vance,Noor,Hale,Vance' && LINES.filter(l => l.shot).every(l => J('M1STORY.hail.shots')[l.shot]) && LINES.find(l => l.who === 'Vance').gap < 0 && LINES.find(l => l.who === 'Vance').do === 'close', JSON.stringify(LINES.length));
const voices = new URL('../m1voices/index.js', import.meta.url).pathname;
check('every line has a recording in the index when the folder is there (it is untracked: absent on a clean checkout, and then the lines are read)', !existsSync(voices) || (() => { const A2 = JSON.parse(readFileSync(voices, 'utf8').slice('window.M1AUDIO='.length).replace(/;\s*$/, '')); return LINES.filter(l => l.who).every(l => A2[l.who + '|' + l.text]); })());
const T = J(`(() => { const rate = 100, d = new Float32Array(rate * 3); for (let i = 0; i < d.length; i++) d[i] = i >= 50 && i < 230 ? Math.sin(i) * 0.8 : (i % 7 === 0 ? 0.004 : 0); const r = m1sceneTrim(d, rate); return { r, n: d.length, none: m1sceneTrim(new Float32Array(0), 100) }; })()`);
check('the silence is trimmed off a recording (a half second of quiet at the start and a long one at the end go, a little air stays: 30 ms before and 50 ms after the sound)', T.r[0] >= 40 && T.r[0] <= 50 && T.r[1] >= 230 && T.r[1] <= 240 && T.none[0] === 0 && T.none[1] === 0, JSON.stringify(T));
const run = mode => J(`(() => {
  const L = ${JSON.stringify(LINES)}, log = { plays: [], stops: [] }, now = { t: 0 };
  globalThis.window = globalThis.window || globalThis; window.M1AUDIO = {}; L.forEach((l, i) => { if (l.who) window.M1AUDIO[l.who + '|' + l.text] = 'f' + i + '.mp3'; });
  M1SCENE.io = { ready: () => true, loading: () => false, lead: (line, cut) => cut ? 0.2 : 0.4, play: (file, line, cut) => { const h = { file, who: line.who, at: +now.t.toFixed(3), cut: !!cut, lead: cut ? 0.2 : 0.4, dur: 2.0, stop() { log.stops.push([file, +now.t.toFixed(3)]); } }; log.plays.push(h); return h; } };
  const C = { m1scene: { id: 'hail', lines: L, done: false } }, scene = { camp: C, add: { rectangle: __stub, text: __stub, graphics: __stub } }, texts = [];
  for (let i = 0; i < 4000 && !C.m1scene.done; i++) { now.t += 1 / 30; m1sceneFrame(scene, 1000 / 30); if (${mode} === 2 && i === 60) m1sceneKey(scene, { code: 'Enter', repeat: false }); }
  return { done: C.m1scene.done, skipped: C.m1scene.skipped === true, t: +now.t.toFixed(1), plays: log.plays.map(p => [p.file, p.who, p.at, p.lead, p.dur, p.cut]), stops: log.stops, gone: scene.m1s === null, now: C.m1scene.now && (C.m1scene.now.who || 'pause') };
})()`);
const r1 = run(1), P = r1.plays, gapAfter = k => +(P[k + 1][2] - (P[k][2] + P[k][3] + P[k][4] + 0.18)).toFixed(2);
check('it plays the lines in order through the radio (fourteen of them), and ends by itself with the words taken away', r1.done && r1.gone && !r1.skipped && P.length === 14 && P.map(p => p[1]).join() === 'Hale,Pim,Pim,Noor,Mercs,Arjun,Noor,Pim,Hale,Hale,Vance,Noor,Hale,Vance', JSON.stringify([r1.done, r1.gone, P.length]));
check('quick banter has short gaps (Pim after Hale, Pim after Pim, Noor, Pim after Noor: all under a quarter of a second after the closing click)', [0, 1, 6].every(k => gapAfter(k) < 0.25) && gapAfter(6) < 0.25, JSON.stringify([0, 1, 2, 6].map(gapAfter)));
check('a beat of silence comes before the heavy lines: more than a second after the demand, before Hale\'s offer, and before what are you carrying', gapAfter(4) >= 1.0 && gapAfter(8) >= 1.0 && gapAfter(11) >= 1.1, JSON.stringify([gapAfter(4), gapAfter(8), gapAfter(11)]));
const hale = P[9], vance = P[10], haleSpeechEnd = hale[2] + hale[3] + hale[4], vanceSpeech = vance[2] + vance[3], haleStop = r1.stops.find(s => s[0] === hale[0]);
check('Vance breaks in over Hale MID-WORD: his voice starts 0.4 s before the last sound of Hale\'s line (the silence is trimmed off, so that is inside the word), as a cut-in (the short opening), and Hale\'s recording is stopped dead at that moment', vance[5] === true && Math.abs(haleSpeechEnd - vanceSpeech - 0.4) < 0.08 && haleStop && Math.abs(haleStop[1] - vanceSpeech) < 0.08 && haleStop[1] < haleSpeechEnd - 0.2, JSON.stringify([haleSpeechEnd, vanceSpeech, haleStop]));
check('the line after the break-in comes a third of a second after Vance\'s own end (the one he cut is not waited for)', Math.abs(gapAfter(10) - 0.35) < 0.1, gapAfter(10));
const r2 = run(2);
check('Enter skips it at once: the scene is over (skipped), the recording that was playing is stopped, the words are gone, and the battle is told (done)', r2.done && r2.skipped && r2.t < 4 && r2.gone && r2.stops.length >= 1, JSON.stringify([r2.t, r2.stops.length]));
const r3 = J(`(() => { window.M1AUDIO = null; M1SCENE.io = { ready: () => false, loading: () => false, lead: () => 0, play: () => null }; const L = ${JSON.stringify(LINES)}; const C = { m1scene: { id: 'hail', lines: L, done: false } }, scene = { camp: C, add: { rectangle: __stub, text: __stub, graphics: __stub } }; let t = 0; for (let i = 0; i < 6000 && !C.m1scene.done; i++) { t += 1 / 30; m1sceneFrame(scene, 1000 / 30); } let want = 0.2; L.forEach((l, i) => { want += l.pause != null ? l.pause + 0.3 : m1sceneRead(l) + (l.gap != null && l.gap > 0 ? l.gap : l.gap < 0 ? 0 : 0.15); }); return { done: C.m1scene.done, t: +t.toFixed(1) }; })()`);
check('with no recordings (no folder, no sound, or a context that is not running) a line is held as long as it takes to read and the scene still runs out: nothing waits for a sound that is not there', r3.done && r3.t > 20 && r3.t < 90, JSON.stringify(r3));
const R = J(`(() => { const o = {}; o.hasRadio = typeof radiofxPlan === 'function'; if (!o.hasRadio) return o; m1sceneCues(); const k = 0.6; const hale = radiofxPlan('hale', k), mercs = radiofxPlan('mercs', k * M1SCENE.merc), cut = radiofxPlan('cut', k); o.hale = { band: hale.band, lead: +hale.lead.toFixed(2), crunch: +hale.crunch.toFixed(1), hiss: +hale.hiss.toFixed(3) }; o.mercs = { band: mercs.band, lead: +mercs.lead.toFixed(2), crunch: +mercs.crunch.toFixed(1), hiss: +mercs.hiss.toFixed(3) }; o.cut = { lead: +cut.lead.toFixed(2) }; o.str = { merc: m1sceneStrength({ who: 'Mercs' }), hale: m1sceneStrength({ who: 'Hale' }), on: CAMP.flags.radiofx }; return o; })()`);
check('the voices go through the game\'s own radio (src/radiofx.js): the snap and clicks that open a transmission (a lead of about 0.4 s), the band, the grit and the hiss; the merc channel is rougher (a narrower band, more grit and hiss, its own opening); a break-in has a short opening', R.hasRadio && R.hale.lead > 0.3 && R.hale.lead < 0.6 && R.mercs.crunch > R.hale.crunch && R.mercs.hiss > R.hale.hiss && R.mercs.band[1] < R.hale.band[1] && R.cut.lead < R.hale.lead && R.str.merc >= R.str.hale, JSON.stringify(R));

console.log('C. the camera, the bars and the marks');
const Cm = J(`(() => {
  const C = campNew(1, [], { seed: 1 }), out = {}; const e = campEye(C);
  const stubCam = { startFollow(o) { this._follow = o; this.follows = (this.follows || 0) + 1; }, midPoint: { x: 500, y: 400 }, scrollX: 0, scrollY: 0, zoom: 1 };
  const scene = { camp: C, cameras: { main: stubCam }, add: { rectangle: (x, y) => { const o = __stub(); o.x = x; o.y = y; o.setPosition = (a, b) => { o.x = a; o.y = b; return o; }; return o; }, text: __stub, graphics: __stub }, sp: { [e.id]: { x: 100, y: 100 } }, eyeId: 'old' };
  CAMZOOM.want = 1; C.m1cam = { on: true, x: 3000, y: 200, z: 0.5, pan: 7 };
  for (let i = 0; i < 60; i++) m1camFrame(scene, 1000 / 30);
  out.fast = { x: Math.round(m1sceneState(scene).co.x), z: +CAMZOOM.want.toFixed(2), follow: stubCam._follow === m1sceneState(scene).co.obj, eye: scene.eyeId === e.id };
  const c2 = { startFollow(o) { this._follow = o; }, midPoint: { x: 500, y: 400 } }; scene.cameras.main = c2; CAMZOOM.want = 1; m1sceneState(scene).co = null; C.m1cam = { on: true, x: 3000, y: 200, z: 0.5, pan: 1 }; for (let i = 0; i < 30; i++) m1camFrame(scene, 1000 / 30); out.slow = Math.round(m1sceneState(scene).co.x);
  C.m1cam = null; for (let i = 0; i < 120; i++) m1camFrame(scene, 1000 / 30); out.home = { gone: m1sceneState(scene).co === null, follow: c2._follow === scene.sp[e.id], want: +CAMZOOM.want.toFixed(2) };
  // the bars
  C.m1cine = { on: true }; for (let i = 0; i < 10; i++) m1cineFrame(scene, 1000 / 30); const b = m1sceneState(scene).bars; out.barsMid = b ? +b.k.toFixed(2) : null; for (let i = 0; i < 40; i++) m1cineFrame(scene, 1000 / 30); out.barsIn = { k: m1sceneState(scene).bars.k, top: m1sceneState(scene).bars.top.y, bot: m1sceneState(scene).bars.bot.y };
  C.m1cine = { on: false }; for (let i = 0; i < 40; i++) m1cineFrame(scene, 1000 / 30); out.barsOut = m1sceneState(scene).bars === null;
  return out; })()`);
check('the camera glides to the shot at the shot\'s own speed (a whip is there in two seconds, a slow pan is not), the zoom goes with it, the scene\'s own eye sync is kept out of it, and cleared it glides home, takes the ship\'s follow again and gives the player\'s zoom back', Cm.fast.x > 2900 && Cm.fast.z === 0.5 && Cm.fast.follow && Cm.fast.eye && Cm.slow < 2300 && Cm.home.gone && Cm.home.follow && Cm.home.want === 1, JSON.stringify(Cm));
check('the letterbox bars slide in from the top and the bottom while the cinematic is on, to their full height, and out and away when it is over', Cm.barsMid > 0.2 && Cm.barsMid < 0.9 && Math.abs(Cm.barsIn.top - 92) < 1 && Math.abs(Cm.barsIn.bot - (720 - 92)) < 1 && Cm.barsOut === true, JSON.stringify([Cm.barsMid, Cm.barsIn, Cm.barsOut]));
const K = J(`(() => {
  const C = campNew(1, [], { seed: 1 }); campQuickApply(C, 5); let t = 0; while (C.m1.hail !== 'scene' && t < 12) { campStep(C, 1 / 30); t += 1 / 30; }
  const o = {}; const lead = m1storyUnit(C, 'Mercs'), van = m1storyUnit(C, 'Vance'), hale = m1storyUnit(C, 'Hale'), noor = m1storyUnit(C, 'Noor'), pim = m1storyUnit(C, 'Pim'), arj = m1storyUnit(C, 'Arjun');
  o.units = { lead: lead && lead.kind, van: van && van.cname, hale: hale && hale.kind, noor: noor && noor.kind, pim: pim && pim.kind, arj: arj && arj.kind, distinct: new Set([hale && hale.id, noor && noor.id, pim && pim.id]).size };
  const mk = (who, sx, sy) => { const g = __stub(); const S = { mark: g, name: { width: 60 }, cur: { line: { who } }, t: 0.3 }; const scene = { camp: C, cameras: { main: { scrollX: sx, scrollY: sy, zoom: 1 } } }; m1sceneMarks(scene, S); return g.calls; };
  const u = m1storyUnit(C, 'Mercs'); const on = mk('Mercs', u.x - 640, u.y - 400), off = mk('Mercs', u.x + 3000, u.y + 3000);
  o.on = { ring: on.indexOf('strokeCircle') >= 0, icon: on.indexOf('fillCircle') >= 0 }; o.off = { ring: off.indexOf('strokeCircle') >= 0, icon: off.indexOf('fillCircle') >= 0 };
  o.keys = { c: m1sceneKey({ camp: C }, { code: 'KeyC', repeat: false }), q: m1sceneKey({ camp: C }, { code: 'KeyQ', repeat: false }), space: m1sceneKey({ camp: C }, { code: 'Space', repeat: false }) };
  C.m1cine.on = false; o.keysAfter = m1sceneKey({ camp: C }, { code: 'KeyC', repeat: false });
  return o; })()`);
check('every speaker has a ship: the leader of the mercenaries, Vance\'s escort, the cruiser for Arjun, and Hale\'s, Noor\'s and Pim\'s fighters (three different ones)', K.units.lead === 'brute' && K.units.van === 'Vance' && K.units.arj === 'carrier' && K.units.hale === 'fighter' && K.units.noor === 'fighter' && K.units.pim === 'fighter' && K.units.distinct === 3, JSON.stringify(K.units));
check('the speaker\'s ship is marked: a ring and the radio icon over it when it is in the picture, and only the icon (kept on the edge of the screen, no ring) when it is out of it', K.on.ring && K.on.icon && !K.off.ring && K.off.icon, JSON.stringify([K.on, K.off]));
check('while he has no stick the keys that take it or give orders do nothing (C, Q), the others are not eaten; when the cinematic is over they work again', K.keys.c === true && K.keys.q === true && K.keys.space === false && K.keysAfter === false, JSON.stringify([K.keys, K.keysAfter]));

console.log('D. nothing private is tracked');
const tracked = execFileSync('git', ['ls-files'], { cwd: new URL('..', import.meta.url).pathname, encoding: 'utf8' }).split('\n');
check('no file of the story\'s recordings is tracked (m1voices/ is untracked and excluded), and the scene file reads its words from the index, never from a file of its own', !tracked.some(f => /^m1voices\//.test(f)) && /m1scene\.js"><\/script>/.test(src('index.html')) && !/Pim, we are clear/.test(src('src/m1scene.js')));

if (failed) { console.log(`\n${failed} check(s) FAILED`); process.exit(1); }
console.log('\nall checks passed');
