// ---------- Walk-in: the briefing as a moving tactical map, the drawing (card space-game-walkin-briefing-map; the beats are src/walkinbrief.js) ----------
// The whole window is the map, in the game's own look (dark glass, a faint grid, the places as dots with their names, calm lines): a heading above it, the commander's words under it (they come up as she says them, one beat at a time), and between
// them the map flies from beat to beat and DRAWS the plan: the launch point, the road drawn out to the goal, a dashed ring where trouble may be, the goal's ring, and the way home. Enter or Space goes to the next beat (on the last one it leaves for the
// launch), Left goes back, Esc skips the whole briefing. Graphics calls only (no shader, no texture, no loader); one soft blip a beat from the game's own beep, nothing else (silent is fine).
//   walkinBriefOpen(s, level, i, onDone)   open it on the scene s: true, or false when the mission has no moving briefing (the caller goes straight on). onDone('done' | 'skip') is called once when it is over, after it has taken itself away
//   walkinBriefUpdate(s, time, dt)         once a frame while it is open: the clock, the camera and the drawing (dt in seconds)
//   walkinBriefKeyDown(s, code)            a key while it is open: true when the briefing took it (every key is taken: nothing under it moves)
//   walkinBriefClose(s)  walkinBriefIsOpen(s)
const WALKINBRIEFLOOK = {
  bg: 0x040a12, panel: 0x07131f, line: 0x2a5873, grid: 0x14324a, cyan: 0x7fe9ff, route: 0x7fe9ff, home: 0x9fd8d0, help: 0xffd37a, threat: 0xff7aa8, goal: 0xffb454, start: 0xffffff, place: 0xb9a37a, star: 0xffe29a, words: '#e8f6ff',
  depth: 300, maxNames: 18, maxLabels: 8
};

function walkinBriefOpen(s, level, i, onDone, into) { // into (optional): a container to play it IN (the briefing room's centre screen, src/briefscreendraw.js): the whole 1280 by 720 picture goes into it, in its own depth order, so the screen's scale and place carry it
  const plan = typeof walkinBriefPlan === 'function' ? walkinBriefPlan(level, i) : null; if (!plan) return false;
  walkinBriefClose(s);
  const L = WALKINBRIEFLOOK, K = WALKINBRIEF, objs = [], own = (o, d) => { o.setScrollFactor(into ? 1 : 0).setDepth(d); objs.push(o); return o; }; // (in a container the screen's own place carries it: a scroll factor of 0 there put the briefing at the window's corner when the window is wider than the frame and the camera is scrolled)
  const txt = (t, size, color, d, extra) => own(s.add.text(0, 0, t, uiFont(size, color, extra)), d);
  const w = {
    plan, lastHint: walkinBriefLastHint(level, i), st: walkinBriefNew(plan), objs, into: into || null, onDone, clock: 0, lastBeat: -1, over: false,
    g: own(s.add.graphics(), L.depth), ui: own(s.add.graphics(), L.depth + 2),
    names: Array.from({ length: L.maxNames }, () => txt('', 11, '#ffb454', L.depth + 1).setOrigin(0.5).setVisible(false)),
    labels: Array.from({ length: L.maxLabels }, () => txt('', 12, '#ffd37a', L.depth + 1, { fontStyle: 'bold' }).setOrigin(0.5).setVisible(false)),
    head: txt(uiText('walkin.brief.head'), 15, '#7fe9ff', L.depth + 3, { fontStyle: 'bold' }),
    title: txt(uiText('camp.m.' + level + '.' + (i + 1) + '.title').toUpperCase(), 15, '#e9b872', L.depth + 3, { fontStyle: 'bold' }).setOrigin(1, 0),
    who: txt('', 14, '#e9b872', L.depth + 3, { fontStyle: 'bold' }),
    words: txt('', 26, L.words, L.depth + 3, { wordWrap: { width: 1160 } }),
    hint: txt('', 13, '#9fb3c8', L.depth + 3).setOrigin(1, 0)
  };
  w.head.setPosition(40, 22); w.title.setPosition(1240, 22); w.who.setPosition(60, 560); w.words.setPosition(60, 590); w.hint.setPosition(1240, 662);
  if (typeof briefwideOpen === 'function') briefwideOpen(w, txt); // (the names of the wide opening: src/briefwide.js)
  if (typeof briefPaintOpen === 'function') briefPaintOpen(s, w, own); // the painted map's pictures (src/briefpaint.js; switch briefpaint): a sky under the map's drawing, lit worlds and the cruiser over it
  if (into && typeof into.add === 'function') into.add(objs.slice().sort((a, b) => (+a.depth || 0) - (+b.depth || 0))); // (a container draws in the order of its list, not by depth: g, the names and labels, the bands, the words)
  s.wbm = w; walkinBriefUpdate(s, 0, 0);
  return true;
}
// the last beat's key hint (h28, 13 Dec 2026: it said "Enter: launch" in Mission 1.1, where the two lines in the briefing room come first, src/briefroom.js): "Enter: launch" only when the launch is next, else "Enter: continue". PURE
function walkinBriefLastHint(level, i) { let room = false; try { room = typeof briefRoomDue === 'function' && !!briefRoomDue(level, i); } catch (e) { room = false; } return room ? 'walkin.brief.hint.go' : 'walkin.brief.hint.last'; }
const walkinBriefIsOpen = s => !!(s && s.wbm && !s.wbm.over);
function walkinBriefClose(s) {
  const w = s && s.wbm; if (!w) return; if (typeof m1briefStop === 'function') m1briefStop(s); w.over = true; w.objs.forEach(o => { try { o.destroy(); } catch (e) { /* already gone */ } }); s.wbm = null;
}
function walkinBriefFinish(s, how) { const w = s.wbm, cb = w && w.onDone; walkinBriefClose(s); if (typeof cb === 'function') cb(how); }
function walkinBriefKeyDown(s, code) {
  const w = s && s.wbm; if (!w || w.over) return false;
  const r = walkinBriefKey(w.plan, w.st, code);
  if (r === 'done' || r === 'skip') walkinBriefFinish(s, r);
  return true;
}

