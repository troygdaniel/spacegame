# How you flew: the won card says your shooting (19 Dec 2026, Mission 1 delights)

Troy: "even if it was repetition, I would love to be able to play it over and over."

- **What:** the run counts, for the fighter he flies, the shots fired, the shots that landed on a hostile, his kills, his longest streak (kills within 5 s of each other) and the torpedoes he shot down. The mission won card gets one more row: **Shots on target** (a percent, once he has fired 10 shots), **Best streak** (from 2), **Torpedoes shot down** (from 1). The classic card gets the same as one line.
- **Why:** two runs with the same kills read the same; there was nothing of his own flying to beat next time.
- **Not changed:** the score, the rank, the sim. The events are counted; nothing is written. A run flown from the cruiser alone adds no row.
- **Switch:** `CAMP.flags.runstats` (on), `?runstats=0`, `?juice=0`. Off: the card exactly as it was.
- **Where:** `src/camprunstats.js` (the count and the row), `src/campwonextra.js` (the won card's hook that this, the bests and the fly-again key share; `src/scrcards.js` and `src/campaignscene.js` ask it once a win), words in `content/text/scrrun.md`.
- **Test:** `node tests/camprunstats.mjs` (14).
- **Not done:** the lost card has no such row yet.
