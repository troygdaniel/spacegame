// ---------- Cinematic backdrop: the finishing pass (feature cinebg; the contract and the numbers are in src/cinebg.js, CINEBG.fx) ----------
// The look sampler finishes its picture with four things: bloom by halving (the bright parts copied at a half, a quarter, an eighth and a sixteenth of the size and added back,
// stretched), a soft-light grade (amber from the upper left, teal from the lower right), a vignette, and film grain. Here they are ONE WebGL pass on a camera (a Phaser post
// pipeline), put on two of the flight's three cameras (src/camzoom.js): the world's (main: bloom, grade, vignette, grain) and the stars' (cz-bg: grade, vignette, grain).
// The HUD's camera (cz-ui) has none, so the HUD is drawn after it, untouched and crisp. Each camera's layer is finished by itself and laid over the one below, which gives the
// same picture as finishing the whole (the vignette and the grade act on each layer's own colour; bloom is added light).
// BLOOM PICKS UP WHAT IS BRIGHT without knowing who drew it: a pixel of the world's layer whose strongest channel is over CINEBG.fx.bright[0] is kept (all of it by bright[1]),
// the rest is dropped, and that is what is halved and added back.
// The canvas renderer has no pipelines: there the backdrop, the worlds and the rocks are drawn and the finishing pass is not (cineBgFxSync finds no WebGL and does nothing).
//   cineBgFxSync(scene, st, q, time)   once a frame from cineBgTick: puts the pass on the cameras when they are there, takes it off at quality 0, and tells it the frame's numbers
//   cineBgFxOff(scene)                 takes the pass off the scene's cameras
//   cineBgGrade(b, s, a)               PURE: the soft-light of one channel (0 to 1) with a colour s at strength a: what the shader does, for the tests
//   cineBgVig(q)                       PURE: the vignette's strength at q (0 where it starts, 1 at the corner)
const CINEBGFX = { name: 'CineBgFX', cls: null,
  head: 'precision mediump float;\n#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#endif\nuniform sampler2D uMainSampler;\nvarying vec2 outTexCoord;\n',
  bright: 'uniform vec3 uBright;\nvoid main(){ vec4 c = texture2D(uMainSampler, outTexCoord); float m = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(c.rgb * smoothstep(uBright.x, uBright.y, m) * uBright.z, 1.0); }\n',
  copy: 'void main(){ gl_FragColor = texture2D(uMainSampler, outTexCoord); }\n',
  fin: [
    'uniform sampler2D uB1; uniform sampler2D uB2; uniform sampler2D uB3;',
    'uniform vec3 uBloom; uniform vec4 uWarm; uniform vec4 uMid; uniform vec4 uCool; uniform vec4 uVig; uniform vec3 uVigCol; uniform vec2 uRes; uniform vec4 uGrain; uniform float uFlip; uniform float uUnder;',
    'float h21(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }',
    'vec3 soft(vec3 b, vec3 s){ vec3 d = mix(sqrt(b), ((16.0 * b - 12.0) * b + 4.0) * b, step(b, vec3(0.25))); return mix(b - (1.0 - 2.0 * s) * b * (1.0 - b), b + (2.0 * s - 1.0) * (d - b), step(vec3(0.5), s)); }',
    'vec3 over(vec3 b, float n){ return mix(2.0 * b * n, 1.0 - 2.0 * (1.0 - b) * (1.0 - n), step(vec3(0.5), b)); }',
    'void main(){',
    '  vec2 uv = outTexCoord; vec4 c = texture2D(uMainSampler, uv);',
    '  vec3 col = c.rgb;',
    '  if (uBloom.x + uBloom.y + uBloom.z > 0.0) col += texture2D(uB1, uv).rgb * uBloom.x + texture2D(uB2, uv).rgb * uBloom.y + texture2D(uB3, uv).rgb * uBloom.z;',
    '  col = min(col, vec3(1.0));',
    '  vec2 p = vec2(uv.x, mix(uv.y, 1.0 - uv.y, uFlip)) * uRes;',                      // the place on the screen, y down
    '  float t = dot(p, uRes) / dot(uRes, uRes);',                                      // along the diagonal from the upper left to the lower right
    '  vec4 g = t < 0.5 ? mix(uWarm, uMid, t * 2.0) : mix(uMid, uCool, t * 2.0 - 1.0);',
    '  col = mix(col, soft(col, g.rgb), g.a);',
    '  float q = clamp((distance(p, uRes * 0.5) - uVig.y) / (uVig.z - uVig.y), 0.0, 1.0);',
    '  float va = uVig.x * (q < 0.6 ? 0.35 * q / 0.6 : mix(0.35, 1.0, (q - 0.6) / 0.4));',
    '  col = col * (1.0 - va) + uVigCol * va * c.a;',
    '  if (uGrain.x > 0.0) { vec2 gp = floor(p / uGrain.y) + uGrain.zw; float n = 0.5 + (h21(gp) + h21(gp + 17.3) + h21(gp + 41.7) - 1.5) * 0.588; col = mix(col, over(col, clamp(n, 0.0, 1.0)), uGrain.x); }',
    '  gl_FragColor = vec4(col, c.a + (1.0 - c.a) * va * uUnder);',
    '}'
  ].join('\n') + '\n'
};
function cineBgGrade(b, s, a) { // one channel of the W3C soft-light, mixed in at strength a
  const d = b <= 0.25 ? ((16 * b - 12) * b + 4) * b : Math.sqrt(b), r = s <= 0.5 ? b - (1 - 2 * s) * b * (1 - b) : b + (2 * s - 1) * (d - b);
  return b + (r - b) * a;
}
function cineBgVig(q) { q = q < 0 ? 0 : q > 1 ? 1 : q; return CINEBG.fx.vig * (q < 0.6 ? 0.35 * q / 0.6 : 0.35 + 0.65 * (q - 0.6) / 0.4); }
function cineBgFxClass(game) { // the pipeline's class, made once (Phaser is there only in the page)
  if (CINEBGFX.cls) return CINEBGFX.cls;
  const P = typeof Phaser === 'object' && Phaser && Phaser.Renderer && Phaser.Renderer.WebGL && Phaser.Renderer.WebGL.Pipelines && Phaser.Renderer.WebGL.Pipelines.PostFXPipeline; if (!P) return null;
  class CineBgFX extends P {
    constructor(g) {
      super({ game: g, name: CINEBGFX.name, renderTarget: [{ scale: 1 }, { scale: 0.5 }, { scale: 0.25 }, { scale: 0.125 }, { scale: 0.0625 }],
        shaders: [{ name: 'cineFin', fragShader: CINEBGFX.head + CINEBGFX.fin }, { name: 'cineBright', fragShader: CINEBGFX.head + CINEBGFX.bright }, { name: 'cineCopy', fragShader: CINEBGFX.head + CINEBGFX.copy }] });
      this.cBloom = false; this.cGrain = 0; this.cGx = 0; this.cGy = 0; this.cUnder = 0; this.cFlip = 1;
    }
    onDraw(src) {
      const F = CINEBG.fx, T = this.renderTargets, gl = this.gl, fin = this.shaders[0], bloom = this.cBloom && T.length >= 5;
      if (bloom) {
        this.bind(this.shaders[1]); this.set3f('uBright', F.bright[0], F.bright[1], F.gain, this.shaders[1]);
        this.bindAndDraw(src, T[1], true, true, this.shaders[1]);                    // what is bright, at a half
        this.bindAndDraw(T[1], T[2], true, true, this.shaders[2]); this.bindAndDraw(T[2], T[3], true, true, this.shaders[2]); this.bindAndDraw(T[3], T[4], true, true, this.shaders[2]); // halved three times more
      }
      this.bind(fin);
      if (bloom) { for (let i = 0; i < 3; i++) { gl.activeTexture(gl.TEXTURE1 + i); gl.bindTexture(gl.TEXTURE_2D, T[2 + i].texture.webGLTexture); } gl.activeTexture(gl.TEXTURE0); }
      this.set1i('uB1', 1, fin); this.set1i('uB2', 2, fin); this.set1i('uB3', 3, fin);
      // the first weight (the half-size copy) is 0 in the sampler: the three smaller copies carry the glow
      this.set3f('uBloom', bloom ? F.bloom[1] : 0, bloom ? F.bloom[2] : 0, bloom ? F.bloom[3] : 0, fin);
      this.set4f('uWarm', F.warm[0] / 255, F.warm[1] / 255, F.warm[2] / 255, F.warm[3], fin); this.set4f('uMid', F.mid[0] / 255, F.mid[1] / 255, F.mid[2] / 255, F.mid[3], fin); this.set4f('uCool', F.cool[0] / 255, F.cool[1] / 255, F.cool[2] / 255, F.cool[3], fin);
      const w = src.width, h = src.height;
      this.set2f('uRes', w, h, fin); this.set4f('uVig', F.vig, Math.min(w, h) * F.vigIn, Math.hypot(w, h) * F.vigOut, 0, fin); this.set3f('uVigCol', F.vigCol[0] / 255, F.vigCol[1] / 255, F.vigCol[2] / 255, fin);
      this.set4f('uGrain', this.cGrain, Math.max(1, F.grainPx * h / 720), this.cGx, this.cGy, fin); this.set1f('uFlip', this.cFlip, fin); this.set1f('uUnder', this.cUnder, fin);
      this.bindAndDraw(src, null, true, true, fin);
      if (bloom) { for (let i = 0; i < 3; i++) { gl.activeTexture(gl.TEXTURE1 + i); gl.bindTexture(gl.TEXTURE_2D, null); } gl.activeTexture(gl.TEXTURE0); }
    }
  }
  CINEBGFX.cls = CineBgFX;
  if (game && game.renderer && game.renderer.pipelines) game.renderer.pipelines.addPostPipeline(CINEBGFX.name, CineBgFX);
  cineBgFxAdd(game); // (a glow no longer leaves a dark box on a camera's own layer)
  return CineBgFX;
}
// ADDED LIGHT IS ONLY ADDED (28 Dec 2026, the first look at the painted world in a browser). Phaser's ADD blend is (ONE, DST_ALPHA): on the page's opaque canvas that is the light plus what
// was there. A camera with this pass draws into a layer of its own that starts clear, and there the same blend multiplies what is already in the layer by the layer's own alpha: the square
// of every glow wiped the faint things under it (dust, fog, a rock fading in, the Moon) and stood as a DARK BOX round each glint, engine, shield and blast; the darker the backdrop, the plainer
// the box (the nebula's depth and the ring ice's glints made it one a crystal). Now the colour is added and the layer's alpha is left as it was: (ONE, ONE) for the colour, (ZERO, ONE) for the
// alpha. On the opaque canvas (no pass, or the look off) that is the picture it always was. Made once, when the pass is first made; the address ?trueadd=0 leaves Phaser's own blend.
function cineBgFxAdd(game) {
  const r = game && game.renderer, gl = r && r.gl, b = r && r.blendModes && typeof Phaser === 'object' && Phaser && Phaser.BlendModes ? r.blendModes[Phaser.BlendModes.ADD] : null;
  if (!gl || !b || !Array.isArray(b.func)) return false;
  // OFF UNLESS ASKED FOR (28 Dec 2026, Troy on his own Mac: with it on, the painted rocks of Mission 1.1 did not show at all; only the test browser had seen it). The address ?trueadd=1 turns it on to try.
  try { if (!(typeof location === 'object' && location && /[?&]trueadd=(1|on|yes|true)(?:&|#|$)/i.test(String(location.search || '')))) return false; } catch (e) { return false; }
  b.func = [gl.ONE, gl.ONE, gl.ZERO, gl.ONE]; return true;
}
function cineBgFxCam(cam, cls) { // the camera's own instance of the pass, put on if it is not there
  if (!cam || typeof cam.setPostPipeline !== 'function') return null;
  let p = cam._cineFx; if (p && cam.postPipelines && cam.postPipelines.indexOf(p) >= 0) return p;
  cam.setPostPipeline(CINEBGFX.name); const list = cam.postPipelines || []; p = null;
  for (let i = 0; i < list.length; i++) if (list[i] instanceof cls) p = list[i];
  cam._cineFx = p; return p;
}
function cineBgFxDrop(cam) { if (cam && cam._cineFx && typeof cam.removePostPipeline === 'function') { cam.removePostPipeline(cam._cineFx); cam._cineFx = null; } }
function cineBgFxOff(s) { const cz = s && s._cz; if (cz) { cineBgFxDrop(cz.main); cineBgFxDrop(cz.bg); } else if (s && s.cameras && s.cameras.main) cineBgFxDrop(s.cameras.main); if (s && s._cinebg) s._cinebg.fx = false; }
function cineBgFxSync(s, st, q, time) {
  const cz = s && s._cz, r = s && s.game && s.game.renderer; if (!cz || !r || !r.pipelines || !r.gl || typeof Phaser !== 'object') return false; // (no WebGL, or the cameras are not made yet)
  if (q <= 0) { if (st.fx) cineBgFxOff(s); return false; }
  const cls = cineBgFxClass(s.game); if (!cls) return false;
  const main = cineBgFxCam(cz.main, cls), bg = q >= 2 ? cineBgFxCam(cz.bg, cls) : (cineBgFxDrop(cz.bg), null); if (!main) return false;
  st.fx = true;
  const F = CINEBG.fx, n = st.still ? 0 : Math.floor(time / 1000 * F.grainFps), gx = Math.floor(cineHash(n) * 128), gy = Math.floor(cineHash(n + 9.1) * 128), grain = q >= 2 ? F.grain : 0;
  main.cBloom = true; main.cGrain = grain; main.cGx = gx; main.cGy = gy; main.cUnder = bg ? 0 : 1;   // without the stars' own pass the world's pass darkens what is under it at the corners
  if (bg) { bg.cBloom = false; bg.cGrain = grain; bg.cGx = gx + 37; bg.cGy = gy + 11; bg.cUnder = 0; }
  return true;
}
