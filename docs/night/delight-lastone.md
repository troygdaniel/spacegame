# The last one is marked (19 Dec 2026, Mission 1 delights)

- **What:** when the hostiles alive drop from two or more to exactly one, that one wears a slow-pulsing mint diamond while it is the only one, and two quick notes say so once.
- **Why:** a fight thinned out without a word; the moment it turns into a hunt passed unmarked, and the last small ship was hard to find.
- **Not:** at the start of a battle, for a lone hostile that simply arrives, on a card, or after the mission has a result. It goes when the ship dies, leaves, or more arrive.
- **Not changed:** the sim. Its ships are counted each frame; nothing is written. With reduced motion the diamond does not pulse.
- **Switch:** `CAMP.flags.lastone` (on), `?lastone=0`, `?juice=0`. Off: exactly as before.
- **Where:** `src/campjuicelast.js`. **Test:** `node tests/campjuicelast.mjs` (12).
