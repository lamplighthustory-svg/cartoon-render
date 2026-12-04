// Tiny Town Tales EP03 (2D): flat storybook Tiny Town street drawn in Canvas2D with plum ink outlines.
// World units are pixels at zoom 1; ground line GY. Everything is vector, redrawn per frame (crisp at any zoom).
export const INK = '#241726';
export const GY = 860;
let seed = 31; export const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const smooth = (u) => { u = clamp(u, 0, 1); return u * u * u * (u * (u * 6 - 15) + 10); };
export const lerp = (a, b, u) => a + (b - a) * u;

const pen = (x, w = 7, c = INK) => { x.lineCap = x.lineJoin = 'round'; x.strokeStyle = c; x.lineWidth = w; };
export const fillStroke = (x, fill, w = 7) => { if (fill) { x.fillStyle = fill; x.fill(); } if (w) { pen(x, w); x.stroke(); } };
const rr = (x, a, b, w, h, r) => { x.beginPath(); x.roundRect(a, b, w, h, r); };
const ell = (x, cx, cy, rx, ry, fill, w = 7, rot = 0) => { x.beginPath(); x.ellipse(cx, cy, rx, ry, rot, 0, Math.PI * 2); fillStroke(x, fill, w); };
const poly = (x, pts, fill, w = 7) => { x.beginPath(); pts.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.closePath(); fillStroke(x, fill, w); };
export function fitText(x, txt, cx, cy, maxW, size, color = INK, weight = 900) {
  x.font = `${weight} ${size}px "Arial Black", Arial`; while (x.measureText(txt).width > maxW && size > 10) { size -= 2; x.font = `${weight} ${size}px "Arial Black", Arial`; }
  x.fillStyle = color; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, cx, cy);
}

// ---------------- sky + far layers (drawn in screen space with parallax)
const CLOUDS = Array.from({ length: 9 }, (_, i) => ({ x: i * 620 + rnd() * 200, y: 90 + rnd() * 170, s: .7 + rnd() * .6, v: 6 + rnd() * 8 }));
const HILLS = Array.from({ length: 14 }, (_, i) => ({ x: i * 420 - 400 + rnd() * 120, r: 260 + rnd() * 160, c: ['#8fb070', '#7fa262', '#9cbc7c'][i % 3] }));
const BIRDS = Array.from({ length: 6 }, () => ({ x: rnd() * 1900, y: 120 + rnd() * 160, v: 30 + rnd() * 30, ph: rnd() * 6 }));
export function drawSky(x, W, H, camX, t, golden) {
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, golden ? '#ffb877' : '#6fa8e0'); g.addColorStop(.62, golden ? '#ffe2a8' : '#cfe6f5'); g.addColorStop(1, '#fff1d6');
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  ell(x, 1500 - camX * .05, 190, 70, 70, golden ? '#ffd46a' : '#fff4b8', 0); x.globalAlpha = .25; ell(x, 1500 - camX * .05, 190, 110, 110, '#fff4b8', 0); x.globalAlpha = 1;
  for (const c of CLOUDS) { const cx = ((c.x + t * c.v - camX * .12) % 2600 + 2600) % 2600 - 300; cloud(x, cx, c.y, c.s); }
  for (const b of BIRDS) { const bx = ((b.x + t * b.v - camX * .2) % 2200 + 2200) % 2200 - 150, by = b.y + Math.sin(t * 2 + b.ph) * 8, f = Math.sin(t * 9 + b.ph) * 8;
    pen(x, 4); x.beginPath(); x.moveTo(bx - 16, by - f); x.quadraticCurveTo(bx - 6, by - 4, bx, by); x.quadraticCurveTo(bx + 6, by - 4, bx + 16, by - f); x.stroke(); }
}
function cloud(x, cx, cy, s) { x.save(); x.translate(cx, cy); x.scale(s, s); x.beginPath();
  for (const [a, b, r] of [[-80, 10, 50], [-30, -20, 65], [35, -10, 58], [85, 12, 44], [0, 20, 60]]) x.moveTo(a + r, b), x.arc(a, b, r, 0, Math.PI * 2);
  pen(x, 12, 'rgba(36,23,38,.35)'); x.stroke(); x.fillStyle = '#ffffff'; x.fill(); x.restore(); }
