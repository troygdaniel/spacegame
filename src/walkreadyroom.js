// ---------- The walk-in scene 'readyroom' (card space-game-walkin-ready-room; owner 1-GEN; the shape is src/walkin.js, docs/WALKIN.md) ----------
// The ready room as a PLACE you linger in (Troy, 1 Dec 2026). The walk opens the game's own ready room (src/camphubscene.js, the scene 'CampHub') over its host, with d.walk: the room keeps every row it had (Missions,
// Refit, Rank, the next-mission card) and, because the walk opened it, it is drawn as a place (src/walkinroomdraw.js): the pilots stand in the hall with their names, one says a line as you come in (after a win the
// line reacts to how it went: ctx.reaction, the landing's), the mission board is on the wall, and the briefing door is in the right wall with its key under it.
// Enter on the card (or L, or Space) slides the door open and the walk goes on to the briefing; a mission picked on the Missions grid is the one the walk flies. Nothing times out: the scene is done only when the
// player chooses the door. While the room is up it takes the keys (the walk's own Enter would end the scene before the door, and its Esc would fly out of an open Refit page): Esc is the room's, as its chip says
// (it closes a page, or leaves for the Title, and the walk with it).
const WALKROOM = { key: 'CampHub' };

function walkRoomHub(h) { const sc = h && h.scene; try { return sc && sc.scene && typeof sc.scene.get === 'function' ? sc.scene.get(WALKROOM.key) : null; } catch (e) { return null; } }
// the keys while the room is up: the room's own scene has them all; the walk adds Space (and the keypad's Enter) as the door's key, as every walk scene has
function walkRoomKey(h, e) {
  if (!e || e.repeat || (e.code !== 'Space' && e.code !== 'NumpadEnter')) return false;
  const hub = walkRoomHub(h); if (!hub || typeof wroomOf !== 'function' || !wroomOf(hub) || hub.leaving) return false;
  if ((hub.hub && hub.hub.open) || (typeof hub.modalUp === 'function' && hub.modalUp())) return false; // a page is open in front of the room: the key is that page's
  return typeof hub.walkOut === 'function' ? hub.walkOut() : wroomDoor(hub, () => wroomChose(hub)); // (the room's own way out: a mission with no moving briefing shows the room's briefing first, src/camphubscene.js walkOut)
}

walkRegister({
  id: 'readyroom',
  enter(w, h) {
    const sc = h && h.scene; w.room = { chose: false, pick: null, next: w.steps ? w.steps[w.i + 1] || null : null }; // (next: the walk's scene after the room; the room's way out asks, src/readyroomlook.js)
    if (!sc || !sc.scene || typeof sc.scene.launch !== 'function') { w.room.stub = true; walkStub('readyroom').enter(w, h); return; } // a host with no Phaser behind it (a plain test): there is no room to open, so the stub's way (its name, a second)
    w.room.keys = Object.prototype.hasOwnProperty.call(sc, 'onKey') ? sc.onKey : null; w.room.took = true;
    sc.onKey = e => { walkRoomKey(h, e); }; // the room takes the keys while it is up (the host's listener calls this.onKey)
    sc.scene.launch(WALKROOM.key, {
      walk: w.room, last: w.ctx && w.ctx.reaction ? w.ctx.reaction : null,
      onLeave: hub => { sc.leaving = true; go(hub, 'Title'); if (sc.scene && typeof sc.scene.stop === 'function') sc.scene.stop(); } // Esc in the room: the Title, and the walk is over (nothing flies)
    });
    if (typeof sc.scene.bringToTop === 'function') sc.scene.bringToTop(WALKROOM.key); // drawn over the host (the host's black ground would cover a scene under it)
    if (sc.hint && typeof sc.hint.setVisible === 'function') sc.hint.setVisible(false); // the host's skip hint is not the room's: the room has its own key under the door
  },
  update() {},
  skip(w) { return w.room && w.room.stub ? null : 'stay'; }, // the room has the keys while it is up, so a skip that reaches here does not leave it before its door opens; the stub's way ends at once
  done(w) { return !!(w.room && (w.room.chose || (w.room.stub && w.t >= WALKIN.stubMs))); },
  leave(w, h) {
    const sc = h && h.scene, R = w.room || {};
    if (sc && sc.hint && typeof sc.hint.setVisible === 'function') sc.hint.setVisible(true);
    if (sc && R.took) { if (R.keys) sc.onKey = R.keys; else delete sc.onKey; R.took = false; } // the host's keys are its own again
    if (R.pick && w.ctx) { w.ctx.level = R.pick.level; w.ctx.mission = R.pick.mission; w.ctx.replay = R.pick.replay === true; } // the mission chosen in the room is the one the walk flies
    if (sc && sc.scene && typeof sc.scene.isActive === 'function' && sc.scene.isActive(WALKROOM.key)) sc.scene.stop(WALKROOM.key);
  }
});
