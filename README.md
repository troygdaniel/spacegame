# Spacegame (working title: Long Haul)

**An AI helper (ChatGPT) reading this? Start with [`docs/FOR-CHATGPT.md`](docs/FOR-CHATGPT.md): one page, what is true, what is decided, how to send an idea.**

A browser 2D top-down space game with two modes on one title screen, in plain JavaScript on Phaser 3. **No build step, no network, no image or sound files**: every ship, station and planet is drawn in code and every sound is synthesized.

- **The Campaign** is where the work is now: a **Homeworld-style commander game** with **X-Wing's scripted missions**. You fly Earth's cruiser, a big slow carrier, and direct its small ships. Three levels, nine missions, a story about an alien outpost.
- **Long Haul** is the first game, an Elite-flavoured trader and rescue game: walk a station, take a call from the board, fly out, fight pirates, land on a planet, bring someone home and get paid. It is finished and shares the engine.

Licence: MIT (see `LICENSE`; the one bundled library is listed in `THIRD-PARTY.md`).

## Start here

| If you want to know | Read |
|---|---|
| What works today, what is being built, what is open | [`PROJECT_STATUS.md`](PROJECT_STATUS.md) |
| What comes next, what is benched, what is out | [`ROADMAP.md`](ROADMAP.md) |
| How it is built and why | [`ARCHITECTURE.md`](ARCHITECTURE.md) |
| Every Campaign rule and number | [`docs/CAMPAIGN.md`](docs/CAMPAIGN.md) (balance: [`docs/CAMPAIGN-TUNING.md`](docs/CAMPAIGN-TUNING.md)) |
| How an AI helper (you, ChatGPT) should work with this project | [`docs/WORKING-WITH-AI.md`](docs/WORKING-WITH-AI.md) |
| Rules for AI agents that change the code | [`CLAUDE.md`](CLAUDE.md) |
| How to contribute a change | [`CONTRIBUTING.md`](CONTRIBUTING.md) |
| Long Haul's design | [`docs/UNIVERSE.md`](docs/UNIVERSE.md), [`docs/ECONOMY.md`](docs/ECONOMY.md) |

## The Campaign in short

**Premise.** The Earth cruiser, a mining ship turned warship, is drafted into a war with an alien fleet. Missions run from the Moon to the asteroid rim (level 1), through the warp to Alpha Centauri and an ancient relic (level 2), to the alien home world (level 3), and end on a reveal: *this is not their home, it is an outpost.*

**What you do.** You fly the cruiser yourself (the arrow keys, hold Space to fire its eight turrets, Enter a homing missile) and **command the rest**: three named pilots, Wedge, Kara and Apollo, each flying a fighter as strong as a squad (attack, guard, escort a convoy, mine), the convoys themselves (tuck in, hold, run). You give orders with two keys (`Q` picks who, `W` gives the order: attack, guard or form up), from the cruiser's short list (`S`), or by typing to the ship's computer. Between missions you are in a **ready room** where you read briefings, spend ore on ships, and see your rank. After each battle you pick one of three alien technologies.

**The ideas that make it a commander game.**

- **Power management is gone** (card `space-game-power-removed`, Troy, 23 Nov 2026: "he never uses it"). Weapons, shields and engines run at the balanced setting; the shield (150 points) still mends by itself, 3 a second after 3 seconds with no hit. The three gauges at the top right (shields, speed, lasers) are plain dials with no pip bars. The code is kept behind the switch `CAMP_POWER` in `src/data_controls.js` (`campPowerSet`), and the tests of it run switched on.
- **No pilot pop-ups.** Nothing asks you for orders: the miner's call in 1.1 is one plain radio line, and you send squads with the ordinary order keys.
- **A mission is a sequence of questions.** Mission 1.1 is the finished example: a patrol turns back, a distress call, an ambush with torpedo boats, a pirate leader who duels your cruiser. Something happens about every minute.
- **Objectives and bonuses**, a score, and ranks that grow your wing.
- **Ore and credits.** Ore is what the cruiser carries (2,500 at the most): the wing mines it, and it pays for repairs in flight. An outpost buys it for credits, which have no cap and are spent at a station: the dock's repairs and the refit's extra fighters take credits first, then ore.

