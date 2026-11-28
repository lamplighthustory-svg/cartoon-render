// Tiny Town Tales EP01 "The Great Emu War" - cold open sample (37.5 s, 1920x1080). window.render(t) draws time t.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { emuAtlas, soldierProne, meredithCU, wheatTex, grassTex, puffTex, flashTex, birdTex } from './draw.js';

const W = 1920, H = 1080, FPS = 30, END = 37.5;
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.prepend(renderer.domElement);
let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (u) => { u = clamp(u, 0, 1); return u * u * u * (u * (u * 6 - 15) + 10); };
const lerp = (a, b, u) => a + (b - a) * u;
const V = (x, y, z) => new THREE.Vector3(x, y, z);

const scene = new THREE.Scene();
const HORIZON = new THREE.Color('#f3d3a6');
scene.fog = new THREE.Fog(HORIZON, 55, 260);
const camera = new THREE.PerspectiveCamera(40, W / H, 0.1, 600);
const ramp = new THREE.DataTexture(new Uint8Array([105, 105, 105, 255, 185, 185, 185, 255, 255, 255, 255, 255]), 3, 1);
ramp.minFilter = ramp.magFilter = THREE.NearestFilter; ramp.needsUpdate = true;
const toon = (c, o = {}) => new THREE.MeshToonMaterial({ color: c, gradientMap: ramp, ...o });
const INKMAT = new THREE.MeshBasicMaterial({ color: 0x0b0a0c, side: THREE.BackSide });
function inked(geo, mat, s = 1.035, shadow = true) {
  const g = new THREE.Group(), m = new THREE.Mesh(geo, mat), o = new THREE.Mesh(geo, INKMAT);
  m.castShadow = shadow; m.receiveShadow = true; o.scale.setScalar(s); g.add(m, o); return g;
}
const canvasTex = (cv) => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };

// ---------------- sky, light
const SUN = V(0.82, 0.24, 0.52).normalize();
scene.add(new THREE.Mesh(new THREE.SphereGeometry(500, 32, 16), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { uSun: { value: SUN } },
  vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `varying vec3 p;uniform vec3 uSun;void main(){float h=clamp(p.y,0.,1.);
    vec3 c=mix(vec3(.98,.84,.64),vec3(.22,.48,.86),pow(h,.42));float s=max(dot(normalize(p),uSun),0.);
    c+=vec3(1.,.75,.45)*pow(s,24.)*.6+vec3(1.,.95,.8)*smoothstep(.9985,.9992,s);gl_FragColor=vec4(c,1.);}`
})));
scene.add(new THREE.HemisphereLight(0xcfe0ff, 0x8a5a3a, 1.05));
const sun = new THREE.DirectionalLight(0xffd7a8, 2.6);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.02;
Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 160 });
scene.add(sun, sun.target);
function aimSun(cx, cz) { sun.target.position.set(cx, 0, cz); sun.position.copy(SUN).multiplyScalar(70).add(sun.target.position); sun.target.updateMatrixWorld(); }

// ---------------- ground (painted red earth)
const gcv = document.createElement('canvas'); gcv.width = gcv.height = 512; { const x = gcv.getContext('2d');
  x.fillStyle = '#b4704a'; x.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 260; i++) { x.fillStyle = ['#c58a5c', '#a2603d', '#cfa070', '#96583a', '#b9895a'][i % 5]; x.globalAlpha = .4;
    x.beginPath(); x.ellipse(rnd() * 512, rnd() * 512, 8 + rnd() * 40, 5 + rnd() * 18, rnd() * 3, 0, 7); x.fill(); }
  x.globalAlpha = .55; x.strokeStyle = '#7d4a24'; x.lineWidth = 2;
  for (let i = 0; i < 120; i++) { const px = rnd() * 512, py = rnd() * 512; x.beginPath(); x.moveTo(px, py); x.lineTo(px + 3, py - 8); x.moveTo(px + 4, py); x.lineTo(px + 9, py - 6); x.stroke(); } }
const gtex = canvasTex(gcv); gtex.wrapS = gtex.wrapT = THREE.RepeatWrapping; gtex.repeat.set(40, 40);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), toon(0xffffff, { map: gtex }));
ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);

// ---------------- farm dam (west of the soldiers) + windmill + house + trees + fence
const DAM = V(-15, 0, 1);
{ const bank = inked(new THREE.TorusGeometry(8, 1.1, 10, 40), toon(0xa35a34), 1.02); bank.rotation.x = -Math.PI / 2; bank.scale.z = 0.45; bank.position.copy(DAM); scene.add(bank);
  const water = new THREE.Mesh(new THREE.CircleGeometry(8, 40), toon(0x6fb7c9)); water.rotation.x = -Math.PI / 2; water.position.set(DAM.x, 0.12, DAM.z); scene.add(water);
  const shine = new THREE.Mesh(new THREE.RingGeometry(3, 3.3, 40, 1, 0.4, 1.4), new THREE.MeshBasicMaterial({ color: 0xffefd0, transparent: true, opacity: .7 }));
  shine.rotation.x = -Math.PI / 2; shine.position.set(DAM.x, 0.14, DAM.z); scene.add(shine); }
