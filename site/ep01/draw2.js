// Tiny Town Tales EP01: standing characters, rabbit, coat of arms, Australia map (Canvas2D, plum ink, flat colour)
import { INK } from '../emu/draw.js';
const pen = (x, w = 8) => { x.lineCap = x.lineJoin = 'round'; x.strokeStyle = INK; x.lineWidth = w; };
const ell = (x, cx, cy, rx, ry, fill, w = 8, rot = 0) => { x.beginPath(); x.ellipse(cx, cy, rx, ry, rot, 0, 7); if (fill) { x.fillStyle = fill; x.fill(); } if (w) { pen(x, w); x.stroke(); } };
const ln = (x, p, w = 8, c) => { pen(x, w); if (c) x.strokeStyle = c; x.beginPath(); x.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) x.lineTo(p[i], p[i + 1]); x.stroke(); };

// person: 400x900 canvas, feet at y=880, bean head. o = {skin, coat, pants, hat, mood, arms, item, mous, beard, glasses, tie, medals}
export function person(o = {}) {
  const cv = document.createElement('canvas'); cv.width = 400; cv.height = 900; const x = cv.getContext('2d');
  const skin = o.skin || '#f0c9a0', coat = o.coat || '#7a8a5a', pants = o.pants || '#4b4238';
  // legs + boots
  for (const d of [-1, 1]) { ln(x, [200 + d * 30, 610, 200 + d * 36, 860], 30); ln(x, [200 + d * 30, 610, 200 + d * 36, 860], 18, pants);
    ell(x, 200 + d * 44, 868, 36, 16, '#3b2a1c', 6); }
  // body
  x.fillStyle = coat; pen(x, 9); x.beginPath(); x.moveTo(120, 640); x.quadraticCurveTo(108, 420, 200, 395); x.quadraticCurveTo(292, 420, 280, 640); x.closePath(); x.fill(); x.stroke();
  if (o.suit) { x.fillStyle = '#f4efe4'; x.beginPath(); x.moveTo(178, 400); x.lineTo(200, 470); x.lineTo(222, 400); x.fill(); ln(x, [178, 400, 200, 470, 222, 400], 5);
    x.fillStyle = o.tie || '#8a2b2b'; x.beginPath(); x.moveTo(194, 410); x.lineTo(206, 410); x.lineTo(210, 470); x.lineTo(200, 490); x.lineTo(190, 470); x.fill(); }
  else { ln(x, [200, 400, 200, 630], 4); for (const y of [450, 500, 550]) ell(x, 210, y, 5, 5, '#d8c9a0', 3); }
  if (o.medals) for (let k = 0; k < 3; k++) { x.fillStyle = ['#c0392b', '#2e86c1', '#d4ac0d'][k]; x.fillRect(150 + k * 16, 440, 13, 18); ell(x, 156 + k * 16, 470, 7, 7, '#d8b04a', 3); }
  // arms
  const A = o.arms || 'down', sh = [[132, 430], [268, 430]];
  const hands = { down: [[118, 610], [282, 610]], up: [[80, 260], [320, 260]], point: [[118, 610], [380, 380]], hold: [[160, 560], [240, 560]],
    thumb: [[118, 610], [330, 390]], wave: [[118, 610], [330, 250]], hips: [[100, 560], [300, 560]] }[A];
  for (let k = 0; k < 2; k++) { const [sx, sy] = sh[k], [hx, hy] = hands[k], ex = (sx + hx) / 2 + (k ? 18 : -18), ey = (sy + hy) / 2 + 10;
    ln(x, [sx, sy, ex, ey, hx, hy], 30); ln(x, [sx, sy, ex, ey, hx, hy], 18, coat); ell(x, hx, hy, 14, 14, skin, 6); }
  if (A === 'thumb') { ell(x, 330, 368, 6, 14, skin, 5); }
  // items
  if (o.item === 'paper') { x.save(); x.translate(200, 545); x.rotate(-.08); x.fillStyle = '#f6f0dc'; x.fillRect(-55, -38, 110, 76); pen(x, 5); x.strokeRect(-55, -38, 110, 76);
    for (let k = 0; k < 5; k++) ln(x, [-40, -22 + k * 12, 38, -22 + k * 12], 2.5); x.restore(); }
  if (o.item === 'wheat') { for (let k = 0; k < 7; k++) { ln(x, [200, 600, 160 + k * 12, 470], 4, '#b48a2e'); ell(x, 160 + k * 12, 458, 6, 16, '#e8b85a', 3); } }
  if (o.item === 'medal') { ln(x, [380, 380, 380, 330], 4, '#c0392b'); ell(x, 380, 320, 18, 18, '#e0b84a', 5); }
  // head
  const hy = 300; ell(x, 200, hy, 82, 92, skin, 9);
  const m = o.mood || 'normal', lk = o.look || 0;
  if (m === 'shock') { for (const d of [-1, 1]) { ell(x, 200 + d * 28 + lk * 8, hy - 10, 18, 22, '#fff', 5); ell(x, 200 + d * 28 + lk * 8, hy - 8, 6, 6, INK, 0); } ell(x, 200 + lk * 6, hy + 46, 14, 18, INK, 0); }
  else if (m === 'sad') { for (const d of [-1, 1]) { ell(x, 200 + d * 28 + lk * 8, hy - 6, 8, 9, INK, 0); ln(x, [200 + d * 28 - 14, hy - 30 + (d < 0 ? 8 : 0), 200 + d * 28 + 14, hy - 30 + (d < 0 ? 0 : 8)], 5); }
    x.beginPath(); pen(x, 6); x.arc(200 + lk * 6, hy + 62, 22, Math.PI + .4, -.4); x.stroke(); }
  else if (m === 'happy') { for (const d of [-1, 1]) { pen(x, 6); x.beginPath(); x.arc(200 + d * 28 + lk * 8, hy - 2, 10, Math.PI + .3, -.3); x.stroke(); }
    x.beginPath(); pen(x, 6); x.arc(200 + lk * 6, hy + 30, 30, .3, Math.PI - .3); x.stroke(); }
  else if (m === 'stern') { for (const d of [-1, 1]) { ell(x, 200 + d * 28 + lk * 8, hy - 6, 8, 9, INK, 0); ln(x, [200 + d * 28 - 16, hy - 32 + (d > 0 ? 8 : 0), 200 + d * 28 + 16, hy - 24 - (d > 0 ? 0 : 8)], 6); }
    ln(x, [200 + lk * 6 - 20, hy + 50, 200 + lk * 6 + 20, hy + 48], 6); }
  else { for (const d of [-1, 1]) ell(x, 200 + d * 28 + lk * 8, hy - 6, 9, 11, INK, 0); ln(x, [200 + lk * 6 - 16, hy + 48, 200 + lk * 6 + 16, hy + 48], 6); }
  if (o.glasses) for (const d of [-1, 1]) ell(x, 200 + d * 28 + lk * 8, hy - 6, 22, 20, null, 5);
  if (o.mous) { x.fillStyle = o.mousC || '#5a3d22'; pen(x, 4); x.beginPath(); x.moveTo(160 + lk * 6, hy + 30); x.quadraticCurveTo(200 + lk * 6, hy + 12, 240 + lk * 6, hy + 30); x.quadraticCurveTo(200 + lk * 6, hy + 38, 160 + lk * 6, hy + 30); x.fill(); x.stroke(); }
  if (o.beard) { x.fillStyle = o.beard; x.beginPath(); x.moveTo(125, hy + 20); x.quadraticCurveTo(200, hy + 140, 275, hy + 20); x.quadraticCurveTo(200, hy + 80, 125, hy + 20); x.fill(); pen(x, 5); x.stroke(); }
  // hats
  const H = o.hat;
  if (H === 'slouch' || H === 'farmer') { x.fillStyle = H === 'slouch' ? '#7a6845' : '#c9a86a'; pen(x, 8);
    ell(x, 200, hy - 70, 130, 26, x.fillStyle, 8); x.beginPath(); x.moveTo(130, hy - 70); x.quadraticCurveTo(140, hy - 160, 200, hy - 162); x.quadraticCurveTo(260, hy - 160, 270, hy - 70); x.closePath(); x.fill(); x.stroke();
    x.fillStyle = H === 'slouch' ? '#4a3c25' : '#7a5a30'; x.fillRect(132, hy - 96, 136, 18); pen(x, 5); x.strokeRect(132, hy - 96, 136, 18); }
  if (H === 'bowler' || H === 'top') { x.fillStyle = '#2b2a2e'; ell(x, 200, hy - 72, 110, 20, '#2b2a2e', 7);
    if (H === 'top') { x.fillRect(140, hy - 220, 120, 150); pen(x, 7); x.strokeRect(140, hy - 220, 120, 150); }
    else { x.beginPath(); x.ellipse(200, hy - 80, 72, 70, 0, Math.PI, 0); x.fill(); pen(x, 7); x.stroke(); } }
  if (H === 'helmet') { x.fillStyle = '#6b6f55'; pen(x, 8); x.beginPath(); x.ellipse(200, hy - 60, 140, 30, 0, 0, 7); x.fill(); x.stroke(); x.beginPath(); x.ellipse(200, hy - 70, 90, 70, 0, Math.PI, 0); x.fill(); x.stroke(); }
  if (H === 'hair') { x.fillStyle = o.hairC || '#5a4630'; x.beginPath(); x.ellipse(200, hy - 60, 84, 44, 0, Math.PI, 0); x.fill(); pen(x, 6); x.stroke(); }
  return cv;
}
export function rabbit(step) {
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 256; const x = cv.getContext('2d');
  ell(x, 130, 170, 60, 42, '#9a8a78', 7); ell(x, 76, 130, 30, 28, '#9a8a78', 7);
  for (const d of [0, 1]) { x.save(); x.translate(70 + d * 16, 110); x.rotate(-.3 + d * .3); ell(x, 0, -40, 10, 36, '#9a8a78', 6); ell(x, 0, -40, 4, 26, '#e8b4b4', 0); x.restore(); }
  ell(x, 66, 128, 5, 6, INK, 0); ell(x, 50, 138, 5, 4, '#d88a8a', 0); ell(x, 190, 160, 14, 14, '#f4efe4', 5);
  for (const d of [0, 1]) ell(x, 110 + d * 50 + (step ? 8 : -8) * (d ? 1 : -1), 210, 18, 9, '#8a7a68', 5);
  return cv;
}
// Commonwealth coat of arms, simplified (shield, kangaroo, emu, star) - cartoon version
export function coatOfArms() {
  const cv = document.createElement('canvas'); cv.width = 900; cv.height = 700; const x = cv.getContext('2d');
  x.fillStyle = '#d8b04a'; pen(x, 8); x.beginPath(); x.moveTo(330, 230); x.lineTo(570, 230); x.lineTo(570, 450); x.quadraticCurveTo(450, 600, 330, 450); x.closePath(); x.fill(); x.stroke();
  for (let i = 0; i < 6; i++) { x.fillStyle = ['#c0392b', '#2e5aa8', '#f4efe4', '#2e7d4f', '#8a4fa8', '#e07b2a'][i]; x.fillRect(345 + (i % 3) * 70, 245 + Math.floor(i / 3) * 95, 64, 88); pen(x, 4); x.strokeRect(345 + (i % 3) * 70, 245 + Math.floor(i / 3) * 95, 64, 88); }
  // star
  x.fillStyle = '#e8c04a'; pen(x, 6); x.beginPath(); for (let i = 0; i < 14; i++) { const a = -Math.PI / 2 + i / 14 * 6.283, r = i % 2 ? 30 : 62; x.lineTo(450 + Math.cos(a) * r, 150 + Math.sin(a) * r); } x.closePath(); x.fill(); x.stroke();
  // kangaroo (left)
  x.fillStyle = '#c98a52'; pen(x, 8); x.beginPath(); x.ellipse(230, 380, 70, 120, -.25, 0, 7); x.fill(); x.stroke(); ell(x, 270, 240, 40, 34, '#c98a52', 8); ell(x, 262, 200, 10, 26, '#c98a52', 6); ell(x, 286, 236, 6, 6, INK, 0);
  ln(x, [180, 480, 120, 600], 22); ln(x, [180, 480, 120, 600], 12, '#c98a52'); ln(x, [250, 490, 260, 610, 300, 612], 16); ln(x, [300, 330, 330, 340], 12);
  // emu (right)
  ell(x, 650, 420, 80, 70, '#4b3a2c', 8); x.fillStyle = '#8a9bb3'; pen(x, 8); x.beginPath(); x.moveTo(610, 380); x.quadraticCurveTo(600, 280, 616, 210); x.lineTo(640, 214); x.quadraticCurveTo(630, 290, 640, 370); x.fill(); x.stroke();
  ell(x, 628, 196, 26, 22, '#5c6f8a', 7); x.fillStyle = '#3a3a40'; x.beginPath(); x.moveTo(604, 196); x.lineTo(574, 204); x.lineTo(604, 210); x.fill(); ell(x, 618, 190, 6, 6, '#f08a2a', 3);
  for (const d of [0, 1]) ln(x, [640 + d * 30, 480, 630 + d * 40, 612], 10, '#7a7570');
  // wattle + scroll
  for (let i = 0; i < 26; i++) ell(x, 300 + i * 12, 640 + Math.sin(i) * 10, 9, 9, '#f2c230', 3);
  x.fillStyle = '#f4efe4'; pen(x, 6); x.fillRect(320, 660, 260, 30); x.strokeRect(320, 660, 260, 30); x.fillStyle = INK; x.font = '900 22px Arial Black, Arial'; x.textAlign = 'center'; x.fillText('AUSTRALIA', 450, 684);
  return cv;
}
// simplified outline of mainland Australia + Tasmania in a 900x760 canvas; hl = highlight WA wheatbelt
export const AUS = [[112, 388], [150, 300], [214, 250], [262, 196], [330, 170], [372, 120], [430, 92], [472, 118], [520, 96], [548, 140], [584, 156], [612, 60], [646, 120], [668, 210], [728, 262], [770, 330], [800, 402],
  [790, 470], [752, 540], [704, 596], [640, 610], [590, 594], [552, 548], [520, 506], [474, 470], [430, 486], [380, 478], [330, 520], [262, 548], [196, 560], [146, 548], [130, 500], [140, 452]];
export function ausMap(hl) {
  const cv = document.createElement('canvas'); cv.width = 900; cv.height = 760; const x = cv.getContext('2d');
  x.fillStyle = '#8fc3d8'; x.fillRect(0, 0, 900, 760);
  x.fillStyle = '#d99a5b'; pen(x, 8); x.beginPath(); AUS.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.closePath(); x.fill(); x.stroke();
  ell(x, 690, 660, 34, 28, '#d99a5b', 7);
  x.strokeStyle = 'rgba(36,23,38,.35)'; x.lineWidth = 4; x.setLineDash([10, 10]); x.beginPath(); x.moveTo(420, 92); x.lineTo(420, 486); x.stroke(); x.setLineDash([]);
  if (hl) { x.fillStyle = 'rgba(232,184,90,.9)'; x.beginPath(); x.moveTo(150, 360); x.lineTo(250, 330); x.lineTo(290, 430); x.lineTo(200, 500); x.lineTo(140, 470); x.closePath(); x.fill(); pen(x, 4); x.stroke(); }
  return cv;
}
