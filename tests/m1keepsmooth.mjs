// smoke: mission 1.1's new story, the cruiser's own station keeping is smooth (card space-game-cruiser-keep-smooth): behind the transport it writes no thrust key on and off, its speed is hers without a step, and the wing that guards it flies as steadily
// Run: node tests/m1keepsmooth.mjs   (exit code 1 on a failed check)
// Found 12 Dec 2026 beside Hale's Q 1 bursts (tests/campfleetqsmooth.mjs): with no order given, m1storyKeep (src/m1story.js) wrote the cruiser's thrust key as 0 or 1 about a line. With the endless drift one frame of full thrust is a jump of
// 5.7 px/s that then glides: 24 changes of the key in the first 30 s, the cruiser's speed sawing 51 to 57 px/s about the transport's 54 for the whole mission, and the wing following the saw. After: one faint burn as she pulls away (the thrust a share, 0.03 to 0.08 of full, on once and off once), then the engine still and 54.0 to 54.0.
import { nodeGame } from './nodegame.mjs';

let failed = 0, n = 0;
const check = (name, cond, detail = '') => { n++; if (cond) console.log('  ok   ' + name); else { failed++; console.log(`  FAIL ${name}${detail ? '  (' + String(detail).slice(0, 600) + ')' : ''}`); } };

// one flight: mission 1.1 with the new story, as the lane page plays it (fleet orders on, Hale just launched, no order given, no key) or as the plain page does (nobody launched); six seconds in, `secs` seconds are measured
function fly(lane, seed, secs, tune = '') {
  const g = nodeGame({ m1story: 'table', store: new Map() });
  const J = e => JSON.parse(g.run(`{ (() => { const r = (${e}); return r === undefined ? 'null' : JSON.stringify(r); })() }`));
  g.run(`{ ${lane ? "location = { search: '?preview=1', pathname: '/night-all/index.html' }; CAMP.cockpit.fleetq = 1;" : ''} ${tune}
    const C = window.C = campNew(1, [], { seed: ${seed} }); ${lane ? 'campCockpitStartPilot(C);' : ''} window.__rec = [];
    const wing = () => C.ships.filter(u => u.team === 'earth' && u.kind === 'fighter' && u.hp > 0 && !u.docked && !(C.cockpit && C.cockpit.id === u.id));
    window.__tick = (k, rec) => { for (let i = 0; i < k && !C.result; i++) { campStep(C, 1 / 60); const c = C.carrier, I = C.input, f = C.by['freighter-t1']; if (!rec || !f) continue; const h = f.rot || 0;
      __rec.push({ t: C.t, sp: Math.hypot(c.vx, c.vy), al: c.vx * Math.cos(h) + c.vy * Math.sin(h), th: +I.thrust || 0, br: I.brake ? 1 : 0, st: +I.strafe || 0, fsp: Math.hypot(f.vx || 0, f.vy || 0), ax: (c.x - f.x) * Math.cos(h) + (c.y - f.y) * Math.sin(h), lat: -(c.x - f.x) * Math.sin(h) + (c.y - f.y) * Math.cos(h), w: wing().map(u => Math.hypot(u.vx, u.vy)) }); } };
    __tick(360); window.__on = [typeof campFleetQOn === 'function' && campFleetQOn(C), C.L.id, !!C.cockpit, !!C.m1, wing().length]; __tick(${secs} * 60, true);
  }`);
  const R = J('__rec'), flips = (get, on) => { let c = 0; for (let i = 1; i < R.length; i++) if (on(get(R[i])) !== on(get(R[i - 1]))) c++; return c; };
  const last = R.filter(r => r.t >= R[R.length - 1].t - 10000), band = (get, rows = last) => [Math.min(...rows.map(get)), Math.max(...rows.map(get))];
  let step = 0; for (let i = 1; i < R.length; i++) step = Math.max(step, Math.abs(R[i].sp - R[i - 1].sp));
  const nw = Math.min(...R.map(r => r.w.length)), wsp = []; for (let i = 0; i < nw; i++) wsp.push(band(r => r.w[i]));
  return { on: J('__on'), thrust: flips(r => r.th, v => v > 0.02), brake: flips(r => r.br, v => v > 0), strafe: flips(r => r.st, v => Math.abs(v) > 0.02), step, sp: band(r => r.sp), fsp: band(r => r.fsp), ax: band(r => r.ax), lat: band(r => r.lat), back: Math.min(...R.map(r => r.al)), wsp, mean: last.reduce((a, r) => a + r.ax, 0) / last.length, errors: g.errors };
}
const r1 = x => +x.toFixed(2), show = r => JSON.stringify({ thrust: r.thrust, brake: r.brake, strafe: r.strafe, step: r1(r.step), sp: r.sp.map(r1), fsp: r.fsp.map(r1), ax: r.ax.map(r1), lat: r.lat.map(r1), back: r1(r.back), wsp: r.wsp.map(b => b.map(r1)) });
const smooth = (r, what) => {
  check(`${what}: no key is tapped: the thrust changes at most 4 times in 30 s (one faint burn as she pulls away: on, off; it was 24), the brake and the side jets at most twice (the jets: 24)`, r.thrust <= 4 && r.brake <= 2 && r.strafe <= 2, show(r));
  check(`${what}: the cruiser's speed never steps: at most 1.5 px/s between two frames (a tap of the key was 5.7)`, r.step <= 1.5, show(r));
  check(`${what}: the last ten seconds its speed is the transport's within half a px/s (it sawed 51 to 57 about her 54)`, r.sp[0] > r.fsp[0] - 0.5 && r.sp[1] < r.fsp[1] + 0.5 && r.fsp[0] > 40, show(r));
  check(`${what}: it holds its place astern of her: 400 to 410 px behind her nose, within 3 px of her road (the keys held it at 402 to 411)`, r.ax[0] > -410 && r.ax[1] < -400 && Math.abs(r.lat[0]) < 3 && Math.abs(r.lat[1]) < 3, show(r));
  check(`${what}: the wing that guards it flies as steadily: each pilot's speed within 1 px/s of the cruiser's (they followed the saw, 51 to 57)`, r.wsp.length >= 2 && r.wsp.every(b => b[0] > r.sp[0] - 1 && b[1] < r.sp[1] + 1), show(r));
  check(`${what}: it never backs up, and nothing is thrown`, r.back > -0.5 && r.errors.length === 0, show(r) + ' ' + r.errors.join(' | '));
};

