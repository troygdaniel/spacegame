// The cinematic look's wiring (27 Dec 2026): the four parts were built apart; this file joins their lights. Loaded after src/cinefx.js. Nothing here touches the sim.
//   1. every light the blasts and shots raise (src/cinefx.js, CINEFX.sink) is also handed to the backdrop's glow (src/cinebg.js, cineBgLight), at CINEWIRE.glow of its strength,
//      because the blasts already draw their own fire and the two together must not white out.
//   2. the ships' rim toward the nearest blast (src/cineships.js) reads CINEFX_LIGHTS, since the game's own shockwave ring is skipped while cinefx is on (see cineShipsBlasts).
const CINEWIRE = { glow: 0.5 };
function cineWireSink(x, y, rgb, k, life, rad) {
  if (typeof cineBgLight !== 'function' || !rgb) return;
  cineBgLight(x, y, ((rgb[0] & 255) << 16) | ((rgb[1] & 255) << 8) | (rgb[2] & 255), k * CINEWIRE.glow, life, rad);
}
if (typeof CINEFX === 'object' && CINEFX) CINEFX.sink = cineWireSink;
if (typeof module !== 'undefined' && module.exports) module.exports = { CINEWIRE, cineWireSink };
