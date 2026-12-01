// ---------- The walk-in scene 'readyroom' (card space-game-walkin-spine; owner: 1-GEN) ----------
// A STUB: it shows the scene's name and is done after a second, so the whole walk works end to end from the first landing. 1-GEN: REPLACE the registration below with the real scene (one shape: enter(w, h), update(w, h, dt),
// skip(w, h), done(w, h), leave(w, h); the order, the skip key and the hand-over are src/walkin.js; docs/WALKIN.md). What this scene is for: The ready room as a PLACE: the pilots are there, one says a line (ctx.reaction after a win), the mission board is on the wall; the scene is done only when the player chooses the briefing (it stays until then).
// Names and words come from content (content/text/walkin.md: walk.readyroom.name; a new line of text gets its own key there or in a file of its own); no name is baked into a drawing or a line of code.
walkRegister(walkStub('readyroom'));
