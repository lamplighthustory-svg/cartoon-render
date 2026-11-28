// Tiny Town Tales: 2D character drawings (Canvas2D) for the 3D world. Plum ink, flat colours, bean heads.
export const INK = '#241726';

function pen(x, w = 8) { x.lineCap = x.lineJoin = 'round'; x.strokeStyle = INK; x.lineWidth = w; }
function ell(x, cx, cy, rx, ry, rot = 0, fill, w = 8) { x.beginPath(); x.ellipse(cx, cy, rx, ry, rot, 0, Math.PI * 2); if (fill) { x.fillStyle = fill; x.fill(); } if (w) { pen(x, w); x.stroke(); } }
function line(x, pts, w = 8) { pen(x, w); x.beginPath(); x.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) x.lineTo(pts[i], pts[i + 1]); x.stroke(); }
function shagg(x, cx, cy, rx, ry, seed, col) {   // feather hatching inside an ellipse
  let s = seed; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  x.save(); x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); x.clip();
  x.strokeStyle = col; x.lineCap = 'round';
  for (let i = 0; i < 70; i++) { const px = cx + (r() - .5) * rx * 2, py = cy + (r() - .5) * ry * 2; x.lineWidth = 3 + r() * 3;
    x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + 8, py + 14, px + 4 + r() * 8, py + 26 + r() * 10); x.stroke(); }
  x.restore();
}

