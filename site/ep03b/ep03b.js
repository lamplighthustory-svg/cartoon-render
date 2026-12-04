// Tiny Town Tales EP03 (2D storybook version). ?p=p0..p6, window.render(t) draws time t synchronously.
// Focus system: shot.focus dims everything outside a soft spotlight; the focused character glows gold.
import { person } from '../ep01/draw2.js';
import { INK, GY, clamp, smooth, lerp, drawSky, drawHills, shop, townHall, house, tree, lamp, bench, bus, board, desk, flowers, pig, ground, office, officeDesk } from './town2d.js';

const W = 1920, H = 1080, FPS = 60;
const cv = document.createElement('canvas'); cv.width = W; cv.height = H; document.body.prepend(cv); const x = cv.getContext('2d');
const P = new URLSearchParams(location.search).get('p') || 'p0';
const TM = await (await fetch('./timing.json')).json();
const T = TM[P] || { sents: [{ s: 0, e: 1 }], dur: 1, words: [] }, SS = T.sents, WD = T.words || [];
const END = T.dur + (P === 'p6' ? 3.5 : 0);
const S = (i) => Math.max(0, SS[i].s - 0.12);
// time (relative to S(i)) of the first word at/after sentence i that starts with `w`
const R = (i, w, n = 1) => { const lw = w.toLowerCase(); for (const q of WD) { if (q.s < SS[i].s - .05) continue; if (q.w.toLowerCase().replace(/[^a-z0-9$]/g, '').startsWith(lw) && --n === 0) return Math.max(0, q.s - S(i) - .05); } return .2; };
const A = (i, w) => S(i) + R(i, w);   // absolute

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
  g5: { hat: 'hair', hairC: WHITE, coat: '#c08a5a', pants: '#5a4a3a', mood: 'happy', skin: '#a8714a' },
  g6: { hat: 'bowler', coat: '#5a5a7a', pants: '#3a3a4a', beard: WHITE },
  acct: { hat: 'hair', hairC: '#2a1c12', coat: '#3d3f46', pants: '#2f3035', suit: 1, glasses: 1, tie: '#c0392b', item: 'paper', mood: 'stern' },
  painter: { hat: 'farmer', coat: '#fff4d8', pants: '#3b6ea8', arms: 'up' },
  fdr: { hat: 'hair', hairC: '#9a9a9a', coat: '#3d3f46', pants: '#2f3035', suit: 1, tie: '#3b6ea8', glasses: 1, item: 'paper', arms: 'hold', mood: 'happy' },
  ida: { hat: 'hair', hairC: WHITE, coat: '#8a5a9a', pants: '#5a3a5a', glasses: 1, mood: 'happy' },
  clerk: { hat: 'hair', hairC: '#3a2a1c', coat: '#5a6a7a', pants: '#3a4a5a', suit: 1, tie: '#c0392b', glasses: 1, mood: 'happy' },
};
const SPR = {}; const spr = (k, o) => { const key = k + JSON.stringify(o || {}); return SPR[key] || (SPR[key] = person({ ...LOOK[k], ...o })); };
const POS = { rosa: 1720, w1: 1560, w2: 1400, kid: 1100, driver: 820, gma: 2560, walt: 2690, g3: 2820, g4: 2950, g5: 3080, g6: 3340, acct: 3230, painter: 3470, ida: 2690, fdr: 960, clerk: 900 };
const SC = { kid: .64 };
const PIGX = 2150, FWD = 130;
const PILE_DEF = { p3: .95, p4: .85, p5: .85, p6: .8 };
let PIGPTS = { slot: [PIGX, 0], hatch: [PIGX, 0] };

