// Tiny Town Tales EP03 "The Piggy Bank Problem": the Tiny Town square world (sky, plaza, giant pig, shops, props).
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { birdTex, INK } from '../emu/draw.js';

const W = 1920, H = 1080;
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.prepend(renderer.domElement);
let seed = 23; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (u) => { u = clamp(u, 0, 1); return u * u * u * (u * (u * 6 - 15) + 10); };
const lerp = (a, b, u) => a + (b - a) * u;
const V = (x, y, z) => new THREE.Vector3(x, y, z);

const scene = new THREE.Scene();
const HORIZON = new THREE.Color('#f6dcb8');
scene.fog = new THREE.Fog(HORIZON, 70, 300);
const camera = new THREE.PerspectiveCamera(40, W / H, 0.1, 1500);
const ramp = new THREE.DataTexture(new Uint8Array([110, 110, 110, 255, 190, 190, 190, 255, 255, 255, 255, 255]), 3, 1);
ramp.minFilter = ramp.magFilter = THREE.NearestFilter; ramp.needsUpdate = true;
const toon = (c, o = {}) => new THREE.MeshToonMaterial({ color: c, gradientMap: ramp, ...o });
const INKMAT = new THREE.MeshBasicMaterial({ color: 0x241726, side: THREE.BackSide });
function inked(geo, mat, s = 1.035, shadow = true) {
  const g = new THREE.Group(), m = new THREE.Mesh(geo, mat), o = new THREE.Mesh(geo, INKMAT);
  m.castShadow = shadow; m.receiveShadow = true; o.scale.setScalar(s); g.add(m, o); return g;
}
const canvasTex = (cv) => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
const add = (g, geo, mat, x, y, z, s = 1.04, rot) => { const m = inked(geo, mat, s); m.position.set(x, y, z); if (rot) m.rotation.set(...rot); g.add(m); return m; };

// ---------------- sky (fresh morning), light
const SUN = V(0.55, 0.42, 0.72).normalize();
scene.add(new THREE.Mesh(new THREE.SphereGeometry(500, 32, 16), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { uSun: { value: SUN } },
  vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `varying vec3 p;uniform vec3 uSun;void main(){float h=clamp(p.y,0.,1.);
    vec3 c=mix(vec3(1.,.88,.7),vec3(.25,.55,.92),pow(h,.45));float s=max(dot(normalize(p),uSun),0.);
    c+=vec3(1.,.8,.5)*pow(s,20.)*.5+vec3(1.,.97,.85)*smoothstep(.9985,.9992,s);gl_FragColor=vec4(c,1.);}`
})));
scene.add(new THREE.HemisphereLight(0xd6e6ff, 0x7a6a4a, 1.1));
const sun = new THREE.DirectionalLight(0xffe2b8, 2.5);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.02;
Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 180 });
scene.add(sun, sun.target);
function aimSun(cx, cz) { sun.target.position.set(cx, 0, cz); sun.position.copy(SUN).multiplyScalar(80).add(sun.target.position); sun.target.updateMatrixWorld(); }

// ---------------- ground: painted grass, cobbled plaza, ring road
const tex2 = (w, h, f) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; f(cv.getContext('2d'), w, h); return canvasTex(cv); };
const grassT = tex2(512, 512, (x) => { x.fillStyle = '#7fae4e'; x.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 320; i++) { x.fillStyle = ['#8dbb58', '#6f9a3c', '#9cc664', '#77a446'][i % 4]; x.globalAlpha = .45; x.beginPath(); x.ellipse(rnd() * 512, rnd() * 512, 6 + rnd() * 30, 4 + rnd() * 14, rnd() * 3, 0, 7); x.fill(); }
  x.globalAlpha = .5; x.strokeStyle = '#5a8030'; x.lineWidth = 2; for (let i = 0; i < 160; i++) { const px = rnd() * 512, py = rnd() * 512; x.beginPath(); x.moveTo(px, py); x.lineTo(px + 2, py - 7); x.stroke(); } });
