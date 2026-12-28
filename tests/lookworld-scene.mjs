// not in the smoke: a stand-in flying scene for the node suites of the painted world (tests/feat-touchrocks.mjs, feat-blastrocks, feat-rockshadow, feat-nebdepth, feat-icedust)
// No browser and no Phaser: plain objects that keep what was asked of them (an Image's key, place, turn, scale, alpha, depth, blend; a Graphics' triangles; a canvas' calls),
// so a suite can run the look's frame and compare what is drawn when. It also gives the page a `document` that makes counting canvases, because the painters ask for one.
//   lookWorldInstall(g)        puts window.__lw into the game g (of tests/nodegame.mjs)
//   in the game:  const s = __lw(C, { zoom, x, y })    a scene on the battle C with the cinematic backdrop "up" (s._cinebg), its camera's middle at (x, y)
//     s.made          every Image and Graphics made, in order        s.ops        { n: canvas calls, sets: { name: times a canvas property was set }, comp: { value: times it was the compositing mode } }
//     s.look(x, y)    puts the camera's middle there                  s.ims(re)    the Images that are seen now (visible, alpha over 0, not destroyed) whose key matches
//     s.rocks()       one frame of the strand's rocks: the scene's sync, the backdrop's dressing, src/m1rocks.js's frame
export function lookWorldInstall(g) {
  g.run(`window.__lw = (C, o) => { o = o || {}; const made = [], tex = {}, ops = { n: 0, sets: {}, comp: {} };
  const grad = () => ({ addColorStop() {} });
  const ctx = new Proxy({}, { get: (t, k) => (k === 'canvas' ? null : typeof k === 'string' && /^create.*Gradient$/.test(k) ? grad : k === 'createImageData' ? (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }) : k === 'getImageData' ? (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }) : () => { ops.n++; }), set: (t, k, v) => { ops.sets[k] = (ops.sets[k] || 0) + 1; if (k === 'globalCompositeOperation') ops.comp[v] = (ops.comp[v] || 0) + 1; return true; } });
  document = { createElement: () => ({ width: 1, height: 1, getContext: () => ctx }) };
  const img = (x, y, key) => { const im = { kind: 'image', x, y, key, texture: { key }, frame: { name: '' }, visible: true, alpha: 1, rotation: 0, scaleX: 1, scaleY: 1, depth: 0, blend: 'NORMAL', blendMode: 0, isTinted: false, tint: null, fill: false, dead: false, w: 0, h: 0, mask: null, width: 256, height: 256, active: true, scene: true, sf: 1,
    setTexture(k) { im.key = k; im.texture = { key: k }; return im; }, setFrame() { return im; }, setVisible(v) { im.visible = !!v; return im; }, setAlpha(a) { im.alpha = +a; return im; }, setPosition(px, py) { im.x = px; im.y = py; return im; }, setRotation(r) { im.rotation = r; return im; },
    setScale(a, b) { im.scaleX = a; im.scaleY = b === undefined ? a : b; return im; }, setDepth(d) { im.depth = d; return im; }, setBlendMode(b) { im.blend = b; return im; }, setTint(v) { im.tint = v; im.fill = false; return im; }, setTintFill(v) { im.tint = v; im.fill = true; return im; }, clearTint() { im.tint = null; return im; },
    setDisplaySize(w, h) { im.w = w; im.h = h; return im; }, setOrigin() { return im; }, setScrollFactor(v) { im.sf = v; return im; }, setMask(m) { im.mask = m; return im; }, clearMask() { im.mask = null; return im; }, destroy() { im.dead = true; im.visible = false; } }; made.push(im); return im; };
  const gfx = () => { const G = { kind: 'graphics', visible: true, alpha: 1, depth: 0, blend: 'NORMAL', tris: [], polys: 0, style: null, dead: false, cleared: 0,
    clear() { G.tris.length = 0; G.polys = 0; G.cleared++; return G; }, fillStyle(c, a) { G.style = [c, a]; return G; }, lineStyle() { return G; }, fillTriangle(x1, y1, x2, y2, x3, y3) { G.tris.push({ c: G.style[0], a: G.style[1], x: (x1 + x2 + x3) / 3, y: (y1 + y2 + y3) / 3 }); return G; },
    fillPoints() { G.polys++; return G; }, beginPath() { return G; }, moveTo() { return G; }, lineTo() { return G; }, closePath() { return G; }, fillPath() { G.polys++; return G; }, strokePath() { return G; }, fillCircle() { G.polys++; return G; }, fillRect() { G.polys++; return G; },
    setDepth(d) { G.depth = d; return G; }, setBlendMode(b) { G.blend = b; return G; }, setVisible(v) { G.visible = !!v; return G; }, setAlpha(a) { G.alpha = a; return G; }, setScrollFactor() { return G; }, createGeometryMask() { return { geometryMask: G, of: G }; }, destroy() { G.dead = true; } }; made.push(G); return G; };
  const cam = { zoom: o.zoom || 1, width: 1280, height: 720, scrollX: 0, scrollY: 0, worldView: { x: 0, y: 0, width: 1280, height: 720 } };
  const s = { camp: C, hud: {}, mode: 'play', mp: null, made, ops, tex, sp: {}, placeSets: [], juice: {}, time: { now: 0 }, add: { image: img, graphics: gfx }, make: { graphics: gfx }, cameras: { main: cam },
    textures: { exists: k => !!tex[k], remove: k => { delete tex[k]; }, get: k => tex[k], createCanvas: (k, w, h) => (tex[k] = { key: k, w, h, refreshed: 0, getContext: () => ctx, refresh() { this.refreshed++; }, getSourceImage: () => ({ width: w, height: h }), has: () => false }),
      addCanvas: (k, c) => (tex[k] = { key: k, canvas: c, add() {}, has: () => false, getSourceImage: () => c, get: () => ({ width: c.width }) }) } };
  s._cinebg = { s, layers: [], dressed: [], lights: [] };
  s.look = (x, y) => { cam.scrollX = x - cam.width / 2; cam.scrollY = y - cam.height / 2; const w = cam.width / cam.zoom, h = cam.height / cam.zoom; cam.worldView = { x: x - w / 2, y: y - h / 2, width: w, height: h }; };
  s.look(o.x || 0, o.y || 0);
  s.ims = re => made.filter(q => q.kind === 'image' && !q.dead && q.visible && q.alpha > 0 && re.test(q.key || ''));
  s.sync = () => { C.ships.forEach(u => { const sp = s.sp[u.id] || (s.sp[u.id] = img(0, 0, 'ship-' + u.kind)); sp.x = u.x; sp.y = u.y; sp.rotation = u.rot || 0; sp.visible = u.hp > 0; sp.displayWidth = (u.r || 14) * 2.4; sp.displayHeight = (u.r || 14) * 2.4; sp.alpha = 1; sp.scaleX = sp.scaleY = sp.displayWidth / 64; sp.frame = { name: '', cutX: 0, cutY: 0, cutWidth: 64, cutHeight: 64, source: { image: { width: 64, height: 64 } } }; }); };
  s.rocks = () => { s.sync(); if (typeof campFeatureOn === 'function' && campFeatureOn('cinebg')) cineBgStory(s, s._cinebg); m1rocksFrame(s, 1000 / 30); };
  return s; };`);
}
