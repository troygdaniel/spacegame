# Code and structure review, 27 Dec 2026

Troy: "Time for a code / arch review. Make changes to the code so that subsequent requests to change things is faster."

Branch `arch`, on top of `quiet` (tag `arch-base`). Structure and tooling only: the game plays exactly as before (proofs at the end). How to use what was built: `docs/CHANGING.md`.

## What was measured

| Thing | Number |
|---|---|
| Source files in `src/` | 532 files, 74,000 lines, 8.2 MB |
| The biggest ten (bytes, lines, longest line) | `campaign.js` 462 KB, 2,767, 1,267 · `contenttables.js` 198 KB, 3,482, 396 · `campaignscene.js` 149 KB, 910, 1,214 · `introfilm.js` 126 KB, 802, 810 · `camppagehud.js` 118 KB, 690, 994 · `camponefight.js` 86 KB, 579, 1,904 · `data_controls.js` 72 KB, 444, 959 · `camptune.js` 72 KB, 562, 375 · `hud.js` 70 KB, 948, 319 · `crewlook.js` 68 KB, 435, 909 |
| Long lines | 2,823 source lines are over 300 characters; 417 over 500; 15 over 1,000. 61 percent of `campaign.js` is comment text after `//` on code lines |
| Generated and status files | `content.generated.js` 306 KB, longest line 15,912. `PROJECT_STATUS.md` is 536 KB (longest line 4,935): every helper is told to read it first |
| Script tags in `index.html` | 513, loaded in order; 204 of them after `main.js` |
| Names shared by every file (globals) | 7,152 top-level names; 3,434 `typeof x === 'function'` guards hold the load order together |
| Tests | 757 files, 74,000 lines: 645 plain-Node suites, 45 Chrome suites in the smoke, 67 libraries and by-hand tools |
| Whole node suite | 643 suites, 2,943 suite-seconds (49 minutes one at a time). 12 min 43 s at 4 at once. The slowest 20 are 47 percent of it (`slipdock` 133 s, `mission5fly` 118, `campminer` 114, `campaign` 105, `introfilm` 96); 463 suites take under 2 s |
| What a new switch touched (the quiet screen, 26 Dec) | 17 files, 9 of them shared lists: the flag in `src/campaign.js`, the row in `src/camptune.js`, the default words in `src/contenttables.js`, the voice rule in `src/voicepack.js`, the harness line in `tests/nodegame.mjs`, the script tag in `index.html`, `content.generated.js`, later `tests/applytuning.mjs` and `PROJECT_STATUS.md` |
| The files every branch edits (last 300 commits) | `index.html` 89 commits, `content.generated.js` 84, `src/contenttables.js` 83, `src/campaign.js` 76, `PROJECT_STATUS.md` 40, `src/camptune.js` 39, `src/campaignscene.js` 39, `tests/nodegame.mjs` 36 |
| Switches | 300 flags in `CAMP.flags`, 303 rows on the N panel, 66 hand-written "off in the harness" lines in `tests/nodegame.mjs` (longest line 1,067), 172 hand-written address readers (`?word=0`) plus 54 calls of the shared one |
| Tests that pin how the source is WRITTEN | 448 of the 757 test files read source files as text; 269 pin something in `index.html` (mostly script order); about 800 `.includes('...')` checks. Counted character windows (`[\s\S]{0,N}`): 10, three of them over 1,000 characters (the one in `campcardhold` was widened twice on 26 Dec) |
| How a Chrome suite was told from a node suite | by whether the file's text holds the word `cdp.mjs`: correct for all 99, but written nowhere a helper would see it. Two helpers ran Chrome suites by accident on 26 Dec by running `tests/*.mjs` |
| Things built again and again | a scene "hold" in 6 files; "seen once" kept in 45 separate `longhaul.*` storage keys across 34 files; key caps drawn in 15 files; no shared pop-word |

## The top problems, by minutes saved per change