The state of each system is in [`PROJECT_STATUS.md`](PROJECT_STATUS.md).

## Play

Open `index.html` in a browser (Chrome is what it is tested in). Double-clicking the file works; if you prefer a server, run `python3 -m http.server` in this folder and open http://localhost:8000. If you are editing the markdown in `content/`, run `node tools/serve.mjs` instead (http://127.0.0.1:8787/): it rebuilds `content.generated.js` when you save and the page reloads on **R** (see `docs/MODDING.md` section 4).

On the title screen, **K** opens the Campaign; **Enter** starts the lit game (the Campaign is lit first; Up and Down or Left and Right move the light to Long Haul); a click on a panel starts that mode. No other key starts a mode (so Alt+Tab or a stray key does nothing). Address options: `?campaign=N` opens Campaign level N at once; `?debug=1` turns on the Campaign's tuning keys. Your own ships, the cruiser and the three pilots, are drawn in a 3D-from-above look (lit, banking in turns, with a soft shadow, a flare and a bending exhaust, the fighters parked on her deck and launching and landing) and the characters' radio chatter is on: both are on for everyone since 29 Nov 2026. `?look3d=0` and `?chatter=0` turn them off (Settings, Flight, 3D look and Settings, Sound, Chatter do the same and are kept in this browser). `?longhaul=new` is the new Long Haul (see PROJECT_STATUS).

## Controls

The game's own **H** page lists every key; it is built from `src/data_controls.js`, the one table of keys.

### Campaign

