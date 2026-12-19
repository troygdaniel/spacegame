# Fly it again: one key on the won card (19 Dec 2026, Mission 1 delights)

Troy: "even if it was repetition, I would love to be able to play it over and over."

- **What:** the mission won card's foot has one more key, **Backspace: Fly it again** (the pause card's restart key). It starts the mission he just won as a replay, straight into the flight, the way the lost card's Enter starts it again: no story, no briefing (with the walk-in on, through the short launch).
- **Why:** the won card could only go on. To fly a mission again he had to go to the ready room, open the list, find it and launch it.
- **Safe:** the win is saved before the card is shown, as ever; a replay keeps the better score of the two and leaves the level where it is. Not offered on the card of a level's last mission (the level card, the refit and the pick come next).
- **Switch:** `CAMP.flags.flyagain` (on), `?flyagain=0`. Off: the card and its keys exactly as before.
- **Where:** `src/campflyagain.js`; one line in `src/campaignscene.js` (the won card's keys ask it first); the key is the key table's own `restart` key, read by its role. **Test:** `node tests/campflyagain.mjs` (11).
- **Assumed:** Backspace is free on the won card (it is the restart key and means nothing else on a card).