// ================================================================ overlays (DOM)
const OV = document.getElementById('ov');
const pop = (u, d = .25) => smooth(u / d);
const fmt = (v, d = 0) => v.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
const fig = (cls, s, frac = 1) => frac >= 1 ? `<i class="f ${cls}" style="--s:${s}px"></i>` : `<span class="fw" style="width:${(s + 10) * frac}px"><i class="f ${cls}" style="--s:${s}px"></i></span>`;
const OVL = {
  plate: (name, role, at = 0) => (lt) => { const a = pop(lt - at, .3); return `<div class="plate" style="opacity:${a};transform:translateX(${(1 - a) * -40}px)"><b>${name}</b><span>${role}</span></div>`; },
  big: (txt, sub, at = 0) => (lt) => { const a = pop(lt - at, .25); return `<div class="big" style="opacity:${a};transform:scale(${lerp(1.3, 1, a)})">${txt}${sub ? `<small>${sub}</small>` : ''}</div>`; },
  year: (from, to, sub, dur = 1.2) => (lt) => OVL.big(String(Math.round(lerp(from, to, smooth(lt / dur)))), lt > dur ? sub : '')(lt + .3),
  count: (from, to, o = {}) => (lt) => { const at = o.at || 0; if (lt < at) return ''; const v = lerp(from, to, smooth((lt - at) / (o.dur || 1)));
    return OVL.big(`${o.pre || ''}${fmt(v, o.dec || 0)}${o.suf ? `<span class="u">${o.suf}</span>` : ''}`, o.sub)(lt - at); },
  paper: (title, lines, times = [], cls = '') => (lt) => { const a = pop(lt, .3);
    return `<div class="paper ${cls}" style="opacity:${a};transform:rotate(-2deg) translateY(${(1 - a) * 60}px)"><h2>${title}</h2>${lines.map((l, i) => `<p style="opacity:${pop(lt - (times[i] ?? 0), .2)}">${l}</p>`).join('')}</div>`; },
  inout: (a, b, dur = 1.2) => (lt) => { const u = smooth(lt / dur); return `<div class="io" style="opacity:${pop(lt, .3)}"><div class="r"><span>COINS IN</span><i style="width:${a * u}%;background:#ffcf4a"></i></div><div class="r"><span>COINS OUT</span><i style="width:${b * u}%;background:#f4a3b4"></i></div></div>`; },
  title: (at = 0) => (lt) => { const a = pop(lt - at, .5); return `<div class="ttl" style="opacity:${a};transform:translateY(${(1 - a) * 30}px)"><div class="k">TINY TOWN TALES</div><div class="t">THE PIGGY BANK<br>PROBLEM</div></div>`; },
  chap: (n, t) => (lt) => { const a = pop(lt - .1, .35) * (1 - pop(lt - 2.6, .4)); return a <= 0 ? '' : `<div class="chap" style="opacity:${a};transform:scale(${lerp(1.15, 1, pop(lt - .1, .35))})"><div class="cn">CHAPTER ${n}</div><div class="ct">${t}</div></div>`; },
  tag: (txt, at = 0) => (lt) => `<div class="tag" style="opacity:${pop(lt - at, .25)}">${txt}</div>`,
  // floating labels [text, x, y, at]; the newest one is gold
  lab: (list) => (lt) => { const vis = list.filter(l => lt >= l[3]); return vis.map((l, k) => `<div class="lab ${k === vis.length - 1 ? 'hot' : ''}" style="left:${l[1]}px;top:${l[2]}px;opacity:${pop(lt - l[3], .2)};transform:translate(-50%,-50%) scale(${lerp(1.25, 1, pop(lt - l[3], .2))})">${l[0]}</div>`).join(''); },
  cross: (txt, at, cls = '') => (lt) => { const u = pop(lt - at, .25); return `<div class="xs ${cls}" style="opacity:${pop(lt, .25)}">${txt}<i style="transform:translate(-50%,-50%) rotate(14deg) scaleX(${u})"></i><i style="transform:translate(-50%,-50%) rotate(-14deg) scaleX(${pop(lt - at - .12, .25)})"></i></div>`; },
  check: (o) => (lt) => { const a = o.still ? 1 : pop(lt, .35);
    let amt = o.amt, hot = 0;
    if (o.old != null) { if (lt < o.at) amt = o.old; else { amt = `<s>${o.old}</s><span>${o.amt}</span>`; hot = 1; } }
    else if (lt < (o.at ?? 1e9)) amt = '?'; else hot = 1;
    return `<div class="check" style="opacity:${a};transform:rotate(-2deg) translateY(${(1 - a) * 80}px)"><div class="top"><span>U.S. TREASURY</span><span>${o.no || ''}</span></div>
      <div class="dt">${o.date}</div><div class="pay">PAY TO <u>${o.name}</u></div><div class="amt ${hot ? 'hot' : ''}" style="transform:scale(${hot ? lerp(1.2, 1, pop(lt - o.at, .25)) : 1})">${amt}</div><div class="memo">${o.memo || ''}</div></div>`; },
  // workers-per-retiree picture
  ratio: (year, n, txt) => (lt) => { const s = n > 50 ? 30 : 110, shown = n * smooth(lt / (n > 50 ? 1.1 : .6)); let ws = '';
    for (let k = 0; k < Math.ceil(n); k++) { const fr = Math.min(1, n - k); if (k >= shown) ws += fig('off ' + (s < 50 ? 's' : ''), s, fr); else ws += fig(s < 50 ? 's' : '', s, fr); }
    return `<div class="panel ratio" style="opacity:${pop(lt, .25)}"><h2>${year}</h2><div class="row"><div class="ws">${ws}</div><div class="colon">:</div><div class="rt">${fig('ret', 110)}<br>1 RETIREE</div></div>
      <div class="foot"><em>${txt}</em> WORKERS PER RETIREE</div></div>`; },
  // bars [{l, v, t, at(abs), k}] ; newest k-bar is gold
  bars: (title, items, t0) => (lt, t) => { const vis = items.filter(b => t >= b.at && b.k); const hotB = vis[vis.length - 1];
    return `<div class="panel" style="opacity:${pop(t - t0, .25)}"><h2>${title}</h2><div class="bars">${items.map(b => { const u = smooth((t - b.at) / .7);
      return `<div class="bar ${b === hotB ? 'hot' : ''}" style="opacity:${t >= b.at ? 1 : 0}"><b>${b.t}</b><i style="height:${b.v * 2.4 * u}px"></i><span>${b.l}</span></div>`; }).join('')}</div></div>`; },
  signs: (rows, t0) => (lt, t) => { const vis = rows.filter(r => t >= r.at);
    return `<div class="panel" style="opacity:${pop(t - t0, .25)};padding-top:50px"><h2>THE NEW NAMES</h2>${rows.map(r => { const on = t >= r.at, hot = r === vis[vis.length - 1];
      return `<div class="sg ${hot ? 'hot' : ''}" style="opacity:${on ? (hot ? 1 : .55) : 0};transform:scale(${hot ? lerp(1.06, 1.02, pop(t - r.at, .3)) : 1})"><b>${r.n}</b><div>${r.old ? `<s>${r.old}</s>` : ''}<span>${r.name}</span></div></div>`; }).join('')}</div>`; },
  menu: (cols, t0) => (lt, t) => { const all = cols.flatMap(c => c.items).filter(q => t >= q[1]); const hot = all.sort((a, b) => a[1] - b[1])[all.length - 1];
    return `<div class="panel menu" style="opacity:${pop(t - t0, .25)}"><h2>THE MENU OF FIXES</h2><div class="cols">${cols.map(c => `<div style="opacity:${t >= c.at ? 1 : 0}"><h3 style="background:${c.c}">${c.h}</h3>${c.items.map(q =>
      `<div class="it ${q === hot ? 'hot' : ''}" style="opacity:${pop(t - q[1], .2)}">${q[0]}</div>`).join('')}</div>`).join('')}</div></div>`; },
  news: (hl, t0, stampAt) => (lt, t) => { const a = pop(t - t0, .35), u = pop(t - stampAt, .22);
    return `<div class="news" style="opacity:${a};transform:rotate(-3deg) scale(${lerp(.85, 1, a)})"><div class="mast">The Tiny Town Times</div><div class="hl">${hl}</div>${'<div class="ln"></div>'.repeat(9)}
      ${t >= stampAt ? `<div class="st" style="opacity:${u};transform:rotate(-12deg) scale(${lerp(2.2, 1, u)})">EMPTY IS NOT ZERO</div>` : ''}</div>`; },
  slice: (bossAt) => (lt) => { const u1 = smooth((lt - .3) / .5), u2 = smooth((lt - bossAt) / .5), wd = 1420;
    return `<div class="panel" style="opacity:${pop(lt, .25)}"><h2>EVERY PAYCHECK</h2><div class="pay2"><i style="left:0;width:${6.2 * wd / 100 * u1}px"></i><i style="left:${6.2 * wd / 100}px;width:${6.2 * wd / 100 * u2}px;opacity:${u2 > 0 ? 1 : 0}"></i><div class="pl">THE REST IS YOURS</div></div>
      <div class="pl2"><div style="left:0;opacity:${u1}"><em style="background:#ffcf4a;padding:0 12px;border:5px solid #241726;border-radius:10px">6.2%</em> FROM YOU</div>
      <div style="left:520px;opacity:${u2}">+ <em style="background:#ffcf4a;padding:0 12px;border:5px solid #241726;border-radius:10px">6.2%</em> FROM YOUR BOSS</div></div>
      <div class="foot" style="opacity:${pop(lt - bossAt - .9, .3)}">= <em>12.4%</em> GOES INTO THE PIG</div></div>`; },
  quarter: () => (lt) => `<div class="panel ratio" style="opacity:${pop(lt, .25)}"><h2>NEW RETIREES</h2><div class="row">${[0, 1, 2, 3].map(k => `<div style="opacity:${pop(lt - .15 * k, .2)}">${fig(k === 0 ? (lt > .9 ? '' : 'off') : 'off', 170)}</div>`).join('')}</div>
    <div class="foot" style="opacity:${pop(lt - .9, .25)}"><em>1 IN 4</em> START AT 62</div></div>`,
};
const both = (...fs) => (lt, t) => fs.map(f => f(lt, t)).join('');
const after = (d, f) => (lt, t) => lt >= d ? f(lt - d, t) : '';

