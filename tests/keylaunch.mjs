// smoke: he launches and docks by his own key (Troy, 18 Dec 2026; src/campkeylaunch.js): the launch holds in the bay through deck control's flight status check until the thrust key, "DOWN ARROW  dock" stands only beside the cruiser when docking is allowed and the brake key is key 0's own press; ?keylaunch=0 is the launch that plays by itself (plain Node)
// Run: node tests/keylaunch.mjs   (exit code 1 on a failed check)
//   A  the rule, pure: the check's lines in order, the hurry key, the prompt's words, the thrust key
//   B  the launch itself (src/rearbaydraw.js) on a stand-in scene: held on its first frame, no skip, then his key and it plays to the flight; the way home after a win is not held
//   C  the dock: the prompt only in range and allowed; Down starts key 0's own way home; 0 as it was
//   D  the switch off: as before, to the number; the wiring
import { readFileSync } from 'node:fs';
import { nodeGame } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(typeof detail === 'string' ? detail : JSON.stringify(detail)).slice(0, 700) + ')' : ''}`); } };
const rd = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const SCENE = `(() => {
  const C = campNew(1, [], { seed: 1 }); campCockpitStartPilot(C);
  const log = { sfx: [], said: [] };
  const stub = () => { const o = { alpha: 1, visible: true, text: '', setDepth() { return o; }, setBlendMode() { return o; }, strokePath() {}, beginPath() {}, arc() {}, moveTo() {}, lineTo() {}, fillRect() {}, strokeRect() {}, fillTriangle() {}, strokePoints() {}, setOrigin() { return o; }, setScrollFactor() { return o; }, setAlpha(a) { o.alpha = a; return o; }, setText(t) { o.text = t; return o; }, setVisible(v) { o.visible = v; return o; }, destroy() { o.gone = true; }, clear() {}, fillStyle() {}, fillPoints() {}, lineStyle() {}, lineBetween() {}, strokeCircle() {}, fillCircle() {} }; return o; };
  const shape = () => { const g = { clear() {}, fillStyle() {}, fillPoints() {}, createGeometryMask() { return { g, destroy() {} }; }, destroy() {} }; return g; };
  const pic = id => { const o = { id, mask: null, depth: 4, setMask(m) { o.mask = m; return o; }, clearMask() { o.mask = null; return o; }, setDepth(d) { o.depth = d; return o; }, setAlpha() { return o; }, setVisible() { return o; }, setScale() { return o; }, setPosition() { return o; } }; return o; };
  const cs = { alpha: 1, setAlpha(a) { cs.alpha = a; return cs; } };
  const cam = { scrollX: 0, scrollY: 0, zoom: 0.8, stopFollow() {}, setZoom(z) { cam.zoom = z; return cam; }, setScroll(x, y) { cam.scrollX = x; cam.scrollY = y; return cam; }, startFollow() {}, fadeOut() {} };
  const sp = { [C.carrier.id]: cs }; C.ships.filter(u => u.team === 'earth' && u.kind === 'fighter').forEach(u => { sp[u.id] = pic(u.id); });
  const scene = { camp: C, sp, cameras: { main: cam }, add: { graphics: stub, text: stub, rectangle: stub }, make: { graphics: shape }, events: { on() {}, off() {}, once() {} }, input: { on() {}, off() {} }, mode: 'play', P: { level: 1 }, children: { list: [] }, eyeId: 'x', ctlBanner() {} };
  globalThis.sfx = n => { log.sfx.push(n); }; globalThis.shipcompSay = t => { log.said.push(t); };
  return { C, scene, log };
})()`;
function mk(opts = {}, addr = '') {
  const g = nodeGame(Object.assign({ keylaunch: 'table' }, opts));
  g.run('CAMPKEYLAUNCH.autoLaunch = false'); // (Troy 20 Dec: the game launches by itself, CAMPKEYLAUNCH.autoLaunch; these checks are of the held launch under the switch)
  const J = e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`));
  g.run(`{ location = { search: '${addr}', pathname: '/index.html' }; look3dSet(true); CAMP.flags.cockpit = true; }`);
  return { g, J, run: s => g.run(`{ ${s} }`) };
}
const P = mk(), J = P.J;
const LINES = ['Flight status check.', 'Wing ready.', 'Shields up.', 'Hull sound.', 'Hale, you are clear.'];

