// ---------- HALE'S OWN LOOK: the fighter you fly is told from Pim and Noor at a glance (Troy, 22 Dec 2026: "i cant tell the differnce between my shp and the escort ... red or white would be good") ----------
// Picture only. ?hale=white (the default here), ?hale=red, ?hale=0 for the ship as it was.
//   red     the flown fighter's picture is tinted red (his squad's colour)
//   white   a second copy of his picture is added over it (blend ADD), so the hull goes bright white, with no ring
const CAMPHALELOOK = { red: 0xff5a5a, whiteA: 0.75, pim: 0xffc21a }; // pim: Pim's fighter is a strong gold (his squad is yellow), so he is told from Hale and Noor (Troy, 22 Dec 2026: "make pims color more obvious.. and make hale white"); ?pim=0 for none
function campHaleLookMode() { try { const m = /[?&]hale=([a-z0-9]+)/i.exec(String(location.search || '')); const v = m ? m[1].toLowerCase() : 'white'; return v === 'red' ? 'red' : (v === '0' || v === 'off') ? '' : 'white'; } catch (e) { return ''; } }
campJuicePart({
  id: 'halelook', flag: 'halelook',
  frame(s) {
    const C = s.camp, mode0 = campHaleLookMode(), mode = typeof paintShipsNoWhite === 'function' && paintShipsNoWhite(mode0) ? '' : mode0; if (!C || !s.sp) return; // (painted ships on: the ship he flies shows Hale's own blue paint, as in the cutscenes; ?hale=white by name still repaints it: src/paintships.js)
    const u = (C.ships || []).find(x => x && x.cockpit && x.kind === 'fighter' && x.hp > 0), sp0 = u ? s.sp[u.id] : null, sp = sp0 && typeof sp0.setTint === 'function' && typeof sp0.clearTint === 'function' ? sp0 : null; // (a stand-in scene's picture has no tint: left alone)
    if (!/[?&]pim=(0|off)/i.test(String(location.search || '')) && typeof campNumSquad === 'function') { const psq = campNumSquad('pim'); (C.ships || []).forEach(x => { if (x && x.kind === 'fighter' && x.team === 'earth' && x.squad === psq && !x.cockpit && s.sp[x.id] && typeof s.sp[x.id].setTint === 'function' && s.sp[x.id]._ps !== true) s.sp[x.id].setTint(CAMPHALELOOK.pim); }); }
    let G = s._haleGlow; if (G && (!G.scene || !G.active)) G = s._haleGlow = null;
    if (s._haleWas && s._haleWas !== sp && s._haleWas.scene) s._haleWas.clearTint();
    s._haleWas = sp || null;
    if (!sp || !sp.visible || !mode || s.mode !== 'play') { if (G) G.setVisible(false); return; }
    if (mode === 'red') { sp.setTint(CAMPHALELOOK.red); if (G) G.setVisible(false); return; }
    sp.clearTint();
    if (!G) G = s._haleGlow = s.add.image(sp.x, sp.y, sp.texture.key).setBlendMode(Phaser.BlendModes.ADD);
    if (G.texture.key !== sp.texture.key) G.setTexture(sp.texture.key);
    G.setVisible(true).setPosition(sp.x, sp.y).setRotation(sp.rotation).setScale(sp.scaleX, sp.scaleY).setOrigin(sp.originX, sp.originY).setDepth(sp.depth + 0.01).setAlpha(CAMPHALELOOK.whiteA * sp.alpha);
  }
});
