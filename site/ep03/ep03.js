// Tiny Town Tales EP03 "The Piggy Bank Problem": shot engine. ?p=p0..p6, window.render(t) draws time t synchronously.
import * as Wd from './town.js';
import { person } from '../ep01/draw2.js';
const { THREE, renderer, scene, camera, composer, bokeh, grade, aimSun, canvasTex, CARDMAT, setMap, cardDepth, clamp, smooth, lerp, V,
  PIG, PIGBODY, PIG_SLOT, PIG_HATCH, setBoard, clouds, birds, birdTx, COINS, ENV } = Wd;

const P = new URLSearchParams(location.search).get('p') || 'p0';
const TM = await (await fetch('./timing.json')).json();
const T = TM[P] || { sents: [{ s: 0, e: 1 }], dur: 1 }, SS = T.sents, END = T.dur, FPS = 30;
const S = (i) => Math.max(0, SS[i].s - 0.12);
const hsh = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

// ================================================================ cast (2D standing cards, pooled)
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
const TEX = {}; const tex = (k, o) => { const key = k + JSON.stringify(o || {}); return TEX[key] || (TEX[key] = canvasTex(person({ ...LOOK[k], ...o }))); };
const POOL = []; for (let i = 0; i < 24; i++) { const m = CARDMAT(tex('rosa'), 1, 1); m.visible = false; cardDepth(m); POOL.push(m); }

// ================================================================ overlays (DOM, #ov)
const OV = document.getElementById('ov');
const pop = (u, d = .25) => smooth(u / d);
const OVL = {
  chapter: (n, title) => (lt) => { const a = pop(lt, .35) * (1 - smooth((lt - 2.6) / .4)); return `<div class="chap" style="opacity:${a};transform:translateY(${(1 - pop(lt, .4)) * 30}px)"><div class="cn">CHAPTER ${n}</div><div class="ct">${title}</div></div>`; },
  plate: (name, role, at = 0) => (lt) => { const a = pop(lt - at, .3); return `<div class="plate" style="opacity:${a};transform:translateX(${(1 - a) * -40}px)"><b>${name}</b><span>${role}</span></div>`; },
  big: (txt, sub, at = 0) => (lt) => { const a = pop(lt - at, .25); return `<div class="big" style="opacity:${a};transform:scale(${lerp(1.3, 1, a)})">${txt}${sub ? `<small>${sub}</small>` : ''}</div>`; },
  year: (from, to, sub, dur = 1.2) => (lt) => OVL.big(String(Math.round(lerp(from, to, smooth(lt / dur)))), lt > dur ? sub : '')(lt + .3),
  paper: (title, lines, times = [], stamp) => (lt) => { const a = pop(lt, .3);
    return `<div class="paper" style="opacity:${a};transform:rotate(-2deg) translateY(${(1 - a) * 60}px)"><h2>${title}</h2>${lines.map((l, i) => `<p style="opacity:${pop(lt - (times[i] ?? 0), .2)}">${l}</p>`).join('')}
      ${stamp ? `<div class="stamp" style="opacity:${pop(lt - stamp[1], .12)};transform:rotate(-12deg) scale(${lerp(1.8, 1, pop(lt - stamp[1], .15))})">${stamp[0]}</div>` : ''}</div>`; },
  inout: (a, b, dur = 1.2) => (lt) => { const u = smooth(lt / dur); return `<div class="io" style="opacity:${pop(lt, .3)}"><div class="r"><span>COINS IN</span><i style="width:${a * u}%;background:#ffcf4a"></i></div><div class="r"><span>COINS OUT</span><i style="width:${b * u}%;background:#f4a3b4"></i></div></div>`; },
  title: (at = 0) => (lt) => { const a = pop(lt - at, .5); return `<div class="ttl" style="opacity:${a};transform:translateY(${(1 - a) * 30}px)"><div class="k">TINY TOWN TALES</div><div class="t">THE PIGGY BANK<br>PROBLEM</div></div>`; },
};
const both = (...fs) => (lt, t) => fs.map(f => f(lt, t)).join('');

// ================================================================ shot DSL
// shot: {i, cam:[p0,p1,l0,l1,f0,f1], cast:[[look, x, z, opts, scale]], coins:[[castIndex, period, phase]], env:[castIndex...], ov, blur, golden, pig:'bob', board:[txt0, txt1, swapAt], dof, end}
const C = (p0, p1, l0, l1, f0 = 40, f1) => [V(...p0), V(...p1), V(...l0), V(...l1), f0, f1 ?? f0 - 3];
const ROSA = ['rosa', -3.2, 7.2], DRIVER = ['driver', -7.4, 3.4], KID = ['kid', 0.6, 8.9, {}, .62], W1 = ['w1', -5.8, 5.4], W2 = ['w2', -1.2, 8.6];
const DRIVER2 = ['driver', -9.0, 14.2], KID2 = ['kid', 11.4, -17.2, {}, .62];
const GMA = ['gma', 4.4, 3.6], WALT = ['walt', 5.6, 4.7], G3 = ['g3', 6.6, 5.9], G4 = ['g4', 7.6, 7.1];
const PARTS = {};

