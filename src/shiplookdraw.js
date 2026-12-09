// ---------- The new ship look, the ships (landing A of the ship look; card space-game-ship-look-a-ships; the table is src/shiplook.js, the mock docs/ship-look-mock.html direction 1, flat cut) ----------
// One clean outline a ship, filled with its side's colour, a darker facet inside, a thin dark rim; painted ONCE into a texture made in code (no image file), one texture for each kind and side (key look-<kind>-<side>,
// slookTexKey), shown as one sprite a ship as today. Only the picture changes: the scale is chosen so the hull is as long as it is drawn today (CAMP.size[kind].len, else SLOOKDRAW.len), so the hit circles, the ranges, the least
// sizes on the screen (CAMPZOOM.view, src/campzoom.js) and every rule of the fight stay as they are. The Campaign gets its own keys, so the Long Haul keeps its pictures (src/ships.js).
// Everything is behind the switch (slookOn(): CAMP.flags.shiplook, the N panel's row, ?shiplook=1 or 0): with it off nothing here runs and the sprites keep today's pictures.
//   slookFrame(scene)          once at the top of sync(): { on, prot, z } for that pass over the ships (the switch, who is protected, the camera's zoom);  slookSync(scene, u, sp, F)    called by src/campaignscene.js sync() for each ship after it is placed: gives the sprite the texture of its unit's side (or back today's picture when the switch went off) and the scale of it
//   slookTexture(scene, kind, side)   the texture key of a kind as a side, made on first use (a stand-in scene with no Phaser gets '' and nothing is made)
//   slookPaint(g, kind, side, L, ox, oy)   the drawing itself, into any Phaser Graphics: the outline filled, the rim, the facet; L px is the hull's length, (ox, oy) where the middle of the hull is
//   slookLen(kind), slookScale(kind)       the hull's drawn length in the world, and the sprite's base scale (that length over the baked one)
//   slookBays()                the cruiser's bay lights on the new hull, in the shape of campArtBays (src/campcruiser.js): where the launch tubes and the landing bays are
const SLOOKDRAW = {
  bare: 0xd5dde6,   // the plate of a ship with no cockpit (a kind with `bare`): a pale blank where its canopy facet is
  len: { raider: 23.1, drone: 23.6, gunship: 25.4, freighter: 27.5, mother: 250, tower: 77 }, // the hull's drawn length in the world (px) of the kinds with no CAMP.size row: today's picture of src/ships.js less its glow margin (raider 40 less 2 x 5, drone 44 less 2 x 5, gunship 60 less 2 x 6, freighter 76 less 2 x 6; the mothership is the Reaver's 112 less 2 x 8 times CAMP_LOOK's 2.6, a tower the gunship's 48 times 1.6)
  pad: { raider: 0.7, drone: 0.7, gunship: 0.8, freighter: 0.8, mother: 21, tower: 10 },       // the margin round that hull in the world (px): the same as today's, so the width the least-size rule goes by for these kinds (campZoomHull: the picture's drawn width) does not change
  padSized: 3,                                                                           // the margin for a kind with a size row (the rule goes by CAMP.size there): room for the rim
  bake: [[40, 4], [120, 2], [1e9, 1]],                                                  // [length up to, times it is baked at]: a small ship is baked 4 times its length so it stays sharp zoomed in, a big one once
  rim: { color: 0x050810, alpha: 0.9 },                                                  // the mock's rgba(5,8,14,.9)
  bays: { launch: [6, 20], land: [-29, 20.5], half: [2.2, 4.2] }                         // the cruiser's launch tube (the front face of a pod) and landing bay (its aft face) on the flat-cut hull: x along the nose, y to the side of the starboard one; half: how deep and how wide (half) an opening is, as today's
};
const slookLen = kind => { const t = typeof CAMP === 'object' && CAMP.size ? CAMP.size[kind] : null; return t && t.len > 0 ? t.len : (SLOOKDRAW.len[kind] || 30); };
const slookPadW = kind => SLOOKDRAW.pad[kind] !== undefined ? SLOOKDRAW.pad[kind] : SLOOKDRAW.padSized;
function slookBakeL(kind) { const w = typeof campSizeBaseLen === 'function' ? campSizeBaseLen(kind, slookLen(kind)) : slookLen(kind), r = SLOOKDRAW.bake.find(b => w <= b[0]); return Math.round(w * (r ? r[1] : 1)); } // the hull's length in the baked picture, px
const slookScale = kind => slookLen(kind) / slookBakeL(kind);                                                                     // the sprite's base scale: the hull is then as long as CAMP.size says
function slookSizeL(kind, L) { // the picture's size, px, for a hull L px long in it: the hull and its margin all round; the middle of the hull is the middle of the picture, so a sprite turns about the ship's own place
  const k = SLOOK.K[kind], pad = slookPadW(kind) * L / slookLen(kind), hy = Math.max(...k.p.map(q => Math.abs(q[1])));
  return [Math.ceil(L + 2 * pad), Math.ceil(2 * (hy * L + pad))];
}
const slookSize = kind => slookSizeL(kind, slookBakeL(kind)); // the baked picture's size at the baked length
function slookPath(g, flat, ox, oy) { g.beginPath(); for (let i = 0; i < flat.length; i += 2) { if (i) g.lineTo(ox + flat[i], oy + flat[i + 1]); else g.moveTo(ox + flat[i], oy + flat[i + 1]); } g.closePath(); }
function slookPaint(g, kind, side, L, ox, oy) { // the mock's direction 1 for one ship: the outline in the side's colour, the thin dark rim, the facet (the side's colour mixed toward the dark, white for a warhead), and the kind's other facets if it has any (its `e` list)
  const k = SLOOK.K[kind]; if (!k) return;
  slookPath(g, slookPolygon(kind, L, 8), ox, oy);
  g.fillStyle(slookInt(slookColor(side)), 1); g.fillPath();
  g.lineStyle(Math.max(SLOOK.rim.least, L * SLOOK.rim.k), SLOOKDRAW.rim.color, SLOOKDRAW.rim.alpha); g.strokePath();
  slookPath(g, slookFacetPolygon(kind, L, 8), ox, oy);
  g.fillStyle(k.bare ? SLOOKDRAW.bare : slookInt(slookFacet(side, !!k.hot)), 1); g.fillPath();   // (a kind with `bare`: a pale plate where the canopy would be: no cockpit; the story's clue, src/m2story.js)
  slookLobePolygons(kind, L, 8).forEach(q => { slookPath(g, q, ox, oy); g.fillStyle(slookInt(slookLobe(side)), 1); g.fillPath(); }); // more facets (the mothership's wing lobes, lighter than its spine), after the first, as the mock draws them
}
function slookTexture(scene, kind, side, bucket) { // the texture of a kind as a side, made once; returns its key ('' when the scene has no Phaser to draw with); bucket: a hull this many px long in the picture, key look-<kind>-<side>-<bucket> (the far view bakes the cruiser's own picture near the size it shows it at: card space-game-far-zoom-cruiser-picture)
  if (!scene || !scene.textures || !scene.make || !SLOOK.K[kind]) return '';
  side = side || slookKindSide(kind); const key = slookTexKey(kind, side) + (bucket > 0 ? '-' + bucket : '');
  if (scene.textures.exists(key)) return key;
  const L = bucket > 0 ? bucket : slookBakeL(kind), [W, H] = slookSizeL(kind, L), g = scene.make.graphics({ x: 0, y: 0, add: false });
  slookPaint(g, kind, side, L, W / 2, H / 2); g.generateTexture(key, W, H); g.destroy();
  return key;
}
function slookProt(scene) { // the ids of the ships you protect (src/campconvoy.js campConvoyShips), worked out once for a state of the game, not for each ship
  const C = scene.camp, m = scene._slp;
  if (m && m.c === C && m.t === C.t && m.n === C.ships.length) return m.set;
  const list = typeof campConvoyShips === 'function' ? campConvoyShips(C) : [], set = new Set(list.map(u => u.id));
  scene._slp = { c: C, t: C.t, n: C.ships.length, set };
  return set;
}
function slookFrame(scene) { // the new look's state for one pass over the ships (one sync() of the scene): is the switch on, and which ships are protected; asked once, not once a ship
  const on = slookOn(), cam = scene.cameras && scene.cameras.main;
  return { on, prot: on ? slookProt(scene) : null, z: cam && cam.zoom > 0 ? cam.zoom : 1 };
}
function slookSync(scene, u, sp, F) { // one ship's sprite, once a frame: the new picture of its side while the switch is on, today's when it is off (the N panel's row is felt at once)
  F = F || slookFrame(scene);                                                  // (a pass of the scene gives its own; a call on its own asks)
  if (!F.on) {
    if (sp._sl) { // it was on: back to today's picture, its tint and its scale
      const look = (typeof CAMP_LOOK === 'object' && (CAMP_LOOK[u.kind] || CAMP_LOOK.drone)) || { scale: 1 };
      sp._sl = ''; sp._sg = false; sp._fz = false; sp._ls = 0; sp.setTexture(scene.texOf(u.kind)); if (look.tint) sp.setTint(look.tint); else sp.clearTint(); sp.setScale(look.scale * (sp._k > 1 ? sp._k : 1));
    }
    return;
  }
  const side = slookSide(u, F.prot.has(u.id)), far = slookGlyphWant(F.z, sp._fz), sign = far && !slookGlyphKeep(u), gb = far ? slookGlyphBucket(u.kind, sp._k > 1 ? sp._k : 1, F.z, sp._gb) : 0; // far out a ship is its signal shape (src/shiplookglyph.js), baked near the size it is shown at (gb: its length on the screen, px), so it is neither blown up nor boiled down; the player's cruiser keeps its own flat-cut picture (slookGlyphKeep), baked the same way (card space-game-far-zoom-cruiser-picture)
  const kd = u.m2look && SLOOK.K[u.m2look] ? u.m2look : u.kind;   // (a ship may wear a variant of its kind's picture, e.g. the story's ship with no cockpit: its own key, the same size)
  const key = sign ? slookGlyphTexture(scene, u.kind, side, gb) : far ? slookTexture(scene, u.kind, side, gb) : slookTexture(scene, kd, side);
  sp._fz = far; sp._sg = sign; sp._gb = gb;
  if (!key || sp._sl === key) return;
  sp._sl = key; sp._ls = far && gb ? slookLen(u.kind) / gb : slookScale(kd); sp.setTexture(key); sp.clearTint(); sp.setScale(sp._ls * (sp._k > 1 ? sp._k : 1)); // (_k: how many times the far view draws it up, src/campzoom.js: the scene keeps it)
}
function slookBays() { // the drawing's units are those of a hull 98 long; the table's hull (CAMP.size.carrier.len, 32 since card space-game-cruiser-shorter) is smaller, and the lit boxes are placed in the sim's px, so the numbers go through that share
  const b = SLOOKDRAW.bays, k = typeof CAMP === 'object' && CAMP.size && CAMP.size.carrier && typeof CAMP_ART === 'object' ? CAMP.size.carrier.len / CAMP_ART.cruiser.len : 1;
  return { launch: [[b.launch[0] * k, -b.launch[1] * k], [b.launch[0] * k, b.launch[1] * k]], land: [[b.land[0] * k, -b.land[1] * k], [b.land[0] * k, b.land[1] * k]], half: [b.half[0] * k, b.half[1] * k] };
}
