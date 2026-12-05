// ---------- Campaign: the WEAPON LADDER on the screen (card space-game-weapon-ladder; the numbers and the rules are src/campladder.js) ----------
// What the player sees and hears of a tier: the bolt (its own colour and size, a short trail from tier 3), the muzzle flash at the nose, the spark where it hits, a sound of its own (src/audio.js ladderShot), the quiet NEXT UNLOCK bar at the bottom right
// (never over the bottom-centre health bars), and the unlock moment: a flash, the tier's name and the damage jump for CAMP.ladder.moment ms (2 s), which never stops the flying and goes away at a click or Enter.
//   campLadderTextures(scene)       the four bolts of tiers 2 to 5, made once ('ladder-shot-2' ... '-5': the tier's colour with a white core)
//   campLadderBullet(scene, im, b, kb)   the bullet's picture for a ladder shot: its texture and size, and its trail
//   campLadderMuzzle(scene, e, u)   the flash at the nose of the flown fighter for a ladder shot; campLadderHit(scene, e) the spark; campLadderUp(scene, e) the unlock moment
//   campLadderSync(scene)           every frame: the bar and the banner
const CAMPLADDERUI = { w: 190, h: 7, right: 18, bottom: 26, depth: 64.4, trail: 3, trailMs: 160, flashMs: 140 };
const campLadderTone = t => (CAMPLADDER.tiers[Math.max(1, Math.min(CAMPLADDER.top, t | 0)) - 1] || CAMPLADDER.tiers[0]);
const campLadderName = t => uiText(CAMPLADDER.keys[Math.max(1, Math.min(CAMPLADDER.top, t | 0)) - 1]);
function campLadderTextures(scene) {
  if (!scene || !scene.textures || !scene.make) return;
  for (let t = 2; t <= CAMPLADDER.top; t++) {
    const key = 'ladder-shot-' + t; if (scene.textures.exists(key)) continue;
    const T = campLadderTone(t), w = Math.round(14 * T.size), h = Math.max(4, Math.round(4 * T.size)), g = scene.make.graphics({ x: 0, y: 0, add: false });
    g.fillStyle(T.color, 1); g.fillRect(0, 0, w, h); g.fillStyle(0xffffff, 0.9); g.fillRect(Math.round(w * 0.25), Math.round(h * 0.3), Math.round(w * 0.7), Math.max(1, Math.round(h * 0.4))); g.generateTexture(key, w, h); g.destroy();
  }
}
function campLadderBullet(scene, im, b, kb) {
  campLadderTextures(scene); const key = 'ladder-shot-' + Math.min(CAMPLADDER.top, b.tier | 0);
  if (scene.textures && scene.textures.exists(key)) { im.setTexture(key); im.setScale(kb, kb); } if (typeof im.clearTint === 'function') im.clearTint();
  if (b.tier >= 3 && scene.add && scene.tweens && typeof scene.add.image === 'function') { // a short trail: a faint glow left behind every third frame, gone in a moment
    b.tr = (b.tr | 0) + 1; if (b.tr % CAMPLADDERUI.trail) return;
    const T = campLadderTone(b.tier), e = scene.add.image(b.x, b.y, 'ember').setBlendMode('ADD').setTint(T.color).setScale(0.25 + 0.08 * b.tier).setDepth(3.9).setAlpha(0.7);
    scene.tweens.add({ targets: e, alpha: 0, scale: 0.08, duration: CAMPLADDERUI.trailMs, onComplete: () => e.destroy() });
  }
}
function campLadderMuzzle(scene, e, u) { // the flash at the nose: the tier's colour, a bigger one for a higher tier
  if (!u || !scene.add || !scene.tweens) return; const T = campLadderTone(e.tier);
  const f = scene.add.image(u.x + Math.cos(u.rot) * 11, u.y + Math.sin(u.rot) * 11, 'ember').setBlendMode('ADD').setTint(T.color).setScale(0.35 + 0.18 * e.tier).setDepth(7);
  scene.tweens.add({ targets: f, alpha: 0, scale: 0.15, duration: 80, onComplete: () => f.destroy() });
}
function campLadderHit(scene, e) { // the spark where a ladder shot hit: a puff and a ring of the tier's colour
  if (scene.boom && typeof scene.boom.explode === 'function') scene.boom.explode(2 + e.tier * 2, e.x, e.y);
  if (!scene.add || !scene.tweens) return; const T = campLadderTone(e.tier);
  const f = scene.add.image(e.x, e.y, 'ember').setBlendMode('ADD').setTint(T.color).setScale(0.4 + 0.2 * e.tier).setDepth(7);
  scene.tweens.add({ targets: f, alpha: 0, scale: 0.9 + 0.3 * e.tier, duration: 180, onComplete: () => f.destroy() });
}
function campLadderUp(scene, e) { // the unlock moment: a flash, the tier's name and the jump in damage, a rising sound; skipped at a click or Enter
  const cam = scene.cameras && scene.cameras.main, T = campLadderTone(e.tier);
  if (cam && typeof cam.flash === 'function') cam.flash(CAMPLADDERUI.flashMs, (T.color >> 16) & 255, (T.color >> 8) & 255, T.color & 255);
  if (typeof sfx === 'function') sfx('ladderUp', e.tier);
  if (!scene.add || typeof scene.add.text !== 'function' || typeof uiFont !== 'function') return;
  const V = scene.hud && (scene.hud.ladder || (scene.hud.ladder = {})); if (!V) return; campLadderBannerOff(scene);
  const now = scene.time && scene.time.now != null ? scene.time.now : Date.now(), css = '#' + ('000000' + T.color.toString(16)).slice(-6), Wd = typeof W === 'number' ? W : 1280, Hd = typeof H === 'number' ? H : 720;
  const a = scene.add.text(Wd / 2, Math.round(Hd * 0.2), uiText('camp.ladder.up', { name: campLadderName(e.tier) }), uiFont(30, css, { stroke: '#02060d', strokeThickness: 5 })).setOrigin(0.5).setScrollFactor(0).setDepth(66);
  const b = scene.add.text(Wd / 2, Math.round(Hd * 0.2) + 34, uiText('camp.ladder.upsub', { dmg: (Math.round(e.step * 100) / 100), total: Math.round(e.dmg * 100) / 100 }), uiFont(16, '#ffffff', { stroke: '#02060d', strokeThickness: 3 })).setOrigin(0.5).setScrollFactor(0).setDepth(66);
  V.banner = { a, b, until: now + (+CAMP.ladder.moment || 2000), off: () => campLadderBannerOff(scene) };
  if (scene.input && typeof scene.input.once === 'function') { V.banner.click = () => campLadderBannerOff(scene); scene.input.once('pointerdown', V.banner.click); }
  if (scene.input && scene.input.keyboard && typeof scene.input.keyboard.once === 'function') { V.banner.key = () => campLadderBannerOff(scene); scene.input.keyboard.once('keydown-ENTER', V.banner.key); }
}
function campLadderBannerOff(scene) {
  const V = scene.hud && scene.hud.ladder, B = V && V.banner; if (!B) return; V.banner = null;
  if (B.a && typeof B.a.destroy === 'function') B.a.destroy(); if (B.b && typeof B.b.destroy === 'function') B.b.destroy();
  if (scene.input && B.click && typeof scene.input.off === 'function') scene.input.off('pointerdown', B.click);
  if (scene.input && scene.input.keyboard && B.key && typeof scene.input.keyboard.off === 'function') scene.input.keyboard.off('keydown-ENTER', B.key);
}
function campLadderSync(scene) {
  const C = scene && scene.camp; if (!C || !scene.add || !scene.hud || typeof scene.add.graphics !== 'function') return;
  const V = scene.hud.ladder || (scene.hud.ladder = {}), K = CAMPLADDERUI, now = scene.time && scene.time.now != null ? scene.time.now : Date.now();
  if (!V.g) { V.g = scene.add.graphics().setScrollFactor(0).setDepth(K.depth); if (typeof scene.add.text === 'function' && typeof uiFont === 'function') { const mk = ox => scene.add.text(0, 0, '', uiFont(12, '#cfe9ff', { stroke: '#02060d', strokeThickness: 3 })).setOrigin(ox, 1).setScrollFactor(0).setDepth(K.depth); V.n = mk(0); V.v = mk(1); } }
  V.g.clear(); const show = scene.mode === 'play' && !scene.mp && campLadderOn(C) && !!C.cockpit;
  if (V.n) { V.n.setVisible(show); V.v.setVisible(show); }
  if (V.banner && now >= V.banner.until) campLadderBannerOff(scene);
  if (V.banner) { const left = V.banner.until - now, al = left < 300 ? Math.max(0, left / 300) : 1; V.banner.a.setAlpha(al); V.banner.b.setAlpha(al); }
  if (!show) return;
  const N = campLadderNext(C), t = campLadderTier(C), T = campLadderTone(N.tier || t), Wd = typeof W === 'number' ? W : 1280, Hd = typeof H === 'number' ? H : 720, x = Wd - K.right - K.w, y = Hd - K.bottom;
  V.g.fillStyle(0x02060d, 0.55).fillRect(x - 1, y - 1, K.w + 2, K.h + 2); V.g.fillStyle(T.color, 0.9).fillRect(x, y, Math.round(K.w * N.frac), K.h);
  if (V.n) { V.n.setPosition(x, y - 4).setText(N.tier ? uiText('camp.ladder.next', { name: campLadderName(N.tier) }) : uiText('camp.ladder.top', { name: campLadderName(t) })); V.v.setPosition(x + K.w, y - 4).setText(N.tier ? uiText('camp.ladder.have', { have: N.have, need: N.need }) : ''); }
}