const walkinBriefStep = z => { const raw = 90 / z, p = Math.pow(10, Math.floor(Math.log10(raw))); return [1, 2, 5, 10].map(m => m * p).find(v => v >= raw); }; // a nice step of the world (1, 2, 5 times a power of ten) that is at least 90 px on the screen
function walkinBriefDash(g, cx, cy, r, from, n, on) { for (let k = 0; k < n; k++) { const a0 = from + k / n * 2 * Math.PI, a1 = a0 + on / n * 2 * Math.PI; g.beginPath(); g.arc(cx, cy, r, a0, a1); g.strokePath(); } }

function walkinBriefUpdate(s, time, dt) {
  const w = s && s.wbm; if (!w || w.over) return;
  const L = WALKINBRIEFLOOK, K = WALKINBRIEF, F = K.frame, plan = w.plan, st = w.st; w.clock += Math.max(0, dt || 0);
  walkinBriefTick(plan, st, dt);
  const n = walkinBriefNow(plan, st), v = n.view, g = w.g, ui = w.ui, pt = (x, y) => ({ x: F.x + F.w / 2 + (x - v.cx) * v.s, y: F.y + F.h / 2 + (y - v.cy) * v.s });
  if (w.lastBeat !== st.i) { w.lastBeat = st.i; if (typeof beep === 'function') beep(480 + 70 * st.i, 0.05, 'sine', 0.025, 0); w.who.setText((String(n.beat.who || uiText('walkin.brief.who')).toUpperCase() + (n.beat.note ? '   (' + n.beat.note + ')' : ''))).setColor(n.beat.color || '#e9b872'); if (typeof m1briefBeat === 'function') m1briefBeat(s, w, n.beat); if (typeof avbBrief === 'function') avbBrief(s, w, n.beat); }
  g.clear(); ui.clear();
  g.fillStyle(L.bg, 1).fillRect(0, 0, 1280, 720);
  g.fillStyle(L.panel, 1).fillRect(F.x, F.y, F.w, F.h);
  // the grid: lines every nice step of the world, never closer than 90 px
  const step = walkinBriefStep(v.s), x0 = v.cx - F.w / 2 / v.s, x1 = v.cx + F.w / 2 / v.s, y0 = v.cy - F.h / 2 / v.s, y1 = v.cy + F.h / 2 / v.s;
  if (typeof briefPaintUnder === 'function') briefPaintUnder(w, g); // (the painted map: the sky is the ground, so the flat ground just queued is dropped; off: nothing)
  g.lineStyle(1, L.grid, 0.55);
  for (let x = Math.ceil(x0 / step) * step; x <= x1; x += step) { const p = pt(x, 0); g.lineBetween(p.x, F.y, p.x, F.y + F.h); }
  for (let y = Math.ceil(y0 / step) * step; y <= y1; y += step) { const p = pt(0, y); g.lineBetween(F.x, p.y, F.x + F.w, p.y); }
  const wa = st.wide && typeof briefwideA === 'function' ? briefwideA(plan, st) : 0; if (typeof briefwideDraw === 'function') briefwideDraw(w, g, pt, v, wa); // the map opens on the whole system: the regions and their names, under the places (src/briefwide.js)
  // the places, as dots with their names
  let ni = 0; Object.keys(plan.places).forEach(id => {
    const p = plan.places[id]; if (!p || p.hidden) return; const q = pt(p.x, p.y); if (q.x < F.x + 8 || q.x > F.x + F.w - 8 || q.y < F.y + 8 || q.y > F.y + F.h - 8) return;
    const star = p.kind === 'star', r = Math.max(star ? 6 : 4, (p.r || 60) * v.s), col = star ? L.star : L.place;
    g.fillStyle(col, 0.85).fillCircle(q.x, q.y, r); g.lineStyle(1, col, 0.45).strokeCircle(q.x, q.y, r + 4);
    if (ni < w.names.length && !(wa > 0.5 && !briefwideName(plan, p))) { const t = w.names[ni++]; t.setText(String(p.name).toUpperCase()).setPosition(q.x, q.y + (typeof tidyBriefNameDy === 'function' ? tidyBriefNameDy(r, tidyBriefOnStart(q, n.marks, pt)) : r + 12)).setVisible(true).setColor(star ? '#ffe29a' : '#d9b36a'); }
  });
  for (; ni < w.names.length; ni++) w.names[ni].setVisible(false);
  // the road: a faint dashed guide the whole way, and the line drawn out to where it has got to
  const A = pt(plan.road.a.x, plan.road.a.y), B = pt(plan.road.b.x, plan.road.b.y);
  if (n.route > 0) {
    g.lineStyle(1, L.route, 0.25 * n.route); for (let k = 0; k < 60; k += 2) g.lineBetween(A.x + (B.x - A.x) * k / 60, A.y + (B.y - A.y) * k / 60, A.x + (B.x - A.x) * (k + 1) / 60, A.y + (B.y - A.y) * (k + 1) / 60);
    const hx = A.x + (B.x - A.x) * n.route, hy = A.y + (B.y - A.y) * n.route; g.lineStyle(3, L.route, 0.9).lineBetween(A.x, A.y, hx, hy); g.fillStyle(L.route, 1).fillCircle(hx, hy, 4.5);
    const dir = Math.atan2(B.y - A.y, B.x - A.x); for (let k = 1; k < 9; k++) { const f = k / 9 * n.route + ((w.clock * 0.18) % (1 / 9)) * n.route, cx = A.x + (B.x - A.x) * f, cy = A.y + (B.y - A.y) * f; g.lineStyle(2, L.route, 0.7).beginPath().moveTo(cx - Math.cos(dir - 0.5) * 7, cy - Math.sin(dir - 0.5) * 7).lineTo(cx, cy).lineTo(cx - Math.cos(dir + 0.5) * 7, cy - Math.sin(dir + 0.5) * 7).strokePath(); }
  }
  const dl = Math.hypot(B.x - A.x, B.y - A.y) || 1, ox = -(B.y - A.y) / dl * 24, oy = (B.x - A.x) / dl * 24; // the way home runs beside the road, not on it
  if (n.home > 0) { // the way home: dashed, from the goal back to where you launched
    const hx = B.x + ox + (A.x - B.x) * n.home, hy = B.y + oy + (A.y - B.y) * n.home; g.lineStyle(2.5, L.home, 0.9);
    const segs = 40; for (let k = 0; k < segs; k += 2) { const f0 = k / segs * n.home, f1 = (k + 1) / segs * n.home; g.lineBetween(B.x + ox + (A.x - B.x) * f0, B.y + oy + (A.y - B.y) * f0, B.x + ox + (A.x - B.x) * f1, B.y + oy + (A.y - B.y) * f1); }
    const hd = Math.atan2(A.y - B.y, A.x - B.x); g.fillStyle(L.home, 1).fillPoints([{ x: hx + Math.cos(hd) * 8, y: hy + Math.sin(hd) * 8 }, { x: hx + Math.cos(hd + 2.5) * 7, y: hy + Math.sin(hd + 2.5) * 7 }, { x: hx + Math.cos(hd - 2.5) * 7, y: hy + Math.sin(hd - 2.5) * 7 }], true);
  }
  // the marks of every beat so far (this beat's bright and breathing, the earlier ones dim)
  let li = 0; (typeof tidyBriefMarks === 'function' ? tidyBriefMarks(n.marks) : n.marks).forEach(m => { // (one mark for one place: a talk's every line carries the launch mark again, src/tidy12.js)
    const q = pt(m.x, m.y), a = m.a, pulse = 0.5 + 0.5 * Math.sin(w.clock * 3);
    if (m.kind === 'start') { g.lineStyle(2, L.start, 0.9 * Math.max(a, 0.5)).strokeCircle(q.x, q.y, 13 + 3 * pulse); g.fillStyle(L.start, 1).fillPoints([{ x: q.x + 8, y: q.y }, { x: q.x - 6, y: q.y - 6 }, { x: q.x - 6, y: q.y + 6 }], true); }
    else if (m.kind === 'help' || m.kind === 'threat') { const col = m.kind === 'help' ? L.help : L.threat, r = Math.max(12, m.r * v.s); g.lineStyle(2, col, 0.85 * a); walkinBriefDash(g, q.x, q.y, r, w.clock * (m.kind === 'help' ? 0.25 : -0.25), 28, 0.5); g.lineStyle(1, col, 0.35 * a).strokeCircle(q.x, q.y, r * 0.35); }
    else if (m.kind === 'goal') { const r = Math.max(14, m.r * v.s); g.lineStyle(2.5, L.goal, 0.95 * Math.max(a, 0.6)).strokeCircle(q.x, q.y, r + 2 * pulse); g.lineStyle(1, L.goal, 0.5 * Math.max(a, 0.6)).strokeCircle(q.x, q.y, r + 8); }
    if (m.label && li < w.labels.length && (m.kind !== 'route')) { const col = m.kind === 'threat' ? '#ff9ec0' : m.kind === 'help' ? '#ffd37a' : m.kind === 'home' ? '#9fd8d0' : m.kind === 'start' ? '#ffffff' : '#ffb454'; const pos = m.kind === 'home' ? { x: (A.x + B.x) / 2 + ox * 2.2, y: (A.y + B.y) / 2 + oy * 2.2 } : { x: q.x, y: q.y - Math.max(16, m.r * v.s) - 12 }; w.labels[li++].setText(uiText(m.label)).setPosition(pos.x, pos.y).setColor(col).setAlpha(Math.max(0.4, a)).setVisible(true); }
  });
  for (; li < w.labels.length; li++) w.labels[li].setVisible(false);
  // a slow scan line, so the map looks alive
  const sy = F.y + ((w.clock * 40) % F.h); g.lineStyle(1, L.cyan, 0.07).lineBetween(F.x, sy, F.x + F.w, sy);
  // the bands over the map (heading and words) and the frame's edge
  ui.fillStyle(L.bg, 1).fillRect(0, 0, 1280, F.y).fillRect(0, F.y + F.h, 1280, 720 - F.y - F.h);
  ui.lineStyle(1, L.line, 0.9).lineBetween(0, F.y, 1280, F.y).lineBetween(0, F.y + F.h, 1280, F.y + F.h);
  ui.lineStyle(2, L.cyan, 0.5).lineBetween(40, 54, 120, 54);
  // the commander's words, as they are said, and the dots of the beats
  w.words.setText(n.beat.text.slice(0, n.chars));
  const last = st.i >= plan.beats.length - 1; plan.beats.forEach((b, k) => { const x = 60 + k * 22; ui.fillStyle(k === st.i ? 0xe9b872 : k < st.i ? 0x4d7a96 : 0x1c3b52, 1).fillCircle(x, 700, k === st.i ? 5 : 3.5); });
  const wait = last && st.t >= n.beat.hold, blink = wait ? 0.55 + 0.45 * Math.sin(w.clock * 5) : 1;
  w.hint.setText(uiText(last ? w.lastHint || 'walkin.brief.hint.last' : 'walkin.brief.hint.next') + '     ' + uiText('walkin.brief.hint.skip')).setAlpha(blink);
  if (typeof briefPaintFrame === 'function') briefPaintFrame(s, w, n, v); // (the painted map's pictures follow the map's camera)
}