// ---------- EMU atlas: 3x3 cells of 340 px. 0 sideWalkA 1 sideWalkB 2 sideRunA 3 sideRunB 4 frontA 5 frontB 6 backA 7 backB 8 frontStare
const BODY = '#4b3a2c', BODY2 = '#6e5844', BODY3 = '#2f241b', NECK = '#8a9bb3', LEG = '#7a7570', EYE = '#f08a2a';
function emuSide(x, run, step) {
  // facing LEFT. feet at y=330, ~1.75 m tall in a 1.9 m cell
  const lean = run ? 0.22 : 0.05, by = run ? 175 : 165, bx = 190;
  x.save(); x.translate(bx, by); x.rotate(-lean); x.translate(-bx, -by);
  // legs (behind body bottom)
  const st = step ? 1 : -1, span = run ? 62 : 34;
  for (const [k, d] of [[0, st], [1, -st]]) {
    const hx = 185 + k * 18, hy = 205, kx = hx + 18 - d * span * .35, ky = 262, fx = hx - d * span, fy = 328 - (run && d > 0 ? 22 : 0);
    line(x, [hx, hy, kx, ky, fx, fy], 11); x.strokeStyle = LEG; x.lineWidth = 6; x.beginPath(); x.moveTo(hx, hy); x.lineTo(kx, ky); x.lineTo(fx, fy); x.stroke();
    line(x, [fx, fy, fx - 22, fy + 2], 8); line(x, [fx, fy, fx - 14, fy + 7], 7); line(x, [fx, fy, fx + 9, fy + 3], 7);
  }
  x.restore();
  // body
  x.save(); x.translate(bx, by); x.rotate(-lean); x.translate(-bx, -by);
  ell(x, 200, 160, 92, 62, -0.08, BODY, 9); shagg(x, 200, 160, 92, 62, 7 + step, BODY2); shagg(x, 205, 175, 88, 50, 13, BODY3);
  pen(x, 9); x.beginPath(); x.ellipse(200, 160, 92, 62, -0.08, 0, Math.PI * 2); x.stroke();
  // tail shag
  line(x, [285, 150, 300, 172, 288, 188], 7);
  // neck
  const nx = run ? 95 : 120, ny = run ? 85 : 40;
  x.fillStyle = NECK; pen(x, 8);
  x.beginPath(); x.moveTo(140, 130); x.quadraticCurveTo(nx + 10, 110, nx - 6, ny + 20); x.lineTo(nx + 18, ny + 26); x.quadraticCurveTo(nx + 34, 110, 168, 120); x.closePath(); x.fill(); x.stroke();
  // neck feather tufts + throat
  pen(x, 3); for (let k = 0; k < 5; k++) { const yy = 120 - k * 16 + (run ? 6 : 0), xx = 150 - k * (run ? 9 : 5); x.beginPath(); x.moveTo(xx, yy); x.lineTo(xx - 7, yy + 6); x.stroke(); }
  // head
  ell(x, nx + 4, ny + 8, 22, 19, 0, '#5c6f8a', 7);
  x.fillStyle = '#3d2f25'; x.beginPath(); x.ellipse(nx + 12, ny + 2, 13, 14, 0.4, 0, 7); x.fill();      // dark crown feathers
  x.fillStyle = '#3a3a40'; pen(x, 6); x.beginPath(); x.moveTo(nx - 14, ny + 4); x.lineTo(nx - 38, ny + 13); x.lineTo(nx - 14, ny + 18); x.closePath(); x.fill(); x.stroke();
  line(x, [nx - 34, ny + 12, nx - 16, ny + 11], 2);                                                      // beak line
  ell(x, nx - 2, ny + 4, 7, 7, 0, EYE, 3); ell(x, nx - 4, ny + 4, 3, 3, 0, INK, 0); ell(x, nx - 5, ny + 2, 1.4, 1.4, 0, '#fff', 0);
  x.restore();
}
function emuFront(x, step, back, stare) {
  const st = step ? 1 : -1;
  for (const d of [-1, 1]) { const hx = 170 + d * 16, fx = hx + d * 8, fy = 328 - (d === st ? 12 : 0);
    line(x, [hx, 222, hx + d * 5, 272, fx, fy], 11); x.strokeStyle = LEG; x.lineWidth = 6; x.beginPath(); x.moveTo(hx, 222); x.lineTo(hx + d * 5, 272); x.lineTo(fx, fy); x.stroke();
    line(x, [fx, fy, fx - 16, fy + 4], 7); line(x, [fx, fy, fx + 16, fy + 4], 7); line(x, [fx, fy, fx, fy + 9], 7); }
  // shaggy teardrop body with a drooping feather fringe
  const body = () => { x.beginPath(); x.moveTo(170, 98); x.bezierCurveTo(232, 104, 238, 180, 226, 214);
    for (let k = 0; k <= 8; k++) { const px = 226 - k * 7, py = 214 + (k % 2 ? 18 : 2); x.lineTo(px, py); }
    for (let k = 0; k <= 8; k++) { const px = 170 - k * 7, py = 214 + (k % 2 ? 2 : 18); x.lineTo(px, py); }
    x.bezierCurveTo(102, 180, 108, 104, 170, 98); x.closePath(); };
  body(); x.fillStyle = BODY; x.fill();
  x.save(); body(); x.clip(); shagg(x, 170, 160, 70, 70, 21 + step, BODY2); shagg(x, 170, 196, 66, 30, 5, BODY3); x.restore();
  body(); pen(x, 9); x.stroke();
  // long neck
  x.fillStyle = NECK; pen(x, 8); x.beginPath(); x.moveTo(160, 112); x.lineTo(162, 46); x.lineTo(178, 46); x.lineTo(180, 112); x.closePath(); x.fill(); x.stroke();
  pen(x, 3); for (const y of [64, 80, 96]) { x.beginPath(); x.moveTo(163, y); x.lineTo(170, y + 5); x.lineTo(177, y); x.stroke(); }
  ell(x, 170, 34, 24, 23, 0, '#5c6f8a', 7);
  if (back) return;
  // face toward viewer: big cartoon eyes, short beak
  x.fillStyle = '#3d2f25'; x.beginPath(); x.ellipse(170, 18, 18, 9, 0, 0, 7); x.fill();                      // crown feathers
  for (const d of [-1, 1]) { ell(x, 170 + d * 11, 28, 9, stare ? 6 : 10, 0, EYE, 3); ell(x, 170 + d * 11, 29, 4, 4, 0, INK, 0); ell(x, 168 + d * 11, 26, 1.5, 1.5, 0, '#fff', 0); }
  if (stare) { pen(x, 5); x.beginPath(); x.moveTo(154, 17); x.lineTo(167, 23); x.moveTo(186, 17); x.lineTo(173, 23); x.stroke(); }
  x.fillStyle = '#3a3a40'; pen(x, 5); x.beginPath(); x.moveTo(161, 42); x.lineTo(179, 42); x.lineTo(170, 57); x.closePath(); x.fill(); x.stroke();
}
export function emuAtlas() {
  const C = 340, cv = document.createElement('canvas'); cv.width = cv.height = C * 3; const x = cv.getContext('2d');
  const cells = [(g) => emuSide(g, 0, 0), (g) => emuSide(g, 0, 1), (g) => emuSide(g, 1, 0), (g) => emuSide(g, 1, 1),
    (g) => emuFront(g, 0), (g) => emuFront(g, 1), (g) => emuFront(g, 0, 1), (g) => emuFront(g, 1, 1), (g) => emuFront(g, 0, 0, 1)];
  cells.forEach((f, i) => { x.save(); x.translate((i % 3) * C, Math.floor(i / 3) * C); x.beginPath(); x.rect(0, 0, C, C); x.clip(); f(x); x.restore(); });
  return cv;
}