Two lists with a key, and one order key. **`Q` puts the view back on the cruiser and opens the cruiser list** under the **Q CRUISER** title at the top left (the title never leaves; the shield bar, the hull bar, the ore count and the missiles sit above it; the list has no heading and no counter) (Fly to the goal, Fly to the target, Mine ore (the pilots mine the nearest ore by themselves, no field to pick), Dock at the outpost where there is one, Repair hull, Emergency shields, and Form up on me as the last row): **each row has a number chip, and `1` to `6` do that row at once with no list open (a digit within 1.5 s of `W` or `E` still belongs to that pick); `Q` repeats your last order, and with none yet it shows the row as a reminder**; the arrows keep flying and `M` keeps firing a missile while it is open, `Up` and `Down` do not drive it, and `Esc` closes it (so does the fade, after four seconds untouched), **`E` picks a friendly**, **`W` opens the fleet pick** and **`Enter` is the one order** (`[`, `O`, `P`, `U`, `I`, `T` and `X` are free). **The three pilots start each mission already out beside the cruiser**; there is no Launch key or row any more: **an order to a pilot in the bay launches that pilot** (`W`, or the cruiser list's Mine ore). Pick who takes the order with `Q` (All pilots, Wedge, Kara, Apollo, round), one target with `]` `\` (an enemy) or `[` (a ship you protect) or a click on an outpost or planet on the `Tab` map, then press `W`: it **attacks** the enemy picked, **guards** the friendly picked, or with nothing picked **forms up** on the cruiser. There is no recall: the pilots stay out, and one badly hurt (under a quarter of its hull) flies home by itself, is mended for 20 s and comes back out. The fleet, all-squads, ship, power and autopilot lists are deleted for good (card `space-game-delete-off-lists`, Troy, 24 Nov 2026; the git tag `lists-before-delete` is `main` as they stood): `S` is the one list with a key, and Dock at the outpost is a row of it. The convoy has no key (its list was a row of the fleet list): say or type its orders ("tuck in", "run for it", "hold here", "carry on").

| Key | What it does |
|---|---|
| `Q` | **opens the cruiser's order list** (it gives no order, and nothing repeats; the numbered orders are always on show, small and dim, in a thin line along the top of the screen, and `Q` brightens it) as one row beside the left panel: 1 Goal, 2 Target, 3 Dock ... a digit does it at once, and `1` to `6` do it with no list open, unless a `W` or `E` pick is within 1.5 s; **what the cruiser does itself**: the pilots are the miners, so mining is `W` a pilot, `E` a rock field, `Enter`): Fly to the goal (it burns by itself on a long leg with no hostile near, the pilots towed along in formation, and drops out when one comes near), Fly to the target, Dock at the outpost (where there is one), Repair hull (mends the hull for ore, anywhere: 60 ore for a whole hull, over 8 s; grey with the reason when the hull is whole or the ore is short), Emergency shields (fills the shields at once for 50 ore, ready again after 20 s), Form up on me (all pilots form up on the cruiser at once, whoever is picked; the held target stays held). Reload missiles and Warp blink are not on the list now (`R` still queues a missile; the blink is switched off with its tech: card `space-game-keys7-trim`). The list closes by itself after four seconds untouched |
| (no key) | **power**, **autopilot**, **ship**, **fleet** and **all squads**: these lists are deleted (card `space-game-delete-off-lists`); the pips and `J` `K` `L` are switched off for good (card `space-game-power-removed`). Fly to the goal burns by itself from the cruiser list, and the map (`Tab`, `Enter` flies there) is the other way to fly |
| Arrow keys | fly the cruiser: Up thrust, Left and Right turn, Down brake (the Q list leaves them to the ship) |
| `Space` (hold) | the turrets fire at ships in reach; they never fire on their own |
| `Shift` (hold, with thrust) | the cruiser's boost: above its top speed (210 to about 330 px/s) while an energy store lasts (four seconds from full; it refills after a pause, and when it runs dry the boost is locked until a quarter is back) |
| `Z` | a homing missile at the picked enemy; **with none picked it picks the nearest enemy and fires at it** (that enemy is the target now). It was `M` until 26 Nov 2026 (so that the left hand fires missiles and reloads, `R`) and `Enter` before that; `M` does nothing in a battle (the sound switch is in Settings, `S` on the pause card). The Long Haul keeps its own `Z` (flight assist) |
| `C` | take the stick of a pilot's fighter (the pilot the `W` pick names, else Wedge) and fly it with the Long Haul ship's feel; `C` again hands it back. The cruiser keeps its last order and its turrets fire by themselves while you are away; the targets, the km, the sounds and `Z` (the missile leaves your fighter) are the fighter's. The fighter's gun aims itself at a hostile within 20 degrees of the nose (a thin mint ring shows where it is aimed; the cone is a row on the `N` panel, 0 to 30 degrees, 0 is aim yourself) |
| `R` | queue one missile to build, 20 ore each; press again to queue more, up to the empty slots. Since 17 Dec 2026 the ship rebuilds the rack by itself while there is ore over the shield's reserve of 100, so R is no longer needed (also a row of the Q list) |
| `]` `\` | the **enemy** you have picked (the target): `]` the next enemy, one way round, nearest the cruiser first (after a pause of two seconds with no `]` the next press starts again from the nearest), or `\` the nearest threat. A red bracket marks it, its name is written beside **] HOSTILES** at the top right, and the details under that title (a picture, its type, hull and shield, how far, what it is doing) open for a few seconds and fade; with no hostile left the title says NO HOSTILES. `E` engages it, Fly to the target flies to it, `Enter` fires at it |
| `W` `E` | **on the game's page now (Troy, 17 Dec 2026; `src/campwemouse.js`; `?wemouse=0` puts the two picks of the next two rows back): `W` and `E` order the wing, and the mouse says at what.** **`E`**: the order that fits what the mouse is on: an enemy, **attack** it; a ship of yours (a miner, an escort, the transport, Hale, the cruiser), **guard** it; a rock, **mine** it; a planet or an outpost, guard the place; empty space, **fly there and hold**. With the mouse off the play area it goes for Hale's target, else the nearest enemy. **`W`**: **Form on me**: the wing comes back to Hale and keeps station on him (it was row 2 of the `Q` list, With me; the list is now 1 Fly to the goal, 2 Defend the cruiser, 3 With me (or W), 0 Dock, always on show as a strip at the top left; row 3 came back on 18 Dec 2026 and does exactly what `W` does, `?withme3=0` takes it off). **A right click orders only who is picked** (18 Dec 2026; `?m1deploy=0` for the old click): pick a pilot's or the cruiser's crew tab, then right click (or, for the cruiser, `E`) on an enemy, a ship of yours or a spot; with nobody picked a right click gives no order. The whole wing answers; a **left click on one of your fighters** first narrows the next `W` or `E` to that pilot (the pick ends with the order, on `Esc`, or on a click on empty space). A mark fades on the target (a bracket: attack; a ring: guard; a chevron: fly to) and the wing answers on the radio. A pilot the story is flying is not taken off his job. |
| click a crew tab | **the four tabs at the left edge (Hale, Pim, Noor, Cruiser; `src/campcrewtabs.js`; `?crewtabs=0` takes them away)**: they grow into full tiles when the mouse nears the left edge. Pim's or Noor's: the next `W` or `E` goes to that pilot alone. Hale's, or the picked one again: the whole wing. The cruiser's: she is selected, as a left click on her selects her. **The camera swings to the ship whose tab was clicked** (Pim, Noor or the cruiser) and follows it while it stays picked; Hale's tab, the picked tab again, `Esc` or any flight key brings the view back to Hale, who flies on his own keys the whole time (`src/camptabcam.js`; `?tabcam=0` leaves the camera where it is) |
| `W` | the **fleet pick**: **the first tap of `W` picks all pilots** (the default) and opens the pick; **each press after it steps who** takes the order: Wedge, Kara, Apollo, all pilots again, round; the pick stays open; **a digit `1`, `2` or `3` jumps straight to that pilot and closes the pick** (there is no `4`: all pilots is the first tap, and all three digits are lit when they all take the order). A digit with no list open does nothing; the pick fades like the cruiser list. A green square marks a pilot for a few seconds. No ship you protect is in this list. **On a lab or lane page** (`CAMP.flags.halepick`, `?halepick=0`) `1` is Noor, `2` Pim and `3` **Hale**, the one you fly: `Enter` gives him the same orders, flown for him until you touch a flight key; `W` on its own is all three, Hale too, and until you have pressed `W` an order goes to Noor and Pim only |
| `E` | the **friendly** you have picked, like `W` for the pilots (card `space-game-keys8-e-digit`): a tap steps through the **ships you protect** in their numbers and keeps the pick open (the pick fades after a few seconds); `E` then a digit **`1` to `9`** jumps straight to that ship and closes the pick. Each ship has a number for the whole mission, in the mission's own order (1.1: the Transport is `1`, the miner `2`; 1.2: the miners `1` and `2`, then the **rock fields** `3` to `6`; 1.3: the haulers `1` `2` `3`, each when it comes); a ship that is lost keeps its number, which goes dark and does nothing, and the others keep theirs. The digits are in the details of **FRIENDLIES** (the left stack, under FLEET) while the pick is open. No outpost or planet is in the pick: click one on the `Tab` map to hold it. **Only one target is held at a time:** picking a friendly lets the enemy go, and picking an enemy lets the friendly go. The friendly's name is written beside **FRIENDLIES**, with its details under it as for an enemy (NO FRIENDLIES when there is no ship to protect and no place held) |
| `Enter` | the one order key, given by who you picked: an **enemy** picked, **attack** it; a **friendly** picked (a ship you protect, or an outpost or planet you clicked on the map), **guard** it: they fly beside it; a **rock field** picked (`E` then its number: the fields are numbered after every ship, "Rock field 1" ...; in **1.2**, where ore is the goal, they come first: `E1` to `E4` are the fields and the miners are `E5` `E6`; where **no ship** is on the row (2.1 to 3.3) `E1` is **your own cruiser**, `W` a pilot, `E` `1`, `Enter` = guard her, and the fields follow as `E2` `E3`), **mine** it: the pilots are the miners; **nothing** picked, **form up** on the cruiser. **`Enter` twice** (a second `Enter` within a second of one that was taken, for the same picks) switches the order just given to its **secondary**: a ship you protect, guard then **escort**; a rock field, mine then **guard** it; an enemy, the picked pilot attacks then **the whole wing** does (the line under the left panel shows it dim before you press: *Wedge  guard  Miner 1  ⏎⏎ escort*). With a pilot picked the order goes to that pilot alone, with All pilots to all three. **An order to a pilot in the bay launches that pilot.** `G` is free: there is no recall; `Enter` gives it only when no card, briefing or list that takes `Enter` is open, and not for a moment after a card closes (the pilots stay out; a badly hurt one returns by itself and comes back mended) |
| `X` | no key in flight now (card `space-game-keys5-qwe`): `E` and `]` go round the ships and come back to the first, with no empty stop; Form up on me is the last row of the `Q` list (`Q` then `7`); on the map `X` still clears the trip |
| `Tab` | the map of the level: `Up` `Down` step the marks, `Enter` flies there (`Shift+Enter` fast), a click sets a mark (an outpost or a planet clicked is also the one target held: Fly to the target goes there), `X` clears the trip |
| `-` `=` `Q`, mouse wheel | zoom out, zoom in, bring the view back to the cruiser (the zoom stays as you have it; on the map `Q` resets the zoom too); zoomed out, a ship keeps a **least size** on the screen (a fighter 16 px long, the cruiser 52, 3.25 times a fighter's, the others in proportion; the two `N` rows "Least fighter size on screen" and "Cruiser size, times a fighter's") |
| `0` | **Dock and launch Hale: one button** (a lab or lane page; `CAMP.flags.dockone`). In flight, from any distance: the autopilot flies your fighter home and lands it on the cruiser, with small gas jets and the view eased in; a new flight key, or `0` again, takes the stick back. Aboard, the crew refuels, rearms and mends by itself (about four seconds, only when there is something to do) and stands you back on the flight deck. `0` or `Up`, at any moment aboard: you launch, and the stick is yours. The right click on the cruiser and the Q list's Dock do the same way in. `?dockone=0` brings back the old menu (`0`, `Up` `Down`, `Enter`); `?dock0=0` the bay of before |
| `Up` in the bay, `Down` beside the cruiser | **He launches and docks by his own key** (Troy, 18 Dec 2026; `src/campkeylaunch.js`; `?keylaunch=0` is the launch that plays by itself). A mission starts held in the bay: deck control runs a short flight status check (`Enter` or `Space` hurries it), then `UP ARROW  undock`; the launch plays when you press it. Beside the cruiser with nothing hostile near, `DOWN ARROW  dock` shows and `Down` starts the same way home as `0`. |
| mouse click on a ship (flight view) | a **left click** on an enemy or a ship you protect makes it the target held (as `]` or `[` would), on one of your pilots makes that pilot who (as `Q`), **on your own ship** (the cruiser, or the fighter you fly) holds **"me"** as the target (a picked pilot + click me + `Enter` = guard me: he comes to you), **on a rock** holds its **rock field** (a picked pilot + click a rock + `Enter` = mine it), on empty space does nothing; a **right click** on an enemy, a ship you protect, your own ship or a rock makes it the target AND gives the order (attack it, guard it, guard me, mine it), on empty space gives the order to what is held; the circle that hits grows as you zoom out; the browser's menu is off on the right click. **On a lab or lane page (the fleet orders): left click selects, right click orders.** A left click on Hale's fighter, the cruiser or a wing pilot selects it (it stays selected, and is named at the bottom left: "Hale selected"; a left click on it again lets it go); a right click, two fingers on a trackpad, or `Control` + click gives the selected ship its order by what is under the pointer (an enemy: attack; a rock: mine; a ship of yours: guard; the cruiser, for Hale: dock; Hale, for the cruiser: guard him; empty space: go there); a left click on empty space does nothing while a ship is selected; any flight key takes Hale's stick back. `?rclick=0` puts the two left clicks back |
| mouse drag (left button) | pan the flight view away from the cruiser, or the Tab map; the RECENTRE mark, `S`, or an arrow held bring it back |
| mouse click on a mission (ready room, Missions open) | picks it as the arrows do (a hand and a faint bar show the missions that can be picked); a second click on it opens its briefing, as `Enter` does |
| `F` | **look at the selected ship**: the camera glides to it in half a second and follows it. It is the ship a target list is on (to attack, escort, guard), else the leader of the squad whose mark shows (the pilot you picked with `Q` `W`), else the picked enemy (`[` `]` `\`); with nothing selected it comes back to the cruiser. `Q` (or a drag) lets it go; a label says what is watched and an arrow at the screen's edge points at the cruiser with its distance. The arrows, `Space` and every list work meanwhile |
| `/` | type an order to the ship's computer (needs a chat key: Settings > Keys). Hold to speak is switched off for now (`CAMP_VOICE` in `src/data_controls.js`): no key says it |
| `Esc`, `H` | back one step in the lists (a target list to its list, the dock list to `Q`; a list its own key opened closes), then close the map, else pause; the page of keys (`M` does nothing in a battle: the sound switch is in Settings, `S` on the pause card) |
| `N` | the **tuning panel** (flight and ready room): numbers and switches changed live, kept in this browser; `Up` `Down` choose, `Left` `Right` change (`Shift` ten steps), `Backspace` back to the default; *Copy my settings* copies what you changed; in a flight *Live sliders* puts five real sliders over the running battle (the cruiser's top speed, thrust and turn, the boost's top speed and the start zoom: each felt at once, with its default, a reset, and the five numbers written out as text; `N` closes them). A mission flown tuned keeps no score |

The battle never slows for a list or the map: it runs at its own speed whatever is open. It has one pace (Normal); there is no pace key. In a fight the small ships fly, turn and fire at half speed (they slow when a foe is within about 900 px, and are at the pace they had beyond 1,700 px, so trips and mission clocks are unchanged; the `N` panel's **Fight pace** row is the number, 0.5). Cards between battles (the tech pick, the refit) still use the number keys shown on them.

### Long Haul

| Where | Keys |
|---|---|
| Station | `1`-`6` or `W S` and `Enter` pick from the station menu (go there and open it); `N` hands the keys back so `W A S D` walk and `E` uses what you stand at; `J` journal, `G` galaxy map |
| Space, by hand | `A D` turn, `W` thrust, `S` brake, `Shift` boost (uses energy), `Q` / `E` dash sideways, `Space` or mouse fire, `L` dock or land (fly slowly, close in), mouse wheel zoom (in the new Long Haul, the address ?longhaul=new, the - and = keys zoom too, out to 0.05, and Earth stands in the world) |
| Space, where to go | `N` places (`Enter` sets the destination, `Enter` again goes there, `X` clears it), `C` cruise there, `P` autopilot there, `G` galaxy map and jump, `F` call the fuel ranger on a near-empty tank |
| Space, by command | `Z` flight assist on or off; `B` the Overview of ships (`Enter` targets one); `1`-`4` orders about the target: approach, keep at range, orbit, match speed; `V` gun lock; with the assist on a click in space flies there and a click on a ship or place targets it; `R` autotarget on or off (needs the part) |
| Surface | `W A S D` walk, mouse aim and click to fire, `E` talk to the colonist or board at the pad, `C` show the controls again |
| Anywhere | `Esc` pause menu, `M` mute, `Tab` sector map, `H` help page, `T` pin or hide the mission list |

**The loop:** Station (take the rescue call, board your ship) -> Space (fly, fight drones, dock or land with `L`) -> Surface (find the colonist, protect them, return to the ship) -> fly home, dock, get paid. Credits buy ship upgrades at the station shop.

**Saving:** the game saves itself in your browser (`localStorage`, key `longhaul.save.v1`); nothing leaves your machine. To start over, pause with `Esc` and choose *New game* (select it twice to confirm), or clear this site's data in the browser.

## Tech stack

Plain JavaScript (no modules, no bundler) on **Phaser 3** (vendored: `phaser.min.js`). Content text in markdown sealed into `content.generated.js`. Node 22+ for the tests and tools, Chrome for the browser tests. No network access: the optional ship voice (Deepgram) and NPC chat (OpenAI or Anthropic) work only if a player pastes their own key in Settings, and the key stays in that browser. How it fits together: [`ARCHITECTURE.md`](ARCHITECTURE.md).

## Tests

```
node tests/campaign.mjs        # one plain-Node suite, about a second; there are about 160
bash tests/smoke.sh            # everything (the Chrome ones too), about a minute
node tools/build-content.mjs --check   # the sealed content is up to date
node tools/economy-sim.mjs check       # the economy's pinned numbers
node tools/campaign-bot.mjs --level 1  # bots fly the Campaign: win rate and times per mission
```

See [`docs/TESTING.md`](docs/TESTING.md) and [`CONTRIBUTING.md`](CONTRIBUTING.md).

## Mod it

- **Today, change the code.** `src/` is about two dozen small plain-JS files, one job each (map below). Edit a number, reload the page. There is nothing to install or compile.
- **Or change a markdown file.** The calls on the mission board, the bar's characters, the pirates, the part tiers, the salvage sites, the dock and the interface's words live in plain `.md` files in `content/`: edit one, run `node tools/build-content.mjs`, reload. The ten-minute guide is [`docs/MODS.md`](docs/MODS.md) (it also says what cannot be done yet, like adding a brand-new mission); the design is [`docs/MODDING.md`](docs/MODDING.md).
- **Keep your changes in a pack.** A folder in `mods/` (copy `mods/example/`) is laid over the game when you turn it on in the Mods screen (press O on the Title screen). You can also pick the folder in that screen with no build step and no Node. Packs are off until you turn them on, and the Title says MODDED while one is on.
- Ideas for bigger changes (a star map of many systems, ship classes, hyperspace) are sketched in [`docs/UNIVERSE.md`](docs/UNIVERSE.md).

Developer shortcuts: `index.html#space`, `#surface`, `#escort` and `#patrol` jump straight into that scene with the mission accepted and do not touch your save. `#hyper` (or `#hyper24` for a 24 light year jump) plays the hyperspace tunnel on its own. `#pullout` plays a jump that is pulled out at half way: the tunnel breaks, deep space with four pirates, then the rest of the tunnel. `#station` and `#bounty` also work but use your save.

## Easy first tweaks (Long Haul)

Ten numbers that change how the game feels. Open the file, change the number, reload the page. The ship rows are for the Wren, the ship you start in; the other five hulls have the same fields in the same table.

| Change | File | Constant | Today | What it does |
|---|---|---|---|---|
| Flight speed | `src/data_ships.js` | `SHIP_MODELS.wren.speed` | 480 | top speed, px/s |
| Boost | `src/data_ships.js` | `SHIP_MODELS.wren.boost` | 800 | top speed while Shift is held, px/s (`BOOST.drain` in `src/boost.js`, 25, is how fast it eats energy) |
| Turn rate | `src/data_ships.js` | `SHIP_MODELS.wren.turn` | 1.0 | a multiplier on the base turn rate (the `0.0036` in `src/space.js`); 1.5 turns half as fast again |
| Hit flash | `src/feel.js` | `FEEL.flashFade` | 260 | ms the red screen edge takes to fade after a hit; higher lingers |
| Star density | `src/art_world.js` | the fourth argument of the two `waStars(...)` calls for `stars2` and `stars3` | 80 and 26 | stars drawn on each background tile (a number in the call, not a named constant) |
| Raider count | `src/data_systems.js` | `SYSTEMS.halcyon.pirates.max` | 8 | pirates the home system keeps alive at once; `weights.raider` beside it (0.25) is the share that are raiders, and the three weights add up to 1 |
| Fuel burn | `src/data_ships.js` | `SHIP_MODELS.wren.fuelPerLy` | 1.0 | fuel units one light year of a jump costs |
| Cruise speed | `src/cruise.js` | `CRUISE.top` | 8000 | top speed in cruise (`C`), px/s |
| Jump charge time | `src/jump.js` | `JUMP.charge` | 4000 | ms the jump charges before it goes |
| Rescue pay | `content/missions/rescue.md` | `reward:` | 500 | credits the rescue call pays; this one is a markdown file, so run `node tools/build-content.mjs` before you reload |

The tests pin some of these numbers, so `bash tests/smoke.sh` can fail after a tweak: that is the tests noticing, not the game breaking.

## Code map (Long Haul and the shared engine)

| File | What it does |
|---|---|
| `index.html` | loads Phaser and every file below as a plain script, in order; a new file needs its own `<script>` tag |
| `src/common.js` | shared helpers: the global state `G`, `beep()`, `toast()`, `go()` |
| `src/boot.js` | draws every texture with shapes, then starts the first scene |
| `src/main.js` | Phaser config and the scene list |
| `src/title.js`, `src/station.js`, `src/space.js`, `src/surface.js` | the title screen and the three places you play: walk the station, fly and fight, walk the planet |
| `src/hyperspace.js`, `src/jump.js`, `src/pullout.js` | the hyperspace tunnel scene (star streaks, gates, colour ribbons, readout), the jump that plays it (G, the charge, the fuel, the arrival), and the pull-out that cuts some tunnels short (deep space, pirates, the way back) |
| `src/missions.js`, `src/shop.js`, `src/poi.js`, `src/asteroids.js`, `src/guide.js` | the mission board and what each call does, the bar and upgrade shop, wrecks to salvage, asteroid mining, first-run hints and the ending card |
| `src/enemies.js`, `src/traffic.js`, `src/boost.js`, `src/feel.js` | pirate types and their AI, civilian traffic and police, boost and dash, hit feedback and flight cues |
| `src/ships.js`, `src/art_world.js`, `src/stationart.js`, `src/interior.js` | the art, all drawn in code: ships and their flames, the backdrop and planets, the stations, the station interior |
| `src/content.js`, `src/contenttables.js`, `src/contentadd.js`, `src/contentui.js`, `content.generated.js` | markdown content (see `docs/MODDING.md`): the parser and checker, the adapters that write a file over the game's own table by id (`contentadd.js`: and that add a new voice line, ship, call or character when the id is new), the Title screen's problems chip and MODDED tag, and the built file the game loads |
| `src/fuel.js` | fuel: every ship's tank, the price of a jump (`jumpCost`), the pump terminal in the station (price per unit from the station's `dock.fuel`), the HUD FUEL chip's levels, and the fuel ranger for a pilot stranded where there is no pump. Nothing burns fuel yet; jumps come with card u-b4 |
| `src/data_systems.js`, `src/universe.js` | the eight star systems as data (docs/UNIVERSE.md 4.2: bodies, docks with their pump, yard and parts, pirate tables, stars, traffic) and the lookups the scenes use (`sysDef`, `sysBody`, `sysBodies`), plus the jump's arrival (`enterSystem`) and the generator (`makeSystem`, `makeGalaxy`, `generatedSystems`: eight more systems, not in `SYSTEMS` yet); `tests/systems.mjs` pins the table and flies each one, `tests/galaxy.mjs` pins the generator |
| `src/data_ships.js`, `src/fleet.js` | the six ship models (hull, speed, thrust, turn, tank, jump range, hold, price) and the fleet: up to six ship records, where each is parked, `fleetBuy`, `fleetSwitch`, `fleetSell`, `fleetRename` and `fleetTransfer` (docs/UNIVERSE.md 6.3; try them from the console, `fleetList()` shows the hangar), and `shipStat('vmax')` gives the active ship's number with its parts applied; `space.js`, `boost.js`, `shop.js` and the HUD read their speeds, thrust, turn and hull through it |
| `src/hud.js`, `src/ui.js`, `src/map.js`, `src/meta.js`, `src/audio.js` | the cockpit HUD, the shared panel style, the Tab map and `H` help, the pause menu and save, synthesized sound |
| `tests/` | tests, in plain Node where no scene is needed and in headless Chrome where one is (`docs/TESTING.md`); `bash tests/smoke.sh` runs them (see `CONTRIBUTING.md`) |

The Campaign has about fifty `src/camp*.js` files; [`ARCHITECTURE.md`](ARCHITECTURE.md) lists what each one does and the file inventory this README used to carry.

## Contributing

Welcome: see [`CONTRIBUTING.md`](CONTRIBUTING.md). Working with an AI helper: [`docs/WORKING-WITH-AI.md`](docs/WORKING-WITH-AI.md). The project's own AI-agent workflow is described in [`docs/AGENTS.md`](docs/AGENTS.md) and [`CLAUDE.md`](CLAUDE.md); you do not need them to play, mod or contribute.