export function drawHills(x, camX, camZ, H) {
  for (const h of HILLS) { const hx = h.x - camX * .35; ell(x, hx, H * .70 + 40, h.r, h.r * .55, h.c, 5); }
}

// ---------------- buildings (world space)
const awning = (x, a, b, w, h, c1, c2) => { const n = Math.max(4, Math.round(w / 46)); for (let i = 0; i < n; i++) { x.beginPath(); x.moveTo(a + i * w / n, b); x.lineTo(a + (i + 1) * w / n, b);
  x.lineTo(a + (i + 1) * w / n, b + h); x.quadraticCurveTo(a + (i + .5) * w / n, b + h + 18, a + i * w / n, b + h); x.closePath(); x.fillStyle = i % 2 ? c2 : c1; x.fill(); } pen(x, 6); x.strokeRect(a, b, w, h); };
const windowAt = (x, a, b, w, h) => { rr(x, a, b, w, h, 8); fillStroke(x, '#9fd0e6', 6); pen(x, 4); x.beginPath(); x.moveTo(a + w / 2, b); x.lineTo(a + w / 2, b + h); x.moveTo(a, b + h / 2); x.lineTo(a + w, b + h / 2); x.stroke();
  x.globalAlpha = .5; x.fillStyle = '#ffffff'; x.fillRect(a + 8, b + 8, w * .18, h * .3); x.globalAlpha = 1; };
const sign = (x, txt, cx, cy, w, h, bg = '#fff4d8', fg = INK) => { rr(x, cx - w / 2, cy - h / 2, w, h, 10); fillStroke(x, bg, 7); fitText(x, txt, cx, cy + 3, w - 30, h * .62, fg); };
export function shop(x, o) {   // o: {x, w, h, wall, roof, name, aw1, aw2, chim}
  const a = o.x - o.w / 2, top = GY - o.h;
  if (o.chim) { x.fillStyle = '#a0523a'; rr(x, a + o.w * .7, top - 120, 50, 110, 4); fillStroke(x, '#a0523a', 6); }
  poly(x, [[a - 30, top + 4], [o.x, top - 150], [a + o.w + 30, top + 4]], o.roof, 8);
  rr(x, a, top, o.w, o.h, 4); fillStroke(x, o.wall, 8);
  x.fillStyle = 'rgba(36,23,38,.08)'; x.fillRect(a + o.w * .82, top, o.w * .18, o.h);
  sign(x, o.name, o.x, top + 62, o.w * .76, 78);
  awning(x, a + 20, GY - 240, o.w - 40, 46, o.aw1, o.aw2);
  rr(x, o.x - 45, GY - 170, 90, 170, 8); fillStroke(x, '#6b4a2b', 7); ell(x, o.x + 26, GY - 85, 6, 6, '#ffcf4a', 3);
  for (const wx of [.12, .74]) { windowAt(x, a + o.w * wx, GY - 165, o.w * .16, 105); rr(x, a + o.w * wx - 8, GY - 58, o.w * .16 + 16, 14, 4); fillStroke(x, '#fff4d8', 5); }
}
export function townHall(x, cx, t) {
  const w = 760, h = 430, a = cx - w / 2, top = GY - h;
  // clock tower
  rr(x, cx - 85, top - 330, 170, 340, 4); fillStroke(x, '#e0d2b8', 8);
  poly(x, [[cx - 115, top - 326], [cx, top - 470], [cx + 115, top - 326]], '#2e8a7a', 8);
  ell(x, cx, top - 220, 62, 62, '#fff4d8', 8); pen(x, 7); x.beginPath(); x.moveTo(cx, top - 220); x.lineTo(cx + 26 * Math.sin(1.2), top - 220 - 26 * Math.cos(1.2));
  x.moveTo(cx, top - 220); const mA = t * .4 - .6; x.lineTo(cx + 44 * Math.sin(mA), top - 220 - 44 * Math.cos(mA)); x.stroke(); ell(x, cx, top - 220, 7, 7, INK, 0);
  for (let k = 0; k < 12; k++) { const an = k / 12 * Math.PI * 2; x.fillStyle = INK; x.fillRect(cx + 50 * Math.sin(an) - 3, top - 220 - 50 * Math.cos(an) - 3, 6, 6); }
  // body + pediment + columns
  poly(x, [[a - 20, top + 10], [cx, top - 90], [a + w + 20, top + 10]], '#c9b994', 8);
  rr(x, a, top, w, h, 4); fillStroke(x, '#e8dcc6', 8);
  rr(x, a - 20, top, w + 40, 40, 4); fillStroke(x, '#fff4d8', 7);
  sign(x, 'TOWN HALL', cx, top + 80, 340, 64);
  for (let k = 0; k < 6; k++) { const px = a + 70 + k * 124; rr(x, px - 22, top + 130, 44, h - 150, 6); fillStroke(x, '#fff4d8', 6); }
  rr(x, cx - 55, GY - 190, 110, 190, 10); fillStroke(x, '#6b4a2b', 7);
  for (let k = 0; k < 3; k++) { rr(x, a - 30 + k * 10, GY - 22 + k * 0, w + 60 - k * 20, 22, 4); }
  rr(x, a - 30, GY - 24, w + 60, 24, 4); fillStroke(x, '#d8c9a8', 6);
}
export function house(x, cx, w, h, wall, roof) { const a = cx - w / 2, top = GY - h;
  poly(x, [[a - 20, top + 4], [cx, top - 110], [a + w + 20, top + 4]], roof, 7); rr(x, a, top, w, h, 4); fillStroke(x, wall, 7);
  windowAt(x, a + w * .15, top + 40, w * .26, 70); windowAt(x, a + w * .59, top + 40, w * .26, 70); rr(x, cx - 32, GY - 120, 64, 120, 6); fillStroke(x, '#6b4a2b', 6); }
