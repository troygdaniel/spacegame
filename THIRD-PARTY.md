# Third-party software

Long Haul ships one third-party file, `phaser.min.js` (Phaser 3.80.1, which has one dependency of its own, inlined in it). Everything else is written for the game: ships, stations, planets and effects are drawn in code and sound is synthesized. The one exception is the folder `art/` (Troy, 8 Dec 2026): pictures rendered from four 3D models by other people, credited below; there are no other image or audio files. The game makes no network requests.

Both components are MIT licensed. The texts below are copied from the upstream repositories at the release tags named here, not written from memory.

## Phaser 3.80.1

- File: `phaser.min.js`, vendored and unmodified.
- Project: https://github.com/phaserjs/phaser (https://phaser.io)
- Licence: MIT, `LICENSE.md` at the `v3.80.1` tag.
- Checked: `phaser.min.js` is byte-identical to `dist/phaser.min.js` at the `v3.80.1` tag (SHA-256 `62081f6a1b51d040473f919ffedef9009953c20833518e146da5a8d1c9405ea8`). The vendored file carries no licence banner of its own, which is why the text is kept here.

```
The MIT License (MIT)

Copyright (c) 2024 Richard Davey, Phaser Studio Inc.

Permission is hereby granted, free of charge, to any person obtaining a copy of
this software and associated documentation files (the "Software"), to deal in
the Software without restriction, including without limitation the rights to
use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of
the Software, and to permit persons to whom the Software is furnished to do so,
subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS
FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR
COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER
IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN
CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
```

## eventemitter3 (inside phaser.min.js)

- Phaser's only runtime dependency (`"eventemitter3": "^5.0.1"` in Phaser 3.80.1's `package.json`); its code is inlined in `phaser.min.js`.
- Project: https://github.com/primus/eventemitter3
- Licence: MIT, `LICENSE` at the `5.0.1` tag.

```
The MIT License (MIT)

Copyright (c) 2014 Arnout Kazemier

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## Ship pictures in `art/` (CC Attribution 4.0)

The pictures are renders of these Sketchfab models (the model files are not in this repository; `tools/blender_glb.py` and `tools/blender_sprite.py` made the pictures). Each is licensed CC Attribution, so the credit stays with the pictures. The cruiser's colours were darkened in the render.

- `art/title-cruiser.png` and `art/ship-cruiser.png`: "Corinth Cargo Transporter" by Yvo Pors, https://sketchfab.com/3d-models/corinth-cargo-transporter-7614d85856f6477ba2a603970dcbb0dd
- `art/ship-basic.png`: "Futuristic Airfighter CGPT-14" by Jungle Jim, https://sketchfab.com/3d-models/futuristic-airfighter-cgpt-14-465f02d3fbb94410bf51a92c5514cd31
- `art/ship-enemy.png`: "EAS Badger" by Chris Clark, https://sketchfab.com/3d-models/eas-badger-5b143079f74e4722a654b9dd798ca24a (the maker's take on a Babylon 5 ship: for private play only; replace before the game is published)
- `art/ship-military.png`: "Heavy VTOL gunship" by Kai Xiang, https://sketchfab.com/3d-models/heavy-vtol-gunship-86d336e0fa6f40329de8cda4a71d8a17

## Generated video in `art/genie/` (an experiment, off by default)

- `art/genie/intro-wing.mp4`: generated with Google Genie 4 from a text description of the game's own ships (Hale's blue fighter, the cruiser Long Haul, Noor's purple and Pim's orange fighters), 28 Dec 2026. No other person's picture, model or music was given to it, and its sound is its own. It plays only behind the address `?genieintro=1` (`src/genieintro.js`, `docs/INTRO.md`); check the generator's terms before the game is published with it.

## Music

- 'Legionnaire' (2022 Remaster) , 'Titan', 'Machina', 'Juggernaut', 'The Fury', 'Decoherence', 'The Old Ones', 'Starfire' and 'Eyes In The Void' by Scott Buckley, all released under CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). www.scottbuckley.com.au. Cuts of them play under the intro film and in the missions: the files in `music/` (what was changed: `music/README.md`).