const windWheel = new THREE.Group();
{ const W0 = V(-6.5, 0, -2.5), steel = toon(0x8d939a), wood = toon(0xd9d2c3);
  const tower = new THREE.Group(); tower.position.copy(W0); scene.add(tower);
  for (const [dx, dz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const l = inked(new THREE.CylinderGeometry(0.05, 0.05, 8.4, 6), steel, 1.25); l.position.set(dx * 0.7, 4.1, dz * 0.7); l.rotation.set(dz * 0.08, 0, -dx * 0.08); tower.add(l); }
  for (const y of [2, 4.2, 6.2]) { const r = 0.75 - y * 0.06; const b = inked(new THREE.BoxGeometry(r * 2, 0.06, 0.06), steel, 1.3); b.position.set(0, y, r); tower.add(b); const b2 = b.clone(); b2.position.z = -r; tower.add(b2); }
  windWheel.position.set(0, 8.4, 0.55); tower.add(windWheel);
  for (let i = 0; i < 18; i++) { const bl = inked(new THREE.BoxGeometry(0.22, 1.5, 0.03), wood, 1.08); bl.position.set(Math.cos(i / 18 * 6.283) * 1.05, Math.sin(i / 18 * 6.283) * 1.05, 0); bl.rotation.z = i / 18 * 6.283 - Math.PI / 2; bl.rotation.y = 0.5; windWheel.add(bl); }
  const hub = inked(new THREE.CylinderGeometry(0.2, 0.2, 0.3, 12), steel, 1.1); hub.rotation.x = Math.PI / 2; windWheel.add(hub);
  const tail = inked(new THREE.BoxGeometry(0.05, 1.0, 1.6), toon(0xc0392b), 1.06); tail.position.set(0, 8.4, -1.4); tower.add(tail);
  const tank = inked(new THREE.CylinderGeometry(1.6, 1.6, 1.9, 20), toon(0x9aa3a8), 1.03); tank.position.set(W0.x - 3.2, 0.95, W0.z + 1.2); scene.add(tank); }
{ const hs = new THREE.Group(); hs.position.set(32, 0, 22); hs.rotation.y = -0.5; scene.add(hs);
  const walls = inked(new THREE.BoxGeometry(7, 3, 5), toon(0xd8c7a3), 1.02); walls.position.y = 1.5; hs.add(walls);
  const roof = inked(new THREE.CylinderGeometry(0.01, 4.9, 1.7, 4, 1), toon(0xb9c2c6), 1.02); roof.rotation.y = Math.PI / 4; roof.scale.set(1.05, 1, 0.75); roof.position.y = 3.85; hs.add(roof);
  const ver = inked(new THREE.BoxGeometry(7.4, 0.12, 1.8), toon(0x9aa3a8), 1.03); ver.position.set(0, 2.5, 3.3); hs.add(ver);
  for (const px of [-3.4, 0, 3.4]) { const p = inked(new THREE.CylinderGeometry(.08, .08, 2.5, 6), toon(0x8b6a44), 1.2); p.position.set(px, 1.25, 4.1); hs.add(p); }
  const door = new THREE.Mesh(new THREE.BoxGeometry(1, 1.9, .1), toon(0x6b4a2b)); door.position.set(0.8, .95, 2.52); hs.add(door);
  for (const wx of [-2, 2.4]) { const w = new THREE.Mesh(new THREE.BoxGeometry(1, .9, .1), toon(0x3d4f6b)); w.position.set(wx, 1.8, 2.52); hs.add(w); } }
const gum = toon(0x8aa05a), gum2 = toon(0x6d8a4a), bark = toon(0xe6ddd0);
function tree(x, z, s = 1) { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s);
  const tr = inked(new THREE.CylinderGeometry(0.18, 0.32, 4.2, 7), bark, 1.08); tr.position.y = 2.1; tr.rotation.z = 0.08; g.add(tr);
  const br = inked(new THREE.CylinderGeometry(0.08, 0.14, 2, 6), bark, 1.1); br.position.set(0.6, 3.6, 0); br.rotation.z = -0.7; g.add(br);
  for (let k = 0; k < 5; k++) { const b = inked(new THREE.IcosahedronGeometry(1 + rnd() * .5, 0), k % 2 ? gum : gum2, 1.05); b.position.set((rnd() - .5) * 2.6, 4.3 + rnd() * 1.4, (rnd() - .5) * 2.2); b.scale.y = .6; g.add(b); }
  scene.add(g); }
for (const [x, z, s] of [[-26, -8, 1.3], [-31, 6, 1.1], [-22, 12, .9], [19, -4, 1.2], [26, 6, 1.4], [44, -14, 1.2], [-44, -20, 1.5], [12, 26, 1], [-10, 26, 1.2], [40, 30, 1.1], [-58, 8, 1.6], [58, -2, 1.5]]) tree(x, z, s);
// fence along the east side of the field
for (let z = -60; z < 4; z += 3.2) { const p = inked(new THREE.CylinderGeometry(.06, .07, 1.3, 6), toon(0x8b6a44), 1.2, false); p.position.set(14, .65, z); scene.add(p); }
for (const y of [.5, .9]) { const w = new THREE.Mesh(new THREE.BoxGeometry(.02, .02, 64), new THREE.MeshBasicMaterial({ color: 0x3a3030 })); w.position.set(14, y, -28); scene.add(w); }

// ---------------- far hills, clouds
{ const hillMat = new THREE.MeshLambertMaterial({ color: 0xa08aa6 });
  for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2 + rnd() * .15, R = 240 + rnd() * 50;
    const h = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), hillMat); h.scale.set(40 + rnd() * 50, 8 + rnd() * 12, 25 + rnd() * 20);
    h.position.set(Math.cos(a) * R, -2, Math.sin(a) * R); h.rotation.y = -a; scene.add(h); } }