export function tree(x, cx, s = 1, sway = 0) { x.save(); x.translate(cx, GY); x.scale(s, s);
  rr(x, -16, -200, 32, 200, 8); fillStroke(x, '#8a6440', 7);
  x.rotate(sway * .02);
  for (const [a, b, r, c] of [[-60, -230, 80, '#5d8a32'], [55, -235, 78, '#6f9a3c'], [0, -300, 95, '#84b04a'], [-20, -210, 70, '#6f9a3c']]) ell(x, a, b, r, r * .88, c, 7);
  x.restore(); }
export function lamp(x, cx) { rr(x, cx - 7, GY - 330, 14, 330, 6); fillStroke(x, '#2b3a3a', 5); ell(x, cx, GY - 345, 26, 26, '#fff0b0', 6); rr(x, cx - 22, GY - 312, 44, 12, 4); fillStroke(x, '#2b3a3a', 4); }
export function bench(x, cx) { rr(x, cx - 110, GY - 95, 220, 18, 4); fillStroke(x, '#a0683a', 6); rr(x, cx - 110, GY - 150, 220, 40, 6); fillStroke(x, '#a0683a', 6);
  for (const d of [-1, 1]) { rr(x, cx + d * 90 - 8, GY - 80, 16, 80, 3); fillStroke(x, '#2b3a3a', 4); } }
export function bus(x, cx) { const a = cx - 330, top = GY - 300;
  rr(x, a, top, 660, 250, 40); fillStroke(x, '#ffcf4a', 9); x.fillStyle = '#e0662f'; x.fillRect(a + 6, top + 170, 648, 50); pen(x, 6); x.strokeRect(a + 6, top + 170, 648, 50);
  for (let k = 0; k < 5; k++) { rr(x, a + 30 + k * 116, top + 30, 96, 100, 12); fillStroke(x, '#9fd0e6', 6); }
  sign(x, 'TOWN BUS', cx - 120, top + 150, 220, 34, INK, '#ffcf4a');
  for (const d of [a + 140, a + 520]) { ell(x, d, GY - 40, 52, 52, '#242528', 8); ell(x, d, GY - 40, 20, 20, '#9aa0a6', 5); }
  ell(x, a + 650, top + 200, 14, 14, '#fff4b8', 5); }
