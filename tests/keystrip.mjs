// smoke: the key strip at the foot of the screen (Troy, 19 Dec 2026; src/campkeystrip.js, switch CAMP.flags.keystrip): the groups 1 2 3, 8 9 0 (22 Dec 2026; it was 7 8 9 0), the backslash (the friendly: 21 Dec 2026, it was [ ]), Tab and Enter with the key table's own caps and a word each, in the first three missions and the lab only; Enter says attack while an enemy is held; a group whose keys are off is left out; where it stands; off
// Run: node tests/keystrip.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(detail).slice(0, 700) + ')' : ''}`); } };
function mk(addr = '?preview=1', pre = '') {
  const g = nodeGame({ m1story: 'table', store: new Map() });
  const J = e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`));
  g.run(`{ location = { search: '${addr}', pathname: '/night-all/index.html' }; CAMP.cockpit.fleetq = 1; ${pre}
    campFleetQInstall(false); campWeInstall(false); campNumKeysInstall(false); campFriKeysInstall(false);
    window.mkC = (level, mission) => { const C = campNew(level, [], { seed: 3, mission }); return C; };
    window.C = mkC(1, 0); window.row = C => campKeyStripModel(C).map(m => m.k + '=' + m.t).join(' | '); }`);
  return { g, J };
}
{ const { J } = mk();
  check('1 on in the table; in mission 1.1 the strip has the five groups, with the table\'s caps and a word each (the enemy group is Tab since 20 Dec 2026; the friendly group is [ ] again since 23 Dec 2026, it was the backslash)', J(`[CAMP.flags.keystrip, campKeyStripOn(C), row(C)]`).join(';') === 'true;true;1 2 3=order | 8 9 0=who | [ ]=friendly | Tab=enemy | Enter=guard');
  check('2 Enter says attack while an enemy is held', J(`(() => { const foe = campSpawn(C, 'raider', C.carrier.x + 600, C.carrier.y); C.tgt = foe.id; const a = campKeyStripModel(C).find(m => m.id === 'enter').t; C.tgt = ''; return [a, campKeyStripModel(C).find(m => m.id === 'enter').t]; })()`).join() === 'attack,guard');
  const nos = J(`(() => { const out = []; campHubLevels().forEach(l => campMissions(l).forEach((m, i) => { if (out.length < 6) out.push(campMissionNoAll(l, i) + ':' + campKeyStripOn(mkC(l, i))); })); return out; })()`);
  check('3 it is up in the first three missions of the campaign and not after', nos.slice(0, 3).every(x => /:true$/.test(x)) && nos.slice(3).every(x => /:false$/.test(x)) && nos.length > 3, nos.join(' '));
  check('4 the lab always has it', J(`(() => { const L = mkC(1, 0); L.lab = true; L.level = 3; L.mission = 5; return campKeyStripOn(L); })()`) === true);
  check('5 it stands centred, flush to the foot of the screen (Troy 20 Dec), whatever the key row', J(`[campKeyStripPlace(660, 1, 1280, 720, 30), campKeyStripPlace(0, 1, 1280, 720, 0), campKeyStripPlace(660, 0.5, 640, 360, 15)]`).map(p => p.left + ',' + p.top).join(' ') === '640,684 640,684 320,342');
  check('5b with flush off it stands just above the bottom key row, as before', J(`(() => { CAMPKEYSTRIP.flush = false; const r = [campKeyStripPlace(660, 1, 1280, 720, 30), campKeyStripPlace(0, 1, 1280, 720, 0), campKeyStripPlace(660, 0.5, 640, 360, 15)]; CAMPKEYSTRIP.flush = true; return r; })()`).map(p => p.left + ',' + p.top).join(' ') === '640,622 640,628 320,311');
}
{ const a = mk('?preview=1&numkeys=0'), b = mk('?preview=1&frikeys=0'), c = mk('?preview=1&numkeys=0&frikeys=0');
  check('6 a group whose keys are switched off is left out; with none of them there is no strip', a.J(`row(C)`) === '[ ]=friendly | Tab=enemy | Enter=guard' && b.J(`row(C)`) === '1 2 3=order | 8 9 0=who | Enter=guard' && c.J(`row(C)`) === '', [a.J(`row(C)`), b.J(`row(C)`), c.J(`row(C)`)].join(' / '));
}
{ const off = mk('?preview=1&keystrip=0'), nine = mk('?preview=1&keystrip=9'), flag = mk('?preview=1', 'CAMP.flags.keystrip = false;'), bare = mk('');
  check('7 ?keystrip=0 and the flag off: no strip; ?keystrip=9: the first nine missions; a page without the fleet orders: none', off.J(`[campKeyStripOn(C), row(C)]`).join() === 'false,' && flag.J(`campKeyStripOn(C)`) === false && nine.J(`[campKeyStripMissions(), campKeyStripOn(C)]`).join() === '9,true' && bare.J(`(() => { CAMP.cockpit.fleetq = 0; return campKeyStripOn(mkC(1, 0)); })()`) === false);
}
{ const html = readFileSync(ROOT + '/index.html', 'utf8'), css = readFileSync(ROOT + '/src/campkeystrip.css', 'utf8'), js = readFileSync(ROOT + '/src/campkeystrip.js', 'utf8');
  check('8 the page loads the script after the feel hook and the keys, and the style; the strip takes no click; no key is written in the file', html.indexOf('src/campkeystrip.js') > html.indexOf('src/campjuice.js"') && html.indexOf('src/campkeystrip.js') > html.indexOf('src/campfrikeys.js') && html.includes('src/campkeystrip.css') && /pointer-events: none/.test(css) && !/k: '(1 2 3|8 9 0|7 8 9 0|\[|\]|Enter)'/.test(js));
}
{ const { J } = mk(); // night fix 1 (19 Dec 2026): the strip stood on the speaker's name row and beside "Space pauses" on a story scene's black bar
  check('9 a story scene has the screen (the cinematic on, or its bars still in): no strip; the flight: the strip', J(`[campKeyStripStory({ m1cine: { on: true } }, null), campKeyStripStory({ m1cine: { on: false } }, { k: 0.4 }), campKeyStripStory({ m1cine: { on: false } }, { k: 0 }), campKeyStripStory({}, null)]`).join() === 'true,true,false,false');
  const u10 = J(`(() => { const at = campKeyStripPlace(603, 1, 1280, 633, 22); return [campKeyStripUnder({ x: 640, y: 505, w: 470, h: 96 }, at, 334, 22, 1), campKeyStripUnder({ x: 640, y: 583, w: 470, h: 96 }, at, 334, 22, 1), campKeyStripUnder({ x: 640, y: 150, w: 470, h: 96 }, at, 334, 22, 1), campKeyStripUnder({ x: 150, y: 583, w: 200, h: 96 }, at, 334, 22, 1), campKeyStripUnder(null, at, 334, 22, 1), campKeyStripUnder({ x: 640, y: 583, w: 470, h: 96 }, campKeyStripPlace(603, 0.5, 640, 317, 11), 167, 11, 0.5)]; })()`);
  check('10 the speaker\'s box at the foot of the screen lies on it: no strip; a box higher up, or off to the side, leaves it', u10.join() === 'false,true,false,false,false,true', u10.join());
  // the part itself, on a page made of plain objects: shown in the flight, gone the frame the box comes onto it, gone in a cinematic and while the bars lift, back after
  const seq = J(`(() => {
    const mkEl = () => ({ style: {}, children: [], offsetHeight: 22, offsetWidth: 334, appendChild(c) { this.children.push(c); return c; } });
    globalThis.document = { createElement: mkEl };
    const P = CAMPJUICE.parts.find(p => p.id === 'keystrip'), root = mkEl(), s = { camp: C, mode: 'play', juice: {}, pageHud: { root }, pageKeyTop: 603, time: { now: 0 }, game: { canvas: { getBoundingClientRect: () => ({ left: 0, top: 0, width: 1280, height: 633 }) } }, add: {}, m1s: null };
    P.reset(s); const up = () => { s.time.now += 16; P.frame(s); const e = s.juice.keystrip.el; return !!e && e.style.display !== 'none' && s.juice.keystrip.shown ? 1 : 0; }, out = [];
    out.push(up()); out.push(up());
    s.m1s = { low: false, band: { x: 640, y: 583, alpha: 1, displayWidth: 470, displayHeight: 96 } }; out.push(up()); s.time.now += 400; out.push(up());   // the speaker's box at the foot
    s.m1s = { low: false, band: { x: 640, y: 150, alpha: 1, displayWidth: 470, displayHeight: 96 } }; s.time.now += 400; out.push(up());                   // a box at the top: clear of it
    s.m1s = null; C.m1cine = { on: true }; out.push(up()); s.time.now += 400; out.push(up());                                                              // a cinematic
    C.m1cine = { on: false }; m1sceneState(s).bars = { k: 0.5 }; s.time.now += 400; out.push(up());                                                        // the bars still lifting
    m1sceneState(s).bars = null; s.time.now += 400; out.push(up());
    delete globalThis.document; return out; })()`);
  check('11 on the page: up in the flight, gone the frame the speaker\'s box comes onto it, up beside a box at the top, gone in a cinematic and while its bars lift, back after', seq.join('') === '110010001', seq.join(''));
}
console.log(`\n${n - failed} of ${n} checks passed`);
process.exit(failed ? 1 : 0);
