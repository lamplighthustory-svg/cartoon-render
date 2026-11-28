// Tiny Town Tales EP01 "The Great Emu War", chapters 1-6. ?p=p1..p6, window.render(t). Reuses the p0 farm world.
import * as Wd from '../emu/world.js';
import { person, rabbit, coatOfArms, ausMap } from './draw2.js';
const { THREE, renderer, scene, camera, composer, bokeh, grade, sun, aimSun, toon, inked, canvasTex, CARDMAT, setMap, clamp, smooth, lerp, V,
  emus, aFrame, aFlip, dust, blobs, birds, birdTx, flash, PUFF, CAS, SOLD, cuCard, gun, MUZZLE, wheat, windWheel, uTime } = Wd;

const P = new URLSearchParams(location.search).get('p') || 'p1';
const TM = await (await fetch('./timing.json')).json();
const T = TM[P] || { sents: [{ s: 0, e: 1 }], dur: 1 }, SS = T.sents, END = T.dur, FPS = 30;
const S = (i) => Math.max(0, SS[i].s - 0.12), Se = (i) => SS[i].e;
let sd = 77; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
const hsh = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

camera.far = 1500; camera.updateProjectionMatrix();
for (const s of SOLD) s.m.visible = false; cuCard.visible = false; flash.visible = false;
for (const p of PUFF) p.m.visible = false; for (const c of CAS) c.c.visible = false;

// ================================================================ extra sets
const SETS = {};
const grp = (name) => { const g = new THREE.Group(); g.visible = false; scene.add(g); SETS[name] = g; return g; };
const add = (g, geo, mat, x, y, z, s = 1.04, rot) => { const m = inked(geo, mat, s); m.position.set(x, y, z); if (rot) m.rotation.set(...rot); g.add(m); return m; };
const signTex = (txt, w = 1024, h = 256, bg = '#f4efe4', fg = '#241726', font = 120) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const x = cv.getContext('2d');
  x.fillStyle = bg; x.fillRect(0, 0, w, h); x.strokeStyle = fg; x.lineWidth = 14; x.strokeRect(7, 7, w - 14, h - 14);
  x.fillStyle = fg; x.font = `900 ${font}px "Arial Black", Arial`; while (x.measureText(txt).width > w - 80 && font > 20) { font -= 4; x.font = `900 ${font}px "Arial Black", Arial`; } x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, w / 2, h / 2 + 6); return canvasTex(cv); };
const plane = (tex, w, h) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide }));

// Ned's homestead paddock (east of the farmhouse) with its own wheat that can grow
const NEDW = new THREE.Group(); scene.add(NEDW);
{ const pts = []; for (let x = 38; x < 60; x += 1.3) for (let z = -2; z < 17; z += 1.3) pts.push([x + (rnd() - .5), z + (rnd() - .5)]);
  const im = new THREE.InstancedMesh(wheat.geometry, wheat.material, pts.length); const m = new THREE.Matrix4(), q = new THREE.Quaternion();
  pts.forEach(([x, z], i) => { q.setFromAxisAngle(V(0, 1, 0), rnd() * 3); m.compose(V(x, 0, z), q, V(1, .9 + rnd() * .3, 1)); im.setMatrixAt(i, m); }); NEDW.add(im); }
const nedSet = grp('ned');
{ const pl = new THREE.Group(); pl.position.set(37.2, 0, 26.4); pl.rotation.y = 0.7; nedSet.add(pl);   // plough
  add(pl, new THREE.BoxGeometry(.12, .12, 2.2), toon(0x7a5a36), 0, .55, 0, 1.1, [0.25, 0, 0]); add(pl, new THREE.BoxGeometry(.5, .35, .08), toon(0x55595e), 0, .15, -.9, 1.08, [0.6, 0, 0]);
  for (const d of [-1, 1]) add(pl, new THREE.BoxGeometry(.06, .06, 1), toon(0x7a5a36), d * .25, .9, .9, 1.15, [-.6, 0, 0]);
  const mb = new THREE.Group(); mb.position.set(27, 0, 30); nedSet.add(mb);   // mailbox
  add(mb, new THREE.CylinderGeometry(.05, .05, 1.1, 6), toon(0x7a5a36), 0, .55, 0, 1.2); add(mb, new THREE.BoxGeometry(.35, .3, .5), toon(0xc0392b), 0, 1.2, 0, 1.06);
  const tank = add(nedSet, new THREE.CylinderGeometry(1.3, 1.3, 1.8, 18), toon(0x9aa3a8), 26.5, 2.6, 17.5, 1.03);
  for (const [dx, dz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) add(nedSet, new THREE.CylinderGeometry(.07, .07, 1.7, 5), toon(0x7a5a36), 26.5 + dx * .9, .85, 17.5 + dz * .9, 1.2); }
// WW1 trench in France (grey) at (-120, 0, 70)
const trench = grp('trench');
{ const mud = toon(0x6e5a48), mud2 = toon(0x58483a), bag = toon(0xb8a57a), wood = toon(0x7a6146);
  for (const s of [-1, 1]) { add(trench, new THREE.BoxGeometry(30, 2.4, 1), mud, -120, 1.2, 70 + s * 1.6, 1.01);
    for (let i = 0; i < 26; i++) { const b = add(trench, new THREE.CapsuleGeometry(.2, .55, 4, 8), bag, -133 + i * 1.05, 2.55, 70 + s * 1.5, 1.06, [0, 0, Math.PI / 2]); } }
  add(trench, new THREE.BoxGeometry(30, .1, 2.2), mud2, -120, .02, 70, 1.01);
  for (let i = 0; i < 14; i++) add(trench, new THREE.BoxGeometry(1.8, .06, .25), wood, -132 + i * 1.9, .12, 70, 1.05);
  for (let i = 0; i < 9; i++) { const p = add(trench, new THREE.CylinderGeometry(.05, .05, 1.2, 5), wood, -132 + i * 3, 3, 64, 1.2, [(rnd() - .5) * .3, 0, (rnd() - .5) * .3]); }
  for (const y of [2.8, 3.2]) { const w = new THREE.Mesh(new THREE.TorusGeometry(.25, .012, 4, 10), new THREE.MeshBasicMaterial({ color: 0x2a2a2a }));
    for (let i = 0; i < 40; i++) { const c = w.clone(); c.position.set(-132 + i * .62, y, 64); c.rotation.y = 1.4; trench.add(c); } }
  const ground2 = new THREE.Mesh(new THREE.PlaneGeometry(80, 40), toon(0x6a5a4a)); ground2.rotation.x = -Math.PI / 2; ground2.position.set(-120, .01, 70); trench.add(ground2); }
// Depression bread line in a grey town street at (110, 0, 90)
const city = grp('city');
{ for (let i = 0; i < 9; i++) { const h = 6 + rnd() * 6, c = [0x8d8a86, 0x9a8f80, 0x7d7f86, 0xa39a8a][i % 4];
    add(city, new THREE.BoxGeometry(5.6, h, 6), toon(c), 92 + i * 6, h / 2, 82, 1.02);
    for (let k = 0; k < 3; k++) for (let r = 0; r < Math.floor(h / 2.4); r++) { const w = new THREE.Mesh(new THREE.BoxGeometry(1, 1.2, .1), toon(0x3d4f6b)); w.position.set(90 + i * 6 + k * 1.8, 2 + r * 2.4, 85.05); city.add(w); } }
  const sg = plane(signTex('FREE SOUP'), 4, 1); sg.position.set(110, 3.4, 85.2); city.add(sg);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(70, 12), toon(0x6d6a66)); road.rotation.x = -Math.PI / 2; road.position.set(115, .02, 92); city.add(road); }
// Minister's office (underground room, y = -80)
const office = grp('office');
{ const Y = -80, wall = toon(0xd8c7a3, { side: THREE.BackSide }), wood = toon(0x6b4a2c);
  const room = new THREE.Mesh(new THREE.BoxGeometry(12, 5, 10), wall); room.position.set(0, Y + 2.5, 0); office.add(room);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(12, 10), toon(0x7a4f30)); fl.rotation.x = -Math.PI / 2; fl.position.set(0, Y + .01, 0); office.add(fl);
  const rug = new THREE.Mesh(new THREE.PlaneGeometry(6, 4), toon(0x8a2b2b)); rug.rotation.x = -Math.PI / 2; rug.position.set(0, Y + .02, .5); office.add(rug);
  add(office, new THREE.BoxGeometry(3.2, .12, 1.4), wood, 0, Y + .95, -2.4); add(office, new THREE.BoxGeometry(3, .9, 1.2), wood, 0, Y + .45, -2.4, 1.02);
  const fcv = document.createElement('canvas'); fcv.width = 600; fcv.height = 300; { const x = fcv.getContext('2d'); x.fillStyle = '#1f3c88'; x.fillRect(0, 0, 600, 300);
    x.fillStyle = '#fff'; x.fillRect(0, 60, 300, 30); x.fillRect(135, 0, 30, 150); x.fillStyle = '#c0392b'; x.fillRect(0, 68, 300, 14); x.fillRect(143, 0, 14, 150);
    const st = (cx, cy, r) => { x.beginPath(); for (let i = 0; i < 14; i++) { const a = -Math.PI / 2 + i / 14 * 6.283, rr = i % 2 ? r * .45 : r; x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } x.fill(); };
    x.fillStyle = '#fff'; st(150, 225, 40); st(470, 70, 18); st(420, 140, 18); st(520, 130, 18); st(470, 240, 20); }
  const flag = plane(canvasTex(fcv), 1.6, .8); flag.position.set(3.6, Y + 2.6, -4.2); office.add(flag); add(office, new THREE.CylinderGeometry(.03, .03, 3, 6), toon(0xc9a646), 2.75, Y + 1.5, -4.2, 1.2);
  const win = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2), new THREE.MeshBasicMaterial({ color: 0xfff1cc })); win.position.set(-3, Y + 2.6, -4.95); office.add(win);
  for (const d of [-1, 1]) add(office, new THREE.BoxGeometry(.1, 2.1, .1), wood, -3 + d * 1.2, Y + 2.6, -4.9);
  const por = plane(signTex('', 300, 380, '#5a4a3a', '#c9a646'), .9, 1.15); por.position.set(0, Y + 3.1, -4.93); office.add(por);
  for (let i = 0; i < 4; i++) add(office, new THREE.BoxGeometry(.3, .05 + i * .02, .4), toon([0xf4efe4, 0xe8dcc4][i % 2]), -.8 + i * .05, Y + 1.03 + i * .04, -2.3);
  const lamp = new THREE.PointLight(0xffe2b0, 30, 14); lamp.position.set(0, Y + 4, 0); office.add(lamp); }
