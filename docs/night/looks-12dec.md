# Night: a looks pass (3-GAME, 12 Dec 2026)

Card `space-game-night-looks-12dec`. Troy, going to sleep: "have fun, be creative and keep improving the spacegame", a mix of feel and looks. This is the looks half: three parked drawing-only cards, then one idea of my own.

**Base.** Branch `night-looks-12dec`, started from the play lane's tip `acdc2c7e` (the play lane's branch is 87 commits ahead of main, and it is what Troy plays; main has 8 commits the play lane has not, all test pins and merges). The base is tagged `space-game-night-looks-12dec-before-night` (local). Nothing was pushed or merged.

**Rules kept.** Drawing only: no simulation number is read into a rule or written. Each look has its own switch in `CAMP.flags` and its own word for the address. Nothing is kept by frame except the brake flames' eased strength. No text key was added or changed. The parked 2.5D view, the Long Haul and the Campaign pack format were not touched.

## What was changed

One commit per change, all starting `[night] looks:`; each reverts alone (tried: every one of the four was reverted by itself in a scratch copy, with no conflict, and the tests that remain passed). The wiring lines of the four looks are kept apart in the shared files so that one revert never touches another's lines.

| # | Change | Commit | On by default | Switch | How to undo |
|---|---|---|---|---|---|
| 1 | **Brake flames.** Holding the back arrow in a fighter fires two bright pale-blue flames with a white core on the side the drift is going to, long at speed and short at the stop; backing up (fluid flight) lights them at the nose. The cruiser has none (Troy, 3 Dec). `src/campbrakeflames.js`, `tests/campbrakeflames.mjs` | `0af0c6fa` | yes | `CAMP.flags.brakeflames`, `?brakeflames=0` | `git revert 0af0c6fa` |
| 2 | **Enemy and AI ships show turn jets.** Aliens, pirates, escorts, guards, miners, patrols and convoy ships show the small nose and tail jets of a turn, by the one `src/thrusters.js` rule; not the mothership or a tower, and not a hostile the sensors do not see. `src/campturnjets.js` (`campTurnJetsList`), `tests/campturnjets.mjs` part D | `4e767969` | yes | `CAMP.flags.alljets`, `?alljets=0` | `git revert 4e767969` |
| 3 | **The Tab map shows the station's picture.** Each station of the level is drawn on the map with the picture the flight view shows (the 3D model from above), beside its planet on the side it really stands, never under 44 px, its ring turning; the thin dock ring (or the green frame on the glass map) is not drawn where the picture is. `src/campmapstation.js`, `tests/campmapstation.mjs` | `684c60c4` | yes | `CAMP.flags.mapstation`, `?mapstation=0` | `git revert 684c60c4` |
| 4 | **Speed dust (my own idea: starfield depth).** Two thin layers of faint motes nearer than the ships slide past faster than the world (parallax 1.3 and 1.8; the stars are 0.2 to 0.85) and stretch into short wedge streaks when the ship he flies is fast. They fade out as the view zooms out and are not drawn under the map. No state: a seeded lattice placed from the camera alone. `src/campspeeddust.js`, `tests/campspeeddust.mjs` | `7015d50d` | on the night build and lane pages only (the shipped-page suites run with `?laneall=0` and have none) | `CAMP.flags.speeddust`, `?speeddust=0` (and `?speeddust=1` anywhere) | `git revert 7015d50d` |

## Shared files touched (each edit is tiny)

- `src/campaign.js`: four lines in `CAMP.flags` (`brakeflames`, `alljets`, `speeddust`, `mapstation`), each beside a different old row, nothing else.
- `src/campaignscene.js`: two lines in the frame's list of syncs (`campSpeedDustSync` before `campConvoySync`, `campBrakeFlamesSync` before `campLadderSync`).
- `src/campmapdraw.js`: one call before the marks are drawn, and one condition on the plain dock mark.
- `index.html`: three script tags (`campbrakeflames.js`, `campspeeddust.js`, `campmapstation.js`).

## Checks

- Every plain-Node suite with a `// smoke:` first line that does not start Chrome (432 suites) was run on the branch. One failed on the first run, `tests/fillwindow.mjs`: the dust read the camera's scroll by name, which that suite forbids in the flight's files; it now reads the camera's middle, and the suite passes. A second full run on the rebuilt branch failed one pin, `tests/campsight.mjs` (the scene must call `campSightSync` on the line after `campFarSync`; the dust's call had been put between them): the call was moved up, and the 128 suites that read the scene file, with the dust's, the fill window's and the hygiene suite, were run again on the final tree: all pass.
- `node --check` on every changed file, `node tools/build-content.mjs --check`, `node tools/economy-sim.mjs check`, `node tools/mods-fields.mjs --check`: pass.
- The Chrome smoke was not run (the gate's). No Chrome suite was run; Chrome was used for pictures only.
- The branch was first made as seven commits (two tunes and a log on top); reverting one alone conflicted, because the four flags sat on neighbouring lines. It was rebuilt as these four before anything was handed in; the earlier hashes (`b5931716`, `9030d63e`, `ae4f1964`, `21bc86ae`, `66de90c9`, `a24b0477`, `60b425b9`) are gone.

## Seen in Chrome, and what was only reasoned

One headless Chrome at a time through the test lock (`tests/cdp.mjs`: muted, its own profile and port, closed by its own pid), the clock stepped, `CAMP_LOOKS=defaults,night` (what a player has, with the night build on, the walk-in skipped), mission 1.1, flying Hale in the 3D look at zoom 0.70. The pictures are outside the repo.

- **Seen:** the brake flames for a forward drift and for a sideways drift (before and after the tune); the side jets on a staged raider, drone, gunship, skiff and cutter, the two guards and the miner, each turned by hand for eight frames; the map with the station beside Luna and beside Ceres at 30 and at 44 px; the dust at rest and at 480 px/s (the first cut drew fat grey bars: thinned to wedges; the second was as thick as rain on the whole screen: 78 motes now, were 126).
- **Only reasoned (node tests, no picture):** the reverse jets while backing up (fluid flight is off by default); the jets of a hostile hidden by the sensors; the flat steel station on the map (`?station3d=0`); the glass map (page HUD off); the dust's fade while zooming; levels 2 and 3.

## Left for the morning

- Seen in passing, not mine and not touched: in mission 1.1 with the walk-in skipped, the goal box at the top showed raw placeholders, `Stay with the transport: {digitgoal}, "{rowgoal}".` Worth a look on the play lane.

- The map's legend still shows a ring beside "Docks (2)" while the map shows pictures. It is a page element of the map panel; left alone.
- An alien with no row in `CAMP.size` (raider, drone, gunship) sizes its jets from its hit circle (2.6 times): they are small. A row per kind would be a sim-adjacent table edit, so it was not made.
- `PROJECT_STATUS.md` was not edited (two other night branches are open on it): the four table rows above are the wording for it when this lands.