export function board(x, cx, txt) { for (const d of [-1, 1]) { rr(x, cx + d * 190 - 10, GY - 330, 20, 330, 5); fillStroke(x, '#7a5a36', 6); }
  rr(x, cx - 230, GY - 360, 460, 30, 6); fillStroke(x, '#c0392b', 7); rr(x, cx - 210, GY - 330, 420, 220, 6); fillStroke(x, '#8a6440', 8);
  rr(x, cx - 190, GY - 312, 380, 184, 4); fillStroke(x, '#fff4d8', 6);
  const words = txt.split(' '); const lines = []; let cur = ''; x.font = '900 40px "Arial Black", Arial';
  for (const w of words) { const tr = cur ? cur + ' ' + w : w; if (x.measureText(tr).width > 330 && cur) { lines.push(cur); cur = w; } else cur = tr; } lines.push(cur);
  lines.forEach((l, i) => fitText(x, l, cx, GY - 220 + (i - (lines.length - 1) / 2) * 46, 340, 40)); }
export function desk(x, cx) { rr(x, cx - 150, GY - 150, 300, 22, 4); fillStroke(x, '#a0683a', 6); for (const d of [-1, 1]) { rr(x, cx + d * 125 - 9, GY - 130, 18, 130, 3); fillStroke(x, '#7a4b26', 5); }
  for (let k = 0; k < 5; k++) for (let j = 0; j < 1 + (k % 3); j++) ell(x, cx - 110 + k * 32, GY - 158 - j * 10, 15, 6, '#ffcf4a', 3);
  rr(x, cx + 50, GY - 172, 80, 22, 4); fillStroke(x, '#fff4d8', 4); }
export function flowers(x, a, b) { const C = ['#ff6b6b', '#ffcf4a', '#ffffff', '#c77dff']; for (let k = 0; k < (b - a) / 16; k++) { const fx = a + k * 16 + ((k * 37) % 7), fy = GY - 14 - ((k * 53) % 18);
  pen(x, 3, '#4f7a2a'); x.beginPath(); x.moveTo(fx, GY); x.lineTo(fx, fy); x.stroke(); ell(x, fx, fy, 7, 7, C[k % 4], 2.5); } }