1. **Nobody knew which tests to run, so they ran all or guessed.** The whole suite was 13 minutes at 4 at once (49 one at a time), and "the neighbours" was a guess: `applytuning` and `tidy` broke on 26 Dec for changes that never named them. Saves about 10 minutes a change. FIXED: `node tools/check.mjs` runs the fixed checks and only the suites that read the changed files, and says why each was picked.
2. **Every new switch edits nine shared lists at the same spot as every other branch.** `src/contenttables.js` conflicted on every merge on 26 Dec; `index.html` and `content.generated.js` are in 89 and 84 of the last 300 commits. Saves 5 to 15 minutes a feature and most merge conflicts. FIXED for new switches: a feature file and a scaffold (below).
3. **Chrome could be started by accident** (twice in one night, with Troy at the Mac). Saves the accident. FIXED: one written rule, tested, and a runner that refuses.
4. **Tests pin source text.** 448 files read the source as text; a line added between two pinned lines fails a test though nothing it proves changed ("three text pins moved", "the window is 100 characters wider"). Saves 5 to 20 minutes each time it bites. STARTED: the three big character windows now read the block by indentation (`tests/srcpin.mjs`); the 800 literal pins stay (see "next").
5. **The source is hard to diff and merge**: 2,823 lines over 300 characters, comments longer than the code they sit on, a `//` added mid-line eating five suites. And `PROJECT_STATUS.md` at 536 KB is read by every helper and edited by every hand-in. NOT FIXED on purpose: reflowing would conflict with every open branch (60 worktrees). Rule written down for new code; the status file needs Troy's word (below).

Lesser: the same small things are rebuilt each time (hold, seen-once, key caps, pop words); 7,152 globals with load order kept by `typeof` guards (it works, and a module system would mean a bundler, which is ruled out).

## What was changed (each one commit)

| | What | State |
|---|---|---|
| a | **One check command**: `node tools/check.mjs` | done |
| b | **Fast whole suite**: `node tools/suites.mjs run --all --jobs 8`, slowest first, JSON result; one rule for Chrome (`// chrome:` on line 2 of all 99 files), tested by `tests/suitekinds.mjs`, and the runner refuses a Chrome suite without `--chrome` and without an idle Mac | done |
| c | **Touched-suites map**: `node tools/suites.mjs touched`, from each suite's own text (paths, the names the changed lines sit in, imports), cached | done |
| d | **Less brittle tests**: three character windows replaced by "inside this block" (`tests/srcpin.mjs`) | partly (3 of 10 windows; the literal pins are not touched) |
| e | **No shared-list edits for a new switch**: `src/campfeature.js` collects feature files `src/feat_<id>.js` (flag, N-panel row, words, voice rule, harness-off, address word), tags kept in name order in one block of `index.html` | done for new switches; the 300 old ones are not moved |
| f | **Scaffold**: `node tools/new-feature.mjs <id> "<label>" [--master <id>]`, and `--remove <id>` | done |
| g | **Shared helpers** (hold, seen-once, pop word, key chip) | skipped: see below |
| h | **docs/CHANGING.md**, linked from the top of `PROJECT_STATUS.md` | done |

### d, each test changed and why it proves the same

- `tests/campcardhold.mjs`: was "`campStep(C, ` comes within 3,900 characters after `if (this.mode === 'play' && !C.result) {`". Now: the call is inside that `if` block (read by its indentation) and is the only such call in the scene. Stronger (a call outside the block now fails) and no longer moved by added lines.
- `tests/campshipsbigger.mjs`: was "`campShipK(` within 1,400 characters after `syncBay()`" and 2,600 after `syncRockets(`. Now: `campShipK(` is in the body of each of the two methods. The same claim, without the count.
- `tests/camphaledefend.mjs`: was "`campFleetQDefend` within 1,400 characters after `Y.hold = true;`". Now: both are in the same block and in that order. The same claim.

### e, what was and was not split

A new switch no longer touches `src/campaign.js`, `src/camptune.js`, `src/contenttables.js`, `src/voicepack.js`, `tests/nodegame.mjs` or `tests/applytuning.mjs`. It adds its own files and one line in the features block of `index.html`, which is kept in name order so two branches that add different features merge without a conflict (the same trick `content.generated.js` uses). The tuning tool (`tools/apply-tuning.mjs`) finds a feature's switch in its own file. With no feature file present the collected tables (300 flags, 303 rows, 3,162 lines of words, 79 voice rules, the panel's snapshot) are byte for byte what they were (one JSON dump before and after, the same hash).

