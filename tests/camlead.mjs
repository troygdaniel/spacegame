// smoke: the view leads where he flies (src/campcamlead.js, night of 17 Dec 2026): the switch, the pure lead (a tenth of the screen at top cruise speed, the lag taken out, a little toward the nose, none at rest, none at full boost), only the fighter he flies, and through the camera's own frame
// Run: node tests/camlead.mjs   (exit code 1 on a failed check)
import { readFileSync } from 'node:fs';
import { nodeGame } from './nodegame.mjs';
let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 300) + ')' : ''}`); } };
const g = nodeGame({ camlead: 'table', feel: true }), off = nodeGame({ feel: true }); g.run('CAMPFEEL.center = false'); off.run('CAMPFEEL.center = false'); /* Troy 20 Dec: the game centres the fighter he flies (CAMPFEEL.center, tests/campcockpitcam.mjs); these check the lead under the switch */ const J = (e, G = g) => JSON.parse(G.run(`JSON.stringify(${e}) ?? 'null'`));
const near = (a, b, e = 0.01) => Math.abs(a - b) <= e, lag = v => v * 0.88 / (0.12 * 60);
check('1 the switch is ON in the table; a node game that did not ask has it off; the numbers are a tenth of the screen and 3 percent toward the nose', J('[CAMP.flags.camlead, campCamLeadOn(), CAMPCAMLEAD.frac, CAMPCAMLEAD.nose]').join() === 'true,true,0.1,0.03' && J('[CAMP.flags.camlead, campCamLeadOn()]', off).join() === 'false,false');
{ const a = J('campCamLeadAt(480, 0, 0, 480, 0, 1280, 720, 0.12)');
  check('2 at top cruise speed, flying the way he points: ahead by a tenth of the view, the follow\'s lag (59 px) taken out, and 3 percent for the nose', near(a.x, 0.1 * 1280 + lag(480) + 0.03 * 1280) && a.y === 0, JSON.stringify(a)); }
{ const a = J('campCamLeadAt(0, 240, Math.PI, 480, 0, 1280, 720, 0.12)');
  check('3 at half speed, drifting down with the nose to the left: half of it along the drift (of the view\'s height), the nose\'s share to the left', near(a.y, 0.5 * (0.1 * 720 + lag(240))) && near(a.x, -0.03 * 1280), JSON.stringify(a)); }
check('4 at rest and under 20 px/s: nothing (a ship that is still and turns does not swing the view)', J('[campCamLeadAt(0, 0, 1, 480, 0, 1280, 720, 0.12), campCamLeadAt(15, 0, 1, 480, 0, 1280, 720, 0.12)]').every(a => a.x === 0 && a.y === 0));
check('5 at full boost: nothing (the boost\'s own lead has the view, as before); at half boost, half', J('campCamLeadAt(800, 0, 0, 480, 1, 1280, 720, 0.12)').x === 0 && near(J('campCamLeadAt(480, 0, 0, 480, 0.5, 1280, 720, 0.12)').x, 0.5 * J('campCamLeadAt(480, 0, 0, 480, 0, 1280, 720, 0.12)').x));
check('6 only the fighter he flies: the cruiser (no cockpit mark) gets none; the switch off gets none', J(`(() => { const t = { x: 0, y: 0 }, a = campCamLeadAdd(t, {}, { vx: 200, vy: 0, rot: 0 }, 0, 1280, 720, 0.12), b = campCamLeadAdd(t, {}, { cockpit: true, vx: 200, vy: 0, rot: 0 }, 0, 1280, 720, 0.12); CAMP.flags.camlead = false; const t2 = { x: 0, y: 0 }, c = campCamLeadAdd(t2, {}, { cockpit: true, vx: 200, vy: 0, rot: 0 }, 0, 1280, 720, 0.12); CAMP.flags.camlead = true; return [a, b, t.x > 0, c, t2.x]; })()`).join() === 'false,true,true,false,0');
// through the camera's own frame (src/campfeel.js campFeelCamera), with a stand-in scene: the fighter he flies at 480 px/s
const scene = `(() => { const lerp = { x: 0.12, y: 0.12, set(a, b) { lerp.x = a; lerp.y = b; } }, sp = {}, u = { id: 'f1', hp: 10, cockpit: true, vx: 480, vy: 0, rot: 0, kind: 'fighter' }, car = { id: 'c', hp: 10, vx: 0, vy: 0, rot: 0, kind: 'carrier' };
  const cam = { zoom: 1, width: 1280, height: 720, _follow: sp, lerp, followOffset: { x: 0, y: 0 }, setFollowOffset(x, y) { cam.followOffset.x = x; cam.followOffset.y = y; } };
  const s = { _cz: { base: 1, out: 1, cur: 1, anchor: null }, cameras: { main: cam }, sp: { f1: sp }, camp: { t: 99999, carrier: car, by: { f1: u, c: car }, boost: { on: false }, cockpit: { id: 'f1', boost: { on: false } } }, game: { loop: { delta: 16.7 } }, dead: false, leaving: false, mode: 'play' };
  CAMP.flags.cockpit = true; CAMP.flags.feel = true; for (let k = 0; k < 400; k++) { campFeelCamera(s); s._cz.out = cam.zoom = s._cz.base; }
  return { lead: s.camLead || { x: 0, y: 0 }, off: cam.followOffset, vw: 1280 / cam.zoom }; })()`;
{ const a = J(scene), b = J(scene, off), want = 0.13 * a.vw + lag(480);
  check('7 through the camera\'s frame: at 480 px/s with no boost the view settles ahead of him by a tenth of what it shows, the lag out, plus the nose (the follow offset is minus the lead)', near(a.lead.x, want, 1) && near(a.off.x, -a.lead.x, 0.01) && near(a.lead.y, 0, 0.5), JSON.stringify(a) + ' want ' + want.toFixed(1));
  check('8 and with the switch off the view does not lead a ship that is not boosting, as before', b.lead.x === 0 && b.off.x === 0, JSON.stringify(b)); }
{ const own = readFileSync(new URL('../src/campcamlead.js', import.meta.url), 'utf8').replace(/\/\/.*$/gm, '');
  check('9 the picture only, and the follow offset keeps its one owner: this file sets no offset, shakes nothing and writes no speed or place', !/setFollowOffset|\.shake\(|\b(eye|u)\.(vx|vy|x|y|rot)\s*[-+*]?=[^=]/.test(own)); }
check('10 ?camlead=0 in the address is off and ?camlead=1 on, whatever the table says', J(`(() => { const o = []; window.location = { search: '?camlead=0' }; o.push(campCamLeadOn()); CAMP.flags.camlead = false; window.location = { search: '?x=1&camlead=1' }; o.push(campCamLeadOn()); window.location = { search: '' }; o.push(campCamLeadOn()); CAMP.flags.camlead = true; return o; })()`).join() === 'false,true,false');
check('11 no error was logged', g.errors.length === 0 && off.errors.length === 0, JSON.stringify(g.errors).slice(0, 200));
console.log(failed ? `\n${failed} of ${n} FAILED` : `\nall ${n} passed`);
process.exit(failed ? 1 : 0);
