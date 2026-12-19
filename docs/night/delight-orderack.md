# The wing answers your order at once (19 Dec 2026, Mission 1 delights)

Troy: "more enjoyable to play, to shoot, to move ships around."

- **What:** when E (order the wing at what the mouse is on) or W (form on me) is taken, two quick radio clicks sound at once and a short mint dart flies out from each pilot who can answer, along the way to the target, the point or his own fighter, the nearest pilot first.
- **Why:** the key drew a mark on the target and, a moment later, the spoken "Copy that."; at the instant of the key nothing was heard and nothing on the pilots said who was going or which way.
- **Not changed:** the order, the mark, the toast, the spoken line. An order nobody could take is silent, as before. The picture and the sound only: the sim's `weorder` event and the pilots' places are read; nothing is written. With reduced motion the dart stands and fades.
- **Assumed:** the event says how many took the order, not who; the darts are drawn for that many of the free pilots, the nearest to the order's point first.
- **Switch:** `CAMP.flags.orderack` (on), `?orderack=0`, `?juice=0`. Off: exactly as before.
- **Where:** `src/campjuiceack.js`. **Test:** `node tests/campjuiceack.mjs` (12).