The features block sits right after `src/camptunedraw.js`, not at the foot of the page: `tests/campquiet.mjs` pins the quiet screen's two files as the last scripts.

Not done: moving the 300 existing switches into feature files. Every open branch edits those lines; moving them would turn one night of saved conflicts into a week of them. The smoke list was already merge-free (a test declares itself).

### g, why skipped

The four patterns were read. Each existing copy differs in a way the bots can see or that only a browser can judge (the lesson's hold stops the sim's step, the pause holds timers, the card hold holds keys). Moving callers needs Chrome to see it is the same on screen, and the brief forbids Chrome while Troy is at the Mac. A helper nobody calls is dead code, so none was added. What exists already and should be reused: `campSpTeachHeld` (a hold before the step), `addrSwitch` and now `campFeatureOn` (the address word), `CAMP_NUMKEYS` and `src/data_controls.js` (key caps). Next time one of these is needed a fifth time, build the shared one first and move ONE caller with a Chrome look.

## Timings, before and after

| | Before | After |
|---|---|---|
| Whole node suite | 12 min 43 s (4 at once, the helpers' script); 49 min one at a time, about 35 by the gate | 9 min 12 s (8 at once, slowest first, one command, with a JSON result). The same 49 minutes of work: the Mac was busy with other helpers and its extra cores are slow ones, so 8 at once buys 28 percent, not half |
| A typical change (one rule file, e.g. `src/campquiet.js`) | the whole suite (12 min 43 s), or a guess at the neighbours | 27 suites in 22 s, plus 12 s of fixed checks: `node tools/check.mjs`, about 35 s |
| A change to a file every suite loads (`tests/nodegame.mjs`, `src/campaign.js`'s core) | the whole suite | still most of the suite: the tool says so, and it is honest |
| Fixed checks (content, hygiene, voice pack, economy, smoke list) | five commands by hand, the smoke list alone 20 s | one command, about 12 s |

## What Troy must decide

1. **`PROJECT_STATUS.md` is 536 KB.** Split it into a short "what is true now" page and an archive by month? It would speed every helper's start. It is his page, so not touched beyond one link.
2. **Move the old switches into feature files, a family at a time, when no branch is open on them?** It removes the last shared lists, at the cost of one careful night.
3. **Land this on main before the next batch of helpers**, so they get the check command and the scaffold.

## Next, with more time

- Teach the gate to run `node tools/check.mjs --all --jobs 8` in place of its serial loop.
- Replace literal source pins with behaviour checks, the worst files first (the 269 that pin `index.html` order: one shared "is loaded after" helper).
- A `// slow:` word on the 20 suites that are half the run, and split `slipdock`, `mission5fly`, `campminer` (each over 100 s) so 8 workers stay busy.
- One shared scene hold, seen-once store, pop word and key chip, each moved with a Chrome look.
- A line-length rule for NEW files only (160 characters, comments on their own line), checked by `tests/tidy.mjs`.

## Proofs (the final tip)

- **The game is unchanged.** The story bots of 1.1 and 1.2 (8 seeds, three players, with the page's switches and again with fight feel, sparks and the lean missions on), the nine-mission bot (levels 1 to 3, 3 seeds, plain and ace, with and without fight feel and sparks) and five seeded 200 s tick traces (plain, and with every view rule asked every tick) print the same bytes as on the tag `arch-base`: eight outputs, the same eight hashes.
- **The collected tables are unchanged**: one JSON dump of the flags, the rows, the words, the voice rules and the panel's snapshot, before and after, the same hash.
- **The whole node suite**, the content check, the voice pack test, the economy check, hygiene and the smoke list pass: `node tools/check.mjs --all`.
- **The scaffold**: two throwaway features made (one under the master `quiet`), the whole node suite passed with one in, both removed, the tree back to what it was.
- **No browser was opened.** The only source added to the page is `src/campfeature.js`, which does nothing until a feature file calls it, and none does.