// ================================================================ shots
const C = (a, b) => [a, b];
const ALL = ['rosa', 'w1', 'w2', 'kid', 'driver', 'gma', 'walt', 'g3', 'g4', 'acct'];
const COINS = [['rosa', 1.5, 0], ['w1', 1.7, .5], ['w2', 1.6, .9], ['kid', 1.8, .2], ['driver', 1.9, 1.1]];
const GRAND = ['gma', 'walt', 'g3', 'g4'], GRAND6 = ['gma', 'walt', 'g3', 'g4', 'g5', 'g6'];
const moods = (keys, mood) => Object.fromEntries(keys.map(k => [k, { mood }]));
const WIDE = (o = {}) => ({ cam: C([2150, 680, .55], [2150, 665, .72]), cast: ALL, coins: COINS.slice(0, 3), env: ['gma', 'walt'], ...o });
const OFF1935 = { scene: 'office', office: { sign: 'WASHINGTON, D.C.', flag: 1 } };
const PARTS = {};
PARTS.p0 = [
  { i: 0, cam: C([2150, 690, .5], [2150, 720, .62]), cast: ALL, coins: [['rosa', 1.6, 0], ['w2', 1.8, .7]], env: ['gma', 'walt'] },
  { i: 1, cam: C([1620, 730, .82], [1680, 740, .9]), cast: ['rosa', 'w1', 'w2', 'kid', 'driver'], coins: COINS, focus: 'slot' },
  { i: 2, cam: C([1830, 800, 1.65], [1840, 800, 1.78]), cast: ['rosa', 'w1'], coins: [['rosa', 1.4, .1]], focus: 'rosa', ov: OVL.plate('ROSA', 'The baker. Made up, but there are millions like her', .15) },
  { i: 3, cam: C([700, 870, 1.15], [680, 870, 1.22]), cast: ['driver', 'kid'], coins: [['driver', 1.3, .2]], focus: 'driver' },
  { i: 4, cam: C([1130, 750, 1.2], [1130, 760, 1.3]), cast: ['kid', 'w2'], coins: [['kid', 1.3, .25]], focus: 'kid' },
  { i: 5, cam: C([2560, 710, .92], [2600, 720, 1.0]), cast: GRAND, env: GRAND, focus: 'grand' },
  { i: 6, blur: 1, cam: C([2150, 720, .62], [2150, 720, .63]), cast: ALL, ov: OVL.inout(92, 64, 1.4) },
  { i: 7, pig: { light: 1 }, cam: C([2150, 670, .95], [2150, 630, 1.08]), cast: ['rosa', 'gma'], coins: [['rosa', 2.6, .6]], focus: 'pig' },
  { i: 8, cam: C([3480, 770, 1.25], [3500, 760, 1.32]), cast: ['acct'], focus: 'acct', ov: after(1.0, OVL.paper('THE COIN COUNT', ['IN: <em>fewer</em> every year', 'OUT: <em>more</em> every year'], [.3, .9], 'r')) },
  { i: 9, blur: 1, pig: { worry: 1 }, cam: C([2150, 630, 1.0], [2150, 630, 1.03]), ov: OVL.year(2026, 2032, 'THE PIG HITS EMPTY', 1.1) },
  { i: 10, cam: C([3640, 760, 1.35], [3650, 750, 1.45]), cast: ['painter'], board: ['FULL RETIREMENT AGE', 'STANDARD MONTHLY BENEFIT AGE', 2.6], focus: 'board' },
  { i: 11, golden: 1, cam: C([2150, 700, .66], [2150, 660, .56]), cast: ALL, coins: [['rosa', 1.6, 0], ['w1', 1.7, .5], ['kid', 1.9, 1]], env: ['gma', 'g3'], ov: OVL.title(.4) },
  { i: 12, golden: 1, end: 1, cam: C([2150, 660, .56], [2150, 620, .5]), cast: ALL, coins: [['rosa', 1.6, 0], ['w1', 1.7, .5]], env: ['gma', 'g3'], ov: OVL.title(-5) },
];
if (P === 'p1') { const d2 = R(2, 'work') - .3;
  PARTS.p1 = [
  WIDE({ i: 0, focus: [[0, null], [1.2, 'pig']], ov: OVL.chap(1, 'THE FIRST CUSTOMER') }),
  { i: 1, scene: 'old', cam: C([640, 760, 1.0], [700, 770, 1.08]), cast: ['g3', 'gma', 'walt', 'g4', 'w1'], at: { g3: 330, gma: 470, walt: 610, g4: 750, w1: 890 }, lk: moods(['g3', 'gma', 'walt', 'g4', 'w1'], 'sad'),
    focus: [[0, null], [R(1, 'old'), [610, GY + FWD - 150, 420]]], ov: both(OVL.tag('1935'), OVL.lab([['THE GREAT DEPRESSION', 1300, 90, R(1, 'great')]])) },
  { i: 2, ...OFF1935, cam: C([960, 560, 1.0], [960, 600, 1.2]), behind: ['fdr'], focus: 'fdr', ov: OVL.plate('FRANKLIN D. ROOSEVELT', 'U.S. President. Signed the Social Security Act, 1935', .3) },
  { i: 2, dt: d2, ...OFF1935, cam: C([1100, 600, 1.2], [1120, 600, 1.25]), behind: ['fdr'],
    ov: OVL.paper('THE DEAL', ['1. <em>Work</em>', '2. Pay a little <em>in</em>', '3. When you\'re old, get a little <em>back</em> every month'], [.3, R(2, 'pay') - d2, R(2, 'get') - d2], 'r') },
  { i: 3, scene: 'old', old: .5, cam: C([2520, 730, 1.3], [2540, 740, 1.45]), cast: ['ida'], at: { ida: 2600 }, focus: 'ida', ov: OVL.plate('IDA MAY FULLER', 'From Ludlow, Vermont. A real person', .2) },
  { i: 4, scene: 'old', old: .5, cam: C([2560, 760, 1.5], [2560, 760, 1.6]), cast: ['ida'], at: { ida: 2600 }, lk: { ida: { item: 'paper', arms: 'hold' } }, focus: 'ida',
    ov: OVL.lab([['SCHOOLTEACHER', 1460, 360, R(4, 'school')], ['LEGAL SECRETARY', 1460, 480, R(4, 'legal')]]) },
  { i: 5, scene: 'office', office: { sign: 'SOCIAL SECURITY OFFICE' }, cam: C([1000, 560, 1.0], [1080, 600, 1.15]), behind: ['clerk'], cast: ['ida'], at: { clerk: 860, ida: 1420 },
    focus: [[0, 'ida'], [R(5, 'ask'), [1140, GY - 200, 420]]], ov: OVL.tag('1939') },
  { i: 6, scene: 'card', ov: OVL.count(0, 24.75, { pre: '$', dec: 2, sub: 'ALL IDA HAD PAID IN', dur: 1.1 }) },
  { i: 7, scene: 'card', ov: OVL.check({ no: 'No. 00-000-001', date: 'JAN. 31, 1940', name: 'IDA M. FULLER', amt: '$22.54', at: 99, memo: 'Social Security: check number one' }) },
  { i: 8, scene: 'card', ov: OVL.check({ no: 'No. 00-000-001', date: 'JAN. 31, 1940', name: 'IDA M. FULLER', amt: '$22.54', at: .05, still: 1, memo: 'Social Security: check number one' }) },
  { i: 9, scene: 'card', ov: OVL.bars('ONE CHECK = ALMOST ALL OF IT', [{ l: 'IDA PAID IN', v: 100, t: '$24.75', at: S(9) }, { l: 'FIRST CHECK', v: 91, t: '$22.54', at: S(9) + .7, k: 1 }], S(9)) },
  { i: 10, cam: C([2380, 700, .85], [2460, 700, .95]), cast: ['ida'], at: { ida: 2690 }, env: ['ida'], focus: 'ida' },
  { i: 11, blur: 1, cam: C([2420, 700, .9], [2420, 700, .92]), cast: ['ida'], at: { ida: 2690 }, env: ['ida'], ov: OVL.year(1940, 1975, '35 YEARS OF CHECKS', S(13) - S(11) - .4) },
  { i: 13, scene: 'card', ov: OVL.count(65, 100, { sub: 'IDA LIVED TO 100', dur: .8 }) },
  { i: 14, scene: 'card', ov: OVL.count(0, 22888.92, { pre: '$', dec: 2, sub: 'WHAT IDA COLLECTED IN TOTAL', dur: 1.4 }) },
  { i: 15, cam: C([2350, 690, .8], [2350, 680, .88]), cast: ['ida'], at: { ida: 2650 }, pig: { worry: 1 }, focus: [[0, 'ida'], [R(15, 'pig'), 'pig']],
    ov: OVL.lab([['PAID IN: $24.75', 560, 150, .2], ['GOT BACK: $22,888.92', 1360, 150, 1.0]]) },
  ]; }
