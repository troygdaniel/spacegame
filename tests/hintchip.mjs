// smoke: the hint chips (src/hintchip.js; switch CAMP.flags.hintchip; Troy, 18 Dec 2026: "a long line that gets in the way of the gameplay"): Mission 1's key hints and the right click's "pick someone first" are small chips (a cap and at most three words) in the bottom right corner, for 3 s, at most twice a mission each; the sentences stay on the pause card; ?hintchip=0 is the row across the middle and the toast, as they were (plain Node, no Chrome)
// Run: node tests/hintchip.mjs   (exit code 1 on a failed check; about 15 s)
import { readFileSync } from 'node:fs';
import { nodeGame } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(detail).slice(0, 900) + ')' : ''}`); } };
const LANE = `location = { search: '?preview=1', pathname: '/night-all/index.html' }; CAMP.cockpit.fleetq = 1;`;
const mk = (opts = { hintchip: 'table' }) => { const g = nodeGame(Object.assign({ m1story: 'table', store: new Map() }, opts)); return { g, J: e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`)) }; };
const SETUP = `${LANE} campFleetQInstall(false); campWeInstall(false); const C = campNew(1, [], { seed: 1 }); campCockpitStartPilot(C); const V = {}; const run = (s, until) => { for (let i = 0; i < 60 * s && !C.result && !(until && until()); i++) { campStep(C, 1 / 60); C.events.length = 0; } };
  const chip = () => { const h = hintChipStep(V, C); return h ? h.id + ':' + h.chips.map(c => (c.k ? '[' + c.k + '] ' : '') + c.t).join(' | ') + ':' + (h.a === 1 ? 'full' : h.a > 0 ? 'fading' : 'out') : ''; };
  const watch = s => { let on = 0, fade = 0; for (let i = 0; i < 60 * s; i++) { campStep(C, 1 / 60); C.events.length = 0; const c = chip(); if (c) on++; if (/fading$/.test(c)) fade++; } return [Math.round(on / 6) / 10, Math.round(fade / 6) / 10]; };`;
const STAND = `const mkEl = () => ({ style: {}, kids: [], appendChild(e) { this.kids.push(e); }, textContent: '', className: '' }), root = { kids: [], ownerDocument: { createElement: mkEl }, appendChild(e) { this.kids.push(e); } };
  const hadDoc = typeof document !== 'undefined', doc0 = hadDoc ? document : undefined; globalThis.document = { createElement: mkEl };
  const S = { camp: C, mode: 'play', add: {}, cameras: { main: { zoom: 1, shake() {} } }, pageHud: { root }, time: { now: 1000 }, game: { canvas: { getBoundingClientRect: () => ({ width: 1280, height: 720, left: 0, top: 0 }) } } }; campJuiceReset(S);
  const shown = () => root.kids.filter(e => e.style.display !== 'none').map(e => e.className + '{' + e.kids.filter(c => c.style.display !== 'none').map(c => c.kids.filter(x => x.style.display !== 'none').map(x => x.textContent).join(' ')).join(' | ') + '}' + (e.style.right ? '@' + e.style.right + ',' + e.style.bottom : e.style.top ? '@top' + e.style.top : '')).join(' ');
  const undoc = () => { if (hadDoc) globalThis.document = doc0; else delete globalThis.document; };`;
const on = mk(), off = mk({});

console.log('A. the switch');
check('1 on in the table; ?hintchip=0 is off; a plain Node game has it off (the old suites see the row and the toast)', on.J('[CAMP.flags.hintchip, hintChipOn()]').join() === 'true,true' && mk().J(`(() => { location = { search: '?hintchip=0', pathname: '/index.html' }; return [CAMP.flags.hintchip, hintChipOn()]; })()`).join() === 'true,false' && off.J('[CAMP.flags.hintchip, hintChipOn()]').join() === 'false,false');

