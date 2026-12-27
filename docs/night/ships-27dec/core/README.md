# Painted ships, the framework and the fighters (27 Dec 2026)

Troy: "make the ships look waaay better. they look good.. make them look amazing. including how they fly." He picked the sampler's take A, the painted model, "without the lines coming from the wings". Branch `paint-core`, cut from tag `ships-base`.

## What is here

| File | What |
|---|---|
| `src/paintships.js` | `PAINTSHIPS` (the painters by kind, `add`), the options a painter is handed, the cache, the scene's hook `paintShipsSync` |
| `src/paintships_fighters.js` | `fighter` (Hale, Pim, Noor, the grey wing) and `haleship` (the longer ship Hale flies from mission 1.2 on) |
| `src/paintfly.js` | how they fly: the bank, the nose's lead, the nozzles' heat, the afterimage on a boost |
| `src/feat_paintships.js`, `src/feat_paintfly.js` | the switches `paintships` and `paintfly` (under it) |
| `tests/feat-paintships.mjs`, `tests/feat-paintfly.mjs` | plain Node |
| `fighters.png`, `render.cjs` | the contact sheet and the script that makes it: `CANVAS=<folder of @napi-rs/canvas> node docs/night/ships-27dec/core/render.cjs . out.png` |

## The hook lines in shared files (one guarded line each)

- `src/campaignscene.js` sync(): `paintShipsSync(this, u, sp, F)` after the pirates' solid look, before ace flight's pass.
- `src/look3dpaint.js` look3dSync and `src/campnicefoes.js` niceFoesSync: stand back from a ship that `paintShipsWears`.
- `src/look3d.js` look3dQuiet: the Campaign's own engine pictures stay quiet for one of his ships that wears a painted picture, as they were under the 3D look (its exhaust is the cinematic flame and ribbon, and the nozzles' heat).
- `src/aceflightlook.js` campAceLookShip: a sprite with `_ps` is treated as the other painted ones (only nearer, farther and shade).
- `src/camppilotlooks.js`: no stripe over a sprite with `_ps`. `src/artpics.js`: the rendered cruiser picture leaves a painted cruiser alone.
- `src/camphalelook.js`: the white repaint is off while painted ships are on (`paintShipsNoWhite`), and Pim's gold tint is not laid over his painted fighter.

## For the merger

- Script tags: `src/paintships.js` first, then the painters' files in any order, then `src/paintfly.js` (already in `index.html` after `src/cineships.js`; put the fleet's three after `src/paintships.js`).
- The bank is the painter's: the framework hands every painter `o.roll` and never squashes a picture. `o.unit` is the hull's live length in px over `painter.len`.
- The cache key has kind, pilot, side, leader, ace, the heading's step (24 round the circle), the bank's step (0.14 rad), the damage step, a time step and the picture's size. A painter that says `anim: 0` has no time step; one that says nothing gets `o.t` in steps of 0.5 s (its lights blink, and its pictures are painted again each step).
- Optional on a painter: `eng: [[x, y], ...]` the nozzles in its units (the heat lights of `src/paintfly.js` sit there; none given, none drawn) and `glow(pilot, u)` their colour.
- The cruiser's rendered picture (`art/`) no longer covers her once a `carrier` painter is registered; while the launch or the docking plays close (`scene.bayPlay`, `scene.mode === 'bay'`) every ship keeps the 3D look it had, so the deck show is unchanged.
- A size that grows a single ship (not its kind's row in `CAMP.size`) is not read: the painted hull is the table's length for its kind.

## Proofs

- `node tools/check.mjs`: the fixed steps and the touched node suites.
- Bots, byte for byte against tag `ships-base` (shasum): `m1deploy-bot 4 all page duel tough hard restless wary harder press quick`, `m2bot 4 all tough hard restless wary`, `onefight-bot --seeds 3 --min 2`, `campaign-bot --level 1,2,3 --seeds 2 --bots plain,ace --json`: the same; the first two the same again with `tune=CAMP.flags.paintships=true;CAMP.flags.paintfly=true;`.
- `tests/feat-paintships.mjs` and `tests/feat-paintfly.mjs` step a seeded battle with every ship synced through the hook each tick, painted, level and off: the same battle.

## Weak or unseen

- NOT SEEN IN THE GAME. The owner was at the Mac, so no browser was run: the painters were looked at offline (`fighters.png`), the hook only through stand-in scenes in Node. The first look in the real page should check the size on screen, the nozzle lights' place, and that no second flame shows on the ship he flies.
- The launch and docking played close, the landing ghost, the hangar and the walk-in scenes still show the ships of before; a fighter pops to its painted picture when the flight begins.
- With ace flight on, a full roll or a loop is shown by folding the roll onto the painted (top) side and shortening the hull; there is no painted belly.
- The light on a hull moves in 24 steps round the circle and the bank in steps of 0.14 rad: at 3x zoom a step may be seen as a small pop.
