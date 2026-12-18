// smoke: a click on a crew tab swings the camera to that ship (Troy, 18 Dec 2026; src/camptabcam.js): Pim's, Noor's or the cruiser's tab is watched while it stays picked; Hale's tab, the picked tab again, Esc, a NEW flight key, the pick let go or the ship lost bring the view back to Hale; ?tabcam=0 is the old behaviour
// Run: node tests/tabcam.mjs   (exit code 1 on a failed check)
// The decision is one pure function (campTabCamNext); the last part drives it on the game page's mission 1.1 with a stand-in camera (no Phaser), as tests/crewtabs.mjs sets the battle up.
import { readFileSync } from 'node:fs';
import { nodeGame } from './nodegame.mjs';

let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 700) + ')' : ''}`); } };
function mk(addr = '?preview=1') {
  const g = nodeGame({ m1story: 'table', store: new Map() });
  const J = e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`));
  g.run(`{ location = { search: '${addr}', pathname: '/night-all/index.html' }; CAMP.cockpit.fleetq = 1;
    campFleetQInstall(false); campWeInstall(false);
    const C = window.C = campNew(1, [], { seed: 3, mission: 0 }); campCockpitStartPilot(C);
    window.__tick = k => { for (let i = 0; i < k; i++) campStep(C, 1 / 60); };
    __tick(360); window.F = C.cockpit ? C.by[C.cockpit.id] : null;
    window.U = id => campTabCamShip(C, id);
    const cam = window.__cam = { scrollX: 0, scrollY: 0, zoom: 1, stops: 0, follows: [], stopFollow() { this.stops++; }, startFollow(o) { this.follows.push(o); } };
    const sp = {}; C.ships.forEach(u => { sp[u.id] = { id: u.id }; }); sp[C.carrier.id] = { id: C.carrier.id };
    window.S = { camp: C, mode: 'play', cameras: { main: cam }, sp, time: { now: 0 }, tabcam: { watch: '', held: [] } };
    window.click = id => { const r = campCrewTabsClick(C, id); return [r.pick, campTabCamClick(S, r.pick), S.tabcam.watch, S.focus ? S.focus.id : '']; };
    window.frame = () => [campTabCamStep(S, '', false), S.tabcam.watch, S.focus ? S.focus.id : '']; }`);
  return { g, J, run: s => g.run(`{ ${s} }`) };
}
const P = mk(), N = (st, inp) => P.J(`campTabCamNext(${JSON.stringify(st)}, ${JSON.stringify(inp)})`);
const all = { pim: true, noor: true, cruiser: true }, base = { on: true, click: '', picked: '', self: '', alive: all, keys: [], esc: false, focus: true }, none = { watch: '', held: [] };
const is = (r, watch, act, why) => r.watch === watch && r.act === act && (why === undefined || r.why === why);

console.log('A. a click on a tab: who the camera watches');
for (const id of ['pim', 'noor', 'cruiser']) check(`${id}'s tab: the camera goes to that ship`, is(N(none, { ...base, click: id, picked: id }), id, 'go'));
check('Hale\'s tab with nobody watched: nothing moves', is(N(none, { ...base, click: 'wing' }), '', ''));
check('Hale\'s tab, or the picked tab again (the click says "wing"): back to Hale', is(N({ watch: 'pim', held: [] }, { ...base, click: 'wing', picked: '' }), '', 'back', 'tab'));
check('from Pim to Noor in one click: the camera goes on to Noor', is(N({ watch: 'pim', held: [] }, { ...base, click: 'noor', picked: 'noor' }), 'noor', 'go'));
check('a tab whose ship is lost: no camera; one being watched is let go', is(N(none, { ...base, click: 'pim', alive: { ...all, pim: false } }), '', '') && is(N({ watch: 'noor', held: [] }, { ...base, click: 'pim', alive: { ...all, pim: false } }), '', 'back'));
check('the cruiser\'s tab while the camera is on the cruiser anyway (he sails her): nothing to swing to', is(N(none, { ...base, click: 'cruiser', picked: 'cruiser', self: 'cruiser' }), '', ''));
check('a click that picked nothing (\'\') changes nothing', is(N({ watch: 'pim', held: [] }, { ...base, picked: 'pim' }), 'pim', ''));