if (P === 'p2') PARTS.p2 = [
  WIDE({ i: 0, ov: OVL.chap(2, 'HOW THE PIG WORKS') }),
  { i: 1, cam: C([2150, 650, 1.0], [2150, 640, 1.08]), focus: 'pig', ov: OVL.cross('SAVINGS ACCOUNT', R(1, 'not') + .1) },
  { i: 2, cam: C([1700, 800, 1.5], [1680, 800, 1.6]), cast: ['rosa'], coins: [['rosa', 1.4, .1]], focus: 'rosa', ov: OVL.cross('A BOX WITH ROSA\'S NAME', R(2, 'don')) },
  { i: 3, cam: C([2150, 700, .62], [2150, 700, .66]), cast: ALL, coins: COINS, env: GRAND, focus: [[0, null], [R(3, 'workers'), 'workers'], [R(3, 'grand'), 'grand']],
    ov: OVL.lab([['TODAY\'S WORKERS', 420, 250, R(3, 'workers')], ['TODAY\'S GRANDPARENTS', 1350, 250, R(3, 'grand')]]) },
  { i: 4, cam: C([1900, 750, 1.0], [2420, 750, 1.0]), cast: ['rosa', 'walt'], coins: [['rosa', 1.3, 0]], env: ['walt'], hi: ['rosa', 'walt'], focus: [[0, 'rosa'], [R(4, 'straight'), 'pig'], [R(4, 'walt'), 'walt']] },
  { i: 5, cam: C([2200, 720, .85], [2200, 720, .9]), cast: ['rosa', 'walt'], hi: ['rosa', 'walt'], ov: OVL.plate('ROSA & GRANDPA WALT', 'Made up for this story. The numbers are real.', .2) },
  { i: 6, blur: 1, cam: C([2150, 700, .62], [2150, 700, .64]), cast: ALL, coins: COINS, ov: OVL.count(0, 185, { suf: ' MILLION', sub: 'PUT COINS IN LAST YEAR', dur: 1.3 }) },
  { i: 7, scene: 'card', ov: OVL.slice(R(7, 'boss')) },
  { i: 8, blur: 1, cam: C([2500, 700, .7], [2500, 700, .72]), cast: GRAND6, env: GRAND6, ov: OVL.count(0, 70, { suf: ' MILLION', sub: 'GET MONEY OUT', dur: 1.0 }) },
  { i: 9, cam: C([1750, 720, .95], [1900, 690, 1.15]), cast: ['rosa', 'kid'], at: { rosa: 1550, kid: 1350 }, coins: [['rosa', 1.4, 0], ['kid', 1.7, .6]], pile: [0, .3],
    focus: [[0, 'pig'], [R(9, 'bonds') - .2, 'pile']], ov: OVL.lab([['SPECIAL GOVERNMENT BONDS', 960, 150, R(9, 'bonds')]]) },
  { i: 10, cam: C([1990, 610, 1.5], [1980, 600, 1.65]), pile: [.3, .35], focus: 'pile', ov: OVL.lab([['THE TRUST FUND', 960, 130, R(10, 'trust')]]) },
  { i: 11, cam: C([1990, 620, 1.45], [1990, 620, 1.45]), pile: [.35, 1], focus: 'pile', ov: (lt) => OVL.tag(String(Math.round(lerp(1984, 2024, smooth(lt / 1.4)))))(lt) },
  { i: 12, blur: 1, cam: C([1990, 620, 1.45], [1990, 620, 1.47]), pile: 1, ov: OVL.count(0, 2.7, { pre: '$', dec: 1, suf: ' TRILLION', sub: 'IN THE PILE, START OF 2025', dur: 1.2 }) },
];
if (P === 'p3') PARTS.p3 = [
  WIDE({ i: 0, ov: OVL.chap(3, 'TOO MANY GRANDPARENTS') }),
  { i: 1, scene: 'card', ov: OVL.ratio('1940', 159, '159') },
  { i: 3, scene: 'card', ov: OVL.ratio('1960', 5, '5') },
  { i: 4, scene: 'card', ov: OVL.ratio('2013', 2.8, 'FEWER THAN 3') },
  { i: 5, scene: 'card', ov: OVL.ratio('TODAY', 2.5, 'ABOUT 2.5') },
  { i: 6, cam: C([2280, 700, .62], [2330, 700, .64]), cast: ['rosa', 'kid', ...GRAND6], env: GRAND6, focus: [[0, null], [R(6, 'retired') - .3, 'grand6'], [R(6, 'fewer'), 'kid']],
    ov: OVL.lab([['BABY BOOMERS RETIRE', 1380, 220, R(6, 'baby')], ['FEWER KIDS', 260, 220, R(6, 'fewer')]]) },
  { i: 7, scene: 'card', ov: both(OVL.tag('FORECAST'), OVL.count(1.90, 1.75, { dec: 2, sub: 'KIDS PER WOMAN (WAS 1.90)', dur: 1.2, at: R(7, 'fewer') })) },
  { i: 8, cam: C([1320, 760, 1.0], [1360, 760, 1.05]), cast: ['rosa', 'kid'], coins: [['rosa', 1.6, 0], ['kid', 1.9, .6]], hi: ['rosa', 'kid'], focus: [1410, GY + FWD - 160, 430] },
  { i: 9, cam: C([2700, 720, .8], [2760, 720, .86]), cast: GRAND6, env: GRAND6, focus: 'grand6' },
  { i: 10, blur: 1, cam: C([2150, 700, .62], [2150, 700, .64]), cast: ALL, ov: both(OVL.tag('SINCE 2021'), OVL.inout(78, 92, 1.2)) },
  { i: 11, cam: C([1990, 620, 1.45], [1990, 620, 1.55]), pile: [1, .9], pig: { worry: 1 }, focus: 'pile',
    ov: OVL.lab([['LAST YEAR\'S GAP: $160 BILLION', 960, 140, .1], ['PILE LEFT: $2.56 TRILLION', 960, 950, R(11, 'pile')]]) },
];
if (P === 'p4') PARTS.p4 = [
  { i: 0, cam: C([2150, 650, .9], [2150, 640, 1.05]), pig: { worry: 1 }, focus: 'pig', ov: OVL.chap(4, 'WHAT "EMPTY" REALLY MEANS') },
  { i: 1, cam: C([1990, 620, 1.4], [1990, 620, 1.5]), pile: [.85, 0], pig: { worry: 1 }, focus: 'pile', ov: after(R(1, 'end'), OVL.year(2026, 2032, 'RETIREMENT PILE RUNS DRY', 1)) },
  { i: 2, scene: 'card', ov: OVL.news('SOCIAL SECURITY RUNNING OUT!', S(2), 1e9) },
  { i: 3, scene: 'card', ov: OVL.news('SOCIAL SECURITY RUNNING OUT!', S(2), A(3, 'zero') - .1) },
  { i: 4, cam: C([1830, 800, 1.5], [1800, 790, 1.58]), cast: ['rosa', 'w1'], coins: [['rosa', 1.4, .1]], pile: 0, focus: 'rosa' },
  { i: 5, cam: C([1700, 700, .82], [1760, 700, .88]), cast: ['rosa', 'w1', 'w2', 'kid', 'driver'], coins: COINS, pile: 0, focus: 'slot' },
  { i: 6, cam: C([1990, 620, 1.5], [1990, 620, 1.55]), pile: 0, pig: { worry: 1 }, focus: 'pile', ov: OVL.lab([['TRUST FUND: EMPTY', 960, 140, .3]]) },
  { i: 7, scene: 'card', ov: OVL.bars('WHAT THE CHECKS COULD PAY', [{ l: 'PROMISED', v: 100, t: '100%', at: S(7) }, { l: 'IN 2032', v: 78, t: '78%', at: A(7, 'seventy') - .2, k: 1 }, { l: 'BOTH FUNDS, 2034', v: 83, t: '83%', at: 1e9, k: 1 }], S(7)) },
  { i: 8, scene: 'card', ov: OVL.bars('WHAT THE CHECKS COULD PAY', [{ l: 'PROMISED', v: 100, t: '100%', at: 0 }, { l: 'IN 2032', v: 78, t: '78%', at: 0, k: 1 }, { l: 'BOTH FUNDS, 2034', v: 83, t: '83%', at: A(8, '2034') - .2, k: 1 }], 0) },
  { i: 9, scene: 'card', ov: OVL.check({ date: 'A PICTURE, NOT A REAL CHECK', name: 'GRANDPA WALT', old: '$1,000', amt: '$780', at: R(9, 'suddenly'), memo: 'Monthly benefit, if nothing changes' }) },
  { i: 10, cam: C([2690, 760, 1.3], [2690, 760, 1.4]), cast: ['walt'], env: ['walt'], pile: 0, focus: 'walt' },
  { i: 11, cam: C([2750, 720, .85], [2750, 720, .87]), cast: GRAND6, lk: moods(GRAND6, 'shock'), pile: 0, focus: 'grand6' },
  { i: 11, dt: R(11, 'seventy') - .2, blur: 1, cam: C([2750, 720, .87], [2750, 720, .88]), cast: GRAND6, lk: moods(GRAND6, 'shock'), pile: 0, ov: OVL.count(0, 70, { suf: ' MILLION', sub: 'PEOPLE GET CHECKS', dur: .9 }) },
];
if (P === 'p5') { const SIGNS = [{ n: 62, name: 'MINIMUM MONTHLY BENEFIT AGE', at: A(6, 'minimum') - .3 }, { n: 67, old: 'FULL RETIREMENT AGE', name: 'STANDARD MONTHLY BENEFIT AGE', at: A(7, 'standard') - .3 }, { n: 70, name: 'MAXIMUM MONTHLY BENEFIT AGE', at: A(8, 'maximum') - .3 }];
  SIGNS[0].at = Math.min(SIGNS[0].at, S(6) + .3);
  const BARS = (t0, a70) => OVL.bars('YOUR CHECK, FOR LIFE', [{ l: 'START AT 62', v: 70, t: '70%', at: A(14, 'smaller') - .5, k: 1 }, { l: 'START AT 67', v: 100, t: '100%', at: S(14) }, { l: 'START AT 70', v: 124, t: '124%', at: a70, k: 1 }], t0);
  PARTS.p5 = [
  WIDE({ i: 0, cam: C([2900, 700, .6], [3200, 700, .7]), cast: [...ALL, 'painter'], board: ['NOTICES', 'NOTICES', 99], ov: OVL.chap(5, 'THE BIG NEWS') }),
  { i: 1, scene: 'card', ov: both(OVL.tag('ANNOUNCED OCTOBER 2026'), OVL.count(0, 3.6, { pre: '+', dec: 1, suf: '%', sub: 'BIGGER CHECKS FROM JANUARY', dur: 1.2, at: R(1, 'three') })) },
  { i: 2, blur: 1, cam: C([2700, 720, .9], [2720, 720, .92]), cast: GRAND, env: GRAND, ov: OVL.count(0, 75, { pre: '+$', sub: 'A MONTH, ON AVERAGE', dur: 1.0 }) },
  { i: 3, scene: 'office', office: { sign: 'A NEW LAW', flag: 1 }, cam: C([960, 600, 1.05], [960, 650, 1.35]), focus: [[0, null], [.8, [960, GY - 245, 230]]], ov: OVL.tag('NOV. 20, 2026') },
  { i: 4, scene: 'office', office: { sign: 'A NEW LAW', flag: 1 }, cam: C([960, 650, 1.35], [960, 650, 1.4]), ov: OVL.paper('CLAIMING AGE CLARITY ACT', ['Signed <em>Nov. 20, 2026</em>'], [.5]) },
  { i: 5, cam: C([3480, 760, 1.05], [3620, 760, 1.3]), cast: ['painter'], board: ['FULL RETIREMENT AGE', 'FULL RETIREMENT AGE', 99], focus: 'board' },
  { i: 6, scene: 'card', ov: OVL.signs(SIGNS, S(6)) },
  { i: 9, cam: C([3640, 740, 1.3], [3640, 740, 1.36]), cast: ['painter'], lk: { painter: { arms: 'hips', mood: 'happy' } }, board: ['STANDARD MONTHLY BENEFIT AGE', '', 99], focus: 'board' },
  { i: 11, scene: 'card', ov: OVL.paper('WHAT CHANGED?', ['The ages: <em>same</em>', 'The money: <em>same</em>', 'The pig: <em>same</em>'], [R(11, 'ages'), R(11, 'money'), R(11, 'pig')], 'w') },
  { i: 12, cam: C([3420, 760, 1.05], [3480, 760, 1.12]), cast: ['gma', 'painter'], at: { gma: 3300, painter: 3880 }, lk: { painter: { arms: 'hips' } }, board: ['STANDARD MONTHLY BENEFIT AGE', '', 99], focus: 'gma' },
  { i: 13, scene: 'card', ov: OVL.quarter() },
  { i: 14, scene: 'card', ov: BARS(S(14), 1e9) },
  { i: 15, scene: 'card', ov: BARS(0, A(15, 'twenty') - .3) },
  { i: 16, cam: C([3050, 760, 1.15], [3110, 760, 1.2]), cast: ['gma', 'acct'], at: { gma: 2890 }, lk: { gma: { mood: 'shock' } }, focus: 'gma', ov: OVL.lab([['HOW MUCH IS AT STAKE?', 960, 150, R(16, 'how')]]) },
  { i: 17, cam: C([2150, 760, 1.05], [2150, 860, 1.45]), pig: { plinth: 'NOW WITH CLEARER NAMES' }, focus: [[0, 'pig'], [R(17, 'new'), 'plinth']] },
  { i: 18, cam: C([2150, 650, .95], [2150, 610, 1.05]), cast: ['rosa', 'gma'], pig: { light: 1, plinth: 'NOW WITH CLEARER NAMES' }, focus: 'pig' },
  ]; }
