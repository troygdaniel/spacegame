# Night of 25 Dec 2026: the one-fight feel test

Branch `onefight` (not on main, not pushed). Begun at `5b573f53`, tagged `onefight-before-night` (a local tag). One commit a change, `[night]` at the start of the subject. Undo any one with `git revert <hash>`; undo the whole night with `git reset --hard onefight-before-night` on this branch.

Open it: the lane link with `?lab=1&preview=1&onefight=1` at the end. Keys Y bare, I wingmen, O cruiser, U drones, B Vance's fighter; N has the group "One fight test".

## Part 1: seen on screen (headless Chrome, muted, one at a time, stepped by hand, the player's looks)

The pictures are in `docs/night/onefight-25dec/` (27 of them, 01 to 27), taken on the final code of Parts 1 to 3.

| What the pictures showed | What was done | Commit |
|---|---|---|
| The strip's two long lines ran under the target's hull bar at the foot of the screen (pictures 01 to 07 of the first pass). | The strip is short lines now: the fight; the controllers (drones only); the run (score, streak, best, last run, shot down, MENDING); the keys. No line is over 72 letters and the strip grows upward. | `56cf4ec0` |
| Camera 2 (lead) did nothing: the view stayed on him. The game's own camera frame puts its offset back after the test's. | The lead is written once more after the game's frame. On screen now: 150 px ahead of his nose; back to 0 it is dead centre again. | `56cf4ec0` |
| The mint ring on the raider that is on a wingman was hard to pick out. | The ring is 1.8 times as big and as thick. | `56cf4ec0` |
| Everything else read well: the kill's freeze and pop, the white flash of his hit, the shot-down pop on him and "Shot down. Back in.", the tether and MENDING at the cruiser, the ace's gold ring, the controllers' pips, the N panel's group (two screens of rows), Camera 0 (dead centre) and 1 (soft: 70 px off him at speed). | Nothing. | |

Seen and left as it is: with Vance's fighter OFF the corner of the screen shows the cruiser's MISSILES row where PULSES was (the game's own corner; Z is swallowed and fires nothing). No console error in any of the five walks.

The three fixes above and Part 3's polish are one commit (they are in the same two files); it reverts as one.

## Part 2: the numbers, set with a bot that flies like a person

`tools/onefight-bot.mjs` (new, plain Node): it flies with the game's own stick, sees the fight 260 ms late, has a wandering aim error, changes target at most every 0.9 s. CARELESS never breaks off. CAREFUL breaks across the raider's line when the shield is gone and goes to the cruiser under 45 percent hull. `node tools/onefight-bot.mjs` prints the table; `--set gun.hits=8` tries a number.

Every number is at the top of `src/camponefight.js` (the `CAMPOF` table). Commit `44b19992`.

| Number | Before | After | Why |
|---|---|---|---|
| `gun.hits`: his hits to kill a raider | 8 | 12 | A gun kill took 1.3 s of the bot's shooting; it takes 2.7 s now (a quarter of them under 2.0, a quarter over 4.0). |
| `hurt.shield`: enemy hits to strip his shield | 4 | 1 | His shield comes back 5 s after the last hit, so with 4 it soaked up nearly every hit. |
| `hurt.hull`: enemy hits to finish his hull | 10 | 4 | With the two below: he is shot down now and then. |
| `foe.shot`: the wait between a raider's shots (new) | 1 (the game's) | 0.35 | The raiders fired only about 19 shots a minute between them and hit 5 times. |
| `foe.bullet`: a raider's bullet speed (new) | 1 (the game's) | 1.3 | |
| `vance.perKill`: pulses back a gun kill | 2 | 1 | With 2 the rack never ran down (it sat at 9 of 10 with the bot using it freely). Troy said 2; it is one number to put back. |

The bot, 6 seeds of 4 minutes a row (24 minutes), the volley used when 4 or more pulses are in:

| Flying | Mode | A kill (median, with the volley) | Kills a minute | Shot down | Rack (median of 10) |
|---|---|---|---|---|---|
| BEFORE: careless | bare | 1.2 s | 19.8 | never in 12 min | 9 |
| careless | bare | 2.2 s | 15.0 | every 2.4 min | 4 |
| careless | cruiser | 1.6 s | 16.2 | every 6 min | 4 |
| careless | wingmen and cruiser | 1.4 s | 18.5 | every 12 min | 3 |
| careful | bare | 2.6 s | 12.8 | every 8 min | 3 |
| careful | cruiser | 1.7 s | 14.5 | never in 24 min | 4 |
| careless, gun only | bare | 2.7 s | 12.3 | every 1.8 min | (not used) |