console.log('B. while a ship is watched');
const w = { watch: 'pim', held: [] }, wp = { ...base, picked: 'pim' };
check('picked and alive, no key: still watched, the camera is left alone', is(N(w, wp), 'pim', ''));
check('Esc: back to Hale', is(N(w, { ...wp, esc: true }), '', 'back', 'esc'));
for (const k of P.J('CAMPFLEETQ.keys')) check(`a flight key (${k}): back to Hale`, is(N(w, { ...wp, keys: [k] }), '', 'back', 'fly'));
check('the flight keys are the fleet orders\' own list (the keys that give the stick back elsewhere)', P.J('campTabCamKeyNames() === CAMPFLEETQ.keys') === true && ['turn', 'thrust', 'brake', 'boost', 'fire'].every(k => P.J('CAMPFLEETQ.keys').includes(k)));
check('the ship dies or leaves: back to Hale', is(N(w, { ...wp, alive: { ...all, pim: false } }), '', 'back', 'lost'));
check('the pick is let go (the order was given, a click on empty space): back to Hale', is(N(w, { ...wp, picked: '' }), '', 'back', 'unpicked') && is(N({ watch: 'cruiser', held: [] }, { ...base, picked: 'pim' }), '', 'back', 'unpicked'));
check('something else took the view (F, Backspace, a drag, a card): forgotten, the camera is not touched', is(N(w, { ...wp, focus: false }), '', 'drop', 'taken'));

console.log('C. he flies Hale the whole time: a key he already holds does not bring the view back');
{ const r = N(none, { ...base, click: 'pim', picked: 'pim', keys: ['thrust', 'turn'] });
  check('the keys held at the click are remembered', is(r, 'pim', 'go') && r.held.join() === 'thrust,turn');
  check('still holding them: still watched', is(N(r, { ...wp, keys: ['thrust', 'turn'] }), 'pim', ''));
  check('another key on top of them: back to Hale', is(N(r, { ...wp, keys: ['thrust', 'turn', 'fire'] }), '', 'back', 'fly'));
  const r2 = N(r, { ...wp, keys: ['turn'] });
  check('one let go is forgotten, and pressed again it is new: back to Hale', is(r2, 'pim', '') && r2.held.join() === 'turn' && is(N(r2, { ...wp, keys: ['turn', 'thrust'] }), '', 'back', 'fly')); }
check('the hand\'s keys: the ones that are down', P.J('campTabCamKeys({ turn: -1, thrust: 1, brake: false, boost: false, fire: true }, "")').join() === 'turn,thrust,fire' && P.J('campTabCamKeys(null, "")').length === 0);
check('a stick an autopilot wrote is not his hand; one key changed and it is', P.J(`(() => { const I = { turn: 1, thrust: 1, brake: false, boost: false, fire: false, strafe: 0, reverse: false }, wr = JSON.stringify(CAMPFLEETQ.keys.map(k => I[k] || 0)); const a = campTabCamKeys(I, wr); I.fire = true; return [a.length, campTabCamKeys(I, wr).join()]; })()`).join('|') === '0|turn,thrust,fire');

console.log('D. the switch');
check('off: a click moves no camera', is(N(none, { ...base, on: false, click: 'pim', picked: 'pim' }), '', ''));
check('switched off while a ship is watched: back to Hale', is(N(w, { ...wp, on: false }), '', 'back', 'off'));
check('CAMP.flags.tabcam is on in the table; ?tabcam=0 is off and leaves the tabs on', P.J('[CAMP.flags.tabcam, campTabCamOn()]').join() === 'true,true' && mk('?preview=1&tabcam=0').J('[campTabCamOn(), campCrewTabsOn(C)]').join() === 'false,true');
check('the address words: off, false, no are off; 1 and tabcamx are not', ['?tabcam=off', '?a=1&tabcam=false', '?tabcam=no&b=2'].every(a => mk(a).J('campTabCamOn()') === false) && ['?tabcam=1', '?tabcamx=0'].every(a => mk(a).J('campTabCamOn()') === true));

