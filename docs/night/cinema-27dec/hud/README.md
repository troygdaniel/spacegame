# Cinematic HUD (27 Dec 2026)

The glass HUD of look B, over the flight and on the screens round it. A restyle: no element, word, place, size or rule of the screen is changed.

Switch: the row "Cinematic HUD" of the N panel (group View), under "Cinematic look". `?cinehud=0` or `?cinema=0` turns it off. Off, the page has no class and no token, no rule of the stylesheet applies, and the canvas draws as before.

## Files

| File | What |
|---|---|
| `src/feat_cinehud.js` | the switch (child of `cinema`) |
| `src/cinehud.js` | THE TOKENS (the table `CINEHUD`: colours, glass, blur, radii, the type scale, the canvas numbers), the class on `<html>`, the canvas words' typeface |
| `src/cinehud.css` | the look of everything the page draws; reads only `--cine-*` |
| `src/cinehuddraw.js` | the canvas half: the panel, his brackets, the hull bar's lift |
| `tests/feat-cinehud.mjs` | the checks |

Shared files touched: `index.html` (one stylesheet line after `campbaycount.css`; the scaffold's tag in the features block; `src/cinehud.js` right after `<!-- /features -->`; `src/cinehuddraw.js` after `src/rvbfix.js`, before the quiet screen's two, which must stay last) and `src/hud.js` (one guarded line at the top of `hudPanel`).

## Tokens, for a later screen

Use `var(--cine-...)` in CSS under `html.cinehud`, or `CINEHUD.css[...]` and `CINEHUD.canvas` in a script. Amber is the player and what to do, teal the shield and the friends, the game's own pink-red the enemy.

- Glass: `glass` (a flight panel), `glass-menu` (a card), `glass-deep` (a pill over open sky), `glass-tile`, `frost` (the backdrop filter), `line`, `line-strong`, `shadow`, `shadow-card`
- Ink: `ink`, `soft`, `mute`, `key-ink`
- Colour: `amber`, `amber-pale`, `amber-deep`, `hot`, `gold`, `teal`, `teal-pale`, `teal-deep`, `friend`, `friend-deep`, `mine`, `red`
- Radii: `r-chip`, `r-panel`, `r-card`, `r-pill`. Motion: `in`
- Type (em of the root): `t-label`, `t-small`, `t-body`, `t-strong`, `t-head`, `t-title`, `track-label`

The stylesheet sets no font size: `src/rvbtext.css` keeps every flight size over the 11 px floor, and Text size multiplies each root.

## For whoever adds the finishing pass (grade, bloom, grain)

Everything in the first list is PAGE ELEMENTS over the canvas (z-index 5 and 6): a pass on the canvas cannot touch them.

- The page HUD (`.ph-root`): goal and start line, radio panel, stock, crew cards and their numbers, the multiplier chip, hull and shield bar, flying prompts, key strip and hint chips, pills of places and of ships off the screen, the Q lists, the live sliders
- The menus (`.sc-root`): title, pause, Settings, Keys page, cards (briefing, win, lose), the Tab map's panels, Flight School

These are drawn ON THE CANVAS by Phaser, on the scene's one camera, and must stay above the pass or be left out of it:

| Element | File | Depth | Fixed to the screen |
|---|---|---|---|
| Ship marks (rings, chevrons) | `src/campshipmark.js` | 4.6 | no |
| The wing's tag under his ship ("Guard") | `src/campwingtag.js` | 6 | no |
| The feel pieces' marks | `src/campjuice.js` | 7.6 | no |
| His own brackets | `src/rvbmark.js`, redrawn by `src/cinehuddraw.js` | 7.9 | no |
| The target's brackets | `src/camptargetdraw.js` | 8 | no |
| The bomber's ring and tag | `src/campbombermark.js` | 8.5 | no |
| The key hint by a ship | `src/campkeyhintdraw.js` | 9 | no |
| The reticle and its count | `src/campreticle.js` | 59 | yes |
| Spark hint, one-fight words and warning | `src/campsparksdraw.js`, `src/camponefightdraw.js` | 60 | yes |
| The arrow to a target off the screen | `src/camptgtarrow.js` | 63 | yes |
| "N changed" mark | `src/camptunedraw.js` | 101 | yes |
| The speaker's line (name and words) | `src/campfightradiodraw.js` | 102 | yes |
| A toast with no page panel | `src/common.js` | 299, 300 | yes |
| The N panel | `src/camptunedraw.js` | 320 and up | yes |

The ships are at depth 4 and 5, so "everything from 4.6 up" is the HUD. A second camera for those depths, or a pass that stops under 4.6, keeps them sharp.

## Not reached

- Colours of the canvas marks (the target's brackets, the reticle, the bomber's ring, the arrows, the bars over a ship): only their words changed typeface. They are the game's enemy and warning colours already.
- The ready room and the walk's wall boards (`CampHub`, `WalkIn`, `.rrl-on`, `.rrl-pg`): boards in the world, monospace on purpose. They take the palette's tokens, not the glass.
- The Long Haul's canvas screens (station, shop, galaxy map, surface): the panel is the new plate, the words stay monospace (their columns are set with spaces).
- The moment before the scripts have loaded: the page background follows the switch only once `src/cinehud.js` has run.

## The overlap at Text size Larger, fixed (only while the switch is on)

His hull and shield bar, the start line and the flying prompts (bottom centre) could lie on the pill of a ship off the screen, and two such pills on each other. Now a plate that meets a pill stands just over it, and of two pills that meet the later one stands over the earlier (`cineHudLift`, CSS `translate`; eased, a cut under reduced motion). `before-larger-*.png` shows it, `after-larger-*.png` the fix.

## Pictures (headless muted Chrome, stepped; `before-*` is `?cinehud=0`, `after-*` the default)

`calm-key1` (calm flight after pressing 1), `fight`, `pause`, `settings`, `npanel` (canvas), `keys`, `larger-calm-key1` and `larger-fight` (Text size Larger), `bright-fight` and `bright-pause` (a bright amber and teal picture put behind the HUD, to test the glass on the coming backdrop).
