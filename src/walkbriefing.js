// ---------- The walk-in scene 'briefing' (card space-game-walkin-spine; owner: 2-GEN; card space-game-walkin-briefing-map) ----------
// The moving tactical map with the commander's words on screen as she talks (about 30 s; Enter or Space goes to the next beat, the last one leaves, Esc ends the walk). The scene is walkinBriefScene() of src/walkinbriefdraw.js; the beats are
// data (src/walkinbrief.js) about the mission the walk hands it, and its words are content keys (content/text/walkinbrief.md). A mission with no moving briefing is passed over at once. The stepped walk of the ready room is src/campbriefwalk.js.
walkRegister(walkinBriefScene());
