// THE OPENING'S STAGE (card space-game-amazing-opening; PLAY LANE ONLY, NOT FOR MAIN): one picture from the title to the briefing door, no cut.
// It owns the layers (painted by src/openart.js, a few per frame so nothing stalls), the camera and the clock; it draws onto a canvas it is handed. No Phaser here: src/walkopening.js puts the canvas on the screen and reads the keys.
//   TITLE   the sky drifts, the cruiser lies across the screen with her engines lit, her name is small at the top, four doors along the foot (OPENSTAGE.DOORS)
//   ZOOM    the camera goes to one lit viewport on her side until the room behind the glass is the whole screen (the room is already there in the window, drawn small)
//   INSIDE  the long strip: the airlock, the corridor, the ready room, the briefing door. The camera moves between BEATS (setBeat); the crew never move
//   OPENSTAGE.reset()  tick(dtMs)  draw(ctx)  startZoom(fast)  setBeat(id, fast)  settled()  hurry()  at(who) -> { x, y } on the screen  pickAt(x, y) -> a door's index or -1
const OPENSTAGE = {
  K: 1.5, OX: 320, vx: 0, L: {}, todo: null, st: null, // OX: the picture is this much wider than the 1280 frame on each side (a window wider than 16:9 shows it: src/fillwindow.js); vx: how much of that the window shows now
  DOORS: [{ id: 'campaign', name: 'scr.open.door.camp', sub: 'scr.open.door.camp.sub' }, { id: 'training', name: 'scr.open.door.train', sub: 'scr.open.door.train.sub' }, { id: 'single', name: 'scr.open.door.single', sub: 'scr.open.door.single.sub' }, { id: 'options', name: 'scr.open.door.opt', sub: 'scr.open.door.opt.sub' }],
  DOOR: { w: 232, h: 108, gap: 22, y: 584 },
  ZOOM: { dur: 6200, fast: 2600, end: 1.22 },             // ms of the push in; end: how much wider than the screen the viewport is when we are through it
  SHIPAT: { x: 104, y: 146 },                              // the cruiser's box on the title screen
  BEATS: { // where the camera goes for each beat: x (the screen's left edge in the strip), z (how near), cx cy (the point it nears), ms
    airlock: { x: 'camA', z: 1, cx: 640, cy: 360, ms: 600 },
    room: { x: 'camR', z: 1, cx: 640, cy: 360, oy: 46, ms: 7000 },  // oy: the picture is lifted this much, so the people's feet clear the talk's box at the foot
    seen: { x: 'camR', dx: 60, z: 1.08, cx: 900, cy: 400, oy: 46, ms: 1700 },
    comm: { x: 'camR', dx: 150, z: 1.32, cx: 678, cy: 300, oy: 20, ms: 1900 },
    order: { x: 'camR', z: 1, cx: 640, cy: 360, oy: 46, ms: 1900 },
    out: { x: 'camO', z: 1, cx: 640, cy: 400, ms: 3400, then: { z: 7.5, ms: 2300 },                 // (without the room: to the door, then into its light)
           room: { ms: 7000, span: { x: [0, 0.5], cx: [0, 0.5], cy: [0, 0.5], oy: [0, 0.5], z: [0, 0.5], d: [0.2, 1] } } } // THE ROOM BEYOND THE DOOR (src/openroom.js): ONE move: the camera comes in front of the door while it is already going in (d: the push through the door to the centre screen); span: the part of the move each number changes in
  }
};
OPENSTAGE.ease = p => { p = Math.max(0, Math.min(1, p)); return p * p * p * (p * (p * 6 - 15) + 10); };
OPENSTAGE.tf = (ctx, q, e, f) => { const K = OPENSTAGE.K; ctx.setTransform(K * q, 0, 0, K * q, K * (e + OPENSTAGE.OX), K * f); }; // the frame's units, drawn q times as big, moved by (e, f)
OPENSTAGE.wear = x => { if (typeof openCruiserOn === 'function' && openCruiserOn()) openCruiserPaint(x); }; // the cruiser worn in (src/opencruiser.js): depth and a working life, over her picture
OPENSTAGE.word = k => (typeof uiText === 'function' ? uiText(k) : k);
// ---------- the layers, built a step at a time ----------
OPENSTAGE.plan = () => {
  const S = OPENSTAGE, A = OPENART, I = A.INT, K = S.K, L = S.L, lay = (w, h, k, fn) => { const c = A.mk(w * k, h * k), x = c.getContext('2d'); x.scale(k, k); fn(x); return c; };
  const wallW = I.X1 - I.X0, wl = fn => x => { x.translate(-I.X0, 0); fn(x); };
  S.F0 = -S.OX - 40 + A.FF * I.camA; S.F1 = 1320 + S.OX + A.FF * (I.camO + 60); S.farW = 1320 + 2 * S.OX + 0.15 * (I.camO - I.camA + 400);
  return [
    () => { L.sky = lay(1280 + 2 * S.OX, 720, K, x => { x.translate(S.OX, 0); A.sky(x); }); L.st1 = lay(1024, 1024, K, x => A.stars(x, 260, 1, 0.8)); L.st2 = lay(1024, 1024, K, x => A.stars(x, 120, 4000, 1.25)); },
    () => { L.planet = lay(1500, 520, K, A.planet); },
    () => { L.ship = lay(A.SHIP.w, A.SHIP.h, K * 2, x => { A.ship(x); S.wear(x); }); },
    () => { L.shipBare = lay(A.SHIP.w, A.SHIP.h, K * 2, x => { A.ship(x, true); S.wear(x); }); },
    () => { L.far = lay(S.farW, 720, K, x => A.far(x, S.farW, 487 + S.OX + 20 + 0.15 * (I.camR - I.camA) + 40)); },
    () => { L.wall = lay(wallW, 720, K, wl(A.wall)); },
    () => { L.refl = A.floorRefl(L.wall, K); },
    () => { L.pools = lay(wallW, 720, 0.75, wl(A.pools)); L.haze = lay(wallW, 720, 0.75, wl(A.haze)); },
    () => { L.people = I.crew.map(w => A.person(w, K)); },
    () => { L.crew = lay(1560, 720, K, x => A.putCrew(x, L.people, I.camR - 140)); L.comm = A.commFace(K * 2); if (S.close()) L.haleAir = openPanelHaleLayer(L.people, K); },
    () => { L.fore = lay(S.F1 - S.F0, 720, 1, x => { x.translate(-S.F0, 0); x.filter = 'blur(1.6px)'; A.fore(x, S.F0, S.F1); }); },
    () => { const g = A.mk(256, 256), gx = g.getContext('2d'), gd = gx.createImageData(256, 256); for (let i = 0; i < gd.data.length; i += 4) { const v = 128 + (A.rnd(i * 0.37) - 0.5) * 255; gd.data[i] = gd.data[i + 1] = gd.data[i + 2] = v; gd.data[i + 3] = 255; } gx.putImageData(gd, 0, 0); L.grain = g;
      S.motes = Array.from({ length: 80 }, (_, i) => ({ x: A.rnd(i + 1) * (1280 + 2 * S.OX), y: 170 + A.rnd(i + 60) * 400, r: 0.6 + A.rnd(i + 90) * 1.3, s: 3 + A.rnd(i + 120) * 7, ph: A.rnd(i + 150) * 6.3, warm: A.rnd(i + 180) > 0.7 })); L.room = A.mk((1280 + 2 * S.OX) * K, 720 * K); L.ready = true; }
  ];
};
OPENSTAGE.build = n => { const S = OPENSTAGE; if (!S.todo) S.todo = S.plan(); for (let i = 0; i < (n || 1) && S.todo.length; i++) S.todo.shift()(); return !S.todo.length; };
OPENSTAGE.outReady = () => !!(OPENSTAGE.L.ship && OPENSTAGE.L.planet && OPENSTAGE.L.sky);

