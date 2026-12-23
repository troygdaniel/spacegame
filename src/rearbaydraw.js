// ---------- Launch and docking from the rear, played in the flight's own scene (card space-game-rear-dock-topdown; the clocks and paths are src/rearbay.js) ----------
// The flight scene (src/campaignscene.js) stays what it is: its camera, its stars, its ships, its 3D look. For a few seconds its mode is 'bay': the sim is not stepped, and this file puts the three pilots' fighters where the
// timeline says (they are the sim's own units, so at the end the sim goes on from exactly where they are), turns the cruiser's top see-through (her sprite's alpha: the fighters are drawn UNDER her, so they show through) over a
// hangar drawn beneath the fighters (the floor, the pads, the clamps, the stern door, the lights, and for the docking the guide lights astern), and drives the camera by its own hand, easing in from, and back to, the flight's own view.
//   rbayStart(scene, form, done)   begins 'long' | 'short' (the launch, as the flight starts) or 'dock' (the way home after a win); done() runs when the docking is over or skipped (the launch just goes on as the flight). false: not played (the caller does the old thing)
//   rbayFrame(scene, ms)           once a frame, before the ships' pass: the clock, the pilots' places, the words and the sounds
//   rbayPost(scene)                once a frame after the camera zoom's own pass (the scene's postupdate): the camera, the cruiser's top, the hangar
//   rbayKey(scene, e)              a key during the scene: Enter, Space or Escape skips; true when it was used
// HE LAUNCHES BY HIS OWN KEY (Troy, 18 Dec 2026; src/campkeylaunch.js, CAMP.flags.keylaunch, ?keylaunch=0): a launch ('long', 'short') starts HELD on its first frame (B.hold): deck control's flight status check
// shows in the caption a line at a time, then the prompt "UP ARROW  undock"; the thrust key lets the clock run (rbayGo), and only then do Enter, Space, Escape or a click skip. The way home ('dock') is not held.
//   rbayEnd(scene)                 gives everything back (the camera follows the cruiser again, the page HUD comes up, the fighters are the sim's)
const RBAY = { keys: ['Enter', 'NumpadEnter', 'Space', 'Escape'], seam: 0.7, hull: [[.5, 0], [.44, .029], [.3, .086], [.05, .149], [-.25, .168], [-.42, .139], [-.5, .086], [-.5, 0]], color: { floor: 0x0d1d30, hold: 0x07101c, rim: 0x2fb4ff, amber: 0xffb454, ok: 0x6bff9a, leaf: 0x6a8cb8, ring: 0xcfe6ff } };
function rbayPilots(scene) { // the three pilots' fighters in their slots: the flown one first (it leaves first, it lands last), then the others by their ids
  const C = scene.camp, fl = C.ships.filter(u => u.team === 'earth' && u.kind === 'fighter' && u.hp > 0 && !u.docked), hid = C.cockpit ? C.cockpit.id : null;
  fl.sort((a, b) => (a.id === hid ? -1 : b.id === hid ? 1 : String(a.id).localeCompare(String(b.id), undefined, { numeric: true })));
  return fl.slice(0, 3).map((u, i) => ({ u, id: u.id, slot: i }));
}
function rbayFrameOf(c, L, x, y) { const cs = Math.cos(c.rot), sn = Math.sin(c.rot); return { x: c.x + (x * cs - y * sn) * L, y: c.y + (x * sn + y * cs) * L }; } // a point in her frame (L from her middle, her nose +x) in the world
function rbayStart(scene, form, done) {
  try {
    if (!scene || !scene.camp || !scene.cameras || !scene.add || typeof rearBayOn !== 'function' || !rearBayOn()) return false;
    const C = scene.camp, c = C.carrier, sp = scene.sp && c ? scene.sp[c.id] : null; if (!c || !(c.hp > 0) || !sp) return false;
    const pilots = rbayPilots(scene); if (!pilots.length) return false;
    const cam = scene.cameras.main, L = typeof look3dLen === 'function' ? look3dLen() : 98, own = { x: (typeof camzoomSX === 'function' ? camzoomSX(cam) : cam.scrollX) + W / 2, y: (typeof camzoomSY === 'function' ? camzoomSY(cam) : cam.scrollY) + H / 2, z: cam.zoom > 0 ? cam.zoom : 1 };
    scene.mode = 'bay';
    const B = scene.bay = { form, t: 0, L, pilots, done, cam0: own, g: scene.add.graphics().setDepth(3.8), said: {}, cued: {}, over: false, f: null, tw: 0, txt: null, tower: null, band: null, fade: false };
    c.vx = 0; c.vy = 0; pilots.forEach(p => { p.u.order = p.u.order || { type: 'guard', at: { kind: 'carrier' } }; });
    scene.bayPlay = { alt: {}, t: 0, fit: {} }; scene.dockSharpHold = false;
    B.hidden = (scene.children && scene.children.list ? scene.children.list : []).filter(o => o && o.type === 'ParticleEmitter' && o.visible); B.hidden.forEach(o => o.setVisible(false)); // (the puffs and sparks of the flight are not part of this picture: at this zoom each is a grey disc)
    const R = scene.pageHud && scene.pageHud.root; if (R && R.style) { R.style.transition = ''; R.style.opacity = '0'; }  // the page HUD (DOM) stays clear until the flight is the player's
    B.band = scene.add.rectangle(W / 2, H - 120, 760, 64, 0x02060d, 1).setScrollFactor(0).setDepth(59).setAlpha(0);
    B.tower = scene.add.text(W / 2, H - 142, '', uiFont(12, '#ffb454', { stroke: '#02060d', strokeThickness: 3 })).setOrigin(0.5).setScrollFactor(0).setDepth(60).setAlpha(0);
    B.txt = scene.add.text(W / 2, H - 114, '', uiFont(22, '#e8f6ff', { align: 'center', wordWrap: { width: 720 }, stroke: '#02060d', strokeThickness: 4 })).setOrigin(0.5).setScrollFactor(0).setDepth(60).setAlpha(0);
    B.hint = scene.add.text(W - 24, H - 22, uiText('walkin.launch.skip'), uiFont(14, '#5b7a92')).setOrigin(1, 1).setScrollFactor(0).setDepth(60);
    B.post = () => rbayPost(scene); scene.events.on('postupdate', B.post);                                // after the zoom's own (it was installed in create)
    B.click = () => rbaySkip(scene); if (scene.input && scene.input.on) scene.input.on('pointerdown', B.click);
    if (REARBAY.front && REARBAY.front.on) {   // the lifts lie ON her deck (she stays whole): the hatches over her, the fighters over the hatches
      B.g.setDepth(5.4); if (typeof rbSharp === 'function' && rbSharp() && form === 'dock') B.well = scene.add.graphics().setDepth(5.9); if (typeof rbAc === 'function' && rbAc() && form !== 'dock') { B.fx = scene.add.graphics().setDepth(5.9); if (B.fx.setBlendMode) B.fx.setBlendMode('ADD'); } B.depths = {}; pilots.forEach(p => { const s = scene.sp && scene.sp[p.id]; if (s && s.setDepth) { B.depths[p.id] = s.depth; s.setDepth(5.8); } }); // (docksharp: the well's shade over a fighter going down; launchac: the catapult's flash over the fighters)
    }
    if (form !== 'dock' && typeof campKeyLaunchOn === 'function' && campKeyLaunchOn() && !(typeof CAMPKEYLAUNCH === 'object' && CAMPKEYLAUNCH.autoLaunch) && typeof campKeyLaunchNew === 'function') { /* (Troy 20 Dec: autoLaunch, the launch plays by itself) */ B.hold = campKeyLaunchNew(form); B.prompt = scene.add.text(W / 2, H - 62, '', uiFont(20, '#e6f6ff', { fontStyle: 'bold', stroke: '#02060d', strokeThickness: 5 })).setOrigin(0.5).setScrollFactor(0).setDepth(60).setAlpha(0); B.hint.setVisible(false); } // HE LAUNCHES BY HIS OWN KEY (Troy, 18 Dec 2026; src/campkeylaunch.js): the launch stands on its first frame through the flight status check, until the thrust key
    rbayFrame(scene, 0);
    if (form === 'long' && typeof hangarStart === 'function' && !(typeof rbAc === 'function' && rbAc())) hangarStart(scene, B); // the bay from the side first: the ships there from the first frame, the ceiling opening (src/hangarplay.js, play lane only)
    return true;
  } catch (e) { return false; }
}
function rbayZEnd(scene) { return typeof campZoomStart === 'function' ? campZoomStart() : 0.8; }
function rbayDockStarts(scene, B) { const C = scene.camp, c = C.carrier, cs = Math.cos(c.rot), sn = Math.sin(c.rot); return B.pilots.map(p => { const u = p.u, dx = u.x - c.x, dy = u.y - c.y; return { slot: p.slot, x: (dx * cs + dy * sn) / B.L, y: (-dx * sn + dy * cs) / B.L, rot: u.rot - c.rot, vx: ((u.vx || 0) * cs + (u.vy || 0) * sn) / B.L, vy: (-(u.vx || 0) * sn + (u.vy || 0) * cs) / B.L }; }); }
function rbayCompute(scene, B) {
  const o = { zEnd: rbayZEnd(scene), L: B.L }; if (typeof launchAcWho === 'function') o.who = B.pilots.map(p => launchAcWho(p.u));
  if (B.form === 'dock') { if (!B.starts) B.starts = rbayDockStarts(scene, B); return rbDock(B.t, B.starts, o); }
  return rbLaunch(B.t, B.form, o);
}
function rbayFrame(scene, ms) {
  const B = scene && scene.bay; if (!B || B.over) return;
  if (B.form === 'dock' && !B.starts) B.starts = rbayDockStarts(scene, B);
  const hold = B.hold && !B.hold.go ? B.hold : null; if (hold) { if (campKeyLaunchStep(hold, ms) && typeof sfx === 'function') sfx('tick'); ms = 0; } // the hold: the check's clock runs, the launch's does not (src/campkeylaunch.js)
  if (B.hangar && typeof hangarFrame === 'function' && hangarFrame(scene, B, ms)) ms = 0; // (the launch waits under the hangar's picture)
  const pl = rbPlan(B.form, B.starts); B.t = Math.min(pl.total, B.t + Math.max(0, Math.min(100, +ms || 0)) / 1000);
  const f = B.f = rbayCompute(scene, B), C = scene.camp, c = C.carrier, L = B.L, cs = Math.cos(c.rot), sn = Math.sin(c.rot);
  scene.bayPlay.t = B.t;
  B.pilots.forEach(p => { const q = f.units.find(x => x.slot === p.slot); if (!q) return; const u = p.u, w = rbayFrameOf(c, L, q.x, q.y), th = c.rot + q.rot;
    u.x = w.x; u.y = w.y; u.rot = th; u.vx = Math.cos(th) * q.v * L; u.vy = Math.sin(th) * q.v * L;       // (q.v is L a second: the sim goes on from this speed and heading)
    scene.bayPlay.alt[u.id] = q.alt; if (scene.bayPlay.fit) scene.bayPlay.fit[u.id] = q.fit === undefined ? null : { fit: q.fit, low: q.low || 0 }; });
  (f.cues || []).forEach((q, i) => { if (B.t >= q.at && !B.cued[i]) { B.cued[i] = true; if (typeof sfx === 'function') sfx(q.sfx); } });
  const vars = B.form === 'dock' && typeof walkLandVars === 'function' ? walkLandVars(C, scene.P) : {}, say = (key, i) => { if (typeof shipcompSay === 'function' && !B.said['s' + i]) { B.said['s' + i] = true; shipcompSay(uiText(key, vars), null, { traffic: true }); } };
  let line = null, la = 0; (f.lines || []).forEach((l, i) => { const a = Math.min(1, Math.max(0, (B.t - l.at) / 0.3)) * (1 - Math.min(1, Math.max(0, (B.t - l.at - 3.2) / 0.5))); if (a > 0 && !B.mute) { line = l; la = a; say(l.key, i); } });
  (f.caps || []).forEach((l, i) => { const a = Math.min(1, Math.max(0, (B.t - l.at) / 0.25)) * (1 - Math.min(1, Math.max(0, (B.t - l.at - 1.9) / 0.4))); if (a > la) { line = l; la = a; } });
  if (B.txt) { if (line) { B.txt.setText(uiText(line.key, vars)).setAlpha(la); B.tower.setText(uiText(B.form === 'dock' ? 'walk.land.tower' : 'walkin.launch.tower').toUpperCase()).setAlpha(la); B.band.setAlpha(0.55 * la); if (f.sharp && typeof dockSharpCapW === 'function') { const cw = dockSharpCapW(B.txt.width, B.tower.width); if (cw > 0) { B.band.displayWidth = cw; B.band.setAlpha(DOCKSHARP.cap.alpha * la); } } /* (docksharp: the caption is as wide as its words) */ } else { B.txt.setAlpha(0); B.tower.setAlpha(0); B.band.setAlpha(0); } }
  if (hold && B.txt) { const v = campKeyLaunchView(hold); B.txt.setText(v.line).setAlpha(v.a); B.tower.setText(v.tower.toUpperCase()).setAlpha(v.a); B.band.setAlpha(0.55 * v.a); if (B.prompt) B.prompt.setText(v.prompt).setAlpha(v.prompt ? 0.88 + 0.12 * Math.sin(hold.t / 260) : 0); } // the flight status check, a line at a time, and under the last one the prompt (it breathes)
  if (B.form === 'dock' && f.fade > 0 && !B.fade && typeof scene.cameras.main.fadeOut === 'function') { B.fade = true; scene.cameras.main.fadeOut(Math.max(80, (pl.total - B.t) * 1000), 0, 0, 0); } // the cut to the ready room goes through black
  if (f.done) rbayDone(scene);
}
function rbaySayOnce(B, key) { if (B && B.said && !B.said.s0 && typeof shipcompSay === 'function') { B.said.s0 = true; shipcompSay(uiText(key), null, { traffic: true }); } } // the launch's first line, said once (the hangar's picture asks for it at its own moment: src/hangarplay.js)
function rbayDone(scene) { const B = scene.bay; if (!B || B.over) return; B.over = true; const cb = B.done, form = B.form; rbayEnd(scene); if (form === 'dock' && typeof cb === 'function') cb(); }
function rbaySkip(scene) { const B = scene && scene.bay; if (!B || B.over || (B.hold && !B.hold.go) || B.t < 0.25) return false; if (B.form === 'dock' && !B.starts) B.starts = rbayDockStarts(scene, B); if (B.hangar && typeof hangarEnd === 'function') hangarEnd(scene, B); B.t = rbPlan(B.form, B.starts).total; B.f = rbayCompute(scene, B); rbayFrame(scene, 0); return true; }
const rbayKey = (scene, e) => { const B = scene && scene.bay; if (!B || scene.mode !== 'bay') return false; if (typeof campNumEarlyKey === 'function' && campNumEarlyKey(scene, e)) return true; /* an order key during the launch says why it waits (src/campnumkeys.js) */ if (B.hold && !B.hold.go) { if (e && !e.repeat && campKeyLaunchKey(B.hold, e.code).go) rbayGo(scene); return true; } if (e && !e.repeat && RBAY.keys.indexOf(e.code) >= 0) rbaySkip(scene); return true; }; // (in the hold the thrust key launches and Enter or Space hurries the check: nothing skips a launch he has not started)
function rbayGo(scene) { const B = scene && scene.bay; if (!B) return; if (B.prompt) B.prompt.setAlpha(0); if (B.txt) { B.txt.setAlpha(0); B.tower.setAlpha(0); B.band.setAlpha(0); } if (B.hint) B.hint.setVisible(true); if (typeof sfx === 'function') sfx('thrusters'); } // his key: the check's words go, the skip hint comes, the launch's clock runs from the next frame
function rbayPost(scene) {
  const B = scene && scene.bay; if (!B || B.over || !B.f) return;
  const f = B.f, cam = scene.cameras.main, cz = scene._cz, C = scene.camp, c = C.carrier, L = B.L, sp = scene.sp[c.id];
  const own = { x: c.x, y: c.y, z: cam.zoom > 0 ? cam.zoom : 1 };   // (the flight's own view: the zoom's own pass wrote cam.zoom a moment ago; the cruiser's middle is where it looks)
  const w = rbayWorld(c, L, f.cam.fx, f.cam.fy), want = { x: w.x, y: w.y, z: B.wide > 0 ? Math.min(f.cam.z, B.wide) : f.cam.z }; // (after the hangar's picture the bow is seen from a little farther: her whole fore deck and the three lifts, src/hangarplay.js)
  let a;
  if (B.form === 'dock') { const k = rbSmooth(0, 1.8, B.t); a = rbCamBlend(B.cam0, want, k); } // the camera leaves where it was and eases in behind her
  else { const k = 1 - rbSmooth(rbPlan(B.form).total - RBAY.seam, rbPlan(B.form).total, B.t); a = rbCamBlend(own, want, k); } // and eases back to the flight's own at the end
  if (typeof cam.stopFollow === 'function') cam.stopFollow();
  cam.setZoom(a.z); if (cz) cz.out = cam.zoom;
  const sx = a.x - W / 2 + (f.shake ? f.shake.x / a.z : 0), sy = a.y - H / 2 + (f.shake ? f.shake.y / a.z : 0); // (launchac: the catapult's small shake)
  cam.setScroll(typeof camzoomPutX === 'function' ? camzoomPutX(sx) : sx, typeof camzoomPutY === 'function' ? camzoomPutY(sy) : sy); if (cz && cz.bg) cz.bg.setScroll(cam.scrollX, cam.scrollY);
  const X = typeof campCamState === 'function' ? campCamState(scene) : null; if (X) { X.tagA = 0; if (X.tag) X.tag.setVisible(false); }   // the CRUISER AUTO pill waits
  (scene.placeSets || []).forEach(e => { if (e.nm && e.nm.setVisible) e.nm.setVisible(false); if (e.pb && e.pb.setVisible) e.pb.setVisible(false); });   // the places' names are not part of this picture
  if (sp) sp.setAlpha(1 - 0.9 * f.open);                                                      // the cruiser's top goes see-through: the fighters under her show
  rbayDraw(scene, B, f); if (f.ac && typeof launchAcDraw === 'function') launchAcDraw(B.g, B.fx, f, (x, y) => rbayFrameOf(c, L, x, y), L); if (B.well && typeof dockSharpWell === 'function') dockSharpWell(B.well, f, (x, y) => rbayFrameOf(c, L, x, y));
  rbayCover(scene, B, f);                                                                      // a fighter down inside her is seen only through its hatch's opening
  if (B.hangar && typeof hangarPost === 'function') hangarPost(scene, B);
}
// the bow's lifts (card space-game-front-deck-lifts): over each of the three berths a hatch of two leaves that slide apart (h 0 shut, 1 open), the dark pit under them with the lift's ring and four lamps; drawn UNDER the fighter (it rises out of the pit)
function rbayLifts(g, f, P, L, K, t) {
  if (typeof rbSharp === 'function' && rbSharp() && typeof dockSharpLifts === 'function') return dockSharpLifts(g, f, P, L, K, t); // docksharp: the tidy hatch (src/docksharp.js)
  const poly = (pts, color, a) => { g.fillStyle(color, a); g.fillPoints(pts.map(p => P(p[0], p[1])), true); }, line = (x0, y0, x1, y1, w, color, a) => { const A = P(x0, y0), B2 = P(x1, y1); g.lineStyle(w * L, color, a); g.lineBetween(A.x, A.y, B2.x, B2.y); }, bx = REARBAY.front.lanes.map(l => l.b);
  (f.hatch || []).forEach((h, i) => {
    if (h < RBHATCH.shut) return; const px = bx[i], hw = RBHATCH.hw, hl = RBHATCH.hl, pulse = 0.55 + 0.45 * Math.sin(t * 7 + i);
    poly([[px - hl, -hw], [px + hl, -hw], [px + hl, hw], [px - hl, hw]], K.hold, 0.95 * h);                                           // the pit
    const rg = P(px, 0); g.lineStyle(0.004 * L, K.ring, 0.5 * h); g.strokeCircle(rg.x, rg.y, 0.046 * L);                                // the lift's ring
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b]) => { const c = P(px + a * (hl - 0.006), b * (hw - 0.006)); g.fillStyle(K.amber, (0.35 + 0.6 * pulse) * h); g.fillCircle(c.x, c.y, 0.0055 * L); }); // the four lamps
    [-1, 1].forEach(sd => { const y0 = sd * hw * h, y1 = sd * hw, lo = Math.min(y0, y1), hi = Math.max(y0, y1); poly([[px - hl - 0.006, lo], [px + hl + 0.006, lo], [px + hl + 0.006, hi], [px - hl - 0.006, hi]], K.leaf, 0.92); line(px - hl - 0.006, y0, px + hl + 0.006, y0, 0.004, K.amber, 0.5 * (1 - h)); }); // the two leaves slide outward over the hull's edge, out of the way
  });
}
const rbSmooth = (a, b, t) => { const u = Math.min(1, Math.max(0, (t - a) / ((b - a) || 1))); return u * u * (3 - 2 * u); };
const rbayWorld = (c, L, x, y) => rbayFrameOf(c, L, x, y);
function rbayDraw(scene, B, f) { // the hangar under the fighters: floor, pads, clamps, the door's leaves, the lights, and astern the guide lights of a docking
  const g = B.g, C = scene.camp, c = C.carrier, L = B.L, K = RBAY.color, t = B.t, P = (x, y) => rbayFrameOf(c, L, x, y), o = f.open, lit = f.lit;
  g.clear();
  const poly = (pts, color, a) => { g.fillStyle(color, a); g.fillPoints(pts.map(p => P(p[0], p[1])), true); };
  const line = (x0, y0, x1, y1, w, color, a) => { const A = P(x0, y0), Bp = P(x1, y1); g.lineStyle(w * L, color, a); g.lineBetween(A.x, A.y, Bp.x, Bp.y); };
  const dot = (x, y, r, color, a) => { const p = P(x, y); g.fillStyle(color, a); g.fillCircle(p.x, p.y, r * L); };
  if (f.front) rbayLifts(g, f, P, L, K, t);                                                                                    // the bow's lifts: a hatch over each berth, the pit, the lamps (the fighters rise out of it)
  if (o > 0.02) {
    const hull = RBAY.hull.concat(RBAY.hull.slice(0, -1).reverse().map(p => [p[0], -p[1]])); poly(hull, K.hold, 0.92 * o);   // the inside of the hull, dark
    poly([[-0.5, -0.07], [0.3, -0.07], [0.3, 0.07], [-0.5, 0.07]], K.floor, o);                                              // the bay's floor, from the door to the bow's end
    line(-0.5, -0.07, 0.3, -0.07, 0.006, K.rim, 0.7 * o); line(-0.5, 0.07, 0.3, 0.07, 0.006, K.rim, 0.7 * o); line(-0.5, 0, 0.3, 0, 0.003, K.ring, 0.35 * o);
    for (let i = 0; i < 14; i++) { const x = -0.48 + i * 0.058, on = Math.floor(t * 6 - i * 0.6) % 4 === 0; const a = (0.25 + (on ? 0.7 : 0)) * lit * o; dot(x, -0.082, 0.0075, on ? K.amber : K.rim, a); dot(x, 0.082, 0.0075, on ? K.amber : K.rim, a); } // chase lights along both edges
    [-0.19, -0.04, 0.11].forEach((px, i) => {
      g.lineStyle(0.004 * L, K.ring, 0.45 * o); const p = P(px, 0); g.strokeCircle(p.x, p.y, 0.05 * L);
      const cl = (f.units.find(u => u.slot === i) || {}).clamp; const k = cl === undefined ? 0 : cl;                              // the clamps: closed on the fighter (1) or let go (0)
      [-1, 1].forEach(sd => { const yo = 0.062 + 0.026 * (1 - k); poly([[px - 0.026, sd * yo], [px + 0.026, sd * yo], [px + 0.026, sd * (yo + 0.02)], [px - 0.026, sd * (yo + 0.02)]], k > 0.5 ? K.amber : K.ok, 0.9 * o); });
    });
  }
  const dr = f.door;                                                                                                          // the stern door: two leaves that slide apart, lit at the edges
  if (dr > 0.02) { for (let i = 0; i < 7; i++) { const u = i / 7, x1 = -0.5 - 0.62 * (1 - u * 0.5), wid = 0.07 + 0.2 * (1 - u); poly([[-0.5, -0.075], [-0.5, 0.075], [x1, wid], [x1, -wid]], K.amber, 0.032 * dr * (0.5 + lit * 0.5)); } } // the bay's light spills astern through the open door
  if (o > 0.02 || dr > 0) { [-1, 1].forEach(sd => { const y0 = sd * (0.0 + 0.075 * dr), y1 = sd * (0.075 + 0.075 * dr); poly([[-0.53, y0], [-0.485, y0], [-0.485, y1], [-0.53, y1]], K.leaf, Math.max(o, 0.25 * dr) * 0.95); line(-0.53, y0, -0.485, y0, 0.004, K.amber, 0.9 * dr * lit); }); dot(-0.505, -0.095, 0.01, dr > 0.6 ? K.ok : K.amber, (0.4 + 0.5 * (Math.floor(t * 4) % 2)) * Math.max(o, dr)); dot(-0.505, 0.095, 0.01, dr > 0.6 ? K.ok : K.amber, (0.4 + 0.5 * (Math.floor(t * 4) % 2)) * Math.max(o, dr)); }
  if (f.guide) { const G = f.guide, per = (G.n * G.gap) / G.speed, ph = (t % per) / per;                                       // the guide lights astern: a line of lamps down her middle line, a pulse running in toward the door
    const fadeIn = rbSmooth(1.4, 2.6, t) * (1 - rbSmooth(8.0, 9.0, t));
    line(G.from, -0.085, G.from + (G.dir || -1) * G.n * G.gap, -0.085, 0.003, K.rim, 0.3 * fadeIn); line(G.from, 0.085, G.from + (G.dir || -1) * G.n * G.gap, 0.085, 0.003, K.rim, 0.3 * fadeIn);
    for (let i = 0; i < G.n; i++) { const x = G.from + (G.dir || -1) * i * G.gap, pulse = Math.max(0, 1 - Math.abs(i / G.n - (1 - ph)) * 3.2); dot(x, -0.085, 0.012, K.ok, (0.3 + 0.7 * pulse) * fadeIn); dot(x, 0.085, 0.012, K.ok, (0.3 + 0.7 * pulse) * fadeIn); dot(x, 0, 0.008, K.ring, (0.2 + 0.8 * pulse) * fadeIn); } }
  const pt = f.te != null ? f.te : t;                                                                                         // the small thruster puffs of each ship (src/rearbay.js rbPuffs): gathering, braking, turning, touching down; steering puffs in the lights' colour
  (f.units || []).forEach(u => rbPuffs(u, pt).forEach(q => { if (q.a > 0.01) dot(q.x, q.y, q.r, q.rcs ? K.rim : K.ring, Math.min(0.8, q.a)); }));
}
// THE HATCH HIDES WHAT IS UNDER IT (card space-game-bay-doors-hide-fighters; src/rearbay.js rbUnder): the picture of a pilot whose lift is down is cut to the opening between its hatch's two leaves (a mask of its own, in the
// world: the four corners of the opening), and to nothing while the hatch is shut. The cut is taken off the moment its lift goes up or it flies. Nothing else of the picture is written: its layer (the launch's own, which the
// flown fighter's rule leaves alone: src/campflowntop.js), its size, its alpha and its place are whoever's they were. What is drawn INTO the picture goes with it (the engines' flames, the shadow, the lights).
function rbayCover(scene, B, f) {
  if (!scene || !B || !f || !f.units || typeof rbUnder !== 'function' || !scene.make || typeof scene.make.graphics !== 'function') return;
  const c = scene.camp.carrier, L = B.L, cov = B.cover || (B.cover = {});
  B.pilots.forEach(p => {
    const sp = scene.sp && scene.sp[p.id]; if (!sp || typeof sp.setMask !== 'function' || typeof sp.clearMask !== 'function') return;
    const q = f.units.find(x => x.slot === p.slot), un = q ? rbUnder(f, q) : null; let K = cov[p.id];
    if (!un) { if (K && sp.mask === K.mask) sp.clearMask(); return; }                                                         // above the deck: whole
    if (!K) { const g = scene.make.graphics({ add: false }, false); K = cov[p.id] = { g, mask: g.createGeometryMask() }; }
    K.g.clear(); if (un.rect) { K.g.fillStyle(0xffffff, 1); K.g.fillPoints(un.rect.map(a => rbayFrameOf(c, L, a[0], a[1])), true); } // (a shut hatch: an empty mask, nothing of it is drawn)
    if (sp.mask !== K.mask) sp.setMask(K.mask);
  });
}
function rbayUncover(scene, B) { // the cuts are taken off and their shapes given back (the end, a skip)
  const cov = B && B.cover; if (!cov) return;
  Object.keys(cov).forEach(id => { const K = cov[id], sp = scene && scene.sp ? scene.sp[id] : null; try { if (sp && sp.mask === K.mask && typeof sp.clearMask === 'function') sp.clearMask(); if (K.mask && K.mask.destroy) K.mask.destroy(); if (K.g && K.g.destroy) K.g.destroy(); } catch (e) { /* the scene is going */ } });
  B.cover = null;
}
function rbayEnd(scene) {
  const B = scene && scene.bay; if (!B) return;
  if (B.form === 'dock' && B.f && scene.events && typeof scene.events.once === 'function') { rbayCover(scene, B, B.f); scene.dockSharpHold = !!(typeof rbSharp === 'function' && rbSharp()); scene.events.once('shutdown', () => { rbayUncover(scene, B); if (typeof dockSharpFree === 'function') dockSharpFree(scene); }); } // (home: the three stay under their hatches while the picture goes to the ready room, a skip too; the cuts go with the scene)
  else rbayUncover(scene, B);
  if (B.hangar && typeof hangarEnd === 'function') hangarEnd(scene, B);
  B.over = true; try { if (scene.events && scene.events.off) scene.events.off('postupdate', B.post); if (scene.input && scene.input.off) scene.input.off('pointerdown', B.click); } catch (e) { /* the scene is going */ }
  [B.g, B.well, B.fx, B.band, B.tower, B.txt, B.hint, B.prompt].forEach(o => { if (o && o.destroy) o.destroy(); }); (B.hidden || []).forEach(o => { if (o && o.active !== false && o.setVisible) o.setVisible(true); });
  const C = scene.camp, c = C && C.carrier, sp = c && scene.sp ? scene.sp[c.id] : null, S = scene._l3;
  if (sp) sp.setAlpha(1);
  if (B.depths) B.pilots.forEach(p => { const s = scene.sp && scene.sp[p.id]; if (s && s.setDepth && B.depths[p.id] !== undefined) s.setDepth(B.depths[p.id]); });
  if (B.form !== 'dock') {                                                                                                     // the launch: the flight goes on from here
    B.pilots.forEach(p => { const u = p.u; u.launchAt = C.t; if (S && S.st && S.st[u.id]) S.st[u.id].born = null; if (S && S.born) delete S.born[u.id]; });
    const cam = scene.cameras.main; if (sp && cam.startFollow) cam.startFollow(sp, true, 0.12, 0.12); scene.eyeId = c ? c.id : scene.eyeId;
    const R = scene.pageHud && scene.pageHud.root; if (R && R.style) { R.style.transition = 'opacity 0.9s ease-out'; R.style.opacity = '1'; if (typeof setTimeout === 'function') setTimeout(() => { if (R.style) { R.style.transition = ''; R.style.opacity = ''; } }, 1300); } // the page HUD comes up over about a second
    scene.mode = 'play'; if (scene.bayCtl && typeof scene.ctlBanner === 'function') { const e = scene.bayCtl; scene.bayCtl = null; scene.ctlBanner(e); }  // the stick's line ("You are flying Hale") comes up now
  }
  scene.bayPlay = null; scene.bay = null;
}
