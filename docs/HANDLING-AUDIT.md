# Ship handling audit

Card `space-game-ship-handling-audit` (Troy, 11 Dec 2026). Made by `node tools/handling-audit.mjs`: the numbers are read from the game tables and measured by flying each ship in plain Node, so they cannot drift from the game. Speeds are px/s, turn is rad/s, lengths are px.

## 1. Every ship you can fly: the tables

| Ship | Where | Top speed | Boost | Thrust | Turn | Hull length / hit circle |
|---|---|---|---|---|---|---|
| Wren | Long Haul (6 hulls) | 480 | 800 | 720 | 3.6 (x1 of the base 3.6) | picture only |
| Kite | Long Haul (6 hulls) | 580 | 950 | 900 | 4.5 (x1.25 of the base 3.6) | picture only |
| Ox | Long Haul (6 hulls) | 360 | 560 | 520 | 2.16 (x0.6 of the base 3.6) | picture only |
| Talon | Long Haul (6 hulls) | 520 | 880 | 880 | 4.86 (x1.35 of the base 3.6) | picture only |
| Pathfinder | Long Haul (6 hulls) | 440 | 700 | 700 | 3.6 (x1 of the base 3.6) | picture only |
| Bastion | Long Haul (6 hulls) | 300 | 480 | 480 | 1.8 (x0.5 of the base 3.6) | picture only |
| Campaign cruiser | Campaign | 210 | 329.7 | 340 | 2.2 | 92 / 23 |
| Campaign fighter he flies (a plain pilot's) | Campaign | 480 | 800 | 720 | 3.6 | 50 / 13.64 |
| Campaign wing fighter (the AI flies it) | Campaign | 430 | n/a | 520 | 4.2 | 50 / 13.64 |
| **Hale's new ship** (the escort picture, from mission 1.2 on and in the lab) | Campaign | 480 | 800 | **900** | **4.9** | picture 63.1 (x1.262 of the fighter's 50) / hit 11.87 |

"The new ship" is Hale's: the fighter that wears the escort's picture (card m1-bodyguards, 8 Dec). Before this card it had the plain fighter's numbers (thrust 720, turn 3.6) and its picture was drawn 1.45 times the fighter's length (about 72 px) over a hit circle that stayed 6: it looked bigger and flew no better than any pilot's fighter. The best of the older ships: turn 4.86 (Talon), thrust 900 (Kite).

## 2. Measured by flying (the shipped game's rules)

From rest, full thrust to 90 percent of top speed; a full turn through 180 degrees from rest; DOWN held from 400 px/s to a stop. Fluid flight is the N panel switch of card space-game-fluid-flight.

| Ship | Fluid | to 90% speed (s) | 180 turn (s) | brake stop from 400 (s) |
|---|---|---|---|---|
| Plain pilot fighter (the older ships) | off | 0.6 | 0.87 | 0.6 |
| | on | 0.75 | 0.95 | 0.75 |
| Hale's ship, BEFORE the fix (turn 3.6, thrust 720, size 1) | off | 0.6 | 0.87 | 0.6 |
| | on | 0.75 | 0.95 | 0.75 |
| Hale's ship, AFTER the fix | off | 0.47 | 0.63 | 0.6 |
| | on | 0.62 | 0.72 | 0.73 |

Fluid flight costs every fighter about a tenth of a second at the start of a thrust and of a turn (the push builds over about 0.16 s and the turn over about 0.09 s); the brake is not touched by it.

## 3. Does the Flight Lab fly like the game?

Same code, same step, same timestep: the lab (`?lab=1`) and a mission both fly the stick through `campCockpitStep` from `campStep`, and the scene calls `campStep` with the real frame time for both. The turn is the same number. **What differs is a set of extra rules that only the lab and preview pages switch on** (Troy asked for each of them on 6 and 7 Dec; `src/campeffort.js`, `src/campbuild.js`):

| Rule (lab and preview only) | Effect | N panel row |
|---|---|---|
| Thrust builds while UP is held (`CAMP.thrustBuild`) | slower to speed | Thrust build-up |
| Turn-and-burn penalty and spool (`CAMP.effort.penalty`, `spool`) | less push while turning hard | Turn thrust penalty |
| Brake halved, and weaker on big hulls (`CAMP.effort.brake`, `size`) | longer stop | Brake strength |
| Coast: the ship slows by itself after UP is let go (`CAMP.coast`) | no endless drift (the shipped game still drifts) | Coast |
| Turning grips the drift (`CAMP.grip`) | turns bleed a little speed | Turn pull, Turn bleed |

| | to 90% speed (s) | 180 turn (s) | brake stop from 400 (s) | speed 30 s after letting go, from 400 |
|---|---|---|---|---|
| The game (a mission as shipped, plain fighter) | 0.6 | 0.87 | 0.6 | 296 |
| The lab, its extra rules ON (Hale's ship after the fix) | 1.08 | 0.63 | 1.22 | 0 |
| The lab, its extra rules OFF (effort 0) | 0.47 | 0.63 | 0.6 | 296 |

So the lab is NOT the game by design: with its rules on, even the quicker Hale ship takes about twice as long to reach speed as the plain fighter of the game and about twice as long to stop, and it slows by itself (speed 0 after 30 s). With the rules off (`CAMP.effort.on = 0`) it flies the same step as the game (tests/camphandling.mjs proves the two paths give the same numbers on a plain fighter). The lab rules are what Troy asked for; nothing was changed in them. They are the reason the lab ship feels less nimble than the older ones did.

## 4. Which lab rules belong in the shipped game (a recommendation; nothing in the shipped rules was changed)

| Rule | In the lab now | Shipped game now | Recommendation | Why |
|---|---|---|---|---|
| Coast (slow down after UP is let go) | keep 0.55 a second | endless drift (loses 1 percent a second) | **Ship it** | It is Troy's own rule for every ship ("ships slow down after thrust is released"); the shipped game is the one that breaks it. |
| Turning grips the drift | pull 1.2, bleed 0.25 | none | **Ship it** | The nose and the path stay together, so a turn feels like a turn and not a slide; it costs no top speed, and it does not slow the push. Easy to switch off in the N panel. |
| Thrust build-up | 1.6 s from a 20 percent start | none | **Ship it shorter (0.6 to 0.8 s)** | Troy asked for it (7 Dec: UP should build speed), but at 1.6 s it doubles the time to speed and is the main reason the lab ship feels less nimble. Tune before shipping. |
| Turn-and-burn penalty | up to 40 percent less push while turning | none | **Keep in the lab** (or ship at 0.2) | It makes every turn a loss of push, which fights the "at least as nimble" ask; Hale's ship already turns faster. |
| Half brake (and weaker on big hulls) | 0.5, size 0.5 | full brake (stop from top in 0.75 s) | **Keep in the lab** | It contradicts the 5 Dec ask "make the braking work faster", and Fluid flight DOWN now also backs up; Troy should pick one. |

The recommendation is the list for ORCH and Troy to decide; shipping any of them is one flag or number each (`CAMP.effort.on`, `CAMP.coast.on`, `CAMP.thrustBuild.time`, `CAMP.grip`) and a new card.
