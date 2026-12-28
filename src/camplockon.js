// ---------- Lock-on volley, a fighter mode (card space-game-night-lockon; Troy, 6 Dec 2026, night project: "make flying one REALLY fun") ----------
// The lab switch is CAMP.cockpit.lockMode (N row Fighter mode: 0 Manual, today's gun and nothing changed; 1 Lock-on volley). Star Fox style, while a fighter is flown:
//   HOLD SPACE   the guns hold their fire and a lock sweeps the cone in front of the nose (lockCone degrees, lockRange px): every lockTime seconds the hostile nearest the nose that is not locked yet gets a marker, up to lockMax; the tones rise with each.
//   RELEASE      a volley: one homing bolt for every lock, one every lockGap seconds, each turning at up to lockHome degrees a second and hitting for lockDmg times a plain shot. Two or more kills in one volley is a chain: a quick slow-motion beat (lockSlow, for lockSlowTime seconds).
//   A TAP        (released before the first lock) is one plain shot as ever, so the gun is never dead. After a volley the gun is plain for lockCool seconds (no ore: a cooldown is more fun, a missile that costs ore makes a player hold back).
// Z VOLLEY (card space-game-z-volley; Troy, 6 Dec 2026: he loved Lock-on, disliked the slow-motion): in the lab (or CAMP.cockpit.zvShip 1) the flown fighter's Z key (the old missile key) is the volley: TAP Z one fast homing pulse at the picked target (else the best one near the nose),
// HOLD Z locks up to lockMax as above and RELEASE fires a pulse at each. A CHARGE METER (zvCap pulses, zvTrickle seconds a charge, full at once when the cruiser mends him: campMissileFillNow) replaces his missile count: a light ship costs 1 a pulse, a big one zvHeavyCost and hits zvHeavyDmg times harder.
// IN FLIGHT SCHOOL'S FIRST FLIGHT (src/campschool.js, CAMPSCHOOL.missile.one; Troy, 23 Dec 2026) Z is one pulse a press, at the press: no lock on a hold, nothing on the release.
// Space stays the plain gun (lockMode 0). No slow-motion beat. The cruiser's Z is the missile launcher as ever.
//   campZvOn(C)   true while the flown fighter's Z is the volley
// Only his bolts (the bolt carries homeId); enemies, the bot sweeps (which pin lockMode 0, tools/campaign-bot.mjs) and the economy sim never see it.
//   campLockOn(C)                    true while the mode is on
//   campLockTick(C, u, inp, dt)      called by campCockpitStep each tick: 0 normal gun, 1 Space is held for locking (no plain shot), 2 fire one plain shot now (a tap)
//   campLockHome(C, b, dt)           called by campAimSteer for each bolt: a bolt with homeId turns toward that ship
//   campLockSlowK(C)                 the time scale for the scene's step (1, or lockSlow in a chain's beat)
//   campLockSync(scene)              the scene half: lock brackets, the sweep wedge, a one-line How to play at the bottom right
const campLockNum = (k, d) => { const K = typeof CAMP === 'object' && CAMP && CAMP.cockpit; const v = K ? Number(K[k]) : NaN; return v >= 0 ? v : d; };
const campZvOn = C => !!(C && C.cockpit && campLockNum('zvolley', 0) >= 1 && !(C.onefight && typeof campOneFightVance === 'function' && !campOneFightVance(C)) && !(typeof m2refuseOld === 'function' && m2refuseOld(C)) && !(C.level === 1 && !(C.L && C.L.m2) && !(C.L && C.L.m3) && typeof m1storyOn === 'function' && m1storyOn() && campLockNum('zvM1', 0) < 1) && (C.lab || campLockNum('zvShip', 0) >= 1 || (typeof location === 'object' && location && (/[?&](lab|preview)=1/.test(String(location.search || '')) || (typeof CAMP === 'object' && !!CAMP && !!CAMP.flags && !!CAMP.flags.laneall && !/[?&]laneall=0(?:&|$)/.test(String(location.search || '')))))));  // (the lab, or a lane address with lab=1 or preview=1; the shipped game, zvShip 0, keeps Z as the missile until Troy says yes)
const campLockOn = C => !!(C && C.cockpit && (campLockNum('lockMode', 0) >= 1 || campZvOn(C)));
const campZvHeavy = u => !!u && typeof campBig === 'function' && campBig(u);
function campLockState(C) { const S = C.cockpit; return S.lock || (S.lock = { list: [], held: 0, next: 0, prev: false, queue: [], vol: null, coolUntil: 0, ch: campLockNum('zvCap', 24), trickle: 0 }); }
// a charge costs ORE (note 9, Troy via ORCH: recharging pulses is not free, by the trickle or at the dock): CAMP.cockpit.zvOre ore a pulse (the tuning panel's row; 0 = free as before). campZvPay takes it from the cruiser's ore (C.ore) or says no (L.noOre: the line shows NO ORE)
function campZvPay(C, L) { const price = campLockNum('zvOre', 0); if (!(price > 0)) { L.noOre = false; return true; } if ((C.ore || 0) + 1e-9 < price) { L.noOre = true; return false; } C.ore -= price; L.noOre = false; return true; }
function campZvRefill(C) { const S = C && C.cockpit; if (!S) return; if (!S.lock) { campLockState(C); return; } const L = S.lock, cap = campLockNum('zvCap', 24); while (L.ch < cap - 1e-9) { if (!campZvPay(C, L)) break; L.ch = Math.min(cap, Math.floor(L.ch) + 1); } if (L.ch >= cap) L.noOre = false; } // the cruiser mended him whole: the charge is full at once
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
  const zv = campZvOn(C), L = campLockState(C), K = CAMP.cockpit, F = CAMP.fighter, now = C.t;
  const cone = campLockNum('lockCone', 40) * Math.PI / 180, range = campLockNum('lockRange', 900), max = Math.max(1, Math.round(campLockNum('lockMax', 6))), every = Math.max(0.04, campLockNum('lockTime', 0.2));
  const cap = campLockNum('zvCap', 24), heavy = Math.max(1, campLockNum('zvHeavyCost', 4)), cost = e => (zv && campZvHeavy(e) ? heavy : 1);
  if (zv) { L.trickle += dt; const per = Math.max(0.2, campLockNum('zvTrickle', 1.5)); while (L.trickle >= per) { if (L.ch >= cap) { L.trickle -= per; continue; } if (!campZvPay(C, L)) { L.trickle = per; break; } L.trickle -= per; L.ch = Math.min(cap, L.ch + 1); } if (L.ch > cap) L.ch = cap; if (L.ch >= cap) L.noOre = false; } // the charge comes back slowly while he flies
  const cool = !zv && now < L.coolUntil, key = zv ? !!inp.zv : !!inp.fire;
  // the queued volley: one pulse due every lockGap; a pulse is paid for when it leaves (the charge may run dry in a volley: the rest wait)
  while (L.queue.length && L.queue[0].at <= now) {
    const q = L.queue.shift(), t = q.u;
    const tgt = t.hp > 0 && !t.docked ? t : campLockPick(C, u, { list: [] }, Math.PI, range * 1.5);
    if (!tgt) continue;
    const c = cost(tgt); if (zv && L.ch < c) { C.events.push({ type: 'zvdry', x: u.x, y: u.y }); L.queue.length = 0; break; } if (zv) L.ch -= c;
    const aim = Math.atan2(tgt.y - u.y, tgt.x - u.x), fan = q.one ? 0 : (q.i % 2 ? 1 : -1) * (0.25 + 0.1 * Math.floor(q.i / 2)); // the pulses leave in a fan and curl in
    const dmg = F.damage * (u.str || 1) * (+K.damageK || 1) * campLockNum(zv ? 'zvDmg' : 'lockDmg', 3) * (zv && campZvHeavy(tgt) ? campLockNum('zvHeavyDmg', 4) : 1);
    const b = campBullet(C, u, aim + fan, F.bullet * C.shot * campLockNum(zv ? 'zvSpeed' : 'lockSpeed', 1.1), dmg, CAMP_COCKPIT_LIFE * 1.6, 'earth', 14, { homeId: tgt.id, lock: true, pulse: zv });
    if (!b.dead) C.events.push({ type: 'lockfire', x: u.x, y: u.y, id: u.id, i: q.i || 0 });
  }
  if (L.vol) { // a chain: kills in one volley (the sound and the hits; no slow-motion)
    const down = L.vol.units.filter(e => e.hp <= 0).length;
    if (down > L.vol.down) { L.vol.down = down; const e = L.vol.units.filter(x => x.hp <= 0).pop(); C.events.push({ type: 'lockkill', n: down, x: e.x, y: e.y }); }
    if (!L.queue.length && now > L.vol.until) L.vol = null;
  }
  if (zv && typeof campSchoolOneMissile === 'function' && campSchoolOneMissile(C)) { // FIRST FLIGHT (src/campschool.js; Troy, 23 Dec 2026: "missiles should be normal.. not many at once"): one press is one pulse at the marked target (else the best one near the nose), sent at the press; a hold locks nothing, a release fires nothing
    if (key && !L.prev) { const pick = typeof campTgtNow === 'function' ? campTgtNow(C) : null, e = pick && pick.team === 'alien' && pick.hp > 0 && !pick.docked ? pick : campLockPick(C, u, { list: [] }, cone, range); if (e) L.queue.push({ at: now, u: e, i: 0, one: true }); else C.events.push({ type: 'zvdry', x: u.x, y: u.y }); }
    L.prev = key; L.list = []; L.held = 0; return 0;
  }
  L.list = L.list.filter(x => x.u.hp > 0 && !x.u.docked && Math.hypot(x.u.x - u.x, x.u.y - u.y) <= range * 1.5);
  if (key && !cool) {
    if (!L.prev) { L.next = every; L.held = 0; } // a fresh press: the first lock takes lockTime, so a tap is a tap
    L.held += dt; L.next -= dt;
    if (L.next <= 0 && L.list.length < max) { const e = campLockPick(C, u, L, cone, range); if (e) { L.list.push({ u: e, at: now }); L.next = every; C.events.push({ type: 'lockon', n: L.list.length, x: e.x, y: e.y }); } else L.next = 0.05; }
    L.prev = true; return zv ? 0 : 1;
  }
  const released = L.prev && !key; L.prev = key && cool ? true : key;
  if (released) {
    const n = L.list.length;
    if (n) {
      L.list.forEach((x, i) => L.queue.push({ at: now + i * campLockNum('lockGap', 0.07) * 1000, u: x.u, i }));
      L.vol = { units: L.list.map(x => x.u), down: 0, until: now + (n * campLockNum('lockGap', 0.07) + 2.5) * 1000 };
      if (!zv) L.coolUntil = now + campLockNum('lockCool', 1.2) * 1000;
      C.events.push({ type: 'lockrelease', n }); L.list = []; L.held = 0; return 0;
    }
    const tap = L.held < every; L.held = 0;
    if (zv) { // a tap of Z: one pulse at the picked target, else the best one near the nose
      if (tap) { const pick = typeof campTgtNow === 'function' ? campTgtNow(C) : null, e = pick && pick.team === 'alien' && pick.hp > 0 && !pick.docked ? pick : campLockPick(C, u, { list: [] }, cone, range); if (e) L.queue.push({ at: now, u: e, i: 0, one: true }); else C.events.push({ type: 'zvdry', x: u.x, y: u.y }); }
      return 0;
    }
    return tap ? 2 : 0;
  }
  L.held = 0; return 0;
}
// FACE TARGET (card space-game-z-volley): when he selects a hostile the ship turns ONCE, smoothly (at most the ship's own turn rate, about 0.6 s), until the nose points at it; any steering key cancels it at once. CAMP.cockpit.faceTarget 1 on, 0 off (N row Face target).
function campFaceStep(C, u, S, inp, dt) {
  if (!(campLockNum('faceTarget', 0) >= 1) || !C || !u) return;
  const t = typeof campTgtNow === 'function' ? campTgtNow(C) : null, id = t && t.team === 'alien' && t.hp > 0 && !t.docked ? t.id : '';
  if (id !== S.faceSeen) { S.faceSeen = id; S.face = id ? { id, until: C.t + 1500 } : null; } // a new pick starts one turn; letting it go (or a dead one) ends it
  const F = S.face; if (!F) return;
  const steer = (+inp.turn || 0) !== 0 || (+inp.strafe || 0) !== 0 || !!inp.reverse;
  if (steer || C.t > F.until || !t || t.id !== F.id) { S.face = null; return; }
  const err = Math.atan2(Math.sin(Math.atan2(t.y - u.y, t.x - u.x) - u.rot), Math.cos(Math.atan2(t.y - u.y, t.x - u.x) - u.rot));
  if (Math.abs(err) < 0.03) { S.face = null; return; }
  const top = (CAMP.cockpit.turn || 3) * dt, step = Math.max(-top, Math.min(top, err * Math.min(1, dt * 6) + Math.sign(err) * top * 0.15)); u.rot += step; S.tw = 0;
}
function campLockHome(C, b, dt) {
  if (!b || !b.homeId || b.dead) return;
  const u = C.by ? C.by[b.homeId] : null; if (!u || u.hp <= 0) return;
  if (typeof campAimSteerBolt === 'function') campAimSteerBolt(b, u, campLockNum('lockHome', 360), 175, dt);
}
const campLockSlowK = C => 1; // (the slow-motion beat on a chain was taken out: Troy, 6 Dec 2026)
function campLockSync(scene) { // the markers: a bracket on each lock that closes in as it lands, a faint wedge while Space is held, and a one-line How to play
  const C = scene.camp, cam = scene.cameras && scene.cameras.main, V = scene.hud; if (!C || !cam || !V) return;
  const on = scene.mode === 'play' && !scene.mp && campLockOn(C), f = on && typeof campCockpitFlown === 'function' ? campCockpitFlown(C) : null, L = f && C.cockpit.lock;
  let g = V.lockMark, tx = V.lockHow;
  if (!on || !f) { if (g && g.visible) { g.clear(); g.setVisible(false); } if (tx && tx.visible) tx.setVisible(false); if (V.zvMeter) V.zvMeter.clear(); if (V.zvMeterTx) V.zvMeterTx.setVisible(false); return; }
  if (!g || (g.active === false && !g.scene)) g = V.lockMark = scene.add.graphics().setDepth(9);
  if (!tx || (tx.active === false && !tx.scene)) tx = V.lockHow = scene.add.text(0, 0, '', { fontFamily: 'monospace', fontSize: '12px', color: '#9fe8c8' }).setScrollFactor(0).setDepth(30).setOrigin(1, 1).setAlpha(0.8);
  const z = cam.zoom > 0 ? cam.zoom : 1, col = typeof campMomentsFireColor === 'function' ? campMomentsFireColor('own') : 0x7df0c0;
  const zv = campZvOn(C), LS = C.cockpit.lock || null;
  const one = zv && typeof campSchoolOneMissile === 'function' && campSchoolOneMissile(C); // First Flight: one missile a press, so the line about holding and the sweep's wedge are not shown (the step card teaches the key)
  tx.setText(zv ? 'Z VOLLEY  tap Z: one pulse  |  hold Z: lock, release: fire' : 'LOCK-ON  hold SPACE to lock, release to fire').setPosition(cam.width - 14, cam.height - 12).setVisible(!one);
  let mg = V.zvMeter; if (!mg || (mg.active === false && !mg.scene)) mg = V.zvMeter = scene.add.graphics().setScrollFactor(0).setDepth(30);
  let mt = V.zvMeterTx; if (!mt || (mt.active === false && !mt.scene)) mt = V.zvMeterTx = scene.add.text(0, 0, '', { fontFamily: 'monospace', fontSize: '11px', color: '#9fe8c8' }).setScrollFactor(0).setDepth(30).setOrigin(1, 1).setAlpha(0.8);
  mg.clear(); if (zv && LS) { // the charge meter, quiet, bottom right above the how-to line (never over the bottom-centre bars)
    const cap = campLockNum('zvCap', 24), fr = Math.max(0, Math.min(1, LS.ch / cap)), W = 110, x = cam.width - 14 - W, y = cam.height - 34;
    mg.fillStyle(0x0a1a14, 0.5).fillRect(x, y, W, 6); mg.fillStyle(fr > 0.2 ? col : 0xff9a6a, 0.85).fillRect(x, y, W * fr, 6);
    mt.setVisible(false); // the count and timer are the PULSES line top right (campZvHudLine)
  } else mt.setVisible(false);
  g.clear(); g.setVisible(true);
  C.bullets.forEach(b => { if (!b.pulse || b.dead) return; const n = Math.hypot(b.vx, b.vy) || 1, L = 46 / z; g.lineStyle(3 / z, 0xfff3b0, 0.9).lineBetween(b.x, b.y, b.x - b.vx / n * L, b.y - b.vy / n * L); g.lineStyle(1.5 / z, col, 0.5).lineBetween(b.x, b.y, b.x - b.vx / n * L * 1.8, b.y - b.vy / n * L * 1.8); }); // a pulse's short bright trail
  const held = scene.input && scene.input.keyboard && L && L.prev && !one;
  if (held) { const cone = campLockNum('lockCone', 40) * Math.PI / 180, R = campLockNum('lockRange', 900); g.lineStyle(1 / z, col, 0.25).lineBetween(f.x, f.y, f.x + Math.cos(f.rot - cone) * R, f.y + Math.sin(f.rot - cone) * R).lineBetween(f.x, f.y, f.x + Math.cos(f.rot + cone) * R, f.y + Math.sin(f.rot + cone) * R); }
  if (L) L.list.forEach((x, i) => {
    if (typeof seeMissileOwns === 'function' && seeMissileOwns(scene)) return; /* missiles you can follow (src/seemissile.js; switch: seemissile): a lock is that piece's diamond, closing in three steps */
    const age = Math.min(1, (C.t - x.at) / 250), r = ((x.u.r || 10) + 8 + 14 * (1 - age)) / 1, rr = r, a = 0.5 + 0.5 * age;
    g.lineStyle(2 / z, col, a);
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([sx, sy]) => { const cx = x.u.x + sx * rr, cy = x.u.y + sy * rr, k = rr * 0.45; g.lineBetween(cx, cy, cx - sx * k, cy).lineBetween(cx, cy, cx, cy - sy * k); });
  });
}

