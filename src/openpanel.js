// ---------- THE OPENING STARTS CLOSE ON HALE, AND THE SHIP SPEAKS FROM A PANEL (card space-game-roll-in-12dec-evening; Troy, 12 Dec 2026, watching the opening). PLAY LANE ONLY, NOT FOR MAIN ----------
// Troy: "the welcome aboard command hale.. zoom in.. to see comander hale. no need to scroll over from empty space. dont show pim and noor though initially. and have some kind of screen, or ui in the corridor to show the ship tlking to hm"
// Before: the camera came through the window onto the EMPTY airlock, the ship's welcome played to nobody, and the camera then slid the length of the corridor to find Hale in the ready room.
// Now:   the camera comes through the window CLOSE ON HALE, who stands at the airlock's inner door; a small comm panel on the bulkhead beside him wakes while the ship says "Welcome aboard, Commander Hale."
//        (a soft glow, a ring that pulses, a voice trace that moves, the speaker's name: the talk box's own, open.who.ship) and goes quiet when the line ends. The talk box's tail points at the panel, not at a person.
//        Pim and Noor are not in the picture: the ready room's people are not drawn at all until the camera is well down the corridor (OPENPANEL.swap), and Hale at the airlock is not drawn after it.
//        The crew are still pictures, as ever: the man at the airlock is the same picture of Hale, stood there; the camera's move down the corridor ends on him by the ready room's frame, as before.
// No word and no key changes: the same line, the same recording (src/openvoice.js). The stage (src/openstage.js) asks this file for the camera, the people and the panel; the scene (src/walkopening.js) says when the line is up.
// SWITCH  CAMP.flags.airlockclose (on); the address ?airlockclose=0 is the opening exactly as it was (the camera at the empty airlock, no panel, the ship's box with no tail).
const OPENPANEL = {
  addr: 'airlockclose', line: 'open.airlock.1', who: 'open.who.ship',
  cam: { dx: 160, z: 1.5, cx: 660, cy: 400, oy: 0 },   // the first shot: the camera this far right of the airlock's old place, this near, about this point of the frame
  hale: { sx: 600, half: 70 },                         // where Hale stands on the frame in that shot before the nearing (his feet), and half his picture's width
  box: { x: 660, y: 312, w: 80, h: 100 },              // the panel on the far wall (wall x: between the rib and the corridor's window), a little under head height
  swap: 600,                                           // the camera's x where the airlock's Hale stops being drawn and the ready room's people start (neither is in the frame there in a window up to about 2.3 wide for 1 high)
  wake: 180, col: '#7fe9df', dim: '#1d5560'
};
function airlockCloseOn() {
  try { const m = typeof location !== 'undefined' && location && /[?&]airlockclose=([^&#]*)/.exec(String(location.search || '')); if (m) { const v = typeof addrSwitch === 'function' ? addrSwitch(m[1]) : null; if (v !== null) return v; } } catch (e) { /* no address: the table's */ }
  return typeof campFlag === 'function' && !!campFlag(OPENPANEL.addr);
}
// the camera of the first shot (the stage's own numbers: x is the screen's left edge in the strip)
function openPanelCam() { const c13 = typeof open13Cam === 'function' ? open13Cam() : null; if (c13) return c13; const P = OPENPANEL.cam; return { x: OPENART.INT.camA + P.dx, z: P.z, cx: P.cx, cy: P.cy, oy: P.oy }; }
const openPanelHaleX = () => { const x13 = typeof open13HaleX === 'function' ? open13HaleX() : null; return x13 != null ? x13 : openPanelCam().x + OPENPANEL.hale.sx; }; // (the opening of 13 Dec, src/open13.js: he stands where the ready room's Hale stands)
const openPanelBox = () => (typeof open13Box === 'function' && open13Box()) || OPENPANEL.box; // the panel's place on the far wall // Hale's feet at the airlock, in the strip (the people's x)
// a point of the frame before the nearing -> where it is on the screen (the stage's own arithmetic)
const openPanelZf = (c, p) => ({ x: c.cx + c.z * (p.x - c.cx), y: c.cy + c.z * (p.y - c.cy) - (c.oy || 0) });
// is a person (feet at world x, half this wide) inside what a window shows? vx: how much of the picture beside the 1280 frame the window shows on each side (0 at 16:9; 88 at 1280 by 633; 8 at 1440 by 800)
function openPanelSees(c, wx, half, vx) { const a = openPanelZf(c, { x: wx - half - c.x, y: 0 }).x, b = openPanelZf(c, { x: wx + half - c.x, y: 0 }).x; return b > -(vx || 0) && a < 1280 + (vx || 0); }
const openPanelVx = (w, h) => Math.max(0, (720 * w / h - 1280) / 2);
// who the stage draws for this state: 'air' (Hale alone, at the airlock), 'crew' (the ready room's three, as ever)
function openPanelWho(st, x) { if (typeof open13On === 'function' && open13On()) return st && st.close && st.beat === 'airlock' ? 'air' : 'crew'; // (the opening of 13 Dec: Hale alone for the first beat, the room's three from the pull-back on; he is the same picture at the same place in both)
  return st && st.close && (st.beat === 'airlock' || st.beat === 'window' || st.beat === 'room') && (x == null ? st.cam.x : x) < OPENPANEL.swap ? 'air' : 'crew'; }
// the panel's rectangle on the screen now, and the point the talk box's tail goes to (the middle of its foot)
function openPanelRect(c) { const B = openPanelBox(), a = openPanelZf(c, { x: B.x - OPENART.FW * c.x, y: B.y }), b = openPanelZf(c, { x: B.x + B.w - OPENART.FW * c.x, y: B.y + B.h }); return { x: a.x, y: a.y, w: b.x - a.x, h: b.y - a.y }; }
function openPanelAt(c) { const r = openPanelRect(c); return { x: r.x + r.w / 2, y: r.y + r.h }; }
// the scene says each frame whether the ship's line is up (now: OPENTALK.now(), or null without the talk; talking: the airlock beat's talk has begun)
function openPanelSay(st, talking, now, hasTalk) { if (!st) return false; st.shipOn = !!(st.close && talking && (hasTalk ? now && now.key === OPENPANEL.line : true)); if (typeof openHookPanel === 'function') openHookPanel(st, talking, now); if (typeof open13Panel === 'function') open13Panel(st, talking, now); return st.shipOn; } // (the hook's exchange keeps the panel awake through its lines: src/openhook.js)
function openPanelTick(st, dt) { if (!st || !st.close) return; st.ship = (st.ship || 0) + ((st.shipOn ? 1 : 0) - (st.ship || 0)) * Math.min(1, dt / OPENPANEL.wake); if (!st.shipOn && st.ship < 0.004) st.ship = 0; }
const openPanelLabel = () => String(typeof uiText === 'function' ? uiText(OPENPANEL.who) : 'Ship').toUpperCase();
// Hale at the airlock: his own picture (the stage's), with the shadow and the reflection the others have, on a small layer of its own (x 0 = OPENPANEL.hale.half * 4 left of his feet)
function openPanelHaleLayer(people, K) {
  const A = OPENART, P = (people || []).find(q => q.who && q.who.id === 'hale'); if (!P) return null;
  const w = 560, c = A.mk(w * K, 720 * K), x = c.getContext('2d'); x.scale(K, K);
  A.putCrew(x, [{ c: P.c, b: P.b, K: P.K, who: Object.assign({}, P.who, { x: w / 2, light: P.who.light }) }], 0);
  c.uw = w; return c;
}
// the panel, in the wall's own units (ctx is under the stage's zoom; x: the camera's): quiet it is dark glass with one small standby light; awake (a: 0 to 1) it glows, a ring pulses, a voice trace moves, and the speaker's name is on it
function openPanelDraw(ctx, x, a, t) {
  const A = OPENART, O = OPENPANEL, B = openPanelBox(), px = B.x - A.FW * x, py = B.y, w = B.w, h = B.h, mx = px + w / 2;
  if (px > 1280 + 400 || px + w < -400) return false;
  const hk = typeof openHookLook === 'function' ? openHookLook() : null, q = hk ? hk.q : 1; // THE HOOK (src/openhook.js): q: how much the voice moves (0: the ring and the bars stop dead); dim: the panel's light held low
  a = Math.max(0, Math.min(1, a || 0)) * (hk ? hk.dim : 1);
  ctx.save();
  A.rr(ctx, px - 7, py - 7, w + 14, h + 14, 9); ctx.fillStyle = '#215868'; ctx.fill(); ctx.fillStyle = 'rgba(180,255,248,0.32)'; ctx.fillRect(px - 3, py - 7, w + 6, 2); // the frame, as the doors' frames
  A.rr(ctx, px, py, w, h, 5); ctx.fillStyle = '#040c11'; ctx.fill();
  if (a > 0.01) { const g = ctx.createLinearGradient(0, py, 0, py + h); g.addColorStop(0, 'rgba(22,84,92,' + (0.9 * a) + ')'); g.addColorStop(1, 'rgba(8,38,46,' + (0.9 * a) + ')'); A.rr(ctx, px, py, w, h, 5); ctx.fillStyle = g; ctx.fill(); }
  ctx.fillStyle = a > 0.5 ? O.col : O.dim; ctx.globalAlpha = a > 0.5 ? 1 : 0.5 + 0.3 * Math.sin(t * 1.3); ctx.fillRect(px + w - 12, py + 6, 6, 3); ctx.globalAlpha = 1; // the standby light
  if (a > 0.01) {
    ctx.save(); A.rr(ctx, px, py, w, h, 5); ctx.clip(); ctx.globalAlpha = a;
    const ry = py + 34, beat = q * (0.5 + 0.5 * Math.sin(t * 5.2)), r0 = 12 + 3 * beat;
    ctx.strokeStyle = O.col; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(mx, ry, r0, 0, 7); ctx.stroke(); // the ring: it breathes with the voice
    ctx.lineWidth = 1.2; ctx.globalAlpha = a * q * (1 - ((t * 0.9) % 1)); ctx.beginPath(); ctx.arc(mx, ry, 12 + 16 * ((t * 0.9) % 1), 0, 7); ctx.stroke(); ctx.globalAlpha = a; // a wave going out from it
    ctx.fillStyle = O.col; ctx.beginPath(); ctx.arc(mx, ry, 3.2 + 1.6 * beat, 0, 7); ctx.fill();
    const n = 11, bw = 3, gap = (w - 20 - n * bw) / (n - 1), by = py + 70; // the voice trace: bars that move while the line is up
    for (let i = 0; i < n; i++) { const k = 0.5 + 0.5 * Math.sin(t * (7.3 + (i % 4) * 1.9) + i * 1.7), env = 1 - Math.abs(i - (n - 1) / 2) / n, bh = 3 + 15 * k * env * q; ctx.fillRect(px + 10 + i * (bw + gap), by - bh / 2, bw, bh); }
    ctx.restore();
    ctx.save(); ctx.globalAlpha = a; A.text(ctx, openPanelLabel(), mx, py + h - 10, '700 9px ui-monospace,Menlo,monospace', '#d6fffa', 2); ctx.restore(); // who is speaking: the ship
    A.glow(ctx, mx, py + h / 2, 150, 120, '#2ad6c8', 0.34 * a); A.glow(ctx, mx, A.WALLB + 34, 130, 26, '#2ad6c8', 0.2 * a); // its light on the wall and on the floor under it
  }
  ctx.restore();
  if (typeof open13Screen === 'function') open13Screen(ctx, x, a, t); // THE OPENING OF 13 DEC (src/open13.js): the screen the panel throws up, where the record is read and fixed
  if (hk && hk.prompt > 0) openHookPrompt(ctx, px, py, w, h, t, hk.prompt); // "Enter  correct it", by the panel, while the ship's cut-off line is up
  return true;
}
if (typeof window !== 'undefined') window.OPENPANEL = OPENPANEL;
