// ---------- AUTO TARGET for the fighter you fly (Troy, 22 Dec 2026: "auto target the one thts closest to you that you are facing"; his answers on the questions page, confirmed on "What I understood") ----------
// Tested: tests/autotgt.mjs. It moves the REAL target (C.tgt, the Tab marker: src/camptarget.js), so the brackets, the HOSTILES panel, the hull bar and the aim line follow; Enter and F act on it as on any target.
//   1  With NO target held it picks the closest hostile in front: inside CAMPAUTOTGT.cone (60 degrees in all) and CAMPAUTOTGT.range px (about twice gun range). The leader counts.
//   2  It holds that one: a closer pirate does not take it. It never takes a target he has.
//   3  He stops firing and points at another: that one is taken (its angle off the nose is CAMPAUTOTGT.point better than the target's).
//   4  His shots land on another hostile: that one is taken (the hull bars' record of his hits, fresh for CAMPAUTOTGT.hitMs).
//   5  A target HE picked (Tab, a click) is his: 3 and 4 never move it. It is his until it dies or he picks again.
//   6  A target the game picked is dropped when it has been out of his front for CAMPAUTOTGT.lose ms; 1 then picks again.
// A friendly held (backslash, a click) is left alone: nothing is picked over it. Switch: CAMP.flags.autotgt, ?autotgt=0, ?juice=0.
const CAMPAUTOTGT = { cone: Math.PI / 3, range: 1240, point: 0.14, hitMs: 500, lose: 2000 };
function campAutoTgtAddrOff() { try { return typeof location !== 'undefined' && !!location && /[?&]autotgt=(0|off|false|no)(?:&|#|$)/i.test(String(location.search || '')); } catch (e) { return false; } }
const campAutoTgtOff = (eye, u) => Math.abs(((Math.atan2(u.y - eye.y, u.x - eye.x) - eye.rot + 3 * Math.PI) % (2 * Math.PI)) - Math.PI); // 0 dead ahead to PI behind
function campAutoTgtFront(eye, u) { const d = Math.hypot(u.x - eye.x, u.y - eye.y), off = campAutoTgtOff(eye, u); return d <= CAMPAUTOTGT.range && off <= CAMPAUTOTGT.cone / 2 ? { u, d, off } : null; }
function campAutoTgtPick(C, eye, by) { // PURE: the hostile in front that is closest (by 'd') or nearest the nose (by 'off'), or null
  let best = null; campTgtList(C).forEach(u => { const f = campAutoTgtFront(eye, u); if (f && (!best || f[by] < best[by])) best = f; }); return best;
}
campJuicePart({
  id: 'autotgt', flag: 'autotgt',
  frame(s) {
    const C = s.camp; if (!C || s.mode !== 'play' || C.result || campAutoTgtAddrOff() || typeof campTgtList !== 'function') return;
    const eye = (C.ships || []).find(x => x && x.cockpit && x.kind === 'fighter' && x.hp > 0 && !x.docked); if (!eye || !C.cockpit) return;
    const S = s._autotgt || (s._autotgt = { mine: '', lostAt: 0 }), now = typeof campHitBarClock === 'function' ? campHitBarClock(s) : C.t || 0;
    const take = u => { if (campTgtHold(C, u.id)) { S.mine = u.id; S.lostAt = 0; } };
    const t = campTgtNow(C);
    if (!t) { S.mine = ''; if (C.fsel) return; const f = campAutoTgtPick(C, eye, 'd'); if (f) take(f.u); return; }
    if (S.mine !== t.id) { S.mine = ''; return; } // he picked this one himself: his
    const mineF = campAutoTgtFront(eye, t);
    if (!mineF) { if (!S.lostAt) S.lostAt = now; else if (now - S.lostAt > CAMPAUTOTGT.lose) { campTgtClear(C); S.mine = ''; S.lostAt = 0; } } else S.lostAt = 0;
    const Q = s.juice && s.juice.hitbar, firing = !!(C.cockpit.input && C.cockpit.input.fire);
    if (Q && typeof campAimLineTarget === 'function') { const b = campAimLineTarget(Q.S, now, CAMPAUTOTGT.hitMs); if (b && b.id !== t.id) { const u = campTgtList(C).find(x => x.id === b.id); if (u) { take(u); return; } } }
    if (!firing) { const f = campAutoTgtPick(C, eye, 'off'); if (f && f.u.id !== t.id && f.off + CAMPAUTOTGT.point < campAutoTgtOff(eye, t)) take(f.u); }
  }
});
