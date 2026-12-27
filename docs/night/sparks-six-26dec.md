# The six, on the sparks branch (26 Dec 2026)

Troy read the six proposals and said "These changes look good. Implement them." They are on the try-out branch `sparks` only, NOT on main. Each is its own N-panel row under the master row "Sparks"; all are on here. With the master off the game is main's.

Undo all six: `git reset --hard sparks-before-six` on the branch (a local tag at the tip before this work).

Rules: `src/campsix.js` (table `CAMPSX`). Drawing and sound: `src/campsixdraw.js` (table `CAMPSXD`). Checks: `tests/campsix.mjs` (42).

## What each does now

1. **Sparks you can spend** (row "Sparks charge the big shot", flag `spbank`). No key. A spark mends him when he is hurt; when his shield and hull are whole it puts half a pulse into the Z volley instead; when the volley is full too it overcharges the shield as before. The volley's own Z key cap turns gold with the word CHARGING and the meter fills in gold. In a mission there is no volley before Vance's ship (the ambush of 1.2), so nothing is shown and nothing is banked. Knob: `CAMPSX.bank.pulse` (0.5).
2. **Enemies with jobs** (row "Leaders and bombers", `sproles`).
   - Leader: gold trim, a crest and the tag LEADER, hit circle 1.3 times, three times the hits (18 from the side, 6 up the tail), 6 sparks. When he kills it the rest of its wing breaks away for 2.5 s without shooting. On the test page, while it lives its wing waits 0.7 as long between shots. Test page: one in each wave from wave 3 on, the fourth raider in. Mission: one in a wave of four or more fighters the story is not flying.
   - Bomber: pods, a band and the tag BOMBER, a thin line to its prey. It never goes for Hale. Speed 0.6 and turn 0.7 of a raider's, half as tough again from behind. Test page: waves 4 and 6, only while the cruiser is in the fight; four times the hits, three of the cruiser's hit counts a shot. Mission: goes for the ship its wave was sent at, else the cruiser while she can be hurt; one alive at most, 45 s between two; twice a raider's hits and shot.
   - Knobs: `CAMPSX.lead` (tough, scatter, drive, gameDrive, at, min), `CAMPSX.bomb` (tough, dmgK, gameTough, gameDmgK, gap, min, waves).
3. **The build, inside missions** (row "Missions build to an ace", `spbuild`). The cap of enemy fighters at once is one more for each wave row of the mission that has started after the first, two more at most. A mission with fewer than two wave rows steps by the clock (one per 60 s of fight). The mission's last wave row that brings fighters gets one ace among those the story is not flying: three times the hits, 8 sparks. No script was changed. Knobs: `CAMPSX.build.most` (2), `CAMPSX.build.ms`.
4. **The near miss** (row "A near miss counts", `spgraze`). An enemy shot that passes within 34 px outside his hit circle and does not hit raises the multiplier by 0.25, puts the 5 s run-down clock back by 1 s (never past now), one at most each 250 ms. A thin gold arc where it passed and a soft tick. It does not mend. Knobs: `CAMPSX.graze`.
5. **More punch** (rows "Punch on a kill", `sppunch`, and "Screen shake", `spshake`). On his kill the fight holds for 45 ms (raider), 55 (leader, ace), 60 (bomber, big ship); the camera shakes by size; the final hit has a deeper thump; his gun kick is 2.5 times. The hold is in the scene only (it scales the step the scene gives the rules), so the seeded rules and the bots are the same with it on or off (check F). There was no shake setting, so the row "Screen shake" was added to the N panel; the browser's reduced-motion setting also stops it.
6. **Sparks for the wing** (row "Sparks mend a wingman", `spwing`). A spark he collects within 220 px of a wingman in trouble mends the wingman: a fifteenth of the hull, then a sixth of the shield. A stream of gold dots, a ring on the wingman, and his crew card's bar lights. Knobs: `CAMPSX.wing`.

## Judgment calls

- Item 1 is automatic, not a held key: every free letter is taken or collides, and "mend when hurt, charge when whole" rewards clean flying with no new control.
- Tie rule, item 6: a wingman in mayday near him comes first; then Hale's own shield and hull; then a wingman under half hull; then the volley; then the overcharge.
- Test page with no cruiser: the bomber is skipped (a plain raider).
- The leader is the fourth raider of its wave, not the first, and its scatter is 2.5 s, not 4.5: with the first numbers the test page got easier (hits taken a minute 4.9 to 1.6).
- The leader hurrying its wing is the test page's only. In a mission it took the good bot of Mission 1.2 from 4 of 8 to 1 of 8.
- The mission bomber is lighter than the test page's (2 and 2 against 4 and 3).
- Missions 4 and 5 have no wave rows and a cruiser the story holds: nobody is promoted, no bomber. The cap can step by the clock only.
- A mission with no fighters the story leaves alone: no leader, no ace; the cap step and the near miss still apply.
- The graze needs the multiplier row on.

