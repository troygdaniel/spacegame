// smoke: Mission 1's miner calls out when it is hit and its mark blinks (src/m1minerhit.js, switch CAMP.flags.m1minerhit; Troy, 19 Dec 2026, night change 19): the first hull hit sends one line, the hits after it send none for 14 s, never over a line of the story; the urgent line under 40 percent of its hull; the ring blinks for 3.2 s after a call; the words are in content/text/m1deploy.md; ?m1minerhit=0, the switch and a battle at pace 1 send nothing
// Run: node tests/m1minerhit.mjs   (exit code 1 on a failed check; about 15 s: flights to the miner's call with nobody at the stick, then the miner hit by hand)
import { nodeGame, NODEGAME_PAGE } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(detail).slice(0, 900) + ')' : ''}`); } };
const fly = (page, addr = '', pre = '') => { const g = nodeGame(page ? Object.assign({}, NODEGAME_PAGE, { store: new Map() }) : { m1story: 'table', store: new Map() }); return JSON.parse(g.run(`{ (() => {
  location = { search: '?${page ? 'lab=1&' : ''}preview=1${addr}', pathname: '/play/index.html' }; CAMP.cockpit.fleetq = 1; ${pre}
  campFleetQInstall(false); campWeInstall(false);
  const C = campNew(1, [], ${page ? '{ seed: 2, found: [], rank: 0, power: campPowerLoad(), pace: CAMP.pace.start, credits: 0 }' : '{ seed: 2 }'}); campCockpitStartPilot(C);
  const out = { on: typeof m1minerHitOn === 'function' && m1minerHitOn(C), part: CAMPJUICE.parts.some(p => p.id === 'm1minerhit' && p.flag === 'm1minerhit'), ev: [], K: M1MINERHIT, own: [], toasts: [] };
  const grab = tag => { C.events.forEach(e => { if (e.type === 'm1miner') out.ev.push({ tag, t: Math.round(C.t), key: e.key, low: e.low, text: uiText(e.key), busy: m1flowBusy(C) }); }); C.events.length = 0; };
  // the quiet road: the miner hit by hand
  for (let i = 0; i < 60 * 12; i++) { campStep(C, 1 / 60); grab('road'); }
  const mn = m1storyMinerOf(C); out.miner = !!mn; if (!mn) return JSON.stringify(out);
  const hit = (dmg, tag) => { campHurt(C, mn, dmg); campStep(C, 1 / 60); grab(tag); }, wait = s => { for (let i = 0; i < 60 * s; i++) { campStep(C, 1 / 60); grab('wait'); } };
  const was = m1flowBusy; m1flowBusy = () => false;   // (the road's own radio scenes are kept out of this: the rule's answer to a scene on stage is tried by hand below)
  out.hp0 = mn.hp; hit(2, 'first'); out.blink = [m1minerHitBlink(C, C.t), m1minerHitBlink(C, C.t + 200), m1minerHitBlink(C, C.t + 3300)];
  hit(2, 'second'); wait(5); hit(2, 'third'); wait(10); hit(2, 'after14');
  wait(15); mn.hp = mn.maxHp * 0.3; hit(1, 'low');
  // never over a line of the story
  wait(15); m1flowBusy = () => true; hit(1, 'busy'); m1flowBusy = () => false; hit(1, 'afterbusy'); m1flowBusy = was;
  // the picture: the line goes to the toast
  const P = CAMPJUICE.parts.find(p => p.id === 'm1minerhit'), s = { toastPanel(msg, color) { out.toasts.push([msg, color]); return true; } }; if (P) P.event(s, { type: 'm1miner', key: 'camp.dep.miner.hit' });
  return JSON.stringify(out); })() }`)); };
const on = fly(true), off = fly(true, '&m1minerhit=0'), flag = fly(true, '', 'CAMP.flags.m1minerhit = false;'), p1 = fly(false);
const tags = on.ev.map(e => e.tag).join(',');
console.log('   ' + JSON.stringify(on.ev.map(e => [e.tag, e.text])));
check('the switch is on in the battle the page makes, and the picture is a piece of the feel hook with that switch', on.on === true && on.part === true && on.miner === true);
check('the first hit on the miner sends one line', on.ev[0] && on.ev[0].tag === 'first' && on.ev[0].text === "Miner: I'm hit! Somebody cover me!", JSON.stringify(on.ev[0]));
check('not every hit: the hits of the next 14 s send none; the first one after them does', tags.indexOf('second') < 0 && tags.indexOf('third') < 0 && tags.indexOf('after14') > 0, tags);
check('under 40 percent of its hull the line is the urgent one', on.ev.some(e => e.tag === 'low' && e.low === true && e.text === "Miner: Hull's going! I need a guard, now!"), tags);
check('never over a line of the story: nothing while a scene is on stage, the next hit after it calls', tags.indexOf('busy,') < 0 && !/busy$/.test(tags.replace('afterbusy', '')) && tags.indexOf('afterbusy') > 0 && on.ev.every(e => e.busy === false), tags);
check('the ring blinks after a call: bright, then dim, and gone after 3.2 s', on.blink[0] === 1 && on.blink[1] === 0.2 && on.blink[2] === 0, JSON.stringify(on.blink));
check('the line goes to the game\'s toast, in amber', on.toasts.length === 1 && on.toasts[0][0] === "Miner: I'm hit! Somebody cover me!" && on.toasts[0][1] === on.K.text, JSON.stringify(on.toasts));
check('?m1minerhit=0: nothing is sent', off.on === false && off.ev.length === 0);
check('the switch off in the table: nothing is sent', flag.on === false && flag.ev.length === 0);
check('a battle at pace 1 (the bots, the suites) is as it was', p1.on === false && p1.ev.length === 0);
console.log(failed ? `m1minerhit: ${failed} of ${n} FAILED` : `m1minerhit: all ${n} ok`);
process.exit(failed ? 1 : 0);