console.log('A. the lane page (fleet orders on, Hale launched, no order given), 30 s');
const a = fly(true, 3, 30);
check('it is the lane\'s mission 1.1 with the new story: fleet orders on, Hale flown, two pilots guarding the cruiser', a.on[0] === true && a.on[1] === 'escort' && a.on[2] === true && a.on[3] === true && a.on[4] === 2, JSON.stringify(a.on));
smooth(a, 'lane, seed 3');
smooth(fly(true, 7, 30), 'lane, seed 7');

console.log('B. the plain page (no fleet orders, nobody launched), 30 s');
const b = fly(false, 3, 30);
check('it is the plain mission 1.1 with the new story: no fleet orders, the wing of three out', b.on[0] === false && b.on[1] === 'escort' && b.on[2] === false && b.on[3] === true && b.on[4] === 3, JSON.stringify(b.on));
smooth(b, 'plain, seed 3');

console.log('C. the course is the one it was');
const c = fly(false, 1, 70);   // (to 76 s: the first hostiles come at 84 s, and the cruiser then moves out to her side)
check('over 70 s it holds 403 to 408 px astern of her on average (the tapped keys: 405.3; now 405.3)', c.mean < -403 && c.mean > -408, 'mean ' + c.mean.toFixed(2) + ' ' + show(c));
const o = fly(true, 3, 30, 'M1STORY.station.ease = 0;');
check('the switch: with M1STORY.station.ease at 0 the keys are tapped as they were (15 changes of the thrust or more, a step of 5 px/s or more)', o.thrust >= 15 && o.step >= 5, show(o));

console.log(`\n${n - failed}/${n} checks passed`);
process.exit(failed ? 1 : 0);
