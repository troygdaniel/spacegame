// smoke: the ship looks of the fighters (Troy, 22 Dec 2026; src/camphalelook.js, switch CAMP.flags.halelook): the fighter he flies is white by default (a second copy of his picture added over it, no tint), ?hale=red tints it red, ?hale=0 leaves it as it was; Pim's fighter is gold, ?pim=0 leaves it; Noor, the cruiser and a hostile are never touched; picture only
// Run: node tests/camphalelook.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame, ROOT } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail !== '' ? '  (' + String(detail).slice(0, 700) + ')' : ''}`); } };
function mk(addr = '?preview=1') {
  const g = nodeGame({ m1story: 'table', store: new Map() });
  const J = e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`));
  // a battle with Hale flown, a hostile in it, and a stand-in scene for the piece's frame: a picture for every ship that remembers its tint, and an `add.image` that remembers the copy it made
  g.run(`{ location = { search: '${addr}', pathname: '/night-all/index.html' }; CAMP.cockpit.fleetq = 1; campFleetQInstall(false); campWeInstall(false); campNumKeysInstall(false);
    if (typeof Phaser === 'undefined' || !Phaser.BlendModes) window.Phaser = Object.assign(typeof Phaser === 'undefined' ? {} : Phaser, { BlendModes: { ADD: 'ADD' } });
    const C = window.C = campNew(1, [], { seed: 3, mission: 0 }); campCockpitStartPilot(C);
    for (let i = 0; i < 120; i++) { campStep(C, 1 / 60); C.events.length = 0; }
    window.F = campCockpitFlown(C); window.FOE = campSpawn(C, 'raider', F.x + 600, F.y); campStep(C, 1 / 60); C.events.length = 0;
    const scene = {}, pic = u => ({ id: u.id, x: u.x, y: u.y, rotation: 0.5, scaleX: 0.4, scaleY: 0.4, originX: 0.5, originY: 0.5, depth: 7, alpha: 0.8, visible: true, scene, texture: { key: 'pic-' + u.kind }, tint: null, cleared: 0, setTint(c) { this.tint = c; return this; }, clearTint() { this.tint = null; this.cleared++; return this; } });
    const glow = (x, y, key) => { const G = { x, y, scene, active: true, visible: true, texture: { key } }; ['BlendMode', 'Visible', 'Rotation', 'Depth', 'Alpha'].forEach(w => { G['set' + w] = v => { G[w.charAt(0).toLowerCase() + w.slice(1)] = v; return G; }; });
      G.setTexture = k => { G.texture = { key: k }; return G; }; G.setPosition = (a, b) => { G.x = a; G.y = b; return G; }; G.setScale = (a, b) => { G.scaleX = a; G.scaleY = b; return G; }; G.setOrigin = (a, b) => { G.originX = a; G.originY = b; return G; }; return G; };
    window.S = { camp: C, mode: 'play', sp: {}, made: [], add: { image: (x, y, key) => { const G = glow(x, y, key); S.made.push(G); return G; } } }; C.ships.forEach(u => { S.sp[u.id] = pic(u); });
    window.part = CAMPJUICE.parts.find(p => p.id === 'halelook'); window.frame = () => part.frame(S);
    window.of = who => C.ships.filter(u => u.kind === 'fighter' && u.team === 'earth' && !u.cockpit && u.squad === campNumSquad(who));
    window.tints = who => of(who).map(u => S.sp[u.id].tint);
    window.hex = v => (v == null ? '' : '#' + v.toString(16)); }`);
  return { g, J };
}
console.log('A. the default: Hale white, Pim gold');
{ const { g, J } = mk();
  check('1 the piece is there, behind its switch (on), and its colours are the table\'s', J(`[!!part, part.flag, CAMP.flags.halelook, hex(CAMPHALELOOK.red), CAMPHALELOOK.whiteA, hex(CAMPHALELOOK.pim)]`).join() === 'true,halelook,true,#ff5a5a,0.75,#ffc21a');
  check('2 with no word in the address the look is white; a word it does not know is white too', J(`campHaleLookMode()`) === 'white' && mk('?preview=1&hale=blue').J(`campHaleLookMode()`) === 'white');
  const a = J(`(() => { frame(); const sp = S.sp[F.id], G = S.made[0]; return [F.cockpit === true, sp.tint, S.made.length, G.blendMode === Phaser.BlendModes.ADD, G.texture.key === sp.texture.key, G.visible, G.x === sp.x && G.y === sp.y, G.rotation === sp.rotation, G.scaleX === sp.scaleX && G.originX === sp.originX, G.depth > sp.depth && G.depth < sp.depth + 1, Math.abs(G.alpha - CAMPHALELOOK.whiteA * sp.alpha) < 1e-9]; })()`);
  check('3 white: the fighter he flies has no tint; one second copy of his own picture is added over it (blend ADD) where he is, turned and sized as he is, just above him, at the table\'s strength', a.join() === 'true,,1,true,true,true,true,true,true,true,true', a.join());
  const p = J(`[of('pim').length, tints('pim').map(hex).join(), of('noor').length, tints('noor').map(hex).join(), hex(S.sp[C.carrier.id].tint), hex(S.sp[FOE.id].tint)]`);
  check('4 Pim\'s fighter is gold; Noor\'s, the cruiser and a hostile are not touched', p[0] >= 1 && p[1].split(',').every(x => x === '#ffc21a') && p[2] >= 1 && p[3].replace(/,/g, '') === '' && p[4] === '' && p[5] === '', p.join(' '));
  const b = J(`(() => { const sp = S.sp[F.id]; sp.x += 40; sp.rotation = 1.25; frame(); frame(); const G = S.made[0]; return [S.made.length, G.x === sp.x, G.rotation]; })()`);
  check('5 the copy is made once and follows him each frame', b.join() === '1,true,1.25', b.join());
  const c = J(`(() => { S.mode = 'pause'; frame(); const hid = S.made[0].visible; S.mode = 'play'; frame(); const back = S.made[0].visible; S.sp[F.id].visible = false; frame(); const gone = S.made[0].visible; S.sp[F.id].visible = true; frame(); return [hid, back, gone, S.made[0].visible]; })()`);
  check('6 it is shown in play only, and not while his picture is hidden', c.join() === 'false,true,false,true', c.join());
  check('7 picture only: a frame moves no number of the battle', J(`(() => { const snap = () => JSON.stringify(C.ships.map(u => [u.id, u.x, u.y, u.hp, u.vx, u.vy])) + C.t + '|' + (C.tgt || ''); const a = snap(); frame(); frame(); return a === snap(); })()`) === true);
  check('8 no error', g.errors.length === 0, g.errors.join(' | '));
}
console.log('B. ?hale=red');
{ const { g, J } = mk('?preview=1&hale=red');
  const r = J(`(() => { frame(); return [campHaleLookMode(), hex(S.sp[F.id].tint), S.made.length, tints('pim').map(hex).join(), tints('noor').map(hex).join('')]; })()`);
  check('1 red: the fighter he flies is tinted the table\'s red, with no copy over it; Pim is still gold and Noor plain', r[0] === 'red' && r[1] === '#ff5a5a' && r[2] === 0 && r[3].split(',').every(x => x === '#ffc21a') && r[4] === '', r.join(' '));
  const sw = J(`(() => { const was = S.sp[F.id], other = { id: 'x', visible: true, scene: was.scene, texture: { key: 'pic-fighter' }, tint: null, setTint(c) { this.tint = c; }, clearTint() { this.tint = null; } }; S.sp[F.id] = other; frame(); return [hex(was.tint), hex(other.tint)]; })()`);
  check('2 when the picture of the ship he flies changes, the one before is given back its own colours', sw.join() === ',#ff5a5a', sw.join());
  check('3 no error', g.errors.length === 0, g.errors.join(' | '));
}
console.log('C. ?hale=0 and ?pim=0');
{ const zero = mk('?preview=1&hale=0'), off = mk('?preview=1&hale=off'), nopim = mk('?preview=1&pim=0'), both = mk('?preview=1&hale=0&pim=off');
  const z = [zero, off].map(o => o.J(`(() => { frame(); return [campHaleLookMode(), hex(S.sp[F.id].tint), S.made.length, tints('pim').map(hex).join()]; })()`).join('|'));
  check('1 ?hale=0 (or off): the fighter he flies is as it was, no tint and no copy; Pim keeps his gold', z.every(x => /^\|\|0\|#ffc21a(,#ffc21a)*$/.test(x)), z.join(' ; '));
  const np = nopim.J(`(() => { frame(); return [campHaleLookMode(), tints('pim').map(hex).join(''), S.made.length, S.made[0] && S.made[0].visible]; })()`);
  check('2 ?pim=0: Pim\'s fighter is as it was; Hale is still white', np.join('|') === 'white||1|true', np.join('|'));
  const b = both.J(`(() => { frame(); return [C.ships.every(u => S.sp[u.id].tint == null), S.made.length]; })()`);
  check('3 both off: no picture is touched', b.join() === 'true,0', b.join());
  check('4 no error', [zero, off, nopim, both].every(o => o.g.errors.length === 0));
}
console.log('D. the page');
{ const html = readFileSync(ROOT + '/index.html', 'utf8'), src = readFileSync(ROOT + '/src/camphalelook.js', 'utf8'), camp = readFileSync(ROOT + '/src/campaign.js', 'utf8');
  check('1 the file is on the page once, after the feel hook; its switch is in the table of switches; it writes nothing to the battle', html.split('src/camphalelook.js').length === 2 && html.indexOf('src/camphalelook.js') > html.indexOf('src/campjuice.js"') && /halelook: true/.test(camp) && !/\bC\.[a-zA-Z_.]+\s*=[^=]/.test(src));
}
console.log(`\n${n - failed} of ${n} checks passed`);
process.exit(failed ? 1 : 0);