const clouds = [];
{ const cm = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0xffe2c2, emissiveIntensity: 0.45, fog: false });
  for (let i = 0; i < 14; i++) { const c = new THREE.Group();
    for (let k = 0; k < 6; k++) { const s = new THREE.Mesh(new THREE.SphereGeometry(5 + rnd() * 6, 14, 10), cm); s.position.set(k * 7 - 18 + rnd() * 3, rnd() * 3, rnd() * 5); s.scale.y = .6; c.add(s); }
    const a = rnd() * Math.PI * 2, R = 120 + rnd() * 140; c.position.set(Math.cos(a) * R, 55 + rnd() * 35, Math.sin(a) * R); c.lookAt(0, c.position.y, 0); clouds.push(c); scene.add(c); } }

// ---------------- ground scatter: rocks, saltbush, logs (instanced, with ink hulls)
function scatter(geo, mat, n, place, inkS = 1.08) {
  const P = []; for (let i = 0; i < n * 3 && P.length < n; i++) { const p = place(); if (p) P.push(p); }
  const a = new THREE.InstancedMesh(geo, mat, P.length), b = new THREE.InstancedMesh(geo, INKMAT, P.length);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion();
  P.forEach(([x, y, z, s, sy, r], i) => { q.setFromEuler(new THREE.Euler(0, r, 0)); m.compose(V(x, y, z), q, V(s, s * sy, s)); a.setMatrixAt(i, m);
    m.compose(V(x, y, z), q, V(s * inkS, s * sy * inkS, s * inkS)); b.setMatrixAt(i, m); });
  a.castShadow = a.receiveShadow = true; scene.add(a, b); }
const clearOf = (x, z) => Math.hypot(x - DAM.x, z - DAM.z) > 10.5 && !(Math.abs(x - 0.3) < 4.5 && Math.abs(z - 9) < 3.5) && !(Math.abs(x) < 3 && z > -6 && z < 6);
scatter(new THREE.DodecahedronGeometry(0.35, 0), toon(0x9a6a4e), 160, () => { const x = -60 + rnd() * 120, z = -6 + rnd() * 70; return clearOf(x, z) ? [x, 0.05, z, .4 + rnd() * 1.1, .55, rnd() * 6] : null; });
scatter(new THREE.IcosahedronGeometry(0.5, 1), toon(0x93a07e), 140, () => { const x = -60 + rnd() * 120, z = -5 + rnd() * 70; return clearOf(x, z) ? [x, 0.15, z, .5 + rnd() * .9, .6, rnd() * 6] : null; }, 1.06);
scatter(new THREE.IcosahedronGeometry(0.5, 1), toon(0xa9a483), 90, () => { const x = -60 + rnd() * 120, z = -5 + rnd() * 70; return clearOf(x, z) ? [x, 0.15, z, .4 + rnd() * .7, .55, rnd() * 6] : null; }, 1.06);
for (const [x, z, r] of [[8, 4, 0.4], [-7, 16, 1.2], [22, 14, 2.2], [-30, 18, 0.7]]) { const l = inked(new THREE.CylinderGeometry(0.22, 0.28, 3.4, 8), toon(0xbfae95), 1.08); l.rotation.set(0, r, Math.PI / 2); l.position.set(x, 0.24, z); scene.add(l); }
// a broken wire fence along the edge of the wheat (the emus have flattened a gap in front of the guns)
for (let x = -44; x < 13; x += 3.1) { if (x > -5 && x < 5) continue; const p = inked(new THREE.CylinderGeometry(.06, .07, 1.25, 6), toon(0x8b6a44), 1.2, false); p.position.set(x, .62, -6.4); p.rotation.z = (rnd() - .5) * .12; scene.add(p); }
for (const y of [.45, .8, 1.1]) for (const [a, b] of [[-44, -5], [5, 13]]) { const w = new THREE.Mesh(new THREE.BoxGeometry(b - a, .018, .018), new THREE.MeshBasicMaterial({ color: 0x3a3030 })); w.position.set((a + b) / 2, y, -6.4); scene.add(w); }
for (const [x, r] of [[-4, .5], [4.2, -.6]]) { const p = inked(new THREE.CylinderGeometry(.06, .07, 1.25, 6), toon(0x8b6a44), 1.2); p.rotation.set(Math.PI / 2 - .2, r, 0); p.position.set(x, .12, -6.1); scene.add(p); }
// army truck (1930s style) parked behind the gun position
{ const tr = new THREE.Group(); tr.position.set(-7.5, 0, 16.5); tr.rotation.y = 0.55; scene.add(tr);
  const olive = toon(0x4f5b3a), dark = toon(0x242528), wood = toon(0x8a6440), glass = toon(0x9fc3d6);
  const add = (geo, mat, x, y, z, s = 1.04) => { const g = inked(geo, mat, s); g.position.set(x, y, z); tr.add(g); return g; };
  add(new THREE.BoxGeometry(1.9, .25, 5.4), dark, 0, .62, 0);
  add(new THREE.BoxGeometry(1.7, 1.25, 1.3), olive, 0, 1.4, -.9);
  add(new THREE.BoxGeometry(1.25, .85, 1.5), olive, 0, 1.15, -2.3);
  add(new THREE.BoxGeometry(1.5, .5, .1), glass, 0, 1.75, -1.56, 1.02);
  add(new THREE.BoxGeometry(2.0, .15, 2.9), wood, 0, .85, 1.25);
  for (const [x, z, w, d] of [[-.95, 1.25, .08, 2.9], [.95, 1.25, .08, 2.9], [0, 2.66, 2.0, .08]]) add(new THREE.BoxGeometry(w, .6, d), wood, x, 1.18, z);
  for (const [x, z] of [[-.95, -2.1], [.95, -2.1], [-.95, 1.6], [.95, 1.6]]) { const w = add(new THREE.CylinderGeometry(.45, .45, .3, 16), dark, x, .45, z, 1.06); w.rotation.z = Math.PI / 2;
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(.17, .17, .32, 10), toon(0x8a8f96)); hub.rotation.z = Math.PI / 2; hub.position.set(x, .45, z); tr.add(hub); }
  for (const x of [-.45, .45]) add(new THREE.CylinderGeometry(.11, .11, .12, 10), toon(0xfff2c0), x, 1.2, -3.08).rotation.x = Math.PI / 2; }