// Parliament chamber (green benches), underground at (60, -80, 0)
const parl = grp('parl');
{ const Y = -80, X = 60, wall = toon(0x8a6a48, { side: THREE.BackSide }), green = toon(0x2e6b4a);
  const room = new THREE.Mesh(new THREE.BoxGeometry(22, 8, 18), wall); room.position.set(X, Y + 4, 0); parl.add(room);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(22, 18), toon(0x3d7a58)); fl.rotation.x = -Math.PI / 2; fl.position.set(X, Y + .01, 0); parl.add(fl);
  for (const s of [-1, 1]) for (let r = 0; r < 4; r++) { add(parl, new THREE.BoxGeometry(14, .5 + r * .45, 1.1), green, X, Y + .25 + r * .22, s * (3 + r * 1.2), 1.02); }
  add(parl, new THREE.BoxGeometry(3, .9, 1.6), toon(0x6b4a2c), X, Y + .45, 0); add(parl, new THREE.BoxGeometry(1.2, 2.8, 1), toon(0x5a3d22), X - 9.5, Y + 1.4, 0, 1.03);
  const lamp = new THREE.PointLight(0xffe2b0, 60, 30); lamp.position.set(X, Y + 7, 0); parl.add(lamp); }
// Lewis guns on ammo crates (P3 kit shot), extra ammo crates, a film camera, termite mound, coins, long new fence
const kit = grp('kit');
const gun2 = gun.clone(); gun2.position.set(20.6, .62, 30); gun2.rotation.y = 1.4; kit.add(gun2);
const gun3 = gun.clone(); gun3.position.set(21.6, .62, 30.8); gun3.rotation.y = 1.2; kit.add(gun3);
for (let i = 0; i < 10; i++) add(kit, new THREE.BoxGeometry(.6, .32, .38), toon(0x7d5a36), 18 + (i % 4) * .7, .16 + Math.floor(i / 4) * .33, 32 + (i % 2) * .2, 1.05, [0, (rnd() - .5) * .3, 0]);
for (const [x, z] of [[20.6, 30], [21.6, 30.8]]) add(kit, new THREE.BoxGeometry(.9, .45, .6), toon(0x6a4a2c), x, .22, z);
const cam3 = grp('filmcam');
{ const g = new THREE.Group(); g.position.set(23.5, 0, 33); cam3.add(g);
  for (let k = 0; k < 3; k++) { const a = k / 3 * 6.283; add(g, new THREE.CylinderGeometry(.02, .02, 1.5, 5), toon(0x5a3d22), Math.cos(a) * .3, .72, Math.sin(a) * .3, 1.2, [Math.sin(a) * .2, 0, -Math.cos(a) * .2]); }
  add(g, new THREE.BoxGeometry(.35, .35, .55), toon(0x2b2d30), 0, 1.55, 0); for (const z of [-.1, .2]) add(g, new THREE.CylinderGeometry(.2, .2, .05, 16), toon(0x2b2d30), 0, 1.9, z, 1.05, [0, 0, Math.PI / 2]);
  add(g, new THREE.CylinderGeometry(.07, .09, .2, 10), toon(0x55595e), 0, 1.55, -.36, 1.08, [Math.PI / 2, 0, 0]); }
const mound = grp('mound'); add(mound, new THREE.ConeGeometry(1.6, 2.2, 9), toon(0xb0653a), 70, 1.05, -2, 1.04);
const coins = grp('coins'); for (let i = 0; i < 60; i++) add(coins, new THREE.CylinderGeometry(.16, .16, .04, 14), toon(0xd8b04a), 40.5 + (rnd() - .5) * .9, .03 + Math.floor(i / 12) * .045, 24 + (rnd() - .5) * .6, 1.08);
const fence2 = grp('fence2');
for (let x = 30; x < 110; x += 2.2) { add(fence2, new THREE.CylinderGeometry(.06, .07, 2, 6), toon(0x8b6a44), x, 1, 34, 1.2); }
for (const y of [.4, .8, 1.2, 1.6]) { const w = new THREE.Mesh(new THREE.BoxGeometry(80, .02, .02), new THREE.MeshBasicMaterial({ color: 0x3a3030 })); w.position.set(70, y, 34); fence2.add(w); }
// truck with a gun on the back (P4 chase) - a moving copy of the farm truck shape
const truck = grp('truck');
const truckBody = new THREE.Group(); truck.add(truckBody);
{ const olive = toon(0x4f5b3a), dark = toon(0x242528), wood = toon(0x8a6440);
  add(truckBody, new THREE.BoxGeometry(1.9, .25, 5.4), dark, 0, .62, 0); add(truckBody, new THREE.BoxGeometry(1.7, 1.25, 1.3), olive, 0, 1.4, -.9);
  add(truckBody, new THREE.BoxGeometry(1.25, .85, 1.5), olive, 0, 1.15, -2.3); add(truckBody, new THREE.BoxGeometry(2.0, .15, 2.9), wood, 0, .85, 1.25);
  for (const [x, z, w, d] of [[-.95, 1.25, .08, 2.9], [.95, 1.25, .08, 2.9], [0, 2.66, 2.0, .08]]) add(truckBody, new THREE.BoxGeometry(w, .6, d), wood, x, 1.18, z);
  for (const [x, z] of [[-.95, -2.1], [.95, -2.1], [-.95, 1.6], [.95, 1.6]]) add(truckBody, new THREE.CylinderGeometry(.45, .45, .3, 16), dark, x, .45, z, 1.06, [0, 0, Math.PI / 2]);
  const tg = gun.clone(); tg.position.set(0, 1.55, 1.6); tg.rotation.y = Math.PI; truckBody.add(tg); }
// rain
const RAIN = new THREE.InstancedMesh(new THREE.PlaneGeometry(.02, .7), new THREE.MeshBasicMaterial({ color: 0xcfd8e8, transparent: true, opacity: .55 }), 1500); RAIN.frustumCulled = false; RAIN.visible = false; scene.add(RAIN);
const RN = []; for (let i = 0; i < 1500; i++) RN.push([(rnd() - .5) * 40, rnd() * 14, (rnd() - .5) * 40, rnd()]);

// ================================================================ cast (2D standing cards, pooled)
const LOOK = {
  ned: { hat: 'farmer', coat: '#a5653a', pants: '#5a4a3a', mous: 1, mousC: '#7a5a30' }, nedT: { hat: 'helmet', coat: '#7a6d4a', pants: '#6a5d3a', mous: 1, mousC: '#7a5a30' },
  sol: { hat: 'slouch', coat: '#8c7a4b', pants: '#6f5f38' }, mer: { hat: 'slouch', coat: '#8c7a4b', pants: '#6f5f38', mous: 1, medals: 1 },
  off: { hat: 'bowler', coat: '#3d3f46', pants: '#2f3035', suit: 1, mous: 1 }, pearce: { hat: 'hair', hairC: '#d8d4cc', coat: '#2f3138', pants: '#26272c', suit: 1, mous: 1, mousC: '#d8d4cc', glasses: 1 },
  mp: { hat: 'hair', coat: '#3a3530', pants: '#2c2824', suit: 1, tie: '#2e5aa8' }, james: { hat: 'hair', hairC: '#3a2a1c', coat: '#4a3f36', pants: '#2c2824', suit: 1, mous: 1, tie: '#c0392b' },
  prem: { hat: 'top', coat: '#2f3138', pants: '#26272c', suit: 1, beard: '#d8d4cc' }, sci: { hat: 'hair', hairC: '#3a2a1c', coat: '#c9b996', pants: '#5a4a3a', suit: 1, glasses: 1, tie: '#2e7d4f' },
  camm: { hat: 'hair', hairC: '#2a1c12', coat: '#5a5048', pants: '#3a342e', suit: 1 }, f1: { hat: 'farmer', coat: '#6b7a5a', pants: '#4b4238', beard: '#8a6a44' },
  f2: { hat: 'slouch', coat: '#8a5a3a', pants: '#4b4238', mous: 1 }, f3: { hat: 'farmer', coat: '#5a6a8a', pants: '#3a3a42' }, sad: { hat: 'bowler', coat: '#5a5a5e', pants: '#3a3a3e' },
};
const TEX = {}; const tex = (k, o) => { const key = k + JSON.stringify(o || {}); return TEX[key] || (TEX[key] = canvasTex(person({ ...LOOK[k], ...o }))); };
const RAB = [canvasTex(rabbit(0)), canvasTex(rabbit(1))], ARMS = canvasTex(coatOfArms());
const POOL = []; for (let i = 0; i < 24; i++) { const m = CARDMAT(RAB[0], 1, 1); m.visible = false; POOL.push(m); }
const PRONE = SOLD;   // the three prone soldier cards from p0 (used at the dam)

