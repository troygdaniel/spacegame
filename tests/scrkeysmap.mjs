// smoke: the keys page as a show and tell (Troy, 22 Dec 2026; src/scrkeysmap.js, src/scrkeysmapdraw.js, src/scrkeysdemo.js, switch CAMP.flags.keysmap): every item is read from the key tables, every key it lights is a real binding and stands under one item only, 1 2 3 and 8 9 0 are an item each, every item has its place, its sentence, its line and its demo, the page's keys (a key takes its item in hand, Esc lets go then closes, H closes), and where it is not its page the three columns open
// Run: node tests/scrkeysmap.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(detail).slice(0, 900) + ')' : ''}`); } };
function mk(addr = '?preview=1', me = true) {
  const g = nodeGame({ m1story: 'table', screens: 'table', store: new Map() });
  const J = e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`));
  g.run(`{ location = { search: '${addr}', pathname: '/night-all/index.html' }; CAMP.cockpit.fleetq = 1;
    campFleetQInstall(false); campWeInstall(false); campNumKeysInstall(false); campFriKeysInstall(false); ${me ? 'campMeKeysInstall(false); campDockKeyInstall(false);' : ''}
    const C = window.C = campNew(1, [], { seed: 3, mission: 0 }); campCockpitStartPilot(C); for (let i = 0; i < 360; i++) { campStep(C, 1 / 60); C.events.length = 0; }
    window.M = scrKeysMapModel(); window.KG = scrKeysMapGeo(); }`);
  return { g, J };
}
const { g, J } = mk();
console.log('A. the items are the key tables\'');
{ const items = J(`M.items.map(it => ({ id: it.id, g: it.g, k: it.k, codes: it.codes, t: it.t, spec: it.spec, who: it.who || '', what: it.what || '' }))`);
  check('1 the page is this model\'s to draw here, in three groups: what flies him, the fleet, the cruiser', J(`[M.ok, scrKeysMapOn(), M.groups.map(x => x.id + ':' + x.tone).join()]`).join('|') === 'true|true|fly:blue,fleet:gold,cruiser:good');
  check('2 the items, in the page\'s order', items.map(it => it.id).join() === 'fly,fire,boost,missile,reload,zoom,cockpit,megoal,mecruiser,metarget,medock,ordgoal,ordcruiser,ordme,pilhale,pilpim,pilnoor,frienemy,frikeys,order,look,map,esc,tune', items.map(it => it.id).join());
  // every key shown is a real binding: a code of an entry of the key table, his three's own table, or a digit of the number keys' two tables
  const bound = J(`(() => { const codes = {}; Object.keys(CAMP_KEYS).forEach(id => (CAMP_KEYS[id].codes || []).forEach(c => { codes[c] = (codes[c] || []).concat(id); })); return codes; })()`);
  const digits = J(`[Object.keys(CAMPNUMKEYS.orders).map(d => 'Digit' + d), Object.keys(CAMPNUMKEYS.picks).map(d => 'Digit' + d)]`);
  const loose = items.reduce((l, it) => l.concat(it.codes.filter(c => !bound[c] && digits[0].indexOf(c) < 0 && digits[1].indexOf(c) < 0).map(c => it.id + ':' + c)), []);
  check('3 every key an item lights is a real binding (the key table, or the number keys\' own tables)', loose.length === 0, loose.join());
  const all = items.reduce((l, it) => l.concat(it.codes), []);
  check('4 no key is listed twice: each lit key stands under one item', all.length === new Set(all).size && J(`Object.keys(M.byCode).length`) === all.length, all.filter((c, i) => all.indexOf(c) !== i).join());
  check('5 no cap is shown on two items, and every cap is what the table says for the item\'s keys', items.map(it => it.k).length === new Set(items.map(it => it.k)).size && J(`M.items.filter(it => !it.who && !it.what).every(it => { const row = SCRKEYS.groups.reduce((f, q) => f || q.rows.find(r => r[0] === it.id), null) || ['cockpit', ['cockpit']]; return scrKeysChip(row[1]).k === it.k; })`) === true);
  check('6 every lit key is on the drawn keyboard, and a key with no item is not lit', J(`[M.items.every(it => it.codes.every(c => !!KG.keys[c])), Object.keys(KG.keys).filter(c => M.byCode[c]).length]`).join() === 'true,' + all.length);
  const ord = items.filter(it => it.what), pil = items.filter(it => it.who);
  check('7 1 2 3 are an item each with its own words: the wing to the goal, to the cruiser, on him', ord.map(it => it.k + '=' + it.what + '=' + it.t).join('|') === '1=goal=Wing: fly to the goal|2=cruiser=Wing: defend the cruiser|3=me=Wing: form on me', ord.map(it => it.k + '=' + it.what + '=' + it.t).join('|'));
  check('8 8 9 0 are an item each, named by its pilot, in the keys\' order along the row; the cruiser has none', pil.map(it => it.k + '=' + it.who).join('|') === '8=hale|9=pim|0=noor' && new Set(pil.map(it => it.t)).size === 3 && pil.every(it => it.t.length > 1) && !items.some(it => it.who === 'cruiser' || it.k === '7'), pil.map(it => it.k + '=' + it.who + '=' + it.t).join('|'));
  check('9 each of those keys does in a battle what its item says: the number keys take 1 2 3 and 8 9 0, his three take Q W E', J(`(() => { const o = M.items.filter(it => it.what).map(it => { const r = campNumKey(C, it.codes[0], false); return r.used && r.what === it.what; }); const p = M.items.filter(it => it.who).map(it => { const r = campNumKey(C, it.codes[0], false), ok = r.used && r.pick === it.who; campNumKey(C, it.codes[0], false); return ok; }); const m = ['megoal', 'mecruiser', 'metarget'].map(id => { const it = M.items.find(x => x.id === id); return campMeWhat(it.codes[0]) === CAMP_MEKEYS.keys[id].what; }); return o.concat(p, m); })()`).every(Boolean));
  check('10 Q W E and D (the dock key, src/campdockkey.js) say "You", under the wing\'s row, and the head says the pair with the tables\' caps', items.filter(it => /^me/.test(it.id)).map(it => it.k + '=' + it.t).join('|') === 'Q=You: fly to the goal|W=You: fly to the cruiser|E=You: fly to your target|D=You: dock' && J('M.pair') === '1 2 3 order the wing · Q W E under them fly you', J('M.pair'));
  check('11 the cruiser\'s group says she is ordered by a click; the page says the game is paused; its close chip is the table\'s H', J(`[M.groups.find(x => x.id === 'cruiser').note, M.paused, M.close && M.close.k, M.closeWord]`).join('|') === 'Click the cruiser to order it|Game paused|H|Close');
}
console.log('B. the words, the places, the lines');
{ const miss = J(`M.items.reduce((l, it) => l.concat(!it.say || /^scr\\./.test(it.say) || /\\{/.test(it.say) ? [it.id + ':say'] : [], it.works.filter(w => !w.t || /^scr\\./.test(w.t) || /\\{/.test(w.t) || !w.k).map(w => it.id + ':works:' + w.id), !it.t || /^scr\\./.test(it.t) ? [it.id + ':t'] : []), [])`);
  check('1 every item has its words, its sentence and the words of each key it works with (no missing key, no open placeholder)', miss.length === 0, miss.join());
  check('2 every "works with" names an item of the page with a cap, and never itself', J(`M.items.every(it => it.works.length >= 1 && it.works.every(w => M.items.some(x => x.id === w.id) && w.id !== it.id && !!w.k))`) === true);
  check('3 the sentences are the mapping: W holds beside her and D docks (Down did, before the dock key: tests/dockkey.mjs F7 holds the old words), the pilots\' key says the cruiser is clicked, Tab says the auto mark', J(`[/holds beside her\\. D docks\\./.test(M.items.find(x => x.id === 'mecruiser').say), /The cruiser has no key: click it\\./.test(M.items.find(x => x.id === 'pilpim').say), /closest pirate in front of you is marked/.test(M.items.find(x => x.id === 'frienemy').say), M.items.find(x => x.id === 'mecruiser').works[0].k]`).join() === 'true,true,true,D');
  const pl = J(`M.items.map(it => { const a = scrKeysMapAnchor(KG, it), w = scrKeysMapWire(KG, it); return { id: it.id, side: it.place ? it.place.side : '', x: a[0], y: a[1], d: w.d, dots: w.dots.length, nan: /NaN|undefined/.test(w.d) }; })`);
  check('4 every item has a place and a line from each of its keys', pl.every(p => p.side && p.d.length > 10 && p.dots >= 1 && !p.nan), pl.filter(p => !p.side || p.nan || !p.dots).map(p => p.id).join());
  const clash = []; pl.forEach((a, i) => pl.forEach((b, j) => { if (j > i && a.side === b.side && Math.abs(a.side === 'top' || a.side === 'bot' ? a.x - b.x : a.y - b.y) < (a.side === 'top' || a.side === 'bot' ? 44 : 30)) clash.push(a.id + '/' + b.id); }));
  check('5 no two items\' words stand in the same spot of a side', clash.length === 0, clash.join());
  check('6 a pilot\'s words stand straight over its key', J(`M.items.filter(it => it.who).every(it => scrKeysMapAnchor(KG, it)[0] === KG.keys[it.codes[0]].cx)`) === true);
  const css = readFileSync(ROOT + '/src/scrkeysmap.css', 'utf8'), html = readFileSync(ROOT + '/index.html', 'utf8');
  check('7 the style is on the page and has the tones of the three groups; the three files are on the page after the keys page\'s', /href="src\/scrkeysmap\.css"/.test(html) && ['t-blue', 't-gold', 't-good'].every(t => css.indexOf('.km-key.lit.' + t) >= 0) && html.indexOf('src/scrkeysmap.js') > html.indexOf('src/scrkeys.js') && html.indexOf('src/scrkeysmapdraw.js') > html.indexOf('src/scrkeysdemo.js'));
}
console.log('C. the demo');
{ const r = J(`(() => { const by = {}; M.items.forEach(it => { by[it.id] = it; }); const words = [], seen = {}, bad = [];
    const D = scrKeysDemoNew({ cap: c => (KG.keys[c] ? KG.keys[c].cap : ''), role: id => scrKeysCap(id), item: id => by[id] || null, word: (k, v) => { const key = 'scr.keys.d.' + k, t = uiText(key, v); if (t === key || /\\{/.test(t)) words.push(k); return t; }, names: { hale: 'Hale', pim: 'Pim', noor: 'Noor', cru: 'Cruiser' } });
    const caps = new Set(Object.keys(KG.keys).map(c => KG.keys[c].cap).concat(M.items.map(it => it.k), ['Up', 'Down', 'Enter']));
    const ctx = new Proxy({}, { get: (t, k) => (k === 'measureText' ? () => ({ width: 10 }) : () => {}), set: () => true });
    M.items.forEach(it => { try { if (!scrKeysDemoHas(it.spec)) bad.push(it.id + ': no demo'); D.start(it.id); if (D.id !== it.id) bad.push(it.id + ': not started'); let note = false, cap = false; for (let i = 0; i < 700; i++) { D.step(0.02); const S = D.state(); if (S.note) note = true; S.caps.forEach(k => { cap = true; if (!caps.has(k)) bad.push(it.id + ': cap ' + k); }); if (i % 25 === 0) D.draw(ctx, 480, 298); } if (!note) bad.push(it.id + ': no word'); if (!cap) bad.push(it.id + ': no key shown'); seen[it.id] = 1; } catch (e) { bad.push(it.id + ' threw ' + e.message); } });
    D.start(''); for (let i = 0; i < 100; i++) D.step(0.02); D.draw(ctx, 480, 298);
    return { bad, words, n: Object.keys(seen).length, idle: D.id }; })()`);
  check('1 every item has a demo that plays two rounds and is drawn with no error, shows a key and says a word', r.bad.length === 0 && r.n === J('M.items.length'), r.bad.join(' | '));
  check('2 the keys a demo shows are caps of the drawn keyboard or of the page\'s items, and its words are all in the content', r.words.length === 0, r.words.join());
  check('3 with nothing in hand it idles', r.idle === '');
  check('4 it is a toy: it has no word of the battle (the file reads no C, no CAMP, no scene)', !/\bCAMP\b|\bcamp[A-Z]\w+\(|\.camp\b|game\./.test(readFileSync(ROOT + '/src/scrkeysdemo.js', 'utf8').split('\n').filter(l => !/^\s*\/\//.test(l)).join('\n')));
}
console.log('D. the page\'s keys');
{ const r = J(`(() => { const by = {}; M.items.forEach(it => { by[it.id] = it; }); const fake = document; let started = [];
    const V = { M, G: KG, by, keyEls: {}, labEls: {}, stage: fake, wires: fake, card: fake, demo: { start: id => started.push(id) }, sel: '', selG: '', hov: '' }, s = { ck: { open: true, map: V } };
    const out = [], k = (code, e) => scrKeysMapKey(s, code, e);
    out.push(k('KeyQ'), V.sel); out.push(k('Digit2'), V.sel); out.push(k('Digit0'), V.sel); out.push(k('NumpadEnter'), V.sel); out.push(k('ShiftRight'), V.sel);
    out.push(k('KeyX'), V.sel);                       // a key with no item: the page's, nothing changes
    out.push(k('KeyW', { metaKey: true }), V.sel);    // the browser's own
    out.push(k('Escape'), V.sel);                     // lets go
    out.push(k('Escape'));                            // nothing in hand: the scene's (it closes)
    out.push(k('KeyH'));                              // closes
    scrKeysMapGroup(V, 'fleet'); out.push(V.selG, k('Escape'), V.selG);
    let pd = 0; k('Space', { preventDefault() { pd++; } }); k('KeyH', { preventDefault() { pd++; } }); out.push(pd, V.sel);
    out.push(scrKeysMapKey({ ck: { open: true } }, 'KeyQ'), scrKeysMapKey(null, 'KeyQ'));
    return { out, started }; })()`);
  check('1 a key takes its item in hand (Q, 2, 0, the keypad\'s Enter, either Shift); a key with no item and a browser shortcut change nothing; Esc lets go, then is the scene\'s; H is the scene\'s', r.out.slice(0, 17).join() === 'true,megoal,true,ordcruiser,true,pilnoor,true,order,true,boost,true,boost,true,boost,true,,false' && r.out[17] === false, r.out.join());
  check('2 Esc lets go of a group too; a key of the board (Space, H) does nothing to the browser\'s page; a page that is not this one takes no key', r.out.slice(18).join() === 'fleet,true,,2,fire,false,false', r.out.slice(18).join());
  check('3 the demo is told which item is in hand, and none when it is let go', r.started.slice(0, 5).join() === 'megoal,ordcruiser,pilnoor,order,boost' && r.started.indexOf('') > 0, r.started.join());
  const scene = readFileSync(ROOT + '/src/campaignscene.js', 'utf8'), keys = readFileSync(ROOT + '/src/campkeys.js', 'utf8'), draw = readFileSync(ROOT + '/src/scrkeysmapdraw.js', 'utf8');
  check('4 the flight\'s scene hands the page its keys first and closes on what it leaves; opening it pauses the battle', /campKeysIsOpen\(this\)\) \{ if \(typeof scrKeysMapKey === 'function' && scrKeysMapKey\(this, c, e\)\) return; if \(c === 'KeyH' \|\| c === 'Escape'\) this\.closeKeys\(\); return; \}/.test(scene) && /openKeys\(\) \{[\s\S]{0,500}this\.mode = 'pause'; this\.keysPaused = true;/.test(scene));
  check('5 the title and the ready room hand it theirs through campKeysKey; closing it stops its clock and listeners', /scrKeysMapKey\(s, code, e\)\) return true;/.test(keys) && /s\.ck\.map && typeof scrKeysMapClose === 'function'\) scrKeysMapClose\(s\)/.test(keys) && /cancelAnimationFrame\(V\.raf\)/.test(draw) && ['camphubscene', 'title'].every(f => /campKeysKey\(this, e\.code, e\)/.test(readFileSync(ROOT + '/src/' + f + '.js', 'utf8'))));
  check('6 Tab is read on the window while the page is open (the page stops it before the scene\'s keys)', /on\(window, 'keydown', e => \{ if \(e && e\.code === 'Tab'/.test(draw));
  check('7 the page has no word of its own: every text is a content key or a cap of the model', !/textContent = '[A-Za-z]/.test(draw) && !/>[A-Z][a-z]+ [a-z]+</.test(draw));
}
console.log('E. where it is not its page');
{ check('1 it opens for the flight\'s keys only: the ready room\'s page (its own groups) is the three columns', /if \(!Array\.isArray\(ids\) && typeof scrOn === 'function' && scrOn\(\) && typeof scrKeysMapOpen === 'function' && scrKeysMapOpen\(s\)\) return true;/.test(readFileSync(ROOT + '/src/campkeys.js', 'utf8')));
  check('2 with no page to draw on it says no (the caller draws the old page)', J(`scrKeysMapOpen({ add: {} })`) === false);
  const off = mk('?preview=1&keysmap=0');
  check('3 ?keysmap=0 and the flag off: the switch is off and it does not open', off.J(`(() => { const a = scrKeysMapOn(), b = scrKeysMapOpen({ add: {} }); return [a, b]; })()`).join() === 'false,false' && J(`(() => { CAMP.flags.keysmap = false; const a = scrKeysMapOn(); CAMP.flags.keysmap = true; return [a, scrKeysMapOn()]; })()`).join() === 'false,true');
  const bare = nodeGame({ screens: 'table', store: new Map() }), BJ = e => JSON.parse(bare.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`));
  const b = BJ(`(() => { const M = scrKeysMapModel(); return [M.ok, M.items.filter(it => !it.place).map(it => it.id).join('+'), scrKeysModel().groups.length]; })()`);
  check('4 a page without the night\'s keys (the old picks, the list\'s row) has items with no place here: not this page\'s, the three columns stand', b[0] === false && b[1].length > 0 && b[2] === 3, b.join());
  check('5 no error', g.errors.length === 0 && bare.errors.length === 0, g.errors.concat(bare.errors).join(' | '));
}
console.log(`\n${n - failed} of ${n} checks passed`);
process.exit(failed ? 1 : 0);
