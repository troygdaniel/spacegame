// ---------- Lock-on volley, a fighter mode (card space-game-night-lockon; Troy, 6 Dec 2026, night project: "make flying one REALLY fun") ----------
// The lab switch is CAMP.cockpit.lockMode (N row Fighter mode: 0 Manual, today's gun and nothing changed; 1 Lock-on volley). Star Fox style, while a fighter is flown:
//   HOLD SPACE   the guns hold their fire and a lock sweeps the cone in front of the nose (lockCone degrees, lockRange px): every lockTime seconds the hostile nearest the nose that is not locked yet gets a marker, up to lockMax; the tones rise with each.
//   RELEASE      a volley: one homing bolt for every lock, one every lockGap seconds, each turning at up to lockHome degrees a second and hitting for lockDmg times a plain shot. Two or more kills in one volley is a chain: a quick slow-motion beat (lockSlow, for lockSlowTime seconds).
//   A TAP        (released before the first lock) is one plain shot as ever, so the gun is never dead. After a volley the gun is plain for lockCool seconds (no ore: a cooldown is more fun, a missile that costs ore makes a player hold back).
// Only his bolts (the bolt carries homeId); enemies, the bot sweeps (which pin lockMode 0, tools/campaign-bot.mjs) and the economy sim never see it.
//   campLockOn(C)                    true while the mode is on
//   campLockTick(C, u, inp, dt)      called by campCockpitStep each tick: 0 normal gun, 1 Space is held for locking (no plain shot), 2 fire one plain shot now (a tap)
//   campLockHome(C, b, dt)           called by campAimSteer for each bolt: a bolt with homeId turns toward that ship
//   campLockSlowK(C)                 the time scale for the scene's step (1, or lockSlow in a chain's beat)
//   campLockSync(scene)              the scene half: lock brackets, the sweep wedge, a one-line How to play at the bottom right
const campLockNum = (k, d) => { const K = typeof CAMP === 'object' && CAMP && CAMP.cockpit; const v = K ? Number(K[k]) : NaN; return v >= 0 ? v : d; };
const campLockOn = C => !!(C && C.cockpit && campLockNum('lockMode', 0) >= 1);
function campLockState(C) { const S = C.cockpit; return S.lock || (S.lock = { list: [], held: 0, next: 0, prev: false, queue: [], vol: null, coolUntil: 0, slowUntil: 0 }); }
function campLockPick(C, u, L, cone, range) { // the unlocked hostile nearest the nose within the cone and range, or null
  let best = null, bo = 1e9; const have = {}; L.list.forEach(x => { have[x.u.id] = 1; });
  C.ships.forEach(e => {
    if (e.team !== 'alien' || e.hp <= 0 || e.docked || have[e.id]) return;
    const dx = e.x - u.x, dy = e.y - u.y, d = Math.hypot(dx, dy); if (d > range || d < 1) return;
    const off = Math.abs(Math.atan2(Math.sin(Math.atan2(dy, dx) - u.rot), Math.cos(Math.atan2(dy, dx) - u.rot)));
    if (off <= cone && off < bo) { bo = off; best = e; }
  });
  return best;
}
function campLockTick(C, u, inp, dt) {
  const S = C.cockpit; if (!S || !campLockOn(C) || !u || u.hp <= 0) return 0;
  const L = campLockState(C), K = CAMP.cockpit, F = CAMP.fighter, now = C.t;
  const cone = campLockNum('lockCone', 40) * Math.PI / 180, range = campLockNum('lockRange', 900), max = Math.max(1, Math.round(campLockNum('lockMax', 6))), every = Math.max(0.04, campLockNum('lockTime', 0.2));
  const cool = now < L.coolUntil;
  // the queued volley: one bolt due every lockGap
  while (L.queue.length && L.queue[0].at <= now) {
    const q = L.queue.shift(), t = q.u;
    const tgt = t.hp > 0 && !t.docked ? t : campLockPick(C, u, { list: [] }, Math.PI, range * 1.5);
    const aim = Math.atan2((tgt || t).y - u.y, (tgt || t).x - u.x), fan = (q.i % 2 ? 1 : -1) * (0.25 + 0.1 * Math.floor(q.i / 2)); // the bolts leave in a fan and curl in
    const dmg = F.damage * (u.str || 1) * (+K.damageK || 1) * campLockNum('lockDmg', 3);
    const b = campBullet(C, u, aim + fan, F.bullet * C.shot * 1.1, dmg, CAMP_COCKPIT_LIFE * 1.6, 'earth', 14, { homeId: (tgt || t).id, lock: true });
    if (!b.dead) C.events.push({ type: 'lockfire', x: u.x, y: u.y, id: u.id, i: q.i });
  }
  if (L.vol) { // a chain: two or more of the volley's ships down
    const down = L.vol.units.filter(e => e.hp <= 0).length;
    if (down > L.vol.down) { L.vol.down = down; const e = L.vol.units.filter(x => x.hp <= 0).pop(); C.events.push({ type: 'lockkill', n: down, x: e.x, y: e.y }); if (down >= 2 && campLockNum('lockSlow', 0.35) < 1) L.slowUntil = now + campLockNum('lockSlowTime', 0.3) * 1000; }
    if (!L.queue.length && now > L.vol.until) L.vol = null;
  }
  const held = !!inp.fire;
  L.list = L.list.filter(x => x.u.hp > 0 && !x.u.docked && Math.hypot(x.u.x - u.x, x.u.y - u.y) <= range * 1.5);
  if (held && !cool) {
    if (!L.prev) { L.next = every; L.held = 0; } // a fresh press: the first lock takes lockTime, so a tap is a tap
    L.held += dt; L.next -= dt;
    if (L.next <= 0 && L.list.length < max) { const e = campLockPick(C, u, L, cone, range); if (e) { L.list.push({ u: e, at: now }); L.next = every; C.events.push({ type: 'lockon', n: L.list.length, x: e.x, y: e.y }); } else L.next = 0.05; }
    L.prev = true; return 1;
  }
  const released = L.prev && !held; L.prev = held && cool ? true : held;
  if (released) {
    const n = L.list.length;
    if (n) {
      L.list.forEach((x, i) => L.queue.push({ at: now + i * campLockNum('lockGap', 0.07) * 1000, u: x.u, i }));
      L.vol = { units: L.list.map(x => x.u), down: 0, until: now + (n * campLockNum('lockGap', 0.07) + 2.5) * 1000 };
      L.coolUntil = now + campLockNum('lockCool', 1.2) * 1000; C.events.push({ type: 'lockrelease', n }); L.list = []; L.held = 0; return 0;
    }
    const tap = L.held < every; L.held = 0; return tap ? 2 : 0;
  }
  L.held = 0; return held ? 0 : 0;
}
function campLockHome(C, b, dt) {
  if (!b || !b.homeId || b.dead) return;
  const u = C.by ? C.by[b.homeId] : null; if (!u || u.hp <= 0) return;
  if (typeof campAimSteerBolt === 'function') campAimSteerBolt(b, u, campLockNum('lockHome', 360), 175, dt);
}
const campLockSlowK = C => { const S = C && C.cockpit, L = S && S.lock; return L && C.t < L.slowUntil ? Math.max(0.05, campLockNum('lockSlow', 0.35)) : 1; };
function campLockSync(scene) { // the markers: a bracket on each lock that closes in as it lands, a faint wedge while Space is held, and a one-line How to play
  const C = scene.camp, cam = scene.cameras && scene.cameras.main, V = scene.hud; if (!C || !cam || !V) return;
  const on = scene.mode === 'play' && !scene.mp && campLockOn(C), f = on && typeof campCockpitFlown === 'function' ? campCockpitFlown(C) : null, L = f && C.cockpit.lock;
  let g = V.lockMark, tx = V.lockHow;
  if (!on || !f) { if (g && g.visible) { g.clear(); g.setVisible(false); } if (tx && tx.visible) tx.setVisible(false); return; }
  if (!g || (g.active === false && !g.scene)) g = V.lockMark = scene.add.graphics().setDepth(9);
  if (!tx || (tx.active === false && !tx.scene)) tx = V.lockHow = scene.add.text(0, 0, '', { fontFamily: 'monospace', fontSize: '12px', color: '#9fe8c8' }).setScrollFactor(0).setDepth(30).setOrigin(1, 1).setAlpha(0.8);
  const z = cam.zoom > 0 ? cam.zoom : 1, col = typeof campMomentsFireColor === 'function' ? campMomentsFireColor('own') : 0x7df0c0;
  tx.setText('LOCK-ON  hold SPACE to lock, release to fire').setPosition(cam.width - 14, cam.height - 12).setVisible(true);
  g.clear(); g.setVisible(true);
  const held = scene.input && scene.input.keyboard && L && L.prev;
  if (held) { const cone = campLockNum('lockCone', 40) * Math.PI / 180, R = campLockNum('lockRange', 900); g.lineStyle(1 / z, col, 0.25).lineBetween(f.x, f.y, f.x + Math.cos(f.rot - cone) * R, f.y + Math.sin(f.rot - cone) * R).lineBetween(f.x, f.y, f.x + Math.cos(f.rot + cone) * R, f.y + Math.sin(f.rot + cone) * R); }
  if (L) L.list.forEach((x, i) => {
    const age = Math.min(1, (C.t - x.at) / 250), r = ((x.u.r || 10) + 8 + 14 * (1 - age)) / 1, rr = r, a = 0.5 + 0.5 * age;
    g.lineStyle(2 / z, col, a);
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([sx, sy]) => { const cx = x.u.x + sx * rr, cy = x.u.y + sy * rr, k = rr * 0.45; g.lineBetween(cx, cy, cx - sx * k, cy).lineBetween(cx, cy, cx, cy - sy * k); });
  });
}