// ================================================================ emus
const EI = []; for (let i = 0; i < Wd.N; i++) EI.push({ a: rnd(), b: rnd(), c: rnd(), ph: rnd() * 10, sc: .9 + rnd() * .2 });
function emuState(cfg, i, t) {   // -> {x,z,y,dx,dz,moving,run,frame?} or null
  const e = EI[i]; if (!cfg || i >= (cfg.n || 0)) return null;
  const [x0, x1, z0, z1] = cfg.area || [-30, 30, -60, -10]; let x = lerp(x0, x1, e.a), z = lerp(z0, z1, e.b); const lt = t - (cfg._a || 0) - (cfg.t0 || 0);
  const m = cfg.mode;
  if (m === 'graze' || m === 'eat') { const a = e.c * 6.28 + lt * .15; x += Math.sin(a) * .6; z += Math.cos(a) * .6; return { x, z, y: m === 'eat' ? -Math.abs(Math.sin(lt * 2.2 + e.ph)) * .35 : 0, dx: Math.cos(a), dz: -Math.sin(a), moving: true, run: false, slow: 1 }; }
  if (m === 'walk' || m === 'run') { const v = (cfg.v || (m === 'run' ? 7 : 1)) * (.85 + e.c * .3), [dx, dz] = cfg.dir || [0, 1]; x += dx * v * lt; z += dz * v * lt; return { x, z, y: 0, dx, dz, moving: true, run: m === 'run' }; }
  if (m === 'scatter') { const [cx, cz] = cfg.from || [0, 0]; let dx = x - cx, dz = z - cz; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l; const ts = Math.max(0, lt - e.c * .3), v = 7 * Math.min(1, ts / .3);
    return { x: x + dx * v * ts * .7, z: z + dz * v * ts * .7, y: 0, dx, dz, moving: ts > 0, run: ts > 0 }; }
  if (m === 'stand') return { x, z, y: 0, dx: 0, dz: 1, moving: false, run: false };
  return null;
}
const tmpM = new THREE.Matrix4(), tmpQ = new THREE.Quaternion(), ZERO = new THREE.Matrix4().makeScale(0, 0, 0);
function drawEmus(sh, t, fwd, right) {
  const cfg = sh.emu, H = sh.heroes ? sh.heroes(t - sh.a, t) : [];
  for (let i = 0; i < Wd.N; i++) {
    let s = i < H.length ? H[i] : emuState(cfg, i - H.length, t);
    if (!s) { emus.setMatrixAt(i, ZERO); blobs.setMatrixAt(i, ZERO); dust.setMatrixAt(i, ZERO); continue; }
    const e = EI[i], d = V(s.dx || 0, 0, s.dz ?? 1).normalize(), tw = d.dot(fwd);
    const step = Math.floor(t * (s.run ? 7 : s.slow ? 2 : 3.6) + e.ph) % 2;
    let fr = s.frame ?? (!s.moving ? 4 : s.run && tw > .55 ? 6 + step : tw < -.6 ? 4 + step : tw > .6 ? 6 + step : (s.run ? 2 : 0) + step);
    aFrame.array[i] = fr; aFlip.array[i] = (fr < 4 && d.dot(right) > 0) ? 1 : 0;
    const bob = s.moving ? Math.abs(Math.sin((t * (s.run ? 7 : 3.6) + e.ph) * Math.PI)) * (s.run ? .07 : .03) : 0;
    tmpQ.setFromAxisAngle(V(0, 1, 0), Math.atan2(camera.position.x - s.x, camera.position.z - s.z));
    const sc = (s.sc || e.sc); tmpM.compose(V(s.x, (s.y || 0) + bob + (s.base || 0), s.z), tmpQ, V(sc, sc, sc)); emus.setMatrixAt(i, tmpM);
    tmpM.compose(V(s.x, .03 + (s.base || 0), s.z), new THREE.Quaternion(), V(sc, 1, sc * .7)); blobs.setMatrixAt(i, tmpM);
    const k = s.run ? .55 + .7 * Math.abs(Math.sin((t * 7 + e.ph) * Math.PI)) : 0; tmpM.compose(V(s.x - d.x * .5, .22, s.z - d.z * .5), tmpQ, V(k * 1.3, k, 1)); dust.setMatrixAt(i, tmpM);
  }
  emus.instanceMatrix.needsUpdate = blobs.instanceMatrix.needsUpdate = dust.instanceMatrix.needsUpdate = aFrame.needsUpdate = aFlip.needsUpdate = true;
}

// ================================================================ overlays (DOM graphics, drawn per frame)
const OV = document.getElementById('ov');
const pop = (u, d = .25) => smooth(u / d);
const css = (o) => Object.entries(o).map(([k, v]) => `${k}:${v}`).join(';');
const OVL = {
  chapter: (n, title) => (lt) => { const a = pop(lt, .35) * (1 - smooth((lt - 2.6) / .4)); return `<div class="chap" style="opacity:${a};transform:translateY(${(1 - pop(lt, .4)) * 30}px)"><div class="cn">CHAPTER ${n}</div><div class="ct">${title}</div></div>`; },
  plate: (name, role, at = 0) => (lt) => { const a = pop(lt - at, .3); return `<div class="plate" style="opacity:${a};transform:translateX(${(1 - a) * -40}px)"><b>${name}</b><span>${role}</span></div>`; },
  big: (txt, sub, at = 0) => (lt) => { const a = pop(lt - at, .25); return `<div class="big" style="opacity:${a};transform:scale(${lerp(1.3, 1, a)})">${txt}${sub ? `<small>${sub}</small>` : ''}</div>`; },
  count: (to, sub, dur = 1.6) => (lt) => { const v = Math.round(to * smooth(lt / dur)); return OVL.big(v.toLocaleString('en-US'), sub)(lt + .3); },
  paper: (title, lines, times = [], stamp) => (lt) => { const a = pop(lt, .3);
    return `<div class="paper" style="opacity:${a};transform:rotate(-2deg) translateY(${(1 - a) * 60}px)"><h2>${title}</h2>${lines.map((l, i) => `<p style="opacity:${pop(lt - (times[i] ?? 0), .2)}">${l}</p>`).join('')}
      ${stamp ? `<div class="stamp" style="opacity:${pop(lt - stamp[1], .12)};transform:rotate(-12deg) scale(${lerp(1.8, 1, pop(lt - stamp[1], .15))})">${stamp[0]}</div>` : ''}</div>`; },
  news: (head, sub) => (lt) => { const a = smooth(lt / .6); return `<div class="news" style="transform:rotate(${(1 - a) * 720 - 3}deg) scale(${lerp(.1, 1, a)})"><div class="np">THE DAILY NEWS · PERTH · 12 OCTOBER 1932</div><h1>${head}</h1><p>${sub}</p></div>`; },
  chart: (pts, label, dur = 1.2, t0 = 0) => (lt) => { const u = smooth((lt - t0) / dur), n = Math.max(2, Math.ceil(pts.length * u)); const P2 = pts.slice(0, n).map(([x, y]) => `${x},${y}`).join(' ');
    return `<div class="chart"><svg viewBox="0 0 800 420"><line x1="60" y1="380" x2="780" y2="380"/><line x1="60" y1="20" x2="60" y2="380"/><polyline points="${P2}"/></svg><div class="cl">${label}</div></div>`; },
  quote: (q, who) => (lt) => { const a = pop(lt, .35); return `<div class="quote" style="opacity:${a}">“${q}”<small>${who}</small></div>`; },
  stampOnly: (txt, at = 0) => (lt) => `<div class="stamp big2" style="opacity:${pop(lt - at, .12)};transform:rotate(-12deg) scale(${lerp(1.8, 1, pop(lt - at, .15))})">${txt}</div>`,
  img: (src, w, at = 0) => (lt) => { const a = pop(lt - at, .35); return `<img class="ovimg" src="${src}" style="width:${w}px;opacity:${a};transform:translate(-50%,-50%) scale(${lerp(.85, 1, a)})">`; },
  bino: () => () => `<svg class="bino" viewBox="0 0 1920 1080"><defs><mask id="bm"><rect width="1920" height="1080" fill="#fff"/><circle cx="760" cy="540" r="340" fill="#000"/><circle cx="1160" cy="540" r="340" fill="#000"/></mask></defs><rect width="1920" height="1080" fill="#000" mask="url(#bm)"/></svg>`,
  film: () => (lt) => `<div class="film" style="filter:sepia(1)"></div>`,
  letters: (ys, times, noAt) => (lt) => `<div class="letters">${ys.map((y, i) => `<div class="letter" style="opacity:${pop(lt - times[i], .2)};transform:rotate(${(i - 1) * 4}deg)"><h3>${y}</h3><p>Request: send the army</p>
    <div class="stamp" style="opacity:${pop(lt - noAt, .1)}">NO</div></div>`).join('')}</div>`,
  bars: (items, dur = 1.4) => (lt) => { const u = smooth(lt / dur), mx = Math.max(...items.map(i => i[1]));
    return `<div class="bars">${items.map(([l, v]) => `<div class="bar"><span>${l}</span><i style="width:${Math.max(.6, v / mx * 100 * u)}%"></i><b>${Math.round(v * u).toLocaleString('en-US')}</b></div>`).join('')}</div>`; },
  score: (a, b) => (lt) => `<div class="score" style="opacity:${pop(lt, .3)}"><div>ARMY<b>${a}</b></div><div>EMUS<b>${b}</b></div></div>`,
  ruler: () => (lt) => `<div class="ruler" style="opacity:${pop(lt, .3)}">6 FT</div>`,
  speed: () => (lt) => `<div class="badge" style="opacity:${pop(lt, .25)}">≈ 50 km/h</div>`,
};
const both = (...fs) => (lt, t) => fs.map(f => f(lt, t)).join('');
const AUSMAP = ausMap(true).toDataURL('image/png'), ARMSIMG = (() => { const c = coatOfArms(); return c.toDataURL('image/png'); })();
OVL.map = (arrows) => (lt) => `<div class="map" style="opacity:${pop(lt, .3)}"><img src="${AUSMAP}"><svg viewBox="0 0 900 760">${arrows ? `<path d="M520 300 Q 380 330 250 400" style="stroke-dashoffset:${600 - 600 * smooth(lt / 2)}"/><path d="M480 420 Q 360 440 230 450" style="stroke-dashoffset:${600 - 600 * smooth((lt - .5) / 2)}"/>` : ''}</svg></div>`;

// ================================================================ shot DSL
// shot: {a, set:'farm'|'ned'|'trench'|..., cam:[p0,p1,l0,l1,f0,f1], cast:[[look, x, z, opts, scale]], emu, heroes, ov, mood, prone, fire, dof, rain, truck}
const C = (p0, p1, l0, l1, f0 = 40, f1) => [V(...p0), V(...p1), V(...l0), V(...l1), f0, f1 ?? f0 - 3];
const FARM = 'farm';
const pron = (mood) => ({ mood });
const ned = (x, z, o = {}, s = 1) => ['ned', x, z, o, s];
const PARTS = {};
const Y0 = -80;

