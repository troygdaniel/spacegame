# The night critic: the three night sets seen together (card space-game-night-critic-12dec; 12 Dec 2026)

Troy, going to sleep: "have fun, be creative and keep improving the spacegame". Three helpers each built a branch on the play lane's tip: the opening (`title-briefing-one-shot`), the looks (`night-looks-12dec`) and the feel (`night-feel-12dec`). They were merged with no conflict into `night-all-12dec`, and the node suites passed, but nobody had seen the three together in a real page. This card is the first player and the critic: walk it, write what is wrong, fix the worst.

- **Base:** `night-all-12dec` at `3c974b4c` (the three sets merged on the play lane's tip `acdc2c7e`). Undo anchor: the local tag `space-game-night-critic-12dec-before-night`.
- **Branch:** `night-critic-12dec`, worktree `spacegame-4-GAME-critic`. Not pushed, not merged anywhere.
- **Rule kept:** the picture and the words only. No sim number is read into a rule or written; `tools/economy-sim.mjs check` and `tools/build-content.mjs --check` pass. No new text key. The parked 2.5D view, the Long Haul and the Campaign pack format were not touched.

## How it was walked

Headless Chrome, muted, one at a time through the repo's test lock (`tests/cdp.mjs`), each run under five minutes, every picture taken twice. The look for every find below is **`CAMP_LOOKS=defaults,walkin,night`** (what a player has, the walk-in on, the night build on: the same switches a lane page has) in a 1280 by 633 window, unless a line says otherwise. The same beats were run on the base `acdc2c7e` (a detached worktree of my own) to tell what is the night's and what was already there.

Eight parts: the title, Enter on Campaign, the whole opening to the mission board; the pick of 1.1, the briefing's beats, the launch; the first minute of flight (thrust, brake, turn, slide, the Tab map); the fight of 1.1 as it comes (the walker held Hale's nose on the nearest hostile; the stick and the gun were real keys); a staged close fight; the brake and a hostile seen at six times; the lost card and Again; Esc as a real key with the real loop running.

**The clock was stepped by hand for the flight** (`game.step`), so nothing here says how it feels at the stick, and Chrome was muted: nothing was heard. The mission was ended by losing it (the transport killed by the walker); **the win was not walked.**

## What a player sees wrong, ranked

