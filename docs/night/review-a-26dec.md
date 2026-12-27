# Review, batch A (26 Dec 2026)

Branch `review-fixes`, off `main` at `968ecf29` (local tag `review-before-a`). Eleven findings of the review, each said yes to by Troy, each ONE commit so it can be undone alone (`git revert <hash>`), each with a switch in `CAMP.flags` (all ON on this branch), the same word in the address with `=0`, and a row in the tuning panel (group Systems, but `rightwords` under Foes). New code is in `src/rv*.js`, one job a file; the checks are `tests/review-a.mjs` (49 checks, plain Node).

**Nothing here was seen or heard in a browser.** The owner was at the Mac, so no Chrome was opened on purpose. See "By mistake" at the end.

## The items

| Item | What changed | Switch (address) | Commit |
|---|---|---|---|
| A1 right words in the first fight | Real: with the duel on, the lean 1.1's three ambush lines were all filtered out and the OLD lines came back (torpedo boats that are not there). Three new short lines; the map briefing and the walk-in say three fighters, yours; the bonus "No torpedo hits" (nothing fires torpedoes) is "No ships lost"; the Fire row says "Hold: fire the guns", not turrets. | `rightwords` (`?rightwords=0`) | `9b645089` |
| A2 less talk before flying | The opening is remembered as seen once it was watched (or a mission won), and is not played again; every talk screen says "Esc skip" beside "Enter next"; holding Enter 0.6 s skips the whole talk; Esc in the film: the second Esc landed on the mission board in the same frame, whose Esc is "to the Title": a 1.2 s grace now. | `talkless` (`?talkless=0`) | `976f5258` |
| A3 keep the stick | A story scene plays in full once a save. On a retry it is not skipped (skipping moved the fight 55 s earlier and the careless bot lost 8 of 8): it runs through FAST with nothing drawn over the flight, and a one-line recap ("Before: ...") is shown. A scene's start waits for 1.5 calm seconds when he is under fire (at most 8 s). | `keepstick` (`?keepstick=0`) | `eaee6c76` |
| A4 pause by itself | The flight pauses when the window loses focus or the tab is hidden; the scene's timers stand still in a pause; the Campaign's sound is ducked to 0.3; T on the pause card asks once ("T again to leave the mission"); key caps on the card no longer break in two. | `autopause` (`?autopause=0`) | `3a4a1e29` |
| A5 read back the radio | The pause card lists the last ten radio and story lines, speaker and words. | `radiolog` (`?radiolog=0`) | `d148c257` |
| A6 hear the enemy | A hostile's gun (lower than his, louder when aimed at him), his shield down and back, his ship lost, a target picked, pause and unpause, the objective done, the mission's start. Blasts go out through a compressor of their own. A stolen voice is faded over 5 ms (it clicked). | `foesound` (`?foesound=0`) | `497262b0` |
| A7 left and right | A sound of the world is panned by where it is on the screen (0.8 at the edge); the interface, voices and music stay in the middle. One panner a pooled voice: no more voices than before. | `stereopan` (`?stereopan=0`) | `30fb69b9` |
| A8 music | The flying piece, quietly, on the Title and the menus; a synthesized sting for a win and for a loss; the wingmen's single lines on where he plays. | `menumusic` (`?menumusic=0`); the wingmen keep their own row `wingtalk` | `e03c0fef` |
| A9 tidy the words | The ship of 1.1 is "the transport" in every shown-only line (five said freighter); the Tab map's legend and the ready line say Hale, Noor, Pim. | `tidywords` (`?tidywords=0`) | `7f19f09d` |
| A10 tuning panel | Shift+N on the plain page (bare N with `?lab=1`, `?preview=1` or the one-fight page); a small "TUNED · no score" at the foot of the page while a run is tuned. | `tuneshift` (`?tuneshift=0`) | `1c0be4f7` |
| A11 small bugs | `/` and `'` no longer reach the browser (Firefox's quick find) in flight; Options > Sound hides the spoken voice's three rows unless a key is set. | `smallfix` (`?smallfix=0`) | `941c3efb`, `71108069` |

Later commits on the branch move pins that the items above disturbed and change nothing a player gets; an item is undone by reverting its own commit and these with it: `c828d99c` (A4: T twice in `tests/campaign.mjs`; the six harness switches in `tests/applytuning.mjs`; this note), `66f04410` (A4: the pause sync after the backdrop's pinned pair), `ae9eac0b` (A11: the two keys are read on the window, not in the flight's key handler), `9396a81d` (A4: `tests/pausedbig.mjs`; A5: the tuning row's id is `loglines`, the switch is still `radiolog`), and `c9db15f8` (A2: the cinematic's hint line as `tests/tidy12.mjs` holds it; A4: `tests/titlemodes.mjs`, `tests/uxpause.mjs`).

The node harness (`tests/nodegame.mjs`) has `talkless`, `keepstick`, `foesound`, `tidywords`, `tuneshift` and `smallfix` OFF unless a test asks for the table's value, as it does for other switches that would move old pins.

## Findings that were wrong, already true, or left on purpose

- **A8, "mission music and fight radio are off on the plain page":** not so in a browser. `CAMP.flags.laneall` (on since 8 Dec) makes `campLanePage()` true on the normal page, and that turns on `missionmusic`, `fightradio` and `fightvoice`. Only `wingtalk` was off. The wingmen's lines are shown only (the voice pack's rule for `camp.bark.` says never recorded), so nothing new needs a recording. The fight radio's calls play a recording where one exists and are shown only where none does.
- **A9, "My ship is yours" (`src/m2story.js`):** kept. The lean 1.2 keeps it on purpose (`src/m12lean.js`, KEPT: "everything about the fighter Vance gives Hale"). Whether a bodyguard with no ship of his own can still give Hale "my ship" is the owner's call.
- **A9, "One freighter, the Meridian" (the briefing's first line) and "Haulers are fuelled" (the ready room):** not changed. Both have recordings of those exact words; new words would make them text only or leave the voice saying the old ones.
- **A9, "Enter: launch":** not changed; could not be shown to be wrong without a browser.
- **A9, "Q recentres", "0 dock", "Next enemy" for `]`:** still true or already handled. Q brings the view home and then flies him to the goal; 0 docks under the one-button rule (`CAMP_KEYS.dock0`), as D does; the `]` row is the table before the friendly keys' install, which rewrites it to Tab where he plays.
- **A1, "Space turrets" on the in-flight key strip (`camp.ui.keys`):** left for the HUD batch, which owns the key strips.
- **A3, the respawn timer:** the pod cannot come back during a story scene (`campFleetQPodBack`). Not changed. On a retry the scene is over in about 3 s; on the first viewing the wait can still be longer than the timer says.
- **A6, the leaks at `stopEngine` and `revSend`:** each makes one gain a loop, collected once the loop's sources stop. Left.
- **A6, the compressor:** reasoned, not measured (see `src/audio.js`, soundPool).

## Report only (not changed)

- **The play log's POST gets 405 on port 8820:** that port is the preview server, which answers GET and HEAD only; `/__playlog` exists only in `tools/serve.mjs`. The page gives up after three failures. Smallest fix: the same route in the preview server, or no POST when the page's path is a lane.
- **The Title reads "LONG HAUL · Earth fleet, the rim":** `scr.title.name` and `scr.title.lab` in `src/contenttables.js`.
- **`tests/m1flow.mjs` fails where the untracked `m1voices/` folder exists:** one line has no recording: scene `fight2`, "Blake: Nice shot, kid. I owe you." Smallest safe fix: `noRec: true` on that scene in `src/m1flow.js` (the test's own way to say "newer than the recordings"), or the owner records it. Nothing was added to git or deleted.

## New words

Spoken families (text only until recorded):

- The ambush of the lean 1.1 with the duel on (`src/rvwords.js`; a recording is found by its exact words): Arjun "Contacts in the rocks. Three fighters, coming fast." / Hale "They are mine. Noor, Pim, hold on the transport." / Noor "Holding. Go get them."
- `rv.walkin.1.1.b4` "Pirates are likely to lie in wait along the middle of the road. Fighters: take them yourself." (stands in for `walkin.brief.1.1.b4`).

Shown only: `rv.bf.1.1.w2`, `rv.bf.1.1.n2`, `rv.hint.talk`, `rv.hint.cine`, `rv.recap.*` (seven), `rv.pause.quit`, `rv.log.title`, `rv.log.ship`, `rv.dep.job.transport`, `rv.dep.job.exposed`, `rv.dep.hint.cruisergo`, `rv.lull.m1-hurt-noor.2`, `rv.lull.m1-clear.1`, `rv.bf.ready.bay`, `rv.tuned`, and eleven tuning rows. All in `content/text/review.md`.

New sounds (synthesized, `src/audio.js`): `foeShot`, `meLost`, `targetPick`, `objDone`, `missionGo`, `winSting`, `loseSting`.

## Proofs

See the hand-in report for the numbers of the final tip (the whole node suite against the same suite on `968ecf29`, the story bots at 8 seeds before and after, the content check, the voice pack, the economy check, hygiene, the smoke list). `tests/contentproof.mjs` fails one check of 47 before and after, the same one.

## By mistake

Four suites that start a headless, muted Chrome through the test lock were run while checking neighbours, before it was noticed that they are Chrome suites: `tests/camptune-boot.mjs` (twice), `tests/settings.mjs` (once), and possibly `-boot` suites early in the batch. Each closed its own Chrome; none was left running. No window was opened. They were not run again.