grassT.wrapS = grassT.wrapT = THREE.RepeatWrapping; grassT.repeat.set(50, 50);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(700, 700), toon(0xffffff, { map: grassT })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
const cobT = tex2(512, 512, (x) => { x.fillStyle = '#d9c3a0'; x.fillRect(0, 0, 512, 512);
  for (let r = 0; r < 16; r++) for (let c = 0; c < 16; c++) { const ox = (r % 2) * 16; x.fillStyle = ['#e6d2ae', '#cdb38c', '#dcc59e', '#c9ad86'][(r * 7 + c * 3) % 4]; x.strokeStyle = '#8a6e52'; x.lineWidth = 3;
    x.beginPath(); x.roundRect(c * 32 + ox + 2, r * 32 + 2, 28, 28, 7); x.fill(); x.stroke(); } });
cobT.wrapS = cobT.wrapT = THREE.RepeatWrapping; cobT.repeat.set(9, 9);
const plaza = new THREE.Mesh(new THREE.CircleGeometry(15, 64), toon(0xffffff, { map: cobT })); plaza.rotation.x = -Math.PI / 2; plaza.position.y = 0.02; plaza.receiveShadow = true; scene.add(plaza);
const road = new THREE.Mesh(new THREE.RingGeometry(15, 20, 72), toon(0x6f6a70)); road.rotation.x = -Math.PI / 2; road.position.y = 0.025; road.receiveShadow = true; scene.add(road);
for (let i = 0; i < 36; i++) { const a = i / 36 * Math.PI * 2; const d = new THREE.Mesh(new THREE.PlaneGeometry(1.4, .22), new THREE.MeshBasicMaterial({ color: 0xfff4d8 })); d.rotation.set(-Math.PI / 2, 0, -a); d.position.set(Math.cos(a) * 17.5, .04, Math.sin(a) * 17.5); scene.add(d); }
{ const curb = inked(new THREE.TorusGeometry(15, .14, 6, 72), toon(0xe8dcc6), 1.02, false); curb.rotation.x = -Math.PI / 2; curb.position.y = .06; scene.add(curb); }

