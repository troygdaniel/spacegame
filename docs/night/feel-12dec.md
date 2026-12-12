# The night feel pass (card space-game-night-feel-12dec; 12 Dec 2026)

Troy, going to sleep: "have fun, be creative and keep improving the spacegame", a mix of feel and looks. This card is the FEEL half: flying and fighting in the Campaign should feel better in the first minute of play. Every change is small, has a switch of its own, and can be taken out alone.

- **Base:** `acdc2c7e`, the tip of the play lane's branch `9-GEN-play` (87 commits ahead of main, 8 behind, so the play lane and not main is what Troy plays). Undo anchor: the local tag `space-game-night-feel-12dec-before-night`.
- **Branch:** `night-feel-12dec`, worktree `spacegame-4-GAME-feel`. Not pushed, not merged anywhere.
- **Rule kept:** the picture and the sound only. No piece writes to the sim, reads its random numbers or adds a number to the `CAMP` table besides its own ON/OFF switch, so the fights' pinned numbers and `tools/economy-sim.mjs check` are as they were.

## What was read

`src/campaignscene.js` (the event handler: what each sim event draws and sounds), `src/campaign.js` (`campHurt`, `campBullets`, the hostiles' guns and their `nextShot` clocks), `src/campcockpit.js` and `src/campcockpitaim.js` (the flown fighter), `src/campfeel.js`, `src/campfeelfx.js`, `src/campboost.js` (flames, ribbons, puffs, the camera), `src/campmoments.js` and `src/campshieldhit.js` (the hit, the kill, the wave), `src/audio.js` (every sound the game has).

What the fight already had: sparks and a white frame on a hit, shards and a ring on a kill, a 2 px nudge of the view, a shake and a clank when he is hit, a ring that closes on a tower before its first shot, flames, ribbons and braking puffs.

## The ranked list (what would most improve the feel)

| # | Gap found in the code | Why it ranks here | Built |
|---|---|---|---|
| 1 | **His own shot landing makes no sound** and only three sparks on the far ship: in a turning fight a hit and a miss feel the same. | The gun is fired every second of a fight; a hit that answers is the largest single gain in weight. | yes: hit tick and hit mark |
| 2 | **The Campaign's flight is silent.** The Long Haul's engine hum, braking hiss and thruster hiss (`startEngine`) run only in its own scene; the Campaign has the flames and no sound under them. | Felt in the first second of play, on every press of Up and Down. | yes: engine hum and brake hiss |
| 3 | **A hostile fighter's shot is not told.** Only a tower has a tell (the closing ring); every other shot simply appears. | Being hit feels like chance; with a tell a slide (A, D) is an answer. The sim already holds each gun's clock, so the tell costs no rule. | yes: glint at the nose |
| 4 | **A shot that just misses says nothing.** A hostile shot either hits or does not exist. | A near miss is what makes a crossfire feel dangerous and a jink feel good. | yes: whoosh and streak |
| 5 | **His own kill is like any other kill.** Nothing says that one was his, and three in a row feel like one. | The kill is the fight's reward; a confirm and a streak make it his. | yes: two notes, a kick, streak pips |
| 6 | The hit he takes shakes the view the same way from every side. A shove of the view away from the shot would say where it came from. | Good, but the view's offset belongs to `src/campmoments.js` (one owner of the camera's follow offset); a second writer is a shaky change for a night. | no: left for a card |
| 7 | A short hit-stop (the sim held for two frames) on a kill. | It changes the sim's stepping, so it needs a number behind a switch and re-pinned fights; too big for small and sure. | no |
| 8 | Recoil: the gun nudging the nose or the view back a pixel a shot. | At three shots a second it would read as jitter on a 22 px ship. | no |
| 9 | A low-hull warning tone for the fighter. | Useful, but it is a warning and not a feel of flying or fighting; the HUD's bars already say it. | no |
| 10 | The lock-on volley's bolts have tones (`lockon`, `lockfire`, `lockkill`); the plain gun's pew could vary a little in pitch a shot. | Small; the hit tick (1) already gives the gun a voice when it matters. | no |

## What was built

Each piece is one file that adds itself to one hook (`src/campjuice.js`, three lines in `src/campaignscene.js`), with a switch in `CAMP.flags`, a row in the N panel's Systems group and `?juice=0` in the address to turn all five off at once. All five are ON by default: none changes a number of the sim, so no pinned test number moves. They act only for the fighter he flies (the cruiser's turrets fire by themselves), except the engine sound, which is for whichever ship he flies.

