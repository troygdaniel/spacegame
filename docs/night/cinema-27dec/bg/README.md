# Cinematic look, part "bg": the backdrop and the finishing grade

Branch `cine-bg`, cut from tag `cinema-base`. Switch: `cinebg` ("Cinematic backdrop" in the N panel, group view), a row under the master `cinema`. `?cinebg=0` or `?cinema=0` gives the old picture back.

## What it draws

| What | Where | How |
|---|---|---|
| Nebula, two layers (a warped teal and amber cloud, bright wisps nearer) | `src/cinebgart.js` `cineBgNebulaPixels` | The sampler's `makeNebula`, painted once into a repeating tile; shown as a grid of plain images on the sky camera |
| Stars: 300 small clustered, 90 nearer, 26 bright (6 with diffraction spikes) that twinkle | `cineBgStarCanvas`, `cineBgSpikeCanvas`, `cineBgBrightPut` | Tiles painted once; the bright ones are 26 sprites |
| Fine dust, two layers, that drifts with the camera | `cineBgDustCanvas` | Parallax 0.34 and 0.62 |
| Worlds: a per-pixel lit sphere in the world's own tones, bands on a gas giant, an air rim, a soft terminator, craters on a rock, Saturn's ring and its shadow on the planet, glowing cracks on a lava world, Earth with sea, land and cloud, a sun with a corona | `cineBgPlanetPixels`, `cineBgPlanetSpec` | Painted once a world, the first time it is seen |
| The Moon's limb and the far Earth of Mission 1.1, and the ambush's rocks | `src/cinebg.js` `cineBgStory` | Found where `src/m1look.js` and `src/m1rocks.js` keep their pictures and re-dressed; those files are not changed |
| Belt rocks and rock pickups: shaded, cratered, rim-lit from the sun | `cineBgRockCanvas` | Baked for 16 turns, so the light is the sun's whatever way a rock is turned |
| The finishing pass: bloom by halving, soft-light grade, vignette, grain | `src/cinebgfx.js` | One WebGL post pipeline on the world camera and the sky camera; never on the HUD camera |

No story body was added. A mission with no body gets nebula and stars only.

## The contract for the other parts

**1. The shared light and palette: `CINE_LOOK`** (in `src/cinebg.js`; read only).

```
CINE_LOOK.sun      [-0.75, -0.66]    the sun's direction on the screen (x right, y down): upper left
CINE_LOOK.sun3     unit [x, y, z]    the same light in 3D (z toward the viewer); the worlds use it
CINE_LOOK.teal / .tealDeep / .tealLight      [30,104,114] / [4,17,27] / [128,206,204]
CINE_LOOK.amber / .amberDeep / .amberLight   [176,106,56] / [26,15,15] / [246,200,146]
CINE_LOOK.rim      [255, 240, 214]   warm rim on an edge facing the sun
CINE_LOOK.rimCool  [60, 170, 186]    faint teal on an edge facing away
CINE_LOOK.blast    [255, 176, 96]    what a nearby blast lights a hull with
CINE_LOOK.shadow   [6, 30, 40]       tint of a hull's dark side
CINE_LOOK.space    '#02050b'
cineLookHex([r,g,b])                 -> 0xRRGGBB for a Phaser tint
```

`CINE_LIGHT` is the same light under the name the ships part reads: `{ sun, warm, cool, blast }` (warm = rim, cool = rimCool), the same arrays.

An edge with outward normal `n` faces the light when `n . CINE_LOOK.sun > 0`. The view never turns, so screen and world agree.

**2. Bloom needs no call.** Anything the WORLD camera draws whose strongest colour channel is over about 0.68 of white glows (all of it at full white). Additive flames, bolts and blast cores are picked up by themselves; a dull hull is not. Things drawn screen-fixed (scroll factor 0) are on the HUD camera and are never graded or bloomed.

**3. A light, for a glow you do not draw yourself:**

```
cineBgLight(x, y, color, strength, life, radius)
  x, y       world px
  color      0xRRGGBB (default the blast's amber)
  strength   0 to 1, alpha at birth (over 1 widens it)
  life       ms, fades as (1 - age/life) squared; 0 or less = this frame only (call again each frame to follow a thing)
  radius     world px (default 70)
cineBgLightNear(x, y)  ->  [dx, dy, k] or null    the strongest light seen from a world point, for a second rim on a hull (one shared array: copy it if you keep it)
```