// THE WALK-IN'S SCENE (src/walkin.js: walkRegister({ id, enter, update, skip, done, leave }); src/walkbriefing.js registers this one for id 'briefing'): the walk hands it the mission that is next (w.ctx.level, w.ctx.mission) and the host
// (h.scene is the Phaser scene it draws on, dt is in ms). The walk's skip key (Enter or Space) goes to the next BEAT: skip answers 'stay' until the last beat, whose Enter leaves; Esc ends the whole walk (the walk's own key). A mission with no
// moving briefing is passed over at once (done from the first frame): the walk goes on to the launch. The briefing takes its objects away as it ends.
const walkinBriefHostHint = (h, on) => { const t = h && h.scene && h.scene.hint; if (t && typeof t.setVisible === 'function') t.setVisible(!!on); }; // the host's skip hint (src/walkinscene.js): hidden while a briefing with its own key line is up, back as the scene ends
function walkinBriefScene() {
  const stub = typeof walkStub === 'function' ? walkStub('briefing') : null, real = h => !!(h && h.scene && h.scene.add); // a host with no Phaser scene (the sequencer's plain-Node tests) gets the stub: the name, then on
  return {
    id: 'briefing',
    enter(w, h) { if (!real(h) && stub) { w.briefStub = true; return stub.enter(w, h); } w.briefStub = false; w.briefDone = ''; if (!walkinBriefOpen(h.scene, w.ctx.level, w.ctx.mission, how => { w.briefDone = how; })) w.briefDone = 'none'; else walkinBriefHostHint(h, false); }, // (the briefing has its own line of keys: the host's "Enter: skip this part. Esc: skip all." is not shown under it, as in the ready room and the opening)
    update(w, h, dt) { if (!w.briefStub && walkinBriefIsOpen(h.scene)) walkinBriefUpdate(h.scene, (h.scene.time && h.scene.time.now) || 0, (dt || 0) / 1000); },
    skip(w, h) { if (w.briefStub) return ''; walkinBriefKeyDown(h.scene, 'Enter'); return walkinBriefIsOpen(h.scene) ? 'stay' : ''; },
    done(w, h) { return w.briefStub ? stub.done(w, h) : (!!w.briefDone || !walkinBriefIsOpen(h.scene)); },
    leave(w, h) { if (!w.briefStub && h && h.scene) { walkinBriefClose(h.scene); walkinBriefHostHint(h, true); } }
  };
}