if (P === 'p6') { const MENU = [{ h: 'MORE COINS IN', c: '#ffcf4a', at: A(2, 'more') - .1, items: [['A BIGGER SLICE OF EACH PAYCHECK', A(3, 'slightly') - .2], ['TAX PAY ABOVE $184,500', A(3, 'taxing') - .2]] },
  { h: 'FEWER COINS OUT', c: '#f4a3b4', at: A(2, 'fewer') - .1, items: [['SMALLER CHECKS', A(4, 'smaller') - .2], ['A LATER STARTING AGE', A(4, 'later') - .2]] }];
  const BAD = S(11) - S(10), GOOD = S(8) - S(7);
  PARTS.p6 = [
  WIDE({ i: 0, pig: { bandage: 1, worry: 1 }, focus: [[0, null], [1.4, 'pig']], ov: OVL.chap(6, 'CAN THE PIG BE SAVED?') }),
  { i: 1, cam: C([2150, 620, 1.05], [2150, 610, 1.15]), pig: { bandage: 1 }, focus: 'pig', ov: OVL.big('YES.') },
  { i: 2, scene: 'card', ov: OVL.menu(MENU, S(2)) },
  { i: 5, cam: C([3380, 740, .85], [3440, 740, .95]), cast: ['gma', 'acct', 'w2', 'painter'], at: { gma: 2960, w2: 3400, painter: 3900 }, lk: { ...moods(['gma', 'w2', 'painter'], 'stern'), painter: { mood: 'stern', arms: 'hips' } },
    board: ['THE MENU', '', 99], focus: 'board' },
  { i: 6, cam: C([2150, 660, .8], [2150, 600, .95]), cast: ['rosa', 'w2', 'gma', 'walt'], lk: moods(['rosa', 'w2', 'gma', 'walt'], 'stern'), pig: { light: 1, bandage: 1 }, pile: [.8, .7], focus: 'pig' },
  { i: 7, golden: 1, blur: 1, cam: C([2150, 690, .6], [2150, 680, .64]), cast: ALL, coins: COINS.slice(0, 3), ov: (lt) => lt < GOOD ? OVL.big('THE GOOD NEWS?')(lt) : OVL.big('THERE\'S STILL TIME')(lt - GOOD) },
  { i: 9, scene: 'card', ov: OVL.year(2026, 2032, 'THE PIG RUNS DRY', 1.2) },
  { i: 10, scene: 'card', ov: (lt) => lt < BAD ? OVL.big('THE BAD NEWS?')(lt) : OVL.count(0, 6, { suf: ' YEARS', sub: 'FROM NOW', dur: .8 })(lt - BAD) },
  { i: 12, cam: C([2380, 690, .8], [2400, 680, .86]), cast: ['ida'], at: { ida: 2650 }, env: ['ida'], pig: { bandage: 1, worry: 1 }, focus: [[0, 'ida'], [R(12, 'took'), 'pig']],
    ov: both(OVL.plate('IDA MAY FULLER', 'First monthly Social Security check, 1940', .1), OVL.lab([['PAID IN: $24.75', 560, 140, R(12, 'twenty')], ['TOOK OUT: ABOUT $23,000', 1360, 140, R(12, 'took')]])) },
  { i: 13, golden: 1, end: 1, cam: C([2150, 640, 1.05], [2150, 680, .58]), cast: ALL, pig: { bandage: 1, worry: 1, light: 1 }, focus: [[0, 'pig'], [2.0, null]], ov: OVL.title(2.4) },
  ]; }