// ---------------- the giant pig (piggy bank) on a plinth, facing +z
const PIG = new THREE.Group(); scene.add(PIG);
const PIGBODY = new THREE.Group(); PIG.add(PIGBODY);
const pink = toon(0xf4a3b4), pink2 = toon(0xe7849b), plinthM = toon(0xe8dcc6);
add(PIG, new THREE.CylinderGeometry(3.4, 3.7, 1.1, 32), plinthM, 0, .55, 0, 1.02);
add(PIG, new THREE.CylinderGeometry(3.9, 4.1, .3, 32), toon(0xcdb998), 0, .15, 0, 1.02);
{ const P = PIGBODY; P.position.y = 1.1;
  const body = add(P, new THREE.SphereGeometry(1, 40, 28), pink, 0, 2.15, 0, 1.025); body.scale.set(2.25, 1.75, 2.75);
  const snout = add(P, new THREE.CylinderGeometry(.75, .8, .7, 28), pink2, 0, 2.35, 2.75, 1.05, [Math.PI / 2, 0, 0]);
  for (const d of [-1, 1]) { const n = new THREE.Mesh(new THREE.CircleGeometry(.17, 16), new THREE.MeshBasicMaterial({ color: 0x7a2c40 })); n.position.set(d * .26, 2.35, 3.11); P.add(n);
    const eye = add(P, new THREE.SphereGeometry(.28, 16, 12), toon(0xffffff), d * .95, 3.05, 2.15, 1.08); const pu = new THREE.Mesh(new THREE.SphereGeometry(.14, 12, 8), new THREE.MeshBasicMaterial({ color: 0x241726 })); pu.position.set(d * .97, 3.05, 2.4); P.add(pu);
    const ear = add(P, new THREE.ConeGeometry(.55, 1.0, 4), pink2, d * 1.15, 3.85, 1.0, 1.06, [-.35, 0, d * .35]);
    const cheek = new THREE.Mesh(new THREE.CircleGeometry(.3, 16), new THREE.MeshBasicMaterial({ color: 0xff7f98, transparent: true, opacity: .55 })); cheek.position.set(d * 1.45, 2.4, 2.05); cheek.rotation.y = d * .6; P.add(cheek);
    for (const z of [-1.5, 1.4]) add(P, new THREE.CylinderGeometry(.42, .5, 1.1, 16), pink2, d * 1.25, .45, z, 1.05); }
  const tail = add(P, new THREE.TorusGeometry(.32, .09, 8, 20, Math.PI * 1.6), pink2, 0, 2.6, -2.8, 1.12, [0, Math.PI / 2, 0]);
  const slot = new THREE.Mesh(new THREE.BoxGeometry(.32, .1, 1.5), new THREE.MeshBasicMaterial({ color: 0x241726 })); slot.position.set(0, 3.9, -.1); P.add(slot);
  // hatch on the right flank (+x) where the envelopes come out
  const hatch = add(P, new THREE.BoxGeometry(.12, 1.0, 1.3), toon(0xd8b04a), 2.2, 1.85, .2, 1.06); hatch.rotation.z = -.12;
  const knob = add(P, new THREE.SphereGeometry(.08, 8, 6), toon(0x8a6a2a), 2.32, 1.85, .7, 1.1);
  // a little brass plaque on the plinth
  const pl = document.createElement('canvas'); pl.width = 512; pl.height = 128; { const x = pl.getContext('2d'); x.fillStyle = '#d8b04a'; x.fillRect(0, 0, 512, 128); x.strokeStyle = INK; x.lineWidth = 10; x.strokeRect(5, 5, 502, 118);
    x.fillStyle = INK; x.font = '900 54px "Arial Black", Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('THE TOWN PIG', 256, 68); }
  const plq = new THREE.Mesh(new THREE.PlaneGeometry(2.4, .6), new THREE.MeshBasicMaterial({ map: canvasTex(pl) })); plq.position.set(0, .6, 3.62); PIG.add(plq); }
const PIG_SLOT = V(0, 1.1 + 3.95, -.1), PIG_HATCH = V(2.5, 1.1 + 1.8, .2);

// ---------------- buildings around the square
const SIGNS = {};
function signTex(txt, w = 1024, h = 256, bg = '#fff4d8', fg = '#241726', font = 130) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const x = cv.getContext('2d');
  x.fillStyle = bg; x.fillRect(0, 0, w, h); x.strokeStyle = fg; x.lineWidth = 16; x.strokeRect(8, 8, w - 16, h - 16);
  x.fillStyle = fg; x.font = `900 ${font}px "Arial Black", Arial`; while (x.measureText(txt).width > w - 90 && font > 20) { font -= 4; x.font = `900 ${font}px "Arial Black", Arial`; }
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, w / 2, h / 2 + 6); return canvasTex(cv); }
const awningT = (c1, c2) => tex2(256, 64, (x) => { for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? c2 : c1; x.fillRect(i * 32, 0, 32, 64); } x.fillStyle = INK; x.fillRect(0, 58, 256, 6); });
function shop(name, x, z, ry, o) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = Math.atan2(-x, -z); scene.add(g);
  const w = o.w || 7, h = o.h || 5, d = 5;
  add(g, new THREE.BoxGeometry(w, h, d), toon(o.wall), 0, h / 2, 0, 1.015);
  // roof: gable prism
  const roof = add(g, new THREE.CylinderGeometry(.01, w * .62, 2.2, 4, 1), toon(o.roof), 0, h + 1.1, 0, 1.02); roof.rotation.y = Math.PI / 4; roof.scale.set(1, 1, d / w * 1.25);
  if (o.chim) add(g, new THREE.BoxGeometry(.6, 1.6, .6), toon(0xa0523a), w * .25, h + 1.4, -.6, 1.05);
  // door + windows on the front (+z local)
  add(g, new THREE.BoxGeometry(1.2, 2.2, .12), toon(o.door || 0x6b4a2b), 0, 1.1, d / 2 + .02, 1.05);
  for (const wx of [-w * .3, w * .3]) { add(g, new THREE.BoxGeometry(1.5, 1.3, .12), toon(0x9fd0e6), wx, 1.6, d / 2 + .02, 1.06);
    add(g, new THREE.BoxGeometry(1.7, .14, .3), toon(0xfff4d8), wx, .9, d / 2 + .12, 1.05); }
  for (let k = 0; k < (h > 6 ? 3 : 2); k++) for (const wx of [-w * .3, 0, w * .3]) add(g, new THREE.BoxGeometry(1, 1, .1), toon(0x9fd0e6), wx, 3.8 + k * 1.8, d / 2 + .02, 1.06);
  // awning + sign
  const aw = new THREE.Mesh(new THREE.PlaneGeometry(w * .9, 1.2), new THREE.MeshLambertMaterial({ map: awningT(o.aw1, o.aw2), side: THREE.DoubleSide })); aw.position.set(0, 2.75, d / 2 + .55); aw.rotation.x = -1.0; g.add(aw);
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(w * .7, w * .7 / 4), new THREE.MeshBasicMaterial({ map: signTex(name, 1024, 256, o.signBg || '#fff4d8') })); sg.position.set(0, h - .6, d / 2 + .08); g.add(sg);
  SIGNS[name] = g; return g;
}
const BAKERY = shop('BAKERY', -14, -19.5, 0, { wall: 0xf2d6a2, roof: 0xc0392b, aw1: '#c0392b', aw2: '#fff4d8', chim: 1 });
const ICE = shop('ICE CREAM', 14, -19.5, 0, { wall: 0xf7c6d4, roof: 0x3b6ea8, aw1: '#7ec8d8', aw2: '#fff4d8' });
const BANK = shop('BANK', -24.5, 2, 0, { wall: 0xd8d4cc, roof: 0x5a6a7a, aw1: '#2e8a7a', aw2: '#fff4d8', w: 8, h: 6 });
const POST = shop('POST OFFICE', 24.5, 2, 0, { wall: 0xbfd8e8, roof: 0x7a4a6a, aw1: '#3b6ea8', aw2: '#fff4d8' });
// town hall with a clock tower (north side)
const HALL = new THREE.Group(); HALL.position.set(0, 0, -24); scene.add(HALL);
{ const g = HALL; add(g, new THREE.BoxGeometry(12, 7, 6), toon(0xe8dcc6), 0, 3.5, 0, 1.012);
  for (let k = 0; k < 6; k++) add(g, new THREE.CylinderGeometry(.35, .35, 5.5, 12), toon(0xfff4d8), -5 + k * 2, 2.75, 3.4, 1.05);
  add(g, new THREE.BoxGeometry(12.6, .5, 1.6), toon(0xfff4d8), 0, 5.75, 3.4, 1.03);
  const ped = add(g, new THREE.CylinderGeometry(.01, 7, 2, 3, 1), toon(0xc9b994), 0, 8, 1, 1.02); ped.rotation.set(Math.PI / 2, 0, Math.PI / 2); ped.scale.set(1, 1, .35);
  add(g, new THREE.BoxGeometry(3, 8, 3), toon(0xe0d2b8), 0, 11, -1, 1.02);
  add(g, new THREE.ConeGeometry(2.4, 3, 4), toon(0x2e8a7a), 0, 16.5, -1, 1.03, [0, Math.PI / 4, 0]);
  const cf = new THREE.Mesh(new THREE.CircleGeometry(1.1, 32), toon(0xfff4d8)); cf.position.set(0, 12.5, .52); g.add(cf);
  const cr = inked(new THREE.TorusGeometry(1.1, .08, 6, 32), toon(0x241726), 1.0, false); cr.position.set(0, 12.5, .53); g.add(cr);
  for (const [len, a] of [[.6, 1.2], [.85, -.6]]) { const hnd = new THREE.Mesh(new THREE.BoxGeometry(.08, len, .04), new THREE.MeshBasicMaterial({ color: 0x241726 })); hnd.geometry.translate(0, len / 2, 0); hnd.position.set(0, 12.5, .58); hnd.rotation.z = a; g.add(hnd); }
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) add(g, new THREE.BoxGeometry(1.2, 1.6, .1), toon(0x9fd0e6), s * (3 + k * 1.2) - s * .6, 4.6, 3.02, 1.06);
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(5, 1.25), new THREE.MeshBasicMaterial({ map: signTex('TOWN HALL') })); sg.position.set(0, 6.4, 3.0); g.add(sg); }
// houses in a second ring
const HOUSEC = [0xf2d6a2, 0xbfd8e8, 0xf7c6d4, 0xd8e8bf, 0xf0e0c0, 0xe0c8e8], ROOFC = [0xc0392b, 0x3b6ea8, 0x7a4a6a, 0x2e8a7a, 0xa0523a];
for (let i = 0; i < 22; i++) { const a = -Math.PI / 2 + (i / 22) * Math.PI * 2 + .14; if (Math.abs(((a + Math.PI / 2 + Math.PI) % (Math.PI * 2)) - Math.PI) < .32) continue;
  const R = 31 + (i % 3) * 4, g = new THREE.Group(); g.position.set(Math.cos(a) * R, 0, Math.sin(a) * R); g.rotation.y = -a - Math.PI / 2; scene.add(g);
  const w = 4.5 + rnd() * 2, h = 3.5 + rnd() * 2; add(g, new THREE.BoxGeometry(w, h, 4.5), toon(HOUSEC[i % 6]), 0, h / 2, 0, 1.02);
  const roof = add(g, new THREE.CylinderGeometry(.01, w * .66, 1.9, 4, 1), toon(ROOFC[i % 5]), 0, h + .95, 0, 1.03); roof.rotation.y = Math.PI / 4; roof.scale.set(1, 1, 1.05);
  add(g, new THREE.BoxGeometry(1, 1.9, .1), toon(0x6b4a2b), 0, .95, 2.27, 1.06); for (const wx of [-w * .3, w * .3]) add(g, new THREE.BoxGeometry(1, 1, .1), toon(0x9fd0e6), wx, h * .55, 2.27, 1.06); }