// ---------- the state ----------
OPENSTAGE.close = () => typeof airlockCloseOn === 'function' && typeof openPanelCam === 'function' && airlockCloseOn(); // the first shot is close on Hale at the airlock, and the ship speaks from a panel there (src/openpanel.js)
OPENSTAGE.reset = () => { const I = OPENART.INT; OPENSTAGE.lay = undefined; OPENSTAGE.st = { phase: 'title', t: 0, sel: 0, lit: OPENSTAGE.DOORS.map(() => 0), ui: 1, zt: 0, zdur: OPENSTAGE.ZOOM.dur, cam: { x: I.camA, z: 1, cx: 640, cy: 360, oy: 0, d: 0 }, mv: null, beat: 'airlock', comm: 0, commOn: false, bloom: 0, dark: 0, roomAt: -1 };
  if (OPENSTAGE.close()) { const s = OPENSTAGE.st; Object.assign(s.cam, openPanelCam()); s.close = true; s.ship = 0; s.shipOn = false; } // (the room behind the window's glass is already that shot: the camera comes through onto Hale)
  return OPENSTAGE.st; };
OPENSTAGE.startZoom = fast => { const s = OPENSTAGE.st || OPENSTAGE.reset(); if (s.phase !== 'title') return; s.phase = 'zoom'; s.zt = 0; s.zdur = fast ? OPENSTAGE.ZOOM.fast : OPENSTAGE.ZOOM.dur; };
OPENSTAGE.roomOn = () => typeof openRoomOn === 'function' && typeof openRoomDraw === 'function' && openRoomOn(); // the room beyond the briefing door (src/openroom.js)
OPENSTAGE.target = (id) => { const B = OPENSTAGE.BEATS[id], I = OPENART.INT; if (!B) return null; if (id === 'airlock' && OPENSTAGE.close()) return Object.assign(openPanelCam(), { ms: B.ms, then: null }); const T = { x: I[B.x] + (B.dx || 0), z: B.z, cx: B.cx, cy: B.cy, oy: B.oy || 0, ms: B.ms, then: B.then || null }; const R = B.room && OPENSTAGE.roomOn() ? Object.assign(T, { ms: B.room.ms, span: B.room.span, d: 1, then: null }) : T; return typeof open13Target === 'function' ? open13Target(id, R) : R; }; // (the opening of 13 Dec, src/open13.js: the move to the ready room's frame is a pull-back from the first shot)
OPENSTAGE.setBeat = (id, fast) => {
  const s = OPENSTAGE.st, T = OPENSTAGE.target(id); if (!s || !T) return false;
  s.beat = id; s.mv = { from: Object.assign({}, s.cam), to: T, t: 0, ms: fast ? Math.min(T.ms, 900) : T.ms, then: T.then ? Object.assign({ x: T.x, cx: T.cx, cy: T.cy, oy: 0 }, T.then, fast ? { ms: 900 } : {}) : null, last: !T.then, span: T.span || null };
  if (id === 'comm') s.commOn = true;
  return true;
};
OPENSTAGE.cut = () => { // Esc: the shot is over at once: the camera is where it ends (the briefing door, in its light), with nothing left to move; the pictures not painted yet are painted now
  const S = OPENSTAGE, s = S.st || S.reset(), T = S.target('out'); let n = 0; while (!S.build(4) && n++ < 200) { /* (all of them) */ }
  s.phase = 'in'; s.ui = 0; s.beat = 'out'; s.mv = null; s.shipOn = false; s.ship = 0; s.commOn = true; s.comm = 1; s.bloom = T && T.d != null ? 0 : 1; // (with the room the shot ends ON the centre screen: there is no light to be in)
  if (T) { const E = Object.assign({ x: T.x, z: T.z, cx: T.cx, cy: T.cy, oy: T.oy, d: T.d }, T.then || {}); ['x', 'z', 'cx', 'cy', 'oy', 'd'].forEach(k => { if (E[k] != null && isFinite(E[k])) s.cam[k] = E[k]; }); }
  return s;
};
OPENSTAGE.settled = () => { const s = OPENSTAGE.st; return !!s && s.phase === 'in' && !s.mv; };
OPENSTAGE.hurry = () => { const s = OPENSTAGE.st; if (!s) return; if (s.phase === 'zoom') s.zdur = Math.min(s.zdur, s.zt + 900); else if (s.mv && s.mv.span) { if (!s.mv.hurried) s.mv = { from: Object.assign({}, s.cam), to: s.mv.to, t: 0, ms: Math.min(1100, Math.max(300, s.mv.ms - s.mv.t)), then: null, last: true, span: null, hurried: true }; } // (the long move into the room: it goes on from where the camera is, quicker, with no jump)
  else if (s.mv) s.mv.ms = Math.min(s.mv.ms, s.mv.t + 500); };
