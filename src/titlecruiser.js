// ---------- The title is the CRUISER, from above (cards space-game-briefing-title-on-cruiser, space-game-cruiser-from-intro and space-game-title-cruiser-topdown; Troy, 6, 7 and 8 Dec 2026) ----------
// Troy, 8 Dec: "the title page.. my cruiser.. doesnt look correct. maybe a 2d topdown view? and just like the docking.. you open up and make transparent the section we zoom into. also.. the docking bay is at the rear."
// So the title shows HER, the cruiser of the game, top-down: the picture is the flight's own 3D one (src/look3dpaint.js look3dPaint of the Sloop, the same art and proportions, her three fighters on their berths, her bridge aft, her engines glowing at the stern), nose to the right, drifting a little behind the title's panels,
// and her docking bay is at the STERN: the bay's light spills astern through the door and the guide lights run in to it, as in the rear dock (src/rearbaydraw.js). The approach is a slow push in on the ready room (the deck's aft half): as the camera comes near, the ROOF over that section goes see-through
// (the same turning of her top into glass the rear dock does) and the room under it shows: its floor, its lockers, the briefing table, the warm light; at the end the warm light fills the frame and the ready room's door (src/walkapproach.js) takes over, as before. Pictures only: no number of the game is read or changed.
// Behind CAMP.flags.cruisertitle (ON; the N row 'Title on the cruiser'; off puts the station back). Her own units: her length is 1, her middle is the origin, her nose is +x, +y is down the screen (the flight's own plan view).
// One canvas texture the size of the game, repainted each frame (the title and the approach share it by its key, so the cut between them is the same picture). The maths (titleCruiserCam, titleCruiserRoof) and her room (titleCruiserRoom) are pure: tests/titlecruiser.mjs runs them in Node.
//   titleCruiserOn()                the switch: the flag is on (the walk-in on or off: the approach is the walk-in's, the picture is the title's)
//   titleCruiserRoom()              the ready room in her units: { x0, x1, y0, y1 }; titleCruiserWindow() its middle { x, y } (what the camera heads for)
//   titleCruiserRoof(p)             0 to 1: how much of the roof over the room is gone at p (0 the wide shot: whole; 1 gone)
//   titleCruiserCam(p, now, box)    the camera at p (0 the wide shot of the title, 1 the room filling the middle of the frame) and the clock (ms: the drift): { s (px a length is), tx, ty (where her middle is on the screen), wx, wy (the room's middle on the screen), light (0 to 1), hw, hh (the light's half size), e, roof }
//   titleCruiserDraw(ctx, p, now, box)    the picture into a 2D context the size of the game (cleared first: the stars and the planet are behind it); box { w, h, ox, oy }: titleCruiserBox()
//   titleCruiserBuild(scene, depth)       the canvas texture and the image that shows it: { g (the image), tex, ctx, cruiser: true }, or null where there is no canvas to make (a stand-in scene)
const TITLECRUISER = {
  key: 'title-cruiser',
  hull: 'sloop',                                          // which hull is drawn: 'sloop' (the flight's 3D-look Sloop, src/look3dpaint.js) or the drawn looks A, B, C below (look)
  W: 1280, H: 720,
  wide: { s: 640, x: 640, y: 300, at: [0, 0] },          // the title's wide shot: her length in px (the bigger size), and where her middle (at, in her units) is on the 1280 by 720 frame: low, under the title and the cards, bow to the right
  drift: { x: 12, y: 5, period: 46000 },                 // a slow sway behind the panels (px, ms for a round); it settles as the dolly begins
  screen: { x: 0.02, y: 0, w: 0.424 },                    // the CENTRE SCREEN of the ready room, the briefing table's lit glass, in the room's own units (its width is 1): its middle and its width (16 by 9); the dolly ends with it filling the whole frame
  room: { x0: -0.45, x1: -0.30, y0: -0.07, y1: 0.07 },   // the ready room: under the bridge block aft of the deck (the berths and their fighters are forward of it), under the roof the dolly opens
  roof: { from: 0.2, to: 0.58 },                         // the roof over the room goes see-through between these two p
  light: { from: 0.6, color: '#ffe2a0', hw: [70, 1000], hh: [46, 560] }, // the dolly's last fifth: the room's light grows from a lit pane to the whole frame
  bay: { door: 0.04, spill: 0.55, guide: { n: 9, gap: 0.07, from: -0.58, y: 0.085 } } // the stern's bay: the door's half width, how far the light spills astern, the guide lights astern (as the rear dock's)
};
const titleCruiserOn = () => typeof campFlag === 'function' && campFlag('cruisertitle'); // (with the walk-in off the title is the cruiser too, without the approach: there is no orbital station to hang there any more)
const titleCruiserEase = p => { const x = Math.max(0, Math.min(1, +p || 0)); return x * x * x * (x * (x * 6 - 15) + 10); }; // (smoother than a smoothstep: the push in starts and ends with no jolt)
function titleCruiserRoom() { return Object.assign({}, TITLECRUISER.room); }
function titleCruiserWindow() { const R = TITLECRUISER.room, K = TITLECRUISER.screen, rw = R.x1 - R.x0; return { x: (R.x0 + R.x1) / 2 + K.x * rw, y: (R.y0 + R.y1) / 2 + K.y * rw }; } // (the place the camera heads for: the middle of the centre screen)
function titleCruiserScreen() { const R = TITLECRUISER.room, K = TITLECRUISER.screen, rw = R.x1 - R.x0, w = K.w * rw, m = titleCruiserWindow(); return { x: m.x, y: m.y, w, h: w * 9 / 16 }; } // the centre screen in her units: the middle and the size
function titleCruiserNear() { return TITLECRUISER.W / titleCruiserScreen().w; } // her length in px at the end of the dolly: the screen is then the whole 1280 wide frame
function titleCruiserRoof(p) { const K = TITLECRUISER.roof; return titleCruiserEase(((+p || 0) - K.from) / (K.to - K.from)); }

// the camera at p: the room goes on a straight line from where it is in the wide shot to the middle of the frame while her size grows evenly (the log of it), so the dolly is one even push in on that room
function titleCruiserCam(p, now, box) {
  const K = TITLECRUISER, e = titleCruiserEase(p), t = (+now || 0) / K.drift.period * 2 * Math.PI, calm = 1 - e, w = titleCruiserWindow();
  const s = Math.exp(Math.log(K.wide.s) + (Math.log(titleCruiserNear()) - Math.log(K.wide.s)) * e);
  const sx0 = K.wide.x + Math.sin(t) * K.drift.x * calm + (w.x - K.wide.at[0]) * K.wide.s, sy0 = K.wide.y + Math.sin(t * 0.7 + 1) * K.drift.y * calm + (w.y - K.wide.at[1]) * K.wide.s; // the room on the screen in the wide shot (the drift moves her all together)
  const wx = sx0 + (K.W / 2 - sx0) * e, wy = sy0 + (K.H / 2 - sy0) * e;
  const k = Math.max(0, Math.min(1, ((+p || 0) - K.light.from) / (1 - K.light.from))), l = k * k;
  return { s, tx: wx - w.x * s, ty: wy - w.y * s, wx, wy, light: k, hw: K.light.hw[0] + (Math.max(K.light.hw[1], box ? box.w : 0) - K.light.hw[0]) * l, hh: K.light.hh[0] + (Math.max(K.light.hh[1], box ? box.h : 0) - K.light.hh[0]) * l, e, roof: titleCruiserRoof(p) };
}
// where the centre screen is on the frame at this camera (the object titleCruiserCam gave): { x, y, w, h } in the 1280 by 720 frame's own numbers; at p = 1 it is { 0, 0, 1280, 720 }
function titleCruiserScreenRect(c) { const S = titleCruiserScreen(), w = S.w * c.s, h = S.h * c.s; return { x: c.wx - w / 2, y: c.wy - h / 2, w, h }; }
// the room the picture has: the game's size now (the window's shape when the title has taken it, src/fillwindow.js) and where the 1280 by 720 frame starts in it: { w, h, ox, oy }; never less than the frame
function titleCruiserBox() {
  const K = TITLECRUISER, f = typeof fillW === 'function' && typeof fillH === 'function' && typeof fillOx === 'function' && typeof fillOy === 'function' ? { w: fillW(), h: fillH(), ox: fillOx(), oy: fillOy() } : { w: K.W, h: K.H, ox: 0, oy: 0 };
  return { w: Math.max(K.W, f.w | 0), h: Math.max(K.H, f.h | 0), ox: f.ox | 0, oy: f.oy | 0 };
}

