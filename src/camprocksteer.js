// ---------- FLY-TO ORDERS STEER ROUND ASTEROIDS (Troy, 19 Dec 2026, playing: "hitting 1 take me back to the cruiser, but doesnt avoid asteroids.. fix that") ----------
// A ship sent somewhere flew the straight line to it, through any rock on the way: Hale on his way home to the cruiser (the fleet orders' autopilot, src/campfleetq.js campFleetQHome), Hale flown by an order
// (src/campclickord.js: the pilots' own flying), Noor and Pim on their way to a place, a ship, their slot or home (src/campaign.js campWingAI), and the cruiser on a trip (src/campnav.js campNavDrive).
// Now each of them looks CAMPROCKSTEER.look px down its line; a rock that lies across it is passed on the side the line already favours, a ship's width and a little more clear of it, and the line is taken up
// again once the rock is abeam. A fight is not changed (a dogfight is flown as it was), nor the last of the way to a rock a ship was SENT to (a miner's rock, the cruiser's rock field).
// THE ROCKS are the ore rocks of the battle (C.rocks) and the scenery strand of Mission 1.1 (src/m1rocks.js) while it is there. Nothing collides with a rock, before or now: this is how they fly, not a wall.
// Only where the fleet orders are on (the page he plays, the lab, a lane: campFleetQOn), so the node suites, the bots and every pinned fight keep the straight lines they were measured with.
// Switch: CAMP.flags.rocksteer (ON; set here), ?rocksteer=0 in the address: the straight lines, exactly as before. Pure (no Phaser): tests/rocksteer.mjs.
//   campRockSteerOn(C)                 is it on for this battle
//   campRockSteerRocks(C)              the rocks to fly round: [{ x, y, r }]
//   campRockWay(rocks, u, tx, ty, K, mem)   PURE (mem: the caller's memory of the side chosen for the rock being passed, optional): the point to fly at now for a ship u ({ x, y, r }) on its way to (tx, ty): { x, y, round: true } past the first rock across the line, else { x: tx, y: ty, round: false }
//   campRockFree(rocks, u, dir, len, tx, ty, ur, K), campRockFan(rocks, u, base, tx, ty, ur, K, was)   PURE: night fix 3, the open heading that turns least, one side kept (see campRockWay)
//   campRockSteerTo(C, u, p)           the same for a place p of the pilots' flying ({ x, y, vx, vy, fly, face }): p itself when the way is clear, else a copy of it moved to the point to fly at
const CAMPROCKSTEER = { look: 800, pad: 40, out: 26, carrot: 420, dest: 40, drift: 120, ahead: 1.6, lead: 1.6, leadMax: 0.7, keep: 4000, scan: 700, step: Math.PI / 60, fan: Math.PI * 100 / 180, swap: 0.7, open: 300, shut: 2 }; // (night fix 3) scan: px a heading is looked down; step, fan: the fan of headings, either side of the way; swap: radians the other side must be better by; open: the least px a heading must be open to be taken; shut: what a heading open only part of the way costs, in radians for one wholly shut // (keep: ms the side chosen for a rock is remembered after it was last in the way) // (drift, ahead: a ship moving faster than `drift` px/s is also asked about the `ahead` seconds of the way it is really moving) px: how far down its line a ship looks; the room kept between its hull and the rock; how much further out the turning point lies; the least distance of the point flown at (no ship slows for a turning point); a rock this near the end of the way (past its own size) is where the ship is going, not in its way
if (typeof CAMP === 'object' && CAMP && CAMP.flags && CAMP.flags.rocksteer === undefined) CAMP.flags.rocksteer = true;
function campRockSteerAddrOff() { try { return typeof location !== 'undefined' && !!location && /[?&]rocksteer=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || '')); } catch (e) { return false; } }
const campRockSteerOn = C => !!C && typeof campFlag === 'function' && campFlag('rocksteer') && !campRockSteerAddrOff() && typeof campFleetQOn === 'function' && campFleetQOn(C);
function campRockSteerRocks(C) {
  const out = []; if (!C) return out;
  (C.rocks || []).forEach(r => { if (r.hp > 0) out.push(r); });
  try { if (typeof m1rocksOn === 'function' && m1rocksOn() && typeof m1rocksPart === 'function' && m1rocksPart(C) && typeof m1rocksField === 'function') { const F = m1rocksField(C); if (F && F.rocks) F.rocks.forEach(r => { if (r.r > 0 && !(r.a < 0.5)) out.push(r); }); } } catch (e) { /* no scenery */ }
  return out;
}
function campRockFree(rocks, u, dir, len, tx, ty, ur, K) { // how far a ship at u can fly on the heading dir before a rock's room (its size, the ship's and K.pad) is in the way: len when nothing is
  const ux = Math.cos(dir), uy = Math.sin(dir); let free = len;
  for (let i = 0; i < rocks.length; i++) {
    const q = rocks[i], rr = (q.r || 0) + ur + K.pad, ex = q.x - u.x, ey = q.y - u.y, t = ex * ux + ey * uy; if (t <= 0 || t - rr > free) continue;
    const p = Math.abs(ex * uy - ey * ux); if (p >= rr) continue;
    if (Math.hypot(q.x - tx, q.y - ty) < (q.r || 0) + ur + K.dest || Math.hypot(ex, ey) < (q.r || 0) + ur * 0.5) continue; // where it is going, or the rock it is on
    free = Math.min(free, Math.max(0, t - Math.sqrt(rr * rr - p * p)));
  }
  return free;
}
function campRockFan(rocks, u, base, tx, ty, ur, K, was, first) { // the heading to take: { dev (radians off the way to the place: 0 when that is open), free }; was: the side turned to last (+1, -1, 0 none); first: the side tried first
  const len = Math.min(K.scan, Math.max(K.scan * 0.5, Math.hypot(tx - u.x, ty - u.y))), least = Math.min(len, K.open); let best = null, bc = Infinity, widest = null, wc = -Infinity;
  for (let k = 0; k * K.step <= K.fan + 1e-9; k++) for (let n = 0; n < (k ? 2 : 1); n++) {
    const sg = (n ? -1 : 1) * (first < 0 ? -1 : 1), dev = k * K.step * sg, free = campRockFree(rocks, u, base + dev, len, tx, ty, ur, K), other = was && k > 0 && sg !== was; // (of two headings that turn it as much, the side the line already favours)
    const w = free - (other ? K.open * 0.5 : 0) - k; if (w > wc) { wc = w; widest = { dev, free }; }
    if (free < least) continue;
    const cost = Math.abs(dev) + (other ? K.swap : 0) + K.shut * (1 - free / len); if (cost < bc - 1e-9) { bc = cost; best = { dev, free }; } // the least turn; a heading that is open only part of the way costs as a turn does; the other side costs K.swap more
  }
  return best || widest; // (shut in on every heading: the one that is open furthest, on the side kept)
}
function campRockWay(rocks, u, tx, ty, K, mem) {
  K = K || CAMPROCKSTEER; const straight = { x: tx, y: ty, round: false };
  if (!rocks || !rocks.length || !u || !isFinite(tx) || !isFinite(ty)) return straight;
  const dx = tx - u.x, dy = ty - u.y, d = Math.hypot(dx, dy); if (!(d > 1)) return straight;
  const ur = u.r || 12, sp = Math.hypot(u.vx || 0, u.vy || 0), lines = [[dx / d, dy / d, Math.min(d, K.look)]];
  if (sp > K.drift) lines.push([u.vx / sp, u.vy / sp, Math.min(d, K.look, sp * K.ahead)]); // the way it is really moving, when that is not the way it points (a ship that slides): a rock dead ahead of the slide is in the way too
  let best = null, bt = Infinity;
  for (let k = 0; k < lines.length; k++) {
    const ux = lines[k][0], uy = lines[k][1], far = lines[k][2];
    for (let i = 0; i < rocks.length; i++) {
      const q = rocks[i], rr = (q.r || 0) + ur + K.pad, ex = q.x - u.x, ey = q.y - u.y, t = ex * ux + ey * uy;
      if (t <= 0 || t - rr > far) continue;                                       // behind, or further than it looks (or than it is going)
      const p = ex * uy - ey * ux; if (Math.abs(p) >= rr) continue;               // the line passes clear of it
      if (Math.hypot(q.x - tx, q.y - ty) < (q.r || 0) + ur + K.dest) continue;    // it is where the ship is going
      if (Math.hypot(ex, ey) < (q.r || 0) + ur * 0.5) continue;                   // the ship is on it already (a miner at its rock): straight out
      if (t < bt) { bt = t; best = { q, rr, p, ux, uy }; }
    }
  }
  if (!best) return straight;
  // A WAY THROUGH, AND ONE SIDE KEPT (night fix 3, 19 Dec 2026: in the nest's rocks Hale looped and wove. Each rock chose its own side, and the turning point beside one rock lay behind the next).
  // Now the ship looks down a fan of headings either side of the way to the place (campRockFan) and takes the open one that turns it least: so it goes through a gap between two rocks where there is
  // one, never turns more than K.fan from the way to the place (it always gets nearer), and the side it turned to is KEPT (mem) until the way is clear again: the other side must be better by K.swap.
  const base = Math.atan2(dy, dx), was = mem && mem.sg && !(mem.now - mem.at > K.keep) ? mem.sg : 0, f = campRockFan(rocks, u, base, tx, ty, ur, K, was, (best.q.x - u.x) * -dy + (best.q.y - u.y) * dx > 0 ? -1 : 1);
  if (mem) { mem.q = best.q; mem.sg = f.dev > 0 ? 1 : f.dev < 0 ? -1 : was; mem.at = mem.now; }
  const a = K.carrot, far = Math.max(a, K.carrot); let dir = base + f.dev;
  if (sp > K.drift) { const sl = Math.atan2(Math.sin(dir - Math.atan2(u.vy, u.vx)), Math.cos(dir - Math.atan2(u.vy, u.vx))); dir += Math.max(-K.leadMax, Math.min(K.leadMax, sl * K.lead)); } // a ship that slides points PAST the turning point by its slide, so that its path, not only its nose, goes there
  return { x: u.x + Math.cos(dir) * far, y: u.y + Math.sin(dir) * far, round: true, rock: best.q };
}
function campRockSteerTo(C, u, p) {
  if (!p || !u || !campRockSteerOn(C)) return p;
  const mem = u.rsteer || (u.rsteer = { q: null, sg: 0, at: 0, now: 0 }); mem.now = C.t;
  const w = campRockWay(campRockSteerRocks(C), u, p.x, p.y, null, mem); if (!w.round) return p;
  return Object.assign({}, p, { x: w.x, y: w.y, vx: 0, vy: 0, face: Math.atan2(w.y - u.y, w.x - u.x), round: true });
}
