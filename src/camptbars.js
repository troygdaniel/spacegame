// ---------- Campaign: the TARGET'S BARS under mine (card space-game-target-bars-under-mine; Troy, 5 Dec 2026: "the target that i selected.. have that shield/hull underneath the shield/hull of the fighter") ----------
// His own shield and hull bars sit at the bottom centre (src/camphealth.js, for the craft he flies). The target he has picked (an enemy, or a friendly ship or outpost: the one the top right panel shows, campTdispHeld, and the auto target of a flown
// fighter) gets a second, smaller pair (0.7 of his) right under his, centred the same way, named with its kind: hostile hulls in the hostile mark colour (pink with the look on), friendly the health colour. A target with no hull of its own (an outpost) shows its name and the words "no hull";
// nothing picked, or the target gone, and nothing is drawn (no empty frame). The top right panel is as it was. Drawing only: nothing here is read by the sim; the same bar code (campHealthBars) as his own, so the look is one family.
// Switches (N panel): 'Target bars (lab)' CAMP.flags.labbars (ON: the Flight Lab) and 'Target bars' CAMP.flags.targetbars (OFF until Troy says yes: every battle); the health bars switch (CAMP.flags.healthbars) must be on too.
//   campTBarsOn(C)       are the bars wanted in this battle?     campTBarsSubject(C)   the unit (or post) to show, or null
//   campTBarsGeom(size)  PURE: the block in screen px under his own: { x, y, w, h, barH, gap, nameH }     campTBarsLabel(u)   its name and kind
//   campTBarsSync(scene) once a frame
const CAMPTBARS = { k: 0.7, under: 3, nameHostile: '#ffb0a4', nameFriend: '#cfe9ff' };
const campTBarsHostile = () => typeof slookTorpTone === 'function' && typeof SLOOKFX === 'object' ? slookTorpTone(SLOOKFX.torp.red) : null; // a hostile's hull bar is the game's hostile mark colour: the look's pink while the look is on, the torpedo red as it was before (never a red of its own)
const campTBarsOn = C => !!C && campHealthBarsOn() && (campFlag('targetbars') || (!!C.lab && !C.school && campFlag('labbars'))); // (not in First Flight, src/campschool.js: its key strip is where the block is, and the Hostiles panel shows the drone's hull)
function campTBarsSubject(C) { // the held target (an enemy or a friendly) or the flown fighter's auto target; a post has no unit
  const h = typeof campTdispHeld === 'function' ? campTdispHeld(C) : null; if (!h) return null;
  if (h.post) return { u: null, post: h.post, side: 'friend' };
  const u = h.unit; return u && u.hp > 0 && !u.gone && !u.docked ? { u, side: h.kind === 'hostile' ? 'hostile' : 'friend' } : null;
}
function campTBarsGeom(size) { // under his block: 0.7 of its size, the same centre, a few px below its foot
  const m = campHealthGeom(size), t = campHealthGeom(size * CAMPTBARS.k); return { x: t.x, y: m.y + m.h + CAMPTBARS.under, w: t.w, h: t.h, barH: t.barH, gap: t.gap, nameH: t.nameH };
}
function campTBarsLabel(u, post) { // the name, and the kind in brackets when the name does not already say it
  const name = post ? String(post.name || '') : (typeof campTdispName === 'function' ? campTdispName(u) : String(u.kind || '')); if (post) return name;
  const cr = typeof campHealthCruiserName === 'function' ? campHealthCruiserName(u) : ''; if (cr) return cr; // the cruiser is "Cruiser", as over her own bars (src/camphealth.js)
  const k = uiText('camp.nav.k.' + (u.kind || '')), kind = k.indexOf('camp.nav.k.') === 0 ? String(u.kind || '') : k;
  return !kind || name.toLowerCase().indexOf(kind.toLowerCase()) >= 0 ? name : name + ' (' + kind.toLowerCase() + ')';
}
function campTBarsSync(scene) {
  const C = scene && scene.camp, cam = scene && scene.cameras && scene.cameras.main; if (!C || !cam || !scene.add || !scene.hud || typeof scene.add.graphics !== 'function') return;
  const K = CAMPHEALTH, V = scene.hud.tbars || (scene.hud.tbars = { g: scene.add.graphics().setScrollFactor(0).setDepth(K.depth), tx: null, none: null, M: {} });
  V.g.clear();
  const mk = (ox, px) => typeof scene.add.text === 'function' && typeof uiFont === 'function' ? scene.add.text(0, 0, '', uiFont(px, '#ffffff', { stroke: '#02060d', strokeThickness: 3 })).setOrigin(ox, 1).setScrollFactor(0).setDepth(K.depth) : null;
  if (!V.tx) V.tx = { n: mk(0, 11), v: mk(1, 11) };
  const hide = () => { if (V.tx.n) V.tx.n.setVisible(false); if (V.tx.v) V.tx.v.setVisible(false); };
  const mine = typeof campHeadUnit === 'function' ? campHeadUnit(C) : null, size = campHealthSize();
  if (scene.mode !== 'play' || scene.mp || !campTBarsOn(C) || !mine || !campHealthRows(C, mine) || (typeof campTdispOn === 'function' && !campTdispOn(scene))) { hide(); return; }
  const sub = campTBarsSubject(C); if (!sub) { hide(); return; }
  const G = campTBarsGeom(size), now = scene.time && scene.time.now != null ? scene.time.now : Date.now(), host = sub.side === 'hostile';
  if (sub.u) {
    const rows = campHealthRows(C, sub.u); if (!rows) { hide(); return; }
    rows.name = campTBarsLabel(sub.u);
    if (V.tx.n && typeof V.tx.n.setColor === 'function') { V.tx.n.setColor(host ? CAMPTBARS.nameHostile : CAMPTBARS.nameFriend); }
    campHealthBars(V.g, V.tx, G, rows, campHealthDrops(V.M, sub.u.id, rows, now), now, host ? campTBarsHostile() : null);
  } else { // an outpost: its name and that it has no hull
    V.M.id = null; if (V.tx.n) V.tx.n.setText(campTBarsLabel(null, sub.post)).setColor(CAMPTBARS.nameFriend).setPosition(G.x, G.y + G.nameH - 2).setVisible(true); if (V.tx.v) V.tx.v.setText(uiText('camp.tbars.none')).setPosition(G.x + G.w, G.y + G.nameH - 2).setVisible(true);
  }
}