// far hills + clouds
{ const hillMat = new THREE.MeshLambertMaterial({ color: 0x8fb070 });
  for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2 + rnd() * .15, R = 230 + rnd() * 50;
    const h = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), hillMat); h.scale.set(40 + rnd() * 50, 10 + rnd() * 14, 25 + rnd() * 20); h.position.set(Math.cos(a) * R, -2, Math.sin(a) * R); h.rotation.y = -a; scene.add(h); } }
const clouds = [];
{ const cm = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0xfff0e0, emissiveIntensity: 0.5, fog: false });
  for (let i = 0; i < 16; i++) { const c = new THREE.Group();
    for (let k = 0; k < 6; k++) { const s = new THREE.Mesh(new THREE.SphereGeometry(5 + rnd() * 6, 14, 10), cm); s.position.set(k * 7 - 18 + rnd() * 3, rnd() * 3, rnd() * 5); s.scale.y = .6; c.add(s); }
    const a = rnd() * Math.PI * 2, R = 120 + rnd() * 140; c.position.set(Math.cos(a) * R, 50 + rnd() * 35, Math.sin(a) * R); c.lookAt(0, c.position.y, 0); clouds.push(c); scene.add(c); } }
// trees, lamp posts, benches, flower beds, bus, noticeboard
const leaf = [toon(0x6f9a3c), toon(0x5d8a32), toon(0x84b04a)], trunk = toon(0x8a6440);
function tree(x, z, s = 1) { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); scene.add(g);
  add(g, new THREE.CylinderGeometry(.2, .3, 2.6, 8), trunk, 0, 1.3, 0, 1.08);
  for (let k = 0; k < 4; k++) { const b = add(g, new THREE.IcosahedronGeometry(1.1 + rnd() * .4, 1), leaf[k % 3], (rnd() - .5) * 1.6, 3 + rnd() * 1.2, (rnd() - .5) * 1.6, 1.05); b.scale.y = .85; } }