The rules' checks in `tests/camponefight.mjs` run on the reference numbers the rules were written with (8, 4 and 10, the game's raider gun, 2); one check pins what the table ships. A change of a number is one line there.

### After the night (25 Dec, morning): the volley is 2 a kill again

Troy's number stands: `vance.perKill` is 2 again (`df3ef8ed`). What gives instead is new: `zv.hits: 3`, a pulse of the volley takes at most a third of a test raider's hull (it was close to a kill a pulse), so a wave of three costs about a rack of 10.

The bot, 24 minutes, careless and bare: using a volley now and then (when 4 or more pulses are in) the rack sits near 8 of 10 and a kill takes 2.2 s; holding Z the whole fight the rack sits near 2 of 10 and runs dry 4 times a minute. Shot down every 2.7 min careless and bare, every 8 min careful and bare, never careful with the cruiser. So the rack lasts for a player who uses it as a reward and runs out for one who leans on it.

With Vance's fighter off the corner's stock row says GUN ONLY with no pips (`7170c7e0`); it showed the cruiser's MISSILES. Not seen on screen: no Chrome was run that morning (Troy may have been playing).

### After the night: the crew cards, and three things from Troy's screenshot

- **The crew cards are small and at the top left** (`bff896aa`; switch `CAMP.flags.crewcompact`, on; N row "Crew cards small, top left"; `?crewcompact=0` is the old place): 84 px down the 720 px view (it was 176), 132 px wide (224), 56 px high (104). Not seen on screen (no Chrome: Troy was at the Mac).
- **The lab's two help lines** ran under the key hints: not drawn in the test (`d260feed`).
- **"HULL 0% ... Lost the cruiser"** was two stale readings, not the cruiser's floor: the game's line for a hostile whose leash on her ran out, and a living raider with a sliver of hull. The card now says who the raider is on, and 1%. The fuller note is in this file on branch `onefight-game`.

## Part 3: small polish (in `56cf4ec0`)

- Pulses coming back on a gun kill: a small pale-blue ring on his own fighter and rising ticks (the kill's own pop and thump, smaller and higher).
- A streak step says "Streak x2" (to x5) in the radio box, with the kill's pop and a higher thump.
- The end of a run says "Run over: 300. Best: 300." under "Shot down. Back in."; the strip shows "last run".

## Assumptions

- The strip stays where it was (foot of the screen, left); it was shortened, not moved.
- The pictures were taken with the test's state set by hand in the page (a raider put beside him, his hull set low), so each effect is in the frame. The keys Y, I, O, U, B and N were pressed for real.
- "A rack lasts a wave or so" was read as: the rack should run down in use and be rebuilt by gun kills, not stay full.

## Part 4: the fold-in, "fight feel in every mission" (branch `onefight-game`, NOT on main)

One switch: `CAMP.flags.fightfeel` (on in the table), the N panel's row "Fight feel in every mission" (group Cockpit; it takes effect at the next mission), and the address: `?fightfeel=0` off, `?fightfeel=1` on. Commits `2d918667` (the rules) and `4c4ff23b` (the view, the turrets' numbers, the status file). Undo: `git revert 4c4ff23b 2d918667`, or simply leave the branch unmerged.

While he flies a fighter in a campaign mission:

