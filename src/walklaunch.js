// ---------- The walk-in scene 'launch' (card space-game-walkin-spine; owner: 3-GEN) ----------
// A STUB: it shows the scene's name and is done after a second, so the whole walk works end to end from the first landing. 3-GEN: REPLACE the registration below with the real scene (one shape: enter(w, h), update(w, h, dt),
// skip(w, h), done(w, h), leave(w, h); the order, the skip key and the hand-over are src/walkin.js; docs/WALKIN.md). What this scene is for: The launch from the seat (about 12 s; w.ctx.short is true after a loss: about 5 s): canopy down, pad lights, clamps, the guided glide through the mouth of the bay, a traffic-control line, then no cut into the mission.
// Names and words come from content (content/text/walkin.md: walk.launch.name; a new line of text gets its own key there or in a file of its own); no name is baked into a drawing or a line of code.
walkRegister(walkStub('launch'));