console.log('E. on the game page (mission 1.1, a stand-in camera): the F key\'s own focus is what moves');
{ const { J, run } = mk();
  const pim = J('U("pim").id'), noor = J('U("noor").id'), car = J('C.carrier.id'), hale = J('F.id');
  const c1 = J('click("pim")');
  check('Pim\'s tab: he is picked as before AND the focus is on his fighter, gliding', c1[0] === 'pim' && c1[1] === 'go' && c1[2] === 'pim' && c1[3] === pim && J('[S.focus.gliding, S.focus.tab, __cam.stops, campCrewTabsModel(C).picked]').join() === 'true,pim,1,pim');
  run('for (let i = 0; i < 6; i++) campFocusFrame(S, 100);');
  check('half a second on: the camera follows him (the focus\'s own follow)', J('[S.focus.gliding, __cam.follows.length, __cam.follows[0] === S.focus.pt]').join() === 'false,1,true' && J('frame()').join() === ',pim,' + pim);
  const before = J('[F.x, F.y]'); run('C.cockpit.input.thrust = 1; __tick(30); C.cockpit.input.thrust = 0;');
  const c2 = J('click("noor")');
  check('Noor\'s tab: the focus goes on to her', c2[0] === 'noor' && c2[1] === 'go' && c2[3] === noor);
  const c3 = J('click("noor")');
  check('her tab again: the whole wing, the focus ends and the camera is on Hale again', c3[0] === 'wing' && c3[1] === 'back' && c3[2] === '' && c3[3] === '' && (J('S.camX && S.camX.glide ? S.camX.glide.id : (__cam.follows[__cam.follows.length - 1] || {}).id') === hale));
  J('click("pim")'); const c4 = J('click("hale")');
  check('Hale\'s tab: back to Hale', c4[0] === 'wing' && c4[1] === 'back' && c4[3] === '');
  J('click("cruiser")');
  check('the cruiser\'s tab: she is selected as before AND watched', J('[C.clickord.sel, S.tabcam.watch, S.focus.id]').join() === 'cruiser,cruiser,' + car);
  check('Esc: the view comes back (the scene does not pause) and she stays selected; a second Esc is not taken', J('[campTabCamEsc(S), S.focus, C.clickord.sel, campTabCamEsc(S)]').join() === 'true,,cruiser,false');
  J('click("cruiser")'); J('click("pim")'); run('for (let i = 0; i < 6; i++) campFocusFrame(S, 100);');
  run('C.cockpit.input.thrust = 1;');
  check('a flight key: back to Hale, and Pim is still the one picked for the next W or E', J('frame()').join() === 'back,,' && J('campCrewTabsModel(C).picked') === 'pim');
  run('C.cockpit.input.thrust = 0;'); J('click("hale")'); J('click("noor")'); run('campSelClear(C);');
  check('the pick let go (as an order or a click on empty space does): back to Hale', J('frame()').join() === 'back,,');
  J('click("pim")'); run('campFocusBreak(S);');
  check('a drag of the hand broke the focus: forgotten, nothing moved', J('(() => { const n = __cam.follows.length, r = frame(); return [r[0], r[1], __cam.follows.length - n]; })()').join() === 'drop,,0');
  J('click("hale")'); J('click("noor")'); run('U("noor").hp = 0;');
  check('the watched ship dies: back to Hale', J('frame()').join() === 'back,,');
  check('Hale flew on his own stick while another ship was watched', (() => { const a = J('[F.x, F.y]'); return Math.hypot(a[0] - before[0], a[1] - before[1]) > 1; })()); }
{ const { J } = mk('?preview=1&tabcam=0'); const c = J('click("pim")');
  check('?tabcam=0: the click picks Pim exactly as before and no camera moves', c[0] === 'pim' && c[1] === '' && c[2] === '' && c[3] === '' && J('[__cam.stops, __cam.follows.length, campCrewTabsModel(C).picked]').join() === '0,0,pim'); }

console.log('F. where it is wired');
{ const rd = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8'), idx = rd('index.html');
  check('the script is loaded after the crew tabs and the focus view', idx.indexOf('src/camptabcam.js') > idx.indexOf('src/campcrewtabsdraw.js') && idx.indexOf('src/campcrewtabsdraw.js') > idx.indexOf('src/campfocus.js'));
  check('the tab\'s press tells it, and Esc asks it before the pause', /campTabCamClick\(s, r\.pick\)/.test(rd('src/campcrewtabsdraw.js')) && /campTabCamEsc\(this\)\) \{[^}]*\} else this\.showPause\(\)/.test(rd('src/campaignscene.js')));
  check('no new camera: the F key and the tab share campFocusTo', /return campFocusTo\(s, u, sub\.side, sub\.why\);/.test(rd('src/campfocus.js')) && /campFocusTo\(s, u, 'friend', 'tab'\)/.test(rd('src/camptabcam.js'))); }

console.log(failed ? `\n${failed} of ${n} checks FAILED` : `\nall ${n} checks passed`);
process.exit(failed ? 1 : 0);
