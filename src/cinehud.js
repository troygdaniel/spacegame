// ---------- THE CINEMATIC HUD: the tokens and the switch (look B of the sampler; Troy, 27 Dec 2026) ----------
// One small design language for everything drawn over the flying view and for the screens round it: frosted dark glass, a hairline of light, a soft shadow, round corners,
// teal and amber, the system typeface, thin bars with a soft glow. A RESTYLE: no element, word, place, size or rule of the screen is changed.
//   THE TOKENS   CINEHUD below is the one place: css (written on <html> as --cine-* while the switch is on; src/cinehud.css reads nothing else), canvas (the same look for what Phaser draws:
//                src/cinehuddraw.js), type (the scale the page HUD and the menus already keep, named), remap (a canvas word's old colour to the palette's).
//   THE SWITCH   campFeatureOn('cinehud'): the row "Cinematic HUD" under "Cinematic look" (src/feat_cinehud.js), ?cinehud=0, ?cinema=0. Off: <html> has no class and no token, no rule of
//                src/cinehud.css applies, a canvas word is made as it always was, and src/hud.js's panel is the old one: the screen is the screen without these files.
//   THE CANVAS   words Phaser draws in the flight's scenes (CINEHUD.scenes) are made in the system typeface instead of monospace, their colour through the remap. Phaser's text factory is
//                wrapped once for that; with the switch off the wrapper passes every call through untouched. Flipping the row re-dresses the words already on the screen, both ways.
// PICTURE ONLY: nothing here reads or writes the battle. Node (no document, no Phaser): the functions answer and do nothing.
//   cineHudOn()            is the look on now (the switch, and a page to put it on)
//   cineHudSync()          the class and the tokens on <html>, and the canvas words, brought in line with the switch; true while on. Called 4 times a second and by the flight's frame
//   cineHudStyle(st, key)  PURE: the style a canvas word is made with while the look is on: the same object when nothing changes, else a copy
//   cineHudVars()          PURE: the --cine-* names and values, from the table
const CINEHUD = {
  cls: 'cinehud',
  font: 'system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
  css: {
    font: 'system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
    // the page round the canvas
    page: '#03080c', 'page-glow': '#08171c', 'page-edge': '#010406',
    // ink
    ink: '#eef6f7', soft: '#cfdde0', mute: '#a3b9c0', 'key-ink': '#1c1203',
    // glass: the plate of a flight panel, of a menu card, the deep one (a pill over open sky, a dimmed screen), a crew tile, the hole in a ring
    glass: 'rgba(6, 14, 20, .58)', 'glass-menu': 'rgba(6, 14, 20, .7)', 'glass-deep': 'rgba(4, 10, 15, .86)', 'glass-tile': 'rgba(6, 14, 20, .78)', well: '#0a151b', track: 'rgba(255, 255, 255, .11)',
    line: 'rgba(210, 235, 240, .17)', 'line-strong': 'rgba(210, 235, 240, .3)',
    blur: '14px', frost: 'blur(14px) saturate(1.15) brightness(.6)',
    shadow: '0 .5em 1.8em rgba(0, 4, 8, .45), inset 0 1px 0 rgba(255, 255, 255, .06)', 'shadow-card': '0 1em 3em rgba(0, 4, 8, .55), inset 0 1px 0 rgba(255, 255, 255, .07)',
    // the palette: amber the player and what to do, teal the shield and the friends, the game's own pink-red the enemy
    amber: '#ffbe6e', 'amber-pale': '#ffd9a2', 'amber-deep': '#b9682a', hot: '#ff8a4a', gold: '#e9b872',
    teal: '#7fe0ea', 'teal-pale': '#baf4f2', mine: '#dcf6f7', 'teal-deep': '#2f9aa8', friend: '#6fe3c4', 'friend-deep': '#2a9c86',
    red: '#ff6fa8',
    // radii, and the time a panel takes to come in
    'r-chip': '.4em', 'r-panel': '.8em', 'r-card': '1.1em', 'r-pill': '2em', in: '220ms',
    // the type scale (em of a root's font size): what the HUD's and the menus' stylesheets already use, named for a later screen
    't-label': '.72em', 't-small': '.82em', 't-body': '.92em', 't-strong': '1.05em', 't-head': '1.5em', 't-title': '2.6em', 'track-label': '.14em'
  },
  canvas: { glass: 0x060e14, glassA: 0.9, line: 0xd2ebf0, lineA: 0.24, edgeA: 0.6, sheenA: 0.07, shadowA: 0.3, radius: 12, mark: 0xfff1dc, markGlow: 0xffbe6e, markGlowA: 0.22, markGlowW: 5 },
  scenes: ['Title', 'Campaign', 'CampWarp', 'Pause', 'Settings', 'Overlay'],   // the scenes whose canvas words are re-dressed. Not the ready room and the walk (CampHub, WalkIn: boards in the world, monospace on purpose), not the Long Haul's (columns set with spaces)
  remap: { '#38e1ff': '#7fe0ea', '#9fe9ff': '#baf4f2', '#9fe3ff': '#baf4f2', '#cfefff': '#eef6f7', '#ffb454': '#ffbe6e', '#ffd37a': '#ffd9a2', '#9fbdd1': '#a3b9c0', '#7fa6bd': '#93adb5', '#5b7a92': '#839ba2' },
  on: false, put: null, timer: null, patched: false
};
function cineHudVars() { const o = {}; Object.keys(CINEHUD.css).forEach(k => { o['--cine-' + k] = CINEHUD.css[k]; }); return o; }
function cineHudOn() { return typeof campFeatureOn === 'function' && campFeatureOn('cinehud') && typeof document === 'object' && !!document && typeof document.documentElement === 'object' && !!document.documentElement; }
function cineHudStyle(st, key) {
  if (!st || typeof st !== 'object' || CINEHUD.scenes.indexOf(key) < 0) return st;
  const mono = st.fontFamily === 'monospace', col = typeof st.color === 'string' ? CINEHUD.remap[st.color.toLowerCase()] : undefined;
  if (!mono && !col) return st;
  const o = Object.assign({}, st); if (mono) o.fontFamily = CINEHUD.font; if (col) o.color = col;
  return o;
}
function cineHudSceneKey(s) { try { return (s && s.sys && s.sys.settings && s.sys.settings.key) || ''; } catch (e) { return ''; } }
function cineHudPatch() { // Phaser's text factory, wrapped once: off, every call goes through as it came
  if (CINEHUD.patched || typeof Phaser !== 'object' || !Phaser || !Phaser.GameObjects || !Phaser.GameObjects.GameObjectFactory) return false;
  const P = Phaser.GameObjects.GameObjectFactory.prototype, was = P.text; if (typeof was !== 'function') return false;
  P.text = function (x, y, text, style) {
    if (!CINEHUD.on) return was.call(this, x, y, text, style);
    const st = cineHudStyle(style, cineHudSceneKey(this.scene)), t = was.call(this, x, y, text, st);
    if (st !== style && t) t.cineWas = { font: style.fontFamily, color: style.color };
    return t;
  };
  CINEHUD.patched = true; return true;
}
function cineHudDress(list, on, key) { // the words already on the screen, when the row is flipped: into the look, or back to what they were made as
  if (!list) return;
  for (let i = 0; i < list.length; i++) {
    const o = list[i]; if (!o) continue;
    if (o.list && o.type === 'Container') { cineHudDress(o.list, on, key); continue; }
    if (o.type !== 'Text' || !o.style) continue;
    try {
      if (on && !o.cineWas) {
        const mono = o.style.fontFamily === 'monospace', col = typeof o.style.color === 'string' ? CINEHUD.remap[o.style.color.toLowerCase()] : undefined; if (!mono && !col) continue;
        o.cineWas = { font: o.style.fontFamily, color: o.style.color }; if (mono) o.setFontFamily(CINEHUD.font); if (col) o.setColor(col);
      } else if (!on && o.cineWas) {
        if (o.style.fontFamily === CINEHUD.font) o.setFontFamily(o.cineWas.font); if (CINEHUD.remap[String(o.cineWas.color).toLowerCase()] === o.style.color) o.setColor(o.cineWas.color);
        o.cineWas = null;
      }
    } catch (e) { /* a word that went with its scene */ }
  }
}
function cineHudSync() {
  let on = false; try { on = cineHudOn(); } catch (e) { on = false; }
  CINEHUD.on = on;
  if (CINEHUD.put === on) return on;
  if (typeof document !== 'object' || !document || typeof document.documentElement !== 'object' || !document.documentElement) return on;
  const el = document.documentElement, V = cineHudVars();
  try {
    if (on) { el.classList.add(CINEHUD.cls); Object.keys(V).forEach(k => el.style.setProperty(k, V[k])); }
    else { el.classList.remove(CINEHUD.cls); Object.keys(V).forEach(k => el.style.removeProperty(k)); }
  } catch (e) { return on; }
  const first = CINEHUD.put === null; CINEHUD.put = on;
  if (on) cineHudPatch();
  if (!(first && !on) && typeof window !== 'undefined' && window.game && window.game.scene && typeof window.game.scene.getScenes === 'function') {
    try { window.game.scene.getScenes(false).forEach(s => { const key = cineHudSceneKey(s); if (CINEHUD.scenes.indexOf(key) >= 0 && s.children && s.children.list) cineHudDress(s.children.list, on, key); }); } catch (e) { /* no scene yet */ }
  }
  return on;
}
if (typeof document === 'object' && document && typeof document.documentElement === 'object' && document.documentElement && typeof setInterval === 'function') { cineHudSync(); CINEHUD.timer = setInterval(cineHudSync, 250); }
