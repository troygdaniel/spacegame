// smoke: Mission 1's deploying, the keys on screen (src/m1deploy.js rule 7, m1deployHint and m1deployKeys; switch CAMP.flags.m1deploy; Troy, 18 Dec 2026): a hint at the moment each key matters (W on the road, Pim's tab at the miner's call, pick and order at the ambush, the mending when he is hurt, the cruiser's tab when the group comes from astern, the boost for the runner), gone once used; the full list on the pause card; nothing with the switch off
// Run: node tests/m1deploy-hints.mjs   (exit code 1 on a failed check; about 25 s)
import { nodeGame } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(detail).slice(0, 900) + ')' : ''}`); } };
const LANE = `location = { search: '?preview=1', pathname: '/night-all/index.html' }; CAMP.cockpit.fleetq = 1;`;
const mk = () => { const g = nodeGame({ m1story: 'table', store: new Map() }); return { g, J: e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`)) }; };
const SETUP = `${LANE} campFleetQInstall(false); campWeInstall(false); const C = campNew(1, [], { seed: 1 }); campCockpitStartPilot(C); const run = (s, until) => { for (let i = 0; i < 60 * s && !C.result && !(until && until()); i++) { campStep(C, 1 / 60); C.events.length = 0; } };
  const D = () => C.m1.dep || {}, id = () => (m1deployHint(C) || {}).id || '', txt = () => (m1deployHint(C) || { chips: [] }).chips.map(c => (c.k ? '[' + c.k + '] ' : '') + c.t).join(' | '), me = () => C.by[C.cockpit.id];`;
{ const m = mk();
  const r = m.J(`(() => { ${SETUP} const o = {}; run(7); o.early = id(); run(3); o.form = [id(), txt()]; campWeForm(C, 'key'); run(0.2); o.used = id(); run(20); o.notAgain = id();
    run(120, () => D().pimAsk != null); run(0.2); o.pim = [id(), txt()]; run(13); o.pimGone = id();
    run(200, () => D().raidAt != null); run(2); o.nest = [id(), txt()];
    const h = me(); h.hp = h.maxHp * 0.5; run(0.3); o.heal = [id(), txt()]; h.x = C.carrier.x + 100; h.y = C.carrier.y + 100; run(3); o.healUsed = [id() !== 'heal', D().hinted.heal === true];
    run(30, () => D().rearAt != null); run(8); o.cruiser = [id(), txt()]; campClickOrdGive(C, 'cruiser', campClickOrdHit(C, C.carrier.x + 900, C.carrier.y, 1)); run(0.3); o.cruiserUsed = id() !== 'cruiser';
    run(80, () => D().run && D().run.st === 'run'); run(0.2); o.run = [id(), txt()];
    C.m1cine = { on: true }; run(0.2); o.cine = id(); C.m1cine = { on: false };
    return o; })()`);
  console.log('   ' + JSON.stringify(r));
  check('1 on the quiet road, a few seconds in: W forms the wing on you; gone the moment W is used, and it does not come back', r.early === '' && r.form.join('~') === 'form~[W] form the wing on you' && r.used === '' && r.notAgain === '', JSON.stringify(r));
  check('2 at the miner\'s call: Pim\'s tab, then a right click on the miner; gone when Pim has gone', r.pim[0] === 'pim' && /\[Click\] Pim's tab, at the left edge \| \[Right click\] on the miner: send him/.test(r.pim[1]) && r.pimGone !== 'pim', JSON.stringify(r.pim));
  check('3 the ambush: pick a pilot or the cruiser, a right click orders the one picked, E the whole wing', r.nest[0] === 'nest' && r.nest[1] === '[Click] a pilot\'s tab or the cruiser\'s, at the left edge | [Right click] orders the one you picked | [E] orders the whole wing at the mouse', JSON.stringify(r.nest));
  check('4 hurt (under 70 percent): fly beside the cruiser to mend, or 0 to dock; used up once he has mended beside her', r.heal[0] === 'heal' && /Fly beside the cruiser: shields and hull mend \| \[0\] dock: mends fast, out of the fight/.test(r.heal[1]) && r.healUsed.join() === 'true,true', JSON.stringify([r.heal, r.healUsed]));
  check('5 the group from astern: the cruiser\'s tab, a right click moves her, and its cost is said; gone when she has been ordered', r.cruiser[0] === 'cruiser' && /\[Right click\] moves the cruiser\. Away from the freighter, it is exposed/.test(r.cruiser[1]) && r.cruiserUsed, JSON.stringify(r.cruiser));
  check('6 the runner: the boost and the gun, "catch him yourself"; and no hint in a cinematic', r.run.join('~') === 'run~[Shift] boost: catch him yourself | [Space] fire' && r.cine === '', JSON.stringify([r.run, r.cine]));
  const p = m.J(`(() => { ${SETUP} run(1); const K = m1deployKeys(C), card = JSON.stringify(scrPauseModel(C, { mission: true })); CAMP.flags.m1deploy = false; const C2 = campNew(1, [], { seed: 1 }); const off = [m1deployKeys(C2).length, m1deployHint(C2), /Deploying your ships/.test(JSON.stringify(scrPauseModel(C2, { mission: true })))]; CAMP.flags.m1deploy = true;
    return { keys: K.map(c => (c.k ? '[' + c.k + '] ' : '') + c.t), card: [/Deploying your ships/.test(card), /orders the whole wing at the mouse/.test(card), /moves the cruiser/.test(card)], off }; })()`);
  check('7 the pause card (Esc) lists them all: W, the tab, the right click, E, Q, 0 Dock, the mending, moving the cruiser', p.keys.length === 8 && p.keys[0] === '[W] form the wing on you' && p.keys[4] === '[Q] fleet orders' && p.card.join() === 'true,true,true', JSON.stringify(p));
  check('8 the switch off: no hint, no list, the pause card as it was', p.off.join() === '0,,false', JSON.stringify(p.off));
}
{ const m = mk();   // THE PICTURES IN A STAND-IN SCENE (as tests/campjuiceedge.mjs makes one): a page HUD whose root has no style, no canvas, or no page HUD at all: the two pieces draw nothing and never throw
  const r = m.J(`(() => { ${SETUP} run(10); const errs = [], was = console.error; console.error = (...a) => errs.push(a.join(' '));
    const mkEl = () => ({ style: {}, kids: [], appendChild(e) { this.kids.push(e); }, textContent: '', className: '' }), root = { kids: [], ownerDocument: { createElement: mkEl }, appendChild(e) { this.kids.push(e); } };
    const hadDoc = typeof document !== 'undefined', doc0 = hadDoc ? document : undefined; globalThis.document = { createElement: mkEl };
    const S = { camp: C, mode: 'play', add: {}, cameras: { main: { zoom: 1, shake() {} } }, pageHud: { root }, time: { now: 1000 } }; campJuiceReset(S);
    const hint = !!m1deployHint(C); campJuiceFrame(S, 16); S.pageHud = null; campJuiceFrame(S, 16); S.pageHud = { root: null }; campJuiceFrame(S, 16); S.pageHud = { root }; S.game = { canvas: {} }; campJuiceFrame(S, 16);
    S.game = { canvas: { getBoundingClientRect: () => ({ width: 1280, height: 720, left: 0, top: 0 }) } }; campJuiceFrame(S, 16); const drawn = root.kids.length;
    if (hadDoc) globalThis.document = doc0; else delete globalThis.document; console.error = was;
    return { hint, errs: errs.filter(e => /dephint|rhint|deprocks/.test(e)), drawn, off: Object.keys(S.juice || {}).length > 0 }; })()`);
  check('9 the pieces in a stand-in scene (a root with no style, no page HUD, no root, a canvas that cannot be measured): nothing is drawn, nothing throws, no error is logged by these pieces (dephint, rhint, deprocks); with a real canvas the hint\'s row is made', r.hint && r.errs.length === 0 && r.drawn >= 1, JSON.stringify(r));
}
console.log(`\n${n - failed} of ${n} checks passed`);
process.exit(failed ? 1 : 0);