OPENSTAGE.tick = dt => {
  const S = OPENSTAGE, s = S.st; if (!s) return; dt = Math.max(0, Math.min(100, +dt || 0)); s.t += dt;
  for (let i = 0; i < S.DOORS.length; i++) s.lit[i] = (s.lit[i] || 0) + ((s.phase === 'title' && i === s.sel ? 1 : 0) - (s.lit[i] || 0)) * Math.min(1, dt / 110);
  s.ui += ((s.phase === 'title' ? 1 : 0) - s.ui) * Math.min(1, dt / 260);
  if (s.phase === 'zoom') { s.zt += dt; if (s.zt >= s.zdur && S.L.ready) { s.phase = 'in'; s.mv = null; } }
  if (s.phase === 'in' && s.mv) { const m = s.mv; m.t += dt; const p = m.t / m.ms, e = S.ease(p), a = m.from, b = m.to; ['x', 'z', 'cx', 'cy', 'oy', 'd'].forEach(k => { if (b[k] != null) { const sp = m.span && m.span[k], f = +a[k] || 0; s.cam[k] = f + (b[k] - f) * (sp ? S.ease((p - sp[0]) / (sp[1] - sp[0])) : e); } });
    if (!m.last) s.bloom = 0; else if (s.beat === 'out') s.bloom = b.d != null ? 0 : Math.max(0, Math.min(1, (m.t / m.ms - 0.25) / 0.7));
    if (m.t >= m.ms) { if (b.snap) Object.assign(s.cam, b.snap); if (m.then) { s.mv = { from: Object.assign({}, s.cam), to: m.then, t: 0, ms: m.then.ms, then: null, last: true }; } else s.mv = null; } }
  s.comm += ((s.commOn ? 1 : 0) - s.comm) * Math.min(1, dt / 420);
  if (s.close) openPanelTick(s, dt);
};
// where someone is on the screen now (the head), for a talk box
OPENSTAGE.at = who => {
  const S = OPENSTAGE, s = S.st, A = OPENART, I = A.INT; if (!s || s.phase !== 'in') return { x: 640, y: 130 };
  const c = s.cam, zf = p => ({ x: c.cx + c.z * (p.x - c.cx), y: c.cy + c.z * (p.y - c.cy) - (c.oy || 0) });
  if (who === 'arjun') return zf({ x: I.comm.x + I.comm.w / 2 - A.FW * c.x, y: I.comm.y + I.comm.h / 2 });
  if (who === 'ship' && s.close && s.beat === 'airlock') return openPanelAt(c); // the ship speaks from the panel by the airlock (src/openpanel.js): the talk box's tail goes to it
  if (who === 'hale' && s.close && openPanelWho(s) === 'air') { const q = zf({ x: openPanelHaleX() - c.x, y: A.FEET - A.TALL * 0.9 }); return { x: q.x, y: Math.max(q.y, 532) }; }
  const p = I.crew.find(q => q.id === who); if (p) { const q = zf({ x: p.x - c.x, y: A.FEET - A.TALL * 0.9 }); return { x: q.x, y: Math.max(q.y, 532) }; } // (never far above the talk's box: its tail is a short mark under the speaker, not a line across them)
  return { x: 640, y: 130 };
};
OPENSTAGE.doorRect = i => { const D = OPENSTAGE.DOOR, n = OPENSTAGE.DOORS.length, x0 = (1280 - (n * D.w + (n - 1) * D.gap)) / 2; return { x: x0 + i * (D.w + D.gap), y: D.y, w: D.w, h: D.h }; };
OPENSTAGE.pickAt = (x, y) => { for (let i = 0; i < OPENSTAGE.DOORS.length; i++) { const r = OPENSTAGE.doorRect(i); if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return i; } return -1; };