| # | Change (what he feels) | Commit | Default | N panel row (Systems) | Undo alone |
|---|---|---|---|---|---|
| 0 | The hook the five pieces hang on. Nothing changes for the player. `src/campjuice.js`, three lines in `src/campaignscene.js` | `c6df3ae4` | (no switch) | none | `git revert c6df3ae4`, after the five below |
| 1 | **Your shot lands**: each hit of Hale's gun on a hostile ticks; hits in a row climb a scale; four mint ticks snap in round the ship that was hit. `src/campjuicehit.js` | `194ae244` | ON | Hit tick and hit mark for my shots (`hitmark`) | the row OFF, or `git revert 194ae244` |
| 2 | **The engine is heard**: a hum that builds with the burn and the boost, a hiss the moment Down stops the drift, a thin hiss on a turn or a slide; Hale's fighter is pitched higher than the cruiser. `src/campjuiceengine.js` | `fd2f8fe8` | ON | Engine hum and brake hiss (`enginehum`) | the row OFF, or `git revert fd2f8fe8` |
| 3 | **A hostile about to fire at you** shows a pink glint at its nose that swells over the last 0.3 s before its gun is ready, and glows as a ready gun swings onto you. `src/campjuicetell.js` | `96076f29` | ON | Glint before a hostile fires at me (`foetell`) | the row OFF, or `git revert 96076f29` |
| 4 | **A near miss**: a hostile shot that passes within 26 px of Hale's hit circle whooshes and leaves a pale streak beside him. `src/campjuicemiss.js` | `9221a35c` | ON | Near miss whoosh and streak (`nearmiss`) | the row OFF, or `git revert 9221a35c` |
| 5 | **Your kill is confirmed**: two rising notes after the blast, a short kick of the view, ticks that fly off the wreck; kills within 5 s climb and show a row of pips (up to five). `src/campjuicekill.js` | `731780c1` | ON | Kill confirm: notes, kick and streak pips (`killconfirm`) | the row OFF, or `git revert 731780c1` |

**Undo one:** turn its row off on the N panel (Systems group), or `git revert <hash>` (each was tried alone on a copy of the tip: all five revert cleanly and the sealed content is still what a build makes). **Undo all:** `?juice=0` in the address, or go back to the tag `space-game-night-feel-12dec-before-night`. The hook commit is reverted last (the pieces need it).

## Checked

Run, on the code tip `731780c1` (this log is the one commit after it):

- **Every node-only suite of the repo**: 434 suites, 0 failed (the base `acdc2c7e` alone: 428 suites, 0 failed; the six new ones are `tests/campjuice.mjs` 12 checks, `campjuicehit` 14, `campjuiceengine` 16, `campjuicetell` 13, `campjuicemiss` 13, `campjuicekill` 12). The suites that launch Chrome were not run.
- `node tools/economy-sim.mjs check` (all 10 pinned lines), `node tools/build-content.mjs --check` (sealed), `node tests/voicepack.mjs` (82 checks), `node tests/hygiene.mjs`, `node --check` on every changed file.
- **Each of the five reverted alone** on a copy of the tip: no conflict, the content still sealed, the other pieces' suites and `tests/camptune.mjs` still pass.
- **A trial merge** of this branch with the two other branches of the night as they stood at 00:40 (`night-looks-12dec` and `title-briefing-one-shot`): no conflict with either (nothing was merged or kept).
- **One headless Chrome walk** (muted, through the repo's lock, `CAMP_LOOKS=defaults`, the lab's quick mission flying Hale): the engine loop is made on the real Web Audio and its levels move with Up and Down, a hostile with its nose on him tells, his hits leave the mark and climb the scale, his kill leaves the kill mark, a hostile shot flown past leaves a streak, no piece threw, no error on the page.

Not checked: how any of it SOUNDS (Chrome ran muted, and it is Troy's ear that counts), and no full mission was played by hand.

## Assumptions

1. **Base is the play lane's tip, not main**, because Troy plays from the play lane and its branch is ahead of main; so this branch carries the play lane's own commits and is for the play lane (or a lane link), not for main as it stands.
2. **All five ON by default.** The repo's rule for a look is ON when it changes no number; a feel he can hear is the point of the card, and each has a switch.
3. **Only for the fighter he flies** (he flies only Hale). In the cruiser her turrets fire by themselves, and a tick a turret hit would be a rattle.
4. **The engine's level** is set under the Long Haul's (0.085 at a full burn, 0.13 with boost, against 0.2) because the Campaign has voices over it. It was reasoned from the Long Haul's numbers, not listened to: Troy's ear decides. If it is too loud or a drone, the N row turns it off; the level is `CAMPJENG.out` in `src/campjuiceengine.js`.
5. **The glint tells most shots, not all**: a hostile whose gun was ready long ago and whose nose snaps onto him in one frame fires with a glint of one frame only. Measured with a raider on him for 25 s: at least 8 shots in 10 were told the frame before.
6. **No words but the five N panel rows** (shown only; the voice pack's rule for the panel's rows covers them, nothing to record).
7. `PROJECT_STATUS.md` is not changed: this is a preview lane for Troy to try, not a hand-in to the gate; the entry is for the card that lands it.

## Next (not built, for Troy to say)

- If he likes them: a card to land the five on the play lane (and main when the play lane goes there).
- Rows 6 to 10 of the list above, of which 6 (the shove away from a hit) is the best next one.
- The hit tick's scale, the kill's notes and the engine's level are numbers at the top of each file: easy to tune by ear in a minute with him.
