# One-fight test, night of 25 to 26 Dec 2026: ON HIS TAIL

Troy: "the fighting is better.. but still not engaging. make mocks and implement one overnight." The pick built here: ON HIS TAIL. Test page only (branch `onefight`). Not in the missions, not on main, nothing pushed.

Open: the `onefight` lane, `index.html?lab=1&preview=1&onefight=1`. Key T puts the rule off and on; the N panel's "On his tail" is the same switch (`CAMP.flags.oftail`, on).

## What it is

1. **Where a shot lands matters.** Up a raider's tail (60 degrees either side of dead astern) a hit does 3 times: 4 hits kill. From the side 12, as before. Head-on (50 degrees either side of its nose) it glances, 0.4: 30 hits. A tail hit flashes bigger, in gold, and rings a fifth higher. A glance flashes small, rings an octave lower and shows the word "glance".
2. **They protect their tails.** A raider he is behind (inside 520 px) runs straight for 0.8 s, then breaks hard: a shove sideways and a turn. The ace gives him 0.4 s and breaks harder. It will not break again for 1.6 s (the ace 1 s). The 0.8 s is new on purpose: without it the game's raider turned to face him at once and the bot never held a tail longer than 0.3 s.
3. **He can see it.** Two gold lines down the edges of the raider's rear arc and a swelling gold ring, while he is in the arc inside 600 px.
4. **The same against him.** A raider's shot from behind him takes twice as much, head-on 0.6. A raider that sits behind him, nose on him, for 0.45 s brings up ON YOUR TAIL (amber, with the screen's edge pulsing and an arc behind his fighter on the raider's side). Every 5 s the nearest raider flies for a spot 300 px behind him and from there runs in at its top speed, shooting, never slowing. A hard brake sends it past his nose, and then its tail is his.
5. **The wingmen call it.** With Noor and Pim covering him: "One on your tail!", once in 8 s.
6. **Score.** A tail kill is 150 more (times the streak). The strip's new last line counts them: `T on his tail ON   tail kills 3 (+150 each)`.

The overshoot on a brake needed no new flying: the game's raider already carries its speed. A raider 300 px behind him at 400 px/s, he brakes hard: it is past him 1.1 s later, with the rule on or off. Pinned in the test.

## After Troy flew it (26 Dec): "its better"

- **The warning says what to do** (`36d66951`): ON YOUR TAIL · BRAKE HARD, with the brake key's cap (the down arrow) as a chip beside it. The key comes from the controls table and its mark from the keyboard picture.
- **The gold lines and the ring are gone** ("i dont like the lines (yellow)"). The ship itself carries the cue (switch `ofends`, N row "Raider nose and tail"): an exhaust plume behind every raider that grows with its speed, a dark band across its tail, a bright tip on its nose. When he is on a tail inside 600 px the plume flares 1.7 times in pale gold and the band lights.
- **The raiders are twice as big in the test** (switch `ofbig`, N row "Raiders bigger"; `CAMPOF.big.k`): drawn length 17 px to 35 (his fighter is 50), hit circle with it. It is the N panel's own enemy size, doubled only while a test battle is on and put back for any other battle. The bot's kill time does not move (1.7 s small, 1.8 s big, careless and bare).
- **Hale's flame reads** (switch `offlame`, N row "Hale flame bright"; "the white ship hale.. the flames arent obvious"): an amber plume with a white core from his tail, 6 px long at idle and 42 px at full thrust (his fighter is 50), blue-white and 75 px on the boost, and two short jets forward from the nose on a brake. Amber so it is not the raiders' violet. His fighter only; the wingmen keep the game's own. Drawn over the game's own flame, which is not changed.
- **The cruiser pulls out to recharge** (switch `ofpull`, N row "Cruiser pulls out to recharge"; "the cruiser is too powerful. ruins the game"). Numbers at the top of src/camponefight.js (`CAMPOF.pull`).
  - Her guns: a quarter of what they did to a raider (on top of the older "defends herself" quarter, so a sixteenth of a turret's own). They pick a raider that hit her, or one he has hit that is under 60 percent of its hull. A raider she hits breaks off for 1.5 s, at most once in 6 s (the wingmen's break-off, reused).
  - She runs when her shield is gone and her hull is at half: one line, then 650 px a second until she is 2,400 px from him. From the call on nothing hurts her; no hit ever takes her under 30 percent.
  - Away 30 s from the call: no mending, her turrets silent, no raider goes for her, the strip says CRUISER AWAY and counts down. Then she flies back to 300 px from him with shield and hull full and says so.
  - The threat: one raider in two of a wave goes for her (it was one in three), and each raider hit takes 13 of her 150 shield points, then 7 percent of her hull.
  - Bot, 40 minutes a row: careless flying she is there 74 percent of the time and pulls out 4.8 times in 10 minutes; careful 76 percent, 4.3; guarding her (shooting the raiders on her first) 88 percent, 2.0. Her kills: 3 of 671 (rule off: 13 of 698). Careless, shot down every 6.7 minutes (rule off 4.4); with her there 0.17 a minute, with her away 0.10 (few cases: 6 and 1).