// ---------- SOLDIERS, prone, side view, head LEFT. 600x220 canvas, card 2.4 x 0.88 m
const KHAKI = '#8c7a4b', KHAKI2 = '#6f5f38', SKIN = '#f0c9a0', HAT = '#7a6845';
function slouchHat(x, hx, hy, s = 1) {
  x.save(); x.translate(hx, hy); x.scale(s, s);
  x.fillStyle = HAT; pen(x, 7);
  x.beginPath(); x.ellipse(0, 6, 62, 13, 0, 0, Math.PI * 2); x.fill(); x.stroke();            // brim
  x.beginPath(); x.moveTo(-34, 4); x.quadraticCurveTo(-30, -38, 0, -40); x.quadraticCurveTo(30, -38, 34, 4); x.closePath(); x.fill(); x.stroke();
  x.fillStyle = '#4a3c25'; x.fillRect(-33, -6, 66, 9); pen(x, 5); x.strokeRect(-33, -6, 66, 9);  // puggaree band
  x.fillStyle = HAT; pen(x, 7); x.beginPath(); x.moveTo(30, 6); x.quadraticCurveTo(58, -6, 60, -34); x.quadraticCurveTo(40, -20, 26, -4); x.closePath(); x.fill(); x.stroke(); // brim pinned up
  // Rising Sun badge on the turned-up brim
  x.fillStyle = '#d8b04a'; pen(x, 3); x.beginPath(); x.arc(44, -12, 8, Math.PI, 0); x.closePath(); x.fill(); x.stroke();
  x.strokeStyle = '#d8b04a'; x.lineWidth = 2; for (let k = 0; k < 7; k++) { const a = Math.PI + k / 6 * Math.PI; x.beginPath(); x.moveTo(44 + Math.cos(a) * 9, -12 + Math.sin(a) * 9); x.lineTo(44 + Math.cos(a) * 14, -12 + Math.sin(a) * 14); x.stroke(); }
  x.strokeStyle = '#3d3220'; x.lineWidth = 2.5; x.beginPath(); x.moveTo(-28, 4); x.quadraticCurveTo(-8, 52, 22, 42); x.stroke();   // chin strap
  x.restore();
}
function face(x, cx, cy, mood, look = -1, mous = false) {
  ell(x, cx, cy, 42, 46, 0, SKIN, 7);
  if (mood === 'shock') {
    for (const d of [-1, 1]) { ell(x, cx + d * 15 + look * 6, cy - 6, 11, 13, 0, '#fff', 4); ell(x, cx + d * 15 + look * 6, cy - 5, 3.5, 3.5, 0, INK, 0); }
    ell(x, cx + look * 6, cy + 24, 8, 10, 0, INK, 0);
  } else if (mood === 'blink') {
    for (const d of [-1, 1]) line(x, [cx + d * 15 + look * 8 - 7, cy - 5, cx + d * 15 + look * 8 + 7, cy - 5], 5);
    line(x, [cx + look * 6 - 9, cy + 22, cx + look * 6 + 9, cy + 22], 5);
  } else if (mood === 'grim') {
    for (const d of [-1, 1]) { ell(x, cx + d * 15 + look * 8, cy - 4, 5, 5, 0, INK, 0); line(x, [cx + d * 15 + look * 8 - 9, cy - 16 + (d > 0 ? 4 : 0), cx + d * 15 + look * 8 + 9, cy - 12 - (d > 0 ? 0 : 4)], 5); }
    line(x, [cx + look * 6 - 10, cy + 24, cx + look * 6 + 10, cy + 22], 5);
  } else {
    for (const d of [-1, 1]) ell(x, cx + d * 15 + look * 8, cy - 5, 5, 6, 0, INK, 0);
    line(x, [cx + look * 6 - 9, cy + 22, cx + look * 6 + 9, cy + 22], 5);
  }
  if (mous) { x.fillStyle = '#5a3d22'; pen(x, 4); x.beginPath(); x.moveTo(cx + look * 6 - 20, cy + 14); x.quadraticCurveTo(cx + look * 6, cy + 4, cx + look * 6 + 20, cy + 14); x.quadraticCurveTo(cx + look * 6, cy + 18, cx + look * 6 - 20, cy + 14); x.fill(); x.stroke(); }
}
export function soldierProne(mood, who) {
  const cv = document.createElement('canvas'); cv.width = 600; cv.height = 220; const x = cv.getContext('2d');
  // legs to the right, puttees (wound leg wraps) and boots
  for (const [y, d] of [[170, 0], [186, 14]]) { line(x, [300, y - 6, 470 + d, y], 26); x.strokeStyle = KHAKI2; x.lineWidth = 16; x.beginPath(); x.moveTo(300, y - 6); x.lineTo(470 + d, y); x.stroke();
    x.strokeStyle = '#5a4c2c'; x.lineWidth = 2.5; for (let k = 0; k < 6; k++) { const px = 405 + d + k * 9; x.beginPath(); x.moveTo(px, y - 9); x.lineTo(px + 6, y + 6); x.stroke(); }
    ell(x, 490 + d, y - 4, 22, 14, 0.4, '#3b2a1c', 6); line(x, [482 + d, y - 12, 492 + d, y - 2], 2); }
  // body
  x.fillStyle = KHAKI; pen(x, 8); x.beginPath(); x.ellipse(250, 160, 105, 38, -0.06, 0, Math.PI * 2); x.fill(); x.stroke();
  x.fillStyle = KHAKI2; x.beginPath(); x.ellipse(262, 176, 92, 18, -0.06, 0, Math.PI); x.fill();            // shade on the underside
  // webbing belt with ammunition pouches, water bottle
  x.fillStyle = '#c9b98a'; pen(x, 4); x.save(); x.translate(207, 162); x.rotate(1.35); x.fillRect(-36, -7, 72, 14); x.strokeRect(-36, -7, 72, 14); x.restore();
  for (const py of [138, 158]) { x.fillStyle = '#b9a874'; pen(x, 4); x.fillRect(176, py, 20, 16); x.strokeRect(176, py, 20, 16); }
  ell(x, 300, 136, 14, 18, 0, '#6b7a5a', 4); line(x, [300, 118, 300, 112], 4);
  line(x, [300, 122, 318, 128, 336, 138], 2);                                                               // sleeve / crease lines
  // arms reaching forward
  line(x, [190, 150, 120, 170, 78, 168], 18); x.strokeStyle = KHAKI2; x.lineWidth = 9; x.beginPath(); x.moveTo(190, 150); x.lineTo(120, 170); x.lineTo(78, 168); x.stroke();
  ell(x, 74, 168, 10, 10, 0, SKIN, 5);
  // head raised, looking left
  face(x, 120, 108, mood, -1, who === 'meredith');
  slouchHat(x, 124, 72, 0.9);
  if (who === 'mcmurray') {   // Lee-Enfield rifle held forward
    x.save(); x.translate(10, 176); x.rotate(-0.05);
    x.fillStyle = '#7a4b26'; pen(x, 5); x.fillRect(40, -6, 150, 12); x.strokeRect(40, -6, 150, 12);
    x.fillStyle = '#3a3c40'; x.fillRect(0, -3, 60, 6); x.strokeRect(0, -3, 60, 6); x.restore(); }
  if (who === 'meredith') {   // binoculars on a strap
    x.fillStyle = '#2f3134'; pen(x, 4); x.fillRect(150, 140, 16, 22); x.strokeRect(150, 140, 16, 22); x.fillRect(168, 140, 16, 22); x.strokeRect(168, 140, 16, 22);
    line(x, [158, 140, 150, 124, 176, 124, 176, 140], 2); }
  return cv;
}
export function meredithCU(mood) {   // head and shoulders, 512x512, facing camera
  const cv = document.createElement('canvas'); cv.width = cv.height = 512; const x = cv.getContext('2d');
  x.fillStyle = KHAKI; pen(x, 9); x.beginPath(); x.moveTo(60, 512); x.quadraticCurveTo(80, 360, 256, 350); x.quadraticCurveTo(432, 360, 452, 512); x.fill(); x.stroke();
  line(x, [200, 360, 256, 430, 312, 360], 6);                      // collar
  x.fillStyle = '#c9a646'; for (const px of [150, 362]) { x.beginPath(); x.arc(px, 400, 9, 0, 7); x.fill(); pen(x, 4); x.stroke(); }
  x.save(); x.translate(256, 230); x.scale(2.6, 2.6); face(x, 0, 0, mood, 0, true); x.restore();
  slouchHat(x, 256, 128, 2.5);
  if (mood === 'grim') { x.fillStyle = '#9fd3ff'; pen(x, 4); x.beginPath(); x.moveTo(358, 200); x.quadraticCurveTo(376, 236, 358, 244); x.quadraticCurveTo(340, 236, 358, 200); x.fill(); x.stroke(); }
  return cv;
}

