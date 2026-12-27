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

## Teach sparks (26 Dec, later)

Troy flew it and said: "the sparks to recharge ..its not obvious that this will happen, what can we do to educate the user? pause the screen the first time> more animated." He picked four. They are one N-panel row under the Sparks master, "Sparks: teach them (freeze, hint, words)" (`spteach`, on). No sub-switches.

Pure half: `src/campsparkteach.js` (table `CAMPST`). Picture and sound: `src/campsparkteachdraw.js`. Checks: `tests/campsparkteach.mjs` (41).

Undo: the row off, or `?teach=0`; to remove the code, `git reset --hard sparks-before-teach` on the branch (a local tag at the tip before this work).

1. **First time: freeze and point.** The first time ever in this browser that sparks of HIS kill are inside the pull's reach, 350 ms after they were thrown (so they have spread), the fight holds. The view goes 55 percent dark but for the sparks and his fighter, the sparks glow, a marching dotted arrow runs from the sparks to a ring on him, and the words say LET GO OF FIRE with the Space cap (from the controls table) and "Sparks mend your shield and hull." It ends the moment he is not holding fire (he was firing: never before 250 ms; he was not: after 600 ms), on Esc or Enter (taken, so it is not the pause), and by itself after 6 s. The engine and the pad are ducked as the pause menu ducks them. Then the sparks fly to him as ever. The hold is the scene's: it does not step the rules while the lesson is up, so the seeded rules and the bots are the same. Never: in a radio scene, under the bars, while the story has the camera or an act, while he is shot down, when the mode is not play, for a kill that is not his, or in a browser a program drives (unless the address says `?teach=1`). Knobs: `CAMPST.freeze` (delay, beat, floor, max, dim, fade), `CAMPST.big`.
2. **After that: the hint.** The Space cap and LET GO TO COLLECT, small, over the waiting sparks (not at the middle), each time sparks wait while he fires. It stops for good once he has taken a spark that had waited while he fired, from a later drop than the lesson's own. It takes the place of the old hint (three times a session), which comes back with the row off. Knobs: `CAMPST.hint`.
3. **Waiting sparks.** Always, while he fires: every spark swells and its halo beats; each spark in reach has a dotted gold line to him (more than 6 waiting: one line from their middle); out of reach: the beat only. When he lets go each line is drawn tight and bright as the spark flies. No lists are made in a frame. Knobs: `CAMPST.wait`.
4. **On collect.** Words pop over his fighter and float up for a second: +SHIELD (the overcharge too), +HULL, +CHARGE (the volley), a wingman's name with +HULL or +SHIELD, and the new multiplier (x4) when it rose. Sparks of one kind inside 450 ms are one word, so a handful shows one +SHIELD and one x4. The bar that grew is lit by the sparks' own piece (as before). Knobs: `CAMPST.pop`.

What is kept: `longhaul.sparks.teach` in the browser's localStorage, `{ froze, done }`: the lesson was given; the hint is done. Not in the save.

**To see the lesson again:** add `&teach=1` to the address (it clears both flags when the page loads), or turn the row "Sparks: teach them" off and on in the N panel, or `campSpTeachForget()` in the console.

Judgment calls:

- The freeze waits for sparks IN REACH (340 px), not just any kill: at a kill out of reach, letting go would collect nothing and the lesson would be false. It starts when he flies into reach of them.
- 350 ms after the kill, not at it: at the kill the sparks are one dot.
- A 250 ms floor when he was firing, so a tap of Space does not flash it away unread.
- "Collected without the freeze helping" is a spark that had WAITED while he fired, from a later drop. A spark he took by chance with a quiet gun does not end the hint: he has not yet shown he knows to let go.
- A lesson cut short by a scene or the pause counts as given.
- The rules now put three more words on the spark event (which spark, whether it had waited, which bar of a wingman) and a mark on a spark that waited. No rule reads them.
- The hold does not step the rules at all (as the story's own pause does), not a step of zero as the punch does: six seconds of zero steps is not proven harmless.
- The wingman's word is its name and what it truly got (+SHIELD when its hull was whole).

Proofs (on the final code): `tests/campsparkteach.mjs` 41 of 41 (starts once; ends on release, timeout, Esc and Enter; never in a scene, shot down, driven; never twice; the hint stops after the first unaided collection; the words merge; a seeded fight is the same with the row on or off, and the same flown through the lesson as without it). Master off still equals main, run again on this code: the story bots of 1.1 and 1.2 (8 seeds, three bots each) and the nine-mission bot (levels 1 to 3, 3 seeds, plain and fighter bots, fight feel on) print the same bytes here as on main; five seeded 200 s flights (test page, 1.1, 1.2, level 2 with the fight feel, 1.1 without) traced tick by tick hash the same on main and here. The same five flights with sparks ON hash the same before this work (`sparks-before-teach`) and after it: the lesson changes no rule. Every plain-node suite (638) passes; the content check, the voice pack, the economy-sim check, hygiene and the smoke list pass; content proof has its one known failure.

Unseen: all of it in a real browser. Troy was at the Mac, so no Chrome was run. The drawing was run in node against a stand-in that counts the calls (the sheet, the arrow, the words, the lifted fighter, the dots, the tight lines), so it does not throw; how it LOOKS (the dim's strength, the arrow, where the words sit, the size of the pop words) is not seen.
