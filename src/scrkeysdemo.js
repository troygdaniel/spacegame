// ---------- THE KEYS PAGE'S DEMO: a small made-up battle that shows what the key in hand does (Troy, 22 Dec 2026: "made up .. nothing real, just demo", "show and tell") ----------
// The keys page (src/scrkeysmap.js, drawn by src/scrkeysmapdraw.js) has a small picture beside its card: three fighters, a cruiser and three pirates, and for the item in hand a few seconds that
// play it over and over (the wing flies to the goal, the view zooms, a missile goes). NOTHING HERE IS THE GAME: it has its own toy ships and its own clock, reads no battle and writes none, and
// is drawn on a 2D canvas of the page. It is only told which item is in hand; the caps it shows are the item's own (the key tables', through the page's model) and its words are
// scr.keys.d.* in content/text/scrkeysmap.md.
//   scrKeysDemoHas(spec)             is there a demo for an item's kind
//   scrKeysDemoNew(X)                a demo: X is { cap(code) the cap printed on a key, role(id) the cap of a role of the key table, item(id) the page's item or null, word(key, vars) a word,
//                                    names: { hale, pim, noor, cru } }  ->  { start(itemId), step(dt), draw(ctx, W, H), id }
const SCRKEYSDEMO = {
  W: 480,                                                        // the picture's own width in its units (the height follows the canvas)
  col: { mine: '#cfe6ff', gold: '#e9b872', good: '#4fe0a6', foe: '#ff6fa8', alien: '#d58bff', red: '#ff5a5a', mute: '#8794ab' },
  tones: { blue: 'mine', gold: 'gold', good: 'good' },           // the colour of the caps: the group's
  near: [2, 0, 1],                                               // the pirates, nearest Hale first
  stars: (function () { let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, a = []; for (let i = 0; i < 90; i++) a.push([r() * 700, r() * 500, 0.4 + r() * 1.1, 0.25 + r() * 0.6]); return a; })()
};
const scrKeysDemoHas = spec => ['fly', 'fire', 'boost', 'missile', 'reload', 'zoom', 'cockpit', 'megoal', 'mecruiser', 'metarget', 'medock', 'ordgoal', 'ordcruiser', 'ordme', 'pil', 'frienemy', 'frikeys', 'order', 'look', 'map', 'esc', 'tune'].indexOf(spec) >= 0;
function scrKeysDemoNew(X) {
  const COL = SCRKEYSDEMO.col, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u, ease = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); }, seg = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
  const w = (k, v) => X.word(k, v), key = id => { const it = X.item(id); return it ? it.k : ''; }, label = id => { const it = X.item(id); return it ? it.t : ''; };
  const base = () => ({ T: 0, cam: { x: 0, y: 0, z: 1 }, drift: 0,
    hale: { x: -30, y: 25, a: 0, n: X.names.hale }, pim: { x: -72, y: 68, a: 0, n: X.names.pim }, noor: { x: -78, y: -18, a: 0, n: X.names.noor }, cru: { x: -168, y: 32, a: 0, n: X.names.cru, big: 1 },
    pir: [{ x: 150, y: -75, a: 3.3 }, { x: 188, y: 35, a: 3.0, c: 1 }, { x: 122, y: 104, a: 3.6 }],
    shots: [], fx: [], caps: [], note: '', mark: null, hi: null, lines: [], goal: null, ring: null, flame: {}, ov: {} });
  const turnTo = (s, ta, dt, rate) => { let d = ta - s.a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; const m = (rate || 5) * dt; s.a += clamp(d, -m, m); };
  const flyTo = (S, name, tx, ty, sp, dt, stop) => { const s = S[name], dx = tx - s.x, dy = ty - s.y, d = Math.hypot(dx, dy); if (d <= (stop || 3)) { S.flame[name] = 0; return true; } turnTo(s, Math.atan2(dy, dx), dt, 7); const m = Math.min(d, sp * dt); s.x += dx / d * m; s.y += dy / d * m; S.flame[name] = 1; return false; };
  const shoot = (S, from, tx, ty, col) => { const a = Math.atan2(ty - from.y, tx - from.x); S.shots.push({ x: from.x + Math.cos(a) * 9, y: from.y + Math.sin(a) * 9, vx: Math.cos(a) * 300, vy: Math.sin(a) * 300, life: 1.1, col: col || COL.mine }); };
  const every = (t, dt, p) => Math.floor(t / p) !== Math.floor((t - dt) / p);
  const boom = (S, p) => { S.fx.push({ x: p.x, y: p.y, life: 0.5, max: 0.5, r: 26, col: COL.foe }); };
  const tap = (t, a) => t > a && t < a + 0.4;                    // a key shown pressed for a moment
  function attack(S, p, t, dt, dieAt) { // the wing goes for a pirate: red dotted lines, then they close and fire
    if (p.dead) { S.lines = []; S.mark = null; flyTo(S, 'pim', p.x - 40, p.y + 18, 20, dt, 200); return; }
    S.mark = { t: p, k: 'foe' }; S.lines = [{ a: S.pim, b: p, col: COL.red }, { a: S.noor, b: p, col: COL.red }];
    ['pim', 'noor'].forEach((n, i) => { const there = flyTo(S, n, p.x - 64, p.y + (i ? -26 : 26), 120, dt, 4); if (there) turnTo(S[n], Math.atan2(p.y - S[n].y, p.x - S[n].x), dt, 6); if (Math.hypot(p.x - S[n].x, p.y - S[n].y) < 90 && every(t + i * 0.1, dt, 0.22)) shoot(S, S[n], p.x, p.y); });
    if (t > dieAt) { p.dead = 1; boom(S, p); }
  }
  const A = { up: X.cap('ArrowUp'), down: X.cap('ArrowDown'), left: X.cap('ArrowLeft'), right: X.cap('ArrowRight') };
  const DEMOS = {
    idle: { P: 60, step(S, t, dt) { S.drift += 7 * dt; S.flame = { hale: 0.6, pim: 0.6, noor: 0.6, cru: 0.6 }; } },
    fly: { P: 5.4, init(S) { S.hale.x = -120; S.hale.y = 70; S.v = 0; }, step(S, t, dt) { const h = S.hale;
      if (t < 0.4) { S.note = ''; } else if (t < 1.4) { S.caps = [A.left]; S.note = w('turn'); h.a -= 1.1 * dt; } else if (t < 3) { S.caps = [A.up]; S.note = w('thrust'); S.v = Math.min(75, S.v + 110 * dt); S.flame.hale = 1.4; }
      else if (t < 4) { S.caps = [A.right]; S.note = w('turn'); h.a += 1.4 * dt; S.flame.hale = 0; } else if (t < 5) { S.caps = [A.down]; S.note = w('brake'); S.v *= Math.max(0, 1 - 3 * dt); } else S.caps = [];
      h.x += Math.cos(h.a) * S.v * dt; h.y += Math.sin(h.a) * S.v * dt; } },
    fire: { P: 3.2, init(S) { const p = S.pir[0]; S.hale.a = Math.atan2(p.y - S.hale.y, p.x - S.hale.x); }, step(S, t, dt) { if (t > 0.4 && t < 2.5) { S.caps = [key('fire')]; S.note = w('fire'); if (every(t, dt, 0.16)) shoot(S, S.hale, S.hale.x + Math.cos(S.hale.a) * 50, S.hale.y + Math.sin(S.hale.a) * 50); } else { S.caps = []; S.note = ''; } } },
    boost: { P: 3.4, init(S) { S.hale.x = -215; S.hale.y = 92; }, step(S, t, dt) { const b = t > 1.1 && t < 2.3, go = t > 0.3 && t < 3; S.caps = go ? (b ? [A.up, key('boost')] : [A.up]) : []; S.note = b ? w('boost') : go ? w('thrust') : ''; const v = b ? 195 : go ? 38 : 0; S.hale.x += v * dt; S.flame.hale = b ? 3.2 : go ? 1 : 0; if (b && every(t, dt, 0.03)) S.fx.push({ x: S.hale.x - 8, y: S.hale.y, life: 0.35, max: 0.35, r: 0, streak: 1, col: COL.mine }); } },
    missile: { P: 3.8, init(S) { S.mark = { t: S.pir[0], k: 'foe' }; S.ov.rack = { full: 3, build: 0, ore: 0.8 }; }, step(S, t, dt) { const p = S.pir[0]; S.caps = tap(t, 0.6) ? [key('missile')] : []; S.note = t > 0.6 ? w('missile') : '';
      if (t > 0.6 && !S.m) { S.m = { x: S.hale.x + 8, y: S.hale.y, a: S.hale.a - 0.9, on: 1 }; S.ov.rack.full = 2; }
      if (S.m && S.m.on) { const m = S.m; turnTo(m, Math.atan2(p.y - m.y, p.x - m.x), dt, 3.4); m.x += Math.cos(m.a) * 135 * dt; m.y += Math.sin(m.a) * 135 * dt; if (every(t, dt, 0.04)) S.fx.push({ x: m.x, y: m.y, life: 0.4, max: 0.4, r: 0, puff: 1, col: '#fff' }); if (Math.hypot(p.x - m.x, p.y - m.y) < 8) { m.on = 0; p.dead = 1; boom(S, p); S.mark = null; } } } },
    reload: { P: 3.8, init(S) { S.ov.rack = { full: 1, build: 0, ore: 0.8 }; }, step(S, t) { const r = S.ov.rack; S.caps = tap(t, 0.6) ? [key('reload')] : []; S.note = t > 0.6 && t < 2.6 ? w('building') : t >= 2.6 ? w('onemore') : ''; r.ore = lerp(0.8, 0.55, seg(t, 0.6, 1)); r.build = t < 2.6 ? seg(t, 0.6, 2.6) : 0; r.full = t < 2.6 ? 1 : 2; } },
    zoom: { P: 5.2, step(S, t) { const c = S.cam, out = X.role('zoomout'), inn = X.role('zoomin'); if (t < 0.5) c.z = 1; else if (t < 1.7) c.z = lerp(1, 0.55, ease(seg(t, 0.5, 1.7))); else if (t < 2.3) c.z = 0.55; else if (t < 3.9) c.z = lerp(0.55, 1.55, ease(seg(t, 2.3, 3.9))); else if (t < 4.4) c.z = 1.55; else c.z = lerp(1.55, 1, ease(seg(t, 4.4, 5.1)));
      const o = (t > 0.5 && t < 1.7) || t > 4.4, i = t > 2.3 && t < 3.9; S.caps = o ? [out] : i ? [inn] : []; S.note = o ? w('zoomout') : i ? w('zoomin') : ''; } },
    cockpit: { P: 5, init(S) { S.cam.x = -110; S.cam.y = 30; S.you = 'cru'; }, step(S, t, dt) { const fly = t > 0.7 && t < 3.8, p = S.pir[1]; S.you = fly ? 'hale' : 'cru'; S.caps = tap(t, 0.7) || tap(t, 3.8) ? [key('cockpit')] : [];
      const u = t < 3.8 ? ease(seg(t, 0.7, 1.5)) : 1 - ease(seg(t, 3.8, 4.6)); S.cam.x = lerp(-110, 10, u); S.cam.y = lerp(30, 20, u); S.note = fly ? w('youfly', { name: X.names.hale }) : t >= 3.8 ? w('handed') : '';
      S.aim = fly && t > 1.6 ? p : null; if (S.aim && t < 3.3) { turnTo(S.hale, Math.atan2(p.y - S.hale.y, p.x - S.hale.x) - 0.12, dt, 1.2); if (every(t, dt, 0.2)) shoot(S, S.hale, p.x, p.y); } } },
    ordgoal: { P: 4.4, init(S) { S.goal = { x: 55, y: -102 }; S.pir[0].x = 175; }, step(S, t, dt) { S.caps = tap(t, 0.5) ? [key('ordgoal')] : []; if (t > 0.5) { S.note = label('ordgoal'); ['pim', 'noor'].forEach((n, i) => { flyTo(S, n, S.goal.x - 14, S.goal.y + (i ? -9 : 17), 115, dt); }); S.lines = [{ a: S.pim, b: S.goal, col: COL.gold }, { a: S.noor, b: S.goal, col: COL.gold }]; } } },
    ordcruiser: { P: 6, init(S) { S.pim.x = 60; S.pim.y = -80; S.noor.x = 90; S.noor.y = 95; }, step(S, t, dt) { S.caps = tap(t, 0.5) ? [key('ordcruiser')] : []; if (t > 0.5) { S.note = label('ordcruiser'); S.ring = { t: S.cru, r: 60, col: COL.good }; ['pim', 'noor'].forEach((n, i) => { const th = S.T * 1.1 + i * Math.PI; flyTo(S, n, S.cru.x + Math.cos(th) * 60, S.cru.y + Math.sin(th) * 44, 125, dt, 1); }); } } },
    ordme: { P: 4.4, init(S) { S.pim.x = 70; S.pim.y = -105; S.pim.a = 2.4; S.noor.x = 95; S.noor.y = 112; S.noor.a = 4; }, step(S, t, dt) { S.caps = tap(t, 0.5) ? [key('ordme')] : []; if (t > 0.5) { S.note = label('ordme'); S.ring = { t: S.hale, r: 18 + 30 * (1 - seg(t, 0.5, 1.1)), col: COL.gold }; flyTo(S, 'pim', S.hale.x - 36, S.hale.y + 30, 120, dt); flyTo(S, 'noor', S.hale.x - 36, S.hale.y - 30, 120, dt); if (S.flame.pim === 0) turnTo(S.pim, 0, dt); if (S.flame.noor === 0) turnTo(S.noor, 0, dt); } } },
    megoal: { P: 4.6, init(S) { S.goal = { x: 55, y: -102 }; S.pir[0].x = 175; }, step(S, t, dt) { S.caps = tap(t, 0.5) ? [key('megoal')] : []; if (t > 0.5) { S.note = w('autopilot', { t: label('megoal') }); S.you = 'hale'; if (!flyTo(S, 'hale', S.goal.x, S.goal.y + 16, 95, dt)) S.lines = [{ a: S.hale, b: S.goal, col: COL.mine }]; } } },
    mecruiser: { P: 5, init(S) { S.hale.x = 80; S.hale.y = -70; }, step(S, t, dt) { S.caps = tap(t, 0.5) ? [key('mecruiser')] : []; if (t > 0.5) { S.note = w('autopilot', { t: label('mecruiser') }); S.you = 'hale'; const tx = S.cru.x + 8, ty = S.cru.y - 34; if (flyTo(S, 'hale', tx, ty, 105, dt)) { turnTo(S.hale, 0, dt); S.note = X.item('medock') ? w('holdingdock', { dock: key('medock') }) : w('holding', { down: X.role('down') }); } else S.lines = [{ a: S.hale, b: { x: tx, y: ty }, col: COL.mine }]; } } },
    medock: { P: 5, init(S) { S.hale.x = 70; S.hale.y = -80; }, step(S, t, dt) { S.caps = tap(t, 0.5) ? [key('medock')] : []; if (t > 0.5) { S.note = w('autopilot', { t: label('medock') }); S.you = 'hale'; const tx = S.cru.x + 6, ty = S.cru.y - 4; if (flyTo(S, 'hale', tx, ty, 105, dt)) { turnTo(S.hale, 0, dt); S.note = w('docked'); } else S.lines = [{ a: S.hale, b: { x: tx, y: ty }, col: COL.mine }]; } } },
    metarget: { P: 4.6, init(S) { S.mark = { t: S.pir[0], k: 'foe' }; }, step(S, t, dt) { const p = S.pir[0]; S.caps = tap(t, 0.5) ? [key('metarget')] : []; if (t > 0.5) { S.note = w('autopilot', { t: label('metarget') }); S.you = 'hale'; if (Math.hypot(p.x - S.hale.x, p.y - S.hale.y) > 52) { flyTo(S, 'hale', p.x, p.y, 95, dt); S.lines = [{ a: S.hale, b: p, col: COL.mine }]; } else turnTo(S.hale, Math.atan2(p.y - S.hale.y, p.x - S.hale.x), dt); } } },
    frienemy: { P: 0.4 + 3 * 0.9, step(S, t) { if (t < 0.4) { S.mark = null; S.caps = []; return; } const i = Math.floor((t - 0.4) / 0.9) % 3, lt = (t - 0.4) - i * 0.9; S.caps = lt < 0.35 ? [key('frienemy')] : []; S.mark = { t: S.pir[SCRKEYSDEMO.near[i]], k: 'foe' }; S.note = w('enemyn', { n: i + 1, of: 3 }); } },
    frikeys: { P: 0.4 + 3 * 0.9, step(S, t) { if (t < 0.4) { S.mark = null; S.caps = []; return; } const i = Math.floor((t - 0.4) / 0.9) % 3, lt = (t - 0.4) - i * 0.9, s = [S.pim, S.noor, S.cru][i]; S.caps = lt < 0.35 ? [key('frikeys')] : []; S.mark = { t: s, k: 'fri' }; S.note = s.n; } },
    order: { P: 5, init(S) { S.mark = { t: S.pir[2], k: 'foe' }; }, step(S, t, dt) { S.caps = tap(t, 0.7) ? [key('order')] : []; if (t > 0.7) { S.note = w('attack'); attack(S, S.pir[2], t, dt, 3.9); } } },
    look: { P: 4.6, init(S) { S.mark = { t: S.pir[0], k: 'foe' }; }, step(S, t) { const p = S.pir[0], u = t < 3.6 ? ease(seg(t, 0.7, 1.8)) : 1 - ease(seg(t, 3.6, 4.4)); S.cam.x = p.x * u; S.cam.y = p.y * u; S.caps = tap(t, 0.7) ? [key('look')] : []; S.note = t > 0.7 && t < 3.6 ? w('looking') : ''; } },
    map: { P: 5.4, step(S, t) { const enter = X.role('pick'); S.caps = tap(t, 0.5) || tap(t, 4.5) ? [key('map')] : tap(t, 2.7) ? [enter] : []; const u = ease(seg(t, 1.2, 2.4)); S.ov.map = { open: t < 4.5 ? ease(seg(t, 0.5, 0.8)) : 1 - ease(seg(t, 4.5, 4.75)), px: lerp(0.3, 0.68, u), py: lerp(0.6, 0.3, u), go: t > 2.7 ? seg(t, 2.7, 4.4) : -1 }; S.note = t > 2.7 && t < 4.5 ? w('mapgo', { enter }) : t > 0.5 && t < 4.5 ? w('map') : ''; } },
    esc: { P: 5.4, step(S, t) { const k = key('esc'); S.caps = tap(t, 0.9) || tap(t, 2.5) ? [k] : []; S.ov.map = { open: 1 - ease(seg(t, 0.9, 1.1)), px: 0.6, py: 0.35, go: -1 }; S.ov.pause = ease(seg(t, 2.5, 2.7)); S.note = t < 0.9 ? w('mapopen') : t < 2.5 ? w('back', { esc: k }) : w('pause', { esc: k }); } },
    tune: { P: 5, step(S, t) { S.caps = tap(t, 0.5) || tap(t, 4.2) ? [key('tune')] : []; S.ov.tune = { open: t < 4.2 ? ease(seg(t, 0.5, 0.8)) : 1 - ease(seg(t, 4.2, 4.45)), knob: lerp(0.3, 0.78, ease(seg(t, 1.4, 2.6))), sw: t > 3.2 }; S.note = t > 0.5 && t < 4.2 ? w('tuning') : ''; S.flame.hale = 1 + 2 * ease(seg(t, 1.4, 2.6)); } },
    pil: { P: 2.4, step(S, t, dt, it) { const on = t > 0.5, ship = it && S[it.who] ? S[it.who] : S.hale; S.caps = tap(t, 0.5) && it ? [it.k] : []; S.hi = on ? ship : null; S.hiR = 14 + 16 * (1 - seg(t, 0.5, 0.9)); S.note = on ? w('takes', { name: ship.n }) : ''; } }
  };
  let S = base(), cur = 'idle', item = null;
  const D = { id: '' };
  D.start = id => { item = id ? X.item(id) : null; cur = item && DEMOS[item.spec] ? item.spec : 'idle'; if (cur === 'idle') item = null; D.id = item ? item.id : ''; S = base(); if (DEMOS[cur].init) DEMOS[cur].init(S); };
  D.step = dt => {
    const M = DEMOS[cur]; S.T += dt; if (S.T > M.P) { D.start(D.id); S.T = 0; }
    S.flame = {}; DEMOS[cur].step(S, S.T, dt, item);
    S.pir.forEach((p, i) => { if (p.ox == null) { p.ox = p.x; p.oy = p.y; } p.x = p.ox + Math.cos(S.T * 0.7 + i * 2) * 5; p.y = p.oy + Math.sin(S.T * 0.9 + i) * 5; p.hit = Math.max(0, (p.hit || 0) - dt); });
    S.shots.forEach(s => { s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt; S.pir.forEach(p => { if (!p.dead && s.life > 0 && Math.hypot(p.x - s.x, p.y - s.y) < 9) { s.life = 0; p.hit = 0.12; S.fx.push({ x: s.x, y: s.y, life: 0.25, max: 0.25, r: 7, col: '#fff' }); } }); });
    S.shots = S.shots.filter(s => s.life > 0); S.fx.forEach(f => { f.life -= dt; }); S.fx = S.fx.filter(f => f.life > 0);
  };
  D.state = () => S;
  // ---- the picture ----
  const path = (c, pts) => { c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); };
  const rr = (c, x, y, wd, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + wd, y, x + wd, y + h, r); c.arcTo(x + wd, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + wd, y, r); c.closePath(); };
  function ship(c, s, kind, flame) {
    c.save(); c.translate(s.x, s.y); c.rotate(s.a); if (kind !== 'cru') c.scale(1.3, 1.3);
    if (flame) { const L = (kind === 'cru' ? 12 : 7) * flame, bx = kind === 'cru' ? -32 : -4, fw = kind === 'cru' ? 6 : 2.6; c.fillStyle = 'rgba(111,214,255,.85)'; path(c, [[bx, -fw], [bx - L, 0], [bx, fw]]); c.fill(); }
    if (kind === 'cru') { c.fillStyle = COL.mine; path(c, [[36, 0], [24, 9], [-26, 12], [-33, 6], [-33, -6], [-26, -12], [24, -9]]); c.fill(); c.fillStyle = '#5b7fa6'; c.fillRect(-18, -3, 30, 6); }
    else if (kind === 'foe') { c.fillStyle = s.hit > 0 ? '#fff' : s.c ? COL.alien : COL.foe; path(c, [[8, 0], [-6, 6.5], [-2, 0], [-6, -6.5]]); c.fill(); }
    else { c.fillStyle = COL.mine; path(c, [[10, 0], [-6, 6], [-3, 0], [-6, -6]]); c.fill(); }
    c.restore();
  }
  const bracket = (c, x, y, r, col) => { c.strokeStyle = col; c.lineWidth = 1.6; const q = r * 0.45; [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(d => { c.beginPath(); c.moveTo(x + d[0] * r, y + d[1] * (r - q)); c.lineTo(x + d[0] * r, y + d[1] * r); c.lineTo(x + d[0] * (r - q), y + d[1] * r); c.stroke(); }); };
  const F = 'system-ui,-apple-system,"Segoe UI",sans-serif';
  D.draw = (c, W, H) => {
    c.fillStyle = '#050810'; c.fillRect(0, 0, W, H);
    const z = S.cam.z, ox = W / 2, oy = H / 2;
    SCRKEYSDEMO.stars.forEach(s => { const x = ((s[0] - (S.cam.x + S.drift) * 0.35 * s[2]) % 700 + 700) % 700 - 350, y = ((s[1] - S.cam.y * 0.35 * s[2]) % 500 + 500) % 500 - 250; c.fillStyle = 'rgba(200,220,255,' + s[3] + ')'; c.fillRect(ox + x * (0.6 + 0.4 * z), oy + y * (0.6 + 0.4 * z), s[2], s[2]); });
    c.save(); c.translate(ox, oy); c.scale(z, z); c.translate(-S.cam.x, -S.cam.y);
    c.font = '600 8px ' + F; c.textAlign = 'center';
    if (S.goal) { const g = S.goal; c.strokeStyle = COL.good; c.lineWidth = 1.5; path(c, [[g.x, g.y - 9], [g.x + 9, g.y], [g.x, g.y + 9], [g.x - 9, g.y]]); c.stroke(); c.fillStyle = COL.good; c.fillText(w('l.goal'), g.x, g.y - 13); }
    S.lines.forEach(l => { c.strokeStyle = l.col; c.lineWidth = 1.3; c.setLineDash([2, 4]); c.lineDashOffset = -S.T * 14; c.beginPath(); c.moveTo(l.a.x, l.a.y); c.lineTo(l.b.x, l.b.y); c.stroke(); c.setLineDash([]); });
    if (S.ring) { c.strokeStyle = S.ring.col; c.lineWidth = 1.3; c.setLineDash([4, 4]); c.beginPath(); c.ellipse(S.ring.t.x, S.ring.t.y, S.ring.r, S.ring.r * (S.ring.t.big ? 0.75 : 1), 0, 0, 7); c.stroke(); c.setLineDash([]); }
    ship(c, S.cru, 'cru', S.flame.cru);
    ['noor', 'pim', 'hale'].forEach(n => ship(c, S[n], 'me', S.flame[n]));
    S.pir.forEach(p => { if (!p.dead) ship(c, p, 'foe'); });
    c.fillStyle = 'rgba(159,179,200,.9)'; [S.cru, S.hale, S.pim, S.noor].forEach(s => c.fillText(s.n, s.x, s.y + (s.big ? 24 : 19)));
    S.shots.forEach(s => { c.strokeStyle = s.col; c.lineWidth = 1.6; c.beginPath(); c.moveTo(s.x, s.y); c.lineTo(s.x - s.vx * 0.025, s.y - s.vy * 0.025); c.stroke(); });
    S.fx.forEach(f => { const u = f.life / f.max; if (f.streak) { c.fillStyle = 'rgba(207,230,255,' + u * 0.5 + ')'; c.fillRect(f.x - 10, f.y - 1, 12, 2); } else if (f.puff) { c.fillStyle = 'rgba(255,255,255,' + u * 0.5 + ')'; c.beginPath(); c.arc(f.x, f.y, 1.6, 0, 7); c.fill(); } else { c.strokeStyle = f.col; c.globalAlpha = u; c.lineWidth = 2; c.beginPath(); c.arc(f.x, f.y, f.r * (1.2 - u), 0, 7); c.stroke(); c.globalAlpha = 1; } });
    if (S.m && S.m.on) { c.save(); c.translate(S.m.x, S.m.y); c.rotate(S.m.a); c.fillStyle = '#fff'; c.fillRect(-4, -1.3, 8, 2.6); c.restore(); }
    if (S.mark) { const m = S.mark.t; bracket(c, m.x, m.y, m.big ? 40 : 13, S.mark.k === 'foe' ? COL.foe : COL.good); }
    if (S.aim) { c.strokeStyle = COL.mine; c.lineWidth = 1.2; c.beginPath(); c.arc(S.aim.x, S.aim.y, 11, 0, 7); c.stroke(); c.fillStyle = COL.mine; c.fillText(w('l.auto'), S.aim.x, S.aim.y - 15); }
    if (S.hi) { c.strokeStyle = COL.gold; c.lineWidth = 2; c.beginPath(); c.arc(S.hi.x, S.hi.y, S.hiR || 14, 0, 7); c.stroke(); c.fillStyle = COL.gold; c.fillText(w('l.picked'), S.hi.x, S.hi.y - 19); }
    if (S.you) { const y = S[S.you]; c.fillStyle = '#fff'; c.fillText(w('l.you'), y.x, y.y - (y.big ? 18 : 12)); }
    c.restore();
    c.textAlign = 'left';
    const o = S.ov;
    if (o.rack) { const x = W - 116, y = 12; c.font = '600 7.5px ' + F; c.fillStyle = COL.mute; c.fillText(w('l.missiles'), x, y + 7); for (let i = 0; i < 4; i++) { c.fillStyle = i < o.rack.full ? COL.mine : 'rgba(255,255,255,.1)'; rr(c, x + 46 + i * 15, y, 11, 9, 2); c.fill(); if (i === o.rack.full && o.rack.build > 0) { c.fillStyle = COL.mine; c.globalAlpha = 0.75; c.fillRect(x + 46 + i * 15, y + 9 - 9 * o.rack.build, 11, 9 * o.rack.build); c.globalAlpha = 1; } } c.fillStyle = COL.mute; c.fillText(w('l.ore'), x, y + 23); c.fillStyle = 'rgba(255,255,255,.1)'; c.fillRect(x + 46, y + 17, 56, 6); c.fillStyle = COL.gold; c.fillRect(x + 46, y + 17, 56 * o.rack.ore, 6); }
    if (o.map && o.map.open > 0.01) { const u = o.map.open, mw = (W - 60) * u, mh = (H - 60) * u, x = (W - mw) / 2, y = (H - mh) / 2 - 6; c.fillStyle = 'rgba(8,16,30,.96)'; c.strokeStyle = COL.good; c.lineWidth = 1.2; rr(c, x, y, mw, mh, 8); c.fill(); c.stroke(); if (u > 0.95) { c.strokeStyle = 'rgba(140,170,210,.13)'; c.lineWidth = 1; for (let i = 1; i < 8; i++) { c.beginPath(); c.moveTo(x + mw * i / 8, y); c.lineTo(x + mw * i / 8, y + mh); c.stroke(); } for (let i = 1; i < 5; i++) { c.beginPath(); c.moveTo(x, y + mh * i / 5); c.lineTo(x + mw, y + mh * i / 5); c.stroke(); }
      c.fillStyle = COL.mute; c.font = '600 8px ' + F; c.fillText(w('l.map'), x + 9, y + 14); c.fillStyle = '#3d5d86'; c.beginPath(); c.arc(x + mw * 0.82, y + mh * 0.68, 16, 0, 7); c.fill();
      const sx = x + mw * 0.2, sy = y + mh * 0.7, px = x + mw * o.map.px, py = y + mh * o.map.py; let qx = sx, qy = sy;
      if (o.map.go >= 0) { c.strokeStyle = COL.good; c.setLineDash([3, 4]); c.beginPath(); c.moveTo(sx, sy); c.lineTo(px, py); c.stroke(); c.setLineDash([]); qx = lerp(sx, px, o.map.go * 0.8); qy = lerp(sy, py, o.map.go * 0.8); }
      c.fillStyle = COL.mine; c.fillRect(qx - 5, qy - 2.5, 10, 5); c.fillStyle = COL.foe; [[0.62, 0.22], [0.7, 0.5], [0.55, 0.75]].forEach(p => { c.beginPath(); c.arc(x + mw * p[0], y + mh * p[1], 2.5, 0, 7); c.fill(); });
      c.strokeStyle = '#fff'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(px - 8, py); c.lineTo(px + 8, py); c.moveTo(px, py - 8); c.lineTo(px, py + 8); c.stroke(); } }
    if (o.tune && o.tune.open > 0.01) { const tw = 170, x = W - tw * o.tune.open, y = 28, h = H - 70; c.fillStyle = 'rgba(14,22,36,.95)'; c.strokeStyle = 'rgba(140,170,210,.35)'; rr(c, x, y, tw + 12, h, 8); c.fill(); c.stroke(); c.fillStyle = COL.mute; c.font = '600 8px ' + F; c.fillText(w('l.tuning'), x + 12, y + 16);
      [[w('t.1'), o.tune.knob], [w('t.2'), 0.55], [w('t.3'), 0.4]].forEach((r, i) => { const ry = y + 34 + i * 30; c.fillStyle = '#c3cde0'; c.font = '9.5px ' + F; c.fillText(r[0], x + 12, ry); c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(x + 12, ry + 7, 140, 3); c.fillStyle = COL.good; c.fillRect(x + 12, ry + 7, 140 * r[1], 3); c.beginPath(); c.arc(x + 12 + 140 * r[1], ry + 8.5, 5, 0, 7); c.fill(); });
      const ry = y + 34 + 90; c.fillStyle = '#c3cde0'; c.fillText(w('t.4'), x + 12, ry + 4); c.fillStyle = o.tune.sw ? COL.good : 'rgba(255,255,255,.15)'; rr(c, x + 126, ry - 6, 26, 13, 6.5); c.fill(); c.fillStyle = '#06101c'; c.beginPath(); c.arc(x + (o.tune.sw ? 145.5 : 132.5), ry + 0.5, 4.5, 0, 7); c.fill(); }
    if (o.pause > 0.01) { c.fillStyle = 'rgba(2,5,12,' + 0.6 * o.pause + ')'; c.fillRect(0, 0, W, H); c.globalAlpha = o.pause; c.fillStyle = 'rgba(14,22,36,.96)'; c.strokeStyle = 'rgba(140,170,210,.4)'; rr(c, W / 2 - 70, H / 2 - 34, 140, 56, 9); c.fill(); c.stroke(); c.fillStyle = '#e6edf7'; c.font = '600 15px ' + F; c.textAlign = 'center'; c.fillText(w('l.paused'), W / 2, H / 2); c.textAlign = 'left'; c.globalAlpha = 1; }
    // the keys held now, and a word
    let x = 12; const y = H - 30, gcol = COL[SCRKEYSDEMO.tones[item ? item.tone : ''] || 'mine']; c.font = '600 11px ' + F;
    S.caps.filter(Boolean).forEach(k => { const cw = Math.max(20, c.measureText(k).width + 12); c.fillStyle = gcol; rr(c, x, y, cw, 20, 5); c.fill(); c.fillStyle = '#06101c'; c.textAlign = 'center'; c.fillText(k, x + cw / 2, y + 14); c.textAlign = 'left'; x += cw + 5; });
    if (S.note) { c.fillStyle = '#e6edf7'; c.font = '11px ' + F; c.fillText(S.note, x + (S.caps.length ? 4 : 0), y + 14); }
  };
  D.start('');
  return D;
}
