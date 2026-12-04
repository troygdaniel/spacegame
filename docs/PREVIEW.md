# The preview lane

Finished, committed work is served to Troy within seconds, from the agent's own worktree, BEFORE the gate. He tries it in the lab; only what he likes goes through the gate later. (Card `space-game-preview-lane`.)

## For an agent: publish after each commit

```
cd ~/dev/spacegame-9-<you>-<name>      # your worktree
git commit ...                          # the lane serves the files as they are; commit first anyway
bin/preview publish --card <card-id> --note "what to try"
```

`publish` first runs `node --check` on every .js/.mjs/.cjs file you changed against main, and parses every changed .json: a bad file stops it and registers nothing (a blank page costs Troy minutes). If `content/` changed and `content.generated.js` is not what a build makes, it runs `node tools/build-content.mjs --seal` for you and says so: commit that file. It then registers the lane (name = your worktree's folder minus `spacegame-`, or `--name`) and prints the URL. Publishing again is the same URL: the open page reloads by itself. `bin/preview list` shows the lanes, `bin/preview remove NAME` takes yours off. The main checkout cannot be published (it is the lane `main`).

## For Troy

Open `http://127.0.0.1:8820/`. The first lane is `main` (what you play now); each other lane has its agent, card, the head's short hash and subject, and the minutes since its last commit. A click opens that lane's game in the lab (`?lab=1&preview=1`). While the page is open it asks the lane every 2 s for its version. **The page never reloads by itself** (you said it is hard to play): when an agent publishes a NEW COMMIT, a small pill "New version ready: press R or tap" shows at the top right and you decide. A tap reloads; R reloads too, but only out of a flight (in a fighter R is the missile key, so there it is a tap only). Editing a test, a doc or an uncommitted file shows nothing. The address stays, so the lab stays a lab, and your lab settings (the browser's own storage for `127.0.0.1:8820`, shared by the lanes, separate from your game on its own address) are kept. Only pages with `?preview=1` in a lane path poll; nothing else does.

## "Save my numbers"

After tuning in the lab: `bin/lab defaults` reads the rows that differ from their defaults through the lab link (8801), prints each (row, default, your value, the table and line it lives on) and writes `defaults-YYYYMMDD-HHMM.json`, `.txt` (a "Copy my settings" block) and `.md` into `~/dev/spacegame-night/lab`. `bin/lab defaults --card` prints a ready card text for the agent who owns the table: set these defaults, keep the rows, re-pin tests; the block is in it, and `node tools/apply-tuning.mjs --write FILE` bakes it in.

## Where things live and the rules

- `tools/preview-server.mjs` the lane server (`node tools/preview-server.mjs [--port 8820]`), 127.0.0.1 only, GET and HEAD only, the Host header must be 127.0.0.1 or localhost. `GET /preview/version/<lane>` answers `{head, mtime}` (the head decides; the mtime, of src, content and index.html only, is for people).
- `tools/preview-publish.mjs` and `bin/preview` the publishing; `src/camppreview.js` the page's poll and pill; `tools/lab-defaults.mjs` and `bin/lab` the defaults.
- The registry is ONE file outside the repo: `$PREVIEW_DIR` or `~/dev/spacegame-night/preview/lanes.json` (`{name: {path, card, agent, note}}`), read at every request, replaced whole (never half-written).
- A lane's path must be a git worktree of the game (the same common git dir as the main checkout) and a name must be letters, digits, `_` or `-`; `main` cannot be replaced. The server serves only files under that path, never `..`, a dotfile, `.git` or `node_modules`, only html, js, css, json, images, audio and fonts, and never a link that leads out of the lane. No key and no environment variable is read or sent.
- Troy's lab link (`tools/lab-server.mjs`, 8801) is a different server and is never touched by any of this.
- Tests: `tests/previewserver.mjs`, `tests/previewpublish.mjs`, `tests/camppreview.mjs`, `tests/labdefaults.mjs`.
