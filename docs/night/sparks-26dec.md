# Sparks (26 Dec 2026): a try-out branch, not on main

Troy read the fight research and said: "the sparks - mending (not shooting).. the shields getting a boost or mending the ship sounds like a great idea. If you think the ship needs to show some kind of feedback that this is happening, do that. Implement them all !"

Branch `sparks`, lane `sparks`. Try it: `index.html?lab=1&preview=1&onefight=1` (the test page), or any mission while flying Hale.

## What is in it

Every change is a row of the N panel (group "cockpit", after "Fight feel in every mission"), under one master row "Sparks". Rules: `src/campsparks.js` (numbers in `CAMPSP`). Drawing and sound: `src/campsparksdraw.js` (`CAMPSPD`). Tests: `tests/campsparks.mjs`.

| Row | Flag | What it does |
|---|---|---|
| Sparks | `sparks` | the master; off is the game without any of it (`?sparks=0`) |
| Sparks: a quiet gun pulls them | `spcore` | a fighter he kills leaves 3 sparks (ace 8, big ship 6, mothership 12; anyone else's kill 1, or 2 for a big ship); they drift, fade in 6 s; they fly to him only while his gun has been quiet 0.25 s and they are within 340 px; held still while he fires. One spark: 1 part in 6 of the shield first, then 1 part in 30 of the hull, then overcharge (a quarter of the shield at most, gone in 8 s) |
| Sparks: multiplier | `spmult` | +1 per spark, 25 at most; 5 s without a spark halves it. Test page: multiplies the score. Mission: a gold "x7" chip on Hale's crew card, only above 1 |
| Sparks: the ship shows it | `spfeed` | trails, a hull ring that swells per spark, a shield flash, the bar highlight, a chime that rises with the multiplier, a ring on held sparks, the hint "LET GO TO COLLECT" (3 times a session at most) |
| Sparks: seven waves and an ace | `sparc` | test page only: waves of 5, 7, 9, 11, 13, 16, then 10 and an ace (3 times the hits); 4 s of rest; the cap of attackers goes 3, 4, 4, 5, 5, 6, 6; an end screen with score and best; Enter for one more go |
| Sparks: weaker and more | `spweak` | a raider-class fighter takes half the hits (tail 4 to 2, side 12 to 6); the cap is 2 higher; in a mission every third enemy fighter the story is not flying comes with a second one |

## Judgment calls

- A spark is taken only while the gun is quiet. Flying through one while firing does not count: that is the whole trade.
- The volley counts as firing.
- The order is shield, hull, then overcharge. Overcharge is its own small pool, because the shield code clamps the shield at its most every tick.
- Wingmen and the cruiser do not collect. Their kills leave 1 spark (2 for a big ship), so a kill he did not make is still worth a little.
- Raiders come 0.4 s apart on the test page, not the mock's 0.9 s: with half the hull a kill takes 0.6 s, and at 0.9 s the page was easier than before.
- Shot down on the test page ends the run with the end screen; Enter starts again.
- The seven waves stand aside while the drones are on (U).
- The multiplier chip sits inside Hale's crew card, so it lies on nothing else.
- In a mission the "more" is one second fighter for every third enemy fighter. The Mission 1.2 bot set that number (below).
- Missions keep their own waves and scripts. What could carry the arc there, for Troy to decide: the cap of attackers stepping up beat by beat as it does on the test page, and an ace (3 times the hits, 8 sparks) in a mission's last wave.

## Proofs

- Master off is main: the two story bots (8 seeds, all three bots) print the same bytes on this branch with sparks off as on main; five seeded 200 s flights (test page, 1.1, 1.2, level 2 with the fight feel, 1.1 without) traced tick by tick, every ship's place, hull and shield, hash the same on both trees.
- `tests/campsparks.mjs`: 46 checks (drop counts and fade, no pull while firing, pull when quiet, shield then hull then overcharge, multiplier rise and halving, the seven waves, the halved hull, the second fighters, master off).

## Test-page bot, 18 minutes each (3 seeds of 6 minutes), no wingmen, no cruiser

| | kills a minute | seconds a kill | shot down | hits taken a minute | sparks taken | hulls mended | runs won |
|---|---|---|---|---|---|---|---|
| Before sparks, careless | 17.2 | 1.9 | every 2.6 min | 7.0 | | | |
| Before sparks, careful | 15.8 | 2.0 | every 9 min | 5.3 | | | |
| Never lets go, careless | 35.7 | 0.6 | every 1.3 min | 4.9 | 0% | 0 | 0 of 14 |
| Never lets go, careful | 35.8 | 0.7 | once in 18 min | 4.0 | 0% | 0 | 7 of 8 (110 s) |
| Stops to collect, careless | 20.5 | 1.4 | every 1.3 min | 10.9 | 96% | 4.0 | 0 of 14 |
| Stops to collect, careful | 20.6 | 1.6 | never | 8.6 | 97% | 4.4 | 3 of 3 (214 s) |
| As it comes, careless | 29.3 | 0.8 | every 1.6 min | 7.7 | 57% | 2.5 | 0 of 11 |
| As it comes, careful | 30.2 | 0.8 | never | 7.4 | 56% | 3.4 | 6 of 6 (138 s) |

Best scores: never lets go 62,875; stops to collect 915,870. The score is where collecting pays: about 15 times.

The bot clears seven waves in 2 to 4 minutes because it kills 20 to 36 a minute. A person at about 10 a minute would take near 8.

## Mission bots, fight feel on

Mission 1.1, 8 seeds (careless, middling, good wins): before 0, 8, 2; with sparks 0, 8, 3. No second fighters come there: the story flies every enemy fighter.

Mission 1.2, 8 seeds:

| | careless | middling | good |
|---|---|---|---|
| Before sparks | 0 | 5 | 8 |
| Sparks, no second fighters | 0 | 8 | 8 |
| Sparks, every fourth | 0 | 6 | 2 |
| Sparks, every third (shipped) | 0 | 5 | 8 |
| Sparks, every second | 0 | 5 | 5 |
| Sparks, every one | 0 | 0 | 2 |

The mission is lost when the ship he guards dies, and it swings on one raider more or less. Every third is the number that keeps it where it was; it wants setting again by play.

## Nine-mission bot (the old levels 1 to 3), fight feel on, the bot that flies a fighter

3 seeds: every mission won 3 of 3 with sparks on. Without sparks the same, but 1.2, which it lost 3 of 3 (the miners die); with sparks it wins 3 of 3. At 8 seeds 1.2 goes from 2 of 8 to 7 of 8: the halved hull makes that mission easier, and he kills about twice as many (6 to 12). Times to win move by a few seconds either way. The bot that never flies is untouched. With sparks off the bot's whole output is main's, byte for byte.

## Undo

N panel: the row "Sparks" off, or `?sparks=0`. To remove the code: delete the two source files and their script tags, the six flags in `src/campaign.js`, the six rows in `src/camptune.js`, and the calls named `campSparks*` (each is guarded).

## Pictures

`docs/night/sparks-26dec/`: the test page (held while firing, pulled when quiet, the stream, the glow and chip, the end screen) and Mission 1 (held, the stream, the glow and chip).