console.log('A. the rule');
check('1 the switch is ON in the table; a node suite that has no word of it has it off (tests/nodegame.mjs)', J('campKeyLaunchOn()') === true && mk({ keylaunch: false }).J('campKeyLaunchOn()') === false);
check('2 the caps are the key table\'s: UP ARROW and DOWN ARROW; W is not a thrust key', J('[campKeyLaunchCap("up"), campKeyLaunchCap("down")]').join() === 'UP ARROW,DOWN ARROW' && J('campKeyIs("up", "KeyW")') === false && J('campKeyIs("up", "ArrowUp") && campKeyIs("down", "ArrowDown")') === true);
check('3 the long check: five lines of deck control, in order; the short one (a retry): only the last', J('campKeyLaunchNew("long").keys.map(k => uiText(k))').join('|') === LINES.join('|') && J('campKeyLaunchNew("short").keys.map(k => uiText(k))').join('|') === LINES[4] && J('uiText("walkin.launch.tower")') === 'Deck control');
{
  const seen = J(`(() => { const S = campKeyLaunchNew('long'), out = []; for (let i = 0; i < 600; i++) { const v = campKeyLaunchView(S); if (!out.length || out[out.length - 1][0] !== v.line) out.push([v.line, v.prompt]); else out[out.length - 1][1] = v.prompt; campKeyLaunchStep(S, 1000 / 60); } return { out, go: S.go, done: S.done, i: S.i }; })()`);
  check('4 left alone the check shows its lines one at a time, each ' + J('CAMPKEYLAUNCH.lineMs') + ' ms, and stops on the last; the prompt comes only under the last line; nothing launches (ten seconds)', seen.out.map(x => x[0]).join('|') === LINES.join('|') && seen.out.slice(0, 4).every(x => x[1] === '') && seen.out[4][1] === 'UP ARROW  undock' && seen.go === false && seen.done === true && seen.i === 4, seen);
}
check('5 the prompt\'s words: "UP ARROW  undock" and "DOWN ARROW  dock" (the cap, two spaces, the word)', J('uiText("keylaunch.prompt.undock", { key: campKeyLaunchCap("up") })') === 'UP ARROW  undock' && J('uiText("keylaunch.prompt.dock", { key: campKeyLaunchCap("down") })') === 'DOWN ARROW  dock');
check('6 Enter and Space hurry the check a line at a time and never launch; on the last line they do nothing', J(`(() => { const S = campKeyLaunchNew('long'), r = []; ['Enter', 'Space', 'NumpadEnter', 'Enter', 'Enter', 'Space'].forEach(c => { const k = campKeyLaunchKey(S, c); r.push([S.i, !!k.next, !!k.go, k.used]); }); return [r, S.go, S.done]; })()`).toString() === [[[1, true, false, true], [2, true, false, true], [3, true, false, true], [4, true, false, true], [4, false, false, true], [4, false, false, true]], false, true].toString());
check('7 Escape, a click\'s keys, the other arrows, 0 and letters are swallowed in the hold and launch nothing', J(`(() => { const S = campKeyLaunchNew('long'); return ['Escape', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Digit0', 'KeyW', 'KeyQ', 'Tab'].map(c => { const k = campKeyLaunchKey(S, c); return k.used && !k.go && !k.next; }).concat([S.go, S.i]); })()`).join() === 'true,true,true,true,true,true,true,true,false,0');
check('8 the thrust key launches: at the prompt, and during the check too; after it the rule is out of the way', J(`(() => { const a = campKeyLaunchNew('long'); for (let i = 0; i < 600; i++) campKeyLaunchStep(a, 16); const ra = campKeyLaunchKey(a, 'ArrowUp'); const b = campKeyLaunchNew('long'), rb = campKeyLaunchKey(b, 'ArrowUp'); return [ra.go, a.go, rb.go, b.go, campKeyLaunchKey(a, 'ArrowUp').used, campKeyLaunchView(a), campKeyLaunchStep(a, 16)]; })()`).join() === 'true,true,true,true,false,,false');
check('9 the rule\'s file is pure: no Phaser, no page, no clock outside the drawn chip', (() => { const s = rd('src/campkeylaunch.js'), pure = s.slice(0, s.indexOf('// ---- the dock prompt, drawn')).replace(/\/\/.*$/gm, ''); return !/\b(Phaser|document|window|localStorage|setTimeout|Date|Math\.random)\b/.test(pure); })());

