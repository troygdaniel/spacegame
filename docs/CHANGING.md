# How to change this game

One page. Read this before a change; `docs/ARCH-REVIEW.md` says why it is set up this way.

## Where things live

| What | Where |
|---|---|
| The page and the load order | `index.html`: one `<script>` tag a source file, no build step. Later files may call earlier ones at load; anything may call anything at run time |
| The Campaign's rules (pure, seeded, no Phaser) | `src/campaign.js` and the `src/camp*.js` rule files. Numbers are in tables at the top of each file (`CAMP`, `CAMPOF`, `CAMPQUIET` ...) |
| The scene (keys, stepping the sim, drawing) | `src/campaignscene.js` and the `*draw.js` files |
| Switches | `CAMP.flags` in `src/campaign.js` (the old ones), or a feature file `src/feat_<id>.js` (every new one) |
| The N panel's rows | `CAMP_TUNE.rows` in `src/camptune.js` (old), or the feature file (new) |
| Words | `content/text/*.md`, the same default in `src/contenttables.js` (old) or the feature file (new), built into `content.generated.js` |
| Voice rules (said or only shown) | `VOICEPACK_FAMILIES` in `src/voicepack.js`, or the feature file |
| Keys | `src/data_controls.js` first; hints and the H page are checked against it |
| Tests | `tests/<name>.mjs`, plain Node through `tests/nodegame.mjs`. First line `// smoke: <what it checks>`. A suite that starts Chrome also says `// chrome: <why>` |
| Bots | `tools/m1deploy-bot.mjs` (Mission 1.1), `tools/m2bot.mjs` (1.2), `tools/campaign-bot.mjs` (all nine), `tools/onefight-bot.mjs` (the test page) |

## Add a feature: six steps

1. **Scaffold it.** `node tools/new-feature.mjs calmhud "Calm HUD"` (add `--master quiet` for a row under another switch, `--off` to start off). It makes `src/feat_calmhud.js` (the flag, the N-panel row, the label), `content/text/feat-calmhud.md`, `tests/feat-calmhud.mjs`, one tag in the features block of `index.html`, and seals the content. You edit no shared list. `node tools/new-feature.mjs --remove calmhud` takes it away again.
2. **Write the rule** in a file of its own (`src/calmhud.js`, with its own script tag after the files it calls at load), numbers in a table at its top. Read the switch with `campFeatureOn('calmhud')`: that is the flag, `?calmhud=0` in the address, and its master. With the switch off the game must be exactly the game without your file.
3. **Hook it in** where the game needs it, guarded: `if (typeof calmHudX === 'function') calmHudX(C)`. When you add to a long line, add a new line; put a comment on its own line or use `/* */` (a `//` in the middle of a long line eats the statements after it).
4. **Words**: add rows to your `content/text/feat-<id>.md` and the same keys to `text:` in the feature file; a family of keys that no voice rule covers gets a line in `families:`. Then `node tools/build-content.mjs --seal`. Grep for a key before you add it.
5. **Test what it does**, in `tests/feat-<id>.mjs`: call the functions and compare values. Do not pin how the source is written. If you must say "this call is inside that block", use `blockOf` / `blockAround` from `tests/srcpin.mjs`, never a count of characters or a line number.
6. **Check and prove.** `node tools/check.mjs` (below). If the rule can touch a fight, run the bots with the switch off and compare with the base, byte for byte (below). Then one line in `PROJECT_STATUS.md`, and commit.

## The check command

```
node tools/check.mjs                 what is uncommitted (or the last commit, on a clean tree)
node tools/check.mjs --since quiet   everything since a branch or tag
node tools/check.mjs --all           the whole node suite as well (about 9 minutes at 8 at once)
```

It runs, in order: `node --check` on the changed files, the content build check, hygiene, the voice pack's rules, the economy pins, the smoke list, then the suites that read the files you changed (`node tools/suites.mjs touched` lists them and says why each). One table, pass or fail, and the time. It never starts a browser.

Other uses: `node tools/suites.mjs run --all --jobs 8` (the whole node suite, a JSON result with `--json FILE`), `node tools/suites.mjs run campquiet m11lean` (named suites), `node tools/suites.mjs list`.

## The bots, and how to read them

- `node tools/m1deploy-bot.mjs 8 all page duel tough hard restless wary harder press quick` : Mission 1.1, 8 seeds, three players (careless presses nothing, middling flies and shoots, good gives orders). Each line: wins of 8, the seconds, who killed what.
- `node tools/m2bot.mjs 8 all tough hard restless wary` : Mission 1.2, the same three players.
- `node tools/campaign-bot.mjs --level 1,2,3 --seeds 3 --bots plain,ace --json` : all nine missions.
- Add `"tune=CAMP.flags.fightfeel=true;CAMP.flags.sparks=true;"` (the story bots) or `--fightfeel --sparks` (the nine-mission bot) to fly with tonight's switches on.

**The game is unchanged** when these print the same bytes before and after (`shasum` both outputs), and a seeded flight traced tick by tick hashes the same. A structure-only change must show that. A change in a fight says which numbers moved, and updates the pin; it does not loosen a test.

## The rules that bite

- **Reseal after any change under `content/`**: `node tools/build-content.mjs --seal`, then `--check`. A merge that touched content needs it again.
- **Every content key needs a voice rule** (`tests/voicepack.mjs` fails by name). `camp.ui.tune.row.*` is covered already.
- **A new switch is off in the node harness** unless a suite asks for it (`nodeGame({ calmhud: 'table' })`), so old pins keep flying the old game. Feature files do this by themselves (`harness: 'off'`).
- **Chrome**: no browser, and no suite that says `// chrome:`, unless the Mac has been idle 15 minutes (`ioreg -c IOHIDSystem | awk '/HIDIdleTime/ {print int($NF/1000000000); exit}'` prints 900 or more) and `pgrep -fl headless` prints nothing. Then one muted headless Chrome at a time, under 5 minutes. `tools/suites.mjs` refuses otherwise. Never run `tests/*.mjs` by a glob.
- **Lanes**: work in your own worktree and branch; publish a lane with `bin/preview publish` from it; never restart the preview server; never edit a worktree somebody is playing.
- **Never push, never `git stash`, never amend a commit you have handed in.** Local tags only. Never run `tools/voicepack.mjs` (it spends money); `tests/voicepack.mjs` is the test.
- **Scratch files** go in a folder of your own under the session's scratch folder (helpers have overwritten each other's files at its top level), never in the repository.
- **Do not reflow or reformat old source.** The long lines are ugly, but every open branch touches them; a tidy-up would conflict with all of them.
- **macOS**: there is no GNU `timeout`; no backticks inside shell strings.
