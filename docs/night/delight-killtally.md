# Your kills are chalked up beside your fighter (19 Dec 2026, Mission 1 delights)

- **What:** each kill of the fighter he flies adds a stroke to a small tally beside it (four strokes and a slash for five), shown for about two seconds; the newest stroke is drawn in. It is the run's whole count. Past twenty the board starts again.
- **Why:** his kills were a number on the won card and nowhere in the flight; a count that grows in front of him is a reason to fly it again and beat it.
- **Not changed:** the sim, and no sound (the kill confirm has the notes). The `boom` event is read; nothing is written.
- **Switch:** `CAMP.flags.killtally` (on), `?killtally=0`, `?juice=0`. Off: exactly as before.
- **Where:** `src/campjuicetally.js`. **Test:** `node tests/campjuicetally.mjs` (12).
