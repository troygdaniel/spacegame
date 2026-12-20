// ---------- Friend or enemy at a glance: your side's ships wear a thin blue outline (night change 21; Troy, 19 Dec 2026: "friendly ships get a clear colour and outline, so they read apart from enemies in a closer, busier fight") ----------
// Before: each ship of his side had a picture and colours of its own (Hale's orange, Noor's teal, Pim's, the grey escorts, the miner) and so had the hostiles; in a crowd nothing said "yours" at once. The backlog idea
// "Game: tell my ships from the escorts at the start" (Troy, 18 Dec 2026) asked the same of the start: his three fighters and the grey escorts bunched round the cruiser.
// Now every ship on his side is drawn with ONE colour round its hull, a thin outline in the shape of the ship itself (not a ring: CAMP.flags.circles stays off), under the picture, so the picture is not changed:
//   his own (the cruiser, Hale, Pim, Noor, a hauler of the fleet): the outline at full strength
//   with him (the miner, the escorts: the ships he protects and the neutral guards): the same colour, thinner and dimmer, so his wing still reads apart from the escorts
// No hostile has an outline: an outlined ship is on his side, a ship with none is not.
// THE COLOUR is CAMP.friend.color, a clear sky blue (0x4fc3ff). Why this one: the hostiles' pictures and marks are yellow, orange, pink and purple and blue is the far side of the wheel from all four; amber means
// "a ship you protect" and the goal on the HUD, mint (0x7df0c0) is his own fire and the marks of his own shots, green and pink are the hull bars; blue on the HUD is only the shield bar, which is his too.
// The outline is the ship's own picture, filled flat with the colour and drawn a few times a little to each side under it, so it follows whatever look is on (the 3D look, the flat-cut look, a roll in a manoeuvre).
// The picture only (src/campjuice.js): the ships' sprites are read, nothing of the sim is read for a rule or written, no random number is drawn, no sound.
// Switch: CAMP.flags.friendedge (ON; set here, so the sim's table is not touched), ?friendedge=0 in the address, and ?juice=0 with the rest of the feel pieces. Off: exactly as before.
// Numbers: CAMP.friend (set here): the colour, the outline's width and strength for his own and for the ships with him.
//   campJuiceFriendSide(C, u)     PURE: 'own' (his own ship), 'with' (a ship with him: protected, or a neutral guard), or null (a hostile, a torpedo, a dead or docked ship: no outline)
//   campJuiceFriendEdge(side, len, zoom)  PURE: the outline of a ship whose hull is len world px long at that camera zoom: { d (the outline's width in world px), a (its strength) }, or null when it is too small to draw
//   campJuiceFriendSpots(n, d)    PURE: where the n copies of the picture sit round the ship: [[dx, dy], ...] on a circle of radius d
if (typeof CAMP === 'object' && CAMP && CAMP.flags && CAMP.flags.friendedge === undefined) CAMP.flags.friendedge = true;
if (typeof CAMP === 'object' && CAMP && CAMP.friend === undefined) CAMP.friend = {
  color: 0x4fc3ff,                           // the one colour of his side's outline (sky blue)
  own: { w: 2.4, a: 0.95 },                  // his own ships: the outline's width (screen px) and its strength
  with: { w: 1.4, a: 0.3 },                  // the ships with him (the miner, the escorts): thinner and dimmer (the copies lie over each other, so 0.3 reads as about two thirds)
  most: 0.09,                                // the outline is never wider than this share of the hull's length on the screen (a ship far off is not a blob)
  least: 7,                                  // px: a ship whose hull is shorter than this on the screen has no outline (its small mark is drawn there instead, src/campshipmark.js)
  fade: { full: 0.5, none: 1.0 },            // Troy 20 Dec: too much up close, fine zoomed out. Full strength at camera zoom 0.5 or less, fading to none by zoom 1.0 (null: no fade)
  withShips: false,                          // Troy 20 Dec: "miner and transport lose it": no ship with him has the outline now, only his own (the cruiser, and the fighters zoomed well out); true brings them back
  escorts: false,                            // Troy 20 Dec: "the escorts remove the outline": Vance and Blake's bodyguards, the patrol and the guard fighters have none (true brings it back); the miner and the transport keep it
  fighterFade: { full: 0.2, none: 0.3 }      // Troy 20 Dec: the fighters (Hale, Pim, Noor) wear it only zoomed well out: full at zoom 0.2 or less, none by 0.3 (the flight starts at 0.335: none there) (the cruiser keeps the fade above)
};
const CAMPJFRIEND = { copies: 8, under: 0.06, guards: ['patrol', 'bodyguard', 'guardfighter', 'miner'] }; // how many copies of the picture make the outline; how far under the ship's own depth they are drawn; the neutral kinds that fly with him
function campJuiceFriendSide(C, u) {
  const r = campJuiceFriendSide0(C, u);
  return r === 'with' && typeof CAMP === 'object' && CAMP && CAMP.friend && CAMP.friend.withShips === false ? null : r;
}
function campJuiceFriendSide0(C, u) {
  if (!u || !(u.hp > 0) || u.docked || u.kind === 'torpedo' || u.pod) return null;
  if (u.team === 'earth') return u.kind === 'freighter' ? 'with' : 'own';
  if (u.team !== 'neutral') return null;
  if (CAMPJFRIEND.guards.indexOf(u.kind) >= 0) return u.kind !== 'miner' && typeof CAMP === 'object' && CAMP && CAMP.friend && CAMP.friend.escorts === false ? null : 'with';
  const list = typeof campConvoyShips === 'function' && C && C.ships ? campConvoyShips(C) : [];
  return list.indexOf(u) >= 0 ? 'with' : null;
}
function campJuiceFriendEdge(side, len, zoom, kind) {
  const K = typeof CAMP === 'object' && CAMP ? CAMP.friend : null, R = K && K[side]; if (!R || !(len > 0)) return null;
  const z = zoom > 0 ? zoom : 1, px = len * z; if (px < K.least) return null;
  const w = Math.min(+R.w || 0, px * K.most); if (!(w > 0)) return null;
  const F = kind === 'fighter' && K.fighterFade ? K.fighterFade : K.fade, f = F && F.none > F.full ? Math.max(0, Math.min(1, (F.none - z) / (F.none - F.full))) : 1;
  const a = Math.max(0, Math.min(1, +R.a || 0)) * f; if (!(a > 0.01)) return null;
  return { d: w / z, a };
}
function campJuiceFriendSpots(n, d) { const out = []; for (let i = 0; i < n; i++) { const a = i * Math.PI * 2 / n; out.push([Math.cos(a) * d, Math.sin(a) * d]); } return out; }
function campJuiceFriendAddrOff() { try { return typeof location !== 'undefined' && !!location && /[?&]friendedge=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || '')); } catch (e) { return false; } }
function campJuiceFriendDrop(Q, id) { const L = Q.sp[id]; if (!L) return; L.forEach(im => { try { if (im && typeof im.destroy === 'function') im.destroy(); } catch (e) { /* already gone with its scene */ } }); delete Q.sp[id]; }
function campJuiceFriendClear(s) { const Q = s && s.juice && s.juice.friend; if (!Q) return; Object.keys(Q.sp).forEach(id => campJuiceFriendDrop(Q, id)); Q.drawn = 0; }
campJuicePart({
  id: 'friendedge', flag: 'friendedge',
  reset(s) { s.juice.friend = { sp: {}, drawn: 0 }; }, // (a new battle is a new scene: the last one's pictures went with it)
  idle(s) { campJuiceFriendClear(s); },                 // switched off: the outlines go at once
  frame(s) {
    const Q = s.juice.friend, C = s.camp, K = CAMP.friend, N = CAMPJFRIEND; if (!Q) return;
    if (campJuiceFriendAddrOff() || !s.sp || !s.add || typeof s.add.image !== 'function' || s.mode === 'intro') { campJuiceFriendClear(s); return; }
    const zoom = s.cameras && s.cameras.main && s.cameras.main.zoom > 0 ? s.cameras.main.zoom : 1, seen = {}; let drawn = 0;
    C.ships.forEach(u => {
      const side = campJuiceFriendSide(C, u), sp = side ? s.sp[u.id] : null; if (!sp || sp.visible === false || !(sp.alpha > 0) || !sp.texture || !sp.texture.key) return;
      if (typeof m1rocksHid === 'function' && m1rocksHid(C, u)) return;
      const len = Math.abs((sp.displayWidth > 0 ? sp.displayWidth : (sp.width || 0) * Math.abs(sp.scaleX || 1))), E = campJuiceFriendEdge(side, len, zoom, u.kind); if (!E) return;
      let L = Q.sp[u.id];
      if (!L) { L = Q.sp[u.id] = []; for (let i = 0; i < N.copies; i++) L.push(s.add.image(sp.x, sp.y, sp.texture.key)); }
      const spots = campJuiceFriendSpots(N.copies, E.d), key = sp.texture.key, frame = sp.frame ? sp.frame.name : undefined, depth = (typeof sp.depth === 'number' ? sp.depth : 4) - N.under;
      const ox = typeof sp.originX === 'number' ? sp.originX : 0.5, oy = typeof sp.originY === 'number' ? sp.originY : 0.5, a = E.a * Math.min(1, sp.alpha);
      L.forEach((im, i) => {
        if (!im.texture || im.texture.key !== key || (im.frame && im.frame.name !== frame)) im.setTexture(key, frame);
        im.setPosition(sp.x + spots[i][0], sp.y + spots[i][1]).setRotation(sp.rotation || 0).setScale(sp.scaleX, sp.scaleY).setOrigin(ox, oy).setDepth(depth).setAlpha(a).setVisible(true);
        if (typeof im.setFlip === 'function') im.setFlip(!!sp.flipX, !!sp.flipY);
        im.setTintFill(K.color);
      });
      seen[u.id] = side; drawn++;
    });
    Object.keys(Q.sp).forEach(id => { if (!seen[id]) campJuiceFriendDrop(Q, id); });
    Q.drawn = drawn; Q.sides = seen;
  }
});
