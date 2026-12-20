// ---------- MISSION 2: THE ENVOY CAN BE LOST (Troy, 19 Dec 2026, night change 22b). PRIVATE: PLAY LANE ONLY, like the story (src/m2story.js) ----------
// The President's ship could not be lost (src/m2story.js: "she is hit and shown hit, and the scenes and the fight go on round her"), so Mission 2 had a win and no way to lose it: nothing the player ordered
// mattered. Now the fight on her road is one he can lose:
//   until Hale's "Shoot the ones shooting." she is held as before (the ambush falls on her for most of a minute while the cruiser burns to her and everybody talks: none of that is in his hands);
//   on that line her hull is made up to M2LOSE.floor of the whole (a fair start, whatever the minute before did), and from there she is a ship like any other: her hull at nothing is the mission lost
//   (the campaign's own rule for a convoy that cannot be delivered; the lost card's tip names the guard order of the night's keys: content/text/m2night.md camp.dep.m2.lose).
//   When the last hostile is down and the story's end begins she is held again (nothing is left to shoot her; the runner is the story's).
// Only in the battle the game's page makes (a pace mode: C.fightOn): the bots and the suites at pace 1 fly the mission as it was.
// Switch: CAMP.flags.m2lose (ON; set here), ?m2lose=0 in the address. Off: she cannot be lost, as before. Pure (no Phaser).
//   m2loseOn(C)   is it on for this battle      m2loseStep(C, P)   each tick (from m2storyStep, in place of its one line): is she held or not      m2loseTip(C, why)   the lost card's tip ('' when the loss is not hers)      m2loseHead(C, why)   the lost card's headline, her own (night fix 2: it read "The haulers are lost."; '' when the loss is not hers)
const M2LOSE = { floor: 0.6 };   // (0.5 until night fix 6, 19 Dec 2026: group 2 stands nearer to her now so that it is on the screen, and reaches her sooner; with 0.5 the good bot lost 1 of 12, with 0.6 none: docs/night/2026-12-19-g.md)
if (typeof CAMP === 'object' && CAMP && CAMP.flags && CAMP.flags.m2lose === undefined) CAMP.flags.m2lose = true;
function m2loseAddrOff() { try { return typeof location === 'object' && !!location && /[?&]m2lose=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || '')); } catch (e) { return false; } }
const m2loseOn = C => !!C && !!C.fightOn && !!C.m1 && !!C.m1.m2 && typeof CAMP === 'object' && !!CAMP.flags && CAMP.flags.m2lose === true && !m2loseAddrOff();
function m2loseStep(C, P) {
  const M = C.m1; if (!P) return;
  if (!m2loseOn(C) || !M.stood || M.endAt != null || M.over) { P.deathless = true; return; }
  if (!M.lose) { M.lose = { at: C.t, hp0: P.hp }; P.hp = Math.max(P.hp, Math.round((P.maxHp || P.hp) * M2LOSE.floor)); }
  P.deathless = false;
}
const m2loseTip = (C, why) => (C && C.m1 && C.m1.m2 && C.m1.lose && /^convoy/.test(String(why || '')) && typeof uiText === 'function' ? uiText('camp.dep.m2.lose') : '');
const m2loseHead = (C, why) => (C && C.m1 && C.m1.m2 && C.m1.lose && /^convoy/.test(String(why || '')) && typeof uiText === 'function' && uiText('camp.dep.m2.lost') !== 'camp.dep.m2.lost' ? uiText('camp.dep.m2.lost') : '');
