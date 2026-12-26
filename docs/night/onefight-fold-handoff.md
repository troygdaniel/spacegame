# Handoff: folding the one-fight test page into the campaign

Written 26 Dec 2026 by the agent that built the test page, for the agent who folds it into main. Troy's word: "bring in 'On the one-fight test page only' into the main game."

## Branch map

| Branch | Tip | Worktree (under the dev folder) | Lane | What it is |
|---|---|---|---|---|
| main | 0cfd3765 when this was written (lean 1.1 landed; lean 1.2 and the intro edits land after) | spacegame | main | Troy plays this |
| onefight | fed88266 or later (this file is one commit after) | spacegame-onefight | onefight | The test page with everything below. Based on main 1e165ddd |
| onefight-game | 78cd3653 | spacegame-onefight-game | onefight-game | The FIRST fold-in (25 Dec): the keepers in every mission behind `fightfeel`. Has the crew cards and screen fixes; does NOT have the tail rule, big raiders, flame, pull-out, big cruiser |
| onefight-game-m11 | 04b19240 | spacegame-onefight-game-m11 | onefight-game-m11 | onefight-game plus lean 1.1 |
| m11-lean | dcc48854 | spacegame-m11-lean | m11-lean | Lean 1.1, landed on main as 0cfd3765 |
| m12-lean | fa4f117c | spacegame-m12-lean | (none) | Lean 1.2, lands on main after its suite |

Lanes are served at `http://127.0.0.1:8820/<lane>/index.html`. The test page is `?lab=1&preview=1&onefight=1`; the campaign is `?preview=1`. Publish with `AGENTBOARD_NAME=ORCH bin/preview publish --card space-game-one-fight-feel-test --name <lane> --note "..."` from the lane's worktree. Do not start or restart the preview server.

Local undo tags: `onefight-before-night2`, `onefight-before-pull` (onefight); `m11-before-lean`, `m11-before-noship` (m11-lean); `m12-before-lean`; `main-before-m11-lean` (main).

## Where the rules live