- **The cruiser is bigger** (switch `ofbigcar`, N row "Cruiser bigger"): 175 px, 3.5 of his fighter's lengths (she was 92 px, 1.84). The game's own size setter does it, so her hit circle, turret mounts, bay mouth and dock point follow; its cap is 200 px. Whether the sprite stays sharp at that size is NOT SEEN.
- **Wingmen off: no cards for Noor and Pim** in the test (they said LOST).
- **Seen in headless Chrome, late 26 Dec (Mac idle 17 min; pictures `onefight-26dec/26dec-*.png`):** the raiders at twice the size read as ships from the side, the rear and head-on (violet hull, white nose tip, dark tail band, plume); the BRAKE HARD chip beside ON YOUR TAIL; the strip's CRUISER AWAY countdown. Two faults found and mended: (1) the bigger cruiser zoomed the whole view in (1.5 became 2.9, she was off the screen): the view is now held where it was; (2) Hale's flame was hidden under his hull, because the scene draws him 95 px long, not the table's 50: the plume is now measured from his sprite (57 px at full thrust, 95 px blue-white on the boost). At 175 px the cruiser's picture is a little soft. Beside his 95 px fighter she reads as about 2 lengths, not 3.5: the size setter's cap is 200 px.
- NOT SEEN ON SCREEN: Troy was at the Mac, so no Chrome. The plume, band and tip are drawn over the ship's picture by numbers; how they sit on the hull, and whether the band reads as a tail or as a smudge, is unchecked by eye.
- Undo: N rows off, or `git revert` of the two commits after `36d66951`.

## Numbers (all at the top of `src/camponefight.js`, `CAMPOF.tail`)

| What | Number |
|---|---|
| Rear arc, nose arc | 1.05 rad (60 deg), 0.87 rad (50 deg) |
| His hit: tail, head-on | 3 times, 0.4 times |
| Hits to kill: tail, side, head-on | 4, 12, 30 |
| Break: after, lasts, gap | 0.8 s, 0.45 s, 1.6 s (ace 0.4 s, 0.55 s, 1 s) |
| On him: from behind, head-on | 2 times, 0.6 times |
| Warning after | 0.45 s behind him |
| The raider sent for his tail | every 5 s, for at most 5 s |
| Tail kill | +150 |

## The bot (`tools/onefight-bot.mjs`, 18 minutes a row: 6 seeds of 3 minutes)

New: `--tail seek` (he steers for a spot behind his raider) and `--off oftail` (the fight before). Each row now says how long he sits on a tail and where hits land.

| Flying | Rule | Kill time, median | Kills a minute | Shot down every | Hits on him a minute |
|---|---|---|---|---|---|
| Careless, bare | off | 2.2 s | 14.8 | 2.3 min | 5.2 |
| Careless, bare | on | 1.7 s | 17.1 | 2.6 min | 6.1 |
| Careless, bare | on, going for tails | 2.3 s | 15.4 | 4.5 min | 5.9 |
| Careless, cruiser | off | 1.6 s | 16.5 | 9 min | 4.1 |
| Careless, cruiser | on | 1.8 s | 17.1 | 6 min | 4.0 |
| Careful, bare | off | 1.9 s | 14.4 | 9 min | 3.8 |
| Careful, bare | on | 1.9 s | 16.5 | never in 18 min | 5.4 |
| Careful, cruiser | off | 1.5 s | 14.7 | never | 2.7 |
| Careful, cruiser | on | 1.8 s | 16.7 | never | 2.6 |

