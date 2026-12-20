// smoke: the key strip at the foot of the screen (Troy, 19 Dec 2026; src/campkeystrip.js, switch CAMP.flags.keystrip): the groups 1 2 3, 7 8 9 0, [ ], the backslash and Enter with the key table's own caps and a word each, in the first three missions and the lab only; Enter says attack while an enemy is held; a group whose keys are off is left out; where it stands; off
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
  check('1 on in the table; in mission 1.1 the strip has the five groups, with the table\'s caps and a word each', J(`[CAMP.flags.keystrip, campKeyStripOn(C), row(C)]`).join(';') === 'true;true;1 2 3=order | 7 8 9 0=who | [ ]=friendly | \\=enemy | Enter=guard');
  check('2 Enter says attack while an enemy is held', J(`(() => { const foe = campSpawn(C, 'raider', C.carrier.x + 600, C.carrier.y); C.tgt = foe.id; const a = campKeyStripModel(C).find(m => m.id === 'enter').t; C.tgt = ''; return [a, campKeyStripModel(C).find(m => m.id === 'enter').t]; })()`).join() === 'attack,guard');
  const nos = J(`(() => { const out = []; campHubLevels().forEach(l => campMissions(l).forEach((m, i) => { if (out.length < 6) out.push(campMissionNoAll(l, i) + ':' + campKeyStripOn(mkC(l, i))); })); return out; })()`);
  check('3 it is up in the first three missions of the campaign and not after', nos.slice(0, 3).every(x => /:true$/.test(x)) && nos.slice(3).every(x => /:false$/.test(x)) && nos.length > 3, nos.join(' '));
  check('4 the lab always has it', J(`(() => { const L = mkC(1, 0); L.lab = true; L.level = 3; L.mission = 5; return campKeyStripOn(L); })()`) === true);
  check('5 it stands centred, just above the bottom key row (or above the share of the screen that row takes when it is not known)', J(`[campKeyStripPlace(660, 1, 1280, 720, 30), campKeyStripPlace(0, 1, 1280, 720, 0), campKeyStripPlace(660, 0.5, 640, 360, 15)]`).map(p => p.left + ',' + p.top).join(' ') === '640,622 640,628 320,311');
}
{ const a = mk('?preview=1&numkeys=0'), b = mk('?preview=1&frikeys=0'), c = mk('?preview=1&numkeys=0&frikeys=0');
  check('6 a group whose keys are switched off is left out; with none of them there is no strip', a.J(`row(C)`) === '[ ]=friendly | \\=enemy | Enter=guard' && b.J(`row(C)`) === '1 2 3=order | 7 8 9 0=who | Enter=guard' && c.J(`row(C)`) === '', [a.J(`row(C)`), b.J(`row(C)`), c.J(`row(C)`)].join(' / '));
}
{ const off = mk('?preview=1&keystrip=0'), nine = mk('?preview=1&keystrip=9'), flag = mk('?preview=1', 'CAMP.flags.keystrip = false;'), bare = mk('');
  check('7 ?keystrip=0 and the flag off: no strip; ?keystrip=9: the first nine missions; a page without the fleet orders: none', off.J(`[campKeyStripOn(C), row(C)]`).join() === 'false,' && flag.J(`campKeyStripOn(C)`) === false && nine.J(`[campKeyStripMissions(), campKeyStripOn(C)]`).join() === '9,true' && bare.J(`(() => { CAMP.cockpit.fleetq = 0; return campKeyStripOn(mkC(1, 0)); })()`) === false);
}
{ const html = readFileSync(ROOT + '/index.html', 'utf8'), css = readFileSync(ROOT + '/src/campkeystrip.css', 'utf8'), js = readFileSync(ROOT + '/src/campkeystrip.js', 'utf8');
  check('8 the page loads the script after the feel hook and the keys, and the style; the strip takes no click; no key is written in the file', html.indexOf('src/campkeystrip.js') > html.indexOf('src/campjuice.js"') && html.indexOf('src/campkeystrip.js') > html.indexOf('src/campfrikeys.js') && html.includes('src/campkeystrip.css') && /pointer-events: none/.test(css) && !/k: '(1 2 3|7 8 9 0|\[|\]|Enter)'/.test(js));
}
console.log(`\n${n - failed} of ${n} checks passed`);
process.exit(failed ? 1 : 0);