// the bay's light and guide lights ASTERN of her, under the hull (the rear dock's: an amber spill through the open door and a line of lamps with a pulse running in), in her units under the caller's transform
function titleCruiserStern(ctx, s, now) {
  const K = TITLECRUISER, B = K.bay, px = n => n / s, G = B.guide, per = G.n * 0.16, ph = ((now || 0) / 1000 % per) / per;
  const poly = (pts, fill) => { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); };
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createLinearGradient(-0.5, 0, -0.5 - B.spill, 0); g.addColorStop(0, 'rgba(255,180,84,0.5)'); g.addColorStop(1, 'rgba(255,180,84,0)');
  poly([[-0.5, -B.door], [-0.5, B.door], [-0.5 - B.spill, 0.2], [-0.5 - B.spill, -0.2]], g);
  ctx.restore();
  for (let i = 0; i < G.n; i++) { const x = G.from - i * G.gap, pulse = Math.max(0, 1 - Math.abs(i / G.n - (1 - ph)) * 3.2), r = px(2.6) + 0.005 + 0.004 * pulse;
    [-1, 1].forEach(sd => { ctx.fillStyle = 'rgba(107,255,154,' + (0.3 + 0.7 * pulse) + ')'; ctx.beginPath(); ctx.arc(x, sd * G.y, r, 0, 7); ctx.fill(); });
    ctx.fillStyle = 'rgba(207,230,255,' + (0.2 + 0.8 * pulse) + ')'; ctx.beginPath(); ctx.arc(x, 0, r * 0.7, 0, 7); ctx.fill(); }
}
// the bay's door on her stern, over the hull: an amber lip round a dark slot and a lit threshold
function titleCruiserDoor(ctx, s) {
  const D = TITLECRUISER.bay.door, px = n => n / s;
  ctx.fillStyle = '#2a1d10'; ctx.fillRect(-0.506, -D, 0.04, D * 2);
  ctx.fillStyle = '#ffb454'; ctx.fillRect(-0.51, -D - px(2), 0.008, D * 2 + px(4)); ctx.fillRect(-0.51, -D - px(2), 0.05, px(2)); ctx.fillRect(-0.51, D, 0.05, px(2));
  ctx.fillStyle = '#ffd890'; ctx.fillRect(-0.518, -D * 0.7, 0.01, D * 1.4);
}
// THE READY ROOM from above (Troy, 8 Dec 2026: "the zooming into the room way better": a real, detailed room, not flat shapes), drawn in ROOM units (its width is 1, +x toward the bow, +y down the screen, the origin in its middle) at u px a unit, under the caller's transform:
// the floor (plates, rivets, a hazard strip before the door), the aft wall's three view windows on the stars and the planet's limb with a console and a chair at each, lockers along both sides, the sliding door on the bow wall, the briefing table (a lit map: rings, the planet, a route, the wing's ships) and four of the crew round it,
// the warm light over it and the shadows under everything. `open` (0 to 1) is how much of the roof is gone: the warm light comes up with it. No random number: every speck is a function of its place.
const TCR = { hx: 0.5, hy: 0.4665, wall: 0.034, skin: ['#e0b48c', '#b9835a', '#f0c9a4', '#8d5a3c'], skinShadow: '#7a4a30' };
const tcrHash = (a, b) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };
function tcrEllipse(ctx, x, y, rx, ry, rot, fill, stroke, lw) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot || 0, 0, 7); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); } }
function tcrRound(ctx, x, y, w, h, r, fill, stroke, lw) { ctx.beginPath(); if (typeof ctx.roundRect === 'function') ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); } }
function tcrPerson(ctx, x, y, face, col, hair, skin, k, px, an, look) { // one of the crew from above, facing `face` (rad); k the size; an { T, i }: they breathe, turn their head and now and then reach to the map; look { hair: 'short' | 'tail' | 'curls' | 'cap', skinDark }: four people, four shapes
  const T = an ? an.T : 0, id = an ? an.i : 0, br = 1 + 0.016 * Math.sin(T * 1.7 + id * 1.3), roll = 0.035 * Math.sin(T * 0.7 + id * 2.1), Lk = look || { hair: 'short' };
  const lx = Math.cos(-face - Math.PI * 0.75), ly = Math.sin(-face - Math.PI * 0.75);                                         // (the light from the upper left of the room, in this figure's own turn)
  const shade = (c0, c1, r) => { const g = ctx.createLinearGradient(-lx * r, -ly * r, lx * r, ly * r); g.addColorStop(0, c0); g.addColorStop(1, c1); return g; };
  ctx.save(); ctx.translate(x, y); ctx.rotate(face); ctx.scale(k, k);
  { const sg = ctx.createRadialGradient(-0.004, 0.012, 0.01, -0.004, 0.012, 0.1); sg.addColorStop(0, 'rgba(0,0,0,0.42)'); sg.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = sg; ctx.beginPath(); ctx.ellipse(-0.004 - lx * 0.012, 0.012 - ly * 0.012, 0.062, 0.1 * br, 0, 0, 7); ctx.fill(); } // (a soft shadow, thrown away from the light)
  const gp = ((T * 0.11) + id * 0.27) % 1, reach = gp < 0.16 ? Math.sin(gp / 0.16 * Math.PI) : 0, who = id % 2 ? 1 : -1;
  [-1, 1].forEach(sd => { const rr = sd === who ? reach : 0, hx = 0.09 + 0.012 * Math.sin(T * 1.1 + id + sd) + 0.085 * rr, hy = sd * 0.05 * (1 - 0.7 * rr) + 0.008 * Math.cos(T * 0.9 + id * 2 + sd * 1.3), cx = 0.05 + 0.03 * rr, cy = sd * 0.082;
    ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(4,9,18,0.8)'; ctx.lineWidth = 0.03; ctx.beginPath(); ctx.moveTo(0.004, sd * 0.068 * br); ctx.quadraticCurveTo(cx, cy, hx, hy); ctx.stroke();           // (the sleeve's outline)
    ctx.strokeStyle = shade(col[2], col[0], 0.06); ctx.lineWidth = 0.025; ctx.beginPath(); ctx.moveTo(0.004, sd * 0.068 * br); ctx.quadraticCurveTo(cx, cy, hx, hy); ctx.stroke();                              // (the sleeve, lit on its lit side)
    ctx.strokeStyle = 'rgba(255,255,255,0.14)'; ctx.lineWidth = 0.005; ctx.beginPath(); ctx.moveTo(0.004, sd * 0.062 * br); ctx.quadraticCurveTo(cx, cy - sd * 0.004, hx, hy - sd * 0.004); ctx.stroke();      // (a seam highlight)
    const ex = hx - 0.02 * (hx - cx) / Math.max(0.01, Math.hypot(hx - cx, hy - cy)); tcrEllipse(ctx, ex, hy - (hy - cy) * 0.02, 0.0135, 0.0135, 0, col[1], 'rgba(4,9,18,0.7)', px(1)); // (the cuff)
    tcrEllipse(ctx, hx + 0.007, hy, 0.0145, 0.0115, 0, shade(skin, TCR.skinShadow || '#8d5a3c', 0.014), 'rgba(4,9,18,0.65)', px(1)); // (the hand)
    ctx.strokeStyle = 'rgba(4,9,18,0.45)'; ctx.lineWidth = px(0.9); for (let f = -1; f <= 1; f++) { ctx.beginPath(); ctx.moveTo(hx + 0.012, hy + f * 0.004); ctx.lineTo(hx + 0.02, hy + f * 0.0055); ctx.stroke(); } // (the fingers)
    if (rr > 0.3) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const hg = ctx.createRadialGradient(hx + 0.02, hy, 0, hx + 0.02, hy, 0.05); hg.addColorStop(0, 'rgba(120,230,255,' + 0.5 * rr + ')'); hg.addColorStop(1, 'rgba(120,230,255,0)'); ctx.fillStyle = hg; ctx.fillRect(hx - 0.04, hy - 0.06, 0.12, 0.12); ctx.restore(); } });
  ctx.save(); ctx.rotate(roll); ctx.scale(1, br);
  tcrEllipse(ctx, -0.03, 0, 0.022, 0.04, 0, '#1b2433', 'rgba(4,9,18,0.8)', px(1));                                         // (the pack on the back: a life-support box)
  ctx.fillStyle = 'rgba(79,211,255,0.7)'; ctx.fillRect(-0.04, -0.012, px(2), 0.024);
  tcrEllipse(ctx, 0, 0, 0.044, 0.084, 0, shade(col[2], col[0], 0.09), 'rgba(4,9,18,0.85)', px(1.4));                      // (the shoulders and the back, lit on the side to the light)
  ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, 0.044, 0.084, 0, 0, 7); ctx.clip(); ctx.strokeStyle = 'rgba(4,9,18,0.3)'; ctx.lineWidth = px(1); ctx.beginPath(); ctx.moveTo(-0.044, 0); ctx.lineTo(0.044, 0); ctx.moveTo(0.018, -0.084); ctx.quadraticCurveTo(0.03, 0, 0.018, 0.084); ctx.stroke(); ctx.fillStyle = 'rgba(4,9,18,0.22)'; ctx.fillRect(-0.044, -0.01, 0.014, 0.02); ctx.restore(); // (a seam down the back, the yoke, the pack's straps)
  [-1, 1].forEach(sd => { tcrEllipse(ctx, 0.004, sd * 0.07, 0.019, 0.016, 0, shade(col[2], col[1], 0.02), 'rgba(4,9,18,0.7)', px(1)); tcrEllipse(ctx, 0.002, sd * 0.07, 0.007, 0.006, 0, col[3]); }); // (the shoulders' caps, with the wing's patch)
  tcrEllipse(ctx, 0.01, 0, 0.018, 0.016, 0, 'rgba(4,9,18,0.5)');                                                           // (the collar's dark ring: the neck)
  ctx.restore();
  const ha = 0.38 * Math.sin(T * 0.45 + id * 1.9) + 0.25 * reach * (who > 0 ? 1 : -1);
  ctx.save(); ctx.translate(0.008, 0); ctx.rotate(ha);
  [-1, 1].forEach(sd => tcrEllipse(ctx, -0.002, sd * 0.032, 0.007, 0.009, 0, skin, 'rgba(4,9,18,0.5)', px(0.8)));            // (the ears)
  tcrEllipse(ctx, -0.004, 0, 0.036, 0.034, 0, shade(skin, TCR.skinShadow || '#8d5a3c', 0.034), 'rgba(4,9,18,0.7)', px(1.1)); // (the head, shaded)
  if (Lk.hair === 'tail') { const sw = 0.012 * Math.sin(T * 1.2 + id); ctx.fillStyle = hair; ctx.beginPath(); ctx.ellipse(-0.052, sw, 0.026, 0.011, sw * 3, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(4,9,18,0.6)'; ctx.lineWidth = px(0.9); ctx.stroke(); tcrEllipse(ctx, -0.03, 0, 0.007, 0.012, 0, col[3]); } // (a ponytail with its tie)
  if (Lk.hair === 'curls') { ctx.fillStyle = hair; for (let c = 0; c < 9; c++) { const an2 = Math.PI * (0.45 + c * 0.14); tcrEllipse(ctx, -0.006 + Math.cos(an2) * 0.03, Math.sin(an2) * 0.032, 0.012, 0.012, 0, hair, 'rgba(4,9,18,0.4)', px(0.8)); } }
  else if (Lk.hair === 'cap') { ctx.fillStyle = hair; ctx.beginPath(); ctx.ellipse(-0.008, 0, 0.034, 0.033, 0, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(4,9,18,0.7)'; ctx.lineWidth = px(1); ctx.stroke(); ctx.fillStyle = col[1]; ctx.beginPath(); ctx.ellipse(0.028, 0, 0.016, 0.026, 0, -Math.PI / 2, Math.PI / 2); ctx.fill(); ctx.stroke(); tcrEllipse(ctx, -0.012, -0.008, 0.012, 0.008, 0.5, 'rgba(255,255,255,0.14)'); } // (a flat cap with its peak)
  else { ctx.fillStyle = hair; ctx.beginPath(); ctx.ellipse(-0.014, 0, 0.035, 0.034, 0, Math.PI * 0.5, Math.PI * 1.5); ctx.lineTo(-0.002, 0); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = px(1.2); ctx.beginPath(); ctx.ellipse(-0.016, -0.004, 0.026, 0.024, 0, Math.PI * 0.95, Math.PI * 1.4); ctx.stroke(); ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = px(0.9); for (let h = -2; h <= 2; h++) { ctx.beginPath(); ctx.moveTo(-0.044, h * 0.012); ctx.lineTo(-0.014, h * 0.011); ctx.stroke(); } }
  if (Lk.hair !== 'cap') { ctx.strokeStyle = '#1d2a3c'; ctx.lineWidth = px(2.2); ctx.beginPath(); ctx.arc(-0.004, 0, 0.037, -Math.PI * 0.5, Math.PI * 0.5); ctx.stroke(); }                           // (the headset's band over the crown)
  tcrEllipse(ctx, 0.0, 0.037, 0.0085, 0.011, 0, '#4fd3ff', 'rgba(4,9,18,0.7)', px(0.8)); tcrEllipse(ctx, 0.0, -0.037, 0.0085, 0.011, 0, '#2a3b52', 'rgba(4,9,18,0.7)', px(0.8)); // (the ear-cups)
  tcrEllipse(ctx, 0.026, 0.0, 0.007, 0.0055, 0, 'rgba(4,9,18,0.2)');                                                      // (the brow, so a turn is seen)
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; tcrEllipse(ctx, 0.014, 0, 0.02, 0.028, 0, 'rgba(79,211,255,0.12)'); ctx.restore(); // (the map's blue on the face)
  ctx.restore(); ctx.restore();
}
// a hand of the ship crossing the room (a loop of ~19 s: in at the bow door, along the end of the table to look at the map from one side, then the other, and out): its place and heading at T seconds
const TCR_WALK = [[0.56, 0.0, 0], [0.33, 0.0, 2.4], [0.33, -0.2, 3.8], [0.33, -0.2, 6.0], [0.33, 0.2, 10.0], [0.33, 0.2, 12.2], [0.33, 0.0, 13.8], [0.56, 0.0, 16.2], [0.56, 0.0, 19]];
function tcrWalkAt(T) {
  const W = TCR_WALK, t = (+T || 0) % W[W.length - 1][2]; let i = 1; while (i < W.length - 1 && t > W[i][2]) i++;
  const a = W[i - 1], b = W[i], f = Math.max(0, Math.min(1, (t - a[2]) / Math.max(1e-6, b[2] - a[2]))), e = f * f * (3 - 2 * f), dx = b[0] - a[0], dy = b[1] - a[1], moving = Math.abs(dx) + Math.abs(dy) > 0.001;
  return { x: a[0] + dx * e, y: a[1] + dy * e, face: moving ? Math.atan2(dy, dx) : Math.PI, moving, f };
}
function tcrWalker(ctx, w, T, px) { // the one on his feet, from above: feet that step, arms that swing, shoulders and a head turned to where he goes (or to the table when he stands)
  const sw = w.moving ? Math.sin(T * 6.2) : 0, k = 1.0;
  ctx.save(); ctx.translate(w.x, w.y); ctx.rotate(w.face); ctx.scale(k, k);
  tcrEllipse(ctx, -0.004, 0.012, 0.045, 0.07, 0, 'rgba(0,0,0,0.38)');
  tcrEllipse(ctx, 0.032 * sw + 0.01, 0.02, 0.022, 0.011, 0, '#101a28', 'rgba(150,185,220,0.3)', px(1)); tcrEllipse(ctx, -0.032 * sw + 0.01, -0.02, 0.022, 0.011, 0, '#101a28', 'rgba(150,185,220,0.3)', px(1)); // (the feet, one forward as the other goes back)
  [-1, 1].forEach(sd => { const sx = -sd * sw * 0.04; ctx.strokeStyle = '#3d4d63'; ctx.lineCap = 'round'; ctx.lineWidth = 0.02; ctx.beginPath(); ctx.moveTo(0, sd * 0.06); ctx.lineTo(sx + 0.005, sd * 0.07); ctx.stroke(); tcrEllipse(ctx, sx + 0.012, sd * 0.07, 0.012, 0.01, 0, TCR.skin[0]); }); // (the arms swinging against the feet)
  const g = ctx.createLinearGradient(0, -0.07, 0, 0.07); g.addColorStop(0, '#2a3b52'); g.addColorStop(0.5, '#4f6a8a'); g.addColorStop(1, '#2a3b52');
  tcrEllipse(ctx, 0, 0, 0.036, 0.07, sw * 0.1, g, 'rgba(5,10,20,0.7)', px(1.2)); tcrEllipse(ctx, -0.004, 0, 0.012, 0.03, 0, '#ffb454');                // (the shoulders, a stripe down the back)
  tcrEllipse(ctx, 0.01, 0, 0.03, 0.03, 0, TCR.skin[3], 'rgba(5,10,20,0.6)', px(1)); ctx.fillStyle = '#16100c'; ctx.beginPath(); ctx.ellipse(0.0, 0, 0.03, 0.03, 0, Math.PI * 0.55, Math.PI * 1.45); ctx.fill();
  ctx.restore();
}
function titleCruiserRoomPaint(ctx, u, open, now) { // now: the clock in ms, for the few things that move (the map's sweep and rings, the route, the lamps' breath)
  const K = TCR, T = (+now || 0) / 1000, hx = K.hx, hy = K.hy, px = n => n / u, wl = K.wall;
  ctx.save(); ctx.beginPath(); ctx.rect(-hx, -hy, 1, hy * 2); ctx.clip();
  // the floor: dark plating with seams, and rivets where they cross (close up)
  const fl = ctx.createLinearGradient(0, -hy, 0, hy); fl.addColorStop(0, '#14283f'); fl.addColorStop(0.5, '#21405f'); fl.addColorStop(1, '#14283f'); ctx.fillStyle = fl; ctx.fillRect(-hx, -hy, 1, hy * 2);
  ctx.strokeStyle = 'rgba(190,220,250,0.13)'; ctx.lineWidth = px(1.2); ctx.beginPath(); for (let i = 1; i < 8; i++) { const x = -hx + i / 8; ctx.moveTo(x, -hy); ctx.lineTo(x, hy); } for (let j = -4; j <= 4; j++) { ctx.moveTo(-hx, j * 0.1166); ctx.lineTo(hx, j * 0.1166); } ctx.stroke();
  if (u > 220) { ctx.fillStyle = 'rgba(190,220,250,0.25)'; for (let i = 1; i < 8; i++) for (let j = -4; j <= 4; j++) { const x = -hx + i / 8, y = j * 0.1166; [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(q => { ctx.beginPath(); ctx.arc(x + q[0] * 0.012, y + q[1] * 0.012, px(1.4), 0, 7); ctx.fill(); }); } }
  for (let i = 0; i < 40; i++) { const x = -hx + tcrHash(i, 3) * 1, y = -hy + tcrHash(i, 7) * hy * 2; ctx.fillStyle = 'rgba(8,16,28,' + (0.05 + 0.1 * tcrHash(i, 9)) + ')'; ctx.fillRect(x, y, 0.02 + 0.05 * tcrHash(i, 5), px(1.5)); } // (scuffs)
  // DEPTH IN THE FLOOR (card space-game-polish-title-to-room: "looks cheap"): the walls' shade soaking in, two lamp pools with a slow breath, a lane painted round the table and its stencilled arrows, cable runs and floor vents
  const ao = (x0, y0, x1, y1, a) => { const g = ctx.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, 'rgba(2,6,12,' + a + ')'); g.addColorStop(1, 'rgba(2,6,12,0)'); ctx.fillStyle = g; };
  ao(0, -hy, 0, -hy + 0.07, 0.5); ctx.fillRect(-hx, -hy, 1, 0.07); ao(0, hy, 0, hy - 0.07, 0.5); ctx.fillRect(-hx, hy - 0.07, 1, 0.07); ao(-hx, 0, -hx + 0.07, 0, 0.45); ctx.fillRect(-hx, -hy, 0.07, hy * 2); ao(hx, 0, hx - 0.07, 0, 0.45); ctx.fillRect(hx - 0.07, -hy, 0.07, hy * 2);
  [[-0.2, -0.02, 0.2], [0.25, 0.02, 0.17]].forEach((l, i) => { const br = 0.5, lg = ctx.createRadialGradient(l[0], l[1], 0, l[0], l[1], l[2]); lg.addColorStop(0, 'rgba(255,236,190,' + (0.10 + 0.04 * br) * (0.4 + 0.6 * open) + ')'); lg.addColorStop(1, 'rgba(255,236,190,0)'); ctx.fillStyle = lg; ctx.fillRect(-hx, -hy, 1, hy * 2); });
  ctx.save(); ctx.strokeStyle = 'rgba(255,184,84,0.5)'; ctx.lineWidth = px(2); ctx.setLineDash([0.03, 0.02]); tcrRound(ctx, 0.02 - 0.27, -0.185, 0.54, 0.37, 0.09, null, 'rgba(255,184,84,0.38)', px(2)); ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(190,220,250,0.16)'; [[-0.36, 0.0], [0.36, 0.0]].forEach(a => { const d = a[0] < 0 ? 1 : -1; ctx.beginPath(); ctx.moveTo(a[0] + d * 0.03, 0); ctx.lineTo(a[0] - d * 0.015, -0.03); ctx.lineTo(a[0] - d * 0.015, 0.03); ctx.closePath(); ctx.fill(); });
  ctx.strokeStyle = '#0a121d'; ctx.lineCap = 'round'; ctx.lineWidth = 0.011; ctx.beginPath(); ctx.moveTo(-0.22, 0.4); ctx.bezierCurveTo(-0.2, 0.3, -0.1, 0.22, 0.0, 0.14); ctx.moveTo(0.3, -0.4); ctx.bezierCurveTo(0.28, -0.3, 0.18, -0.22, 0.1, -0.14); ctx.stroke();
  ctx.strokeStyle = 'rgba(120,160,200,0.18)'; ctx.lineWidth = 0.003; ctx.beginPath(); ctx.moveTo(-0.22, 0.4); ctx.bezierCurveTo(-0.2, 0.3, -0.1, 0.22, 0.0, 0.14); ctx.stroke();
  [[-0.39, 0.22], [0.2, -0.3]].forEach(v => { tcrRound(ctx, v[0], v[1], 0.06, 0.05, 0.005, '#0c1624', 'rgba(150,185,220,0.35)', px(1)); ctx.strokeStyle = 'rgba(150,185,220,0.35)'; ctx.lineWidth = px(1); ctx.beginPath(); for (let k = 1; k < 5; k++) { ctx.moveTo(v[0] + 0.004, v[1] + k * 0.01); ctx.lineTo(v[0] + 0.056, v[1] + k * 0.01); } ctx.stroke(); });
  ctx.restore();
  // a hazard strip before the bow door
  ctx.save(); ctx.beginPath(); ctx.rect(0.35, -0.2, 0.15, 0.4); ctx.clip(); ctx.fillStyle = '#c9a02a'; ctx.fillRect(0.35, -0.2, 0.15, 0.4); ctx.strokeStyle = '#1a1710'; ctx.lineWidth = 0.014; for (let i = -12; i < 24; i++) { ctx.beginPath(); ctx.moveTo(0.35 + i * 0.03, -0.2); ctx.lineTo(0.35 + i * 0.03 + 0.4, 0.2); ctx.stroke(); } ctx.fillStyle = 'rgba(20,38,60,0.18)'; ctx.fillRect(0.35, -0.2, 0.15, 0.4); ctx.restore();
  // the aft wall: a bulkhead with three view windows on the stars, the planet's limb in the middle one
  ctx.fillStyle = '#0d1827'; ctx.fillRect(-hx, -hy, 0.13, hy * 2);
  [-0.27, 0, 0.27].forEach((y, i) => {
    const wx = -hx + 0.012, ww = 0.1, wh = 0.2, gl = ctx.createLinearGradient(wx, 0, wx + ww, 0); gl.addColorStop(0, '#050a14'); gl.addColorStop(1, '#0e2240');
    tcrRound(ctx, wx, y - wh / 2, ww, wh, 0.012, gl, '#6d8db4', px(2));
    ctx.save(); ctx.beginPath(); ctx.rect(wx, y - wh / 2, ww, wh); ctx.clip(); for (let k = 0; k < 26; k++) { ctx.fillStyle = 'rgba(255,255,255,' + (0.3 + 0.7 * tcrHash(k, i + 11)) + ')'; ctx.fillRect(wx + tcrHash(k, i) * ww, y - wh / 2 + tcrHash(k + 50, i) * wh, px(1.6), px(1.6)); }
    if (i === 1) { const pg = ctx.createRadialGradient(wx + ww + 0.04, y + 0.02, 0.01, wx + ww + 0.04, y + 0.02, 0.19); pg.addColorStop(0, '#f0b27a'); pg.addColorStop(0.7, '#a4552f'); pg.addColorStop(1, '#3a1a12'); ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(wx + ww + 0.04, y + 0.02, 0.15, 0, 7); ctx.fill(); }
    ctx.fillStyle = 'rgba(190,230,255,0.10)'; ctx.beginPath(); ctx.moveTo(wx, y - wh / 2); ctx.lineTo(wx + ww * 0.5, y - wh / 2); ctx.lineTo(wx, y - wh * 0.05); ctx.closePath(); ctx.fill(); ctx.restore();   // (a glint on the glass)
    // the console under the window, a lit screen, keys, and the chair behind it
    const cx = -hx + 0.135; tcrRound(ctx, cx, y - 0.085, 0.07, 0.17, 0.01, '#243449', '#06101c', px(1.5)); tcrRound(ctx, cx + 0.008, y - 0.072, 0.03, 0.144, 0.006, '#0a2a40', null);
    ctx.fillStyle = i === 1 ? 'rgba(104,245,170,0.85)' : 'rgba(79,211,255,0.85)'; for (let k = 0; k < 7; k++) ctx.fillRect(cx + 0.012, y - 0.066 + k * 0.02, 0.012 + 0.012 * tcrHash(k, i + 4), px(2.2));   // (the screen's lines)
    ctx.fillStyle = '#7f98b4'; for (let a = 0; a < 3; a++) for (let b = 0; b < 6; b++) ctx.fillRect(cx + 0.045 + a * 0.006, y - 0.07 + b * 0.025, px(2.5), px(2.5));   // (the keys)
    tcrEllipse(ctx, cx + 0.115, y, 0.034, 0.04, 0, '#2f3f55', '#0a131f', px(1.5)); tcrRound(ctx, cx + 0.135, y - 0.03, 0.012, 0.06, 0.005, '#4a6180', null);   // (the chair and its headrest)
  });
  // lockers along both side walls: a door each with a seam, a handle, vents and a tag
  [-1, 1].forEach(sd => { for (let i = 0; i < 6; i++) { const x = -0.34 + i * 0.1 + 0.005, y = sd < 0 ? -hy + 0.012 : hy - 0.012 - 0.062; tcrRound(ctx, x, y, 0.09, 0.062, 0.006, '#3a526e', '#0a131f', px(1.5)); ctx.fillStyle = '#a9c6e8'; ctx.fillRect(x + 0.04, y + (sd < 0 ? 0.04 : 0.014), 0.012, px(3)); ctx.strokeStyle = 'rgba(5,10,20,0.5)'; ctx.lineWidth = px(1); ctx.beginPath(); ctx.moveTo(x + 0.045, y); ctx.lineTo(x + 0.045, y + 0.062); ctx.stroke(); for (let v = 0; v < 3; v++) { ctx.beginPath(); ctx.moveTo(x + 0.008, y + (sd < 0 ? 0.012 : 0.034) + v * 0.007); ctx.lineTo(x + 0.034, y + (sd < 0 ? 0.012 : 0.034) + v * 0.007); ctx.stroke(); } ctx.fillStyle = i % 3 === 0 ? '#ffb454' : '#6bff9a'; ctx.fillRect(x + 0.06, y + (sd < 0 ? 0.008 : 0.04), 0.018, px(2.2)); } });
  // the bow door: two leaves slid apart, lit at the edges, and the hangar's light beyond
  ctx.fillStyle = '#3d5878'; ctx.fillRect(hx - 0.045, -hy, 0.045, hy - 0.16); ctx.fillRect(hx - 0.045, 0.16, 0.045, hy - 0.16); ctx.fillStyle = 'rgba(255,184,84,0.9)'; ctx.fillRect(hx - 0.048, -0.16, px(3), 0.32); ctx.fillStyle = '#8fa8c4'; ctx.fillRect(hx - 0.045, -0.16, 0.045, px(3)); ctx.fillRect(hx - 0.045, 0.16 - px(3), 0.045, px(3));
  // the briefing table: a thick dark rim, a lit glass top and the map on it: a grid, rings round the planet, the route and the wing's ships
  const tx = 0.02, tw = 0.46, th = 0.424 * 9 / 16 + 0.036, rO = 0.014, rI = 0; // the glass is EXACTLY the centre screen (0.424 wide, 16 by 9: titleCruiserScreen), so the screen that fades in over it sits in the desk's frame with the same corners
  tcrRound(ctx, tx - tw / 2 + 0.012, -th / 2 + 0.016, tw, th, rO, 'rgba(0,0,0,0.4)', null);                                                            // (its shadow)
  tcrRound(ctx, tx - tw / 2, -th / 2, tw, th, rO, '#0b1522', '#3a526e', px(2));
  { const bg = ctx.createLinearGradient(tx - tw / 2, -th / 2, tx + tw / 2, th / 2); bg.addColorStop(0, 'rgba(200,230,255,0.7)'); bg.addColorStop(0.5, 'rgba(90,120,150,0.15)'); bg.addColorStop(1, 'rgba(0,0,0,0.7)'); tcrRound(ctx, tx - tw / 2 + 0.003, -th / 2 + 0.003, tw - 0.006, th - 0.006, rO - 0.003, null, bg, px(2.4)); } // (the rim's edge: lit upper left, dark lower right)
  const tg = ctx.createLinearGradient(0, -th / 2, 0, th / 2); tg.addColorStop(0, '#0f3a60'); tg.addColorStop(1, '#0a2640'); tcrRound(ctx, tx - tw / 2 + 0.018, -th / 2 + 0.018, tw - 0.036, th - 0.036, rI, tg, null);
  ctx.save(); ctx.beginPath(); if (typeof ctx.roundRect === 'function') ctx.roundRect(tx - tw / 2 + 0.018, -th / 2 + 0.018, tw - 0.036, th - 0.036, rI); else ctx.rect(tx - tw / 2 + 0.018, -th / 2 + 0.018, tw - 0.036, th - 0.036); ctx.clip();
  ctx.strokeStyle = 'rgba(79,211,255,0.18)'; ctx.lineWidth = px(1); ctx.beginPath(); for (let i = -6; i <= 6; i++) { ctx.moveTo(tx + i * 0.035, -th / 2); ctx.lineTo(tx + i * 0.035, th / 2); } for (let j = -4; j <= 4; j++) { ctx.moveTo(tx - tw / 2, j * 0.035); ctx.lineTo(tx + tw / 2, j * 0.035); } ctx.stroke();
  [0.05, 0.085, 0.12].forEach((r, i) => tcrEllipse(ctx, tx - 0.07, 0, r, r * 0.8, 0, null, 'rgba(79,211,255,' + (0.5 - i * 0.12) + ')', px(1.5)));   // (rings round the planet)
  const pg2 = ctx.createRadialGradient(tx - 0.08, -0.008, 0.004, tx - 0.07, 0, 0.034); pg2.addColorStop(0, '#f5c28a'); pg2.addColorStop(1, '#b9633a'); tcrEllipse(ctx, tx - 0.07, 0, 0.032, 0.032, 0, pg2, 'rgba(255,200,140,0.8)', px(1)); [[-0.01, 0.01, 0.006], [0.01, -0.012, 0.005], [0.002, 0.018, 0.004]].forEach(c => tcrEllipse(ctx, tx - 0.07 + c[0], c[1], c[2], c[2], 0, 'rgba(120,50,25,0.6)'));  // (the planet, craters)
  ctx.strokeStyle = 'rgba(255,184,84,0.95)'; ctx.lineWidth = px(2); ctx.setLineDash([0.012, 0.01]); ctx.beginPath(); ctx.moveTo(tx - 0.04, -0.01); ctx.bezierCurveTo(tx + 0.03, -0.09, tx + 0.1, -0.05, tx + 0.15, -0.075); ctx.stroke(); ctx.setLineDash([]);   // (the route)
  tcrEllipse(ctx, tx + 0.15, -0.075, 0.009, 0.009, 0, '#ffb454'); tcrEllipse(ctx, tx + 0.15, -0.075, 0.018, 0.018, 0, null, 'rgba(255,184,84,0.7)', px(1.2));
  [[0.04, 0.06], [0.07, 0.075], [0.085, 0.045]].forEach(q => { ctx.fillStyle = '#e8f6ff'; ctx.beginPath(); ctx.moveTo(tx + q[0] + 0.014, q[1]); ctx.lineTo(tx + q[0] - 0.008, q[1] - 0.008); ctx.lineTo(tx + q[0] - 0.008, q[1] + 0.008); ctx.closePath(); ctx.fill(); });   // (the wing's three ships)
  ctx.fillStyle = 'rgba(79,211,255,0.7)'; for (let k = 0; k < 16; k++) ctx.fillRect(tx - 0.2 + k * 0.026, th / 2 - 0.04, 0.016, px(2)); ctx.restore();
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; tcrRound(ctx, tx - tw / 2 + 0.018, -th / 2 + 0.018, tw - 0.036, th - 0.036, rI, null, 'rgba(79,211,255,0.7)', px(2.5)); const hg = ctx.createRadialGradient(tx, 0, 0, tx, 0, 0.34); hg.addColorStop(0, 'rgba(79,211,255,0.20)'); hg.addColorStop(1, 'rgba(79,211,255,0)'); ctx.fillStyle = hg; ctx.fillRect(-hx, -hy, 1, hy * 2); ctx.restore();   // (the map's own light on the floor and the crew)
  // the crew round the table: Hale and Noor on one side, Pim and Arjun on the other, all looking at the map
  const blue = ['#25507f', '#1d3d63', '#3a74b3', '#ffb454'], teal = ['#1f6f68', '#185650', '#2f9b92', '#ff6b8a'], org = ['#a85e1e', '#85491a', '#d98b3a', '#ffe08a'], grey = ['#4a5a44', '#38442f', '#6c7f62', '#9fb3c8'];
  [[tx - 0.11, -0.305, 1], [tx + 0.09, -0.305, 1], [tx - 0.07, 0.305, -1], [tx + 0.14, 0.305, -1]].forEach(c => { tcrRound(ctx, c[0] - 0.047 + 0.006, c[1] - 0.03 + 0.012, 0.094, 0.06, 0.02, 'rgba(0,0,0,0.35)', null); const cg = ctx.createLinearGradient(0, c[1] - 0.03, 0, c[1] + 0.03); cg.addColorStop(0, '#2c3d55'); cg.addColorStop(1, '#1a2536'); tcrRound(ctx, c[0] - 0.047, c[1] - 0.03, 0.094, 0.06, 0.02, cg, '#08111c', px(1.5)); ctx.fillStyle = 'rgba(190,220,250,0.18)'; ctx.fillRect(c[0] - 0.036, c[1] - 0.02 * c[2] - 0.004, 0.072, px(2)); }); // (their chairs: the shadow, the seat, a glint on the back)
  const cl = typeof crewLookStyle === 'function' ? crewLookStyle() : null;                                                      // Troy, 10 Dec: the crew in the cartoon look he picked (src/crewlook.js; ?crew=d or ?crew=f; ?crew=0 the first figures)
  if (cl) [[tx - 0.11, -0.235, Math.PI / 2, 'hale'], [tx + 0.09, -0.235, Math.PI / 2, 'noor'], [tx - 0.07, 0.235, -Math.PI / 2, 'pim'], [tx + 0.14, 0.235, -Math.PI / 2, 'arjun']].forEach(c => CREWLOOK.figure(ctx, cl, CREWLOOK.BYID[c[3]], c[0], c[1], 1, c[2], 620));
  else {
    tcrPerson(ctx, tx - 0.11, -0.235, Math.PI / 2, blue, '#1b130d', TCR.skin[0], 1, px, { T: 0, i: 0 }, { hair: 'short' });
    tcrPerson(ctx, tx + 0.09, -0.235, Math.PI / 2, teal, '#0f0b0a', TCR.skin[1], 0.96, px, { T: 0, i: 1 }, { hair: 'tail' });
    tcrPerson(ctx, tx - 0.07, 0.235, -Math.PI / 2, org, '#c98a3a', TCR.skin[2], 0.82, px, { T: 0, i: 2 }, { hair: 'curls' });
    tcrPerson(ctx, tx + 0.14, 0.235, -Math.PI / 2, grey, '#6b5a48', TCR.skin[3], 1.04, px, { T: 0, i: 3 }, { hair: 'cap' });
  }
  [[tx - 0.2, -0.17, 0.5], [tx + 0.25, 0.17, -0.4], [tx - 0.16, 0.175, 0.2]].forEach((d, i) => { ctx.save(); ctx.translate(d[0], d[1]); ctx.rotate(d[2]); tcrRound(ctx, 0.0, 0.0, 0.046, 0.032, 0.004, 'rgba(0,0,0,0.35)', null); tcrRound(ctx, -0.004, -0.004, 0.046, 0.032, 0.004, '#101c2c', '#6d8db4', px(1)); ctx.fillStyle = 'rgba(79,211,255,0.8)'; for (let k = 0; k < 4; k++) ctx.fillRect(0.002, k * 0.006, 0.02 + 0.012 * tcrHash(k, i + 20), px(1.6)); ctx.restore(); }); // (datapads lying about, their lines lit)
  tcrEllipse(ctx, -0.27, 0.31, 0.017, 0.017, 0, 'rgba(0,0,0,0.3)'); tcrEllipse(ctx, -0.275, 0.305, 0.016, 0.016, 0, '#d9e2ee', '#4a5a70', px(1)); tcrEllipse(ctx, -0.275, 0.305, 0.011, 0.011, 0, '#3a2414'); // (a mug on the floor aft
  // the warm light of the room over it all (it comes up as the roof goes) and the dark at the walls
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; const wg = ctx.createRadialGradient(tx, 0, 0, tx, 0, 0.7); wg.addColorStop(0, 'rgba(255,214,150,' + (0.34 * open) + ')'); wg.addColorStop(1, 'rgba(255,214,150,0)'); ctx.fillStyle = wg; ctx.fillRect(-hx, -hy, 1, hy * 2); ctx.restore();
  const vg = ctx.createRadialGradient(0, 0, 0.3, 0, 0, 0.75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(2,6,12,0.5)'); ctx.fillStyle = vg; ctx.fillRect(-hx, -hy, 1, hy * 2);
  ctx.restore();
  // the walls: a dark frame round the room with a lit inner edge
  ctx.fillStyle = '#0b1522'; ctx.fillRect(-hx - wl, -hy - wl, 1 + wl * 2, wl); ctx.fillRect(-hx - wl, hy, 1 + wl * 2, wl); ctx.fillRect(-hx - wl, -hy, wl, hy * 2); ctx.fillRect(hx, -hy, wl, hy * 2);
  ctx.strokeStyle = 'rgba(111,143,182,0.55)'; ctx.lineWidth = px(1.5); ctx.strokeRect(-hx, -hy, 1, hy * 2);
}
// HER HULL ART (Troy, 8 Dec 2026: "the cruiser may need some treatment to look better. its a bit dull looking. maybe more bsg like"): an original top-down warship in her units (length 1, nose +x, +y down the screen), light from the upper left:
// an armoured hull with ribbed plates and a dark belt, two long flight pods along the flanks with lit hangar slits, a raised spine, a stepped bridge tower with turrets, running lights and four engine glows at the stern. The bay's door is the stern's middle (titleCruiserDoor). No random number: every plate is a function of its place.
const TCH = { half: [[-0.5, 0.100], [-0.47, 0.138], [-0.40, 0.158], [-0.2, 0.166], [0.05, 0.166], [0.22, 0.150], [0.36, 0.105], [0.45, 0.058], [0.5, 0.030]] };
function tchSide(ctx, f) { const H = TCH.half; ctx.beginPath(); ctx.moveTo(H[0][0], -H[0][1]); for (let i = 1; i < H.length; i++) ctx.lineTo(H[i][0], -H[i][1]); for (let i = H.length - 1; i >= 0; i--) ctx.lineTo(H[i][0], H[i][1]); ctx.closePath(); }
// the engines: dark nozzles with a hot core and a blue plume astern; list = [x, y, half size] in her units
function tchEngines(ctx, t, list) {
  list.forEach(([ex, ey, er], i) => {
    ctx.fillStyle = '#0f1620'; ctx.fillRect(ex - 0.014, ey - er, 0.016, er * 2); ctx.fillStyle = '#c9e6ff'; ctx.fillRect(ex - 0.018, ey - er * 0.55, 0.006, er * 1.1);
    const fl = 0.85 + 0.15 * Math.sin(t * 9 + i * 1.7), L = (er > 0.013 ? 0.2 : 0.14) * fl; ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createLinearGradient(ex - 0.018, 0, ex - 0.018 - L, 0); g.addColorStop(0, 'rgba(200,236,255,0.95)'); g.addColorStop(0.25, 'rgba(80,160,255,0.55)'); g.addColorStop(1, 'rgba(40,90,255,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(ex - 0.018, ey - er * 0.9); ctx.lineTo(ex - 0.018 - L, ey - er * 0.2); ctx.lineTo(ex - 0.018 - L, ey + er * 0.2); ctx.lineTo(ex - 0.018, ey + er * 0.9); ctx.closePath(); ctx.fill();
    const h = ctx.createRadialGradient(ex - 0.02, ey, 0, ex - 0.02, ey, er * 3.2); h.addColorStop(0, 'rgba(160,210,255,0.55)'); h.addColorStop(1, 'rgba(60,120,255,0)'); ctx.fillStyle = h; ctx.fillRect(ex - 0.02 - er * 3.2, ey - er * 3.2, er * 6.4, er * 6.4); ctx.restore(); });
}
function tchDrawA(ctx, px, t) { // LOOK A: the armoured carrier with flank pods
  // the pods' shadow on the hull, then the hull: a vertical steel gradient (dark belt at the edges, light along the middle)
  tchSide(ctx); const hg = ctx.createLinearGradient(0, -0.17, 0, 0.17); hg.addColorStop(0, '#3c4a5e'); hg.addColorStop(0.18, '#7f93ad'); hg.addColorStop(0.5, '#a9bbd0'); hg.addColorStop(0.82, '#66788f'); hg.addColorStop(1, '#2d3949'); ctx.fillStyle = hg; ctx.fill(); ctx.strokeStyle = '#141c28'; ctx.lineWidth = px(2.4); ctx.stroke();
  ctx.save(); tchSide(ctx); ctx.clip();
  // the armour: ribs across the hull every 0.04, each a dark seam and a light edge, and long plate lines along it
  for (let x0 = -0.46; x0 < 0.5; x0 += 0.04) { ctx.fillStyle = 'rgba(15,24,38,0.42)'; ctx.fillRect(x0, -0.2, px(1.6), 0.4); ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.fillRect(x0 + px(1.6), -0.2, px(1), 0.4); }
  [-0.118, -0.062, 0.062, 0.118].forEach(ly => { ctx.fillStyle = 'rgba(15,24,38,0.35)'; ctx.fillRect(-0.5, ly, 1, px(1.4)); });
  { const ys = [-0.2, -0.118, -0.062, 0.062, 0.118, 0.2]; for (let i = 0; i < 24; i++) for (let j = 0; j < 5; j++) { const x0 = -0.46 + i * 0.04, h = tcrHash(i, j), y0 = ys[j], hh = ys[j + 1] - ys[j];
    ctx.fillStyle = h < 0.5 ? 'rgba(255,255,255,' + (0.03 + h * 0.12) + ')' : 'rgba(10,18,30,' + (0.03 + (h - 0.5) * 0.2) + ')'; ctx.fillRect(x0 + px(2.6), y0 + px(1.6), 0.04 - px(3), hh - px(1.6));
    if (h > 0.78) { for (let v = 0; v < 3; v++) { ctx.fillStyle = 'rgba(10,18,30,0.55)'; ctx.fillRect(x0 + 0.008, y0 + hh * 0.3 + v * px(4), 0.022, px(1.8)); } }          // (a vent)
    if (h < 0.1) { ctx.fillStyle = 'rgba(255,226,160,0.8)'; ctx.fillRect(x0 + 0.016, y0 + hh * 0.5, px(2.5), px(2.5)); } } }                                          // (a lit port)
  // the dark armour belt along both flanks, with its rivets
  [-1, 1].forEach(sd => { ctx.fillStyle = 'rgba(18,28,44,0.55)'; ctx.fillRect(-0.5, sd > 0 ? 0.132 : -0.176, 1, 0.044); for (let rx = -0.47; rx < 0.46; rx += 0.03) { ctx.fillStyle = 'rgba(200,220,245,0.35)'; ctx.fillRect(rx, sd * 0.154 - px(0.8), px(1.6), px(1.6)); } });
  ctx.restore();
  // the two flight pods: long rounded housings on the flanks with a strut to the hull and lit hangar slits
  [-1, 1].forEach(sd => {
    const py = sd * 0.186, pw = 0.029;
    ctx.fillStyle = '#18202c'; ctx.fillRect(-0.30, sd * 0.158 - (sd > 0 ? 0 : 0.02), 0.07, 0.02); ctx.fillRect(0.02, sd * 0.158 - (sd > 0 ? 0 : 0.02), 0.07, 0.02);
    ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(-0.40, py - pw, 0.62, pw * 2, 0.03); else ctx.rect(-0.40, py - pw, 0.62, pw * 2);
    const pg = ctx.createLinearGradient(0, py - pw, 0, py + pw); pg.addColorStop(0, sd < 0 ? '#8397b2' : '#556981'); pg.addColorStop(0.5, '#9fb2c8'); pg.addColorStop(1, sd < 0 ? '#566a82' : '#2f3c4d'); ctx.fillStyle = pg; ctx.fill(); ctx.strokeStyle = '#141c28'; ctx.lineWidth = px(2); ctx.stroke();
    for (let rx = -0.38; rx < 0.2; rx += 0.05) { ctx.fillStyle = 'rgba(15,24,38,0.4)'; ctx.fillRect(rx, py - pw, px(1.4), pw * 2); }
    for (let i = 0; i < 4; i++) { const hx = -0.30 + i * 0.1; ctx.fillStyle = '#ffb454'; ctx.fillRect(hx, py + sd * pw * 0.35 - px(1.5), 0.05, px(3)); ctx.fillStyle = 'rgba(255,200,120,0.25)'; ctx.fillRect(hx - 0.004, py + sd * pw * 0.35 - px(4), 0.058, px(8)); }
    ctx.fillStyle = '#4a5c74'; ctx.beginPath(); ctx.arc(0.22, py, 0.016, -1.57, 1.57); ctx.fill(); // (the pod's nose cone)
  });
  // the raised spine along the middle: a lit top with a shadow thrown to the lower right
  const sp = (x0, x1, hw, hi) => { ctx.fillStyle = 'rgba(8,14,24,0.45)'; ctx.fillRect(x0 + px(3), -hw + px(4), x1 - x0, hw * 2); const g = ctx.createLinearGradient(0, -hw, 0, hw); g.addColorStop(0, hi ? '#dfe8f3' : '#c3d1e2'); g.addColorStop(1, hi ? '#8da1b9' : '#7487a0'); ctx.fillStyle = g; ctx.fillRect(x0, -hw, x1 - x0, hw * 2); ctx.strokeStyle = '#1a2433'; ctx.lineWidth = px(1.6); ctx.strokeRect(x0, -hw, x1 - x0, hw * 2); };
  sp(-0.22, 0.40, 0.052, false);
  for (let rx = -0.19; rx < 0.38; rx += 0.06) { ctx.fillStyle = 'rgba(15,24,38,0.35)'; ctx.fillRect(rx, -0.052, px(1.4), 0.104); }
  // the stepped bridge tower, aft of the spine's middle: three blocks, each smaller and brighter, with the bridge glass and a mast
  sp(-0.20, -0.02, 0.074, true); sp(-0.17, -0.04, 0.046, true); sp(-0.145, -0.07, 0.026, true);
  ctx.fillStyle = '#ffe2a0'; ctx.fillRect(-0.07, -0.016, px(3), 0.032); ctx.fillStyle = 'rgba(255,226,160,0.3)'; ctx.fillRect(-0.062, -0.02, px(8), 0.04); // (the bridge's glass, facing forward)
  ctx.strokeStyle = '#d6e2f0'; ctx.lineWidth = px(1.4); ctx.beginPath(); ctx.moveTo(-0.11, 0); ctx.lineTo(-0.15, 0); ctx.stroke();
  // the guns: pairs of turrets on the spine, each a round base with two barrels forward
  [[0.12, -1], [0.12, 1], [0.27, -1], [0.27, 1], [-0.12, -1], [-0.12, 1]].forEach(([gx, sd], i) => { const gy = sd * (i < 4 ? 0.092 : 0.098); ctx.fillStyle = 'rgba(8,14,24,0.4)'; tcrEllipse(ctx, gx + px(2), gy + px(2.5), 0.017, 0.017, 0, 'rgba(8,14,24,0.4)'); tcrEllipse(ctx, gx, gy, 0.017, 0.017, 0, '#9db0c7', '#141c28', px(1.5)); ctx.fillStyle = '#2b384a'; ctx.fillRect(gx, gy - px(2.6), 0.038, px(1.8)); ctx.fillRect(gx, gy + px(0.8), 0.038, px(1.8)); });
  // the bow: a dark wedge and a sensor lamp
  ctx.fillStyle = '#1d2736'; ctx.beginPath(); ctx.moveTo(0.40, -0.05); ctx.lineTo(0.5, -0.016); ctx.lineTo(0.5, 0.016); ctx.lineTo(0.40, 0.05); ctx.closePath(); ctx.fill();
  tchEngines(ctx, t, [[-0.5, -0.075, 0.016], [-0.5, 0.075, 0.016], [-0.40, -0.186, 0.011], [-0.40, 0.186, 0.011]]);
  // running lights (red to port, green to starboard, a white strobe on the mast)
  const blink = Math.max(0, Math.sin(t * 3.2)) ** 6;
  [[0.215, -0.186, '255,70,70'], [0.215, 0.186, '90,255,140'], [-0.40, -0.186, '255,70,70'], [-0.40, 0.186, '90,255,140']].forEach(([lx, ly, c]) => { const r = px(2.4); ctx.fillStyle = 'rgba(' + c + ',0.95)'; ctx.beginPath(); ctx.arc(lx, ly, r, 0, 7); ctx.fill(); const g = ctx.createRadialGradient(lx, ly, 0, lx, ly, r * 5); g.addColorStop(0, 'rgba(' + c + ',0.5)'); g.addColorStop(1, 'rgba(' + c + ',0)'); ctx.fillStyle = g; ctx.fillRect(lx - r * 5, ly - r * 5, r * 10, r * 10); });
  ctx.fillStyle = 'rgba(255,255,255,' + (0.25 + 0.75 * blink) + ')'; ctx.beginPath(); ctx.arc(-0.15, 0, px(2.6), 0, 7); ctx.fill();
}
// ---- the shared parts of the looks: the outline from half widths, a raised block with its shadow, a gun turret, a lamp ----
function tchOutline(ctx, H) { ctx.beginPath(); ctx.moveTo(H[0][0], -H[0][1]); for (let i = 1; i < H.length; i++) ctx.lineTo(H[i][0], -H[i][1]); for (let i = H.length - 1; i >= 0; i--) ctx.lineTo(H[i][0], H[i][1]); ctx.closePath(); }
function tchSteel(ctx, hw, c) { const g = ctx.createLinearGradient(0, -hw, 0, hw); g.addColorStop(0, c[0]); g.addColorStop(0.2, c[1]); g.addColorStop(0.5, c[2]); g.addColorStop(0.82, c[3]); g.addColorStop(1, c[4]); return g; }
function tchBlock(ctx, px, x0, x1, hw, c) { ctx.fillStyle = 'rgba(8,14,24,0.45)'; ctx.fillRect(x0 + px(3), -hw + px(4), x1 - x0, hw * 2); const g = ctx.createLinearGradient(0, -hw, 0, hw); g.addColorStop(0, c[0]); g.addColorStop(1, c[1]); ctx.fillStyle = g; ctx.fillRect(x0, -hw, x1 - x0, hw * 2); ctx.strokeStyle = '#141c28'; ctx.lineWidth = px(1.6); ctx.strokeRect(x0, -hw, x1 - x0, hw * 2); }
function tchGun(ctx, px, gx, gy, r, base) { tcrEllipse(ctx, gx + px(2), gy + px(2.5), r, r, 0, 'rgba(8,14,24,0.4)'); tcrEllipse(ctx, gx, gy, r, r, 0, base || '#9db0c7', '#141c28', px(1.5)); ctx.fillStyle = '#2b384a'; ctx.fillRect(gx, gy - r * 0.3 - px(0.8), r * 2.2, px(1.8)); ctx.fillRect(gx, gy + r * 0.3 - px(1), r * 2.2, px(1.8)); }
function tchLamp(ctx, px, lx, ly, c, k) { const r = px(2.4); ctx.fillStyle = 'rgba(' + c + ',' + (0.95 * (k == null ? 1 : k)) + ')'; ctx.beginPath(); ctx.arc(lx, ly, r, 0, 7); ctx.fill(); const g = ctx.createRadialGradient(lx, ly, 0, lx, ly, r * 5); g.addColorStop(0, 'rgba(' + c + ',' + (0.5 * (k == null ? 1 : k)) + ')'); g.addColorStop(1, 'rgba(' + c + ',0)'); ctx.fillStyle = g; ctx.fillRect(lx - r * 5, ly - r * 5, r * 10, r * 10); }
// LOOK B: the hammerhead dreadnought: a long narrow ribbed keel, a wide armoured hammerhead at the bow, a tall stepped bridge amidships, a heavy engine block astern (the ready room is in it)
const TCH_B = [[-0.5, 0.09], [-0.47, 0.125], [-0.40, 0.135], [-0.30, 0.132], [-0.25, 0.072], [0.235, 0.072], [0.255, 0.19], [0.33, 0.21], [0.43, 0.18], [0.5, 0.075]];
function tchDrawB(ctx, px, t) {
  tchOutline(ctx, TCH_B); ctx.fillStyle = tchSteel(ctx, 0.21, ['#2a3240', '#566478', '#7c8ba1', '#485568', '#222a36']); ctx.fill(); ctx.strokeStyle = '#10161f'; ctx.lineWidth = px(2.4); ctx.stroke();
  ctx.save(); tchOutline(ctx, TCH_B); ctx.clip();
  for (let x0 = -0.46; x0 < 0.25; x0 += 0.035) { ctx.fillStyle = 'rgba(8,14,24,0.5)'; ctx.fillRect(x0, -0.22, px(1.6), 0.44); ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(x0 + px(1.6), -0.22, px(1), 0.44); }
  for (let i = 0; i < 20; i++) for (let j = 0; j < 4; j++) { const h = tcrHash(i + 3, j + 9); if (h > 0.6) { ctx.fillStyle = 'rgba(255,255,255,' + (0.04 + (h - 0.6) * 0.2) + ')'; ctx.fillRect(-0.45 + i * 0.035 + px(2.6), -0.13 + j * 0.065, 0.035 - px(3), 0.06); } if (h < 0.08) { ctx.fillStyle = 'rgba(120,255,230,0.85)'; ctx.fillRect(-0.45 + i * 0.035 + 0.014, -0.13 + j * 0.065 + 0.03, px(2.5), px(2.5)); } }
  // the hammerhead: layered plates running out to the tips, a bright forward edge and a dark sensor strip
  for (let k = 0; k < 4; k++) { ctx.fillStyle = 'rgba(' + (k % 2 ? '255,255,255,0.07' : '8,14,24,0.18') + ')'; ctx.fillRect(0.255 + k * 0.06, -0.22, 0.06, 0.44); ctx.fillStyle = 'rgba(8,14,24,0.5)'; ctx.fillRect(0.255 + k * 0.06, -0.22, px(1.8), 0.44); }
  ctx.fillStyle = '#10161f'; ctx.fillRect(0.44, -0.16, 0.05, 0.32); ctx.fillStyle = 'rgba(120,255,230,0.7)'; for (let k = -5; k <= 5; k++) ctx.fillRect(0.462, k * 0.028 - px(1), 0.02, px(2));
  ctx.restore();
  // dorsal guns down the keel, a row on the hammerhead's front, the tower and its mast
  for (let i = 0; i < 6; i++) tchGun(ctx, px, -0.21 + i * 0.075 + (i > 2 ? 0.14 : 0), i % 2 ? 0.045 : -0.045, 0.013);
  for (let k = -3; k <= 3; k++) if (k) tchGun(ctx, px, 0.37, k * 0.05, 0.014);
  tchBlock(ctx, px, 0.00, 0.20, 0.062, ['#c7d3e2', '#8396ad']); tchBlock(ctx, px, 0.03, 0.17, 0.042, ['#dbe5f0', '#95a8bf']); tchBlock(ctx, px, 0.06, 0.14, 0.024, ['#eef3f9', '#a7b8cd']);
  ctx.fillStyle = '#78ffe6'; ctx.fillRect(0.134, -0.02, px(3), 0.04); ctx.fillStyle = 'rgba(120,255,230,0.3)'; ctx.fillRect(0.128, -0.026, px(9), 0.052);
  ctx.strokeStyle = '#d6e2f0'; ctx.lineWidth = px(1.4); ctx.beginPath(); ctx.moveTo(0.08, 0); ctx.lineTo(0.02, 0); ctx.moveTo(0.1, -0.02); ctx.lineTo(0.1, 0.02); ctx.stroke();
  tchEngines(ctx, t, [[-0.5, -0.075, 0.017], [-0.5, 0.075, 0.017], [-0.40, -0.125, 0.012], [-0.40, 0.125, 0.012]]);
  const blink = Math.max(0, Math.sin(t * 3.2)) ** 6;
  tchLamp(ctx, px, 0.43, -0.18, '255,70,70'); tchLamp(ctx, px, 0.43, 0.18, '90,255,140'); tchLamp(ctx, px, -0.40, -0.13, '255,70,70'); tchLamp(ctx, px, -0.40, 0.13, '90,255,140'); tchLamp(ctx, px, 0.02, 0, '255,255,255', 0.25 + 0.75 * blink);
}
// LOOK C: the heavy wedge: a dart of layered armour plates, each a chevron stepping up over the last, a low stepped bridge aft, a wide bank of engines (the ready room is under the aft plates)
const TCH_C = [[-0.5, 0.19], [-0.46, 0.208], [-0.2, 0.208], [0.1, 0.15], [0.36, 0.065], [0.5, 0.02]];
function tchDrawC(ctx, px, t) {
  tchOutline(ctx, TCH_C); ctx.fillStyle = '#9a8b78'; ctx.fill();
  ctx.save(); tchOutline(ctx, TCH_C); ctx.clip();
  for (let k = 0; k < 9; k++) { const xk = -0.62 + k * 0.125, tone = 0.0 + k * 0.012; ctx.beginPath(); ctx.moveTo(xk, -0.23); ctx.lineTo(xk + 0.17, 0); ctx.lineTo(xk, 0.23); ctx.lineTo(0.6, 0.23); ctx.lineTo(0.6, -0.23); ctx.closePath();
    const g = ctx.createLinearGradient(0, -0.2, 0, 0.2); g.addColorStop(0, 'rgb(' + (118 + k * 9) + ',' + (104 + k * 8) + ',' + (88 + k * 7) + ')'); g.addColorStop(0.5, 'rgb(' + (190 + k * 5) + ',' + (176 + k * 5) + ',' + (152 + k * 5) + ')'); g.addColorStop(1, 'rgb(' + (92 + k * 8) + ',' + (80 + k * 7) + ',' + (68 + k * 6) + ')'); ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = 'rgba(30,20,12,0.7)'; ctx.lineWidth = px(2.6); ctx.beginPath(); ctx.moveTo(xk, -0.23); ctx.lineTo(xk + 0.17, 0); ctx.lineTo(xk, 0.23); ctx.stroke(); ctx.strokeStyle = 'rgba(255,240,210,0.3)'; ctx.lineWidth = px(1); ctx.beginPath(); ctx.moveTo(xk + px(3), -0.23); ctx.lineTo(xk + 0.17 + px(3), 0); ctx.lineTo(xk + px(3), 0.23); ctx.stroke(); }
  // the red hazard stripes down both flanks and the keel line
  [-1, 1].forEach(sd => { ctx.fillStyle = 'rgba(210,60,40,0.85)'; ctx.fillRect(-0.44, sd * 0.17 - px(2), 0.32, px(4)); ctx.fillRect(-0.44, sd * 0.1 - px(1.5), 0.45, px(3)); });
  ctx.fillStyle = 'rgba(20,12,8,0.5)'; ctx.fillRect(-0.5, -px(1), 1, px(2));
  for (let i = 0; i < 40; i++) { const h = tcrHash(i, 5); if (h < 0.15) { ctx.fillStyle = 'rgba(255,226,160,0.85)'; ctx.fillRect(-0.46 + i * 0.024, (tcrHash(i, 7) - 0.5) * 0.3, px(2.5), px(2.5)); } }
  ctx.restore(); tchOutline(ctx, TCH_C); ctx.strokeStyle = '#1c1209'; ctx.lineWidth = px(2.6); ctx.stroke();
  // the low stepped bridge, the heavy guns along the keel, the bow lamp
  tchBlock(ctx, px, -0.22, -0.05, 0.07, ['#efe4cf', '#a59378']); tchBlock(ctx, px, -0.19, -0.07, 0.045, ['#f6ecd8', '#b3a186']); tchBlock(ctx, px, -0.16, -0.09, 0.024, ['#fff6e4', '#c0ae92']);
  ctx.fillStyle = '#ffd890'; ctx.fillRect(-0.093, -0.016, px(3), 0.032); ctx.fillStyle = 'rgba(255,216,144,0.3)'; ctx.fillRect(-0.087, -0.02, px(9), 0.04);
  [0.02, 0.1, 0.18, 0.26].forEach((gx, i) => { tchGun(ctx, px, gx, -0.05 + i * 0.008 - 0.01, 0.016 - i * 0.002, '#b9a98c'); tchGun(ctx, px, gx, 0.05 - i * 0.008 + 0.01, 0.016 - i * 0.002, '#b9a98c'); });
  tchEngines(ctx, t, [[-0.5, -0.11, 0.022], [-0.5, 0.11, 0.022], [-0.5, -0.17, 0.014], [-0.5, 0.17, 0.014]]);
  const blink = Math.max(0, Math.sin(t * 3.2)) ** 6;
  tchLamp(ctx, px, -0.46, -0.205, '255,70,70'); tchLamp(ctx, px, -0.46, 0.205, '90,255,140'); tchLamp(ctx, px, 0.47, 0, '255,200,90'); tchLamp(ctx, px, -0.13, 0, '255,255,255', 0.25 + 0.75 * blink);
}
const TCH_LOOKS = { A: tchDrawA, B: tchDrawB, C: tchDrawC };
TITLECRUISER.look = 'A';
function titleCruiserHullArt(ctx, x, y, s, now, look) { // the chosen look (A, B or C), s px long, at (x, y), in the identity transform
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round';
  (TCH_LOOKS[look || TITLECRUISER.look] || tchDrawA)(ctx, n => n / s, (now || 0) / 1000);
  ctx.restore();
}
// her hull, from above: the flight's own 3D picture of the Sloop (src/look3dpaint.js), at (x, y) on the canvas, s px long, in the identity transform; no fighters sit on her roof (the bay is inside)
function titleCruiserHull(ctx, x, y, s, now) {
  const sloop = TITLECRUISER.hull === 'sloop' && typeof look3dPaint === 'function' && typeof L3D === 'object' && L3D.designs && L3D.designs.carrier;   // Troy, 8 Dec: the sleek blue-grey Sloop (the flight's own 3D look) is the cruiser, everywhere
  if (!sloop && typeof tcrEllipse === 'function') { titleCruiserHullArt(ctx, x, y, s, now); return; }
  if (typeof look3dPaint === 'function' && typeof L3D === 'object' && L3D.designs && L3D.designs.carrier) {
    look3dPaint(ctx, L3D.designs.carrier, { x, y, rot: 0, L: s, roll: 0, thrust: 0.22, turn: 0, t: now || 0, alt: 1, shadow: false, head: 0, parked: null, lit: { launch: 0, land: 0 } });
    return;
  }
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = '#9fbfe6'; ctx.beginPath(); [[.5, 0], [.44, .029], [.3, .086], [.05, .149], [-.25, .168], [-.42, .139], [-.5, .086], [-.5, -.086], [-.42, -.139], [-.25, -.168], [.05, -.149], [.3, -.086], [.44, -.029]].forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); ctx.closePath(); ctx.fill(); ctx.restore(); // (a stand-in with no painter: her plain outline)
}
// (no fighters on the title hull or roof: Troy, 8 Dec, "i dont need to see the ships on the roof. thats no longer true.. docking is in the ship": the bay is inside, its mouth at the stern)
let TITLECRUISER_OFF = null; // the second canvas the roof's hole is cut in (made once, in a page; a stand-in context has none)
function titleCruiserLayer(B) {
  if (typeof document === 'undefined' || !document.createElement) return null;
  if (!TITLECRUISER_OFF || TITLECRUISER_OFF.width !== B.w || TITLECRUISER_OFF.height !== B.h) { const cv = document.createElement('canvas'); cv.width = B.w; cv.height = B.h; TITLECRUISER_OFF = cv; }
  return TITLECRUISER_OFF.getContext ? TITLECRUISER_OFF : null;
}
let TITLECRUISER_PIC = null; // Troy's picked cruiser (art/title-cruiser.png via src/artpics.js) once Boot has loaded it: the title is that picture, not the drawn hull
// the picture at this camera: it covers the whole game, her cargo section (the picture's pivot) rides a straight line from where it is in the wide shot to the middle of the frame while the picture grows with the dolly (c.s over the wide shot's), and it fades as the roof goes, so the ready room (below) shows through
function titleCruiserPicture(ctx, pic, c, B) {
  const K = TITLECRUISER, A = typeof ART === 'object' ? ART.title : { w: pic.width, h: pic.height, pivot: [0.5, 0.5] }, pw = pic.width || pic.naturalWidth, ph = pic.height || pic.naturalHeight, f0 = Math.max(B.w / pw, B.h / ph) * (A.zoom || 1), f = f0 * c.s / K.wide.s, e = c.e;
  const p0x = B.w / 2 - B.ox + (A.pivot[0] - 0.5) * pw * f0, p0y = B.h / 2 - B.oy + (A.pivot[1] - 0.5) * ph * f0 - (A.lift || 0) * K.H, px = p0x + (K.W / 2 - p0x) * e, py = p0y + (K.H / 2 - p0y) * e, a = 1 - c.roof;
  if (a <= 0.003) return;
  ctx.save(); ctx.setTransform(f, 0, 0, f, B.ox + px - A.pivot[0] * pw * f, B.oy + py - A.pivot[1] * ph * f); ctx.globalAlpha = a; ctx.imageSmoothingEnabled = true; if ('imageSmoothingQuality' in ctx) ctx.imageSmoothingQuality = 'high'; ctx.drawImage(pic, 0, 0); ctx.restore();
}
const REARBAY_FRONT_ON = () => typeof REARBAY === 'object' && !!REARBAY.front && REARBAY.front.on === true && TITLECRUISER.hull === 'sloop';   // (src/rearbay.js: the lifts are at the bow)
// THE SKY ON THE CRUISER'S OWN CANVAS (card space-game-polish-title-to-room): the title's stars and planet are the title scene's own pictures; the push-in is another scene, so it paints the same sky under the hull,
// from where the title's stars had got to (TITLE_SKY, kept by the title), and lets it go by as the camera dollies in: the near layer faster than the far one, the planet sinking and growing. Only while the push-in has switched it on (TITLE_SKY.on); the title itself never does.
const TITLE_SKY = { on: false, scene: null, at: 0, pos: [0, 0, 0, 0], rate: [0.006, 0.0015, 0.014, 0.0035], pat: {}, zoom: [0.5, 1.1], planet: { x: 1030, y: 790, s: 1.15, grow: 1.7, sink: 330 } }; // pos: the title's tilePositions (s1 x y, s2 x y) when it left; rate: px per ms of each; zoom: how much more each star layer is drawn up by the end
const titleSkyImage = (s, key) => { try { const t = s && s.textures && s.textures.exists(key) ? s.textures.get(key) : null; return t && typeof t.getSourceImage === 'function' ? t.getSourceImage() : null; } catch (e) { return null; } };
function titleCruiserSky(ctx, c, B, now) {
  const Y = TITLE_SKY, s = Y.scene; if (!Y.on || !s || typeof ctx.createPattern !== 'function') return;
  const dt = Math.max(0, (now || 0) - Y.at), cx = B.ox + TITLECRUISER.W / 2, cy = B.oy + TITLECRUISER.H / 2;
  ['stars1', 'stars2'].forEach((key, i) => {
    const im = titleSkyImage(s, key); if (!im) return;
    const pat = Y.pat[key] || (Y.pat[key] = ctx.createPattern(im, 'repeat')); if (!pat) return;
    const sc = 1 + Y.zoom[i] * c.e, tx = Y.pos[i * 2] + dt * Y.rate[i * 2], ty = Y.pos[i * 2 + 1] + dt * Y.rate[i * 2 + 1], ax = cx * (1 - sc) - tx * sc, ay = cy * (1 - sc) - ty * sc;
    ctx.save(); ctx.setTransform(sc, 0, 0, sc, ax, ay); ctx.fillStyle = pat; ctx.fillRect(-ax / sc, -ay / sc, B.w / sc + 2, B.h / sc + 2); ctx.restore();
  });
  const pl = titleSkyImage(s, 'planet'), P = Y.planet;
  if (pl) { const k = P.s * (1 + P.grow * c.e), x = B.ox + P.x + (TITLECRUISER.W / 2 - P.x) * 0.5 * c.e, y = B.oy + P.y + P.sink * c.e; ctx.save(); ctx.globalAlpha = 1 - 0.85 * Math.max(0, Math.min(1, (c.e - 0.35) / 0.5)); ctx.drawImage(pl, x - pl.width * k / 2, y - pl.height * k / 2, pl.width * k, pl.height * k); ctx.restore(); }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}
function titleCruiserDraw(ctx, p, now, box) { // in the frame's own numbers (the 1280 by 720 of the title): the canvas is the whole game size, so the picture goes on past the frame where the window is bigger
  const K = TITLECRUISER, B = box || { w: K.W, h: K.H, ox: 0, oy: 0 };
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, B.w, B.h);
  const c = titleCruiserCam(p, now, B), R = K.room, X = B.ox + c.tx, Y = B.oy + c.ty;
  const pic = TITLECRUISER_PIC;
  if (TITLE_SKY.on) titleCruiserSky(ctx, c, B, now);                                               // (the push-in's own sky under the hull)
  const bow = REARBAY_FRONT_ON();                                                                  // the fighters leave and land at the BOW now (Troy, 8 Dec: front deck lifts): no bay's light or door astern
  if (!pic) { ctx.setTransform(c.s, 0, 0, c.s, X, Y); if (!bow) titleCruiserStern(ctx, c.s, now); }       // the bay's light and the guide lights astern, under her (the picture has its own bay)
  else ctx.setTransform(1, 0, 0, 1, 0, 0);                       // the bay's light and the guide lights astern, under her
  if (c.roof > 0) { const cx = (R.x0 + R.x1) / 2, cy = (R.y0 + R.y1) / 2, u = c.s * (R.x1 - R.x0); ctx.setTransform(u, 0, 0, u, X + cx * c.s, Y + cy * c.s); titleCruiserRoomPaint(ctx, u, c.roof, now); } // the room under the roof, in its own units (only seen where the roof has gone)
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const lay = !pic && c.roof > 0 ? titleCruiserLayer(B) : null;                                           // the hull is cut on its own canvas while the roof is going: a hole over the room, as deep as the roof is gone
  if (lay) {
    const lc = lay.getContext('2d'); lc.setTransform(1, 0, 0, 1, 0, 0); lc.globalCompositeOperation = 'source-over'; lc.clearRect(0, 0, B.w, B.h);
    titleCruiserHull(lc, X, Y, c.s, now);
    lc.globalCompositeOperation = 'destination-out'; lc.setTransform(c.s, 0, 0, c.s, X, Y);
    lc.fillStyle = 'rgba(0,0,0,' + c.roof + ')'; lc.fillRect(R.x0 - 0.0052, R.y0 - 0.0052, R.x1 - R.x0 + 0.0104, R.y1 - R.y0 + 0.0104);   // (as wide as the room and its walls)
    lc.setTransform(1, 0, 0, 1, 0, 0); lc.globalCompositeOperation = 'source-over';
    ctx.drawImage(lay, 0, 0);
  } else if (pic) { titleCruiserPicture(ctx, pic, c, B); ctx.setTransform(1, 0, 0, 1, 0, 0); } else titleCruiserHull(ctx, X, Y, c.s, now);
  if (!pic) { ctx.setTransform(c.s, 0, 0, c.s, X, Y); if (!bow) titleCruiserDoor(ctx, c.s); }                             // the door on her stern
  ctx.setTransform(1, 0, 0, 1, B.ox, B.oy);
  if (c.light > 0) { // the room's light: a warm bloom from the table that grows to wash the whole frame (no pane, no box: the picture goes warm and the ready room's door takes over)
    ctx.save();
    const g = ctx.createRadialGradient(c.wx, c.wy, 0, c.wx, c.wy, Math.max(c.hw, c.hh) * 1.15); g.addColorStop(0, K.light.color); g.addColorStop(1, 'rgba(255,226,160,0)');
    ctx.globalAlpha = 0.32 * Math.sin(Math.PI * Math.min(1, c.light)); ctx.fillStyle = g; ctx.fillRect(-B.ox, -B.oy, B.w, B.h);
    ctx.restore();
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  return c;
}
function titleCruiserMake(s, box) { // the canvas texture of this size under the shared key, made again when the window's shape changed; { tex, ctx } or null
  const K = TITLECRUISER; if (!s || !s.textures || typeof s.textures.createCanvas !== 'function') return null;
  if (s.textures.exists && s.textures.exists(K.key)) { const old = s.textures.get(K.key); if (old && old.width === box.w && old.height === box.h && typeof old.getContext === 'function') return { tex: old, ctx: old.getContext() }; s.textures.remove(K.key); }
  const tex = s.textures.createCanvas(K.key, box.w, box.h), ctx = tex && typeof tex.getContext === 'function' ? tex.getContext() : null;
  return ctx ? { tex, ctx } : null;
}
function titleCruiserBuild(s, depth) {
  const K = TITLECRUISER; if (!s || !s.add || typeof s.add.image !== 'function') return null;
  const box = titleCruiserBox(), m = titleCruiserMake(s, box); if (!m) return null;
  TITLECRUISER_PIC = typeof artImage === 'function' ? artImage(s, 'title') : null;
  const g = s.add.image(-box.ox, -box.oy, K.key).setOrigin(0).setDepth(depth || 3);
  return { g, tex: m.tex, ctx: m.ctx, scene: s, box, cruiser: true };
}
function titleCruiserPaint(b, p, now) { // one frame into a build (the title's, the approach's); the canvas follows the window's shape
  if (!b || !b.ctx) return null;
  const box = titleCruiserBox();
  if (b.scene && (box.w !== b.box.w || box.h !== b.box.h)) { const m = titleCruiserMake(b.scene, box); if (m) { b.tex = m.tex; b.ctx = m.ctx; if (b.g && typeof b.g.setTexture === 'function') b.g.setTexture(TITLECRUISER.key); } }
  if (b.g && typeof b.g.setPosition === 'function') b.g.setPosition(-box.ox, -box.oy);
  b.box = box;
  const c = titleCruiserDraw(b.ctx, p, now, box); if (b.tex && typeof b.tex.refresh === 'function') b.tex.refresh(); return c;
}