// ammunition boxes, spare drum magazines, a canteen
for (const [x, z, r] of [[2.9, 10.3, .3], [2.3, 11.0, -.2], [3.4, 11.2, .9]]) { const b = inked(new THREE.BoxGeometry(.6, .32, .38), toon(0x7d5a36), 1.05); b.position.set(x, .16, z); b.rotation.y = r; scene.add(b);
  const lid = new THREE.Mesh(new THREE.BoxGeometry(.62, .04, .4), toon(0x6a4a2c)); lid.position.set(x, .34, z); lid.rotation.y = r; scene.add(lid); }
for (const [x, z] of [[2.75, 10.25], [3.0, 10.4]]) { const p = inked(new THREE.CylinderGeometry(.19, .19, .06, 18), toon(0x4a4d52), 1.06); p.position.set(x, .35 + (x > 2.9 ? .06 : 0), z); scene.add(p); }
{ const c = inked(new THREE.SphereGeometry(.14, 12, 8), toon(0x6b7a5a), 1.08); c.scale.set(1, 1.2, .6); c.position.set(1.0, .15, 10.5); scene.add(c); }

// ---------------- wheat field (instanced crossed cards, wind sway)
const uTime = { value: 0 };
const wheatMat = new THREE.MeshLambertMaterial({ map: canvasTex(wheatTex()), alphaTest: 0.5, side: THREE.DoubleSide, color: 0xfff0d0 });
wheatMat.onBeforeCompile = (sh) => { sh.uniforms.uTime = uTime;
  sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>',
    `#include <begin_vertex>
     vec4 ip = instanceMatrix * vec4(0.,0.,0.,1.);
     float sway = sin(uTime*1.6 + ip.x*.35 + ip.z*.22) * .07 + sin(uTime*3.1 + ip.z*.9) * .025;
     transformed.x += sway * uv.y; transformed.z += sway * .5 * uv.y;`);
  sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.rgb *= mix(0.5, 1.05, smoothstep(0.0, 0.65, vMapUv.y));'); };