PARTS.p1 = [
  { i: 0, set: 'ned', cam: C([60, 9, 40], [52, 7, 34], [36, 1, 18], [34, 1, 18], 44), ov: OVL.chapter(1, 'A BAD TIME TO BE A FARMER') },
  { i: 1, set: FARM, cam: C([66, 1.6, 50], [64.5, 1.6, 51.5], [61.5, 1.5, 44], [61.5, 1.4, 47], 40), cast: [0, 1, 2, 3, 4, 5].map(k => ['sol', 60 + (k % 3) * 1.3, 43 - Math.floor(k / 3) * 1.6 + 0, { arms: k % 2 ? 'wave' : 'down', mood: 'happy' }]) , walk: [0, 1.1] },
  { i: 2, set: FARM, cam: C([66, 1.7, 44], [65, 1.6, 42.5], [62, 1.3, 40], [62, 1.3, 40], 36), cast: [['off', 61, 40, { arms: 'hold', item: 'paper' }], ['sol', 63, 40.4, { mood: 'happy', arms: 'up' }]], ov: OVL.plate('SOLDIER SETTLEMENT', 'A farm for every returned soldier', .3) },
  { i: 3, set: 'ned', cam: C([30.4, 1.6, 30.2], [30.2, 1.6, 29.5], [29.5, 1.5, 26.6], [29.5, 1.5, 26.6], 34), cast: [ned(29.5, 26.6, { mood: 'happy', arms: 'thumb' })], ov: OVL.plate('NED', 'a wheat farmer', .2), dof: V(29.5, 1.5, 26.6) },
  { i: 4, set: 'ned', cam: C([30, 2.2, 36], [30, 2.4, 37.5], [30, 1.4, 28.5], [30, 1.4, 28.5], 42), cast: [ned(29.5, 29.6, { arms: 'thumb', mood: 'happy' }), ...[0, 1, 2, 3, 4, 5, 6].map(k => [['f1', 'f2', 'f3'][k % 3], 25.5 + k * 1.35, 27.6 - (k % 2) * .9, { mood: 'normal' }])], ov: OVL.plate('NED', 'not a real person, but thousands were like him', .1) },
  { i: 5, set: 'trench', mood: 'grey', cam: C([-124.5, 1.5, 70.1], [-123.3, 1.55, 70.2], [-118, 1.3, 70], [-118, 1.3, 70], 40), cast: [['nedT', -121, 70, { mood: 'sad' }], ['sol', -117.5, 70.3, { hat: 'helmet', mood: 'sad' }], ['sol', -115, 69.8, { hat: 'helmet' }]], ov: OVL.plate('FRANCE', '1916–1918', .2) },
  { i: 6, set: 'ned', cam: C([40.5, 1.8, 31.5], [39.3, 1.6, 30.4], [36.6, 1.1, 26.3], [36.6, 1.2, 26.3], 38), cast: [ned(36, 26.6, { mood: 'happy', arms: 'thumb' })] },
  { i: 7, set: 'ned', blur: 1, ov: both(OVL.chart([[60, 300], [180, 260], [300, 220], [420, 160], [500, 110], [520, 380], [780, 380]], 'THE WORLD ECONOMY, 1929', 1.6)), cam: C([45, 9, 40], [44, 9, 39], [36, 1, 18], [36, 1, 18], 44) },
  { i: 8, set: 'city', mood: 'grey', cam: C([104, 1.7, 99], [112, 1.7, 99], [104, 1.5, 88], [112, 1.5, 88], 46), cast: Array.from({ length: 10 }, (_, k) => [['sad', 'f1', 'f3', 'f2'][k % 4], 100 + k * 1.2, 88.5, { mood: 'sad' }]), ov: OVL.plate('THE GREAT DEPRESSION', '1929–1932', .2) },
  { i: 9, set: 'ned', cam: C([45, 1.8, 37], [45.5, 1.7, 36], [45, 1.8, 30], [45, 1.8, 30], 40), cast: [['off', 45, 30, { arms: 'up', mood: 'happy' }], ['f1', 43, 32.5, { mood: 'happy' }], ['f3', 47, 32.8, {}]], sign: ['GROW MORE WHEAT!', 45, 3.2, 29.6] },
  { i: 10, set: 'ned', grow: [0, 1.25], cam: C([62, 2.5, 22], [62, 3.5, 24], [48, 1, 8], [48, 1.4, 8], 44) },
  { i: 11, set: 'ned', blur: 1, ov: OVL.paper('GOVERNMENT PROMISE', ['Grow more wheat', 'A wheat subsidy will be paid'], [.2, .6], ['PROMISED', 1.0]), cam: C([45, 9, 40], [44, 9, 39], [36, 1, 18], [36, 1, 18], 44) },
  { i: 12, set: 'ned', grow: [1.25, 1.25], cam: C([44, 1.5, 19], [45, 1.6, 17], [52, 1.3, 9], [52, 1.3, 9], 42), cast: [ned(46, 16, { mood: 'happy', item: 'wheat', arms: 'hold' })] },
  { i: 13, set: 'ned', cam: C([29.4, 1.4, 34], [28.9, 1.4, 33.2], [27.4, 1.2, 30.2], [27.4, 1.2, 30.2], 36, 30), cast: [ned(28.2, 30.1, { mood: 'sad', look: -1 })] },
  { i: 14, set: 'ned', blur: 1, ov: OVL.chart([[60, 80], [200, 100], [340, 150], [400, 200]], 'PRICE OF WHEAT', .8), cam: C([45, 9, 40], [44, 9, 39], [36, 1, 18], [36, 1, 18], 44) },
  { i: 15, set: 'ned', blur: 1, ov: OVL.chart([[60, 80], [200, 100], [340, 150], [400, 200], [520, 260], [660, 330], [760, 350]], 'PRICE OF WHEAT', .6), cam: C([45, 9, 40], [44, 9, 39], [36, 1, 18], [36, 1, 18], 44) },
  { i: 16, set: 'ned', blur: 1, ov: OVL.bars([['Cost to grow it', 100], ['What it sold for', 96]]), cam: C([45, 9, 40], [44, 9, 39], [36, 1, 18], [36, 1, 18], 44) },
  { i: 17, set: 'ned', golden: 1, cam: C([31, 1.5, 31.2], [30.6, 1.5, 30.4], [29.6, 1.4, 26.6], [29.6, 1.4, 26.6], 38, 33), cast: [ned(29.6, 26.8, { mood: 'normal' })] },
  { i: 18, set: 'ned', golden: 1, cam: C([40, 1.6, 27], [40, 1.7, 27.4], [70, 2.5, -10], [70, 2.5, -10], 32, 26), emu: { mode: 'walk', n: 26, area: [64, 90, -30, -14], dir: [-.6, .8], v: .8 } },
];

PARTS.p2 = [
  { i: 0, set: FARM, blur: 1, ov: both(OVL.chapter(2, 'THE INVASION'), OVL.map(true)), cam: C([80, 30, 60], [70, 28, 50], [40, 0, 0], [40, 0, 0], 48) },
  { i: 1, set: FARM, cam: C([58, .4, 22], [58.5, .35, 21.2], [60, 1.9, 18], [60, 1.9, 18], 40, 32), heroes: () => [{ x: 60, z: 18, frame: 4, sc: 1.1 }] },
  { i: 2, set: FARM, cam: C([57, 1.4, 24], [57, 1.4, 24], [60, 1.2, 19], [64, 1.2, 19], 40, 40), heroes: (lt) => [{ x: lt < 3 ? 60 : 60 + (lt - 3) * 9, z: 19, dx: 1, dz: 0, moving: lt >= 3, run: lt >= 3, sc: 1.05 }], cast: [ned(58.8, 19, { mood: 'shock' })], ov: (lt) => lt > 3 ? OVL.speed()(lt - 3) : '' },
  { i: 3, set: FARM, cam: C([120, 1.7, 5], [112, 1.7, 4], [100, 1.6, 2], [92, 1.6, 2], 46), emu: { mode: 'walk', n: 40, area: [100, 125, -6, 14], dir: [-1, 0], v: 1.1 } },
  { i: 4, set: FARM, cam: C([60, 2, 4], [30, 14, 26], [40, 1.5, 0], [-2, 0, -20], 44, 50), emu: { mode: 'walk', n: 120, area: [40, 90, -20, 20], dir: [-1, -.2], v: 1.1 } },
  { i: 5, set: FARM, cam: C([6, 1.6, -3], [6, 1.6, -3.5], [3, 1.5, -7.5], [3, 1.5, -7.5], 36), cast: [ned(3, -7.3, { mood: 'happy', arms: 'hips' })], heroes: (lt) => [{ x: 1.2, z: -9, frame: lt > 1 ? 8 : 4, sc: 1 }] },
  { i: 6, set: FARM, cam: C([20, 12, 20], [24, 22, 28], [-5, 0, -30], [-8, 0, -40], 48, 52), emu: { mode: 'eat', n: 520, area: [-50, 12, -100, -8] }, ov: OVL.count(20000, 'EMUS', 1.6) },
  { i: 7, set: FARM, cam: C([3, 1.3, -6], [2.6, 1.3, -6.6], [0, 1, -11], [0, 1, -11], 38), emu: { mode: 'eat', n: 60, area: [-6, 6, -16, -9] } },
  { i: 8, set: FARM, flat: 1, cam: C([-6, 2.4, -2], [-5, 2.2, -3], [-3, .3, -12], [-3, .3, -12], 42), emu: { mode: 'walk', n: 30, area: [-12, 4, -20, -10], dir: [.3, 1], v: .7 } },
  { i: 9, set: FARM, cam: C([0, 1.1, -1.5], [0, 1.1, -2.2], [0, 1, -6.4], [0, 1, -6.4], 40), heroes: (lt) => [{ x: lerp(-.3, .3, lt / 3), z: lerp(-9, -4, lt / 3), dx: 0, dz: 1, moving: true }, { x: 1.6, z: -10, dx: 0, dz: 1, moving: true }] },
  { i: 10, set: FARM, rabbits: 8, cam: C([1.5, .6, -2.5], [1.3, .6, -3], [0, .3, -6.4], [0, .3, -6.4], 40) },
  { i: 11, set: FARM, rabbits: 5, cam: C([4, 1.6, -.5], [4, 1.6, -1], [2, 1.4, -5], [2, 1.4, -5], 40), cast: [ned(2, -4.6, { mood: 'shock' })], heroes: () => [{ x: -.6, z: -7, frame: 4 }, { x: -1.6, z: -8, frame: 5 }] },
  { i: 12, set: 'ned', cam: C([34, 1.6, 30], [33, 1.6, 29.4], [32, 1.4, 25], [32, 1.4, 25], 38), cast: [['f2', 30.5, 25, { mood: 'stern', medals: 1 }], ['f1', 32, 25.4, { mood: 'stern' }], ned(33.5, 25, { mood: 'stern' }), ['f3', 35, 25.2, { mood: 'stern' }]] },
  { i: 13, set: 'kit', cam: C([22.5, 1.1, 28.2], [22.2, 1.0, 28.8], [21, .7, 30.4], [21, .7, 30.4], 34, 28), cast: [['f2', 20, 32.2, { mood: 'happy' }], ['f1', 22.6, 32.4, { mood: 'happy' }]], dof: V(21, .7, 30.4) },
  { i: 14, set: 'office', cam: C([0, Y0 + 1.7, 3.8], [0, Y0 + 1.7, 3.2], [0, Y0 + 1.5, -2.6], [0, Y0 + 1.5, -2.6], 44), cast: [['pearce', 0, -3.3, { mood: 'normal' }], ['f2', -1, 0, { medals: 1 }], ['f1', 0, .3, {}], ['f3', 1, 0, {}]], ov: OVL.plate('SIR GEORGE PEARCE', 'Minister of Defence', .3) },
  { i: 15, set: 'office', cam: C([0, Y0 + 1.6, -.6], [0, Y0 + 1.6, -1], [0, Y0 + 1.6, -3.3], [0, Y0 + 1.6, -3.3], 34), cast: [['pearce', 0, -3.3, { mood: 'happy', arms: 'thumb' }]], ov: OVL.stampOnly('YES', .9) },
  { i: 16, set: 'office', blur: 1, ov: OVL.paper('CONDITIONS', [], []), cam: C([0, Y0 + 1.7, 3.8], [0, Y0 + 1.7, 3.6], [0, Y0 + 1.5, -2.6], [0, Y0 + 1.5, -2.6], 44) },
  { i: 17, set: 'office', blur: 1, ov: OVL.paper('CONDITIONS', ['✔ The army sends the guns and the gunners'], [0]), cam: C([0, Y0 + 1.7, 3.6], [0, Y0 + 1.7, 3.4], [0, Y0 + 1.5, -2.6], [0, Y0 + 1.5, -2.6], 44) },
  { i: 18, set: 'office', blur: 1, ov: OVL.paper('CONDITIONS', ['✔ The army sends the guns and the gunners', 'Farmers pay for: their food'], [-1, .1]), cam: C([0, Y0 + 1.7, 3.4], [0, Y0 + 1.7, 3.2], [0, Y0 + 1.5, -2.6], [0, Y0 + 1.5, -2.6], 44) },
  { i: 19, set: 'office', blur: 1, ov: OVL.paper('CONDITIONS', ['✔ The army sends the guns and the gunners', 'Farmers pay for: their food', '... their beds'], [-1, -1, .05]), cam: C([0, Y0 + 1.7, 3.2], [0, Y0 + 1.7, 3.1], [0, Y0 + 1.5, -2.6], [0, Y0 + 1.5, -2.6], 44) },
  { i: 20, set: 'office', blur: 1, ov: OVL.paper('CONDITIONS', ['✔ The army sends the guns and the gunners', 'Farmers pay for: their food', '... their beds', '... and the bullets'], [-1, -1, -1, .35]), cam: C([0, Y0 + 1.7, 3.1], [0, Y0 + 1.7, 3], [0, Y0 + 1.5, -2.6], [0, Y0 + 1.5, -2.6], 44) },
  { i: 21, set: FARM, blur: 1, ov: OVL.news('WAR ON EMUS', 'Farmers want machine guns'), cam: C([20, 12, 20], [21, 12, 21], [-5, 0, -30], [-5, 0, -30], 48), emu: { mode: 'eat', n: 300, area: [-50, 12, -100, -8] } },
  { i: 22, set: FARM, blur: 1, ov: OVL.news('WAR ON EMUS', 'Farmers want machine guns'), cam: C([21, 12, 21], [22, 12, 22], [-5, 0, -30], [-5, 0, -30], 48), emu: { mode: 'eat', n: 300, area: [-50, 12, -100, -8] }, newsHold: 1 },
];

