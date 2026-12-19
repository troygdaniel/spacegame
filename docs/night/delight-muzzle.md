# Your gun flashes at the nose (19 Dec 2026, Mission 1 delights)

Troy, before a nap: "improve mission one to make it more enjoyable to play, to shoot ... whatever micro user delights would be added would be great."

- **What:** each shot of the fighter he flies lights a small bright star at its nose for 70 ms (a dot and four rays, the ray along the nose the longest), turned an eighth of a turn every other shot so a held trigger flickers.
- **Why:** the gun is fired every second of a fight and was the one gun with no flash; the cruiser's turrets have had one for weeks.
- **Not changed:** the shot, its sound, the wing's and the hostiles' guns, the weapon ladder's higher tiers. The picture only: the sim's `wingshot` event is read, nothing is written, no random number is drawn. With reduced motion it is half as strong and does not turn.
- **Switch:** `CAMP.flags.muzzle` (on), `?muzzle=0`, `?juice=0`. Off: exactly as before.
- **Where:** `src/campjuicemuzzle.js`. **Test:** `node tests/campjuicemuzzle.mjs` (11).