const wheatGeo = (() => { const a = new THREE.PlaneGeometry(1.5, 1.15); a.translate(0, 0.575, 0); const b = a.clone(); b.rotateY(Math.PI / 2);
  const g = new THREE.BufferGeometry(); const m = (k) => [...a.attributes[k].array, ...b.attributes[k].array];
  g.setAttribute('position', new THREE.Float32BufferAttribute(m('position'), 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(m('normal'), 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(m('uv'), 2)); g.setIndex([...a.index.array, ...b.index.array.map(i => i + 4)]); return g; })();
const WH = []; for (let x = -70; x < 70; x += 1.45) for (let z = -120; z < -6.5; z += 1.45) if (x > 13.5 ? false : true) WH.push([x + (rnd() - .5) * 1.1, z + (rnd() - .5) * 1.1]);
const wheat = new THREE.InstancedMesh(wheatGeo, wheatMat, WH.length);
{ const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = V(1, 1, 1);
  WH.forEach(([x, z], i) => { q.setFromAxisAngle(V(0, 1, 0), rnd() * 3.14); s.set(1, .85 + rnd() * .35, 1); m.compose(V(x, 0, z), q, s); wheat.setMatrixAt(i, m); }); }
scene.add(wheat);

// dry grass tufts on the red earth
{ const gm = new THREE.MeshLambertMaterial({ map: canvasTex(grassTex()), alphaTest: .5, side: THREE.DoubleSide });
  const gg = new THREE.PlaneGeometry(0.7, 0.55); gg.translate(0, .27, 0);
  const P = []; for (let i = 0; i < 2600; i++) { const x = -70 + rnd() * 140, z = -7 + rnd() * 80; if (Math.hypot(x - DAM.x, z - DAM.z) < 10) continue; if (Math.abs(x - 0.3) < 4 && Math.abs(z - 9) < 3) continue; P.push([x, z]); }
  const tufts = new THREE.InstancedMesh(gg, gm, P.length); const m = new THREE.Matrix4(), q = new THREE.Quaternion();
  P.forEach(([x, z], i) => { q.setFromAxisAngle(V(0, 1, 0), rnd() * 3.14); const s = .6 + rnd() * .9; m.compose(V(x, 0, z), q, V(s, s, s)); tufts.setMatrixAt(i, m); });
  scene.add(tufts); }

// ---------------- soldiers' position: low earth berm, Lewis gun
const berm = inked(new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), toon(0xa85d35), 1.04);
berm.scale.set(3.4, 0.42, 0.9); berm.position.set(0.3, 0, 8.25); scene.add(berm);
const sand = []; for (let i = 0; i < 7; i++) { const b = inked(new THREE.CapsuleGeometry(0.16, 0.42, 4, 8), toon(0xc9b083), 1.06); b.rotation.z = Math.PI / 2; b.position.set(-1.4 + i * 0.55, 0.42, 8.0 + (i % 2) * 0.12); b.rotation.y = (rnd() - .5) * .4; scene.add(b); sand.push(b); }
const gun = new THREE.Group(); scene.add(gun); gun.position.set(0.25, 0.56, 8.25);
const MUZZLE = V(0.25, 0.6, 7.0);
{ const dark = toon(0x2b2d30), wood = toon(0x7a4b26), steel = toon(0x55595e);
  const shroud = inked(new THREE.CylinderGeometry(0.085, 0.085, 0.9, 14), dark, 1.08); shroud.rotation.x = Math.PI / 2; shroud.position.set(0, 0.04, -0.62); gun.add(shroud);
  for (let k = 0; k < 6; k++) { const fin = new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.008, 4, 14), steel); fin.position.set(0, 0.04, -0.3 - k * 0.12); gun.add(fin); }
  const tip = inked(new THREE.CylinderGeometry(0.05, 0.07, 0.16, 10), dark, 1.1); tip.rotation.x = Math.PI / 2; tip.position.set(0, 0.04, -1.13); gun.add(tip);
  const body = inked(new THREE.BoxGeometry(0.11, 0.13, 0.5), dark, 1.08); body.position.set(0, 0.04, 0.06); gun.add(body);
  const pan = inked(new THREE.CylinderGeometry(0.19, 0.19, 0.06, 20), steel, 1.06); pan.position.set(0, 0.15, 0.0); gun.add(pan);
  const panTop = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.07, 10), dark); panTop.position.set(0, 0.16, 0); gun.add(panTop);
  const stock = inked(new THREE.BoxGeometry(0.08, 0.14, 0.42), wood, 1.08); stock.position.set(0, -0.01, 0.48); stock.rotation.x = 0.12; gun.add(stock);
  const grip = inked(new THREE.BoxGeometry(0.06, 0.15, 0.06), wood, 1.1); grip.position.set(0, -0.08, 0.22); grip.rotation.x = -0.3; gun.add(grip);
  for (const d of [-1, 1]) { const leg = inked(new THREE.CylinderGeometry(0.012, 0.012, 0.42, 5), steel, 1.3); leg.position.set(d * 0.1, -0.14, -0.78); leg.rotation.z = d * 0.35; gun.add(leg); } }

// ---------------- 2D cards
const CARDMAT = (tex, w, h, tint = 0xfff1e0) => { const mat = new THREE.MeshBasicMaterial({ map: tex, alphaTest: 0.5, side: THREE.DoubleSide, color: tint });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.castShadow = true;
  m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: 0.5 }); scene.add(m); return m; };
const setMap = (m, tex) => { if (m.material.map !== tex) { m.material.map = tex; m.customDepthMaterial.map = tex; } };
const SOLD = [['mcmurray', -1.4, 9.55], ['gunner', 0.25, 9.35], ['meredith', 1.85, 9.6]].map(([who, x, z]) => {
  const tx = Object.fromEntries(['normal', 'blink', 'shock'].map(k => [k, canvasTex(soldierProne(k, who))]));
  const m = CARDMAT(tx.normal, 2.4, 0.88); m.position.set(x, 0.42, z); return { who, m, tx, phase: hash(x) * 90 };
});
const CU = { normal: canvasTex(meredithCU('normal')), grim: canvasTex(meredithCU('grim')) };
const cuCard = CARDMAT(CU.grim, 1.1, 1.1); cuCard.position.set(1.85, 0.62, 8.85);

// emus: one atlas, instanced crowd with per-instance frame + flip
const atlas = canvasTex(emuAtlas());
const N = 520, EMU = 1.95;
const emuMat = new THREE.MeshBasicMaterial({ map: atlas, alphaTest: 0.5, side: THREE.DoubleSide, color: 0xfff1e0 });
emuMat.onBeforeCompile = (sh) => { sh.vertexShader = 'attribute float aFrame; attribute float aFlip;\n' + sh.vertexShader.replace('#include <uv_vertex>',
  `#include <uv_vertex>
   vec2 u = uv; if (aFlip > .5) u.x = 1. - u.x;
   vMapUv = (vec2(mod(aFrame, 3.), 2. - floor(aFrame / 3.)) + u) / 3.;`); };