console.log('B. a chip is a cap and at most three words');
{ const L = on.J(`Object.keys(HINTCHIP.list).map(id => [id, hintChipList(id)])`), all = L.flatMap(x => x[1]), words = t => t.trim().split(/\s+/).length;
  console.log('   ' + L.map(x => x[0] + ': ' + x[1].map(c => (c.k ? '[' + c.k + '] ' : '') + c.t).join(' | ')).join('\n   '));
  check('2 every hint of Mission 1 has its chips (form, pim, nest, heal, cruiser, run, fleet) and so has the right click with nobody picked (pick)', on.J('Object.keys(M1DEPLOY_HINTS).every(id => (HINTCHIP.list[id] || []).length === M1DEPLOY_HINTS[id].length)') && L.some(x => x[0] === 'pick') && all.length >= 14);
  check('3 no chip has more than three words, none is a sentence (no full stop, no colon, no comma), none is longer than 16 letters; a cap is one short word', on.J('HINTCHIP.words') === 3 && all.every(c => words(c.t) <= 3 && c.t.length <= 16 && !/[.:,]/.test(c.t) && c.k.length <= 6 && !/\s/.test(c.k)), JSON.stringify(all.filter(c => words(c.t) > 3 || c.t.length > 16)));
  check('4 every word is a text of content/text/m1deploy.md (none is its own key), and the right click with nobody picked is [Click] pick a pilot', all.every(c => !/^camp\./.test(c.t) && !/^camp\./.test(c.k)) && L.find(x => x[0] === 'pick')[1].map(c => '[' + c.k + '] ' + c.t).join() === '[Click] pick a pilot' && L.find(x => x[0] === 'nest')[1].map(c => '[' + c.k + '] ' + c.t).join(' | ') === '[Click] pick a pilot | [RMB] order | [E] whole wing');
  check('5 no word is written in the file: the chips\' words are asked of the text', !/'(RMB|Click|whole wing|pick a pilot)'/.test(readFileSync(new URL('../src/hintchip.js', import.meta.url), 'utf8'))); }

console.log('C. where: the bottom right corner, above the key strip');
{ const sizes = [[1280, 720], [1920, 1080], [2560, 1440], [960, 540], [1600, 720]];
  const r = on.J(`${JSON.stringify(sizes)}.map(([w, h]) => { const k = w / 1280, p = hintChipPlace(w, h, k, 0), B = HINTCHIP.box; return { w, h, p, left: w - p.right - B.w * k, top: h - p.bottom - 3 * B.row * k, k }; })`);
  check('6 at every window size the tallest stack (three chips) is wholly in the right 30 percent and the lower 40 percent of the canvas: never the centre, the speech captions (the bottom middle) or the crew tabs (the left edge)', r.every(x => x.left >= x.w * 0.7 && x.top >= x.h * 0.6 && x.p.right > 0 && x.p.bottom > 0), JSON.stringify(r));
  check('7 it stands above the key strip: over the measured strip when there is one, over the usual room when there is none; a measure that would lift it out of the corner is not believed', on.J('[hintChipPlace(1280, 720, 1, 60).bottom, hintChipPlace(1280, 720, 1, 0).bottom, hintChipPlace(1280, 720, 1, 500).bottom]').join() === '68,62,62'); }