// ---------------- the pig (front 3/4, cute), anchored at feet centre (cx, GY - plinth)
export function pig(x, cx, base, o = {}) {
  const lift = o.lift || 0, sq = o.squash || 0, look = o.look || 0;
  // plinth
  rr(x, cx - 330, GY - 120, 660, 120, 14); fillStroke(x, '#e8dcc6', 8); rr(x, cx - 360, GY - 30, 720, 30, 8); fillStroke(x, '#cdb998', 7);
  { const pw = o.plinth ? 600 : 300; rr(x, cx - pw / 2, GY - 100, pw, o.plinth ? 72 : 56, 8); fillStroke(x, o.plinth ? '#ffcf4a' : '#d8b04a', 6); fitText(x, o.plinth || 'THE TOWN PIG', cx, GY - (o.plinth ? 63 : 70), pw - 40, o.plinth ? 44 : 34); }
  const fy = GY - 120 - lift;
  x.save(); x.translate(cx, fy); x.scale(1 + sq * .04, 1 - sq * .04);
  // legs
  for (const [lx, w] of [[-190, 70], [-80, 74], [80, 74], [190, 70]]) { rr(x, lx - w / 2, -110, w, 110, 18); fillStroke(x, '#e7849b', 7); rr(x, lx - w / 2, -24, w, 24, 10); fillStroke(x, '#c8607a', 6); }
  // tail
  pen(x, 12, '#e7849b'); x.beginPath(); x.arc(-300, -300, 26, -1, 4); x.stroke(); pen(x, 5); x.beginPath(); x.arc(-300, -300, 33, -1, 4); x.stroke();
  // body
  ell(x, 0, -300, 300, 230, '#f4a3b4', 9);
  x.globalAlpha = .18; ell(x, 90, -230, 200, 120, '#ffffff', 0); x.globalAlpha = 1;
  // coin slot
  rr(x, -70, -538, 140, 22, 8); fillStroke(x, INK, 4);
  // hatch on the right flank
  rr(x, 180, -330, 90, 120, 14); fillStroke(x, '#d8b04a', 7); ell(x, 252, -270, 8, 8, '#8a6a2a', 3);
  // ears
  for (const d of [-1, 1]) { poly(x, [[d * 110, -480], [d * 200, -600], [d * 215, -450]], '#e7849b', 8); poly(x, [[d * 135, -485], [d * 195, -565], [d * 200, -470]], '#ff9fb3', 0); }
  // face
  for (const d of [-1, 1]) { ell(x, d * 95 + look * 8, -390, 38, 44, '#ffffff', 7); ell(x, d * 95 + look * 16, -382, 16, 18, INK, 0); ell(x, d * 95 + look * 16 + 6, -390, 5, 5, '#ffffff', 0);
    if (o.worry) { pen(x, 7); x.beginPath(); x.moveTo(d * 70, -450 + (d > 0 ? 10 : 0)); x.lineTo(d * 125, -450 + (d > 0 ? 0 : 10)); x.stroke(); } }
  for (const d of [-1, 1]) { x.globalAlpha = .5; ell(x, d * 180, -310, 40, 26, '#ff7f98', 0); x.globalAlpha = 1; }
  ell(x, 0, -300, 105, 78, '#e7849b', 8); for (const d of [-1, 1]) ell(x, d * 38, -300, 18, 26, '#7a2c40', 0);
  pen(x, 6); x.beginPath(); if (o.worry) x.arc(0, -170, 40, Math.PI + .5, -.5); else x.arc(0, -225, 40, .4, Math.PI - .4); x.stroke();
  if (o.cut != null) {   // window in the left flank: the trust fund pile of bond bundles
    x.save(); x.beginPath(); x.ellipse(-205, -300, 74, 108, 0, 0, Math.PI * 2); x.fillStyle = '#fff4d8'; x.fill(); x.clip();
    const n = Math.round(o.cut * 12); for (let k = 0; k < n; k++) { const by = -200 - k * 16; rr(x, -262 + (k % 2) * 8, by - 15, 106, 15, 3); fillStroke(x, '#9fd08a', 3);
      x.fillStyle = '#2e8a7a'; x.fillRect(-214 + (k % 2) * 8, by - 15, 10, 15); }
    x.restore(); x.beginPath(); x.ellipse(-205, -300, 74, 108, 0, 0, Math.PI * 2); pen(x, 9, o.cutGlow ? '#ffcf4a' : INK); x.stroke(); }
  if (o.bandage) { x.save(); x.rotate(-.5); rr(x, 40, -470, 120, 34, 8); fillStroke(x, '#f4d8b0', 5); x.restore(); }
  if (o.sweat) { x.globalAlpha = .9; ell(x, 230, -470 + (o.sweat * 40) % 40, 12, 18, '#9fd0e6', 4); x.globalAlpha = 1; }
  x.restore();
  return { slot: [cx, fy - 538 * (1 - sq * .04)], hatch: [cx + 230, fy - 270] };
}