| Keeper | What it does in a mission | Number (top of `src/camponefight.js`, `CAMPOF.game`) |
|---|---|---|
| a. his gun | a raider dies in 8 of his hits, a skiff in 6, a cutter in 14 (in proportion to hull, never under 2). Leaders, gunships, brutes' bigger cousins, towers, the mothership: as they were. | `hits: 8, minHits: 2` |
| b. feel | flash and shove on his hit, smoke under half and flames under a quarter (enemy fighters only), a hurt fighter breaks off once for 4 s, the kill's freeze, pop, kick and thump, the glint before a fighter fires on him | the test's own |
| c. view | his fighter as big on screen as on the test page; no peek at an off-screen target; given back when he leaves the fighter | `camK: 2.16` |
| d. the cap | at most 4 enemy fighters at once, 6 with wingmen out. The rest wait where they arrived (still, guns silent, alive: a wave is dead only when they are dead too) and come in as others die, or when he is within 900 px, or when one is hit. Ships the story flies, boats, leaders and towers never wait. | `cap: 4, capWing: 6, near: 900` |
| e. cover | a wingman whose guard order is ON HIS FIGHTER ("With me") fights only an enemy fighter that is on him; its hit is small and never kills. A wingman on any other order is as it was. The cruiser's turrets leave an enemy fighter within 500 px of him to him, unless it hit her, a hauler or a miner in the last 6 s; then they answer at three quarters of their damage. Everything else they shoot as ever, so she can still be lost and still guards a convoy. | `his: 500, answer: 6000, turretK: 0.75` |
| f. enemy hits | a hostile shot on the fighter he flies takes at least a twelfth of his hull (the test: a fifth). He can be lost; the campaign's own spare fighters and pod rules stand. | `hurt.hull: 12` |
| g. the volley | where the campaign already gives him the volley (main already keeps it from him in Mission 1.1 and until he takes Vance's ship in 1.2: `campZvOn`, `src/m2refuse.js`), it refills from his gun kills, 2 pulses a kill, and no longer by the clock. Nothing new was needed to mark Vance's fighter. | `perKill: 2` |

Not carried: drones, the score and streak, the wingman in trouble, mend only at the cruiser, the test's keys and strip.

### The proofs

1. **Switch off is the game as it was: HOLDS.** The campaign bot's whole JSON table (9 missions, the flying bot and the sitting bot, 3 seeds) is byte for byte the same on this branch with the switch off as on the test's tip before the fold-in (`cmp`). A seeded 200 s of Mission 1 flown at the nearest hostile ends ship for ship the same (a check in `tests/camponefight.mjs`). The economy pins hold (10 of 10). A node suite that has no word of the switch flies with it off (`tests/nodegame.mjs`, the repo's way for a switch that is on in the table).
2. **The bot wins every mission with the switch on: DOES NOT HOLD as written.** See the table. With the switch on the flying bot (`ace`) wins seven missions at every seed and loses some seeds of 1.1 and 1.2. It loses some seeds of those two with the switch OFF as well (main does too, past the first three seeds). At 16 seeds level 1 is won 41 times of 48 with the switch on and 40 of 48 off: no worse, but not "every one". A player who does nothing (`idle`) loses or times out every mission, on and off.
3. **The whole node suite: HOLDS, with one caveat.** The gate's own node loop (every `tests/*.mjs` with a `// smoke:` line that does not drive Chrome): 633 run, 2 failed, both from the test's branch and not from the switch: `tests/applytuning.mjs` (the Camera row's table had no file in the tuning tool) and `tests/m1bodyguards.mjs` (a comment in `src/campaign.js` named a story character). Both are fixed and pass (`81964a9e`; on the test's branch `7557b4cb`). The caveat: the long run was on `2d918667`; after it only the turret numbers, the view, the two fixes and docs changed, and the touched suites were run again on the tip, not all 633. The Chrome suites were not run.
4. **One stepped headless Chrome boot of the game page with the switch on: HOLDS.** Title, into Mission 1, in the fighter, seven skiffs (one waits), his hit, a kill's freeze and pop, a hit on him, the stick given back (the view goes back). No console error. Pictures looked at: `docs/night/onefight-25dec/game/g1` to `g8`. What it found: a plain zoom of 1.2 is twice too close in a mission (the mission's zoom scale is another); fixed with `camK`.

### The campaign bot, switch off and on (`node tools/campaign-bot.mjs [--fightfeel] --bots ace,sitg,idle --seeds 8`)

`ace` flies Hale's fighter with a person's limits and gives the usual orders. `sitg` takes the stick and does nothing. `idle` does nothing at all. Won of 8 seeds, and the mean seconds.

| Mission | ace OFF | ace ON | his kills OFF / ON | sitg OFF | sitg ON | idle OFF and ON |
|---|---|---|---|---|---|---|
| 1.1 | 7 of 8, 306 s (1 convoy lost) | 7 of 8, 306 s (1 convoy lost) | 1 / 4 | 8 of 8 | 7 of 8 | 0 of 8 (convoy lost) |
| 1.2 | 7 of 8, 310 s (1 miners lost) | 7 of 8, 283 s (1 miners lost) | 1 / 8 | 0 of 8 | 0 of 8 | 0 of 8 (miners lost) |
| 1.3 | 8 of 8, 292 s | 8 of 8, 292 s | 1 / 13 | 8 of 8 | 8 of 8 | 0 of 8 (convoy lost) |
| 2.1 | 8 of 8, 52 s | 8 of 8, 55 s | 1 / 2 | 8 of 8 | 8 of 8 | 0 of 8 (time) |
| 2.2 | 8 of 8, 122 s | 8 of 8, 112 s | 1 / 6 | 8 of 8 | 8 of 8 | 0 of 8 (time) |
| 2.3 | 8 of 8, 110 s | 8 of 8, 102 s | 2 / 6 | 8 of 8 | 8 of 8 | 0 of 8 (time) |
| 3.1 | 8 of 8, 97 s | 8 of 8, 87 s | 0 / 5 | 8 of 8 | 8 of 8 | 0 of 8 (time) |
| 3.2 | 8 of 8, 69 s | 8 of 8, 68 s | 1 / 1 | 8 of 8 | 8 of 8 | 0 of 8 (time) |
| 3.3 | 8 of 8, 102 s | 8 of 8, 95 s | 1 / 2 | 8 of 8 | 8 of 8 | 0 of 8 (time) |

His fighter was never lost by the bot, off or on. Level 1 at 16 seeds: off 13, 11, 16 of 16; on 12, 13, 16 of 16.

How the turret rule was found: the first cut ("her turrets fire only at what hit her", as on the test page) lost the convoy of 1.1 three times in four, because in a mission her turrets are the convoy's guard. The rule now only keeps them off the fighters of his own dogfight.

The bot's game is the node default (the repo's own table for the bots), not every switch of the play page: the page's story missions and "winning takes the player" are not in these numbers.

