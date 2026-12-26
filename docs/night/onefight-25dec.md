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