// ---------------- cobbles + road (front)
export function ground(x, a, b) {
  x.fillStyle = '#d9c3a0'; x.fillRect(a, GY - 2, b - a, 1400); pen(x, 7); x.beginPath(); x.moveTo(a, GY); x.lineTo(b, GY); x.stroke();
  for (let r = 0; r < 6; r++) for (let c = Math.floor(a / 70); c < b / 70; c++) { const cx = c * 70 + (r % 2) * 35, cy = GY + 20 + r * 34;
    rr(x, cx + 4, cy, 58, 26, 10); fillStroke(x, ['#e6d2ae', '#cdb38c', '#dcc59e', '#c9ad86'][(r * 7 + c * 3 & 3)], 3); }
  x.fillStyle = '#6f6a70'; x.fillRect(a, GY + 230, b - a, 200); pen(x, 7); x.beginPath(); x.moveTo(a, GY + 230); x.lineTo(b, GY + 230); x.stroke();
  for (let c = Math.floor(a / 160); c < b / 160; c++) { x.fillStyle = '#fff4d8'; x.fillRect(c * 160 + 20, GY + 330, 90, 14); }
  x.fillStyle = '#7fae4e'; x.fillRect(a, GY + 430, b - a, 1400); pen(x, 7); x.beginPath(); x.moveTo(a, GY + 430); x.lineTo(b, GY + 430); x.stroke();
  x.fillStyle = '#6f9a3c'; for (let c = Math.floor(a / 90); c < b / 90; c++) { x.beginPath(); x.ellipse(c * 90 + 40, GY + 470 + (c % 3) * 30, 30, 10, 0, 0, 7); x.fill(); }
}

// ---------------- office interior (world coords 0..1920, floor at GY)
export function office(x, o = {}) {
  x.fillStyle = o.wall || '#e8d8b8'; x.fillRect(-400, -200, 2720, GY + 200); x.fillStyle = 'rgba(36,23,38,.06)'; for (let k = -400; k < 2320; k += 80) x.fillRect(k, -200, 40, GY + 200);
  x.fillStyle = '#a0683a'; x.fillRect(-400, GY - 160, 2720, 160); pen(x, 7); x.beginPath(); x.moveTo(-400, GY - 160); x.lineTo(2320, GY - 160); x.stroke();
  x.fillStyle = '#8a5a30'; x.fillRect(-400, GY, 2720, 600); x.beginPath(); x.moveTo(-400, GY); x.lineTo(2320, GY); x.stroke();
  for (let k = -400; k < 2320; k += 120) { pen(x, 3, 'rgba(36,23,38,.35)'); x.beginPath(); x.moveTo(k, GY); x.lineTo(k - 60, GY + 600); x.stroke(); }
  // window
  rr(x, 1250, 180, 420, 330, 8); fillStroke(x, '#9fd0e6', 8); pen(x, 6); x.beginPath(); x.moveTo(1460, 180); x.lineTo(1460, 510); x.moveTo(1250, 345); x.lineTo(1670, 345); x.stroke();
  rr(x, 1230, 500, 460, 24, 4); fillStroke(x, '#fff4d8', 6);
  // clock + sign
  ell(x, 420, 230, 70, 70, '#fff4d8', 8); pen(x, 7); x.beginPath(); x.moveTo(420, 230); x.lineTo(420, 180); x.moveTo(420, 230); x.lineTo(455, 245); x.stroke();
  if (o.sign) { rr(x, 560, 150, 560, 110, 10); fillStroke(x, '#2e8a7a', 8); fitText(x, o.sign, 840, 205, 510, 50, '#fff4d8'); }
  if (o.flag) { rr(x, 180, 330, 14, 530, 5); fillStroke(x, '#b8a06a', 5); for (let k = 0; k < 7; k++) { x.fillStyle = k % 2 ? '#fff4d8' : '#c0392b'; x.fillRect(194, 340 + k * 22, 230, 22); }
    x.fillStyle = '#3b6ea8'; x.fillRect(194, 340, 100, 88); pen(x, 6); x.strokeRect(194, 340, 230, 154); }
  if (o.desk !== false) officeDesk(x, o.deskX || 960);
}
export function officeDesk(x, dx) { rr(x, dx - 330, GY - 230, 660, 40, 6); fillStroke(x, '#7a4b26', 7); rr(x, dx - 300, GY - 190, 600, 190, 6); fillStroke(x, '#8a5a30', 7);
  rr(x, dx - 120, GY - 262, 170, 34, 4); fillStroke(x, '#fff4d8', 5); rr(x, dx + 130, GY - 290, 60, 60, 6); fillStroke(x, '#3a3f4a', 5); }