A fixed pool of 64, nothing allocated; a no-op with the switch off or outside a flying scene. Lights are drawn at depth 8, additive.

**4. Is it on:** `campFeatureOn('cinebg')`; `cineBgOn()` also says a flying scene has the backdrop up.

## Shared files touched

| File | Change |
|---|---|
| `index.html` | three script tags after `src/campworldback.js` (`cinebg.js`, `cinebgart.js`, `cinebgfx.js`); the feature tag was added by the scaffold |
| `src/campaignscene.js` | five added lines, each guarded by `typeof cineBg... === 'function'`: before the old backdrop in `create()`; after `spaceBackdropTick` in `update()`; after the world's picture is made in `drawPlace()`; after a rock pickup's picture is made; after a belt rock's picture is made. No old line is edited |
| `content.generated.js`, `content/text/feat-cinebg.md`, `src/feat_cinebg.js`, `tests/feat-cinebg.mjs` | made by `tools/new-feature.mjs` |

## For the merger

- The pass sits on cameras `main` and `cz-bg` of `src/camzoom.js`. If another part adds its own post pipeline to `main`, order matters: this one should run last (it holds the vignette and grain).
- The world camera's layer is transparent where nothing is drawn; an additive glow drawn into it is laid over the sky by ordinary alpha, as it always was with a camera effect on.
- Quality steps down by itself when the mean of 150 real frames is over 24 ms (2 full; 1 no grain, no pass on the sky camera; 0 no pass at all) and back up after 600 frames under 14 ms. `?cinebgq=0|1|2` pins it.
- Reduced motion: the grain stands still and the bright stars do not twinkle.
- The canvas renderer has no pipelines: the backdrop, worlds and rocks draw, the finishing pass does not.
- Turning the switch off in the N panel in flight puts the old backdrop and the old pictures back at once; turning it on dresses what is there.

## Where the numbers are not the sampler's (all in `CINEBG`, `src/cinebg.js`)

- The cloud is drawn at 0.84 and the wisps at 0.6 of the sampler's strength, and the vignette is 0.6 at the corner (the sampler: 0.72): at the sampler's strength a hostile at the edge of the view was hard to see.
- Bloom takes only what is brighter than 0.68 of white, at 0.8 of its strength (the sampler blooms its whole light layer: here the world's layer also holds hulls and worlds).

## Proofs (27 Dec 2026)

- The fixed checks of `node tools/check.mjs` pass (node --check, content build, hygiene, voice pack, economy pins, smoke list), and these suites: feat-cinebg, feat-cinema, features, campworldback, campworlddisc, campnav, campcockpitscene, camzoom, fillwindow, m1look, m1rocks. The 418 touched suites were run once before the last small fixes (the Mac was overloaded): five failed, two on timing under load and three on things since fixed; all five pass now. The whole touched set was not run again on the final commit.
- Bots, byte for byte against tag `cinema-base` (shasum): `m1deploy-bot 4 all page duel tough hard restless wary harder press quick`, `m2bot 4 all tough hard restless wary`, `onefight-bot --seeds 3 --min 2`, `campaign-bot --level 1,2,3 --seeds 2 --bots plain,ace --json`: the same with the switch off; the first two the same again with `tune=CAMP.flags.cinema=true;CAMP.flags.cinebg=true;`.
- In the page: the one-fight page stepped 1,500 ticks with thrust and trigger held, every ship's place, heading and hull hashed each tick: the same number with the look on and with `?cinema=0`.
- Frame time (1280 by 720, each stepped frame forced to finish on the GPU, on a Mac that was very busy with the other helpers): Flight Lab calm 10.7 ms with the look, 8.0 without; with 12 hostiles 12.8 and 10.2. About 2.7 ms a frame.

## Pictures here

`before-*` is `?cinema=0`, `after-*` the look: Mission 1.1 calm and in a fight, the one-fight page, Ceres, Earth, Saturn, and eight rocks at eight turns with one light.