// ---------- drawing ----------
// the room beyond the briefing door (src/openroom.js): what it is seen with at camera x, the board's tiles for its screen, and where that screen's glass is on the frame now (null without the room)
OPENSTAGE.roomView = x => { const A = OPENART, I = A.INT, s = OPENSTAGE.st, mid = I.door.x + I.door.w / 2; return openRoomView(s.cam, mid - A.FW * (x == null ? s.cam.x : x), mid - A.FW * I.camO); };
OPENSTAGE.roomLay = () => { const S = OPENSTAGE; if (S.lay === undefined) { try { S.lay = typeof bscrLayout === 'function' ? bscrLayout(typeof campProgressLoad === 'function' ? campProgressLoad() : {}) : null; } catch (e) { S.lay = null; } } return S.lay; };
OPENSTAGE.screenRect = () => { const S = OPENSTAGE, s = S.st; return s && s.phase === 'in' && S.roomOn() ? openRoomScreenRect(S.roomView()) : null; };
OPENSTAGE.roomEnd = (ctx, VL, VW) => { const L = OPENSTAGE.L; ctx.save(); ctx.globalAlpha = 0.05; ctx.globalCompositeOperation = 'overlay'; ctx.fillStyle = ctx.createPattern(L.grain, 'repeat'); ctx.fillRect(VL, 0, VW, 720); ctx.restore(); }; // (the grain, as the corridor has it)
// the inside, as the camera sees it now, onto a 1280K by 720K canvas
OPENSTAGE.drawRoom = (ctx, o) => {
  const S = OPENSTAGE, A = OPENART, I = A.INT, K = S.K, L = S.L, s = S.st, c = s.cam, t = s.t / 1000, x = c.x + (c.z < 1.02 && !s.mv && !(c.d > 0) ? Math.sin(t * 0.2) * 8 : 0), wx = I.X0 - A.FW * x, wallW = I.X1 - I.X0;
  const VL = -S.OX, VW = 1280 + 2 * S.OX;
  const RV = S.roomOn() ? S.roomView(x) : null, deep = !!RV && openRoomDeep(RV), Z = RV && c.d > 0 ? 1 / Math.max(RV.cc, OPENROOM.near) : c.z; // the room beyond the briefing door (src/openroom.js): Z is the door wall's scale as the camera nears it; deep: the camera is through the door
  if (deep) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#02060a'; ctx.fillRect(0, 0, VW * K, 720 * K); S.tf(ctx, 1, 0, 0); openRoomDraw(ctx, RV, t, S.roomLay(), { x: VL, w: VW }); S.roomEnd(ctx, VL, VW); return; }
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#02060a'; ctx.fillRect(0, 0, VW * K, 720 * K);
  S.tf(ctx, Z, c.cx - Z * c.cx, c.cy - Z * c.cy - (c.oy || 0));
  ctx.drawImage(L.far, VL - 20 - 0.15 * (x - I.camA), 0, S.farW, 720);
  if (typeof openHookWindow === 'function') openHookWindow(ctx, s, x, t); // THE HOOK (src/openhook.js): the two escorts come alongside, seen through the corridor's window
  ctx.drawImage(L.wall, wx, 0, wallW, 720);
  if (RV && RV.X0 > VL - 200 && RV.X0 < VL + VW + 200) { S.tf(ctx, 1, 0, 0); openRoomDraw(ctx, RV, t, S.roomLay(), { x: VL, w: VW }); S.tf(ctx, Z, c.cx - Z * c.cx, c.cy - Z * c.cy - (c.oy || 0)); } // the briefing room, seen through its door
  const g = ctx.createLinearGradient(0, A.WALLB, 0, 720); g.addColorStop(0, '#0e2a35'); g.addColorStop(0.4, '#081a22'); g.addColorStop(1, '#02070a'); ctx.fillStyle = g; ctx.fillRect(VL, A.WALLB, VW, 720 - A.WALLB + 80);
  ctx.drawImage(L.refl, wx, A.WALLB, wallW, 720 - A.WALLB);
  ctx.lineWidth = 1.6; const x0 = Math.floor((A.FW * x - 1300) / 150) * 150; for (let X = x0; X < x0 + 4000; X += 150) { const b = X - A.FW * x, f = 640 + (b - 640) * 2.5; ctx.strokeStyle = 'rgba(0,4,8,0.6)'; ctx.beginPath(); ctx.moveTo(b, A.WALLB); ctx.lineTo(f, 720); ctx.stroke(); ctx.strokeStyle = 'rgba(120,230,225,0.05)'; ctx.beginPath(); ctx.moveTo(b + 2, A.WALLB); ctx.lineTo(f + 5, 720); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(0,4,8,0.6)'; [572, 598, 640, 700].forEach(y => { ctx.beginPath(); ctx.moveTo(VL, y); ctx.lineTo(VL + VW, y); ctx.stroke(); });
  ctx.drawImage(L.pools, wx, 0, wallW, 720);
  if (typeof openHookWall === 'function') openHookWall(ctx, s, x, t); // THE HOOK (src/openhook.js): Pim's poster on the lockers
  if (s.comm > 0.01) { const m = I.comm, mx = m.x - A.FW * x, fl = s.comm < 0.9 ? (0.6 + 0.4 * Math.sin(t * 60)) : (0.96 + 0.04 * Math.sin(t * 23)); ctx.save(); ctx.globalAlpha = s.comm * fl; ctx.drawImage(L.comm, mx, m.y, m.w, m.h); ctx.restore(); A.glow(ctx, mx + m.w / 2, m.y + m.h / 2, 240, 170, '#2ad6c8', 0.3 * s.comm); A.glow(ctx, mx + m.w / 2, A.WALLB + 40, 200, 34, '#2ad6c8', 0.25 * s.comm); }
  if (s.close) openPanelDraw(ctx, x, s.ship, t); // the comm panel by the airlock: dark until the ship speaks (src/openpanel.js)
  ctx.drawImage(L.haze, wx, 0, wallW, 720);
  const air = !!s.close && openPanelWho(s, x) === 'air'; // the first shot: Hale alone at the airlock; the ready room's people are not drawn until the camera is well down the corridor
  if (air) { if (L.haleAir) ctx.drawImage(L.haleAir, openPanelHaleX() - L.haleAir.uw / 2 - x, 0, L.haleAir.uw, 720); }
  const cw = L.crew.uw || 1560, cxs = (L.crew.ox != null ? L.crew.ox : I.camR - 140) - x; if (!air && cxs < 1300 + S.OX && cxs > -cw - 20 - S.OX) ctx.drawImage(L.crew, cxs, 0, cw, 720); // (ox, uw: a layer of another scene's people says where it starts in the strip and how wide it is, src/corrscenedraw.js; the opening's own has neither)
  ctx.save(); ctx.globalAlpha = 0.18; ctx.drawImage(L.haze, wx, 0, wallW, 720); ctx.restore(); // (most of the air is behind the people, a little in front: they stand out of it)
  S.drawTag(ctx, x);
  ctx.drawImage(L.fore, S.F0 - A.FF * x, 0, S.F1 - S.F0, 720);
  S.tf(ctx, 1, 0, 0);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; S.motes.forEach(m => { const mxx = (((m.x + t * m.s - x * 1.3) % VW) + VW) % VW + VL, y = m.y + Math.sin(t * 0.3 + m.ph) * 9; ctx.globalAlpha = (0.16 + 0.2 * (0.5 + 0.5 * Math.sin(t * 0.7 + m.ph))) * Math.max(0, 1 - (c.d || 0) / 0.38); ctx.fillStyle = m.warm ? '#ffcf8a' : '#aef6ee'; ctx.beginPath(); ctx.arc(mxx, y, m.r, 0, 7); ctx.fill(); }); ctx.restore();
  { const d = I.door, dx0 = d.x + d.w / 2 - A.FW * x; if (dx0 > VL - 300 && dx0 < VL + VW + 300) { S.tf(ctx, Z, c.cx - Z * c.cx, c.cy - Z * c.cy - (c.oy || 0)); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = '#ffd9a0'; for (let i = 0; i < 54; i++) { const u = A.rnd(i + 700), y = 250 + ((A.rnd(i + 730) * 430 + t * (4 + A.rnd(i + 760) * 9)) % 430), sp = 60 + (y - 250) * 0.42, px = dx0 + (u - 0.5) * 2 * sp + Math.sin(t * 0.5 + i) * 7; ctx.globalAlpha = (0.22 + 0.4 * (0.5 + 0.5 * Math.sin(t * 1.1 + i * 1.7))) * (1 - Math.abs(u - 0.5) * 1.3); ctx.beginPath(); ctx.arc(px, y, 0.7 + A.rnd(i + 790) * 1.5, 0, 7); ctx.fill(); } ctx.restore(); S.tf(ctx, 1, 0, 0); } } // dust turning in the briefing door's light
  const v = ctx.createRadialGradient(640, 350, 300, 640, 360, 800); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,2,5,0.72)'); ctx.fillStyle = v; ctx.fillRect(VL, 0, VW, 720);
  if (s.bloom > 0.001) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(1, s.bloom * 1.15); const b = ctx.createRadialGradient(640, 400, 40, 640, 400, 900); b.addColorStop(0, '#fff6e0'); b.addColorStop(0.5, '#ffc070'); b.addColorStop(1, '#a85a20'); ctx.fillStyle = b; ctx.fillRect(VL, 0, VW, 720); ctx.restore(); }
  if (s.dark > 0.001) { ctx.save(); ctx.globalAlpha = s.dark; const d = ctx.createRadialGradient(640, 360, 100, 640, 360, 900); d.addColorStop(0, '#0b2530'); d.addColorStop(1, '#02070b'); ctx.fillStyle = d; ctx.fillRect(VL, 0, VW, 720); ctx.restore(); }
  ctx.save(); ctx.globalAlpha = 0.05; ctx.globalCompositeOperation = 'overlay'; ctx.fillStyle = ctx.createPattern(L.grain, 'repeat'); ctx.fillRect(VL, 0, VW, 720); ctx.restore();
};
// who the man at the left is: the player. A small plate over Hale while the camera is in the ready room (the frame's units, under the room's own zoom)
OPENSTAGE.drawTag = (ctx, x) => {
  const S = OPENSTAGE, A = OPENART, s = S.st, on = s.phase === 'in' && ['room', 'poster', 'seen', 'order'].indexOf(s.beat) >= 0 && (!s.mv || s.beat !== 'room' || s.mv.t / s.mv.ms > 0.8);
  s.tag = (s.tag || 0) + ((on ? 1 : 0) - (s.tag || 0)) * 0.08; if (s.tag < 0.02) return;
  const h = A.INT.crew[0], px = h.x - x, py = A.FEET - A.TALL - 30, word = S.word(typeof haleWord === 'function' ? haleWord('scr.open.hale') : 'scr.open.hale'); // (ADMIRAL HALE with CAMP.flags.admiral on: src/halerank.js)
  ctx.save(); ctx.globalAlpha = s.tag; ctx.font = '700 12px ui-monospace,Menlo,monospace'; const w = ctx.measureText(word).width + 2 * word.length + 26;
  A.rr(ctx, px - w / 2, py - 13, w, 26, 5); ctx.fillStyle = 'rgba(3,10,16,0.88)'; ctx.fill(); ctx.strokeStyle = '#ffb454'; ctx.lineWidth = 1.5; ctx.stroke(); ctx.fillStyle = '#ffb454'; ctx.beginPath(); ctx.moveTo(px - 6, py + 13); ctx.lineTo(px + 6, py + 13); ctx.lineTo(px, py + 21); ctx.fill();
  A.text(ctx, word, px, py + 1, '700 12px ui-monospace,Menlo,monospace', '#ffe2b0', 2); ctx.restore();
};
// one door of the title: shut and teal, or (lit) open with the warm light behind it
OPENSTAGE.drawDoor = (ctx, i, lit, a) => {
  const S = OPENSTAGE, A = OPENART, r = S.doorRect(i), d = S.DOORS[i], open = S.ease(lit) * (r.w / 2 - 30), ix = r.x + 8, iy = r.y + 8, iw = r.w - 16, ih = r.h - 16;
  ctx.save(); ctx.globalAlpha = a;
  if (lit > 0.02) A.glow(ctx, r.x + r.w / 2, r.y + r.h + 8, 190, 40, '#ff9a3a', 0.5 * lit * a);
  A.rr(ctx, r.x, r.y, r.w, r.h, 13); ctx.fillStyle = 'rgba(26,74,88,0.94)'; ctx.fill(); ctx.fillStyle = 'rgba(190,255,248,0.35)'; ctx.fillRect(r.x + 12, r.y + 1, r.w - 24, 2);
  ctx.fillStyle = lit > 0.5 ? '#ffc46a' : '#35d8cc'; ctx.fillRect(r.x + r.w * 0.3, r.y + 3.5, r.w * 0.4, 2.5);
  A.rr(ctx, ix, iy, iw, ih, 8); ctx.fillStyle = '#040c11'; ctx.fill(); ctx.save(); ctx.clip();
  if (open > 0.5) { const g = ctx.createLinearGradient(0, iy, 0, iy + ih); g.addColorStop(0, '#ffd690'); g.addColorStop(0.55, '#f7a244'); g.addColorStop(1, '#9a4c18'); ctx.fillStyle = g; ctx.fillRect(ix, iy, iw, ih); A.glow(ctx, r.x + r.w / 2, iy + ih * 0.4, 120, 70, '#fff4d6', 0.8); }
  [-1, 1].forEach(sd => { const lx = sd < 0 ? ix - open : r.x + r.w / 2 + open, g = ctx.createLinearGradient(lx, 0, lx + iw / 2, 0); g.addColorStop(0, sd < 0 ? '#1b4856' : '#245c6c'); g.addColorStop(1, sd < 0 ? '#245c6c' : '#163c48'); ctx.fillStyle = g; ctx.fillRect(lx, iy, iw / 2, ih); ctx.fillStyle = 'rgba(0,6,12,0.5)'; ctx.fillRect(sd < 0 ? lx + iw / 2 - 2 : lx, iy, 2, ih); ctx.fillStyle = 'rgba(190,255,250,0.1)'; ctx.fillRect(lx, iy, iw / 2, 2); });
  ctx.restore();
  const name = d.upper ? String(S.word(d.name)).toUpperCase() : S.word(d.name), sub = S.word(d.sub), dk = lit > 0.5;
  A.text(ctx, name, r.x + r.w / 2, r.y + r.h * 0.43, '700 ' + (name.length > 10 ? 16 : 19) + 'px ui-monospace,Menlo,monospace', dk ? '#2a1202' : '#d8f6ff', name.length > 10 ? 2 : 3);
  A.text(ctx, sub, r.x + r.w / 2, r.y + r.h * 0.7, '500 11.5px system-ui,-apple-system,Segoe UI,sans-serif', dk ? 'rgba(52,22,4,0.9)' : 'rgba(159,189,209,0.9)');
  ctx.restore();
};
// the outside: the title's picture, and the same picture as the camera goes in (zp 0 to 1)
OPENSTAGE.drawOut = (ctx, zp) => {
  const S = OPENSTAGE, A = OPENART, K = S.K, L = S.L, s = S.st, t = s.t / 1000, SH = A.SHIP, w = SH.win, P = S.SHIPAT;
  const VL = -S.OX, VW = 1280 + 2 * S.OX, zEnd = S.ZOOM.end * (1280 + 2 * Math.max(0, Math.min(S.OX, S.vx))) / w.w, z = Math.exp(Math.log(zEnd) * S.ease(zp)), ce = S.ease(Math.min(1, zp * 2.4)), bob = Math.sin(t * 0.45) * 5 * (1 - Math.min(1, zp * 4));
  const Wc = { x: P.x + w.x + w.w / 2, y: P.y + w.y + w.h / 2 }, C = { x: Wc.x + (640 - Wc.x) * ce, y: Wc.y + (360 - Wc.y) * ce };
  const about = k => { const q = Math.pow(z, k); S.tf(ctx, q, C.x - q * C.x, C.y - q * C.y); }, ship = () => S.tf(ctx, z, C.x - z * Wc.x + z * P.x, C.y - z * Wc.y + z * (P.y + bob));
  S.tf(ctx, 1, 0, 0); ctx.fillStyle = '#02040b'; ctx.fillRect(VL, 0, VW, 720);
  about(0.05); ctx.drawImage(L.sky, VL, 0, VW, 720);
  [[L.st1, 2.2, 0.5, 0.08], [L.st2, 5.5, 1.3, 0.14]].forEach(([c, vx, vy, k]) => { about(k); const ox = ((t * vx) % 1024 + 1024) % 1024, oy = ((t * vy) % 1024 + 1024) % 1024; for (let i = -1; i < 3; i++) for (let j = -1; j < 1; j++) ctx.drawImage(c, i * 1024 - ox, j * 1024 + oy, 1024, 1024); });
  about(0.22); [[26, 168, 0.9, 1, 0], [19, 226, 0.65, 1, 520], [15, 468, 0.55, -1, 900]].forEach(([v, y, k, dir, off], i) => { const span = VW + 500, u = ((t * v + off) % span + span) % span, x = dir > 0 ? VL - 250 + u : VL + VW + 250 - u; A.craft(ctx, x, y + Math.sin(t * 0.3 + i) * 6, k, dir, 0.85 * Math.max(0, 1 - zp * 3)); }); // a patrol far off: two out, one home
  about(0.3); ctx.drawImage(L.planet, -580 - t * 0.6, 330, 1500, 520);
  // the cruiser
  ship();
  const near = L.shipBare ? Math.max(0, Math.min(1, (z - 1.4) / 1.6)) : 0; // near her, the seams baked into her picture give way to thin drawn ones
  if (near < 1) ctx.drawImage(L.ship, 0, 0, SH.w, SH.h); if (near > 0) { ctx.save(); ctx.globalAlpha = near; ctx.drawImage(L.shipBare, 0, 0, SH.w, SH.h); ctx.restore(); A.shipSeams(ctx, 1.2 / Math.pow(z, 0.8), near); }
  A.shipBurn(ctx, t); if (typeof openCruiserOn === 'function' && openCruiserOn()) openCruiserLights(ctx, t);
  if (z > 2) A.shipNear(ctx, Math.min(1, (z - 2) / 3));
  const cover = z * w.w / 1280; // how much of the screen's width the viewport is
  { const lg = ctx.createLinearGradient(0, w.y, 0, w.y + w.h); lg.addColorStop(0, '#d9fffa'); lg.addColorStop(1, '#58d8cc'); ctx.fillStyle = lg; A.rr(ctx, w.x, w.y, w.w, w.h, w.r); ctx.fill(); }
  const roomA = Math.max(0, Math.min(1, (z - 1.3) / 1.5));
  if (L.ready && roomA > 0) { ctx.save(); A.rr(ctx, w.x, w.y, w.w, w.h, w.r); ctx.clip(); ctx.globalAlpha = roomA; if (cover < 1) ctx.drawImage(L.room, S.OX * K, 0, 1280 * K, 720 * K, w.x, w.y, w.w, w.h); else { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(L.room, 0, 0); } ctx.restore(); }
  ship();
  A.shipWindow(ctx, Math.max(0, Math.min(1, 1 - (cover - 0.12) / 0.6)) * roomA);
  if (zp < 0.2) A.glow(ctx, w.x + w.w / 2, w.y + w.h / 2, 34, 22, '#9ff3ea', 0.55 * (1 - zp * 5) * (0.75 + 0.25 * Math.sin(t * 2.2)));
  S.tf(ctx, 1, 0, 0);
  const v = ctx.createRadialGradient(640, 350, 340, 640, 360, 860); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,2,6,' + (0.6 * (1 - Math.min(1, cover))) + ')'); ctx.fillStyle = v; ctx.fillRect(VL, 0, VW, 720);
  { const b = Math.max(0, 1 - Math.abs(cover - 0.95) / 0.5); if (b > 0.01) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.6 * b * b; const bg = ctx.createRadialGradient(640, 360, 20, 640, 360, 760); bg.addColorStop(0, '#f2fffd'); bg.addColorStop(0.45, '#6fe6dc'); bg.addColorStop(1, 'rgba(20,90,100,0)'); ctx.fillStyle = bg; ctx.fillRect(VL, 0, VW, 720); ctx.restore(); } } // the light of the room blooms as we go through the glass
  // the name, small, at the top; the four doors along the foot (the picture is darker under them)
  const a = s.ui; if (a > 0.01) { ctx.save(); ctx.globalAlpha = a; const sh = ctx.createLinearGradient(0, 480, 0, 720); sh.addColorStop(0, 'rgba(2,5,11,0)'); sh.addColorStop(0.4, 'rgba(2,5,11,0.7)'); sh.addColorStop(1, 'rgba(2,5,11,0.88)'); ctx.fillStyle = sh; ctx.fillRect(VL, 480, VW, 240);
    ctx.fillStyle = 'rgba(56,225,255,0.6)'; ctx.fillRect(440, 24, 400, 1.5); ctx.fillRect(440, 92, 400, 1.5); ctx.fillStyle = '#ffb454'; ctx.fillRect(440, 23.5, 22, 2.5); ctx.fillRect(818, 91.5, 22, 2.5);
    ctx.shadowColor = '#38e1ff'; ctx.shadowBlur = 14 * K; A.text(ctx, S.word('scr.title.name').split('').join(' '), 640, 52, '600 30px ui-monospace,Menlo,monospace', '#9fefff', 5); ctx.shadowBlur = 0;
    A.text(ctx, S.word('scr.title.lab').toUpperCase(), 640, 78, '600 11.5px ui-monospace,Menlo,monospace', '#ffb454', 3);
    A.text(ctx, S.word('scr.open.door.hint'), 640, 562, '600 12.5px system-ui,-apple-system,Segoe UI,sans-serif', '#cfe6f4', 1.5); ctx.restore();
    for (let i = 0; i < S.DOORS.length; i++) S.drawDoor(ctx, i, s.lit[i], a); }
};
OPENSTAGE.draw = ctx => {
  const S = OPENSTAGE, s = S.st, L = S.L; if (!s) return;
  if (s.phase === 'in') { if (L.ready) S.drawRoom(ctx); return; }
  if (!S.outReady()) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#02040b'; ctx.fillRect(0, 0, (1280 + 2 * S.OX) * S.K, 720 * S.K); return; }
  const zp = s.phase === 'zoom' ? Math.min(1, s.zt / s.zdur) : 0;
  if (L.ready && (s.phase === 'zoom' || s.roomAt < 0)) { S.drawRoom(L.room.getContext('2d')); s.roomAt = s.t; } // the room behind the glass: once for the title, live while the camera goes in
  S.drawOut(ctx, zp);
};
