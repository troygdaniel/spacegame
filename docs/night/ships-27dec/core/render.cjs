// contact sheet of the painted fighters, offline (@napi-rs/canvas)
const fs = require('fs'), NC = require(process.env.CANVAS);
const R = process.argv[2], out = process.argv[3] || 'sheet.png';
const src = ['src/paintships.js', 'src/paintships_fighters.js'].map(f => fs.readFileSync(R + '/' + f, 'utf8')).join('\n');
const X = new Function(src + '\nreturn { PAINTSHIPS, paintShipsDraw, paintShipsHeadStep, paintShipsBankStep, paintShipsBake, paintShipsWide };')();
const rows = [['fighter', 'hale'], ['fighter', 'pim'], ['fighter', 'noor'], ['fighter', 'grey'], ['haleship', 'hale']];
// columns: play size at 4 headings, 4x level, 4x banked left, 4x banked right hard, dmg 1..3 at 2x
const W = 1700, RH = 250, cv = NC.createCanvas(W, RH * rows.length), c = cv.getContext('2d');
const g = c.createLinearGradient(0, 0, W, RH * rows.length); g.addColorStop(0, '#0b2a33'); g.addColorStop(1, '#06171d'); c.fillStyle = g; c.fillRect(0, 0, W, RH * rows.length);
function ship(kind, pilot, x, y, lenPx, rot, roll, dmg) {
  const L = Math.round(lenPx), w = X.paintShipsWide(L, 22) + 8, t = NC.createCanvas(w, w), tc = t.getContext('2d');
  X.paintShipsDraw(tc, w, kind, { pilot, side: 'friend', head: X.paintShipsHeadStep(rot), bank: X.paintShipsBankStep(roll), dmg, tstep: 0, L });
  c.save(); c.translate(x, y); c.rotate(rot); c.drawImage(t, -w / 2, -w / 2); c.restore();
}
rows.forEach((r, i) => { const y = i * RH + RH / 2, k = r[0] === 'haleship' ? 1.45 : 1;
  [0, -0.8, 2.3, 3.9].forEach((a, j) => ship(r[0], r[1], 50 + j * 85, y - 50, 50 * k, a, 0, 0));
  [0.5, -0.5, 0.86, -0.86].forEach((b, j) => ship(r[0], r[1], 50 + j * 85, y + 55, 50 * k, -0.4 + j * 0.3, b, 0));
  ship(r[0], r[1], 500, y, 200 * k * 0.9, 0, 0, 0);
  ship(r[0], r[1], 760, y, 200 * k * 0.9, -0.5, -0.56, 0);
  ship(r[0], r[1], 1010, y, 200 * k * 0.9, 0.6, 0.84, 0);
  [1, 2, 3].forEach((d, j) => ship(r[0], r[1], 1230 + j * 160, y, 110 * k, -0.3, 0, d));
  c.fillStyle = '#9fd'; c.font = '13px sans-serif'; c.fillText(r[0] + ' / ' + r[1], 8, i * RH + 16);
});
c.fillStyle = '#9fd'; c.font = '12px sans-serif'; ['play size: 4 headings (top), 4 banks (below)', '4x level', '4x bank -0.56', '4x bank +0.84', 'damage 1, 2, 3'].forEach((s, j) => c.fillText(s, [120, 440, 700, 950, 1300][j], RH * rows.length - 8));
fs.writeFileSync(out, cv.toBuffer('image/png')); console.log('wrote', out);
