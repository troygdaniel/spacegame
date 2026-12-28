// not in the smoke: a stand-in scene for the damage looks' suites (feat-readhits, feat-wearhull, feat-tphurt, feat-paintwreck)
// The looks draw with plain Images and one Graphics (src/hurtkit.js). This scene has just enough of both to COUNT what a look asks for: every Image made is in s.ims with its
// frame, tint, blend, depth, place and whether it is shown; the Graphics counts its lines, arcs, discs and triangles (s.g is the one a test passes to a piece; s.add.graphics() makes another like it). Nothing is painted: a canvas's context takes every call and does nothing.
//   g.run(HURT_SCENE)        defines hurtScene() in the game's context: a new scene { ims, g, sp, juice, camp ... }
//   hurtShown(s, frame)      in the game's context: how many Images are shown now (of that atlas frame, when one is named)
export const HURT_SCENE = `
var hurtScene = function () {
  var ims = [], tex = {};
  var ctx = new Proxy({}, { get: function (t, k) { if (k === 'createRadialGradient' || k === 'createLinearGradient') return function () { return { addColorStop: function () {} }; }; return t[k] !== undefined ? t[k] : function () {}; }, set: function (t, k, v) { t[k] = v; return true; } });
  var g = { lines: 0, arcs: 0, discs: 0, tris: 0, clear: function () { this.lines = 0; this.arcs = 0; this.discs = 0; this.tris = 0; }, lineStyle: function () {}, fillStyle: function () {}, lineBetween: function () { this.lines++; }, beginPath: function () {}, arc: function () { this.arcs++; }, strokePath: function () {}, fillCircle: function () { this.discs++; }, strokeCircle: function () { this.arcs++; }, fillTriangle: function () { this.tris++; } };
  return { ims: ims, g: g, mode: 'play', mp: null, juice: { ok: true }, sp: {}, cameras: { main: { zoom: 1 } }, made: tex,
    textures: { exists: function (k) { return !!tex[k]; }, remove: function (k) { delete tex[k]; }, get: function (k) { return tex[k]; },
      createCanvas: function (k, w, h) { return (tex[k] = { key: k, width: w, height: h, context: ctx, frames: {}, getContext: function () { return ctx; }, add: function (n, i, x, y, fw, fh) { this.frames[n] = { x: x, y: y, w: fw, h: fh }; }, refresh: function () { this.fresh = (this.fresh || 0) + 1; } }); } },
    add: { graphics: function () { var q = Object.create(g); q.lines = 0; q.arcs = 0; q.discs = 0; q.tris = 0; q.scene = true; q.setDepth = function () { return this; }; q.setBlendMode = function () { return this; }; return q; }, image: function (x, y, key, fr) { var im = { x: x, y: y, key: key, fr: fr, visible: true, alpha: 1, scaleX: 1, scaleY: 1, rotation: 0, depth: 0, blend: 'NORMAL', tint: 0xffffff, ox: 0.5, oy: 0.5, scene: true,
      setFrame: function (f) { this.fr = f; return this; }, setTint: function (t) { this.tint = t; return this; }, setBlendMode: function (b) { this.blend = b; return this; }, setDepth: function (d) { this.depth = d; return this; },
      setTexture: function (k2, f) { this.key = k2; this.fr = f; return this; }, setOrigin: function (a, b) { this.ox = a; this.oy = b; return this; }, setVisible: function (v) { this.visible = v; return this; }, destroy: function () { this.visible = false; this.scene = null; } };
      ims.push(im); return im; } } };
};
var hurtShown = function (s, fr) { return s.ims.filter(function (im) { return im.visible && im.scene && (fr === undefined || im.fr === fr); }).length; };
`;