const solLine = (x, z) => [['mer', x, z, { arms: 'hips' }], ['sol', x + 1.2, z + .2, { hat: 'slouch' }], ['sol', x + 2.4, z, { arms: 'hold' }]];
PARTS.p3 = [
  { i: 0, set: 'kit', cam: C([20, 1.7, 23], [21.5, 1.7, 23.4], [20, 1.4, 27], [21.5, 1.4, 27], 40), cast: solLine(19.3, 27), ov: OVL.chapter(3, 'THE BATTLE OF THE DAM') },
  { i: 1, set: 'kit', cam: C([19.3, 1.6, 24.5], [21.7, 1.6, 24.5], [19.3, 1.5, 27], [21.7, 1.5, 27], 32), cast: solLine(19.3, 27),
    ov: (lt) => { const L = Se(1) - S(1), k = lt < L * .55 ? 0 : lt < L * .8 ? 1 : 2; return OVL.plate(['MAJOR G. P. W. MEREDITH', 'SERGEANT S. McMURRAY', "GUNNER J. O'HALLORAN"][k], ['Royal Australian Artillery', '', ''][k])(5); } },
  { i: 2, set: 'kit', cam: C([20.5, 2.2, 22], [20.5, 2.4, 21.6], [20.5, 1.2, 27], [20.5, 1.2, 27], 42), cast: solLine(19.3, 27), ov: OVL.big('3', 'MEN') },
  { i: 3, set: 'kit', cam: C([22.6, 1.2, 28.3], [22.3, 1.1, 28.9], [21, .7, 30.4], [21, .7, 30.4], 34, 30), ov: OVL.big('2', 'LEWIS GUNS', .1), dof: V(21, .7, 30.4) },
  { i: 4, set: 'kit', cam: C([17, 1.2, 29.5], [17.4, 1.1, 30], [19, .5, 32], [19, .5, 32], 36, 32), ov: OVL.count(10000, 'ROUNDS', 1) },
  { i: 5, set: 'kit', also: ['filmcam'], cam: C([26, 1.7, 30.5], [25.6, 1.7, 30.8], [23.6, 1.6, 33.2], [23.6, 1.6, 33.2], 36), cast: [['camm', 24.3, 33.5, { mood: 'happy' }]], ov: OVL.plate('THE CAMERAMAN', 'Fox Movietone', .3) },
  { i: 6, set: 'kit', also: ['filmcam'], film: 1, cam: C([23.35, 1.6, 32.35], [23.3, 1.6, 32.0], [20.5, 1.3, 27], [20.5, 1.3, 27], 38, 34), cast: solLine(19.3, 27).map(c => [c[0], c[1], c[2], { ...c[3], mood: 'happy', arms: 'thumb' }]) },
  { i: 7, set: FARM, rain: 1, mood: 'rain', cam: C([10, 3, 14], [8, 2.8, 12], [0, 1, -6], [0, 1, -6], 46), cast: solLine(-1, 10.6).map(c => [c[0], c[1], c[2], { ...c[3], mood: 'sad' }]) },
  { i: 8, set: FARM, rain: 1, mood: 'rain', cam: C([20, 14, 22], [24, 17, 26], [-5, 0, -30], [-5, 0, -36], 50), emu: { mode: 'graze', n: 90, area: [-60, 40, -110, -20] } },
  { i: 9, set: FARM, bino: 1, cam: C([0, 1.4, 10], [0, 1.4, 10], [8, 1.2, -60], [9, 1.2, -60], 12, 11), emu: { mode: 'graze', n: 50, area: [0, 18, -75, -55] }, ov: OVL.plate('2 NOVEMBER 1932', 'Campion, Western Australia', .2) },
  { i: 10, set: FARM, cam: C([-4, 6, 14], [-6, 8, 16], [4, 0, -40], [4, 0, -40], 50), emu: { mode: 'graze', n: 50, area: [0, 18, -75, -55] }, prone: 'normal' },
  { i: 11, set: FARM, cam: C([52, 1.6, -4], [51, 1.6, -6], [50, 1.3, -28], [50, 1.3, -26], 42), emu: { mode: 'walk', n: 50, area: [44, 58, -36, -22], dir: [0, 1], v: 1.4 }, cast: [['f1', 46, -42, { arms: 'wave' }], ['f2', 50, -43, { arms: 'up' }], ['f3', 54, -42, { arms: 'wave' }]], castWalk: [0, 1.4] },
  { i: 12, set: FARM, fire: 1, cam: C([0.62, 1.16, 10.1], [0.6, 1.14, 9.95], [4, 1.2, -40], [4, 1.2, -40], 34), emu: { mode: 'walk', n: 50, area: [-6, 12, -50, -36], dir: [0, 1], v: 1 }, prone: 'normal', puffs: [-50, -30] },
  { i: 13, set: FARM, cam: C([10, 8, -14], [10, 10, -18], [4, 0, -40], [4, 0, -42], 50), emu: { mode: 'scatter', n: 50, area: [-6, 12, -48, -34], from: [3, -30] } },
  { i: 14, set: FARM, cam: C([-4.6, 1.5, 12.4], [-3.8, 1.4, 11.6], [-14, 1, 1], [-14, 1, 1], 40), cast: [['mer', -3, 9.5, { arms: 'point' }]], ov: OVL.plate('4 NOVEMBER 1932', 'Two days later', .2) },
  { i: 15, set: FARM, prone: 'normal', cam: C([15, 6.2, 23], [12.5, 5, 20], [-3, .6, 3], [-3, .8, 2], 44) },
  { i: 16, set: FARM, prone: 'normal', cam: C([0.62, 1.16, 10.25], [0.6, 1.14, 9.95], [0.05, 1.05, -12], [0.1, 1.15, -12], 34, 28), emu: { mode: 'walk', n: 3, area: [-3, 3, -10, -8], dir: [0, 1], v: .5 } },
  { i: 17, set: FARM, prone: 'normal', cam: C([0.6, 1.3, 10.4], [2.2, 15, 24], [0.1, 1.2, -12], [0, 0, -34], 26, 44), emu: { mode: 'walk', n: 500, area: [-38, 38, -92, -9], dir: [0, 1], v: .95 } },
  { i: 18, set: FARM, prone: 'normal', fire: .9, cam: C([0.62, 1.16, 10.1], [0.6, 1.14, 9.95], [0.1, 1.05, -12], [0.1, 1.05, -12], 40, 38), emu: { mode: 'walk', n: 500, area: [-38, 38, -80, -6], dir: [0, 1], v: .5 }, puffs: [-14, -6] },
  { i: 19, set: FARM, prone: 'normal', fire: 1, cam: C([2.8, 1.3, 6.0], [2.6, 1.2, 6.3], [0.2, 0.5, 9.0], [0.2, 0.5, 9.0], 42, 38), ov: OVL.big('≈ 12', '', .2) },
  { i: 20, set: FARM, prone: 'shock', jam: 1, cam: C([2.6, 1.2, 6.3], [2.5, 1.15, 6.5], [0.2, 0.5, 9.0], [0.2, 0.5, 9.0], 38, 34) },
  { i: 21, set: FARM, prone: 'shock', cam: C([0.6, 3.0, 15.5], [0.6, 4.2, 17.5], [0.2, 0.6, -10], [0.2, 0.4, -14], 44, 46), emu: { mode: 'scatter', n: 500, area: [-38, 38, -60, -8], from: [0, 9] } },
];

