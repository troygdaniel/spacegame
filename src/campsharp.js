// ---------- A wider start view (card space-game-sharp-wide-view; Troy, 7 Dec 2026) ----------
// Pure rule, no Phaser: campSharpWide() -> how many presses of - further out than the usual start the flight begins (CAMP.sharp.wide) in the lab and on a lab or preview page, 0 elsewhere or with the switch off.
// Ships still shrink with the zoom: nothing here sets a least size. The N rows 'Wider start view (lab)' and 'Wider start (steps)'. tests/campsharp.mjs.
const campSharpWide = () => typeof CAMP === 'object' && CAMP.sharp && +CAMP.sharp.on >= 1 && (+CAMP.sharp.on >= 2 || (typeof campEffortLane === 'function' && campEffortLane())) ? Math.max(0, Math.min(6, Math.round(+CAMP.sharp.wide || 0))) : 0;
// the same steps out for the pilot's closer view: his view is the absolute one of six presses times CAMPZOOM.view.cockpit (src/campfeel.js campFeelCockpitK), so a wider start alone would be cancelled the moment he takes the stick; it is stepped out too
function campSharpPresses() { let z = campZoomPresses(); for (let i = campSharpWide(); i > 0; i--) z = campViewStep(z, -1); return z; }
// the sharp drawing: how many canvas px for a game px (src/fillwindow.js draws the whole game at that resolution), 1 when it is off. Lab and lane only, behind CAMP.sharp.hires (the N row 'Sharp 2x drawing (lab and lane)'), the size in CAMP.sharp.res
const campSharpRes = () => typeof CAMP === 'object' && CAMP.sharp && +CAMP.sharp.hires >= 1 && (+CAMP.sharp.hires >= 2 || (typeof campEffortLane === 'function' && campEffortLane())) ? Math.max(1, Math.min(3, Math.round(+CAMP.sharp.res || 1))) : 1;