PARTS.p0 = [
  { i: 0, golden: 1, cam: C([0, 24, 52], [0, 9, 27], [0, 4, 0], [0, 3.5, 0], 42, 40), cast: [ROSA, W1, W2, DRIVER, GMA, WALT, G3], coins: [[0, 1.6, 0], [1, 1.8, .7]], env: [4, 5] },
  { i: 1, cam: C([-5, 3.2, 17], [-4, 3, 15], [-2, 2.4, 5], [-1.6, 2.4, 5], 44), cast: [ROSA, W1, W2, DRIVER, KID], coins: [[0, 1.5, 0], [1, 1.7, .5], [2, 1.6, .9], [3, 1.8, .2], [4, 1.9, 1.1]] },
  { i: 2, cam: C([-4.6, 1.7, 11.4], [-4.2, 1.7, 10.7], [-2.6, 1.7, 6], [-2.6, 1.8, 6], 34, 31), cast: [ROSA], coins: [[0, 1.4, .1]], dof: V(-3.2, 1.4, 7.2),
    ov: OVL.plate('ROSA', 'The baker. Made up, but there are millions like her', .15) },
  { i: 3, cam: C([-4.6, 1.8, 19.6], [-5.1, 1.8, 19.0], [-9.6, 1.6, 13.6], [-9.6, 1.6, 13.6], 40), cast: [DRIVER2], coins: [[0, 1.3, .2]] },
  { i: 4, cam: C([5.0, 1.7, -10.4], [5.6, 1.6, -11.0], [12.6, 2.6, -19.2], [12.6, 2.5, -19.2], 42), cast: [KID2], coins: [[0, 1.3, .25]] },
  { i: 5, cam: C([12.4, 2.5, 10.0], [11.4, 2.3, 9.2], [4.8, 2.2, 3.6], [4.8, 2.2, 3.6], 44), cast: [GMA, WALT, G3, G4], env: [0, 1, 2, 3] },
  { i: 6, blur: 1, cam: C([0, 9, 27], [0, 9, 26], [0, 3.5, 0], [0, 3.5, 0], 40), cast: [ROSA, W1, W2, GMA, WALT], ov: OVL.inout(92, 64, 1.4) },
  { i: 7, pig: 'bob', cam: C([0, 3.6, 14], [0, 3.4, 11.5], [0, 3.6, 0], [0, 3.8, 0], 40, 36), cast: [ROSA], coins: [[0, 2.6, .6]] },
  { i: 8, cam: C([2.4, 2.0, 3.0], [2.8, 2.0, 2.4], [7.0, 1.6, -2.4], [7.0, 1.6, -2.4], 38), cast: [['acct', 7.5, -3.3]],
    ov: (lt) => lt > 1.0 ? OVL.paper('THE COIN COUNT', ['IN: fewer every year', 'OUT: more every year'], [.3, .9])(lt - 1.0).replace('class="paper"', 'class="paper r"') : '' },
  { i: 9, blur: 1, cam: C([0, 3.4, 11.5], [0, 3.4, 11.2], [0, 3.8, 0], [0, 3.8, 0], 36), ov: OVL.year(2026, 2032, 'THE PIG HITS EMPTY', 1.1) },
  { i: 10, cam: C([-4.9, 2.1, -3.0], [-5.4, 2.05, -3.5], [-9.4, 1.9, -6.2], [-9.4, 1.9, -6.2], 40), cast: [['painter', -8.0, -7.6]], board: ['FULL RETIREMENT AGE', 'STANDARD MONTHLY BENEFIT AGE', 2.6] },
  { i: 11, golden: 1, cam: C([0, 7, 23], [0, 16, 40], [0, 4, 0], [0, 5, 0], 42, 44), cast: [ROSA, DRIVER, W1, W2, GMA, WALT, G3, G4], coins: [[0, 1.6, 0], [2, 1.7, .5], [3, 1.9, 1]], env: [4, 5], ov: OVL.title(.4) },
  { i: 12, golden: 1, end: 1, cam: C([0, 16, 40], [0, 24, 56], [0, 5, 0], [0, 5, 0], 44, 46), cast: [ROSA, DRIVER, W1, W2, GMA, WALT, G3, G4], coins: [[0, 1.6, 0], [2, 1.7, .5]], env: [4, 5], ov: OVL.title(-5) },
];

// ================================================================ timeline
const SH = PARTS[P].map((s, k, A) => { const a = k ? S(s.i) : 0; return { ...s, a, b: k + 1 < A.length ? S(A[k + 1].i) : END }; });
const camCanvas = renderer.domElement;
const handOf = (c) => V(c[1] + .35, 1.35 * (c[4] || 1), c[2]);