PARTS.p4 = [
  { i: 0, set: FARM, golden: 1, cam: C([-8.6, 1.7, 6.4], [-8.4, 1.7, 6.9], [-8.4, 1.2, 12], [-8.4, 1.2, 12], 40), cast: [['mer', -8.4, 12.2, { mood: 'sad' }], ['sol', -9.8, 11.8, { mood: 'sad' }], ['sol', -7, 11.9, { mood: 'sad', arms: 'hips' }]], ov: OVL.chapter(4, 'THE ENEMY ADAPTS') },
  { i: 1, set: FARM, also: ['mound'], cam: C([78, 1.4, 8], [77, 1.6, 7], [70, 2.6, -2], [70, 2.8, -2], 40, 34), heroes: () => [{ x: 70, z: -2, base: 2.05, frame: 8, sc: 1.1 }], emu: { mode: 'eat', n: 30, area: [62, 80, -10, 4] }, ov: (lt) => lt > 2.5 ? OVL.ruler()(lt - 2.5) : '' },
  { i: 2, set: FARM, also: ['mound'], cam: C([84, 3, 12], [82, 4, 10], [70, 1, -2], [66, 1, -8], 46), heroes: (lt) => [{ x: 70, z: -2, base: 2.05, frame: lt < 2 ? 8 : 4, sc: 1.1 }],
    emu: { mode: 'scatter', n: 30, area: [62, 80, -10, 4], from: [76, 12], t0: 0 }, castWalk: [-.3, -.6], cast: [['sol', 82, 14, { arms: 'hold' }], ['mer', 84, 15, { arms: 'point' }]] },
  { i: 3, set: 'truck', cam: C([12, 1.5, 6], [11.4, 1.4, 5], [8, 1.5, 0], [8, 1.5, 0], 38), truck: [8, 0, 8, 0], cast: [['mer', 10.4, -.4, { arms: 'thumb', mood: 'happy' }]] },
  { i: 4, set: 'truck', cam: C([30, 2, -16], [60, 2.2, -16], [30, 1, -30], [60, 1, -30], 40), truck: [26, -30, 60, -30], emu: { mode: 'run', n: 25, area: [36, 52, -36, -24], dir: [1, 0], v: 7.5 }, cast: [] },
  { i: 5, set: 'truck', cam: C([40, 2.5, -44], [56, 2.5, -44], [44, 1, -30], [68, 1, -30], 42), truck: [36, -30, 70, -30], emu: { mode: 'run', n: 25, area: [46, 60, -35, -25], dir: [1, 0], v: 9.5 }, ov: OVL.plate('PROBLEM ONE', "The truck couldn't catch them", .2) },
  { i: 6, set: 'truck', shake: 1, cam: C([8, 2.6, 4.5], [8, 2.6, 4.5], [8, 1.7, -6], [8, 1.7, -6], 50), truck: [8, 0, 8, 0], bounce: 1, cast: [['sol', 0, 1.6, { mood: 'shock', arms: 'up' }, 1, 'onTruck']], ov: OVL.plate('PROBLEM TWO', 'Too bumpy to aim, or even to fire', .2) },
  { i: 7, set: FARM, cam: C([1.3, 1.0, 10.4], [1.2, .95, 10.1], [0.4, .05, 8.2], [0.4, .05, 8.2], 36), casPile: 1, dof: V(.4, .05, 8.2), ov: OVL.count(2500, 'ROUNDS FIRED', 1.2) },
  { i: 8, set: FARM, blur: 1, cam: C([20, 12, 20], [21, 12, 21], [-5, 0, -30], [-5, 0, -30], 48), emu: { mode: 'eat', n: 200, area: [-50, 12, -100, -8] }, ov: OVL.big('?', 'EMUS KILLED') },
  { i: 9, set: 'ned', cam: C([36, 1.7, 31], [35, 1.7, 30.3], [33.5, 1.5, 25], [33.5, 1.5, 25], 40), cast: [['f1', 32, 25, { mood: 'stern' }], ['sol', 33.6, 25.3, {}], ['camm', 35.2, 25, { item: 'paper', arms: 'hold' }]] },
  { i: 10, set: 'ned', cam: C([32.6, 1.6, 28.5], [32.4, 1.6, 28], [32, 1.5, 25], [32, 1.5, 25], 34), cast: [['f1', 32, 25, { mood: 'stern', arms: 'point' }]], ov: OVL.big('50', '', .1) },
  { i: 11, set: 'ned', cam: C([34, 1.6, 28.5], [33.9, 1.6, 28], [33.6, 1.5, 25.3], [33.6, 1.5, 25.3], 34), cast: [['sol', 33.6, 25.3, { arms: 'up', mood: 'happy' }]], ov: OVL.big('300?', '', .1) },
  { i: 12, set: 'ned', cam: C([31, 1.7, 29], [31, 1.7, 28.6], [31, 1.6, 25.5], [31, 1.6, 25.5], 36), heroes: () => [{ x: 31, z: 25.5, frame: 8 }], ov: OVL.plate('THE EMUS', 'No comment.', .4) },
  { i: 13, set: FARM, blur: 1, ov: OVL.paper('OFFICIAL REPORT', ['Major G. P. W. Meredith', 'Casualties among our men: none', '“…except for their dignity”'], [.2, .9, 2.6]), cam: C([-5, 1.6, 13], [-5, 1.6, 12.6], [0, .6, 9], [0, .6, 9], 40), prone: 'normal' },
];

PARTS.p5 = [
  { i: 0, set: 'parl', cam: C([60 + 9, Y0 + 4.5, 7], [60 + 6, Y0 + 4, 6.5], [60, Y0 + 1, 0], [60, Y0 + 1, 0], 50), mps: 1, ov: OVL.chapter(5, 'RETREAT... AND ROUND TWO') },
  { i: 1, set: 'parl', cam: C([60 - 1, Y0 + 1.8, 0], [60 - .6, Y0 + 1.8, .2], [60 - 2, Y0 + 1.6, 3.2], [60 - 2, Y0 + 1.6, 3.2], 36), mps: 1, cast: [['james', 58, 3.2, { arms: 'point', item: 'medal', mood: 'stern' }, 1, 'parl']], ov: OVL.plate('ROWLEY JAMES MP', 'House of Representatives', .3) },
  { i: 2, set: 'truck', cam: C([16, 2, 10], [18, 2.4, 14], [8, 1, 0], [8, 1, 14], 42), truck: [8, 0, 8, 12], truckDir: 1, ov: OVL.plate('8 NOVEMBER 1932', 'The troops are withdrawn', .2) },
  { i: 3, set: 'truck', cam: C([8, 1.5, -6], [8, 1.6, -6.5], [8, 1, 20], [8, 1, 30], 40), truck: [8, 16, 8, 26], truckDir: 1, heroes: () => [{ x: 6.6, z: -3, frame: 6 }, { x: 9.2, z: -2.6, frame: 7 }] },
  { i: 4, set: FARM, cam: C([3, 1.3, -6], [2.6, 1.3, -6.6], [0, 1, -11], [0, 1, -11], 38), emu: { mode: 'eat', n: 60, area: [-6, 6, -16, -9] } },
  { i: 5, set: 'ned', mood: 'heat', cam: C([34, 1.6, 30], [33, 1.6, 29.4], [32, 1.4, 25], [32, 1.4, 25], 38), cast: [['f2', 30.5, 25, { mood: 'stern', arms: 'point' }], ['f1', 32, 25.4, { mood: 'stern' }], ['prem', 34, 25, { arms: 'thumb' }]], ov: OVL.plate('SIR JAMES MITCHELL', 'Premier of Western Australia', 2.2) },
  { i: 6, set: 'truck', cam: C([18, 2, 14], [16, 2, 10], [8, 1, 14], [8, 1, 0], 42), truck: [8, 12, 8, 0], ov: OVL.plate('12 NOVEMBER 1932', 'The army goes back', .2) },
  { i: 7, set: FARM, prone: 'normal', fire: 1, cam: C([2.8, 1.3, 6.0], [2.6, 1.2, 6.3], [0.2, 0.5, 9.0], [0.2, 0.5, 9.0], 42, 38) },
  { i: 8, set: FARM, cam: C([1.85, 0.74, 7.25], [1.85, 0.72, 7.45], [1.85, 0.66, 8.85], [1.85, 0.66, 8.85], 34, 31), cu: 1, dof: V(1.85, .66, 8.85) },
  { i: 9, set: FARM, blur: 1, ov: OVL.bars([['Week 1', 40], ['Week 2', 70], ['Week 3', 100], ['Week 4', 100]]), cam: C([20, 12, 20], [21, 12, 21], [-5, 0, -30], [-5, 0, -30], 48), emu: { mode: 'eat', n: 200, area: [-50, 12, -100, -8] } },
  { i: 10, set: FARM, cam: C([-8.6, 1.7, 6.4], [-8.4, 1.8, 6.9], [-8.4, 1.2, 12], [-8.4, 1.2, 12], 40), cast: [['mer', -8.4, 12.2, { arms: 'thumb' }], ['sol', -9.8, 11.8, { arms: 'hold' }], ['sol', -7, 11.9, { arms: 'hold' }]], ov: OVL.plate('10 DECEMBER 1932', 'The war is officially over', .3) },
  { i: 11, set: FARM, blur: 1, ov: (lt) => OVL.big('986', 'EMUS', 0)(lt) + (lt > 3 ? `<div class="big b2" style="opacity:${pop(lt - 3, .25)}">9,860<small>ROUNDS</small></div>` : ''), cam: C([-5, 1.6, 13], [-5, 1.6, 12.6], [0, .6, 9], [0, .6, 9], 40), prone: 'normal' },
  { i: 12, set: FARM, blur: 1, ov: OVL.big('9,860 ÷ 986 = 10', 'BULLETS PER EMU'), cam: C([-5, 1.6, 12.6], [-5, 1.6, 12.4], [0, .6, 9], [0, .6, 9], 40), prone: 'normal' },
  { i: 13, set: FARM, blur: 1, ov: both(OVL.big('+2,500?', 'DIED LATER OF WOUNDS'), OVL.stampOnly('VERY GENEROUS', 3.2)), cam: C([20, 12, 20], [21, 12, 21], [-5, 0, -30], [-5, 0, -30], 48), emu: { mode: 'eat', n: 300, area: [-50, 12, -100, -8] } },
  { i: 14, set: FARM, cam: C([0, 1.5, 4.6], [.3, 1.5, 4.9], [.4, 1.3, 8], [.4, 1.3, 8], 40), cast: [['mer', -.6, 8, { mood: 'happy', look: 1 }]], heroes: () => [{ x: 1.4, z: 7.6, frame: 4 }] },
  { i: 15, set: FARM, blur: 1, ov: OVL.quote('If we had a military division with the bullet-carrying capacity of these birds, it would face any army in the world.', 'Major G. P. W. Meredith'), cam: C([2, .5, 1], [2, .5, .6], [1, 2, -4], [1, 2, -4], 40), heroes: () => [{ x: 1, z: -4, frame: 4, sc: 1.15 }] },
  { i: 16, set: FARM, cam: C([1.8, .35, -1.4], [1.7, .35, -1.8], [1, 2.1, -4], [1, 2.1, -4], 40, 34), heroes: () => [{ x: 1, z: -4, frame: 8, sc: 1.2 }], ov: OVL.quote('They can face machine guns with the invulnerability of tanks.', 'Major G. P. W. Meredith') },
  { i: 17, set: 'office', cam: C([0, Y0 + 1.7, 1.6], [0, Y0 + 1.7, 1.2], [0, Y0 + 1.5, -1.5], [0, Y0 + 1.5, -1.5], 38), cast: [['sci', 0, -1.5, { arms: 'point' }]], ov: (lt) => lt < 3.2 ? OVL.plate('DOMINIC SERVENTY', 'Ornithologist', .2)(lt) : OVL.quote('The Emu command had evidently ordered guerrilla tactics.', 'Dominic Serventy')(lt - 3.2) },
];