With the rule on (careless, bare): he is on a tail 16 percent of the fight, about 18 times a minute, for 0.5 s at the median; 44 holds of a second or more in 18 minutes (about 2.4 a minute), the longest 2.2 s. Of his hits 17 percent land up a tail and 44 percent are glances. 209 of his 307 kills were tail kills.

Before the 0.8 s of running straight was added: median hold 0.3 s, about 1.5 holds a minute over a second.

## Seen on screen (headless Chrome, the Mac idle 15 minutes; pictures in `docs/night/onefight-26dec/`)

- `tail-1-on-its-tail.png`: the gold lines and ring on a raider he is behind. Reads at once.
- `tail-2-tail-hit-flash.png`: the gold flash of a tail hit.
- `tail-3b-glance.png`: the word over a raider hit head-on. It was too small and grey in the first walk: made larger and paler.
- `tail-4c-on-your-tail.png`: the warning. In the first walk the words were small and sat under the top of the screen, and the edge was faint: made bold, larger, lower, and the edge and arc thicker.
- `crew-1-compact-top-left.png`, `crew-2-compact-grown.png`, `crew-3-old-place.png`: the small crew cards from the evening, now seen: top left under the orders row, 149 px wide and 63 high at a 1440 px window (the old ones 252 by 117). Nothing overlaps them. The status wraps to two lines.
- The strip (four lines, five with drones) ends 4 px above the key hints. The lab's two lines are gone.
- No console errors in either walk.

## Not sure

- **ON YOUR TAIL rarely shows for the bot** (under 1 percent of the fight; about 8 percent of the hits on him come from behind). The bot always turns to face the nearest raider, so nothing stays behind it. A person who fixes on one raider will see it more. Whether it is often enough for Troy only his hands can say. If it is too rare: `CAMPOF.tail.hunt.every` down from 5000.
- **44 percent of the bot's hits are glances.** It shoots at raiders coming at it. That may feel like the gun got weaker until he learns to wait for a side or a tail. If it annoys: `CAMPOF.tail.noseK` up from 0.4.
- **Careful flying is now never shot down bare** (it was every 9 minutes). Head-on shots on him do 0.6. If the fight feels soft: `CAMPOF.tail.him.noseK` up to 0.8.
- **The cue was seen still, not in motion.** The lines are 46 px long; in a turning fight they may flicker as he crosses the arc's edge.
- **The run in from behind** was checked in the logic test (it gets behind, shoots, and flies past on a brake), not watched on screen.
- Drones and their controllers take the arc numbers too; not tuned.

## How to undo

- All of the night: `git reset --hard onefight-before-night2` on branch `onefight` (local tag, at `bb1a8572`).
- The rule only, kept in the code: key T on the page, or `CAMP.flags.oftail = false` in `src/campaign.js`.
- One commit: `git revert <hash>` (each is a `[night]` commit):
  - `bee7ef76` the bot can go for tails
  - `e0debf42` ON HIS TAIL (rules, scene, words, 13 new checks)
  - the two after it in `git log`: the warning sooner and easier to read; this log and the pictures

## Checks

`tests/camponefight.mjs` 131 of 131 (13 new: the arcs, 4/12/30, the events, hits on him, the break, the raider sent for his tail, the overshoot, the warning, the call, the score, the cue and key, nothing outside the test). camptune, applytuning, campnrows, camppanelkeys, content, voicepack, hygiene, m1bodyguards, camppagehud, crewtabs, camplab, camptdisp, hudtiles, tabcam pass. Content check and economy pins hold. The whole node suite was not rerun on this branch (it ran on `onefight-game` at `ac89e007`: 633 run, 0 failed, before this rule).