const SH = PARTS[P].map((s, k, Q) => { const a = k ? S(s.i) + (s.dt || 0) : 0; return { ...s, a }; }).map((s, k, Q) => ({ ...s, b: k + 1 < Q.length ? Q[k + 1].a : END }));
const BACK = Array.from({ length: 22 }, (_, i) => ({ x: -500 + i * 260, w: 200 + (i * 37) % 70, h: 170 + (i * 53) % 90, wall: ['#f2d6a2', '#bfd8e8', '#f7c6d4', '#d8e8bf', '#f0e0c0', '#e0c8e8'][i % 6], roof: ['#c0392b', '#3b6ea8', '#7a4a6a', '#2e8a7a', '#a0523a'][i % 5] }));
let sh = SH[0];
const posOf = (k) => (sh.at && sh.at[k] != null) ? sh.at[k] : POS[k];
const scOf = (k) => (sh.sc && sh.sc[k]) || (sh.scene === 'office' ? 1.3 : (SC[k] || 1));
const ox = () => sh.scene === 'office' ? 0 : FWD;
const handOf = (k) => [posOf(k) + 55 * scOf(k), GY - 200 * scOf(k)];   // plaza coords (inside the FWD translate)
const centroid = (keys) => { const xs = keys.map(posOf); const a = Math.min(...xs), b = Math.max(...xs); return [(a + b) / 2, GY + ox() - 150, (b - a) / 2 + 200]; };
function target(f, lift) {   // focus target -> [wx, wy, r] in world coords
  if (f == null) return null; if (Array.isArray(f)) return f;
  if (f === 'pig') return [PIGX, GY + FWD - 420 - lift, 400];
  if (f === 'slot') return [PIGX, GY + FWD - 660 - lift, 170];
  if (f === 'pile') return [PIGX - 205, GY + FWD - 420 - lift, 150];
  if (f === 'plinth') return [PIGX, GY + FWD - 62, 190];
  if (f === 'board') return [3650, GY + FWD - 250, 290];
  if (f === 'grand') return centroid(GRAND);
  if (f === 'grand6') return centroid(GRAND6);
  if (f === 'workers') return centroid(['driver', 'kid', 'w2', 'w1', 'rosa']);
  const s = scOf(f); return [posOf(f), GY + ox() - 150 * s - ((sh.behind || []).includes(f) ? 150 : 0), 200 * s];
}
function focusNow(lt, lift) {   // -> {pt:[x,y,r], a, key}
  const F = sh.focus; if (F == null) return null;
  const seq = (Array.isArray(F) && Array.isArray(F[0]) && typeof F[0][0] === 'number' && F[0].length === 2 && !(typeof F[0][1] === 'number')) ? F : [[0, F]];
  let k = 0; for (let j = 0; j < seq.length; j++) if (lt >= seq[j][0]) k = j;
  const cur = target(seq[k][1], lift), prev = k ? target(seq[k - 1][1], lift) : null, u = k ? smooth((lt - seq[k][0]) / .45) : 1;
  const key = typeof seq[k][1] === 'string' ? seq[k][1] : null;
  const aIn = smooth((lt - .1) / .45);
  if (!cur && !prev) return null;
  if (!cur) return { pt: prev, a: (1 - u) * aIn, key: null };
  if (!prev) return { pt: cur, a: (k ? u : aIn), key };
  return { pt: [lerp(prev[0], cur[0], u), lerp(prev[1], cur[1], u), lerp(prev[2], cur[2], u)], a: aIn, key };
}