console.log('D. when and how long: the same moments, three seconds, twice a mission');
{ const m = mk();
  const r = m.J(`(() => { ${SETUP} const o = {}; run(7); o.early = chip(); run(3, () => !!m1deployHint(C)); o.hintId = (m1deployHint(C) || {}).id; o.first = chip(); o.life = watch(4); o.stillHint = (m1deployHint(C) || {}).id; o.after = chip();
    return o; })()`);
  console.log('   ' + JSON.stringify(r));
  check('8 nothing before its moment; when Mission 1\'s W hint comes the chip is [W] form up, at full strength', r.early === '' && r.hintId === 'form' && r.first === 'form:[W] form up:full', JSON.stringify(r));
  check('9 it is there 3 s (the last 0.6 s fading) and then gone, though the hint of the old row would still stand (16 s)', Math.abs(r.life[0] - 3) <= 0.11 && Math.abs(r.life[1] - 0.6) <= 0.11 && r.stillHint === 'form' && r.after === '', JSON.stringify(r));
  const u = m.J(`(() => { ${SETUP} run(7); run(3, () => !!m1deployHint(C)); const a = chip(); run(0.5); campWeForm(C, 'key'); run(0.2); return [a, (m1deployHint(C) || {}).id || '', chip()]; })()`);
  check('10 gone at once when its key is used (W half a second in)', /^form:/.test(u[0]) && u[1] === '' && u[2] === '', JSON.stringify(u));
  const c = m.J(`(() => { ${SETUP} run(1); const real = m1deployHint; let cur = null; m1deployHint = () => cur; try { const o = []; const show = id => { cur = { id, chips: [] }; const a = chip().split(':')[0]; run(0.5); cur = null; chip(); run(0.2); return a; };
      for (let i = 0; i < 4; i++) o.push(show('pim')); o.push(show('run')); o.push(show('run')); o.push(show('run')); o.push(V.shows.pim + '/' + V.shows.run);
      const C0 = C; return o; } finally { m1deployHint = real; } })()`);
  check('11 the same hint is shown at most twice a mission (a moment that comes back four times: two chips), each hint by its own count', c.join() === 'pim,pim,,,run,run,,2/2' && on.J('HINTCHIP.max') === 2, c.join());
  const nb = m.J(`(() => { ${SETUP} run(1); const real = m1deployHint; m1deployHint = () => ({ id: 'pim', chips: [] }); try { const V1 = {}, a = hintChipStep(V1, C), C2 = campNew(1, [], { seed: 2 }); campCockpitStartPilot(C2); hintChipStep(V1, C); hintChipStep(V1, C); const b = hintChipStep(V1, C2); return [a && a.id, V1.shows.pim, b && b.id]; } finally { m1deployHint = real; } })()`);
  check('12 the count is the mission\'s: a new battle starts it again, and a hint that only stands is not counted again', nb.join() === 'pim,1,pim', nb.join()); }

console.log('E. the right click with nobody picked');
const RC = `${LANE} const C = campNew(1, [], { seed: 1 }); campCockpitStartPilot(C); const V = {}; const run = s => { for (let i = 0; i < 60 * s && !C.result; i++) { campStep(C, 1 / 60); C.events.length = 0; } };
  run(20); const c = C.carrier, s = campSpawn(C, 'skiff', c.x - 900, c.y + 900); s.hp = s.maxHp = 50000; s.m1hold = { kind: 'station', ox: -900, oy: 1100, weave: 0, w: 1, ph: 0 }; run(0.2); hintChipStep(V, C); const b = C.orders.attack | 0;
  const chip = () => { const h = hintChipStep(V, C); return h ? h.id + ':' + h.chips.map(x => '[' + x.k + '] ' + x.t).join(' | ') : ''; }, rc = () => campRClickClick(C, s.x, s.y, 1, 'right');`;
{ const r = on.J(`(() => { ${RC} const o = {}; const a = rc(); o.a = [a.used, a.ok, a.say, a.chip, C.tgt === s.id, (C.orders.attack | 0) === b]; o.chip = chip(); run(2); o.at2 = chip(); run(1.1); o.at3 = chip();
    rc(); o.second = chip(); run(3.2); chip(); rc(); o.third = chip(); o.told = C.clickord.toldPick === undefined; return o; })()`);
  check('13 no sentence is said and no order is given: the click is taken, the hostile is held as the target, and the chip is [Click] pick a pilot', r.a.join('|') === 'true|false||pick|true|true' && r.chip === 'pick:[Click] pick a pilot', JSON.stringify(r));
  check('14 the chip stays 3 s; a second right click shows it again, a third does not (twice a mission)', r.at2 === r.chip && r.at3 === '' && r.second === r.chip && r.third === '', JSON.stringify(r));
  const p = on.J(`(() => { ${RC} campClickPick(C, { kind: 'pilot', squad: C.ships.filter(u => u.team === 'earth' && u.kind === 'fighter' && u.hp > 0 && u !== campCockpitFlown(C))[0].squad }); const a = rc(); return [a.ok, a.verb, a.chip === undefined, C.clickord.pickAsk === undefined, !/^pick/.test(chip())]; })()`);
  check('15 with a pilot picked the right click is his order as before, and there is no "pick a pilot" chip', p.join() === 'true,attack,true,true,true', p.join()); }