const emuGeo = new THREE.PlaneGeometry(EMU, EMU); emuGeo.translate(0, EMU / 2, 0);
const aFrame = new THREE.InstancedBufferAttribute(new Float32Array(N), 1), aFlip = new THREE.InstancedBufferAttribute(new Float32Array(N), 1);
emuGeo.setAttribute('aFrame', aFrame); emuGeo.setAttribute('aFlip', aFlip);
const emus = new THREE.InstancedMesh(emuGeo, emuMat, N); emus.frustumCulled = false; scene.add(emus);
for (let i = 0; i < N; i++) { const k = .82 + rnd() * .22; emus.setColorAt(i, new THREE.Color(k, k * (.97 + rnd() * .05), k * (.93 + rnd() * .06))); }
// dust kicked up by running feet (one puff card per emu, scaled by stride)
const dustMat = new THREE.MeshBasicMaterial({ map: null, transparent: true, opacity: .55, depthWrite: false, color: 0xe0b48a });
const dust = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, .7), dustMat, N); dust.frustumCulled = false; scene.add(dust);
// a few crows circling over the field
const birdTx = [birdTex(1), birdTex(0)].map(cv => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; });
const birds = []; for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.4, .7), new THREE.MeshBasicMaterial({ map: birdTx[0], alphaTest: .5, side: THREE.DoubleSide, fog: false }));
  scene.add(m); birds.push({ m, r: 10 + rnd() * 14, h: 16 + rnd() * 8, sp: .25 + rnd() * .15, ph: rnd() * 6.28, c: V(-6 + rnd() * 8, 0, -22 + rnd() * 8) }); }
const blobGeo = new THREE.CircleGeometry(0.5, 16); blobGeo.rotateX(-Math.PI / 2);
const blobs = new THREE.InstancedMesh(blobGeo, new THREE.MeshBasicMaterial({ color: 0x5a2a14, transparent: true, opacity: .35, depthWrite: false }), N); blobs.frustumCulled = false; scene.add(blobs);
const E = []; for (let i = 0; i < N; i++) E.push({ x0: -38 + rnd() * 76, z0: -92 + rnd() * 72, rise: 15.6 + rnd() * 1.0, ph: rnd() * 10, sc: .9 + rnd() * .2, ang: (rnd() - .5) * 2.6, del: rnd() * .5, sway: rnd() * 6 });
// heroes: three head-pops, then the starer (0) for the close-up
Object.assign(E[0], { x0: 0.0, z0: -7.9, rise: 12.22, sc: 1.05 }); Object.assign(E[1], { x0: 2.3, z0: -8.7, rise: 14.45, sc: 1 }); Object.assign(E[2], { x0: -2.1, z0: -8.4, rise: 15.5, sc: 1 });
for (let i = 3; i < N; i++) if (Math.abs(E[i].x0) < 5 && E[i].z0 > -15) E[i].z0 -= 8;   // keep the heroes' frame clean
const LAST = N - 1; Object.assign(E[LAST], { special: true });   // the one who walks up to the gun at the end

const pz = (e, t) => {   // emu state at time t -> {x, z, y, moving dir, run}
  if (e.special) { const u = smooth((t - 31.7) / 1.9); return { x: lerp(4.6, 1.45, u), z: lerp(1.2, 8.05, u), y: u > .97 ? 0.38 * smooth((t - 33.4) / .25) : 0, dx: -0.42, dz: 0.9, moving: t > 31.7 && t < 33.6, run: false, vis: t > 31.4 }; }
  const rise = smooth((t - e.rise) / 0.32), y = (rise - 1) * 1.25;
  const mt = clamp(t - 16.25, 0, 28.6 - 16.25); let x = e.x0 + Math.sin(e.sway) * .12 * mt, z = e.z0 + 0.95 * mt;
  const st = t - 28.6 - e.del; let run = false, dx = 0, dz = 1;
  if (st > 0) { const v = 7 * Math.min(1, st / .35); const d = st * v * .6; dx = Math.sin(e.ang); dz = -Math.cos(e.ang); x += dx * d; z += dz * d; run = true; }
  return { x, z, y, dx, dz, moving: t > 16.25, run, vis: true };
};

// ---------------- effects: muzzle flash, dust puffs, brass casings
const flash = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9), new THREE.MeshBasicMaterial({ map: canvasTex(flashTex()), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
scene.add(flash);
const puffTx = canvasTex(puffTex()); dustMat.map = puffTx; dustMat.needsUpdate = true;
const PUFF = []; for (let k = 0; k < 26; k++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: puffTx, transparent: true, depthWrite: false }));
  scene.add(m); PUFF.push({ m, t0: 25.45 + k * 0.105, x: -7 + rnd() * 14, z: -6.5 - rnd() * 11 }); }
const CAS = []; for (let k = 0; k < 28; k++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.05, 6), toon(0xd9a93a)); scene.add(c); CAS.push({ c, t0: 25.3 + k * 0.1, vx: 0.9 + rnd() * .5, vy: 1.4 + rnd() * .6, vz: rnd() * .4 }); }
const FIRE0 = 25.3, JAM = 28.18;

