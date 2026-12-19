# Your bests are kept: a time to beat (19 Dec 2026, Mission 1 delights)

- **What:** each win keeps, for that mission, the fastest time, the most kills of his own and his best share of shots on target (runs of 30 shots or more). The won card gets a row of pills: after the first win **Time to beat 3:12**; later **Best time 2:58**, or, when this run beat it, **New best time 2:51** in green, with **Most kills yet** and **Best shooting yet** beside it when those were beaten too.
- **Why:** only the best score was kept, and only for a replay; there was no plain number to come back and beat.
- **Where it is kept:** this computer's localStorage, under the campaign's own key with `.runbest` added. Nothing leaves the page; the campaign's save, the score and the rank are not written.
- **Not kept:** a tuned run. With the run's count off (`runstats`) only the time is kept.
- **Switch:** `CAMP.flags.runbest` (on), `?runbest=0`. Off: nothing is kept, the card as it was.
- **Where:** `src/camprunbest.js`, through the won card's hook `src/campwonextra.js`; words in `content/text/scrrun.md`. **Test:** `node tests/camprunbest.mjs` (16).