console.log('B. the launch');
P.run(`globalThis.__E = ${SCENE}; globalThis.__run = k => { const S = __E.scene; for (let i = 0; i < k && S.mode === 'bay'; i++) { rbayFrame(S, 1000 / 60); if (S.bay) rbayPost(S); } };`);
const b0 = J(`(() => { const S = __E.scene, ok = rbayStart(S, 'long'); return { ok, mode: S.mode, hold: !!S.bay.hold, t: S.bay.t, hint: S.bay.hint.visible, txt: S.bay.txt.text, tower: S.bay.tower.text, prompt: S.bay.prompt.text }; })()`);
check('10 the launch starts and is HELD on its first frame: the mode is the bay\'s, the first line of the check is up under DECK CONTROL, no prompt yet, the skip hint is hidden', b0.ok === true && b0.mode === 'bay' && b0.hold && b0.t === 0 && b0.hint === false && b0.txt === LINES[0] && b0.tower === 'DECK CONTROL' && b0.prompt === '', b0);
const b1 = J(`(() => { const S = __E.scene, B = S.bay, seen = [], pos = () => JSON.stringify(B.pilots.map(p => [p.u.x, p.u.y])), p0 = pos(); for (let i = 0; i < 1200; i++) { rbayFrame(S, 1000 / 60); rbayPost(S); if (seen[seen.length - 1] !== B.txt.text) seen.push(B.txt.text); } return { seen, t: B.t, mode: S.mode, still: pos() === p0, prompt: B.prompt.text, pa: B.prompt.alpha > 0, said: __E.log.said.length, Ct: __E.C.t }; })()`);
check('11 twenty seconds with no key: the five lines came in order, the prompt "UP ARROW  undock" stands, the launch\'s clock has not moved, no fighter has moved, the sim has not stepped, and nothing was said aloud (the check is shown only)', b1.seen.join('|') === LINES.join('|') && b1.t === 0 && b1.mode === 'bay' && b1.still && b1.prompt === 'UP ARROW  undock' && b1.pa && b1.said === 0 && b1.Ct === 0, b1);
const b2 = J(`(() => { const S = __E.scene, B = S.bay; const r = [rbaySkip(S), rbayKey(S, { code: 'Enter' }), rbayKey(S, { code: 'Space' }), rbayKey(S, { code: 'Escape' })]; B.click(); __run(30); return { r, t: B.t, mode: S.mode, hold: !B.hold.go }; })()`);
check('12 nothing skips a launch he has not started: Enter, Space, Escape and a click are taken and the launch stays held', b2.r.join() === 'false,true,true,true' && b2.t === 0 && b2.mode === 'bay' && b2.hold, b2);
const b3 = J(`(() => { const S = __E.scene, B = S.bay; const rep = rbayKey(S, { code: 'ArrowUp', repeat: true }), held = !B.hold.go, used = rbayKey(S, { code: 'ArrowUp' }); const go = B.hold.go, hint = B.hint.visible, pa = B.prompt.alpha; __run(30); return { rep, held, used, go, hint, pa, t: B.t, mode: S.mode }; })()`);
check('13 the thrust key (a press, not a held repeat) starts it: the prompt goes, the skip hint comes, the launch\'s clock runs', b3.rep === true && b3.held && b3.used === true && b3.go && b3.hint === true && b3.pa === 0 && b3.t > 0.4 && b3.mode === 'bay', b3);
const b4 = J(`(() => { const S = __E.scene; __run(4000); return { mode: S.mode, bay: S.bay, said: __E.log.said }; })()`);
check('14 the launch then plays as it always did, says its own line once, and hands him the flight', b4.mode === 'play' && b4.bay === null && b4.said.join('|') === 'Red Leader, you are clear to launch.', b4);
const b5 = J(`(() => { globalThis.__E = ${SCENE}; const S = __E.scene; rbayStart(S, 'long'); rbayKey(S, { code: 'ArrowUp' }); __run(30); const mid = S.mode; rbayKey(S, { code: 'Enter' }); return { mid, mode: S.mode }; })()`);
check('15 Enter skips the played-out launch only AFTER his key', b5.mid === 'bay' && b5.mode === 'play', b5);
const b6 = J(`(() => { globalThis.__E = ${SCENE}; const S = __E.scene; rbayStart(S, 'short'); const B = S.bay, a = [B.txt.text, B.prompt.text]; __run(120); const b = [B.txt.text, B.prompt.text, B.t]; rbayKey(S, { code: 'ArrowUp' }); __run(4000); return { a, b, mode: S.mode }; })()`);
check('16 the short launch (Retry after a loss): one line, "Hale, you are clear.", the prompt at once, held until the key', b6.a.join('|') === LINES[4] + '|UP ARROW  undock' && b6.b.join('|') === LINES[4] + '|UP ARROW  undock|0' && b6.mode === 'play', b6);
const b7 = J(`(() => { globalThis.__E = ${SCENE}; const S = __E.scene, C = __E.C; for (let i = 0; i < 60; i++) campStep(C, 1 / 60); let done = 0; const ok = rbayStart(S, 'dock', () => { done++; }); const hold = !!S.bay.hold; let n = 0; while (S.bay && n++ < 4000) { rbayFrame(S, 1000 / 60); if (S.bay) rbayPost(S); } return { ok, hold, done, n }; })()`);
check('17 the way home after a win is LEFT ALONE: not held, it plays itself to its end', b7.ok === true && b7.hold === false && b7.done === 1 && b7.n < 4000, b7);

