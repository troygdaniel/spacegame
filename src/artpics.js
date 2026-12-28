// ---------- Troy's picked 3D ships, as pictures (card space-game-picked-models; Troy, 8 Dec 2026: YES to picture files, the one exception to "no image files": the folder art/) ----------
// The files in art/ are renders of four CC-BY models (credits in THIRD-PARTY.md), made with tools/blender_glb.py and tools/blender_sprite.py from models kept OUT of the repo:
//   title   the cruiser in three-quarter view on a nebula, the TITLE's picture (src/titlecruiser.js draws it, pushes in on its cargo section and fades into the ready room)
//   basic, enemy, military, cruiser   top-down sprites, nose up, 256 px, a transparent ground
// This file is only the table and the loader: artPreload(scene) in Boot's preload(), artImage(scene, key) the loaded picture (null where there is none: a Node test, a failed load), so the game draws as before without them.
const ART = {
  title: { key: 'art-title', file: 'art/title-cruiser.png', w: 1600, h: 900, pivot: [0.4879, 0.4228], ship: [0.49, 0.45], lift: 0, zoom: 1.2 }, // pivot: the middle of her cargo section on the picture (0 to 1), what the push in heads for; lift: how far up the wide shot sits (of the frame's height), clear of the menu cards
  basic: { key: 'art-basic', file: 'art/ship-basic.png', size: 256 },
  enemy: { key: 'art-enemy', file: 'art/ship-enemy.png', size: 256 },
  military: { key: 'art-military', file: 'art/ship-military.png', size: 256 },
  cruiser: { key: 'art-cruiser', file: 'art/ship-cruiser.png', size: 256 },
  // the bay seen from astern (launch and docking, src/bayview.js): the empty bay and the fighter, nose out and nose in, rendered from ONE camera (tools/blender_glb.py --bay2); crop: the sprite's box on the bay picture (0 to 1), pivot: the fighter's middle on that picture, path: [y along the bay, u, v, width] of the fighter's middle (u, v, width as shares of the picture) from the back wall out past the stern
  bay: { key: 'art-bay', file: 'art/bay-rear.png', w: 1600, h: 900 },
  bayout: { key: 'art-bay-out', file: 'art/bay-fighter-out.png', crop: [0.2964, 0.4545, 0.7036, 0.989], pivot: [0.5, 0.6903] },
  bayin: { key: 'art-bay-in', file: 'art/bay-fighter-in.png', crop: [0.3142, 0.3886, 0.6858, 0.8589], pivot: [0.5, 0.6903] }
};
const ART_BAYPATH = [[78.5, 0.5, 0.5941, 0.385], [83.0, 0.5, 0.7203, 0.4304], [87.0, 0.5, 0.8603, 0.4808], [95.0, 0.5, 1.1676, 0.6393]]; // (the fighter's middle along the bay: y, u, v, wingspan)
// THE SWITCH (Troy, 8 Dec 2026: "dont love the 3d renders... all 3D out"): the pictures are OFF; the game draws its own 2D ships, title and bay as before. ?art=1 puts them back (the files stay in art/, the git tag 3d-art-before is the state with them on)
const artOn = () => typeof location !== 'undefined' && /[?&]art=(1|on|true|yes)(?:&|$)/.test(location.search || '');
function artPreload(scene) { if (!artOn()) return; if (!scene || !scene.load || typeof scene.load.image !== 'function') return; Object.keys(ART).forEach(k => scene.load.image(ART[k].key, ART[k].file)); }
function artImage(scene, id) { // the picture's element (an Image Phaser loaded), or null
  const a = ART[id]; if (!artOn()) return null; if (!a || !scene || !scene.textures || typeof scene.textures.exists !== 'function' || !scene.textures.exists(a.key)) return null;
  const t = scene.textures.get(a.key), im = t && typeof t.getSourceImage === 'function' ? t.getSourceImage() : null;
  return im && (im.width || im.naturalWidth) ? im : null;
}
// which picture a Campaign ship kind (src/campcruiser.js CAMP_ART, src/camppirateart.js) takes; a kind not here keeps its drawn art
const ART_KIND = { fighter: 'basic', cruiser: 'cruiser', patrol: 'military', cutter: 'enemy', lancer: 'enemy' };
// the Campaign's texture of that kind from the picture: W by H px like the drawn one, the hull `len` px long, nose to the right (the pictures have the nose up, so it is turned a quarter); null where there is no picture
function artShipTexture(scene, kind, key, W, H, len) {
  const id = ART_KIND[kind], im = id ? artImage(scene, id) : null; if (!im || !scene.textures.createCanvas) return null;
  const tex = scene.textures.createCanvas(key, W, H), ctx = tex && typeof tex.getContext === 'function' ? tex.getContext() : null; if (!ctx) return null;
  const L = len * 1.06;
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(Math.PI / 2); ctx.imageSmoothingEnabled = true; if ('imageSmoothingQuality' in ctx) ctx.imageSmoothingQuality = 'high'; ctx.drawImage(im, -L / 2, -L / 2, L, L); ctx.restore();
  tex.refresh(); return key;
}
// the flight: Troy's cruiser picture is the carrier's sprite (the 3D-from-above look and the new ship look painted her blue). Boot marks the pictures as loaded (artMark); then artShips('carrier') is true, look3dOwn leaves her alone and artSprite (after the other looks, once a frame) puts her picture and size on her sprite
let ART_READY = false, ART_BAYREADY = false;
function artMark(scene) { ART_READY = !!artImage(scene, 'cruiser'); ART_BAYREADY = !!(artImage(scene, 'bay') && artImage(scene, 'bayout') && artImage(scene, 'bayin')); return ART_READY; }
const artShips = kind => ART_READY && kind === 'carrier';
function artSprite(scene, u, sp) {
  if (!artShips(u.kind) || !sp || typeof scene.texOf !== 'function' || sp._ps === true) return; /* (_ps: she wears her painted picture, src/paintships.js) */
  const key = scene.texOf(u.kind), look = typeof campLookOf === 'function' ? campLookOf(u.kind) : { scale: 1 };
  if (sp.texture && sp.texture.key !== key) sp.setTexture(key);
  if (sp.clearTint) sp.clearTint(); if (sp.setOrigin) sp.setOrigin(0.5, 0.5); sp.setScale(look.scale * (sp._k > 1 ? sp._k : 1));
}