for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + .3; if (Math.sin(a) > 0.2) continue; tree(Math.cos(a) * 13.2, Math.sin(a) * 13.2, .9 + rnd() * .3); }
for (let i = 0; i < 26; i++) { const a = rnd() * Math.PI * 2, R = 26 + rnd() * 30; tree(Math.cos(a) * R, Math.sin(a) * R, .9 + rnd() * .6); }
for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + .12, g = new THREE.Group(); g.position.set(Math.cos(a) * 14.4, 0, Math.sin(a) * 14.4); scene.add(g);
  add(g, new THREE.CylinderGeometry(.07, .1, 3.6, 8), toon(0x2b3a3a), 0, 1.8, 0, 1.15); const l = add(g, new THREE.SphereGeometry(.28, 12, 8), toon(0xfff0b0, { emissive: 0x806020, emissiveIntensity: .3 }), 0, 3.75, 0, 1.08); }
for (const [a] of [[3.3], [4.0], [5.2]]) { const g = new THREE.Group(); g.position.set(Math.cos(a) * 9.5, 0, Math.sin(a) * 9.5); g.rotation.y = -a + Math.PI / 2; scene.add(g);
  add(g, new THREE.BoxGeometry(2.2, .12, .6), toon(0xa0683a), 0, .55, 0, 1.06); add(g, new THREE.BoxGeometry(2.2, .5, .1), toon(0xa0683a), 0, .9, -.28, 1.06);
  for (const d of [-1, 1]) add(g, new THREE.BoxGeometry(.1, .55, .5), toon(0x2b3a3a), d * .95, .27, 0, 1.1); }
{ const fl = [0xff6b6b, 0xffcf4a, 0xffffff, 0xc77dff]; const geo = new THREE.SphereGeometry(.12, 6, 4);
  for (let i = 0; i < 260; i++) { const a = rnd() * Math.PI * 2, R = 4.6 + rnd() * .9; const f = new THREE.Mesh(geo, toon(fl[i % 4])); f.position.set(Math.cos(a) * R, .25 + rnd() * .1, Math.sin(a) * R); scene.add(f); }
  const bed = inked(new THREE.TorusGeometry(5.05, .55, 8, 48), toon(0x4f7a2a), 1.02); bed.rotation.x = -Math.PI / 2; bed.scale.z = .35; bed.position.y = .05; scene.add(bed); }
