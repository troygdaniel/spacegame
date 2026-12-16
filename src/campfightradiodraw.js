// ---------- THE FIGHT RADIO, DRAWN (card orch-fight-radio; the calls and their rules are src/campfightradio.js) ----------
// A quick call stands at the top centre, where the characters' lines are (src/campxchatdraw.js), with the speaker's name in the same pale blue before it, but larger and with no box: it is caught with the corner of the eye, and the fight shows round it. A call and its answer stand one
// under the other, the older one fainter. The small radio mark is over the ship that speaks, as for every line of the characters. Picture only: the sound is src/campfightvoice.js.
//   campFrAlpha(age)          PURE: 0 to 1 for a call that old (ms): in at once, up, out at the end
//   campFrAir(scene, spoken, now)   what else is on the radio: 2 something is being said (a voice, a radio scene, a kept line, one of today's short calls just begun), 1 one of those is about to be, 0 clear
//   campFrShowing(scene)      are the calls on the screen now (not on a card, in the pause, or with the Tab map open)
//   campFrSync(scene)         once a frame; hides what it made when there is nothing to show
const CAMPFRDRAW = { y: 112, under: 70, row: 27, name: 12, text: 20, gap: 10, in: 90, out: 260, old: 0.55, depth: 102, short: 1600, soon: 900 }; // px: the first row's middle, from the top, and the least it is under whatever is stacked at the top centre (the goal, the radio panel); a row's height; the sizes of the type; ms: in, out; the older line's strength; ms one of today's short calls has the radio for, and how long before it is due it has it
const campFrAlpha = age => { const K = CAMPFRDRAW, S = CAMPFR.show; return age < 0 || age >= S ? 0 : Math.max(0, Math.min(1, age / K.in, (S - age) / K.out)); };
function campFrAir(s, spoken, now) {
  if (spoken || s.m1s || (s.sayR && s.sayR.wait && s.sayR.wait.length)) return 2; const K = CAMPFRDRAW, Q = s.radio && s.radio.q;
  if (s.chatUntil > 0 && s.chatUntil - now > CHATTER.show - K.short) return 2;
  return Q && Q.length && Q[0].due - now < K.soon ? 1 : 0;
}
const campFrShowing = s => campFrOn() && s.mode === 'play' && !s.mp && !(typeof s.hudHides === 'function' && s.hudHides());
function campFrSync(s) {
  if (!s || !s.hud || !s.add) return; const C = s.camp, R = s.chx && s.chx.fr, show = R && campFrShowing(s) ? campFrRows(R, C) : []; let V = s.hud.fr;
  if (!show.length) { if (V && V.on) { V.on = false; V.ship.clear(); V.rows.forEach(r => { r.n.setVisible(false); r.t.setVisible(false); }); } return; }
  const K = CAMPFRDRAW; if (!V) { const mk = () => ({ n: s.add.text(0, 0, '', uiFont(K.name, CHATXDRAW.paleCss, { fontStyle: 'bold', stroke: '#02060d', strokeThickness: 3 })).setOrigin(0, 0.5).setScrollFactor(0).setDepth(K.depth), t: s.add.text(0, 0, '', uiFont(K.text, '#ffffff', { fontStyle: '600', stroke: '#02060d', strokeThickness: 4 })).setOrigin(0, 0.5).setScrollFactor(0).setDepth(K.depth) }); V = s.hud.fr = { rows: [mk(), mk()], ship: s.add.graphics().setDepth(CHATXDRAW.depth.ship), on: false }; }
  V.on = true; const cam = s.cameras && s.cameras.main, z = cam && cam.zoom > 0 ? cam.zoom : 1; V.ship.clear();
  const top = Math.max(K.y, (typeof s.toastTop === 'function' ? +s.toastTop() || 0 : 0) + K.under);
  V.rows.forEach((r, i) => {
    const l = show[i]; if (!l) { r.n.setVisible(false); r.t.setVisible(false); return; } const newest = i === show.length - 1, a = campFrAlpha(C.t - l.t0) * (newest ? 1 : K.old), nm = String(l.name || '').toUpperCase(); if (r.n.text !== nm) r.n.setText(nm); if (r.t.text !== l.text) r.t.setText(l.text);
    const w = r.n.width + K.gap + r.t.width, x = W / 2 - w / 2, y = top + i * K.row; r.n.setPosition(x, y + 1).setAlpha(a * 0.95).setVisible(true); r.t.setPosition(x + r.n.width + K.gap, y).setAlpha(a).setVisible(true);
    if (newest) { const u = chatxSpeakerShip(C, l); if (u) chatxMarkDraw(V.ship, u.x, u.y - ((u.r || 14) + CHATXDRAW.mark.dy) / z, 1 / z, a * 0.9); }
  });
}