window.render = (t) => {
  const fr = Math.round(t * FPS);
  const sh = SH.find(s => t >= s.a && t < s.b) || SH[SH.length - 1], lt = t - sh.a, u = smooth(lt / Math.max(.5, sh.b - sh.a));
  // camera
  const [p0, p1, l0, l1, f0, f1] = sh.cam; const pos = p0.clone().lerp(p1, u), look = l0.clone().lerp(l1, u);
  camera.position.copy(pos); camera.lookAt(look); camera.fov = lerp(f0, f1, u); camera.updateProjectionMatrix();
  aimSun(clamp(look.x, -60, 60), clamp(look.z, -60, 60));
  const face = (m) => m.rotation.set(0, Math.atan2(camera.position.x - m.position.x, camera.position.z - m.position.z), 0);
  // pig: idle breathing, or "getting lighter" bob
  const bob = sh.pig === 'bob' ? smooth(lt / 1.2) * (.35 + Math.sin(lt * 5) * .08) : 0;
  PIGBODY.position.y = 1.1 + bob + Math.sin(t * 1.4) * .02; PIGBODY.rotation.z = sh.pig === 'bob' ? Math.sin(lt * 3.2) * .035 : 0;
  // cast cards (throwers swing an arm as each coin leaves)
  const cast = sh.cast || [];
  const throwing = new Set((sh.coins || []).filter(([ci, per, ph]) => ((lt + ph) % per) < .35).map(c => c[0]));
  POOL.forEach(m => m.visible = false);
  cast.forEach((c, k) => { const [key, x, z, o = {}, sc = 1] = c; const m = POOL[k]; const oo = throwing.has(k) ? { ...o, arms: 'wave' } : o;
    setMap(m, tex(key, oo)); const h = 1.9 * sc, w = h * 400 / 900; m.scale.set(w, h, 1);
    m.position.set(x, h / 2 + (throwing.has(k) ? .04 : 0), z); face(m); m.visible = true; });
  // coins: arc from the thrower's hand into the slot on the pig's back
  COINS.forEach(c => c.visible = false); let ci2 = 0;
  for (const [ci, per, ph] of (sh.coins || [])) { const c = cast[ci]; if (!c) continue; const a = ((lt + ph) % per) - .15, fl = .95; if (a < 0 || a > fl) continue;
    const q = a / fl, from = handOf(c), to = PIG_SLOT.clone(); to.y += PIGBODY.position.y - 1.1;
    const m = COINS[ci2++]; m.visible = true; m.position.set(lerp(from.x, to.x, q), lerp(from.y, to.y, q) + Math.sin(q * Math.PI) * 2.4, lerp(from.z, to.z, q)); m.rotation.set(t * 9, t * 5, 0); m.scale.setScalar(q > .92 ? 1 - (q - .92) / .08 : 1); }
  // envelopes: pop out of the hatch and float to each grandparent's hand
  ENV.forEach(e => e.visible = false); let ei = 0;
  for (const k of (sh.env || [])) { const c = cast[k]; if (!c) continue; const per = 2.2, a = ((lt + k * .55) % per) - .2, fl = 1.1; if (a < 0) continue; const q = Math.min(1, a / fl);
    const from = PIG_HATCH, to = handOf(c); const e = ENV[ei++]; e.visible = true; e.position.set(lerp(from.x, to.x, q), lerp(from.y, to.y, q) + Math.sin(q * Math.PI) * .8, lerp(from.z, to.z, q)); face(e); e.rotation.z = Math.sin(t * 6 + k) * .2; }
  // noticeboard text swap
  if (sh.board) setBoard(lt < sh.board[2] ? sh.board[0] : sh.board[1]); else setBoard('NOTICES');
  // birds + clouds drift
  for (const b of birds) { const a = b.ph + t * b.sp; b.m.position.set(b.c.x + Math.cos(a) * b.r, b.h, b.c.z + Math.sin(a) * b.r); face(b.m); b.m.material.map = birdTx[Math.floor(t * 5 + b.ph * 3) % 2]; }
  clouds.forEach((c, k) => { c.position.x += 0; c.rotation.z = 0; });
  // mood
  camCanvas.style.filter = ((sh.golden ? 'sepia(.12) saturate(1.12)' : '') + (sh.blur ? ' blur(5px) brightness(.72)' : '')).trim() || 'none';
  // depth of field
  bokeh.enabled = !!sh.dof; if (bokeh.enabled) { bokeh.uniforms.focus.value = camera.position.distanceTo(sh.dof); bokeh.uniforms.aperture.value = .005; bokeh.uniforms.maxblur.value = .01; }
  OV.innerHTML = sh.ov ? sh.ov(lt, t) : '';
  grade.uniforms.uFade.value = sh.end ? smooth((t - (END - .7)) / .7) : 0;
  composer.render();
  return fr;
};
window.END = END; window.__dbg = { THREE, scene, camera };
window.ready = true;
