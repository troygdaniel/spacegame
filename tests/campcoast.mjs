// smoke: campcoast pins Long Haul's coast on the flown fighter (lab only; off by switch)
import { nodeGame } from './nodegame.mjs';
const g = await nodeGame();
const r = g.run(`(() => {
  const k = CAMP.coast; const out = { on: k.on, keep: k.keep };
  out.shipped = campCoastKeep({}, 1);                       // not the lab: 1
  out.lab = campCoastKeep({ lab: true }, 1);                // lab: the keep
  k.on = 0; out.off = campCoastKeep({ lab: true }, 1); k.on = 1;
  return out; })()`);
const bad = [];
if (r.on !== 1 || r.keep !== 0.55) bad.push('defaults ' + JSON.stringify(r));
if (r.shipped !== 1) bad.push('shipped game must keep the endless drift');
if (Math.abs(r.lab - 0.55) > 1e-9) bad.push('lab keep ' + r.lab);
if (r.off !== 1) bad.push('switch off must be 1');
if (bad.length) { console.log('RED campcoast: ' + bad.join('; ')); process.exit(1); }
console.log('campcoast ok');