| # | What he sees | Whose | Seen or reasoned | Done |
|---|---|---|---|---|
| 1 | **The goal box at the top of mission 1.1 reads `Stay with the transport: {digitgoal}, "{rowgoal}".`** for the first 45 seconds: raw braces in the one box that says what to do. | The base (`acdc2c7e`), on every lab and lane page | Seen, on the merge and on the base | **Fixed** `c697c434` |
| 2 | **Esc while a line of the opening is being spoken does not skip**: the first press only stops the voice, a second one is needed. In the zoom and on the title one press works. | The base | Seen with a real key event and the real loop, on the merge and on the base | **Fixed** `0d26b4c8` |
| 3 | **In a fight at speed the speed dust is as bright as the shots and longer than them.** At 480 px/s about forty pale streaks cross the screen with the green and pink shots, the near-miss streak and the hit ticks: a pale streak could be any of them. | The looks and the feel together | Seen | **Fixed** `dc371ed7` (the dust fades to about a third near a hostile he can see; empty space is as it was) |
| 4 | **Again after a lost mission: `SHIELD`, `HULL` and the old key line (`Arrows fly  Space turrets ...`) stand over the launch from the stern.** | The base | Seen, on the merge and on the base | **Fixed** `081edeaf` |
| 5 | **The map's legend shows a ring beside "Docks (2)"** while the map now shows each station as its picture. | The looks (left for the morning in its log) | Seen | **Fixed** `48f1652e` (a small station: a wheel on its arm) |
| 6 | **In a window wider than 16:9 the mission board has a strip of brown wall and teal frame down each side**, and so has the briefing that plays on the same glass; on the base the sides were dark. | The opening (listed in its assumptions) | Seen (1280 by 633) | Left: taste |
| 7 | **The mission board says no key**: its foot is an empty band. A new player is not told Enter picks, the arrows choose, Esc is the title. The briefing right after it does say its keys. | The base | Seen | Left: it needs words (a content key and its voice-pack rule) |
| 8 | **The hit tick sits on the target's own bracket.** A hostile he is shooting carries the dashed bracket, the aim circle, the white flash and four mint ticks at the bracket's corners, on a ship 20 px long: the tick is hard to tell from the bracket. | The feel, on the base's target marks | Seen | Left: taste |
| 9 | **At low speed a dust mote is a round head with a short tail** (a pin, or a tadpole); at full speed it reads as light rain. | The looks | Seen | Left: taste |
| 10 | **The side jets on the small aliens cannot be seen** at the flight's zoom (0.70): a raider beside Hale, turning, showed none at six times. (The looks log says why: an alien with no row in `CAMP.size` sizes its jets from its hit circle.) Nothing had jets that should not. | The looks | Seen | Left: a row per kind is a sim-adjacent table |
| 11 | **In mission 1.1 the glint and the near miss hardly come up**: the skiffs go for the miner and the transport, and in about 15 s of fight Hale was not hit once (hull 216 of 216 throughout). | The feel, and 1.1's own script | Seen (their absence); the pieces themselves were seen by the feel helper in a staged fight | Left: nothing is wrong, it is 1.1 |
| 12 | The thin always-on line of the cruiser's orders (`1 Fly to the goal  2 With me ...`) sits on the very top edge; its top is cut in this window. | The base | Seen | Left |
| 13 | At a mission's start the radio box, the note "Flying Hale" and the place label "Luna" overlap. | The base | Seen | Left |
| 14 | After Enter in the briefing the speaker's name shows and the line is blank for about a second before it types. | The base | Seen (muted; with the voice it may be right) | Left |

**Cleared** (looked for, not found):

- **The dust or the brake flames over the opening or the launch:** none. Both are drawn only while the Campaign scene's mode is `play` and the map is shut; the opening is another scene. Seen in the frames of the opening, the launch and the lost card.
- **The kill's kick fighting the camera:** reasoned from the code, and no frame showed a jump. The kick is Phaser's own camera shake, which is not started again while one runs, so a kill and a hit on him cannot stack; the view's follow offset (`src/campmoments.js`) is not written by it.
- **The brake flames:** two white-blue cones at the nose against the drift, the main flame down to a stub. They read well. Seen at six times.
- **The opening itself:** the title, the worn cruiser, the zoom through the viewport, the talk, the one move through the briefing door to the screen, the board on the glass. Nothing wrong was seen but row 6.
- **Console errors:** none in any run. No feel piece switched itself off (`CAMPJUICE.parts` had none dead).

## The frame cost, on against off

A busy fight (16 ships, 8 of them tough hostiles on him, 9 to 22 shots in the air, Hale flying at speed and firing), 240 frames stepped by hand, the nine night switches (`brakeflames, alljets, speeddust, mapstation, hitmark, enginehum, foetell, nearmiss, killconfirm`) on against off, four times over, in headless Chrome on the Mac's GPU:

| | ms a frame (four runs) | median |
|---|---|---|
| on | 2.23, 2.11, 2.42, 2.54 | 2.42 |
| off | 2.01, 2.24, 2.46, 2.08 | 2.24 |

