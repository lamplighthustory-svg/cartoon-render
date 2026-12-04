// Tiny Town Tales EP03 (2D storybook version). ?p=p0..p6, window.render(t) draws time t synchronously.
import { person } from '../ep01/draw2.js';
import { INK, GY, clamp, smooth, lerp, drawSky, drawHills, shop, townHall, house, tree, lamp, bench, bus, board, desk, flowers, pig, ground } from './town2d.js';

const W = 1920, H = 1080, FPS = 30;
const cv = document.createElement('canvas'); cv.width = W; cv.height = H; document.body.prepend(cv); const x = cv.getContext('2d');
const P = new URLSearchParams(location.search).get('p') || 'p0';
const TM = await (await fetch('./timing.json')).json();
const T = TM[P] || { sents: [{ s: 0, e: 1 }], dur: 1 }, SS = T.sents, END = T.dur;
const S = (i) => Math.max(0, SS[i].s - 0.12);

// ================================================================ cast
const WHITE = '#ece6da';
const LOOK = {
  rosa: { hat: 'hair', hairC: '#6a3220', coat: '#fff4d8', pants: '#c0392b', skin: '#e3a97c', mood: 'happy' },
  driver: { hat: 'bowler', coat: '#3b6ea8', pants: '#2b3a5a', mous: 1, mousC: '#3a2a1c' },
  kid: { hat: 'hair', hairC: '#d89a3a', coat: '#ff8a5c', pants: '#3b6ea8', mood: 'happy' },
  w1: { hat: 'farmer', coat: '#6b7a5a', pants: '#4b4238' },
  w2: { hat: 'hair', hairC: '#2a1c12', coat: '#7a4a6a', pants: '#3a3040', suit: 1, tie: '#ffcf4a', skin: '#a8714a' },
  gma: { hat: 'hair', hairC: WHITE, coat: '#a05a8a', pants: '#5a3a5a', glasses: 1, mood: 'happy' },
  walt: { hat: 'hair', hairC: WHITE, coat: '#6a7a9a', pants: '#4a4a5a', beard: WHITE, mood: 'happy' },
  g3: { hat: 'bowler', coat: '#8a6a4a', pants: '#4a3a2a', mous: 1, mousC: WHITE, skin: '#c48a5a' },
  g4: { hat: 'hair', hairC: WHITE, coat: '#5a8a7a', pants: '#3a4a4a', glasses: 1 },
  acct: { hat: 'hair', hairC: '#2a1c12', coat: '#3d3f46', pants: '#2f3035', suit: 1, glasses: 1, tie: '#c0392b', item: 'paper', mood: 'stern' },
  painter: { hat: 'farmer', coat: '#fff4d8', pants: '#3b6ea8', arms: 'up' },
};
const SPR = {}; const spr = (k, o) => { const key = k + JSON.stringify(o || {}); return SPR[key] || (SPR[key] = person({ ...LOOK[k], ...o })); };
// fixed town positions (world x); scale 1 = 300 px tall
const POS = { rosa: 1720, w1: 1560, w2: 1400, kid: 1100, driver: 820, gma: 2560, walt: 2690, g3: 2820, g4: 2950, acct: 3230, painter: 3470 };
const SC = { kid: .64 };
const PIGX = 2150, FWD = 130;
let PIGPTS = { slot: [PIGX, 0], hatch: [PIGX, 0] };

