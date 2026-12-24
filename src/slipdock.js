// ---------- THE FIGHTERS GO ABOARD BEFORE THE SLIP (Troy, 15 Dec 2026: "have the ships dock before the cruiser uses slip drive. makes slip drive easier to use") ----------
// Before every slip the fighters fly home and go down into the cruiser's hull; only then does she go, with one ship to look at in place of a flock; as she comes to rest they come up out of her again. It is a step of the slip
// engine itself (src/m1acts.js), so every mission whose act spools the slip drive has it with nothing written for it (1.1 and 1.2 today).
//   BOARDING   each fighter flies one smooth way from wherever it is, in SLIPDOCK.fly seconds however far that is (a far one only comes in faster), onto her deck and sinks into the hull: the picture of key 0's docking (src/campdock0.js:
//              the small size on her, the sinking, the gas jets on HIS hull). NOTHING IS DRAWN ON THE CRUISER. In an act the boarding is a silence put in front of the line that spools the engines (slipdockLines); an earlier line may begin
//              it with do: 'board' (1.1: Hale's "All wing, on me"), and then the silence is only what is left of it. The go waits for the last of them (slipdockWait).
//   ABOARD     a fighter in the hull is out of C.ships (so nothing draws it, flies it, mends it, hits it or counts it) and still in C.by, the same ship with the same number, carried at the cruiser's place. It is NOT the bay's docked state
//              (no fighter is made new, the bay's count is not touched): hull, shield and pulses are what they were, to the number.
//   OUT        SLIPDOCK.early seconds before she stops they begin to come out, Hale first, each to its place beside her (SLIPDOCK.slots): Hale is in his as she stops, so nothing waits for it.
//   WHO        the living fighters that are out (of the mission's own party, when it names one). One in the bay or being mended stays there, and none leaves the bay during the trip; one on its way home to be mended flies in with the others and
//              then lands as it meant to; Hale on the flight deck by key 0 stays on it. The transport and her escort are not his fighters: they go beside the cruiser as they did.
//   ANY WAY    Enter at any moment (slipdockAll, slipdockFree), the pause's arrow keys stepping over the order that begins the run (slipdockMissed), a direct go with no act (m1storySlip): every one of them ends with everybody out.
// All of it goes by the battle's clock, so Space and Esc hold it with the flight, and all its state is C.m1.dock: a new battle has none. PURE (no Phaser); the picture is src/slipdockdraw.js; tests/slipdock.mjs.
// Switch: CAMP.flags.slipdock (on), the address ?slipdock=0. Off: the whole wing flies beside her through the slip, exactly as before.
//   slipdockOn()                the switch                         slipdockAction(C)   is it going on now (from the first way home to the last one out)
//   slipdockBoard(C)            the boarding begins (once a slip)       slipdockLeft(C)     seconds until the last is in the hull
//   slipdockLines(C, lines)     an act's lines, with the boarding's silence before the line that spools the engines
//   slipdockWait(C)             the go asks: true, not yet (it is given by itself when the last is in)
//   slipdockStep(C, dt)         the end of each tick, after the run has moved the cruiser
//   slipdockAll(C)              everybody is in the hull at once       slipdockFree(C, id)   everybody (or this one) is out at once, in its place
//   slipdockLate(C, S, k)       the run: a fighter that came out of the bay in spite of it all is carried too
//   slipdockKeep(C) / slipdockPulses(C)   his pulses as the stick is taken / given back (a take starts them full: the trip is not a reload)
//   slipdockWho(C, who)         the fighter that speaks as Hale, Noor or Pim: null while it is in the hull, undefined: not ours to say      slipdockAt(C, at)   where a shot of one of them looks meanwhile: the cruiser
//   slipdockNoJets(C, u)        a fighter on its way in or out shows no turn jets now (src/campturnjets.js asks)
//   slipdockSprites(C)          [{ id, deck, sink, lift, alpha }] as campDock0Sprite's, for each fighter on its way in or out               slipdockPuffs(C)   their gas jets (none while it is over her)
const SLIPDOCK = {
  fly: 3, sink: 0.9, gap: 0.35, rest: 0.2,      // s: the way home; into the hull; between one ship and the next; after the last (three ships: 4.8 s)
  far: 2600,                                    // px: a ship further out than this comes in from here (it is far off the picture)
  early: 1.25, out: 1.2, outGap: 0.2,            // s: they begin to come out this long before she has stopped; the way out; between one and the next
  turn: 6,                                      // rad/s: the most a ship turns on the way
  land: 60, kick: 200,                          // px/s along her nose: the speed he comes onto the deck with, and leaves it with
  spots: [[-0.2, 0], [0.07, 0], [0.3, 0]],      // where on her they set down: shares of HER DRAWN LENGTH (CAMP.size.carrier.len: 92 px, 180 in 1.1) along her nose and to her right, all on the hull (it runs from -0.5 to 0.5)
  body: [0.56, 0.32],                           // half her length and half her width with the fins, as shares of her length: over this, and as near it as a jet is long, a fighter's jets are off (nothing may look like a jet or a light of hers)
  slots: [[110, -150], [-150, 190], [-110, -210]], // their places when they are out (px along her nose and to her right, from her hull's circle): Hale, then the others; more than three: further back, side by side
  near: 260                                     // px from the spot inside which the settling jets fire
};
function slipdockOn() {
  try { const m = typeof location !== 'undefined' && location && /[?&]slipdock=([^&#]*)/i.exec(String(location.search || '')), v = m && typeof addrSwitch === 'function' ? addrSwitch(m[1]) : null; if (v !== null) return v; } catch (e) { /* no address: the table's */ }
  return typeof campFlag === 'function' && !!campFlag('slipdock');
}
const slipdockD = C => (C && C.m1 && C.m1.dock) || null;
const slipdockAction = C => { const D = slipdockD(C); return !!D && D.st !== 'done'; };
const slipdockSS = (a, b, t) => { const u = Math.max(0, Math.min(1, (t - a) / ((b - a) || 1))); return u * u * (3 - 2 * u); };
const slipdockWrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const slipdockInS = n => (n > 0 ? (n - 1) * SLIPDOCK.gap + SLIPDOCK.fly + SLIPDOCK.sink + SLIPDOCK.rest : 0);
function slipdockPut(C, fw, rt) { const c = C.carrier, h = Number.isFinite(c.rot) ? c.rot : 0, ci = Math.cos(h), si = Math.sin(h); return { x: ci * fw - si * rt, y: si * fw + ci * rt }; } // a place in her own frame, as px from her middle
// the game's own turn jets (src/campturnjets.js) are as long as the fighter's full hull: none while it is over her, or drawn small for her deck
function slipdockNoJets(C, u) { const S = slipdockSprites(C).find(x => x.id === u.id); return slipdockOver(C, u, 40) || (!!S && S.deck > 0.25); }
const slipdockLen = () => (CAMP.size && CAMP.size.carrier && +CAMP.size.carrier.len) || 32; // her drawn length now, px (src/campsizes.js; not CAMP.bay.dockAt, which is half of it and a fixed run more)
function slipdockOver(C, u, reach) { const c = C.carrier, h = c.rot || 0, x = u.x - c.x, y = u.y - c.y, L = slipdockLen(), B = SLIPDOCK.body; return Math.abs(Math.cos(h) * x + Math.sin(h) * y) < B[0] * L + reach && Math.abs(-Math.sin(h) * x + Math.cos(h) * y) < B[1] * L + reach; } // is it over her, or nearer than `reach`
function slipdockSpot(C, i) { const K = SLIPDOCK.spots, s = K[i % K.length], L = slipdockLen(); return slipdockPut(C, s[0] * L, s[1] * L); }
function slipdockSlot(C, i) { const K = SLIPDOCK.slots, n = K.length, s = K[i] || [K[n - 1][0] - 90 * (1 + Math.floor((i - n) / 2)), (i % 2 ? 1 : -1) * 150], r = C.carrier.r || 0; return slipdockPut(C, s[0], s[1] + Math.sign(s[1]) * r); }
// a smooth way from p0 (leaving at v0 px/s) to p1 (coming in at v1) in T seconds, at the share u of it: a cubic, so the speed is even at both ends
function slipdockWay(p0, v0, p1, v1, T, u) {
  const a = u * u * u, b = u * u, h0 = 2 * a - 3 * b + 1, g0 = a - 2 * b + u, h1 = 3 * b - 2 * a, g1 = a - b;
  return { x: h0 * p0.x + g0 * T * v0.x + h1 * p1.x + g1 * T * v1.x, y: h0 * p0.y + g0 * T * v0.y + h1 * p1.y + g1 * T * v1.y };
}

// ---- in ----
function slipdockBoard(C) {
  const M = C && C.m1, c = C && C.carrier; if (!M || (M.dock && !(M.dock.st === 'done' && !M.slip)) || !c || !(c.hp > 0) || C.result || !slipdockOn()) return false;
  const O = M.slipOpts, own = O && O.party ? O.party(C) : C.ships, mine = u => u && u.team === 'earth' && u.kind === 'fighter' && u.hp > 0 && !u.docked && !(typeof campDock0OnPad === 'function' && campDock0OnPad(C, u)); // (on the flight deck by key 0 he is aboard already)
  let stick = '';
  const flown = typeof campCockpitFlown === 'function' ? campCockpitFlown(C) : null;
  if (flown && mine(flown) && own.indexOf(flown) >= 0) { slipdockKeep(C); stick = flown.id; campCockpitGive(C, 'cine'); } // (a go with no act before it: the stick is still his. It comes back as he does)
  const names = {}; ['Hale', 'Noor', 'Pim'].forEach(who => { const u = typeof m1storyUnit === 'function' ? m1storyUnit(C, who) : null; names[who] = u ? u.id : ''; });
  const below = !!(C.fq && C.fq.docked); if (below) names.Hale = ''; // (he is down in the hangar, src/campfleetq.js: he stays there, his Dock order stands, and nobody else's ship is his)
  const hale = below ? '' : stick || M.stick || names.Hale, list = own.filter(mine).sort((a, b) => (b.id === hale) - (a.id === hale) || campDist(a, c) - campDist(b, c));   // (Hale first, then the nearest)
  const D = M.dock = { st: 'in', at: C.t, names, stick, go: false, wing: false, list: [] };
  list.forEach((u, i) => {
    let x = u.x - c.x, y = u.y - c.y; const d = Math.hypot(x, y); if (d > SLIPDOCK.far) { x *= SLIPDOCK.far / d; y *= SLIPDOCK.far / d; u.x = c.x + x; u.y = c.y + y; }
    if (u.repair && u.id === hale) u.repair = false; // (the fighter he flies is not sent off to be mended: it is his, hurt as it is)
    const m = u.mate && C.by[u.mate]; if (m && m.mate === u.id) m.mate = null; u.mate = null; u.run = null; u.slipin = true; // (slipin: its own flying stands aside, src/campaign.js campAI)
    D.list.push({ id: u.id, i, st: 'in', at: C.t + i * SLIPDOCK.gap * 1000, p0: { x, y }, v0: { x: (u.vx || 0) - (c.vx || 0), y: (u.vy || 0) - (c.vy || 0) }, hp: u.hp / (u.maxHp || u.hp), fsh: u.fsh === undefined ? undefined : u.fsh / slipdockFshK(C, u) });   // (fsh: the shield it came in with, at a pilot's size)
  });
  const Q = C.fq; if (Q && hale && D.list.length && D.list[0].id === hale) { if (Q.home === 'dock') { Q.home = ''; Q.wrote = ''; } if (Q.mode === 'dock') { Q.mode = 'go'; Q.nextOrders = 0; D.wing = true; } } // he was on his way home under the Q list's Dock: he has been aboard, so that order is over, as it is when he launches (src/campdock0.js), and the pilots come out with him
  C.flights = null; if (!D.list.length) D.st = 'aboard'; // (nobody is out: nothing to wait for)
  return true;
}
function slipdockLeft(C) { const D = slipdockD(C); return D && D.st === 'in' ? Math.max(0, slipdockInS(D.list.length) - (C.t - D.at) / 1000) : 0; }
function slipdockLines(C, lines) {
  const at = slipdockOn() ? lines.findIndex(l => l && l.do === 'spool') : -1; if (at < 0 || (C.m1.slip && C.m1.slip.go != null)) return lines;
  slipdockBoard(C); const left = slipdockLeft(C); if (left <= 0.05) return lines;
  const out = lines.slice(); out.splice(at, 0, { pause: Math.round(left * 100) / 100, shot: 'board' }); return out;
}
function slipdockWait(C) {
  if (!slipdockOn()) return false; const M = C.m1; slipdockBoard(C); const D = M.dock; if (!D || D.st !== 'in') return false;
  if (!M.slip) { m1actSlipSpool(C); C.m1fx = null; } // (a go with no count: the trip is on from here, the engines are not)
  D.go = true; return true;
}
function slipdockStow(C, L) { // into the hull
  const u = C.by[L.id], D = C.m1.dock; L.st = 'aboard'; if (!u) return;
  if (u.repair && typeof campRepairRun === 'function') { u.x = C.carrier.x; u.y = C.carrier.y; campRepairRun(C, u, 0); if (u.docked) { u.slipin = false; D.list = D.list.filter(x => x !== L); return; } } // it was on its way home to be mended: it has landed, as it meant to
  C.ships = C.ships.filter(x => x !== u); C.flights = null;
}
function slipdockAll(C) { // (a skip: wherever the boarding is, it is over)
  slipdockBoard(C); const D = slipdockD(C); if (!D || D.st !== 'in') return;
  D.list.slice().forEach(L => { if (L.st === 'in') slipdockStow(C, L); }); D.st = 'aboard'; D.go = false;
}

// ---- out ----
function slipdockRise(C, L) { const u = C.by[L.id]; if (!u) { L.st = 'out'; return; } L.st = 'rise'; L.p0 = slipdockSpot(C, L.i); L.last = null; u.rot = C.carrier.rot; if (C.ships.indexOf(u) < 0) C.ships.push(u); C.flights = null; }
function slipdockLoose(C, L) { // out, in its place beside her, its own again
  const u = C.by[L.id], c = C.carrier, q = slipdockSlot(C, L.i); if (L.st === 'out') return; L.st = 'out'; if (!u || !(u.hp > 0)) return;
  if (C.ships.indexOf(u) < 0) C.ships.push(u);
  u.x = c.x + q.x; u.y = c.y + q.y; u.vx = c.vx || 0; u.vy = c.vy || 0; u.rot = c.rot; u.slipin = false; u.move = null; C.flights = null;
  const D = C.m1.dock; if (D.stick === L.id && !C.cockpit && typeof campCockpitTake === 'function') { campCockpitTake(C, L.id, true); slipdockPulses(C); }
}
function slipdockDone(C) {
  const D = C.m1.dock; if (!D || D.st === 'done' || D.list.some(L => L.st !== 'out')) return; D.st = 'done';
  if (D.wing && !C.result && typeof campWingOrder === 'function') campWingOrder(C, 'all', 'guard', null, 'key');
}
// THEY STAY ABOARD when the mission ends with the slip (slipOpts.stay: Mission 3; Troy, 16 Dec 2026: "she comes out of slip drive.. we undock.. and redock.  lets just stay docked"): nobody comes out, the stick is not given back, and the win's docking film is not
// played (src/walkin.js walkGo asks slipdockStayed)
const slipdockStay = C => !!(C && C.m1 && C.m1.slipOpts && C.m1.slipOpts.stay && slipdockOn() && C.m1.dock);
const slipdockStayed = C => slipdockStay(C) && C.m1.dock.st === 'aboard';
function slipdockFree(C, id) {
  const D = slipdockD(C); if (!D || D.st === 'done' || slipdockStayed(C)) return; if (!id) D.st = 'out';
  D.list.forEach(L => { if (!id || L.id === id) slipdockLoose(C, L); }); slipdockDone(C);
}
function slipdockMissed(C, act) { // an act that was to make the run is over and the run never began (its order was stepped over with the arrow keys)
  const M = C.m1, D = slipdockD(C); return !!D && !D.go && D.st !== 'done' && D.st !== 'out' && !!act && act.lines.some(l => l.do === 'slip') && (!M.slip || M.slip.go == null);
}

// ---- each tick ----
const slipdockFshK = (C, u) => (typeof campFShieldK === 'function' ? campFShieldK(C, u) : 1);
function slipdockCarry(C, u, p, dt, L, rot) { // it is at p (px from her middle), nose along its way while it moves, with hers where it stops
  const c = C.carrier, was = L.last || p; L.last = p; const rx = dt > 0 ? (p.x - was.x) / dt : 0, ry = dt > 0 ? (p.y - was.y) / dt : 0;
  u.x = c.x + p.x; u.y = c.y + p.y; u.vx = (c.vx || 0) + rx; u.vy = (c.vy || 0) + ry;
  const want = rot != null || Math.hypot(rx, ry) < 25 ? c.rot : Math.atan2(ry, rx), most = SLIPDOCK.turn * dt; u.rot += Math.max(-most, Math.min(most, slipdockWrap(want - u.rot)));
  const h = u.hp / (u.maxHp || u.hp); if (h > L.hp + 1e-9) u.hp = L.hp * u.maxHp; else L.hp = h;   // nothing mends on the way (a hit still counts)
  const fk = slipdockFshK(C, u);   // L.fsh is kept at a pilot's size: the fighter he flies carries CAMP.fshield.flownK times it (src/campfshield.js), and the stick is given and taken again on the way
  if (L.fsh !== undefined) { if (u.fsh === undefined || u.fsh > L.fsh * fk) u.fsh = L.fsh * fk; else L.fsh = u.fsh / fk; } else L.fsh = u.fsh === undefined ? undefined : u.fsh / fk;
}
function slipdockStep(C, dt) {
  const M = C.m1, D = M && M.dock, c = C.carrier; if (!D || D.st === 'done') return; const K = SLIPDOCK, S = M.slip;
  D.list = D.list.filter(L => { const u = C.by[L.id]; return L.st === 'out' || (!!u && u.hp > 0); }); // (shot down on the way in or out: it is gone, as any ship is)
  if (!c || !(c.hp > 0)) { slipdockFree(C); return; }
  if (D.st === 'in') {
    D.list.slice().forEach(L => {
      if (L.st !== 'in') return; const u = C.by[L.id], t = (C.t - L.at) / 1000, spot = slipdockSpot(C, L.i);
      if (t <= 0) { L.p0 = { x: L.p0.x + L.v0.x * dt, y: L.p0.y + L.v0.y * dt }; slipdockCarry(C, u, L.p0, dt, L); return; }   // its turn is a moment off: it goes on as it was going
      if (t < K.fly) { slipdockCarry(C, u, slipdockWay(L.p0, L.v0, spot, slipdockPut(C, K.land, 0), K.fly, t / K.fly), dt, L, t > K.fly * 0.72 ? 1 : null); return; }
      slipdockCarry(C, u, spot, dt, L, 1); if (t >= K.fly + K.sink) slipdockStow(C, L);
    });
    if (!D.list.some(L => L.st === 'in') && slipdockLeft(C) <= 0) { D.st = 'aboard'; if (D.go) { D.go = false; if (S && !C.m1fx) C.m1fx = { kind: 'slip', at: C.t, k: 0, sp: 0, s: 0, ang: S.ang, D: 0 }; m1actSlipGo(C); } }
  }
  D.list.forEach(L => { if (L.st === 'aboard') { const u = C.by[L.id]; u.x = c.x; u.y = c.y; u.vx = c.vx || 0; u.vy = c.vy || 0; u.rot = c.rot; } });
  if (D.st === 'aboard' && !slipdockStay(C) && S && S.go != null && (S.phase === 'done' || (S.plan && S.plan.total - (C.t - S.go) / 1000 <= K.early))) { D.st = 'out'; slipdockLaunchShot(C); D.list.forEach((L, i) => { L.at = C.t + i * K.outGap * 1000; }); if (!D.list.length) { slipdockDone(C); return; } }
  if (D.st !== 'out') return;
  D.list.forEach(L => {
    if (L.st === 'out' || C.t < L.at) return; if (L.st === 'aboard') slipdockRise(C, L);
    const u = C.by[L.id], t = (C.t - L.at) / 1000; if (!u || L.st !== 'rise') return; if (t >= K.out) { slipdockLoose(C, L); return; }
    slipdockCarry(C, u, slipdockWay(slipdockSpot(C, L.i), slipdockPut(C, K.kick, 0), slipdockSlot(C, L.i), { x: 0, y: 0 }, K.out, t / K.out), dt, L, t > K.out * 0.5 ? 1 : null);
  });
  slipdockDone(C);
}
// the act's own launch shot, if it names one (1.1's jump): a little nearer, and HELD when the next act would begin with the wide shot of the same cruiser, so the camera never goes in and straight out again
function slipdockLaunchShot(C) { const M = C.m1, A = typeof M1ACTS === 'object' ? M1ACTS.acts[M.act] : null; if (A && A.launch) { M.shot = A.launch; M.shotAt = C.t; } }
const slipdockHoldShot = (C, shot) => { const M = C.m1; return !!M && !!M.dock && M.shot === 'launch' && shot === 'arrive'; };
function slipdockLate(C, S, k) { // k(id): the share of its first offset a ship of the run has now
  if (!slipdockOn() || S.phase !== 'run') return; const c = C.carrier, o = S.o0[c.id]; if (!o) return;
  C.ships.forEach(u => { if (u.team !== 'earth' || u.kind !== 'fighter' || !(u.hp > 0) || u.docked || u.slipin || S.o0[u.id]) return; S.ids.push(u.id); S.o0[u.id] = { x: o.x * k(c.id) + u.x - c.x, y: o.y * k(c.id) + u.y - c.y }; S.c[u.id] = 1; });
}

// ---- his pulses ----
function slipdockKeep(C) { const S = C.cockpit; if (!slipdockOn() || !S || !S.lock) return; C.m1.kept = { id: S.id, ch: S.lock.ch, trickle: S.lock.trickle }; }
function slipdockPulses(C) { const M = C.m1, k = M && M.kept, S = C.cockpit; if (!k || !S) return; M.kept = null; if (S.id !== k.id || typeof campLockState !== 'function') return; const L = campLockState(C); L.ch = k.ch; L.trickle = k.trickle; }

// ---- who speaks, where the shots look ----
function slipdockWho(C, who) { const D = slipdockD(C); if (!D || D.st === 'done' || !(who in D.names)) return undefined; const u = D.names[who] ? C.by[D.names[who]] : null, L = u && D.list.find(x => x.id === u.id); return u && u.hp > 0 && !(L && L.st === 'aboard') ? u : null; }
const slipdockAt = (C, at) => (slipdockAction(C) && ['hale', 'noor', 'pim'].indexOf(at) >= 0 ? C.carrier : null);

// ---- the picture's numbers ----
function slipdockSprites(C) {
  const D = slipdockD(C), c = C && C.carrier; if (!D || D.st === 'done' || !c || !(c.hp > 0)) return []; const K = SLIPDOCK, P = CAMPDOCK0.pad, L0 = +CAMP.bay.dockAt || 40, out = [];
  D.list.forEach(L => {
    const u = C.by[L.id], t = (C.t - L.at) / 1000; if (!u || !(u.hp > 0)) return; let deck = 0, sink = 0;
    if (L.st === 'in') { const q = slipdockSpot(C, L.i); if (t < K.fly) deck = Math.max(slipdockSS(0.4, 1, t / K.fly), slipdockSS(0.1, 0.6, t / K.fly) * (1 - slipdockSS(L0 * 1.4, CAMPDOCK0.deckNear, Math.hypot(u.x - c.x - q.x, u.y - c.y - q.y)))); else { deck = 1; sink = slipdockSS(0, K.sink, t - K.fly); } }
    else if (L.st === 'rise') { sink = 1 - slipdockSS(0, 0.35, t); deck = 1 - slipdockSS(0.1, K.out, t); } else return;
    if (deck > 0 || sink > 0) out.push({ id: L.id, deck, sink, lift: 1 - P.shrink * sink, alpha: 1 - P.fade * sink, over: true });
  });
  return out;
}
function slipdockPuffs(C) { // key 0's corner jets, on THEIR hulls: settling onto her, and lifting off
  const D = slipdockD(C), P = CAMPDOCK0.puff, c = C && C.carrier, out = []; if (!D || D.st === 'done' || !c) return out;
  D.list.forEach(L => {
    const u = C.by[L.id], t = (C.t - L.at) / 1000; if (!u || (L.st !== 'in' && L.st !== 'rise') || ((C.t + L.i * 70) % P.beat) >= P.on) return;
    const q = slipdockSpot(C, L.i), on = L.st === 'in' ? t > 0 && t < SLIPDOCK.fly + 0.15 && Math.hypot(u.x - c.x - q.x, u.y - c.y - q.y) < SLIPDOCK.near : t > 0.15 && t < 0.15 + P.lift / 1000; if (!on) return;
    const r = Math.max(8, u.r || 14); if (slipdockOver(C, u, r + P.len * 0.6)) return; const ci = Math.cos(u.rot), si = Math.sin(u.rot), R = Math.PI / 2;
    [[1, -1], [1, 1], [-1, -1], [-1, 1]].forEach(k => { const fw = k[0] * r * 0.7, rt = k[1] * r * 0.45; out.push({ id: u.id, cx: u.x, cy: u.y, x: u.x + ci * fw - si * rt, y: u.y + si * fw + ci * rt, a: u.rot + k[1] * R * 0.8 + (k[0] < 0 ? k[1] * 0.5 : -k[1] * 0.5), len: P.len * 0.6, w: P.w, alpha: 0.7, kind: 'settle' }); });
  });
  return out;
}
