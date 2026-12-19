// ---------- The won card's extra rows: one hook for the small pieces that add to it (Troy, 19 Dec 2026: "play it over and over ... whatever micro user delights") ----------
// The mission won card (src/scrcards.js scrWonModel, and the classic card of src/campaignscene.js showDebrief) is built from the score. A piece that adds a row of its own (the run's shooting:
// src/camprunstats.js; the bests: src/camprunbest.js; the key that flies it again: src/campflyagain.js) adds itself here, and the scene asks ONCE when the card is first made, so a card drawn again says
// the same and a piece that keeps something (a best) keeps it once. With no piece on, or all of them switched off, the card is exactly the card it was.
//   campWonExtraPart(p)          a piece adds itself: { id, on(): is its switch on, card(scene, sc): { rows: [card nodes], keys: [key-word nodes for the foot], lines: [plain lines for the classic card] } or null }
//   campWonExtras(scene, sc)     what the pieces add to this win: { rows, keys, lines }, or null when nothing is added. A piece that throws adds nothing (one line in the console).
const CAMPWONX = { parts: [] };
function campWonExtraPart(p) { if (!p || !p.id) return; const i = CAMPWONX.parts.findIndex(q => q.id === p.id); if (i >= 0) CAMPWONX.parts[i] = p; else CAMPWONX.parts.push(p); }
function campWonExtras(scene, sc) {
  const out = { rows: [], keys: [], lines: [] };
  CAMPWONX.parts.forEach(p => {
    try {
      if (typeof p.on === 'function' && !p.on()) return;
      const r = p.card(scene, sc); if (!r) return;
      (r.rows || []).forEach(x => { if (x) out.rows.push(x); }); (r.keys || []).forEach(x => { if (x) out.keys.push(x); }); (r.lines || []).forEach(x => { if (x) out.lines.push(x); });
    } catch (e) { try { console.error('campwonextra: the piece "' + p.id + '" added nothing: ' + (e && e.message)); } catch (e2) { /* no console */ } }
  });
  return out.rows.length || out.keys.length || out.lines.length ? out : null;
}
const campWonAddrOff = name => { try { return typeof location !== 'undefined' && !!location && new RegExp('[?&]' + name + '=(0|off|false|no)(?:&|#|$)', 'i').test(String(location.search || '')); } catch (e) { return false; } };