console.log('F. the switch off is the old look; the sentences are still on the pause card');
{ const o = off.J(`(() => { ${RC} const a = rc(), a2 = rc(); return [a.used, a.ok, /Pick a pilot or the cruiser first/.test(a.say) && /E orders the whole wing/.test(a.say), a2.say, a.chip === undefined, C.clickord.pickAsk === undefined, hintChipStep(V, C)]; })()`);
  check('16 off: the right click with nobody picked says its sentence once (camp.dep.rpick), as before; no chip, and nothing is counted', o.join('|') === 'true|false|true||true|true|', o.join('|'));
  const drawOff = off.J(`(() => { ${SETUP} run(10); ${STAND} campJuiceFrame(S, 16); const v = shown(); undoc(); return v; })()`);
  const drawOn = on.J(`(() => { ${SETUP} run(7); run(3, () => !!m1deployHint(C)); ${STAND} campJuiceFrame(S, 16); const a = shown(); for (let i = 0; i < 200; i++) { campStep(C, 1 / 60); C.events.length = 0; } campJuiceFrame(S, 16); const b = shown(); S.pageHud = null; campJuiceFrame(S, 16); S.pageHud = { root: null }; campJuiceFrame(S, 16); undoc(); return [a, b]; })()`);
  console.log('   off: ' + drawOff + '\n   on:  ' + drawOn.join('  then  '));
  check('17 off: the row across the middle is drawn as it was (the sentence, 61.5 percent down the canvas), and no chip column', /^ph-p dep-hint\{W form the wing on you\}@top443px$/.test(drawOff), drawOff);
  check('18 on: no row across the middle; one small column in the bottom right corner (14 px from the right, 62 px up at 1280 by 720), gone after its 3 s; nothing throws with no page HUD', drawOn[0] === 'dep-chips{W form up}@14px,62px' && drawOn[1] === '', JSON.stringify(drawOn));
  const card = on.J(`(() => { ${SETUP} run(1); const K = m1deployKeys(C).map(c => (c.k ? '[' + c.k + '] ' : '') + c.t), card = JSON.stringify(scrPauseModel(C, { mission: true })); return { n: K.length, pick: K[1], one: K[2], all: K[3], card: [/orders the one you picked/.test(card), /orders the whole wing at the mouse/.test(card), /moves the cruiser/.test(card)] }; })()`);
  check('19 on: the pause card (Esc) still lists the full wording: the tab, "Right click orders the one you picked", "E orders the whole wing at the mouse", moving the cruiser', card.n === 8 && card.one === '[Right click] orders the one you picked' && card.all === '[E] orders the whole wing at the mouse' && card.card.join() === 'true,true,true', JSON.stringify(card));
  const ix = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  check('20 the file is on the page after the row\'s own file, and the row asks the switch', ix.indexOf('src/hintchip.js') > ix.indexOf('src/m1deploydraw.js') && ix.indexOf('src/m1deploydraw.js') > 0 && /hintChipOn\(\)/.test(readFileSync(new URL('../src/m1deploydraw.js', import.meta.url), 'utf8')) && /hintChipOn\(\)/.test(readFileSync(new URL('../src/camprclick.js', import.meta.url), 'utf8'))); }

console.log(failed ? `\nHINTCHIP FAIL: ${failed} of ${n} checks failed` : `\nall ${n} checks passed`);
process.exit(failed ? 1 : 0);
