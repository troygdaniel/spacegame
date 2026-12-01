// ---------- The walk-in scene 'landing' (card space-game-walkin-spine; owner: 5-GEN) ----------
// A STUB: it shows the scene's name and is done after a second, so the whole walk works end to end from the first landing. 5-GEN: REPLACE the registration below with the real scene (one shape: enter(w, h), update(w, h, dt),
// skip(w, h), done(w, h), leave(w, h); the order, the skip key and the hand-over are src/walkin.js; docs/WALKIN.md). What this scene is for: After a win: a short landing (about 10 s) with the Elite-Dangerous-like docking feel, then the ready room. 5-GEN also owns the quick Retry after a loss (the launch scene's short form, w.ctx.short).
// Names and words come from content (content/text/walkin.md: walk.landing.name; a new line of text gets its own key there or in a file of its own); no name is baked into a drawing or a line of code.
walkRegister(walkStub('landing'));