PARTS.p6 = [
  { i: 0, set: FARM, blur: 1, ov: both(OVL.chapter(6, 'WHO WON?'), (lt) => lt > 2.9 ? OVL.score('?', '?')(lt - 2.9) : ''), cam: C([20, 12, 20], [21, 12, 21], [-5, 0, -30], [-5, 0, -30], 48), emu: { mode: 'eat', n: 300, area: [-50, 12, -100, -8] } },
  { i: 1, set: 'office', blur: 1, ov: OVL.letters(['1934'], [0], 99), cam: C([0, Y0 + 1.7, 3.8], [0, Y0 + 1.7, 3.6], [0, Y0 + 1.5, -2.6], [0, Y0 + 1.5, -2.6], 44) },
  { i: 2, set: 'office', blur: 1, ov: OVL.letters(['1934', '1943'], [-1, 0], 99), cam: C([0, Y0 + 1.7, 3.6], [0, Y0 + 1.7, 3.5], [0, Y0 + 1.5, -2.6], [0, Y0 + 1.5, -2.6], 44) },
  { i: 3, set: 'office', blur: 1, ov: OVL.letters(['1934', '1943', '1948'], [-1, -1, 0], 99), cam: C([0, Y0 + 1.7, 3.5], [0, Y0 + 1.7, 3.4], [0, Y0 + 1.5, -2.6], [0, Y0 + 1.5, -2.6], 44) },
  { i: 4, set: 'office', blur: 1, ov: OVL.letters(['1934', '1943', '1948'], [-1, -1, -1], .2), cam: C([0, Y0 + 1.7, 3.4], [0, Y0 + 1.7, 3.3], [0, Y0 + 1.5, -2.6], [0, Y0 + 1.5, -2.6], 44) },
  { i: 5, set: 'ned', also: ['coins'], cam: C([42.5, 1.6, 27.5], [42, 1.6, 27], [40.5, 1.2, 24], [40.5, 1.2, 24], 38), cast: [['off', 39.4, 24.3, { arms: 'hold', item: 'paper' }], ['f1', 41.7, 24.4, { mood: 'happy', arms: 'up' }]] },
  { i: 6, set: 'ned', also: ['coins'], blur: 1, ov: OVL.count(57034, 'BOUNTIES · SIX MONTHS OF 1934', 2.4), cam: C([42, 1.6, 27], [41.8, 1.6, 26.6], [40.5, 1.2, 24], [40.5, 1.2, 24], 38) },
  { i: 7, set: 'ned', blur: 1, ov: OVL.bars([['The army, with machine guns', 986], ['Farmers, with bounties', 57034]], 1.8), cam: C([42, 1.6, 27], [41.8, 1.6, 26.6], [40.5, 1.2, 24], [40.5, 1.2, 24], 38) },
  { i: 8, set: 'ned', also: ['fence2'], cam: C([60, 2.2, 42], [72, 2.2, 42], [60, 1, 34], [72, 1, 34], 44), cast: [['f1', 58, 35, { arms: 'hold' }], ['f2', 63, 35.3, { arms: 'hold' }], ned(70, 35, { mood: 'happy', arms: 'thumb' })] },
  { i: 9, set: FARM, cam: C([58, .5, 22], [58.4, .45, 21.2], [60, 1.9, 18], [60, 1.9, 18], 38, 30), heroes: () => [{ x: 60, z: 18, frame: 8, sc: 1.1 }] },
  { i: 10, set: FARM, cam: C([60, 6, 30], [58, 7, 28], [40, 0, 0], [40, 0, 0], 46), emu: { mode: 'graze', n: 60, area: [30, 60, -10, 15] } },
  { i: 11, set: FARM, cam: C([20, 3, 12], [16, 3, 10], [0, 1, -20], [-4, 1, -20], 46), emu: { mode: 'walk', n: 80, area: [-30, 10, -60, -15], dir: [-.4, .1], v: 1 } },
  { i: 12, set: 'ned', cam: C([36, 1.5, 30], [35.6, 1.5, 29.4], [34, 1.5, 25.5], [34, 1.5, 25.5], 36), cast: [ned(33.4, 25.5, { mood: 'happy' })], heroes: () => [{ x: 34.6, z: 25.5, frame: 4 }] },
  { i: 13, set: FARM, blur: 1, ov: OVL.img(ARMSIMG, 760, .1), cam: C([20, 12, 20], [21, 12, 21], [-5, 0, -30], [-5, 0, -30], 48), emu: { mode: 'eat', n: 300, area: [-50, 12, -100, -8] } },
  { i: 14, set: FARM, blur: 1, ov: (lt) => lt < 3.6 ? OVL.img(ARMSIMG, 760)(lt + 1) : OVL.score('0', '1')(lt - 3.6), cam: C([21, 12, 21], [22, 12, 22], [-5, 0, -30], [-5, 0, -30], 48), emu: { mode: 'eat', n: 300, area: [-50, 12, -100, -8] } },
  { i: 15, set: 'ned', golden: 1, cam: C([36, 1.6, 30], [35, 1.6, 29.4], [33.6, 1.5, 25], [33.6, 1.5, 25], 38), cast: [ned(33.6, 25, { mood: 'happy', arms: 'thumb' })] },
  { i: 16, set: 'ned', also: ['fence2'], golden: 1, cam: C([75, 1.6, 39], [74, 1.6, 38.4], [72, 1.5, 34.6], [72, 1.5, 34.6], 38), cast: [ned(72, 34.8, { mood: 'happy', arms: 'hips' })] },
  { i: 17, set: 'ned', also: ['fence2'], golden: 1, cam: C([80, 2, 41], [84, 2, 41], [80, 1, 30], [84, 1, 30], 44), emu: { mode: 'walk', n: 12, area: [72, 86, 28, 32], dir: [1, 0], v: .9 } },
  { i: 18, set: FARM, golden: 1, cam: C([62, 1.6, 12], [62, 2.2, 13], [80, 1.5, -8], [80, 2, -8], 40), heroes: (lt) => [{ x: 66 + lt * 1.1, z: 8 - lt * 1.4, dx: .6, dz: -.8, moving: true }], end: 1 },
];

// thumbnail still (?p=thumb&v=N): render(0.5) then screenshot
const TV = +(new URLSearchParams(location.search).get('v') || 1);
const THUMBS = {
  1: { i: 0, set: FARM, prone: 'shock', cam: C([-1.2, 1.0, 12.6], [-1.2, 1.0, 12.6], [1.2, 1.5, 5], [1.2, 1.5, 5], 44), heroes: () => [{ x: 2.0, z: 7.2, frame: 8, sc: 1.25 }], emu: { mode: 'stand', n: 260, area: [-34, 34, -70, -6] } },
  2: { i: 0, set: FARM, prone: 'shock', cam: C([2.6, .55, 10.6], [2.6, .55, 10.6], [1.4, 1.6, 6.8], [1.4, 1.6, 6.8], 46), heroes: () => [{ x: 1.4, z: 7.0, frame: 8, sc: 1.2 }], emu: { mode: 'stand', n: 260, area: [-34, 34, -70, -6] } },
  3: { i: 0, set: FARM, prone: 'shock', golden: 1, cam: C([-1.6, .95, 12.8], [-1.6, .95, 12.8], [.6, 1.6, 5], [.6, 1.6, 5], 44), heroes: () => [{ x: 2.35, z: 8.0, frame: 8, sc: 1.55 }], emu: { mode: 'stand', n: 320, area: [-34, 34, -70, -6] },
    ov: () => `<div style="position:absolute;left:70px;top:70px;width:900px;line-height:.92;font-size:210px;color:#fff4d8;-webkit-text-stroke:16px #241726;paint-order:stroke fill;text-shadow:0 14px 0 #241726">EMUS<br><span style="color:#ffcf4a">WON?</span></div>
      <div style="position:absolute;left:84px;top:520px;background:#c0392b;color:#fff4d8;border:8px solid #241726;border-radius:18px;padding:10px 34px;font-size:70px;transform:rotate(-4deg);box-shadow:0 10px 0 #241726">AUSTRALIA 1932</div>` },
  4: { i: 0, set: FARM, prone: 'shock', golden: 1, cam: C([-1.6, .95, 12.8], [-1.6, .95, 12.8], [.6, 1.6, 5], [.6, 1.6, 5], 44), heroes: () => [{ x: 2.5, z: 8.4, frame: 8, sc: 1.8 }], emu: { mode: 'stand', n: 320, area: [-34, 34, -70, -6] },
    ov: () => `<div style="position:absolute;inset:0;background:linear-gradient(90deg,rgba(36,23,38,.45),rgba(36,23,38,0) 55%)"></div><div style="position:absolute;left:70px;top:70px;width:900px;line-height:.92;font-size:210px;color:#fff4d8;-webkit-text-stroke:16px #241726;paint-order:stroke fill;text-shadow:0 14px 0 #241726">EMUS<br><span style="color:#ffcf4a">WON?</span></div>
      <div style="position:absolute;left:84px;top:520px;background:#c0392b;color:#fff4d8;border:8px solid #241726;border-radius:18px;padding:10px 34px;font-size:70px;transform:rotate(-4deg);box-shadow:0 10px 0 #241726">AUSTRALIA 1932</div>` },
  5: { i: 0, set: FARM, cam: C([1, 1.95, -1.5], [1, 1.95, -1.5], [1, 1.95, -4], [1, 1.95, -4], 30), heroes: () => [{ x: 1, z: -4, frame: 4, sc: 1.2 }] },
  6: { i: 0, set: FARM, golden: 1, cam: C([14, 2.4, 14], [14, 2.4, 14], [4, 1.6, -12], [4, 1.6, -12], 50), emu: { mode: 'graze', n: 160, area: [-26, 26, -40, -6] },
    ov: () => `<div style="position:absolute;left:0;right:0;top:458px;text-align:center"><div style="font-size:86px;line-height:1;color:#fff4d8;-webkit-text-stroke:8px #241726;paint-order:stroke fill;text-shadow:0 8px 0 #241726">TINY TOWN TALES</div>
      <div style="display:inline-block;margin-top:16px;background:#fff4d8;border:5px solid #241726;border-radius:12px;padding:4px 24px;font-size:32px;box-shadow:0 8px 0 #241726">Big true stories, told small</div></div>` },
};
PARTS.thumb = [THUMBS[TV]];