// ================================================================ overlays (DOM)
const OV = document.getElementById('ov');
const pop = (u, d = .25) => smooth(u / d);
const OVL = {
  plate: (name, role, at = 0) => (lt) => { const a = pop(lt - at, .3); return `<div class="plate" style="opacity:${a};transform:translateX(${(1 - a) * -40}px)"><b>${name}</b><span>${role}</span></div>`; },
  big: (txt, sub, at = 0) => (lt) => { const a = pop(lt - at, .25); return `<div class="big" style="opacity:${a};transform:scale(${lerp(1.3, 1, a)})">${txt}${sub ? `<small>${sub}</small>` : ''}</div>`; },
  year: (from, to, sub, dur = 1.2) => (lt) => OVL.big(String(Math.round(lerp(from, to, smooth(lt / dur)))), lt > dur ? sub : '')(lt + .3),
  paper: (title, lines, times = [], cls = '') => (lt) => { const a = pop(lt, .3);
    return `<div class="paper ${cls}" style="opacity:${a};transform:rotate(-2deg) translateY(${(1 - a) * 60}px)"><h2>${title}</h2>${lines.map((l, i) => `<p style="opacity:${pop(lt - (times[i] ?? 0), .2)}">${l}</p>`).join('')}</div>`; },
  inout: (a, b, dur = 1.2) => (lt) => { const u = smooth(lt / dur); return `<div class="io" style="opacity:${pop(lt, .3)}"><div class="r"><span>COINS IN</span><i style="width:${a * u}%;background:#ffcf4a"></i></div><div class="r"><span>COINS OUT</span><i style="width:${b * u}%;background:#f4a3b4"></i></div></div>`; },
  title: (at = 0) => (lt) => { const a = pop(lt - at, .5); return `<div class="ttl" style="opacity:${a};transform:translateY(${(1 - a) * 30}px)"><div class="k">TINY TOWN TALES</div><div class="t">THE PIGGY BANK<br>PROBLEM</div></div>`; },
};
const both = (...fs) => (lt, t) => fs.map(f => f(lt, t)).join('');

// ================================================================ shots: cam [cx, cy, zoom] -> [cx, cy, zoom]
const C = (a, b) => [a, b];
const ALL = ['rosa', 'w1', 'w2', 'kid', 'driver', 'gma', 'walt', 'g3', 'g4', 'acct'];
const PARTS = {};
PARTS.p0 = [
  { i: 0, cam: C([2150, 690, .5], [2150, 720, .62]), cast: ALL, coins: [['rosa', 1.6, 0], ['w2', 1.8, .7]], env: ['gma', 'walt'] },
  { i: 1, cam: C([1620, 730, .82], [1680, 740, .9]), cast: ['rosa', 'w1', 'w2', 'kid', 'driver'], coins: [['rosa', 1.5, 0], ['w1', 1.7, .5], ['w2', 1.6, .9], ['kid', 1.8, .2], ['driver', 1.9, 1.1]] },
  { i: 2, cam: C([1830, 800, 1.65], [1840, 800, 1.78]), cast: ['rosa', 'w1'], coins: [['rosa', 1.4, .1]], ov: OVL.plate('ROSA', 'The baker. Made up, but there are millions like her', .15) },
  { i: 3, cam: C([700, 870, 1.15], [680, 870, 1.22]), cast: ['driver', 'kid'], coins: [['driver', 1.3, .2]] },
  { i: 4, cam: C([1130, 750, 1.2], [1130, 760, 1.3]), cast: ['kid', 'w2'], coins: [['kid', 1.3, .25]] },
  { i: 5, cam: C([2560, 710, .92], [2600, 720, 1.0]), cast: ['gma', 'walt', 'g3', 'g4'], env: ['gma', 'walt', 'g3', 'g4'] },
  { i: 6, blur: 1, cam: C([2150, 720, .62], [2150, 720, .63]), cast: ALL, ov: OVL.inout(92, 64, 1.4) },
  { i: 7, pig: 'light', cam: C([2150, 670, .95], [2150, 630, 1.08]), cast: ['rosa', 'gma'], coins: [['rosa', 2.6, .6]] },
  { i: 8, cam: C([3480, 770, 1.25], [3500, 760, 1.32]), cast: ['acct'], ov: (lt) => lt > 1.0 ? OVL.paper('THE COIN COUNT', ['IN: fewer every year', 'OUT: more every year'], [.3, .9], 'r')(lt - 1.0) : '' },
  { i: 9, blur: 1, pig: 'worry', cam: C([2150, 630, 1.0], [2150, 630, 1.03]), ov: OVL.year(2026, 2032, 'THE PIG HITS EMPTY', 1.1) },
  { i: 10, cam: C([3640, 760, 1.35], [3650, 750, 1.45]), cast: ['painter'], board: ['FULL RETIREMENT AGE', 'STANDARD MONTHLY BENEFIT AGE', 2.6] },
  { i: 11, golden: 1, cam: C([2150, 700, .66], [2150, 660, .56]), cast: ALL, coins: [['rosa', 1.6, 0], ['w1', 1.7, .5], ['kid', 1.9, 1]], env: ['gma', 'g3'], ov: OVL.title(.4) },
  { i: 12, golden: 1, end: 1, cam: C([2150, 660, .56], [2150, 620, .5]), cast: ALL, coins: [['rosa', 1.6, 0], ['w1', 1.7, .5]], env: ['gma', 'g3'], ov: OVL.title(-5) },
];