## Numbers

Master off equals main: the two story bots (1.1 and 1.2, 8 seeds, three bots) and the nine-mission bot (levels 1 to 3, 3 seeds, plain and fighter bots) print the same bytes on this branch as on main (re-run on the final code). Five seeded 200 s flights (test page, 1.1, 1.2, level 2 with the fight feel, 1.1 without) traced tick by tick hash the same on main and here. `tests/campsix.mjs` section A: with the master off the six flags do nothing in seeded flights.

Test page bot, 18 minutes a row, before (tag `sparks-before-six`) to after:

| bot | kills a minute | shot down every | hits taken a minute | runs won | best score |
|---|---|---|---|---|---|
| bare, careless, never lets go | 35.7 to 33.4 | 1.3 to 2 min | 4.9 to 3.7 | 0 of 14 to 0 of 9 | 52,150 to 57,487 |
| bare, careful, never lets go | 35.8 to 33.8 | 18 min to never | 4.0 to 2.9 | 7 of 8 to 6 of 6 | 62,875 to 70,962 |
| bare, careless, collects | 20.5 to 20.2 | 1.3 to 1 min | 10.9 to 11.2 | 0 of 14 to 0 of 18 | 517,570 to 849,627 |
| bare, careful, collects | 20.6 to 19.3 | never to once | 8.6 to 7.1 | 3 of 3 to 3 of 4 | 915,870 to 894,820 |
| cruiser and wing, careless | 31.2 to 27.5 | 4.5 to 9 min | 4.1 to 3.7 | 4 of 8 to 5 of 7 | 887,800 to 976,647 |
| cruiser and wing, careful | 30.7 to 27.5 | never to never | 3.3 to 2.3 | 6 of 6 to 6 of 6 | 850,380 to 878,220 |

With cruiser and wing: she is in the fight 58 to 57 percent of the time, pulls out 7.8 times in 10 minutes before and after, her lowest hull 44 to 30 percent (the floor; the pull-out rule holds with bombers on her). 13 to 14 bombers and 10 to 12 wing sparks in 18 minutes; about 5 near misses a minute (10 for the collector); 75 to 87 pulses from sparks for the collector.

Story bots, 8 seeds, the six off to on (sparks on in both):

| mission | careless | middling | good |
|---|---|---|---|
| 1.1 | 0 to 0 | 8 to 8 | 3 to 3 |
| 1.2 | 0 to 0 | 5 to 5 | 8 to 4 |

Nine-mission bot, 3 seeds, the six off to on: every mission is still won 3 of 3 by both bots, except 1.1 (plain 2 of 3 both ways; fighter bot 3 to 2). Level 1 with the fighter bot at 8 seeds: 1.1 7 to 6, 1.2 7 to 8, 1.3 8 to 8. The fighter bot met, over 3 seeds: 1.1 2 leaders 7 bombers 3 aces; 1.2 12, 12, 3; 1.3 15, 9, 3; 2.1 3, 3, 3; 2.2 9, 6, 3; 2.3 9, 3, 3; 3.1 6, 3, 0; 3.2 0, 3, 0; 3.3 0, 3, 0.

Net: the test page is about even (fewer kills a minute, a little fewer hits taken by the bot that never lets go, more for the careless collector). Missions are harder mainly in 1.2 for the story's good bot (8 to 4 of 8); by wins the others are level. The bots do not shoot a bomber from behind or pick the leader first, and the nine-mission bot never banked a volley (banked 0), so the easing side of items 1 and 6 is hardly in these numbers.

## Seen and unseen

Seen once in headless Chrome on the test page, staged (pictures in `docs/night/sparks-six-26dec/`): the leader's gold trim and tag; the bomber's pods, tag, line to the cruiser and the line "Bomber inbound. It wants the big ship."; the gold arc of a near miss; the gold Z cap and CHARGING by the volley meter (small, bottom right); the ring on the wingman and his card's bar lit. No console errors.

Unseen: the hold and the shake in motion, the gun kick, the sounds (tick, deeper thump), the stream's dots in motion (faint in the still), anything of the six inside a mission in Chrome, the Screen shake row in the N panel.

Unsure: the nine-mission bot never banked a volley; whether a player banks much in missions is not measured.

## Checks on the final code

Every plain-node suite (637) passes; content check, voice pack, economy-sim check, hygiene and the smoke list pass; content proof has its one known failure.

## For Troy before main

- Mission 1.2 is the one that got clearly harder (the story's good bot 8 to 4 of 8). Keep, or ease the mission bomber (`CAMPSX.bomb.min = 99` turns mission bombers off: 7 of 8).
- The leader hurries its wing on the test page only. Say if missions should have it too (it made 1.2 close to unwinnable for the bot).
- Item 1 has no key. Say if a held key to bank is still wanted.
