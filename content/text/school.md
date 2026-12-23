---
type: text
---
Flight School (Troy, 22 Dec 2026; src/campschool.js, src/schoolmenu.js): the title's door, the screen of three entries, and First Flight's step card (s.<step>.name, Noor's line s.<step>.say, the tasks t.<step>.<task>), key strip (k.<key>) and end card. WORKING NAMES, one string each: school.name, school.first.name, school.sim.name (the Flight Lab), school.keys.name (the Keys page). Noor's lines are text only, never said. A key is never typed: {up} {fire} {megoal} and so on are the key table's caps; {name} {first} {sim} {keys} the four names.

## Strings
| key | text |
|---|---|
| school.name | Flight School |
| school.sub | Learn the ship before the real thing. |
| school.door.sub | Learn to fly her |
| school.hint | Left / Right to choose     Enter to go in     Esc back |
| school.first.name | First Flight |
| school.first.tag | Quick tutorial · 3 minutes |
| school.first.sub | Six short steps, hands on. Each one waits until the ship has done it. |
| school.first.go | Start |
| school.sim.name | Sim Deck |
| school.sim.tag | Lab · virtual training |
| school.sim.sub | Pick a ship, spawn what you like, nothing counts. Try a fight before the real one. |
| school.sim.go | Enter |
| school.keys.name | Key Chart |
| school.keys.tag | Key mapping |
| school.keys.sub | Every key on a drawn keyboard, with its line and a demo. Opens in flight with {help}. |
| school.keys.go | Open |
| school.step | {first} · step {n} of {of} |
| school.who | NOOR |
| school.good | Good. |
| school.ring | FLY THROUGH |
| school.goal | Goal |
| school.drone | Practice drone |
| school.place.field | Training field |
| school.bar.skip | Skip step |
| school.bar.keys | all keys |
| school.keys.ring | Ringed keys are this step |
| school.k.up | thrust |
| school.k.turn | turn |
| school.k.down | brake |
| school.k.boost | boost |
| school.k.fire | fire |
| school.k.enemy | next enemy |
| school.k.missile | missile |
| school.k.megoal | to the goal |
| school.k.mecruiser | to the cruiser |
| school.k.metarget | to your target |
| school.k.auto.up | take the stick back |
| school.k.ordme | form on me |
| school.k.ordgoal | to the goal |
| school.k.ordcruiser | defend cruiser |
| school.k.order | attack |
| school.k.medock | dock |
| school.s.fly.name | Fly and stop |
| school.s.fly.say | Easy on the stick. Thrust, turn, then bring her to a stop. |
| school.t.fly.thrust | Hold {up} to thrust |
| school.t.fly.turn | Turn with {turn} |
| school.t.fly.ring | Fly through the ring |
| school.t.fly.stop | Hold {down} until you stop |
| school.s.guns.name | Guns |
| school.s.guns.say | That drone will not shoot back. Put your nose on it and hold {fire}. |
| school.t.guns.fire | Hold {fire} to fire |
| school.t.guns.kill | Destroy the practice drone |
| school.s.missile.name | Mark it, then a missile |
| school.s.missile.say | {enemy} marks the next enemy. {missile} sends a missile after it. |
| school.t.missile.mark | {enemy}: mark a drone |
| school.t.missile.missile | {missile}: fire a missile at it |
| school.t.missile.clear | Clear both drones |
| school.s.auto.name | Let the ship fly |
| school.s.auto.say | {megoal}, {mecruiser} and {metarget} fly you there. Touch {up} and the stick is yours again. |
| school.t.auto.goal | {megoal}: fly to the goal |
| school.t.auto.cruiser | {mecruiser}: fly to the cruiser |
| school.t.auto.target | {metarget}: fly to your target |
| school.s.wing.name | Order the wing |
| school.s.wing.say | Pim and I follow your word. {ordgoal}, {ordcruiser}, {ordme} for the wing. {enemy} then {order} sends us at it. |
| school.t.wing.form | {ordme}: wing forms on you |
| school.t.wing.wgoal | {ordgoal}: wing flies to the goal |
| school.t.wing.attack | {enemy}, then {order}: wing attacks the drone |
| school.s.dock.name | Come home |
| school.s.dock.say | {medock} brings you in from anywhere. Hands off and let her land. |
| school.t.dock.dock | {medock}: dock with the cruiser |
| school.end.title | You're cleared to fly. |
| school.end.sub | {first} complete. Next stop: the {sim}, or Mission 1. |
| school.end.again | Fly it again |
