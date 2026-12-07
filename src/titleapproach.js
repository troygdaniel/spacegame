// THE TITLE AND THE APPROACH (cards space-game-walkin-title-approach, space-game-station-and-opening; Troy, 2 Dec 2026: "the intro screen sucks.. way too 2d flat.. the zooming in is on the wrong window.. it needs to pan... doesnt look like a space station").
// The title's picture is now the ORBITAL STATION itself, a model with real volume lit by one sun (src/orbstmodel.js, orbstview.js, orbstdraw.js: the same model the launch and the landing use), seen in a WIDE SHOT above the planet while the ring turns
// and the camera drifts a little behind the title's panels (the title, with the walk-in on: the station, the planet and the stars, nothing else). The walk scene APPROACH (src/walkapproach.js) plays the camera's path from that wide shot
// along the hull, past the docking bay, to the ready room's own window (src/orbstcam.js). Pictures and sequence only: no simulation number is read or changed.
const TITLE_APPROACH = { glide: ORBCAM.dur, door: 1300, hold: 250, hum: [58, 7.4, 150], doorW: 220, doorH: 400 };
const titleApproachOn = () => typeof walkinOn === 'function' && !!walkinOn(); // the walk-in's one switch (src/walkin.js: ?walkin=0, the N panel row)
const titleApproachNow = () => (typeof performance !== 'undefined' ? performance.now() : Date.now()); // ONE clock for the title and the glide, so the ring does not jump at the cut
function titleApproachPaint(g, p, W, H) { if (g && g.__cruiser) return titleCruiserPaint(g.__cruiser, p, titleApproachNow()); return orbStPaint(g, orbStCamAt(p, titleApproachNow()), titleApproachNow(), { W: W || 1280, H: H || 720 }); } // the cruiser (src/titlecruiser.js) when the title is hers, else the station
function titleApproachBuild(s) { // the cruiser's canvas image (src/titlecruiser.js, card space-game-briefing-title-on-cruiser) or the station's Graphics, behind the panels; null off the canvas (a stand-in scene without a graphics factory)
  if (typeof titleCruiserOn === 'function' && titleCruiserOn()) { const b = titleCruiserBuild(s, 3); if (b) { b.g.__cruiser = b; return b; } }
  if (!titleApproachOn() || !s || !s.add || !s.add.graphics) return null; // (the station's picture only for the walk-in: with it off and the cruiser off the title is the plain one)
  const g = s.add.graphics().setDepth(3); return { g };
}
function titleApproachMount(s) { // the title's create(): the cruiser hangs in the sky, or the orbital station (only while the walk-in is on)
  if ((!titleApproachOn() && !(typeof titleCruiserOn === 'function' && titleCruiserOn())) || s.carrier) return null;
  s.carrier = titleApproachBuild(s); return s.carrier;
}
function titleApproachDrift(s, time) { // every frame of the title: repaint the wide shot (the ring has turned, the camera has drifted)
  if (!s.carrier || s.approach) return;
  titleApproachPaint(s.carrier.g, 0);
}