- `src/camponefight.js`: every rule, pure. The table `CAMPOF` at the top holds every number. Section `CAMPOF.game` and the functions `campOneFightGame*` are the first fold-in (on onefight-game only).
- `src/camponefightdraw.js`: the scene half (table `CAMPOFD`), a `campJuicePart`. Strip, warning, raider nose/tail marks, Hale's flame, the view.
- `src/campaign.js`: flags, and the hooks (line numbers on the onefight branch):
  - 1503 `campOneFightBig(C)` and `campOneFightBigCar(C)` at campNew (restore sizes when the test is left)
  - 1504 `campOneFightNew(C)` (makes `C.onefight`)
  - 1596 `campOneFightHitMe` and 1598 `campOneFightHurt` inside campHurt (after the cruiser's shield has already taken its share: see traps)
  - 1769 `campOneFightTick` in the tick
  - 2023 `campOneFightReach` in campReach, 2040 `campOneFightTurretFoes` in campTurrets
  - 2248 `campOneFightRun` in the alien AI, 2426 `campOneFightWingFoe` in the wing AI
  - onefight-game adds 2210 `campOneFightGameAI` and the `fightfeel` branch at campNew
- `src/camptune.js`: one N row per flag, group `onefight` (fold-in: `fightfeel` in group `cockpit`).
- `src/campcrewtabs.js`, `src/campcrewtabsdraw.js`: crew cards compact (`crewcompact`), and no cards for wingmen who are not flying.
- `src/camptdisp.js`, `src/camppagehud.js`, `src/camplab.js`: three small screen fixes inside the test.
- Words: `content/text/camponefight.md` with the same defaults in `src/contenttables.js`; reseal with `node tools/build-content.mjs --seal`, then `--check`. Voicepack family rules already cover `camp.of.*` and `camp.ui.tune.row.*`.
- Tests: `tests/camponefight.mjs` (149 checks; older rules run with `oftail`, `ofpull`, `ofbigcar` off through `OF0`; sections Q tail, R big raiders and ends, S pull-out, T big cruiser and cards). `tests/crewtabs.mjs` (64).

## Flags, rows and rules

All default as listed, in `CAMP.flags`. "Game" says whether the first fold-in already carries it.

| Flag | Default | What it does | Function | Game |
|---|---|---|---|---|
| ofwing | off (key I) | Noor and Pim fly with him | campOneFightWing | missions have their own wing |
| ofcruiser | off (key O) | Cruiser beside the fight, turrets reach half | campOneFightCruiser, campOneFightReach | missions have their own cruiser; reach rule not folded |
| ofgun | on | Each of his hits takes at least an eighth of a raider's hull (8 hits) | campOneFightHurt | yes (`game.hits` 8, `minHits` 2) |
| ofhit, ofdamage, ofkill | on | Hit flash and shove, smoke and fire, kill freeze and kick | draw file | yes |
| ofcam | on | Tighter view (zoom 1.2 in the lab) | draw file | yes (`game.camK` 2.16 times the mission's start zoom) |
| ofyours, ofcover | on | Wingmen fight only a raider that is on him, lightly; it breaks away; they never kill | campOneFightWingFoe, campOneFightHurt | yes (cover rule) |
| ofself | on | Cruiser's turrets answer only a raider that hit her, at a quarter damage | campOneFightTurretFoes, campOneFightHurt | yes, as `game.turretK` 0.75 and `answer` 6000 ms |
| crewcompact | on | Crew cards small, top left | campcrewtabs | yes |
| ofhurt | on | Enemy hits on him hurt (4 strip the shield, 10 more finish him); shot down is a 1.5 s beat, he is not lost | campOneFightHitMe, campOneFightHurt | partly (`game.hurt.hull` 12) |
| ofmend | on | Hull comes back only within 350 px of the cruiser, whole in 3.5 s | campOneFightTick | test-only |
| ofmayday | on | Once a wave a raider gets on a wingman; kill it in 10 s or the wingman pulls back | campOneFightMayday | test-only |
| ofbuild | on | Each wave harder; from wave 2 one ace | campOneFightWave | test-only (test's spawner) |
| ofscore | on | Score, streak, best; shot down ends the run | campOneFightPoints | test-only |
| ofvance, ofzvkill | on (key B) | Vance's fighter: Z volley, 2 pulses back per gun kill | campOneFightVance | `game.perKill` 2 exists; story hook not wired |
| ofraid | on | With the cruiser on, one raider in three goes for her | campOneFightWave, tick | test-only |
| ofdrones | off (key U) | Raiders are drones of controllers | campOneFightGroup, CtlTick | test-only; stays off |
| ofrun | on | A raider under 30 percent hull runs, once | campOneFightRun | test-only |
| oftell | on | A raider's gun waits 0.3 s after its nose comes onto him | campOneFightRun | test-only |
| oftail | on (key T) | ON HIS TAIL: arc rule both ways, raiders break, hunter, warning | campOneFightArc, OnTails, Run, HitMe | test-only |
| ofbig | on | Raiders twice as big (size and hit circle) | campOneFightBig | test-only |
| ofends | on | Raider plume, dark tail band, bright nose tip | campOneFightEnds, draw | test-only |
| offlame | on | Hale's flame: amber, white core, blue-white on boost, nose jets on brake | campOneFightFlame, draw | test-only |
| ofpull | on | Cruiser pulls out to recharge | campOneFightPull, Away, Hurt, TurretFoes | test-only |
| ofbigcar | on | Cruiser 3.5 table fighter lengths (175 px) | campOneFightBigCar | test-only |

## Numbers (CAMPOF, top of src/camponefight.js)

- Tail: `tail: { arc: 1.05, nose: 0.87, rearK: 3, noseK: 0.4, range: 600, hunt: { every: 5000, ms: 5000, back: 300, range: 1100, min: 160, past: 320 }, brk: { range: 520, after: 800, ms: 450, gap: 1600, kick: 0.5, turn: 1.2, ace: { after: 400, ms: 550, gap: 1000, kick: 0.8 } }, him: { arc: 1.05, nose: 0.87, rearK: 2, noseK: 0.6, range: 560, on: 0.6, settle: 450, sayGap: 8000 }, score: 150 }`. With 8 hits a kill that is about 4 tail hits, 12 side, 30 head-on.
- Raiders: `big: { k: 2 }`; `ends: { plume: [0.35, 0.9], wide: 0.17, flare: 1.7, band: 0.3, bandW: 0.21, nose: 0.2, noseW: 0.08 }`.
- Flame: `flame: { idle: 0.1, thrust: 0.6, boost: 1, wide: 0.11, core: 0.55, brake: 0.3, brakeAt: 0.22, ease: 9, art: 0.58 }` (shares of his drawn hull).
- Pull-out: `pull: { gunK: 0.25, finish: 0.6, hisMs: 6000, scare: { ms: 1500, gap: 6000 }, shield: 0.02, hull: 0.5, away: 30000, speed: 650, clear: 2400, floor: 0.3, backHull: 1, station: 300, third: 2, hit: { shield: 13, hull: 0.07 } }`.
- Cruiser size: `bigcar: { lens: 3.5 }`.
- Older: `self: { ms: 4000, dmgK: 0.25 }`, `mend: { range: 350, s: 3.5 }`, `home: { reachK: 0.5, behind: 300, ring: 900, stray: 1200, third: 3, hitK: 0.5, floor: 0.25 }`, `wing: { floor: 0.2, keep: 0.35 }`, caps `cap` 4 and `help.cap` 6.

## Traps I hit

1. **Stacked turret cut.** With `ofpull` on, a turret hit on a raider is `gunK` 0.25 times `self.dmgK` 0.25: a sixteenth of the turret's own damage. In missions the fold-in uses `game.turretK` 0.75 instead of `self.dmgK`. Decide the real mission multiplier on purpose and state it.
2. **The cruiser's shield takes the hit before the hook.** campHurt drains `C.shield` before `campOneFightHurt` is asked, so a "times k" on her damage does nothing until the shield is gone. The pull-out rule therefore uses its own per-hit numbers and puts back what the game took (`O.pull.sh`). In missions other things also hit her (torpedoes, big ships): the rule only counts hits from `team === 'alien'` shooters and returns 0 for them, which would make torpedoes harmless. That needs a decision.
3. **The size setter's cap.** `campSizeSet('cruiser', v)` clamps at `CAMPSIZE.max.cruiser` 200 px. It also moves the hit circle, turret mounts, bay mouth and dock distance, which is why I used it.
4. **His sprite is 95 px, not 50.** The scene draws the fighter he flies about 1.9 times `CAMP.size.fighter.len` (sprite `s.sp[id].displayWidth` 163, hull 0.58 of it). Anything drawn at his tail or nose must measure the sprite. It also means the 175 px cruiser reads as about 2 fighter lengths, not 3.5.
5. **The view zooms when the cruiser grows.** The camera's base zoom scales with the cruiser's length, so the bigger cruiser took the view from 1.5 to 2.9. The draw file now divides `CAMZOOM.want` by the growth (`Q.camK`). In missions the fold-in's own `camK` also sets the view: make sure the two do not fight.
6. **Size changes are global tables.** `campOneFightBig` and `BigCar` change `CAMPSIZE.live` and restore at campNew. In missions "restore when the test is left" has no meaning: the size must be right for the briefing, the walk-in, the docking and the slip scenes too (`src/slipdock.js` reads the cruiser's length).
7. **Mend only at the cruiser** holds off the game's own mend. With no cruiser (or while she is away) he never mends: missions where she is absent need the fallback.
8. **The test never loses his fighter** (the killing hit mends him whole and counts a "down"). Missions have their own eject and spare rules (`campCockpitEject`).
9. **A `//` comment added in the middle of a long line swallows the statements after it.** I broke five suites that way once. Use `/* */` when inserting mid-line.
10. **The node harness turns new flags off** unless a test passes `'table'` (see `tests/nodegame.mjs`), so old pins keep the old path. Add the same line for every new flag.
11. **Two reds exist only in the main checkout:** `tests/m1flow.mjs` and `tests/m1acts.mjs` fail "every line has a recording in the index" where the untracked `m1voices` folder exists. They predate all of this.

## Bots

- Test page: `node tools/onefight-bot.mjs --style careless,careful,guard --mode bare,cruiser,wing,both --seeds 4 --min 10 [--tail seek] [--off <flag>] [--set path=value] [--volley none|some|all|spam] [--json]`. Each row prints kill time, kills a minute, minutes per shot-down, a `cruiser` block (time present, pull-outs per 10 minutes, shot-down rate with her there and away, her kills, hits on her) and a `tail` block.
- Mission 1.1: `node tools/m1deploy-bot.mjs 16 all page duel tough hard restless wary ["tune=<js before the battle>"]`.
- Mission 1.2: `node tools/m2bot.mjs 16 all tough hard restless wary ["tune=..."]`.
- Every mission: `node tools/campaign-bot.mjs --level 1 --seeds 8 --bots ... [--mission N] [--hurt] [--set path=value]`.
- Whole node suite as the gate runs it: for every `tests/*.mjs` that has a `// smoke:` first line and does not import `cdp.mjs`, `LONGHAUL_LEDGER=off LONGHAUL_GATE=1 node <file>`; then `node tools/build-content.mjs --check`, `bash tests/smoke.sh --list`, `node tools/economy-sim.mjs check`. About 35 minutes. `tests/contentproof.mjs` has one known failure on main.

## Proofs used for the first fold-in (onefight-game)

- Flag off equals main: with `fightfeel` off, a run of each mission at fixed seeds was stepped on both trees and the ship states compared tick for tick; and the whole node suite passes with the harness's default (flag off). See `docs/night/onefight-25dec.md` Part 4 on the onefight-game branch for the commands and numbers.
- Mission bots at 16 seeds, flag on against off, three players, on 1.1 and 1.2.
- Whole node suite on the final tip: 633 run, 0 failed.

## Last numbers from the test page (26 Dec)

- Cruiser pull-out, bot at 40 minutes a row: careless she is present 74 percent, 4.8 pull-outs per 10 minutes; careful 76 percent, 4.3; guarding her 88 percent, 2.0. Her kills 3 of 671 (rule off 13 of 698).
- Tail rule, 18 minutes a row: bare careless kill time 1.7 s with the rule on (2.2 s off); on a tail 16 percent of the fight; 17 percent of hits are tail hits, 44 percent glances.

## Seen and not seen

Seen in headless Chrome on 26 Dec (pictures in `docs/night/onefight-26dec/`): raiders at twice the size from the side; the BRAKE HARD chip; Hale's flame at idle and on the boost; the bigger cruiser with the view held; the CRUISER AWAY countdown. Not looked at: the flame at plain thrust and on the brake (pictures taken), docking with the bigger cruiser, the Lab rocks' spacing. Troy's "three white strokes" raiders were not reproduced. The "No fighters are out." pill still shows with the wingmen off.
