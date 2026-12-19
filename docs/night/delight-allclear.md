# All clear: a beat when a fight is won (19 Dec 2026, Mission 1 delights)

- **What:** when a death leaves no hostile alive and at least two died in that fight, three soft rising notes play half a second after the blast and three thin mint rings open wide from the fighter he flies (the cruiser when he flies none). Once a fight.
- **Why:** a beaten group felt like a pause, not a win; nothing said the sky was clear.
- **Not:** for a lone straggler, when the last one only got away, on a card, or when the mission itself is over (the win has its own sting).
- **Not changed:** the sim. Its `boom` events and ships are read; nothing is written. With reduced motion one ring stands and fades.
- **Switch:** `CAMP.flags.allclear` (on), `?allclear=0`, `?juice=0`. Off: exactly as before.
- **Where:** `src/campjuiceclear.js`. **Test:** `node tests/campjuiceclear.mjs` (13).