const SH = PARTS[P].map((s, k, A) => { const a = k ? S(s.i) : 0; return { ...s, a, b: k + 1 < A.length ? S(A[k + 1].i) : END }; });
const BACK = Array.from({ length: 22 }, (_, i) => ({ x: -500 + i * 260, w: 200 + (i * 37) % 70, h: 170 + (i * 53) % 90, wall: ['#f2d6a2', '#bfd8e8', '#f7c6d4', '#d8e8bf', '#f0e0c0', '#e0c8e8'][i % 6], roof: ['#c0392b', '#3b6ea8', '#7a4a6a', '#2e8a7a', '#a0523a'][i % 5] }));
const handOf = (k) => [POS[k] + 55 * (SC[k] || 1), GY - 200 * (SC[k] || 1)];   // plaza coords (inside the FWD translate)

window.render = (t) => {
  const sh = SH.find(s => t >= s.a && t < s.b) || SH[SH.length - 1], lt = t - sh.a, u = smooth(lt / Math.max(.5, sh.b - sh.a));
  const [c0, c1] = sh.cam; const cx = lerp(c0[0], c1[0], u), cy = lerp(c0[1], c1[1], u), z = lerp(c0[2], c1[2], u);
  const toWorld = () => x.setTransform(z, 0, 0, z, W / 2 - cx * z, H / 2 - cy * z);
  const vx0 = cx - W / 2 / z - 50, vx1 = cx + W / 2 / z + 50;
  x.setTransform(1, 0, 0, 1, 0, 0);
  drawSky(x, W, H, cx, t, sh.golden);
  // hills: screen space, slight parallax, sitting on the horizon of the current view
  x.save(); const hy = H / 2 + (GY - 260 - cy) * z; x.translate(0, hy - H * .70); drawHills(x, cx * .5, 0, H); x.restore();
  // back row of houses (parallax 0.75, smaller)
  x.save(); x.setTransform(z * .62, 0, 0, z * .62, W / 2 - cx * .75 * .62 * z, H / 2 + (GY - 170 - cy) * z - GY * .62 * z);
  for (const b of BACK) house(x, b.x, b.w, b.h, b.wall, b.roof); x.restore();
  // main street (a lawn strip behind the shops so the back houses never float)
  toWorld();
  x.fillStyle = '#86b456'; x.fillRect(vx0, GY - 172, vx1 - vx0, 180); x.lineWidth = 6; x.strokeStyle = INK; x.beginPath(); x.moveTo(vx0, GY - 172); x.lineTo(vx1, GY - 172); x.stroke();
  shop(x, { x: 480, w: 540, h: 430, wall: '#f2d6a2', roof: '#c0392b', name: 'BAKERY', aw1: '#c0392b', aw2: '#fff4d8', chim: 1 });
  shop(x, { x: 1100, w: 500, h: 400, wall: '#f7c6d4', roof: '#3b6ea8', name: 'ICE CREAM', aw1: '#7ec8d8', aw2: '#fff4d8' });
  townHall(x, PIGX, t);
  shop(x, { x: 3200, w: 580, h: 480, wall: '#d8d4cc', roof: '#5a6a7a', name: 'BANK', aw1: '#2e8a7a', aw2: '#fff4d8' });
  shop(x, { x: 3820, w: 520, h: 420, wall: '#bfd8e8', roof: '#7a4a6a', name: 'POST OFFICE', aw1: '#3b6ea8', aw2: '#fff4d8' });
  for (const [tx, s] of [[-80, 1.2], [790, 1.0], [1420, 1.1], [2700, 1.05], [3520, .95], [4200, 1.2], [4520, 1.0]]) tree(x, tx, s, Math.sin(t * 1.3 + tx));
  ground(x, vx0, vx1);
  x.save(); x.translate(0, FWD);   // the plaza sits in front of the street
  for (const lx of [1500, 2910, 4120]) lamp(x, lx);
  bench(x, 2980);
  flowers(x, PIGX - 400, PIGX - 340); flowers(x, PIGX + 340, PIGX + 400);
  // pig
  let po = {};
  if (sh.pig === 'light') po = { lift: smooth(lt / 1.2) * (60 + Math.sin(lt * 5) * 14), sweat: lt * 1.5 };
  if (sh.pig === 'worry') po = { worry: 1 };
  po.squash = Math.sin(t * 1.4) * .5;
  PIGPTS = pig(x, PIGX, 0, po);
  desk(x, 3060);
  board(x, 3650, sh.board ? (lt < sh.board[2] ? sh.board[0] : sh.board[1]) : 'NOTICES');
  // cast
  const throwing = new Set((sh.coins || []).filter(([k, per, ph]) => ((lt + ph) % per) < .35).map(c => c[0]));
  for (const k of (sh.cast || [])) { const s = SC[k] || 1, h = 300 * s, w = h * 400 / 900, o = throwing.has(k) ? { arms: 'wave' } : {};
    const img = spr(k, o), bob = Math.abs(Math.sin(t * 2.2 + POS[k])) * 3 * s + (throwing.has(k) ? 4 : 0);
    x.save(); x.globalAlpha = .18; x.beginPath(); x.ellipse(POS[k], GY + 6, w * .42, 10 * s, 0, 0, Math.PI * 2); x.fillStyle = INK; x.fill(); x.restore();
    x.drawImage(img, POS[k] - w / 2, GY - h - bob + 4, w, h); }
  // coins
  for (const [k, per, ph] of (sh.coins || [])) { if (!(sh.cast || []).includes(k)) continue; const a = ((lt + ph) % per) - .15, fl = .95; if (a < 0 || a > fl) continue;
    const q = a / fl, [fx, fy] = handOf(k), [tx, ty] = PIGPTS.slot; const px = lerp(fx, tx, q), py = lerp(fy, ty, q) - Math.sin(q * Math.PI) * 260;
    x.save(); x.translate(px, py); x.scale(Math.cos(t * 12 + ph * 3), 1); x.beginPath(); x.ellipse(0, 0, 22, 22, 0, 0, Math.PI * 2); x.fillStyle = '#ffcf4a'; x.fill(); x.lineWidth = 5; x.strokeStyle = INK; x.stroke();
    x.fillStyle = '#e0a020'; x.font = '900 24px Arial Black'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('$', 0, 1); x.restore(); }
  // envelopes from the hatch
  (sh.env || []).forEach((k, i) => { if (!(sh.cast || []).includes(k)) return; const per = 2.2, a = ((lt + i * .55) % per) - .2, fl = 1.1; if (a < 0) return; const q = Math.min(1, a / fl);
    const [fx, fy] = PIGPTS.hatch, [tx, ty] = handOf(k); const px = lerp(fx, tx, q), py = lerp(fy, ty, q) - Math.sin(q * Math.PI) * 120;
    x.save(); x.translate(px, py); x.rotate(Math.sin(t * 6 + i) * .2); x.beginPath(); x.roundRect(-34, -22, 68, 44, 4); x.fillStyle = '#fff4d8'; x.fill(); x.lineWidth = 5; x.strokeStyle = INK; x.stroke();
    x.beginPath(); x.moveTo(-34, -22); x.lineTo(0, 4); x.lineTo(34, -22); x.stroke(); x.beginPath(); x.arc(0, 5, 7, 0, 7); x.fillStyle = '#c0392b'; x.fill(); x.restore(); });
  x.restore();
  // the bus sits on the road in front
  x.save(); x.translate(0, 300); bus(x, 380); x.restore();
  x.setTransform(1, 0, 0, 1, 0, 0);
  cv.style.filter = ((sh.golden ? 'sepia(.12) saturate(1.1)' : '') + (sh.blur ? ' blur(6px) brightness(.72)' : '')).trim() || 'none';
  OV.innerHTML = sh.ov ? sh.ov(lt, t) : '';
  const fade = sh.end ? smooth((t - (END - .7)) / .7) : 0; if (fade > 0) { x.fillStyle = `rgba(0,0,0,${fade})`; x.fillRect(0, 0, W, H); }
  return Math.round(t * FPS);
};
window.END = END;
window.ready = true;
