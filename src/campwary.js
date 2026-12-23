// ---------- THE PIRATES WEIGH THE CRUISER'S GUNS: they stay outside her reach and bait, and dive in only together or while her guns are busy (Troy, 22 Dec 2026; the numbers are CAMP.wary) ----------
// Troy, from a play session: "the enemies still fly into the cruiser's danger zone (her guns' reach) without thinking it through." He wants them to weigh it: hang back, bait, or come in only with a reason.
// THE RULE, in his words (22 Dec 2026: "sounds good"): "small enemies stay outside her reach and try to draw him out, and dive in only as a group or when her guns are busy."
//   WHO          the pirate fighters (CAMP.wary.kinds: skiff, cutter, brute) that fly campPirateAI. NOT: the torpedo boats, the pirate leader, the aliens, the duel's fighters (src/campduel.js: her guns leave
//                them alone), a ship that waits its turn or flies a story's hold (src/m1groups.js, src/m2groups.js, the wedge), the ship with nobody in it, a ship that is running.
//   HER REACH    the danger zone is a circle about the cruiser: the turrets' reach (campReach) and `margin` px. A ship is IN it when its centre is.
//   OUTSIDE      a pirate whose prey is inside the zone (the transport she escorts, the President's ship under her guns, the cruiser herself, a fighter that has gone home to her) does not go in after it:
//     BAIT       it flies passes along the edge, `ring` px outside the zone, back and forth over a stretch of `arc` rad, moving all the time, with the others that wait: a pack off one side of her.
//                A fighter of his (the one he flies, or a pilot's) that is OUTSIDE the zone and within `bite` px is fought there, with the pirate's own flying and guns: come out and you are met.
//                A fighter of his INSIDE the zone that comes within `shy` px of a waiting pirate is not met: the pirate gives ground outward, so chasing it means leaving her guns behind.
//                A pirate that finds itself inside the zone with no reason (its run is over, a turn of a fight carried it in, she moved) turns and flies straight out, and does not shoot.
//   IN, WITH A REASON (campWaryWhy names it)
//     'group'    TOGETHER: when `numbers` of them (or all that are left, if fewer) have waited at the edge for `patience` s, every one that is there turns in on the same tick, as one run. The run lasts `inside` s
//                from that tick; then every one of them flies out again and the wait starts again. A group that arrives together (a wedge that has just broken up, a waiting group that has just been let go
//                beside her) is on its first run from the moment it is first flown here.
//     'busy'     HER GUNS ARE BUSY: `busy` or more of her turrets are aimed at something that is not one of them (a torpedo, a torpedo boat, the leader, an alien). A pirate at the edge goes in for `inside` s.
//     'last'     THE PATIENCE RUNS OUT: no run could be made for `lone` s (too few fit ships at the edge: the rest are hurt, or far off). All that are there go, hurt or not, so a mission that wants them
//                dead, or a transport through, never waits for ever on ships that will not come.
//   HURT         a pirate under `hurt` of its hull leaves the zone at once and joins no 'group' or 'busy' run (most run from the battle before that: CAMP.pirate.breakHp).
// NOT KEPT from the first brief: "she is hurt" as a reason, and the brief follow-in on a close chase (Troy's rule has two reasons; neither was needed for a mission to end).
// It draws no number of the battle's own (C.rng is not asked); what a committed pirate does inside is campPirateAI, unchanged. One event, for the picture and the tests: { type: 'wary', stage: 'commit' | 'out', why, n, ids }.
// Switch: CAMP.flags.wary (ON), the address ?wary=0: every pirate flies as before, ship for ship (campWaryPick gives the target back, campWaryFly says no). Pure: no Phaser. tests/wary.mjs.
//   campWaryOn()                  the switch (the flag, and no ?wary=0)          campWaryR(C)             px: the radius of the danger zone
//   campWaryIs(C, u)              is u one the rule flies                        campWaryIn(C, s)         is the ship (or point) s inside the zone
//   campWaryPick(C, u, tgt)       asked by campPirateAI when it has picked tgt: the ship it flies at (tgt, or a fighter of his outside the zone that is near: the bait is taken)
//   campWaryFly(C, u, tgt, dt)    asked by campPirateAI before it steers at tgt: true when the rule flew the ship this tick (out of the zone, or along its edge)
//   campWaryWhy(C, u)             '' or the reason u is committed: 'group', 'busy', 'last'
//   campWaryBusy(C)               how many of her turrets are aimed at something that is not a pirate of the rule
function campWaryAddrOff() { try { return typeof location !== 'undefined' && !!location && /[?&]wary=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || '')); } catch (e) { return false; } }
const campWaryOn = () => typeof CAMP === 'object' && !!CAMP && !!CAMP.flags && CAMP.flags.wary === true && typeof CAMP.wary === 'object' && !!CAMP.wary && !campWaryAddrOff();
const campWaryR = C => campReach(C) + (+CAMP.wary.margin || 0);
const campWaryIs = (C, u) => !!u && u.hp > 0 && u.faction === 'pirate' && (CAMP.wary.kinds || []).indexOf(u.kind) >= 0 && !u.boat && !u.rival && !u.duel && !u.unmanned && !u.running && !u.hold && !u.m1hold && !u.m2hold && !u.m3hold && !!C.carrier && C.carrier.hp > 0;
const campWaryIn = (C, s) => !!s && !!C.carrier && campDist(s, C.carrier) <= campWaryR(C);
const campWaryWhy = (C, u) => (u && u.wary && u.wary.in && u.hp > 0 ? u.wary.why : '');
const campWaryHurt = u => u.hp < (u.maxHp || u.hp) * (+CAMP.wary.hurt || 0);
function campWaryBusy(C) {
  let n = 0; (C.turrets || []).forEach(tu => { if (!tu.target) return; const s = C.by[tu.target]; if (!s || !campWaryIs(C, s)) n++; });
  return n;
}
function campWaryGo(C, list, why) {
  const K = CAMP.wary; list.forEach(u => { u.wary.in = true; u.wary.why = why; u.wary.until = C.t + K.inside * 1000; u.wary.leave = false; });
  if (list.length) C.events.push({ type: 'wary', stage: 'commit', why, n: list.length, ids: list.map(u => u.id), x: list[0].x, y: list[0].y });
}
function campWaryOut(C, u) { u.wary.in = false; u.wary.why = ''; u.wary.leave = true; }
// once a tick, before the first pirate of the rule is flown: whose run is over, and whether the ones at the edge go in together
function campWaryThink(C) {
  const K = CAMP.wary, W = C.wary || (C.wary = { at: -1, wait: null, brg: null, runs: 0 }); if (W.at === C.t) return W; W.at = C.t;
  const c = C.carrier, R = campWaryR(C), all = C.ships.filter(u => u.wary && campWaryIs(C, u)), out = [];
  all.forEach(u => { const s = u.wary; if (s.in && (C.t >= s.until || (s.why !== 'last' && campWaryHurt(u)))) { campWaryOut(C, u); out.push(u); } });
  if (out.length) { C.events.push({ type: 'wary', stage: 'out', n: out.length, ids: out.map(u => u.id), x: out[0].x, y: out[0].y }); if (!all.some(u => u.wary.in)) { W.wait = null; W.brg = null; } }
  const ready = all.filter(u => !u.wary.in && u.wary.want && campDist(u, c) <= R + K.gather), fit = ready.filter(u => !campWaryHurt(u));
  if (!ready.length) { W.wait = null; W.brg = null; return W; }
  if (W.wait == null) W.wait = C.t;
  if (W.brg == null) { let x = 0, y = 0; ready.forEach(u => { x += u.x - c.x; y += u.y - c.y; }); W.brg = Math.atan2(y, x); }   // (the stretch of her edge they wait off: where they were when the wait began)
  const waited = (C.t - W.wait) / 1000, need = Math.max(1, Math.min(+K.numbers || 1, all.filter(u => !campWaryHurt(u)).length));
  if (fit.length >= need && waited >= K.patience) { campWaryGo(C, fit, 'group'); W.runs++; W.wait = null; }
  else if (waited >= K.lone) { campWaryGo(C, ready, 'last'); W.runs++; W.wait = null; }
  else if (fit.length && campWaryBusy(C) >= K.busy) campWaryGo(C, fit, 'busy');
  return W;
}
// the state of one pirate, made the first tick the rule flies it: a ship that is first flown close to her with its prey under her guns came with its group, and is on its first run
function campWaryState(C, u, tgt) {
  if (u.wary) return u.wary;
  const K = CAMP.wary, near = campDist(u, C.carrier) <= campWaryR(C) + K.gather && campWaryIn(C, tgt) && !campWaryHurt(u);
  u.wary = { in: near, why: near ? 'group' : '', until: near ? C.t + K.inside * 1000 : 0, want: false, leave: false, side: (parseInt(String(u.id).replace(/^.*\D/, ''), 10) || 0) % 2 ? 1 : -1 };
  return u.wary;
}
function campWaryPick(C, u, tgt) {
  if (!tgt || !campWaryOn() || !campWaryIs(C, u)) return tgt;
  const K = CAMP.wary, s = campWaryState(C, u, tgt); campWaryThink(C);
  s.want = campWaryIn(C, tgt);
  if (s.in || !s.want) return tgt;
  let best = null, bd = +K.bite || 0;   // the bait is taken: a fighter of his that has come out from under her guns, near this pirate
  C.ships.forEach(f => { if (f.team !== 'earth' || f.kind !== 'fighter' || !(f.hp > 0) || f.docked || campWaryIn(C, f)) return; const d = campDist(u, f); if (d < bd) { bd = d; best = f; } });
  if (!best && typeof campPressBite === 'function') best = campPressBite(C, u);   // (THE PIRATES PRESS HIM, src/camppress.js, CAMP.flags.press: the fighter HE flies, outside her reach, is met from a little farther)
  return best || tgt;
}
function campWaryFly(C, u, tgt, dt) {
  if (!tgt || !campWaryOn() || !campWaryIs(C, u) || !u.wary) return false;
  const K = CAMP.wary, s = u.wary, c = C.carrier, R = campWaryR(C); if (s.in) return false;
  const dx = u.x - c.x, dy = u.y - c.y, d = Math.hypot(dx, dy) || 1, a0 = Math.atan2(dy, dx);
  if (d > R + (+K.clear || 0)) s.leave = false; else if (d <= R) s.leave = true;
  if (s.leave) { campMove(u, a0, a0, dt); return true; }   // inside with no reason: straight out, no shot
  if (!campWaryIn(C, tgt)) return false;                    // its prey is outside her reach (a miner far off, a fighter that came out): the pirate's own flying
  // the edge: a pass along it, `ring` px outside the zone; with a fighter of his close (it is inside the zone, or it would be the bait) it gives ground: outward, at its full speed
  let rr = R + K.ring, shy = false; { let nd = +K.shy || 0; C.ships.forEach(f => { if (f.team !== 'earth' || f.kind !== 'fighter' || !(f.hp > 0) || f.docked) return; const fd = campDist(u, f); if (fd < nd) { nd = fd; shy = true; } }); if (shy) rr += K.shy - nd; }
  const W = C.wary, off = W && W.brg != null ? campWrap(a0 - W.brg) : 0; if (Math.abs(off) > K.arc && Math.sign(off) === s.side) s.side = -s.side;
  const a = a0 + s.side * (shy ? 0.25 : 1) * K.stride / rr, px = c.x + Math.cos(a) * rr, py = c.y + Math.sin(a) * rr, ex0 = px - u.x, ey0 = py - u.y, pd = Math.hypot(ex0, ey0) || 1, ang = Math.atan2(ey0, ex0);
  const sp = u.vmax * (shy || d > rr + K.gather ? 1 : K.pace), want = Math.min(sp, pd * 1.6), ex = Math.cos(ang) * want + (c.vx || 0) - u.vx, ey = Math.sin(ang) * want + (c.vy || 0) - u.vy;   // (her own speed is added: the pack keeps its place beside a cruiser under way)
  campMove(u, Math.atan2(ey, ex), ang, dt, Math.min(1, Math.hypot(ex, ey) / 120));
  return true;
}