### Landing: NOT landed

Main is untouched (`1e165ddd`, tree clean, no tag made, nothing pushed). What stopped it: proof 2 as written ("the bot wins every one of the nine missions") does not hold, with the switch on or off; and nobody has flown it. The rule was: any proof fails or unsure, do not land.

To land it later, from a clean main: `git -C <main> tag main-before-onefight`, `git -C <main> merge --no-ff onefight-game`, run the touched suites, and `git reset --hard main-before-onefight` undoes it. To try it without landing: the lane link below.

### After the night (25 Dec, morning): the weak spot again, on the final code

Missions 1.1 and 1.2, the flying bot, 16 seeds each, on the tip with the test page's morning changes merged in:

| Mission | switch OFF | switch ON |
|---|---|---|
| 1.1 | 13 of 16 (3 convoys lost) | 12 of 16 (4 convoys lost) |
| 1.2 | 11 of 16 (5 times the miners lost) | 13 of 16 (3 times the miners lost) |

25 of 32 on, 24 of 32 off. The losses have the cause main already has: in 1.1 the pirate leader's guns on the transport (154 points of the convoy's damage with the switch on, 185 off; the skiffs 2 either way), and the switch does not touch the leader. In 1.2 the miners are lost less often with the switch on. No single cause that the switch makes was found, so nothing was changed.

### After the night: the crew cards, and three things from Troy's screenshot (both branches)

- **The crew cards are small and at the top left** (`bff896aa`; switch `CAMP.flags.crewcompact`, on; N row "Crew cards small, top left"; `?crewcompact=0` is the old place). They start right under the orders row with the "Orders go to" plate between: 84 px down the 720 px view (it was 176), 132 px wide (it was 224; 164 when the mouse is near, it was 256), 56 px high (it was 104). The line of what the pilot is doing wraps to two lines; the thin shield and hull bars stay under the face; the rows with numbers are gone when grown (no room). The colour edge, the picked frame and the click are untouched. `tests/crewtabs.mjs` pins the old place with the switch off and the new one in 11 new checks. NOT SEEN ON SCREEN (no Chrome: Troy was at the Mac): the two-line wrap, the face's size and whether anything else stands in that corner in a mission are unchecked by eye.
- **The lab's two help lines** ran under the key hints at the foot: not drawn in the test (`d260feed`).
- **"HULL 0% ... Lost the cruiser" on the hostile card** was two stale readings, not the cruiser's floor (she was whole, 600 of 600, in the reproduction). "Lost the cruiser" is the game's line for a hostile whose leash on her ran out; the test sends its raiders at a fighter or at her itself, so the line was left over: the card now says who the raider is on. "0%" was a living raider with a sliver of hull (0.125 of 37.5) left by the cruiser's quarter-damage guns: it reads 1%. Both only in the test.

### The whole node suite on the final code

At `ac89e007` (this branch with the crew cards and the screenshot's fixes merged in): **633 run, 0 failed**, with node --check, the content check, the smoke list and the economy pins. The Chrome suites were not run: Troy was at the Mac.

### Not added

No extra improvements ("anything else you think") were added: the time went to the proofs.

### Assumptions (Part 4)

- "While he flies a fighter": every rule needs the stick in a fighter. In the cruiser nothing changes and nothing waits.
- The cover rule is for wingmen ordered to fly with him. A wingman escorting a convoy or attacking a named target still kills, or the convoys would be lost.
- "From Mission 2 on" is the campaign's own rule for the volley, already on main; the fold-in adds only the refill from gun kills.
- The closer view is "his fighter as big as on the test page", not the number 1.2.
- The lab without the test's address is left as it was (no fold-in there).
- The feel effects ride the switch `onefight` too (it is on): with `?juice=0` or that switch off the rules stay and the effects go.