console.log('C. the dock');
function dockGame(addr = '?preview=1', opts = {}) {
  const Q = mk(opts, addr);
  Q.run(`CAMP.cockpit.fleetq = 1; campFleetQInstall(false); campWeInstall(false);
    const C = window.C = campNew(1, [], { seed: 3, mission: 0 }); campCockpitStartPilot(C);
    window.__tick = k => { for (let i = 0; i < k; i++) campStep(C, 1 / 60); };
    __tick(360); window.F = campDock0Hale(C); campSpawn(C, 'raider', C.carrier.x + 60000, C.carrier.y + 60000); window.AL = campAliens(C).slice(); window.away = () => AL.forEach((u, i) => { u.x = C.carrier.x + 60000 + i * 50; u.y = C.carrier.y + 60000; u.vx = 0; u.vy = 0; }); away();
    window.put = d => { F.x = C.carrier.x + d; F.y = C.carrier.y; F.vx = 0; F.vy = 0; };
    F.launchAt = C.t - CAMPKEYLAUNCH.after - 1; put(CAMPKEYLAUNCH.away + 50); campKeyLaunchDockOk(C, false);`); // (he launched long ago and has been away from her once: the prompt's two waits after a launch are over, check 20 pins them)
  return Q;
}
const D = dockGame(), DJ = D.J;
check('18 the set-up: the one button dock is on, he flies Hale, every hostile is far away', DJ('[campDock0One(C), !!F, F.hp > 0, AL.length > 0, AL.every(u => Math.hypot(u.x - F.x, u.y - F.y) > 50000)]').join() === 'true,true,true,true,true', DJ('[campDock0One(C), !!F, AL.length]'));
const R = DJ('CAMPKEYLAUNCH.range');
check('19 with a hurt hull the prompt "DOWN ARROW  dock" stands inside ' + R + ' px of the cruiser and not outside it', DJ(`(() => { F.hp = F.maxHp - 5; put(${R} - 20); const a = campKeyLaunchDockPrompt(C, false); put(${R} + 20); const b = campKeyLaunchDockPrompt(C, false); return [a, b]; })()`).join('|') === 'DOWN ARROW  dock|');
check('20 not while a list or the map has the arrows, not when the battle is over, not while a film of the story has the stick, not in the first 20 s after a launch, and not after them until he has been more than 700 px from her once', DJ(`(() => { put(300); const r = [campKeyLaunchDockOk(C, true)]; C.result = 'won'; r.push(campKeyLaunchDockOk(C, false)); C.result = null; C.m1cine = { on: true }; r.push(campKeyLaunchDockOk(C, false)); C.m1cine = null; F.launchAt = C.t - 19000; put(CAMPKEYLAUNCH.away + 50); campKeyLaunchDockOk(C, false); put(300); r.push(campKeyLaunchDockOk(C, false)); F.launchAt = C.t - CAMPKEYLAUNCH.after - 1; r.push(campKeyLaunchDockOk(C, false)); put(CAMPKEYLAUNCH.away - 50); r.push(campKeyLaunchDockOk(C, false)); put(CAMPKEYLAUNCH.away + 50); r.push(campKeyLaunchDockOk(C, false)); put(300); r.push(campKeyLaunchDockOk(C, false)); return r.concat([CAMPKEYLAUNCH.after, CAMPKEYLAUNCH.away]); })()`).join() === 'false,false,false,false,false,false,false,true,20000,700');
check('21 a seen hostile near him: Down is only his brake (no prompt, the key is not taken); with it far off again the prompt is back', DJ(`(() => { put(300); const a = AL[0]; a.x = F.x + CAMPKEYLAUNCH.clear - 50; a.y = F.y; a.untargetable = false; const seen = campTgtList(C).indexOf(a) >= 0; const near = [campKeyLaunchDockPrompt(C, false), campKeyLaunchDockKey(C, 'ArrowDown', false).used, C.fq.home]; away(); return [seen, near, campKeyLaunchDockOk(C, false)]; })()`).toString() === [true, ['', false, ''], true].toString());
check('22 other keys are never taken; Down outside the range is not taken', DJ(`(() => { put(300); const r = ['ArrowUp', 'ArrowLeft', 'Space', 'Enter', 'KeyS'].map(c => campKeyLaunchDockKey(C, c, false).used); put(${R} + 300); r.push(campKeyLaunchDockKey(C, 'ArrowDown', false).used, C.fq.home); return r; })()`).join() === 'false,false,false,false,false,false,');
const d1 = DJ(`(() => { away(); put(300); const r = campKeyLaunchDockKey(C, 'ArrowDown', false); const home = C.fq.home, p = campKeyLaunchDockPrompt(C, false); let n = 0; while (!campDock0OnPad(C) && !C.fq.docked && n++ < 3600) { C.cockpit.input.brake = n < 30; away(); __tick(1); } return { r, home, p, n, st: campDock0State(C), aboard: campDock0OnPad(C) || !!C.fq.docked }; })()`);
check('23 Down in range starts key 0\'s own way home (the brake still held does not break it off), the prompt goes, and he lands on the cruiser', d1.r.used === true && d1.r.ok === true && d1.home === 'dock' && d1.p === '' && d1.aboard && d1.n < 3600, d1);
check('24 aboard there is no dock prompt and Down is not taken; Up launches him, as since 15 Dec', DJ(`(() => { __tick(600); const a = [campKeyLaunchDockPrompt(C, false), campKeyLaunchDockKey(C, 'ArrowDown', false).used]; const up = campDock0KeyCode(C, 'ArrowUp', false); return a.concat([up.used, up.did]); })()`).join() === ',false,true,launch');
{
  const Z = dockGame();
  check('25 key 0 works as it did: from far outside the range it sends him home', Z.J(`(() => { put(${R} * 4); const r = campDock0KeyCode(C, 'Digit0', false); return [r.used, r.ok, r.did, C.fq.home]; })()`).join() === 'true,true,dock,dock');
}