const BUS = new THREE.Group(); BUS.position.set(-11, 0, 12.5); BUS.rotation.y = -.75; scene.add(BUS);
{ const g = BUS; add(g, new THREE.BoxGeometry(2.6, 2.4, 8), toon(0xffcf4a), 0, 1.6, 0, 1.02);
  add(g, new THREE.BoxGeometry(2.64, .6, 8.04), toon(0xe0662f), 0, .75, 0, 1.01);
  for (let k = 0; k < 5; k++) for (const s of [-1, 1]) add(g, new THREE.BoxGeometry(.06, .9, 1.1), toon(0x9fd0e6), s * 1.32, 2.15, -3 + k * 1.45, 1.08);
  add(g, new THREE.BoxGeometry(2.2, 1, .06), toon(0x9fd0e6), 0, 2.1, 4.02, 1.05);
  for (const [x, z] of [[-1.2, 2.8], [1.2, 2.8], [-1.2, -2.8], [1.2, -2.8]]) { const w = add(g, new THREE.CylinderGeometry(.5, .5, .35, 16), toon(0x242528), x, .5, z, 1.06); w.rotation.z = Math.PI / 2; }
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(2, .45), new THREE.MeshBasicMaterial({ map: signTex('TOWN BUS', 512, 128, '#241726', '#ffcf4a') })); sg.position.set(0, 2.9, 4.04); g.add(sg); }
const BOARD = new THREE.Group(); BOARD.position.set(-10, 0, -6.5); BOARD.rotation.y = Math.atan2(10, 6.5); scene.add(BOARD);
{ for (const d of [-1, 1]) add(BOARD, new THREE.CylinderGeometry(.09, .09, 3, 8), toon(0x7a5a36), d * 1.7, 1.5, 0, 1.15);
  add(BOARD, new THREE.BoxGeometry(3.8, 2, .14), toon(0x8a6440), 0, 2, 0, 1.04);
  const roofb = add(BOARD, new THREE.BoxGeometry(4.2, .16, .7), toon(0xc0392b), 0, 3.1, .05, 1.05); }
const BOARDSIGN = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.6), new THREE.MeshBasicMaterial({ map: signTex('NOTICES', 1024, 480) })); BOARDSIGN.position.set(0, 2, .09); BOARD.add(BOARDSIGN);
const setBoard = (() => { const cache = {}; return (txt) => { BOARDSIGN.material.map = cache[txt] || (cache[txt] = signTex(txt, 1024, 480, '#fff4d8', '#241726', 110)); }; })();
// the accountant's desk (east of the pig) with coin stacks and a ledger
const DESK = new THREE.Group(); DESK.position.set(6.6, 0, -2.2); DESK.rotation.y = -1.1; scene.add(DESK);
{ add(DESK, new THREE.BoxGeometry(2.4, .12, 1.2), toon(0xa0683a), 0, 1, 0, 1.06); for (const [x, z] of [[-1.05, -.5], [1.05, -.5], [-1.05, .5], [1.05, .5]]) add(DESK, new THREE.BoxGeometry(.12, 1, .12), toon(0x7a4b26), x, .5, z, 1.1);
  for (let k = 0; k < 5; k++) { const h = 1 + (k % 3); for (let j = 0; j < h; j++) add(DESK, new THREE.CylinderGeometry(.13, .13, .05, 14), toon(0xffcf4a), -.8 + k * .3, 1.09 + j * .06, -.2, 1.1); }
  add(DESK, new THREE.BoxGeometry(.7, .06, .5), toon(0xfff4d8), .6, 1.09, .15, 1.08); add(DESK, new THREE.BoxGeometry(.4, .08, .5), toon(0x3a3f4a), .1, 1.1, .2, 1.1); }