// ================================================================ build shot timeline for this part
// shots that stand people at z 24-26 put them against the farmhouse front: move those shots 3.5 m out into the yard
for (const s of PARTS[P]) {
  const hz = s.heroes ? (s.heroes(0, 0)[0] || {}).z : null;
  if (s.set === 'ned' && !(s.also || []).length && ((s.cast || []).some(c => c[2] > 24 && c[2] < 26.5) || (hz > 24 && hz < 26.5))) {
    s.cam = s.cam.map((v, k) => k < 4 ? V(v.x, v.y, v.z + 3.5) : v); s.cast = (s.cast || []).map(c => [c[0], c[1], c[2] + 3.5, ...c.slice(3)]);
    if (s.heroes) { const h = s.heroes; s.heroes = (a, b) => h(a, b).map(e => ({ ...e, z: e.z + 3.5 })); } } }
const SH = PARTS[P].map((s, k, A) => { const a = k ? S(s.i) : 0; return { ...s, a, b: k + 1 < A.length ? S(A[k + 1].i) : END, emu: s.emu ? { ...s.emu, _a: a } : null }; });
const titleOv = document.getElementById('ov');
const camCanvas = renderer.domElement;
const baseFog = scene.fog.color.clone();

window.render = (t) => {
  uTime.value = t; const fr = Math.round(t * FPS);
  const sh = SH.find(s => t >= s.a && t < s.b) || SH[SH.length - 1], lt = t - sh.a, u = smooth(lt / Math.max(.5, sh.b - sh.a));
  // sets
  for (const [k, g] of Object.entries(SETS)) g.visible = k === sh.set || (sh.also || []).includes(k) || (k === 'ned' && sh.set === FARM);
  NEDW.scale.y = sh.grow ? lerp(sh.grow[0], sh.grow[1], smooth(lt / 1.6)) || .001 : 1;
  // camera
  const [p0, p1, l0, l1, f0, f1] = sh.cam; const pos = p0.clone().lerp(p1, u), look = l0.clone().lerp(l1, u);
  let kick = 0; if (sh.fire && fr % 2 && lt > .3) kick = .012 * (fr % 4 ? 1 : -1); if (sh.shake) kick = Math.sin(t * 40) * .05 + Math.sin(t * 23) * .04; if (sh.jam && lt > .2 && lt < .45) kick = (fr % 2 ? 1 : -1) * .05;
  pos.y += kick; look.y += kick * .6;
  if (sh.truck && !sh.shake) { /* camera follows absolute coords */ }
  camera.position.copy(pos); camera.lookAt(look); camera.fov = lerp(f0, f1, u); camera.updateProjectionMatrix();
  aimSun(clamp(look.x, -200, 200), clamp(look.z, -200, 200));
  const fwd = new THREE.Vector3(); camera.getWorldDirection(fwd); fwd.y = 0; fwd.normalize(); const right = V(-fwd.z, 0, fwd.x);
  const face = (m) => m.rotation.set(0, Math.atan2(camera.position.x - m.position.x, camera.position.z - m.position.z), 0);
  // truck motion
  if (sh.truck) { const [x0, z0, x1, z1] = sh.truck; const tu = smooth(lt / Math.max(1, sh.b - sh.a)); truckBody.position.set(lerp(x0, x1, tu), sh.bounce ? Math.abs(Math.sin(t * 9)) * .12 : 0, lerp(z0, z1, tu));
    truckBody.rotation.set(sh.bounce ? Math.sin(t * 13) * .05 : 0, sh.truckDir ? Math.PI : x1 !== x0 ? -Math.PI / 2 : 0, sh.bounce ? Math.sin(t * 11) * .04 : 0); }
  // prone soldiers at the dam
  for (const s of PRONE) { s.m.visible = !!sh.prone && sh.set === FARM && !sh.cu; if (s.m.visible) { setMap(s.m, s.tx[sh.prone === 'shock' ? 'shock' : ((fr + s.phase) % 97) < 4 ? 'blink' : 'normal']); face(s.m); s.m.scale.x = right.dot(V(0, 0, -1)) > 0 ? -1 : 1; } }
  cuCard.visible = !!sh.cu; if (sh.cu) { face(cuCard); setMap(cuCard, Wd.CU.grim); }
  // cast cards
  POOL.forEach(m => m.visible = false); let pi = 0;
  for (const c of (sh.cast || [])) { const [k, x, z, o = {}, sc = 1, where] = c; const m = POOL[pi++]; const tx = tex(k, o); setMap(m, tx);
    const h = 1.9 * sc, w = h * 400 / 900; m.scale.set(w, h, 1); let px = x, pz = z, py = h / 2;
    if (sh.castWalk) { px += sh.castWalk[0] * lt; pz += sh.castWalk[1] * lt; } if (sh.walk) { px += sh.walk[0] * lt; pz += sh.walk[1] * lt; py += Math.abs(Math.sin(t * 7 + x)) * .04; }
    if (where === 'onTruck') { const b = truckBody.position; px += b.x; pz += b.z; py += 1.0 + b.y + Math.abs(Math.sin(t * 9 + 1)) * .25; }
    if (where === 'parl' || sh.set === 'office' || sh.set === 'parl') py += Y0;
    m.position.set(px, py, pz); face(m); m.visible = true; }
  // MPs on the benches, rabbits
  if (sh.mps) for (let s of [-1, 1]) for (let r = 0; r < 3; r++) for (let k = 0; k < 6 && pi < POOL.length; k++) { if (s === 1 && r === 0 && k === 2) continue; const m = POOL[pi++];
    setMap(m, tex('mp', { mood: ['stern', 'normal', 'happy'][(k + r) % 3], tie: ['#2e5aa8', '#8a2b2b', '#2e7d4f'][k % 3] })); m.scale.set(.84, 1.9, 1); m.position.set(60 - 6 + k * 2.3, Y0 + .7 + r * .3, s * (3.2 + r * 1.2)); face(m); m.visible = true; }
  if (sh.rabbits) for (let k = 0; k < sh.rabbits && pi < POOL.length; k++) { const m = POOL[pi++]; setMap(m, RAB[Math.floor(t * 6 + k) % 2]); m.scale.set(.5, .5, 1);
    const tt = (lt * 1.3 + k * .6) % 4; m.position.set(-.8 + (k % 3) * .7, .25 + Math.abs(Math.sin(t * 8 + k)) * .2, -9 + tt * 1.6); face(m); m.scale.x = right.dot(V(0, 0, 1)) > 0 ? -.5 : .5; m.visible = true; }
  // signs
  if (!SETS._sign) { SETS._sign = plane(signTex('GROW MORE WHEAT!'), 3.4, .85); scene.add(SETS._sign); } SETS._sign.visible = !!sh.sign; if (sh.sign) { SETS._sign.position.set(sh.sign[1], sh.sign[2], sh.sign[3]); face(SETS._sign); }
  // emus
  drawEmus(sh, t, fwd, right);
  // firing: muzzle flash + dust puffs + casings, jam
  flash.visible = !!sh.fire && fr % 3 !== 2 && lt > .3 && !(sh.fire < 1 && lt < (sh.b - sh.a) * .6);
  if (flash.visible) { flash.position.copy(MUZZLE); face(flash); flash.rotation.z = hsh(fr) * 6.28; flash.scale.setScalar(.7 + hsh(fr + 7) * .6); }
  PUFF.forEach((p, k) => { const a = lt - .4 - k * .11; p.m.visible = !!sh.puffs && a > 0 && a < .9; if (p.m.visible) { const z = lerp(sh.puffs[0], sh.puffs[1], hsh(k)); p.m.position.set(-8 + hsh(k + 3) * 16, .25 + a * .6, z); face(p.m); p.m.scale.setScalar(.4 + smooth(a / .5) * 1.1); p.m.material.opacity = 1 - smooth((a - .35) / .55); } });
  CAS.forEach((c, k) => { c.c.visible = !!sh.casPile; if (sh.casPile) { c.c.position.set(.4 + (hsh(k) - .5) * .7, .03 + (k % 3) * .012, 8.2 + (hsh(k + 9) - .5) * .5); c.c.rotation.set(Math.PI / 2, hsh(k) * 6, 0); } });
  // rain
  RAIN.visible = !!sh.rain; if (sh.rain) { for (let i = 0; i < RN.length; i++) { const [x, y0, z] = RN[i]; const y = ((y0 - t * 14) % 14 + 14) % 14; tmpM.makeTranslation(camera.position.x + x, y, camera.position.z + z - 12); RAIN.setMatrixAt(i, tmpM); } RAIN.instanceMatrix.needsUpdate = true; }
  windWheel.rotation.z = -t * 1.6;
  for (const b of birds) { const a = b.ph + t * b.sp; b.m.position.set(b.c.x + Math.cos(a) * b.r, b.h, b.c.z + Math.sin(a) * b.r); face(b.m); b.m.material.map = birdTx[Math.floor(t * 5 + b.ph * 3) % 2]; b.m.visible = sh.set === FARM; }
  // mood: CSS filters on the 3D canvas
  const mood = sh.mood === 'grey' ? 'grayscale(.75) brightness(.85) contrast(1.05)' : sh.mood === 'rain' ? 'saturate(.45) brightness(.78) hue-rotate(-8deg)' : sh.mood === 'heat' ? 'saturate(1.25) sepia(.25) brightness(1.06)' : sh.golden ? 'sepia(.22) saturate(1.15)' : '';
  camCanvas.style.filter = (mood + (sh.blur ? ' blur(5px) brightness(.72)' : '') + (sh.film ? ' sepia(.9) contrast(1.1)' : '')).trim() || 'none';
  // depth of field
  bokeh.enabled = !!sh.dof || !!sh.cu; if (bokeh.enabled) { const tg = sh.dof || V(1.85, .66, 8.85); bokeh.uniforms.focus.value = camera.position.distanceTo(tg); bokeh.uniforms.aperture.value = .006; bokeh.uniforms.maxblur.value = .011; }
  // overlays
  let html = sh.ov ? sh.ov(lt, t) : '';
  if (sh.bino) html += OVL.bino()(lt); if (sh.film) html += `<div class="film"></div>`;
  if (sh.end) { const a = pop(lt - 2.2, .5); html += `<div class="endc" style="opacity:${a}"><div class="k">TINY TOWN TALES</div><div class="t">THE GREAT EMU WAR</div></div>`; }
  titleOv.innerHTML = html;
  grade.uniforms.uFade.value = (P === 'p6' ? smooth((t - (END - .8)) / .8) : 0);
  composer.render();
  return renderer.getContext().getParameter(renderer.getContext().RENDERER);
};
window.END = END; window.__dbg = { THREE, scene, camera };
window.ready = true;
