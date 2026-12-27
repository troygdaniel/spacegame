# Painted ships, the fleet (27 Dec 2026)

Troy: "make the ships look waaay better. they look good.. make them look amazing." He picked the sampler's take A, the painted model.
This is every class of the flying view but the pilots' own fighters, painted in that language. Branch `paint-fleet`, cut from tag `ships-base`.

## What is here

| File | What |
|---|---|
| `src/paintships_fleet.js` | The painters' kit (`PAINTFLEET`) and the Earth side and the neutrals: `carrier`, `freighter`, `tender`, `guard`, `bodyguard`, `patrol`, `miner` |
| `src/paintships_pirates.js` | `skiff`, `cutter`, `brute`, `tboat`, `pirateleader`, and the story's ships with no cockpit `skiff0`, `cutter0`, `brute0` |
| `src/paintships_aliens.js` | `raider`, `drone`, `gunship`, `lancer`, `tower`, `mother` |
| `tests/paintships-fleet.mjs` | 80 checks, plain Node, a stand-in `PAINTSHIPS` and a checking canvas |
| `docs/night/ships-27dec/fleet/*.png`, `render.cjs` | The contact sheets and the script that makes them |

Nothing is loaded by the page yet: no script tag was added, no shared file was touched. The game on this branch is the game of `ships-base`.

## For the merger

**Script tags, in this order, after `src/paintships.js`** (the fighters' file may come before or after these three):

```html
<script src="src/paintships_fleet.js"></script>
<script src="src/paintships_pirates.js"></script>
<script src="src/paintships_aliens.js"></script>
```

- **The keys are the game's kind names** (`u.kind`). A ship that wears `u.m2look` (`skiff0`, `cutter0`, `brute0`: the pale blank plate where the eye is) should be painted with that key.
- **Units.** `len` is the hull's length in the plain game's size table over 25 px (a pilot's 50 px fighter would be 2; the cruiser is 3.68, a skiff 0.684, the mothership 10). The framework should set `o.unit` = the hull's live length in px (CAMP.size, the size panel, the tough pirates' growth) over `len`. Every hull is centred on 0 with the nose at `+len/2`.
- **The bank is done by the painter** from `o.roll` (the hull squashed across the roll axis to no less than 0.4, the raised layers shifted). The framework must not squash these again.
- **The light** is `o.light`, a unit vector in the ship's frame, used as the sampler's `light()` uses the sun. The painters use their own copies of the sampler's `tone`, `mix` and `css` (the same numbers), not `o.tone`.
- **Cache key.** A picture depends on kind, the light's direction, the roll, `dmg`, `leader`, `ace`, and a little on `o.t` (bay lights, the patrol's light bar, lit pores blink in steps of 0.35 to 0.9 s). Frozen in a cache they are simply lit; a cache that wants them to blink adds a coarse time step to its key.
- **`o.leader`**: gold where the others wear pale trim, and a gold spine (the `pirateleader` kind is always gold). **`o.ace`**: bone-white slashes across both wings and a white nose. Both work on every pirate and alien.
- **The cruiser's turrets**: eight bases are painted where the sim puts the mounts with the 3D look on (`L3D_MOUNTS`); the scene's own barrels and flashes go on top. The flight deck, its three berths and the run off the bow are where `look3dMouth` and the deck spots are.
- **The sizes on the screen are the game's**: the patrol, the torpedo boats and the alien fighters are about 18 px long beside a 50 px pilot. They are painted for that (few, strong shapes) but they are small.
- `PROJECT_STATUS.md` has no line for this yet: the page does not load it. The merger adds one with the feature.

## The skip list

- `fighter`: the pilots' own fighters (Hale, Pim, Noor, the grey wing) are the core helper's, `src/paintships_fighters.js`.
- Not ship kinds, so not on any list: the escape pod (a rounded rectangle the scene draws), the resource caches, torpedoes, missiles and shots, the stations beside planets (world art), and the Long Haul's ships (another scene with its own pictures).

## How the kinds were found

`tests/paintships-fleet.mjs` reads them from the game itself: the keys of `SLOOK.K` (after the story put in the bodyguard and the three with no cockpit), `CAMP_LOOK`, `CAMP_LOOK_SUPPLY`, `CAMP.pirate.kinds`, `CAMP.torpedo.boats`, `CAMP.rival.kinds`, `CAMP.traffic.kinds` and `PIRATES`, and the kinds `campSpawn` names by hand. A new kind with no painter fails the test by name.

## The pictures

- `fleet-play-size.png`: the whole fleet at the size it is played, two headings each (the second banked), on dark teal, with a blue, an orange and a purple block the size of a pilot's fighter.
- `sheet-earth-neutral.png`, `sheet-pirates.png`, `sheet-aliens.png`: a row a class: play size beside the blue block, then large: clean, damage 1 banked, damage 2 as a leader, damage 3 as the ace.

Made with `CANVAS=<folder of @napi-rs/canvas> node docs/night/ships-27dec/fleet/render.cjs <out.png> <kind,kind,...> [line]`. No browser was used.

## Weak or unseen

- Not seen in the game: there is no framework on this branch, so nothing here has been on the real nebula, under the real flames, or beside the painted fighters.
- The aliens' orchid is the game's own alien colour and sits near Noor's purple in hue. They are told apart by the grown, curved outlines and the green light, which no other side has. If they are confused in play, the fix is one row (`PAINT.alien` in `src/paintships_fleet.js`).
- At 18 px the small aliens and the patrol are a few pixels of colour: the outline carries them, the detail does not.
