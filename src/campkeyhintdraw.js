// ---------- Campaign: the key badge, drawn (card space-game-key-hint-badges; the rule and the counts are src/campkeyhint.js) ----------
// One rounded chip with the key's cap, over the ship the key acts on, the same size on the screen at every zoom (it is scaled 1/zoom), a little above the ship's bracket. It fades with use (campKeyHintNow's alpha)
// and is hidden when nothing is due, under a card or the H page, and in a battle seen from the map. A scene that starts again makes new objects (the old ones are destroyed with it).
const CAMP_KEYHINT_DRAW = { depth: 9, font: 13, pad: 6, lift: 30, color: 0x0b1626, edge: 0x9fe9ff, text: '#e6f6ff' }; // the chip's depth (over the brackets, 8), the cap's size and room round it (px on the screen), how far above the ship's edge (px on the screen)
function campKeyHintPaint(s) {
  if (!s || !s.add || !s.camp) return;
  const K = CAMP_KEYHINT_DRAW, play = s.mode === 'play' && !s.mp && !(typeof s.hudHides === 'function' && s.hudHides()), hint = play && typeof campKeyHintNow === 'function' ? campKeyHintNow(s.camp) : null;
  let V = s.keyHint; if (V && V.g && V.g.active === false && !V.g.scene) V = s.keyHint = null; // a scene that starts again has destroyed the old layers
  if (!V) { if (!hint) return; V = s.keyHint = { g: s.add.graphics().setDepth(K.depth), t: s.add.text(0, 0, '', uiFont(K.font, K.text, { stroke: '#02060d', strokeThickness: 2 })).setOrigin(0.5).setDepth(K.depth + 1) }; }
  const g = V.g, t = V.t; g.clear();
  if (!hint || (typeof m1rocksHid === 'function' && m1rocksHid(s.camp, hint.unit))) { t.setVisible(false); return; } // (src/m1rocks.js: no chip over a ship of 1.1's ambush that is still in its rock)
  const z = s.cameras && s.cameras.main && s.cameras.main.zoom > 0 ? s.cameras.main.zoom : 1, u = hint.unit, drawn = typeof campTgtDrawn === 'function' ? campTgtDrawn(s, u) : 0;
  const half = Math.max((u.r || 20) + 10, 34 / 2 / z, drawn > 0 ? drawn / 2 + 10 : 0); // the ship's bracket's half size, in world px: the chip stands above it
  const aside = typeof campFightCalm === 'function' && campFightFlown(s.camp, u) ? 1 - campFightCalm(s, u) : 1; if (aside <= 0.01) { t.setVisible(false); return; } hint.alpha *= aside;
  const qa = typeof campQuietMarks === 'function' ? campQuietMarks(s) : 1; if (qa < 1) { if (qa <= 0.01) { t.setVisible(false); return; } hint.alpha *= qa; } // THE QUIET SCREEN (src/campquiet.js): in a fight the badge fades; 1 with it off // far out in a dogfight, and that attack is being flown already (src/campfightmarks.js)
  if (t.text !== hint.key) t.setText(hint.key);
  const w = Math.max(t.width, K.font) + K.pad * 2, h = K.font + K.pad * 2, cx = u.x, cy = u.y - half - (K.lift + h / 2) / z;
  if (typeof tidyLabelCovered === 'function' && s.tidyCover && s.cameras && s.cameras.main && typeof campCamMid === 'function' && tidyLabelCovered(s, cx, cy, campCamMid(s.cameras.main), z, w / 2, h / 2)) { t.setVisible(false); return; } // (not under the speaker's box or the radio note: src/tidy12.js)
  t.setPosition(cx, cy).setScale(1 / z).setAlpha(hint.alpha).setVisible(true);
  g.fillStyle(K.color, 0.85 * hint.alpha).fillRoundedRect(cx - w / 2 / z, cy - h / 2 / z, w / z, h / z, 5 / z);
  g.lineStyle(1.5 / z, K.edge, hint.alpha).strokeRoundedRect(cx - w / 2 / z, cy - h / 2 / z, w / z, h / z, 5 / z);
}
