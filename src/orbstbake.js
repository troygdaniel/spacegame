// ---------- THE 3D STATION IN THE GAME: baked from the model, seen from above (card space-game-stations-are-the-3d-model; Troy, 2 Dec 2026: "the space station.. when zoomed out.. make it look like the 3d model", for EVERY station, "so the docking, undocking is consistent") ----------
// Every station of the Campaign (the Lunar Base, the Occator Works, any place with a `base`) is the SAME model as the opening (src/orbstmodel.js), seen from above and a little from the side, and painted ONCE into a few small canvas textures (the ring has
// turned a little in each, so the lit windows and the ring's face move slowly when the scene swaps them). Drawing a station in the game is then one image: three stations on the screen cost three sprites and, every few seconds, one texture swap each.
// Same sun, same solid faces and lit windows as the ships' look; the docking slot faces the same way in every station (toward the bottom right of the picture), the way the launch's bay does. Only the picture changes: no simulation number.
// SCALE: 0.2 world px for one unit of the model, where the player's carrier is 32 px long now (5-GEN's cruiser, card space-game-cruiser-shorter) and 98 units in the model: the station is about 230 px across (7 cruisers), its slot 20 px wide
// (the cruiser is 17 wide). One constant, ORBSTBAKE.world, if Troy wants it bigger or smaller.
//   orbStBakeOn()                  the switch: CAMP.flags.station3d, and the address ?station3d=0 / ?station3d=1
//   orbStBakeKey(i)                the texture key of frame i;   orbStBakeFrame(ctx, i)   paints frame i on a 2D context of ORBSTBAKE.size
//   orbStBakeTexture(sc)           makes the frames once (a scene's textures), returns { key, R, scale, frames }: the image is scaled `scale` (world px per canvas px)
//   orbStBakeSpin(sc, imgs, ms)    the scene's slow turn: sets each image's frame from the clock (only when it changed)
const ORBSTBAKE = { size: 384, frames: 8, ppu: 0.34, world: 0.2, yaw: 0.62, elev: 0.95, dist: 6000, centre: [-20, 0, 0], period: 7000, least: 12, key: 'orbst-', edge: 'rgba(11,18,32,0.5)' };
function orbStBakeOn() {
  let on = typeof CAMP === 'object' && CAMP && CAMP.flags ? CAMP.flags.station3d !== false : true;
  try { const q = typeof location !== 'undefined' && location.search ? new URLSearchParams(location.search).get('station3d') : null; if (q !== null) on = !/^(0|off|no|false)$/i.test(q); } catch (e) { /* no address */ }
  return on;
}
const orbStBakeKey = i => ORBSTBAKE.key + i;
function orbStBakeFrame(ctx, i) {
  const K = ORBSTBAKE, S = K.size, c = K.centre, cy = Math.cos(K.yaw), sy = Math.sin(K.yaw), ce = Math.cos(K.elev), se = Math.sin(K.elev);
  const cam = { pos: [c[0] + K.dist * sy * ce, c[1] + K.dist * se, c[2] + K.dist * cy * ce], target: c.slice(), focal: K.dist * K.ppu }, t = i / K.frames * (2 * Math.PI / ORBST.ringRate); // one turn of the ring over all the frames
  const list = orbStList(cam, t, { cx: S / 2, cy: S / 2, near: 50 });
  ctx.clearRect(0, 0, S, S); ctx.lineJoin = 'round'; ctx.lineWidth = 1; ctx.strokeStyle = K.edge;
  list.forEach(it => { const p = it.pts; ctx.beginPath(); ctx.moveTo(p[0], p[1]); for (let k = 2; k < p.length; k += 2) ctx.lineTo(p[k], p[k + 1]); ctx.closePath(); ctx.fillStyle = '#' + (it.col & 0xffffff).toString(16).padStart(6, '0'); ctx.fill(); if (it.edge) ctx.stroke(); });
}
function orbStBakeTexture(sc) {
  const K = ORBSTBAKE;
  for (let i = 0; i < K.frames; i++) { const key = orbStBakeKey(i); if (!sc.textures.exists(key)) { const tex = sc.textures.createCanvas(key, K.size, K.size); orbStBakeFrame(tex.getContext(), i); tex.refresh(); } }
  return { key: orbStBakeKey(0), R: K.size / 2, scale: K.world / K.ppu, frames: K.frames };
}
function orbStBakeSpin(sc, imgs, ms) { // every few seconds the ring has turned one frame more: swap the picture of each station; and, zoomed far out, draw each station up so its radius is never under ORBSTBAKE.least px (it stays a station, not a speck)
  const K = ORBSTBAKE, f = Math.floor(ms / K.period) % K.frames, z = sc && sc.cameras && sc.cameras.main && sc.cameras.main.zoom > 0 ? sc.cameras.main.zoom : 1, k = Math.max(1, K.least / (K.size / 2 * K.world / K.ppu * z)), swap = sc._orbstF !== f, rescale = sc._orbstK !== k;
  if (!swap && !rescale) return; sc._orbstF = f; sc._orbstK = k;
  (imgs || []).forEach(im => { if (!im || im.active === false || !im.setTexture) return; if (swap) im.setTexture(orbStBakeKey(f)); if (rescale) im.setScale(K.world / K.ppu * k); });
}