console.log('D. the switch off, and the wiring');
{
  const O = dockGame('?preview=1&keylaunch=0');
  check('26 ?keylaunch=0: no prompt, Down is not taken beside the cruiser, key 0 still docks him', O.J('campKeyLaunchOn()') === false && O.J(`(() => { put(300); const a = [campKeyLaunchDockPrompt(C, false), campKeyLaunchDockKey(C, 'ArrowDown', false).used, C.fq.home]; const z = campDock0KeyCode(C, 'Digit0', false); return a.concat([z.ok, C.fq.home]); })()`).join() === ',false,,true,dock');
  const frames = Q => { Q.run(`globalThis.__E = ${SCENE};`); return Q.J(`(() => { const S = __E.scene; rbayStart(S, 'long'); const hold = !!S.bay.hold, hint = S.bay.hint.visible, out = []; let n = 0; while (S.mode === 'bay' && n++ < 4000) { rbayFrame(S, 1000 / 60); if (S.bay) { rbayPost(S); if (n % 20 === 0) out.push([S.bay.t, S.bay.txt.text, S.bay.txt.alpha, S.bay.pilots.map(p => [p.u.x, p.u.y, p.u.rot])]); } } return { hold, hint, n, out, said: __E.log.said, sfx: __E.log.sfx, end: __E.C.ships.filter(u => u.team === 'earth').map(u => [u.x, u.y, u.vx, u.vy]) }; })()`); };
  const off = frames(O), old = frames(mk({ keylaunch: false }));
  check('27 ?keylaunch=0: the launch is not held, its skip hint is up, and it plays by itself', off.hold === false && off.hint === true && off.n < 4000 && off.said.join() === 'Red Leader, you are clear to launch.', { hold: off.hold, n: off.n });
  check('28 ... frame for frame what the flag off in the table gives (the launch as before, to the number: clock, caption, every fighter\'s place, the sounds, where the flight starts)', JSON.stringify(off) === JSON.stringify(old));
  const on = (() => { const Q = mk(); Q.run(`globalThis.__E = ${SCENE};`); return Q.J(`(() => { const S = __E.scene; rbayStart(S, 'long'); for (let i = 0; i < 500; i++) { rbayFrame(S, 1000 / 60); rbayPost(S); } rbayKey(S, { code: 'ArrowUp' }); let n = 0; while (S.mode === 'bay' && n++ < 4000) { rbayFrame(S, 1000 / 60); if (S.bay) rbayPost(S); } return { n, end: __E.C.ships.filter(u => u.team === 'earth').map(u => [u.x, u.y, u.vx, u.vy]) }; })()`); })();
  check('29 with the switch on the launch after his key takes the same number of frames and hands the flight the same ships at the same places and speeds (the hold changes no number of the launch)', on.n === off.n && JSON.stringify(on.end) === JSON.stringify(off.end), { on: on.n, off: off.n });
}
{
  const scene = rd('src/campaignscene.js'), draw = rd('src/rearbaydraw.js'), html = rd('index.html'), table = rd('src/campaign.js');
  check('30 the scene asks the dock key before key 0\'s own, in play only, not while typing or under the map', /if \(!typing && this\.mode === 'play' && !this\.mp && typeof campKeyLaunchDockKey === 'function' && campKeyLaunchDockKey\(C, c, [^;]*\)\.used\) return;/.test(scene) && scene.indexOf('campKeyLaunchDockKey(C, c') < scene.indexOf('campDock0KeyCode(C, c'));
  check('31 the launch asks the switch only for a launch (never the way home), a skip is refused in the hold, and the hold is checked before the skip keys', /if \(form !== 'dock' && typeof campKeyLaunchOn === 'function' && campKeyLaunchOn\(\)/.test(draw) && /\|\| \(B\.hold && !B\.hold\.go\) \|\| B\.t < 0\.25\) return false;/.test(draw) && draw.indexOf('if (B.hold && !B.hold.go) { if (e && !e.repeat && campKeyLaunchKey') < draw.indexOf('RBAY.keys.indexOf(e.code) >= 0) rbaySkip(scene); return true; };'));
  check('32 the switch is in the table, ON; the file has one script tag, after the key table, the launch and the juice hook; the words are content with a shown-only voice rule', /\n    keylaunch: true,/.test(table) && (html.match(/src\/campkeylaunch\.js/g) || []).length === 1 && ['data_controls.js', 'rearbaydraw.js', 'campjuice.js', 'campdock0.js'].every(f => html.indexOf('src/' + f) < html.indexOf('src/campkeylaunch.js')) && /\| keylaunch\.check\.5 \| Hale, you are clear\. \|/.test(rd('content/text/keylaunch.md')) && J('(() => { const f = voicePackFamily("keylaunch.check.1"); return !!f && !!f.why && !f.spoken; })()') === true);
  check('33 a Chrome suite of the walk-in gets ?keylaunch=0 unless it names it (tests/canvashud.mjs): its launch plays by itself', /keylaunch=0/.test(rd('tests/canvashud.mjs')));
}
console.log(failed ? `KEYLAUNCH FAIL (${failed} of ${n})` : `KEYLAUNCH PASS (${n} checks)`);
process.exit(failed ? 1 : 0);
