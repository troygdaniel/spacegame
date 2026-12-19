# One more burst: a nearly dead hostile says so (19 Dec 2026, Mission 1 delights)

- **What:** the hit of the fighter he flies that first takes a hostile's hull under three tenths cracks (a short low snap under the hit tick) and a white ring snaps in onto the ship; every hit of his on it after that draws a second, white X just outside the mint one. Once a ship for the crack and the ring.
- **Why:** every hit answered the same whether the ship had nearly all its hull or a sliver, so staying on it for one more burst was a guess.
- **Not changed:** damage, hull, anybody's aim. The picture and the sound only: the sim's `hit` event and the ship's hull are read, nothing is written. With reduced motion the ring blinks and does not close.
- **Switch:** `CAMP.flags.finishmark` (on), `?finishmark=0`, `?juice=0`. Off: exactly as before.
- **Where:** `src/campjuicefinish.js`. **Test:** `node tests/campjuicefinish.mjs` (13).
