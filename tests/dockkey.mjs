// smoke: D docks the fighter he flies (Troy, 22 Dec 2026: "im not able to dock sometimes .. the down arrow key doesnt work .. use "d" for dock"; src/campdockkey.js, switch CAMP.flags.dockkey): WHY DOWN FAILED (it docked only within 700 px of the cruiser, with no seen hostile within 900 px, 20 s after a launch) is pinned on the old mapping; D docks from far, with a pirate beside him, just launched and on the autopilot of W; it says why when it cannot; Down is only the brake where D is on; A and D slide nothing there; the key table, the key pages, the prompt and the hints say D; ?dockkey=0 and ?mekeys=0 keep Down
// Run: node tests/dockkey.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(detail).slice(0, 900) + ')' : ''}`); } };
function mk(addr = '?preview=1', dock = true) {
  const g = nodeGame({ m1story: 'table', screens: 'table', keylaunch: 'table', store: new Map() });
  const J = e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`));
  g.run(`{ location = { search: '${addr}', pathname: '/night-all/index.html' }; CAMP.cockpit.fleetq = 1;
    campFleetQInstall(false); campWeInstall(false); campNumKeysInstall(false); campFriKeysInstall(false); campMeKeysInstall(false); ${dock ? 'campDockKeyInstall(false);' : ''}
    const C = window.C = campNew(1, [], { seed: 3, mission: 0 }); campCockpitStartPilot(C);
    window.__tick = k => { for (let i = 0; i < k; i++) { campStep(C, 1 / 60); C.events.length = 0; } };
    __tick(360); window.F = campCockpitFlown(C); window.c = C.carrier;
    C.rng0 = C.rng; campSpawn0 = campSpawn; /* (a quiet sky: the mission's own raids are held far off, so only what a check puts near him is near him) */ C.ships.forEach(u => { if (u.team === 'alien') { u.x += 60000; u.hold = true; } });
    window.put = (d, old) => { F.x = c.x + d; F.y = c.y + 60; F.vx = F.vy = 0; F.launchAt = C.t - (old === false ? 2000 : 60000); F.klAt = F.launchAt; F.klFar = old !== false; };
    window.foe = d => { const u = campSpawn(C, 'skiff', F.x + d, F.y); u.hold = true; u.seen = true; __tick(2); return u; };
    window.D = busy => campDockKey(C, 'KeyD', !!busy);
    window.DOWN = () => campKeyLaunchDockKey(C, 'ArrowDown', false);
    window.aboard = () => !!C.fq.docked || campDock0OnPad(C);   /* on the cruiser's pad: landed (the scene's film of the way in is the page's) */
    window.home = secs => { for (let i = 0; i < secs * 60 && !aboard(); i++) __tick(1); return aboard(); }; }`);
  return { g, J };
}

console.log('A. the key and the switch');
{ const on = mk(), off = mk('?preview=1&dockkey=0'), noMe = mk('?preview=1&mekeys=0');
  check('1 on here, where Q W E fly him: the key is the key table\'s own D, under its name in CAMP_KEYS', on.J(`[campDockKeyOn(C), campDockKeyCap(), CAMP_DOCKKEY.key.k, CAMP_DOCKKEY.key.codes.join(), CAMP_KEYS.medock.k, CAMP_KEYS.medock.codes.join(), CAMP.flags.dockkey]`).join() === 'true,D,D,KeyD,D,KeyD,true');
  check('2 ?dockkey=0: off, D is no key and is not taken', off.J(`[campDockKeyOn(C), campDockKeyCap(), !!CAMP_KEYS.medock, (put(1500), D().used)]`).join() === 'false,,false,false');
  check('3 without Q W E (?mekeys=0) it is off too: the old mapping keeps its keys', noMe.J(`[campDockKeyOn(C), campDockKeyCap(), !!CAMP_KEYS.medock, (put(1500), D().used)]`).join() === 'false,,false,false');
  check('4 the page loads the rule after Q W E\'s, and the scene asks it before them', (() => { const html = readFileSync(ROOT + '/index.html', 'utf8'), sc = readFileSync(ROOT + '/src/campaignscene.js', 'utf8'); return html.indexOf('src/campdockkey.js') > html.indexOf('src/campmekeys.js') && sc.indexOf('campDockKey(C, c, e.shiftKey || e.ctrlKey || e.metaKey || e.altKey)') > 0 && sc.indexOf('campDockKey(C, c,') < sc.indexOf('campMeKey(C, c,'); })());
}

console.log('B. WHY DOWN FAILED: the mapping as it was (Q W E on, D not yet a key)');
{ const { J } = mk('?preview=1&dockkey=0');
  check('1 beside her (400 px), nothing near, a minute after his launch: Down docks him. This is the only case it did', J(`(() => { put(400); const r = DOWN(); return [r.used, r.ok, home(40)]; })()`).join() === 'true,true,true');
  const far = mk('?preview=1&dockkey=0'), foe = mk('?preview=1&dockkey=0'), young = mk('?preview=1&dockkey=0');
  check('2 THE FAILING CASE 1: 900 px from her (past the gate\'s 700): Down is not taken, nothing docks him and nothing is said', far.J(`(() => { put(900); const r = DOWN(); __tick(120); return [r.used, C.fq.home || '', aboard(), campKeyLaunchDockPrompt(C, false)]; })()`).join() === 'false,,false,');
  check('3 THE FAILING CASE 2: beside her with a seen pirate 600 px from him (inside the gate\'s 900): Down is not taken', foe.J(`(() => { put(400); foe(600); const r = DOWN(); return [r.used, C.fq.home || '', campKeyLaunchDockOk(C, false)]; })()`).join() === 'false,,false');
  check('4 THE FAILING CASE 3: beside her, 2 s after his launch (inside the gate\'s 20 s): Down is not taken', young.J(`(() => { put(400, false); const r = DOWN(); return [r.used, C.fq.home || '']; })()`).join() === 'false,');
  check('5 the gate\'s numbers, as they were', J('[CAMPKEYLAUNCH.range, CAMPKEYLAUNCH.clear, CAMPKEYLAUNCH.after, CAMPKEYLAUNCH.away]').join() === '700,900,20000,700');
}

console.log('C. D docks him in each of those, and wherever he flies');
{ const a = mk(), b = mk(), c2 = mk(), d = mk(), e = mk();
  check('1 from 900 px: taken, the toast says so, the way home starts and he lands', a.J(`(() => { put(900); const r = D(); return [r.used, r.ok, r.say, C.fq.home === 'dock' || !!(C.clickord && C.clickord.hale), home(60)]; })()`).join() === 'true,true,You: dock,true,true');
  check('2 from 3000 px, flying by hand at speed: he lands', b.J(`(() => { put(3000); F.vx = 200; F.vy = -80; const r = D(); return [r.ok, home(120)]; })()`).join() === 'true,true');
  check('3 beside her with a seen pirate 600 px from him: he lands', c2.J(`(() => { put(400); foe(600); const r = D(); return [r.ok, home(60)]; })()`).join() === 'true,true');
  check('4 2 s after his launch: he lands', d.J(`(() => { put(400, false); const r = D(); return [r.ok, home(60)]; })()`).join() === 'true,true');
  check('5 on the autopilot of W (flying to her, then holding beside her): D takes it from there and he lands', e.J(`(() => { put(1600); const w = campMeKey(C, 'KeyW', false, false); __tick(120); const r1 = D(); const ok1 = home(90); return [w.ok, r1.ok, ok1]; })()`).join() === 'true,true,true' && mk().J(`(() => { put(1200); campMeKey(C, 'KeyW', false, false); __tick(60 * 25); const held = !aboard() && campDist(F, c) < 700; const r = D(); return [held, r.ok, home(60)]; })()`).join() === 'true,true,true');
  check('6 a flight key on the way in hands the stick back (as with key 0): he is not docked, and D docks him again', mk().J(`(() => { put(2500); D(); __tick(60); C.cockpit.input.turn = 1; __tick(5); C.cockpit.input.turn = 0; const off = C.fq.home !== 'dock' && !(C.clickord && C.clickord.hale); const r = D(); return [off, r.ok, home(120)]; })()`).join() === 'true,true,true');
  check('7 no error', [a, b, c2, d, e].every(x => x.g.errors.length === 0), a.g.errors.concat(b.g.errors, c2.g.errors, d.g.errors, e.g.errors).join(' | '));
}

console.log('D. where it cannot, it says why');
{ const { g, J } = mk();
  check('1 pressed again on the way in: taken, "Already docking.", and the way home goes on (it never aborts)', J(`(() => { put(2500); D(); __tick(30); const r = D(); __tick(5); return [r.used, r.ok, r.say, campDockKeyWhy(C), home(120)]; })()`).join() === 'true,true,Already docking.,going,true');
  check('2 aboard: "You are aboard." (D never launches him)', J(`(() => { const r = D(); __tick(30); return [r.used, r.ok, r.say, aboard()]; })()`).join() === 'true,false,You are aboard.,true');
  const s = mk();
  check('3 a film of the story has his ship: "Not now: the story has your ship."', s.J(`(() => { put(900); C.m1cine = { on: true }; const r = D(); C.m1cine = { on: false }; return [r.used, r.ok, r.say, C.fq.home || '']; })()`).join() === 'true,false,Not now: the story has your ship.,');
  check('4 the story\'s act over (it stays "done" to the mission\'s end) is no film: D docks', s.J(`(() => { C.m1 = C.m1 || {}; const was = C.m1.act; C.m1.act = 'done'; const w = campDockKeyWhy(C); C.m1.act = was; return w; })()`) === '');
  check('5 just off the deck: "Not yet: you are just off the deck."', s.J(`(() => { campDock0S(C).st = 'out'; const r = D(); campDock0S(C).st = ''; return [r.ok, r.say]; })()`).join() === 'false,Not yet: you are just off the deck.');
  check('6 no cruiser: "No cruiser."', s.J(`(() => { const hp = c.hp; c.hp = 0; const w = campDockKeyWhy(C); c.hp = hp; return w; })()`) === 'cruiser');
  check('7 a modifier held (the browser\'s Cmd+D), another key, and a mission that is over: not taken', s.J(`(() => { const a = D(true).used, b = campDockKey(C, 'KeyF', false).used; C.result = 'won'; const c3 = D().used; C.result = null; return [a, b, c3]; })()`).join() === 'false,false,false');
  check('8 no error', g.errors.length === 0 && s.g.errors.length === 0, g.errors.concat(s.g.errors).join(' | '));
}

console.log('E. Down is only his brake where D is on; A and D slide nothing');
{ const { J } = mk(), sc = readFileSync(ROOT + '/src/campaignscene.js', 'utf8');
  check('1 beside her, nothing near (where Down docked): Down is not taken, he is not sent home', J(`(() => { put(400); const ok = campKeyLaunchDockOk(C, false), r = DOWN(); __tick(30); return [ok, r.used, C.fq.home || '', aboard()]; })()`).join() === 'true,false,,false');
  check('2 the prompt beside her, with a hurt hull, names D ("D  dock"); with ?dockkey=0 it is "DOWN ARROW  dock" as before', J(`(F.hp = F.maxHp - 5, campKeyLaunchDockPrompt(C, false))`) === 'D  dock' && mk('?preview=1&dockkey=0').J(`(put(400), F.hp = F.maxHp - 5, campKeyLaunchDockPrompt(C, false))`) === 'DOWN ARROW  dock');
  check('2b NOTHING TO DO BELOW, NO PROMPT (Troy, 27 Dec 2026: "shouldnt appear unless its relevant"): whole, rack full, pulses full, beside her there are no words, and D still docks him', J(`(() => { put(400); F.hp = F.maxHp; C.missiles = C.magazine; if (C.cockpit && C.cockpit.lock) C.cockpit.lock.ch = campLockNum('zvCap', 24); const needs = campDock0Needs(C, F), p = campKeyLaunchDockPrompt(C, false), ok = campKeyLaunchDockOk(C, false); return [needs, p, ok]; })()`).join('|') === 'false||true');
  const ks = held => J(`(() => { const k = { A: { isDown: ${held === 'A'} }, D: { isDown: ${held === 'D'} } }; return campStrafeKeys(C, k); })()`), off3 = mk('?preview=1&dockkey=0');
  check('3 A and D slide nothing where D docks (the scene reads them through campStrafeKeys, for his fighter\'s stick and for the cruiser\'s); with ?dockkey=0 A slides left and D right, as before', ks('A') === 0 && ks('D') === 0 && off3.J(`[campStrafeKeys(C, { A: { isDown: true }, D: { isDown: false } }), campStrafeKeys(C, { A: { isDown: false }, D: { isDown: true } }), campStrafeKeys(C, { A: { isDown: false }, D: { isDown: false } })]`).join() === '-1,1,0' && (sc.match(/typeof campStrafeKeys !== 'function' \? 0 : campStrafeKeys\(C, k\)/g) || []).length === 2 && !/campStrafeSign\(/.test(sc));
  check('4 the line at the top left shows the dock key\'s cap on its Dock chip', /me && st\.zero && typeof campDockKeyCap === 'function' && campDockKeyCap\(\) \? campDockKeyCap\(\) :/.test(readFileSync(ROOT + '/src/camppagehud.js', 'utf8')));
}

console.log('F. the tables say D');
{ const { g, J } = mk(), off = mk('?preview=1&dockkey=0');
  const rows = J(`CONTROLS.find(x => x.id === 'campaign').rows.map(r => r.k.join(' ') + '=' + r.t)`), rows0 = off.J(`CONTROLS.find(x => x.id === 'campaign').rows.map(r => r.k.join(' ') + '=' + r.t)`);
  check('1 Settings > Controls and the H page: the row "D  You: dock" is last, the rows before are as they were', rows[rows.length - 1] === 'D=You: dock' && rows.length === rows0.length + 1 && rows0.every((r, i) => r === rows[i] || /A D slide/.test(r)), rows.slice(-3).join(' | '));
  check('2 the arrows\' row no longer says A and D slide; with ?dockkey=0 it does', rows.filter(r => /^Arrows=/.test(r)).join() === 'Arrows=Thrust, Down stops, turn' && rows0.filter(r => /^Arrows=/.test(r)).join() === 'Arrows=Thrust, Down stops, turn; A D slide', rows.filter(r => /^Arrows=/.test(r)).join());
  check('3 the keys page lists it after his three', J(`SCRKEYS.groups.find(x => x.id === 'fly').rows.map(r => r[0]).slice(-4)`).join() === 'megoal,mecruiser,metarget,medock' && off.J(`SCRKEYS.groups.find(x => x.id === 'fly').rows.map(r => r[0]).slice(-3)`).join() === 'megoal,mecruiser,metarget');
  const hints = t => `(() => { const L = [typeof hintChipList === 'function' ? (hintChipList(), HINTCHIP.list) : HINTCHIP.list, M1DEPLOY_HINTS, M1DEPLOY_CARD], out = []; L.forEach(T => Object.keys(T).forEach(id => { if (Array.isArray(T[id])) T[id].forEach(h => { if (Array.isArray(h) && h[1] === 'dock') out.push(h[0]); }); })); return out; })()`;
  const h1 = J(hints()), h0 = off.J(hints());
  check('4 every key hint that tells the dock says D (the hint chips, Mission 1\'s hints and its pause card); with ?dockkey=0 they say Down', h1.length > 0 && h1.every(k => k === 'D') && h0.length === h1.length && h0.every(k => k === 'Down'), JSON.stringify([h1, h0]));
  const M = J(`(() => { const M = scrKeysMapModel(), it = M.items.find(x => x.id === 'medock'), w = M.items.find(x => x.id === 'mecruiser'); return { ok: M.ok, k: it && it.k, t: it && it.t, say: it && it.say, side: it && it.place && it.place.side, works: it && it.works.map(x => x.k + ':' + x.t), wsay: w.say, wworks: w.works.map(x => x.k + ':' + x.t), code: M.byCode.KeyD }; })()`);
  check('5 the Keys page: D is lit under "You: dock" with its own sentence and place, and names W and the arrows', M.ok === true && M.k === 'D' && M.t === 'You: dock' && M.code === 'medock' && M.side === 'bot' && /lands on the cruiser, from anywhere/.test(M.say) && M.works.join('|') === 'W:flies you beside her and holds|Arrows:any flight key takes the stick back', JSON.stringify(M));
  check('6 W\'s card says D docks, and names D first', M.wsay === 'Your fighter flies itself to the cruiser and holds beside her. D docks.' && M.wworks[0] === 'D:docks you', JSON.stringify([M.wsay, M.wworks]));
  const M0 = off.J(`(() => { const M = scrKeysMapModel(), w = M.items.find(x => x.id === 'mecruiser'); return [M.ok, M.items.some(x => x.id === 'medock'), w.say, w.works[0].k, w.place.side, M.items.find(x => x.id === 'cockpit').place.lx]; })()`);
  check('7 with ?dockkey=0 the Keys page is as it was: no D, "Down arrow, when close, docks.", the old places', M0.join('|') === 'true|false|Your fighter flies itself to the cruiser and holds beside her. Down arrow, when close, docks.|Down|left|232', M0.join('|'));
  const geo = J(`(() => { const G = scrKeysMapGeo(), M = scrKeysMapModel(), by = {}; M.items.forEach(it => { by[it.id] = it; }); const w = id => scrKeysMapWire(G, by[id]).d, a = id => scrKeysMapAnchor(G, by[id])[0], k = G.keys; return { d: w('medock'), c: w('cockpit'), m: w('missile'), ax: [a('missile'), a('medock'), a('cockpit'), a('fire')], D: [k.KeyD.cx, k.KeyD.y + k.KeyD.h], X: k.KeyX.x + k.KeyX.w, Cx: k.KeyC.x, alt: k.AltLeft.x + k.AltLeft.w, sp: k.Space.x }; })()`);
  const dm = /^M([\d.]+),([\d.]+)V([\d.]+)H([\d.]+)V/.exec(geo.d), cm = /^M([\d.]+),([\d.]+)V([\d.]+)H([\d.]+)V/.exec(geo.c);
  check('8 D\'s line leaves its key down the gap between X and C, turns above C\'s own line and drops through the gap before Space beside it: under no key, crossing no line; the words keep their keys\' order', !!dm && !!cm && +dm[1] === geo.D[0] && +dm[1] > geo.X && +dm[1] < geo.Cx && +dm[3] < +cm[3] && +dm[4] > geo.alt && +dm[4] < +cm[4] && +cm[4] < geo.sp && geo.ax[0] < geo.ax[1] && geo.ax[1] < geo.ax[2] && geo.ax[2] < geo.ax[3] && geo.ax.every((x, i) => i === 0 || x - geo.ax[i - 1] >= 44), JSON.stringify(geo));
  check('9 no error', g.errors.length === 0 && off.g.errors.length === 0, g.errors.concat(off.g.errors).join(' | '));
}

console.log(failed ? `\n${failed} of ${n} checks FAILED` : `\nall ${n} checks passed`);
process.exit(failed ? 1 : 0);