The two ranges overlap: **no jump**. The difference is under 0.2 ms of a 16.7 ms frame. (This is the time the page's own step takes; it does not time the GPU.)

## The raw placeholders (card space-game-goal-box-raw-placeholders)

**Real, on the base `acdc2c7e`, and now fixed.** Where: the fleet orders (`src/campfleetq.js`, on in the lab and on every lane page, `campFleetQInstall`) swap the Q list's rows for `fq1` to `fq4`. The hint `camp.hint.go` names the old row: `{digitgoal}` and `{rowgoal}`. `campKeyVar` found no row `goal` in the table, gave nothing, and `contentFill` then leaves the braces as they stand. The same would have shown in `camp.say.stray` and in the 1.2 briefing's step (`{digitdock}: {rowdock}`).

To see it on the base: open a lane page (or the lab's quick mission), start mission 1.1, and read the goal box between second 4 and second 45 while the transport draws away. On the shipped page with no lab or lane address the old rows are in the list and the line reads right, which is why no node suite saw it.

The fix: a fleet-order row may say which old row the words mean (`as: 'goal'` on the first, `as: 'dock'` on the fourth); only `campKeyVar` reads it. The box now reads `Stay with the transport: 1, "Fly to the goal".` Seen in Chrome.

## Esc in the opening

**One press now, in the talk too.** With a real key event (`Input.dispatchKeyEvent`) and the real loop running: on the title and in the zoom, Esc went to the board in one press on the merge and on the base alike. In the talk, with a line being spoken, the first Esc was taken in the capture phase by the ship-voice rule in `src/listen.js` (the first Esc only stops the voice) and never reached the scene; the second went to the board. The base behaves the same, so it was not the night's doing, and it is why the opening helper's driven Esc "did not reach the scene". A line of kind `opening` is now left to the opening's own key, which cuts its own voice.

## What was changed, and how to undo each

One commit per fix, each on files no other fix touches, so each reverts alone.

| # | Change | Commit | Files | Undo alone |
|---|---|---|---|---|
| 1 | The goal box reads `1, "Fly to the goal"`, not the braces | `c697c434` | `src/data_controls.js`, `src/campfleetq.js`, `tests/campfleetq.mjs` | `git revert c697c434` |
| 2 | Esc in a spoken line of the opening: the board in one press | `0d26b4c8` | `src/listen.js`, `tests/voiceshort.mjs` | `git revert 0d26b4c8` |
| 3 | The legend's dock sign is a small station | `48f1652e` | `src/campmappanel.js`, `tests/campmapstation.mjs` | `git revert 48f1652e`, or `?mapstation=0` (the ring is back, on the map too) |
| 4 | The dust stands back in a fight | `dc371ed7` | `src/campspeeddust.js`, `tests/campspeeddust.mjs` | `git revert dc371ed7`, or `CAMPDUST.calmA: 1` |
| 5 | Again after a lost mission launches clean | `081edeaf` | `src/campaignscene.js` (one line), `tests/campnightminors.mjs` | `git revert 081edeaf` |

**Undo all:** go back to the tag `space-game-night-critic-12dec-before-night` (the merge `3c974b4c`).

## Checked

- The node suite of each fix, and its neighbours, as it was made; then every node-only suite that reads a file this card touched (the list and the count are in the hand-in).
- `node tools/economy-sim.mjs check` (all 10 pinned lines), `node tools/build-content.mjs --check`, `node tests/voicepack.mjs` (82 checks), `node tests/hygiene.mjs`, `node --check` on every changed file.
- Each fix seen in headless Chrome after it was made: the goal box's words, one Esc in the talk, the legend's station, the dust's light in empty space (whole) and beside three raiders (0.35), the launch after a lost card with only its own three lines of text.
- No Chrome suite of the repo was run.

## For Troy to say (taste, left as they are)

1. The board on the glass in a wide window: keep the wall and the frame down each side (row 6), or let the glass fill the width?
2. The hit tick on the bracket (row 8): move the ticks outside the bracket, or leave them?
3. The dust (row 9): its density and length when cruising, and whether a mote should have a tail at all at low speed. The fight fade (fix 4) is `CAMPDUST.calm` and `calmA`.
4. The mission board's missing key line (row 7): worth a line of words?
5. The side jets on the small aliens (row 10): worth a size row per kind?
6. Everything that can only be heard: the engine hum, the brake hiss, the hit tick's scale, the kill's notes, the whoosh. Nothing was listened to and no level was changed.