// the top-right stock line while a fighter is flown with the Z volley on (card space-game-pulse-hud-on-fighter; Troy, 6 Dec 2026: he flies a fighter and saw only MISSILES): "PULSES 7/10" and, while it is not full, the seconds to the next charge; '' = show the cruiser's missiles as before
function campZvHudLine(C) {
  if (!C || !C.cockpit || typeof campZvOn !== 'function' || !campZvOn(C)) return '';
  const L = C.cockpit.lock; if (!L) return '';
  const cap = campLockNum('zvCap', 10), per = Math.max(0.2, campLockNum('zvTrickle', 4)), ch = Math.floor(L.ch);
  return 'PULSES  ' + ch + '/' + cap + (ch < cap ? (L.noOre ? '   NO ORE' : '   ' + Math.max(1, Math.ceil(per - (L.trickle || 0))) + ' s') : '');
}

// the PAGE HUD's stock panel (src/camppagehud.js; the page HUD is what a player sees, the canvas line above is hidden then; Troy, 6 Dec 2026: "the fighter HUD still says MISSILES"): the same charge as pips, null when the Z volley is not on or no fighter is flown (the missiles stay)
function campZvStock(C) {
  if (!C || !C.cockpit || typeof campZvOn !== 'function' || !campZvOn(C) || !C.cockpit.lock) return null;
  const L = C.cockpit.lock, cap = Math.round(campLockNum('zvCap', 10)), per = Math.max(0.2, campLockNum('zvTrickle', 4)), n = Math.max(0, Math.min(cap, Math.floor(L.ch)));
  return { n, cap, building: n < cap && !L.noOre, noOre: !!L.noOre && n < cap, progress: n < cap && !L.noOre ? Math.max(0, Math.min(1, (L.trickle || 0) / per)) : 0 };
}
