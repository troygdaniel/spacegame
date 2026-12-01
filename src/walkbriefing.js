// ---------- The walk-in scene 'briefing' (card space-game-walkin-spine; owner: 2-GEN) ----------
// A STUB: it shows the scene's name and is done after a second, so the whole walk works end to end from the first landing. 2-GEN: REPLACE the registration below with the real scene (one shape: enter(w, h), update(w, h, dt),
// skip(w, h), done(w, h), leave(w, h); the order, the skip key and the hand-over are src/walkin.js; docs/WALKIN.md). What this scene is for: The moving tactical map with the commander's voice over it, the words on screen as she talks (about 30 s, skippable). The existing walking map is src/campbriefwalk.js and src/campbriefdraw.js.
// Names and words come from content (content/text/walkin.md: walk.briefing.name; a new line of text gets its own key there or in a file of its own); no name is baked into a drawing or a line of code.
walkRegister(walkStub('briefing'));