// ---------------- shots (camera); times follow audio/p0_words.json
const S = [
  { a: 0.0, b: 4.05, p: [V(15, 6.2, 23), V(12.5, 5.0, 20)], l: [V(-3, 0.6, 3), V(-3, 0.8, 2)], f: [44, 42] },
  { a: 4.05, b: 9.6, p: [V(-4.6, 1.75, 12.4), V(-3.7, 1.45, 11.3)], l: [V(0.3, 0.3, 9.2), V(0.5, 0.32, 9.0)], f: [38, 35] },
  { a: 9.6, b: 16.25, p: [V(0.62, 1.16, 10.25), V(0.6, 1.14, 9.95)], l: [V(0.05, 1.05, -12), V(0.1, 1.15, -12)], f: [34, 26], pov: 1 },
  { a: 16.25, b: 18.4, p: [V(0.6, 1.3, 10.4), V(2.2, 15, 24)], l: [V(0.1, 1.2, -12), V(0, 0, -34)], f: [26, 44], pov: 1 },
  { a: 18.4, b: 22.3, p: [V(4.6, 0.7, 2.0), V(3.9, 0.75, 0.6)], l: [V(-0.5, 1.5, -15), V(-0.5, 1.6, -15)], f: [42, 38] },
  { a: 22.3, b: 23.5, p: [V(1.85, 0.74, 7.25), V(1.85, 0.72, 7.45)], l: [V(1.85, 0.66, 8.85), V(1.85, 0.66, 8.85)], f: [34, 31], dof: () => cuCard.position, cu: 1 },
  { a: 23.5, b: 24.95, hero: 1, f: [34, 30] },
  { a: 24.95, b: 26.35, p: [V(0.62, 1.16, 10.1), V(0.6, 1.14, 9.95)], l: [V(0.1, 1.05, -12), V(0.1, 1.05, -12)], f: [40, 38], pov: 1 },
  { a: 26.35, b: 28.6, p: [V(2.8, 1.3, 6.0), V(2.6, 1.2, 6.3)], l: [V(0.2, 0.5, 9.0), V(0.2, 0.5, 9.0)], f: [42, 38] },
  { a: 28.6, b: 31.6, p: [V(-9.5, 3.4, 14.5), V(-10.5, 4.6, 15.5)], l: [V(1, 0.6, -4), V(1, 0.4, -10)], f: [44, 46] },
  { a: 31.6, b: 99, p: [V(-4.6, 1.35, 13.4), V(-3.7, 1.2, 12.3)], l: [V(1.1, 1.25, 8.4), V(1.2, 1.35, 8.4)], f: [38, 35] },
];

// ---------------- post: lens blur (close-ups only), grade + vignette
const rt = new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType });
const composer = new EffectComposer(renderer, rt);
composer.addPass(new RenderPass(scene, camera));
const bokeh = new BokehPass(scene, camera, { focus: 3, aperture: 0.003, maxblur: 0.01 }); composer.addPass(bokeh);
const dm = bokeh.materialDepth;   // cards: alpha-test the depth pass too (else sharp rectangles around them)
const cardMeshes = [...SOLD.map(s => s.m), cuCard];
for (const m of cardMeshes) { m.onBeforeRender = (r, s, c, g, mat) => { if (mat === dm) { dm.map = m.material.map; dm.alphaTest = .5; dm.needsUpdate = true; } };
  m.onAfterRender = (r, s, c, g, mat) => { if (mat === dm) { dm.map = null; dm.alphaTest = 0; dm.needsUpdate = true; } }; }
composer.addPass(new OutputPass());
const grade = new ShaderPass({ uniforms: { tDiffuse: { value: null }, uFade: { value: 0 } },
  vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `uniform sampler2D tDiffuse;uniform float uFade;varying vec2 vUv;void main(){vec4 c=texture2D(tDiffuse,vUv);
    float l=dot(c.rgb,vec3(.299,.587,.114));c.rgb=mix(vec3(l),c.rgb,1.12);c.rgb*=vec3(1.03,1.0,.96);
    vec2 d=vUv-.5;c.rgb*=1.-dot(d,d)*.55;c.rgb*=1.-uFade;gl_FragColor=c;}` });
composer.addPass(grade);

const titleEl = document.getElementById('title');
const tmpM = new THREE.Matrix4(), tmpQ = new THREE.Quaternion(), tmpS = V(1, 1, 1), UP = V(0, 1, 0);

