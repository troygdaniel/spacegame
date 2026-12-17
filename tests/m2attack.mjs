// smoke: in mission 1.2 an Attack order is obeyed until the raid is over: an Attack given before "Noor, left. Pim, with me." stands, Hale goes on to the next raider wherever the chase took him, nobody docks, and nobody ends on the cruiser's middle (Troy, 16 Dec 2026, playing: "selecting attack in the mission with the miners didn't engage them, and hale was docked, i don't recall asking for that")
// Run: node tests/m2attack.mjs   (exit code 1 on a failed check)
import { m2Lane } from './m2lane.mjs';
const { g, check, J, done } = m2Lane();
g.run(`window.__fight = function (o) {
  const C = __m2(o.seed), red = C.by[C.cockpit.id], R = () => C.ships.filter(u => u.m2 && u.m2.raider && u.hp > 0), D = (a, b) => Math.hypot(a.x - b.x, a.y - b.y); if (o.q) { __t(C, 120); campFleetQDo(C, o.q, 'key'); }
  for (let i = 0; i < 60 * 200 && C.cues.m2raid == null; i++) __t(C, 1); __t(C, 60 * o.at);
  const t = campNearest(campTgtList(C), red), out = { ok: false, far: 0, idle: 0, long: 0, dock: 0, on: 0, line: 0 }; if (!t) return out;
  out.far = Math.round(D(t, C.carrier));
  if (o.who === 'hale') { campSelPick(C, 'pilot:red', 'key'); out.ok = campRClickClick(C, t.x, t.y, 0.43, 'right').ok; } else { campSelPick(C, o.who, 'key'); campTgtHold(C, t.id); out.ok = campSelOrder(C, 'engage', 'key').ok; }
  const u = o.who === 'hale' ? red : C.ships.find(x => x.squad === o.who.slice(6)), ord = u.order; let run = 0;
  for (let i = 0; i < 60 * 75 && (R().length || C.m1.raiders < 4); i++) {
    __t(C, 1, e => { if (e.type === 'dock' || e.type === 'fqdock') out.dock++; }); if (C.m1.wing && !out.line) out.line = u.order === ord || o.who === 'hale' ? 1 : -1;
    const left = R().filter(r => r.m2hold.st !== 'run'); // raiders still at the claim
    if (left.length && D(u, C.carrier) < 420 && Math.min(...left.map(r => D(r, u))) > 700) { out.idle++; run++; out.long = Math.max(out.long, run); } else run = 0;
    if (left.length) out.on++;
  }
  out.gone = !R().length; __t(C, 60 * 24, e => { if (e.type === 'dock' || e.type === 'fqdock') out.dock++; }); out.end = Math.round(D(u, C.carrier)); out.r = C.carrier.r; out.home = C.fq.home; out.docked = !!C.fq.docked; out.hale = !!campCockpitFlown(C);
  ['idle', 'long', 'on'].forEach(k => { out[k] = +(out[k] / 60).toFixed(1); }); return out; }`);
const F = o => J(`__fight(${JSON.stringify(o)})`);

console.log('A. an Attack given to Pim two seconds into the raid, before the story\'s line');
const a = F({ seed: 3, who: 'pilot:yellow', at: 2 });
check('the order is taken, and the line "Pim, with me." does not take him off it', a.ok && a.line === 1, JSON.stringify(a));
check('he does not wait beside the cruiser while raiders are at the claim (6 s at most: the way out)', a.long < 6 && a.on > 10, JSON.stringify(a));
check('the fight over, he is in a place beside the cruiser, not on her middle; nobody docked', a.end > 120 && a.dock === 0, JSON.stringify(a));

const late = F({ seed: 3, who: 'pilot:yellow', at: 9 });
check('the same for an Attack given after the line: the raid over, he flies to his place, he does not stand on the cruiser as if docked', late.ok && late.gone && late.end > 120 && late.dock === 0, JSON.stringify(late));

console.log('B. Hale sent at a raider by a right click, alone: the chase ends far down the road, with the others still loading at the claim');
// seed 5: the miners work 2,000 px from the cruiser; seed 3: 3,400 px, past the leash. He and his target are put `on` px down the raiders' road and the target falls; the others are held loading
g.run(`window.__chase = function (seed, on) {
  const C = __m2(seed), red = C.by[C.cockpit.id], D = (a, b) => Math.hypot(a.x - b.x, a.y - b.y); for (let i = 0; i < 60 * 200 && C.cues.m2raid == null; i++) __t(C, 1);
  C.ships = C.ships.filter(u => !(u.team === 'earth' && u.kind === 'fighter' && u !== red)); for (let i = 0; i < 60 * 30 && C.ships.filter(u => u.m2hold && u.m2hold.st === 'load').length < 3; i++) __t(C, 1);
  const t = campNearest(C.ships.filter(u => u.m2hold && u.m2hold.st === 'load'), C.carrier), o = { far: Math.round(D(t, C.carrier)), dock: 0, auto: 0, near: 1e9 };
  campSelPick(C, 'pilot:red', 'key'); o.ok = campRClickClick(C, t.x, t.y, 0.43, 'right').ok; __t(C, 60);
  const a = Math.atan2(M2STORY.raid.flee[1] - t.y, M2STORY.raid.flee[0] - t.x); t.x += Math.cos(a) * on; t.y += Math.sin(a) * on; red.x = t.x - 200; red.y = t.y; red.vx = red.vy = 0; t.hp = 0.1; t.m2hold = { kind: 'loot', st: 'run', t: 0, slot: 0 };
  const rest = () => C.ships.filter(u => u.m2hold && u.hp > 0 && u !== t); o.n = rest().length;
  for (let i = 0; i < 60 * 45 && rest().length; i++) { rest().forEach(u => { if (u.m2hold.st === 'load') u.m2hold.t = 0; }); __t(C, 1, e => { if (e.type === 'dock' || e.type === 'fqdock') o.dock++; }); if (t.hp <= 0 && rest().length) { o.near = Math.min(o.near, ...rest().map(u => D(u, red))); if (C.fq.home === 'auto') o.auto++; } }
  o.left = rest().length; o.fell = t.hp <= 0; o.near = Math.round(o.near); for (let i = 0; i < 60 * 30; i++) __t(C, 1, e => { if (e.type === 'dock' || e.type === 'fqdock') o.dock++; });
  o.home = C.fq.home; o.docked = !!C.fq.docked; o.end = Math.round(D(red, C.carrier)); o.stick = campCockpitFlown(C) === red; return o; }`);
const near = J('__chase(5, 2000)'), far = J('__chase(3, 1500)');
check('his target dead, the raiders left at the claim are next: he flies back to them and fights, he is not sent home', near.ok && near.fell && near.n >= 2 && near.auto === 0 && near.left < near.n, JSON.stringify(near));
check('the same for a raid farther from the cruiser than the leash (3,000 px)', far.ok && far.fell && far.far > 3000 && far.auto === 0 && far.left < far.n, JSON.stringify(far));
check('he never docks by himself: the raid over he is in his place beside her, the stick his to take', [near, far].every(x => x.dock === 0 && !x.docked && x.stick && x.end > 120), JSON.stringify([near, far]));
done();