// birds, coins, envelopes
const birdTx = [birdTex(1), birdTex(0)].map(cv => canvasTex(cv));
const birds = []; for (let i = 0; i < 8; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.2, .6), new THREE.MeshBasicMaterial({ map: birdTx[0], alphaTest: .5, side: THREE.DoubleSide, fog: false }));
  scene.add(m); birds.push({ m, r: 12 + rnd() * 14, h: 20 + rnd() * 8, sp: .2 + rnd() * .15, ph: rnd() * 6.28, c: V(-4 + rnd() * 8, 0, -8 + rnd() * 8) }); }
const coinMat = toon(0xffcf4a, { emissive: 0x6a4a00, emissiveIntensity: .25 });
const COINS = []; for (let i = 0; i < 40; i++) { const c = inked(new THREE.CylinderGeometry(.16, .16, .05, 18), coinMat, 1.12, false); c.visible = false; scene.add(c); COINS.push(c); }
const envT = tex2(256, 160, (x) => { x.fillStyle = '#fff4d8'; x.fillRect(6, 6, 244, 148); x.strokeStyle = INK; x.lineWidth = 10; x.strokeRect(6, 6, 244, 148); x.beginPath(); x.moveTo(6, 6); x.lineTo(128, 90); x.lineTo(250, 6); x.stroke();
  x.fillStyle = '#c0392b'; x.beginPath(); x.arc(128, 92, 16, 0, 7); x.fill(); });
const ENV = []; for (let i = 0; i < 10; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(.6, .38), new THREE.MeshBasicMaterial({ map: envT, side: THREE.DoubleSide, transparent: true })); m.visible = false; scene.add(m); ENV.push(m); }

// 2D card helper (people)
const CARDMAT = (tex, w, h, tint = 0xffffff) => { const mat = new THREE.MeshBasicMaterial({ map: tex, alphaTest: 0.5, side: THREE.DoubleSide, color: tint });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.castShadow = true;
  m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: 0.5 }); scene.add(m); return m; };
const setMap = (m, tex) => { if (m.material.map !== tex) { m.material.map = tex; m.customDepthMaterial.map = tex; } };

// ---------------- post: bokeh (close-ups), grade + vignette + fade
const rt = new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType });
const composer = new EffectComposer(renderer, rt);
composer.addPass(new RenderPass(scene, camera));
const bokeh = new BokehPass(scene, camera, { focus: 6, aperture: 0.003, maxblur: 0.01 }); composer.addPass(bokeh); bokeh.enabled = false;
const dm = bokeh.materialDepth;
const cardDepth = (m) => { m.onBeforeRender = (r, s, c, g, mat) => { if (mat === dm) { dm.map = m.material.map; dm.alphaTest = .5; dm.needsUpdate = true; } };
  m.onAfterRender = (r, s, c, g, mat) => { if (mat === dm) { dm.map = null; dm.alphaTest = 0; dm.needsUpdate = true; } }; };
composer.addPass(new OutputPass());
const grade = new ShaderPass({ uniforms: { tDiffuse: { value: null }, uFade: { value: 0 } },
  vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `uniform sampler2D tDiffuse;uniform float uFade;varying vec2 vUv;void main(){vec4 c=texture2D(tDiffuse,vUv);
    float l=dot(c.rgb,vec3(.299,.587,.114));c.rgb=mix(vec3(l),c.rgb,1.1);c.rgb*=vec3(1.02,1.0,.97);
    vec2 d=vUv-.5;c.rgb*=1.-dot(d,d)*.5;c.rgb*=1.-uFade;gl_FragColor=c;}` });
composer.addPass(grade);

export { THREE, renderer, scene, camera, composer, bokeh, grade, sun, aimSun, toon, inked, INKMAT, canvasTex, CARDMAT, setMap, cardDepth, rnd, hash, clamp, smooth, lerp, V, W, H,
  PIG, PIGBODY, PIG_SLOT, PIG_HATCH, BAKERY, ICE, BANK, POST, HALL, BUS, BOARD, setBoard, DESK, clouds, birds, birdTx, COINS, ENV, signTex };