function drawCast(keys, t, lt, fz, glowKeys) {
  const throwing = new Set((sh.coins || []).filter(([k, per, ph]) => ((lt + ph) % per) < .35).map(c => c[0]));
  for (const k of keys) { const s = scOf(k), h = 300 * s, w = h * 400 / 900, o = { ...((sh.lk && sh.lk[k]) || {}) }; if (throwing.has(k)) o.arms = 'wave';
    const img = spr(k, o), bob = Math.abs(Math.sin(t * 2.2 + POS[k])) * 3 * s + (throwing.has(k) ? 4 : 0), px = posOf(k);
    x.save(); x.globalAlpha = .18; x.beginPath(); x.ellipse(px, GY + 6, w * .42, 10 * s, 0, 0, Math.PI * 2); x.fillStyle = INK; x.fill(); x.restore();
    if (glowKeys.has(k)) { x.save(); x.shadowColor = '#ffcf4a'; x.shadowBlur = 44 * fz; x.drawImage(img, px - w / 2, GY - h - bob + 4, w, h); x.drawImage(img, px - w / 2, GY - h - bob + 4, w, h); x.restore(); }
    x.drawImage(img, px - w / 2, GY - h - bob + 4, w, h); }
}

window.render = (t) => {
  sh = SH.find(s => t >= s.a && t < s.b) || SH[SH.length - 1]; const lt = t - sh.a, u = smooth(lt / Math.max(.5, sh.b - sh.a));
  const cam = sh.cam || C([960, 540, 1], [960, 540, 1]); const [c0, c1] = cam; const cx = lerp(c0[0], c1[0], u), cy = lerp(c0[1], c1[1], u), z = lerp(c0[2], c1[2], u);
  const toWorld = () => x.setTransform(z, 0, 0, z, W / 2 - cx * z, H / 2 - cy * z);
  const vx0 = cx - W / 2 / z - 50, vx1 = cx + W / 2 / z + 50;
  // pig state
  const pg = sh.pig || {}; const po = { worry: pg.worry, bandage: pg.bandage, plinth: pg.plinth };
  if (pg.light) { po.lift = smooth(lt / 1.2) * (60 + Math.sin(lt * 5) * 14); po.sweat = lt * 1.5; }
  po.squash = Math.sin(t * 1.4) * .5;
  let pile = sh.pile !== undefined ? sh.pile : PILE_DEF[P]; if (Array.isArray(pile)) pile = lerp(pile[0], pile[1], smooth(lt / Math.max(.6, (sh.b - sh.a) * .8)));
  if (pile != null) po.cut = pile;
  const fo = sh.blur ? null : focusNow(lt, po.lift || 0);
  if (fo && fo.key === 'pile' && fo.a > .3) po.cutGlow = 1;
  const glow = new Set(sh.hi || []); if (fo && fo.key && fo.a > .2) glow.add(fo.key);
  x.setTransform(1, 0, 0, 1, 0, 0);
  if (sh.scene === 'card') {
    x.fillStyle = '#2f5f8f'; x.fillRect(0, 0, W, H); x.fillStyle = 'rgba(255,255,255,.07)';
    for (let gy = -60; gy < H + 60; gy += 60) for (let gx = -60; gx < W + 60; gx += 60) { x.beginPath(); x.arc(gx + (t * 12) % 60 + ((gy / 60) % 2) * 30, gy + (t * 6) % 60, 6, 0, 7); x.fill(); }
  } else if (sh.scene === 'office') {
    toWorld(); office(x, { ...(sh.office || {}), desk: false });
    x.save(); x.translate(0, -150); drawCast(sh.behind || [], t, lt, z, glow); x.restore(); officeDesk(x, 960); drawCast(sh.cast || [], t, lt, z, glow);
  } else {
    drawSky(x, W, H, cx, t, sh.golden);
    x.save(); const hy = H / 2 + (GY - 260 - cy) * z; x.translate(0, hy - H * .70); drawHills(x, cx * .5, 0, H); x.restore();
    x.save(); x.setTransform(z * .62, 0, 0, z * .62, W / 2 - cx * .75 * .62 * z, H / 2 + (GY - 170 - cy) * z - GY * .62 * z);
    for (const b of BACK) house(x, b.x, b.w, b.h, b.wall, b.roof); x.restore();
    toWorld();
    x.fillStyle = '#86b456'; x.fillRect(vx0, GY - 172, vx1 - vx0, 180); x.lineWidth = 6; x.strokeStyle = INK; x.beginPath(); x.moveTo(vx0, GY - 172); x.lineTo(vx1, GY - 172); x.stroke();
    shop(x, { x: 480, w: 540, h: 430, wall: '#f2d6a2', roof: '#c0392b', name: 'BAKERY', aw1: '#c0392b', aw2: '#fff4d8', chim: 1 });
    shop(x, { x: 1100, w: 500, h: 400, wall: '#f7c6d4', roof: '#3b6ea8', name: 'ICE CREAM', aw1: '#7ec8d8', aw2: '#fff4d8' });
    townHall(x, PIGX, t);
    shop(x, { x: 3200, w: 580, h: 480, wall: '#d8d4cc', roof: '#5a6a7a', name: 'BANK', aw1: '#2e8a7a', aw2: '#fff4d8' });
    shop(x, { x: 3820, w: 520, h: 420, wall: '#bfd8e8', roof: '#7a4a6a', name: 'POST OFFICE', aw1: '#3b6ea8', aw2: '#fff4d8' });
    for (const [tx, s] of [[-80, 1.2], [790, 1.0], [1420, 1.1], [2700, 1.05], [3520, .95], [4200, 1.2], [4520, 1.0]]) tree(x, tx, s, Math.sin(t * 1.3 + tx));
    ground(x, vx0, vx1);
    x.save(); x.translate(0, FWD);
    for (const lx of [1500, 2910, 4120]) lamp(x, lx);
    bench(x, 2980);
    flowers(x, PIGX - 400, PIGX - 340); flowers(x, PIGX + 340, PIGX + 400);
    PIGPTS = pig(x, PIGX, 0, po);
    desk(x, 3060);
    board(x, 3650, sh.board ? (lt < sh.board[2] ? sh.board[0] : sh.board[1]) : 'NOTICES');
    drawCast(sh.cast || [], t, lt, z, glow);
    for (const [k, per, ph] of (sh.coins || [])) { if (!(sh.cast || []).includes(k)) continue; const a = ((lt + ph) % per) - .15, fl = .95; if (a < 0 || a > fl) continue;
      const q = a / fl, [fx, fy] = handOf(k), [tx, ty] = PIGPTS.slot; const px = lerp(fx, tx, q), py = lerp(fy, ty, q) - Math.sin(q * Math.PI) * 260;
      x.save(); x.translate(px, py); x.scale(Math.cos(t * 12 + ph * 3), 1); x.beginPath(); x.ellipse(0, 0, 22, 22, 0, 0, Math.PI * 2); x.fillStyle = '#ffcf4a'; x.fill(); x.lineWidth = 5; x.strokeStyle = INK; x.stroke();
      x.fillStyle = '#e0a020'; x.font = '900 24px Arial Black'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('$', 0, 1); x.restore(); }
    (sh.env || []).forEach((k, i) => { if (!(sh.cast || []).includes(k)) return; const per = 2.2, a = ((lt + i * .55) % per) - .2, fl = 1.1; if (a < 0) return; const q = Math.min(1, a / fl);
      const [fx, fy] = PIGPTS.hatch, [tx, ty] = handOf(k); const px = lerp(fx, tx, q), py = lerp(fy, ty, q) - Math.sin(q * Math.PI) * 120;
      x.save(); x.translate(px, py); x.rotate(Math.sin(t * 6 + i) * .2); x.beginPath(); x.roundRect(-34, -22, 68, 44, 4); x.fillStyle = '#fff4d8'; x.fill(); x.lineWidth = 5; x.strokeStyle = INK; x.stroke();
      x.beginPath(); x.moveTo(-34, -22); x.lineTo(0, 4); x.lineTo(34, -22); x.stroke(); x.beginPath(); x.arc(0, 5, 7, 0, 7); x.fillStyle = '#c0392b'; x.fill(); x.restore(); });
    x.restore();
    if (sh.scene !== 'old') { x.save(); x.translate(0, 300); bus(x, 380); x.restore(); }
  }
  // spotlight: everything outside the focus goes dim
  x.setTransform(1, 0, 0, 1, 0, 0);
  if (fo && fo.a > 0) { const [fx, fy, fr] = fo.pt, sx = W / 2 + (fx - cx) * z, sy = H / 2 + (fy - cy) * z, r = fr * z;
    const g = x.createRadialGradient(sx, sy, r * .8, sx, sy, r * 1.7); g.addColorStop(0, 'rgba(24,14,30,0)'); g.addColorStop(1, `rgba(24,14,30,${.55 * fo.a})`);
    x.fillStyle = g; x.fillRect(0, 0, W, H); }
  const flt = [];
  if (sh.scene === 'old') flt.push(`sepia(${sh.old || .85}) saturate(${sh.old ? .9 : .7})`);
  if (sh.golden) flt.push('sepia(.12) saturate(1.1)');
  if (sh.blur) flt.push('blur(6px) brightness(.72)');
  cv.style.filter = flt.join(' ') || 'none';
  OV.innerHTML = sh.ov ? sh.ov(lt, t) : '';
  const fade = sh.end ? smooth((t - (END - .7)) / .7) : 0; OV.style.opacity = 1 - fade; if (fade > 0) { x.fillStyle = `rgba(0,0,0,${fade})`; x.fillRect(0, 0, W, H); }
  return Math.round(t * FPS);
};
window.END = END;
window.ready = true;