// ---------- props
export function wheatTex() {
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 256; const x = cv.getContext('2d');
  let s = 3; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 70; i++) {
    const bx = 14 + r() * 228, top = 24 + r() * 70, lean = (r() - .5) * 34, c = ['#d9a441', '#e8b85a', '#c48a2e', '#f0c870', '#d1983a'][i % 5];
    x.strokeStyle = '#94661c'; x.lineWidth = 3.2; x.beginPath(); x.moveTo(bx, 256); x.quadraticCurveTo(bx + lean * .3, 160, bx + lean, top + 26); x.stroke();
    x.strokeStyle = c; x.lineWidth = 1.8; x.beginPath(); x.moveTo(bx, 256); x.quadraticCurveTo(bx + lean * .3, 160, bx + lean, top + 26); x.stroke();
    // ear: stacked grains + awns
    const ex = bx + lean, a = lean * 0.012;
    for (let g = 0; g < 6; g++) { x.fillStyle = c; x.strokeStyle = '#7a4f12'; x.lineWidth = 1.2; x.beginPath(); x.ellipse(ex + (g % 2 ? 3 : -3), top + 4 + g * 4, 3.4, 5, a + (g % 2 ? .4 : -.4), 0, 7); x.fill(); x.stroke(); }
    x.strokeStyle = '#e9c98a'; x.lineWidth = 0.8; for (let g = 0; g < 4; g++) { x.beginPath(); x.moveTo(ex, top + 4 + g * 5); x.lineTo(ex + (g % 2 ? 9 : -9), top - 8 + g * 4); x.stroke(); }
  }
  return cv;
}
export function grassTex() {
  const cv = document.createElement('canvas'); cv.width = cv.height = 128; const x = cv.getContext('2d');
  let s = 9; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 22; i++) { const bx = 30 + r() * 68, lean = (r() - .5) * 70, top = 20 + r() * 50;
    x.strokeStyle = ['#a89a52', '#c2b066', '#8d8a46', '#d1bf78'][i % 4]; x.lineWidth = 4; x.lineCap = 'round';
    x.beginPath(); x.moveTo(bx, 128); x.quadraticCurveTo(bx + lean * .2, 80, bx + lean, top); x.stroke(); }
  return cv;
}
export function birdTex(up) {   // small crow in flight, two wing frames
  const cv = document.createElement('canvas'); cv.width = 128; cv.height = 64; const x = cv.getContext('2d');
  x.fillStyle = '#1d1a22'; x.beginPath(); x.ellipse(64, 34, 16, 7, 0, 0, 7); x.fill();
  x.beginPath(); x.arc(80, 31, 6, 0, 7); x.fill(); x.beginPath(); x.moveTo(85, 30); x.lineTo(94, 32); x.lineTo(85, 34); x.fill();
  x.beginPath(); x.moveTo(48, 34); x.lineTo(36, 28); x.lineTo(38, 40); x.fill();
  const wy = up ? -22 : 26;
  for (const d of [-1, 1]) { x.beginPath(); x.moveTo(58, 32); x.quadraticCurveTo(50 + d * 4, 32 + wy * .6, 26 + d * 4, 32 + wy); x.lineTo(70, 34); x.fill(); }
  return cv;
}
export function puffTex() {
  const cv = document.createElement('canvas'); cv.width = cv.height = 128; const x = cv.getContext('2d');
  for (const [px, py, rr] of [[64, 74, 40], [40, 62, 26], [88, 60, 28], [62, 44, 26]]) { x.fillStyle = '#d8b48a'; x.beginPath(); x.arc(px, py, rr, 0, 7); x.fill(); }
  x.strokeStyle = '#8a5e3a'; x.lineWidth = 4; for (const [px, py, rr] of [[64, 74, 40], [40, 62, 26], [88, 60, 28], [62, 44, 26]]) { x.beginPath(); x.arc(px, py, rr, 0.3, 2.6); x.stroke(); }
  return cv;
}
export function flashTex() {
  const cv = document.createElement('canvas'); cv.width = cv.height = 128; const x = cv.getContext('2d');
  x.translate(64, 64); x.fillStyle = '#fff2a8'; x.strokeStyle = '#ff8a1e'; x.lineWidth = 6; x.beginPath();
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, rr = i % 2 ? 22 : 58; x.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
  x.closePath(); x.fill(); x.stroke(); x.fillStyle = '#fff'; x.beginPath(); x.arc(0, 0, 16, 0, 7); x.fill();
  return cv;
}