window.render = (t) => {
  uTime.value = t;
  const fr = Math.round(t * FPS);
  const firing = t >= FIRE0 && t < JAM;
  // ---- camera
  const sh = S.find(s => t >= s.a && t < s.b) || S[S.length - 1];
  const u = smooth((t - sh.a) / (sh.b - sh.a));
  let pos, look;
  if (sh.hero) { const e = pz(E[0], t); pos = V(e.x + 0.35, 1.5, e.z + 2.4 + (t - sh.a) * -0.25); look = V(e.x, 1.62, e.z); }
  else { pos = sh.p[0].clone().lerp(sh.p[1], u); look = sh.l[0].clone().lerp(sh.l[1], u); }
  camera.fov = lerp(sh.f[0], sh.f[1], u); camera.updateProjectionMatrix();
  // gun kicks while firing, one big kick on the jam
  let kick = 0; if (firing) kick = (fr % 2 ? 1 : -1) * 0.012; if (t >= JAM && t < JAM + 0.24) kick = (fr % 2 ? 1 : -1) * 0.05 * (1 - (t - JAM) / 0.24);
  pos.y += kick; look.y += kick * 0.6;
  camera.position.copy(pos); camera.lookAt(look);
  aimSun(clamp(look.x, -20, 20), clamp(look.z, -20, 12));
  const fwd = new THREE.Vector3(); camera.getWorldDirection(fwd); fwd.y = 0; fwd.normalize();
  const right = V(-fwd.z, 0, fwd.x);
  const yaw = Math.atan2(camera.position.x, camera.position.z);
  const face = (m) => { m.rotation.set(0, Math.atan2(camera.position.x - m.position.x, camera.position.z - m.position.z), 0); };

  // ---- soldiers (hidden in the gunner's point of view)
  for (const s of SOLD) {
    s.m.visible = !sh.pov && !(sh.cu && s.who === 'meredith');
    const shock = t >= JAM + 0.05, blink = ((fr + s.phase) % 97) < 4;
    setMap(s.m, s.tx[shock ? 'shock' : blink ? 'blink' : 'normal']);
    face(s.m); s.m.scale.x = right.dot(V(0, 0, -1)) > 0 ? -1 : 1;   // head toward north on screen
  }
  cuCard.visible = !!sh.cu; face(cuCard); setMap(cuCard, CU.grim);
  // ---- emus
  for (let i = 0; i < N; i++) {
    const e = E[i], s = pz(e, t);
    if (!s.vis) { tmpM.makeScale(0, 0, 0); emus.setMatrixAt(i, tmpM); blobs.setMatrixAt(i, tmpM); continue; }
    const d = V(s.dx, 0, s.dz).normalize(), toward = d.dot(fwd);
    let frame;
    const step = Math.floor(t * (s.run ? 7 : 3.6) + e.ph) % 2;
    if (!s.moving && !(e.special && t > 33.5)) frame = 4;
    else if (e.special && t > 33.55) frame = 8;
    else if (s.run && toward > 0.55) frame = 6 + step;
    else if (toward < -0.6) frame = 4 + step;
    else frame = (s.run ? 2 : 0) + step;
    if (i === 0 && sh.hero) frame = 8;
    if (i < 3 && t < 16.25 && t > e.rise) frame = 4;
    aFrame.array[i] = frame; aFlip.array[i] = (frame < 4 && d.dot(right) > 0) ? 1 : 0;
    const bob = s.moving ? Math.abs(Math.sin((t * (s.run ? 7 : 3.6) + e.ph) * Math.PI)) * (s.run ? .07 : .035) : 0;
    tmpQ.setFromAxisAngle(UP, Math.atan2(camera.position.x - s.x, camera.position.z - s.z)); tmpS.setScalar(e.sc);
    tmpM.compose(V(s.x, s.y + bob, s.z), tmpQ, tmpS); emus.setMatrixAt(i, tmpM);
    tmpM.compose(V(s.x, 0.03 + Math.max(0, s.y), s.z), new THREE.Quaternion(), V(e.sc, 1, e.sc * .7)); blobs.setMatrixAt(i, s.y < -0.5 ? new THREE.Matrix4().makeScale(0, 0, 0) : tmpM);
    const kick = s.y < -0.3 ? 0 : s.run ? .55 + .7 * Math.abs(Math.sin((t * 7 + e.ph) * Math.PI)) : s.moving ? .28 * Math.abs(Math.sin((t * 3.6 + e.ph) * Math.PI)) : 0;
    tmpM.compose(V(s.x - d.x * .5, 0.22 + kick * .15, s.z - d.z * .5), tmpQ, V(kick * 1.3, kick, 1)); dust.setMatrixAt(i, tmpM);
  }
  emus.instanceMatrix.needsUpdate = blobs.instanceMatrix.needsUpdate = dust.instanceMatrix.needsUpdate = aFrame.needsUpdate = aFlip.needsUpdate = true;
  for (const b of birds) { const a = b.ph + t * b.sp; b.m.position.set(b.c.x + Math.cos(a) * b.r, b.h + Math.sin(t * .7 + b.ph) * .8, b.c.z + Math.sin(a) * b.r);
    face(b.m); b.m.material.map = birdTx[Math.floor(t * 5 + b.ph * 3) % 2]; b.m.scale.x = Math.sin(a) > 0 ? -1 : 1; }
  // ---- effects
  flash.visible = firing && fr % 3 !== 2;
  if (flash.visible) { flash.position.copy(MUZZLE); face(flash); flash.rotation.z = hash(fr) * 6.28; flash.scale.setScalar(.7 + hash(fr + 7) * .6); }
  for (const p of PUFF) { const a = t - p.t0; p.m.visible = a > 0 && a < 0.9 && p.t0 < JAM; if (!p.m.visible) continue;
    p.m.position.set(p.x, 0.25 + a * .6, p.z); face(p.m); const sc = .4 + smooth(a / .5) * 1.1; p.m.scale.setScalar(sc); p.m.material.opacity = 1 - smooth((a - .35) / .55); }
  for (const c of CAS) { const a = t - c.t0; c.c.visible = a > 0 && c.t0 < JAM; if (!c.c.visible) continue;
    const ft = Math.min(a, 0.55); c.c.position.set(0.32 + c.vx * ft, Math.max(0.03, 0.62 + c.vy * ft - 4.9 * ft * ft), 8.2 + c.vz * ft); c.c.rotation.set(a * 20, a * 13, 0); }
  windWheel.rotation.z = -t * 1.6;
  // ---- depth of field on close-ups
  bokeh.enabled = !!(sh.dof || sh.hero);
  if (bokeh.enabled) { const tgt = sh.hero ? (() => { const e = pz(E[0], t); return V(e.x, 1.62, e.z); })() : sh.dof();
    bokeh.uniforms.focus.value = camera.position.distanceTo(tgt); bokeh.uniforms.aperture.value = 0.006; bokeh.uniforms.maxblur.value = 0.011; }
  // ---- title + fades
  const ti = smooth((t - 34.3) / 0.35); titleEl.style.opacity = ti; titleEl.style.transform = `scale(${lerp(1.25, 1, ti)})`;
  grade.uniforms.uFade.value = 1 - smooth(t / 0.45) + smooth((t - (END - 0.5)) / 0.5);
  composer.render();
  return renderer.getContext().getParameter(renderer.getContext().RENDERER);
};
window.END = END;
window.ready = true;
