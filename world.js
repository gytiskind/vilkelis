import { THREE, G, PIECES, piece, Spring, Hang, Flap, sheetGeo, paper, halo, glowDisc, dotTex, ss, mix, calm, still, texture } from './engine.js';
export const W = { flaps: [], hangs: [], wide: null, theta: 0 };
const C = h => new THREE.Color(h), mix3 = (o, a, b, c, x, y, z) => o.setRGB(a.r * x + b.r * y + c.r * z, a.g * x + b.g * y + c.g * z, a.b * x + b.b * y + c.b * z);

export function initWorld(canvas) {
  const r = W.r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: !!W.film });
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.info.autoReset = false;
  const s = W.scene = new THREE.Scene(); s.background = C('#bfe0ee'); W.cam = new THREE.PerspectiveCamera(30, 1, 1, 160);
  W.hemi = new THREE.HemisphereLight(0xffffff, 0xcdb58a, 1.6); W.key = new THREE.DirectionalLight(0xfff2da, 2.6); const k = W.key; k.castShadow = true; k.shadow.mapSize.setScalar(W.lowShadow ? 1024 : 2048); k.shadow.radius = 3.2; k.shadow.bias = -.0006; k.shadow.normalBias = .03;
  W.fire = new THREE.PointLight(0xff8a2a, 0, 6.6, 1.5); s.add(W.hemi, k, k.target, W.fire); W.root = new THREE.Group(); s.add(W.root);
  W.glow = dotTex([[0, 'rgba(255,255,255,1)'], [.18, 'rgba(255,255,255,.55)'], [.45, 'rgba(255,255,255,.16)'], [1, 'rgba(255,255,255,0)']]);
  W.lineMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .55 });
}
export function shadowBox(w, h, d = 60) { const c = W.key.shadow.camera; c.left = -w; c.right = w; c.top = h; c.bottom = -h * .55; c.near = 1; c.far = d; c.updateProjectionMatrix(); }

export const soon = n => texture(n).then(() => W.r.initTexture(G.tex[n])).catch(() => { });

const cam = W.camS = Object.fromEntries('tx ty tz el az w h fov'.split(' ').map(k => [k, new Spring(k === 'fov' ? 30 : 0, 5.2, 4.4)])); export const lean = W.lean = { x: 0, y: 0, sx: 0, sy: 0 }; W.shake = 0; W.capPx = 120;
export function shot(o, snap, speed = 1) { if ('w' in o && !('fov' in o)) o = { ...o, fov: 30 }; for (const k in o) { const s = cam[k]; if (!s) continue; s.k = 5.2 * speed * speed; s.c = 4.5 * speed; s.q = undefined; snap ? s.set(o[k]) : s.t = o[k]; } }
export function glide(o, snap, speed) { if (!still) { W.moves = (W.moves || 0) + !snap; return shot(o, snap, speed); } const v = Math.min(Math.max(speed ?? .8, .75), .9), now = Object.keys(cam).map(k => [cam[k], cam[k].t, cam[k].q ?? cam[k].t, k in o || (k === 'fov' && 'w' in o)]); shot(o, snap, v); if (snap) return; let far = 0; for (const [s, t, goal, asked] of now) { s.m = 3 * v; if (!asked) { s.q = goal; continue; } if (s.t !== goal) far = 1; s.q = s.t; s.t = t; } W.moves = (W.moves || 0) + far; }
export function resize() {
  const w = innerWidth, h = innerHeight; W.vw = w; W.vh = h; W.wide ??= w / h > 1; /* the book is laid out once, for a tall or a wide page */ W.capPx = h < 500 ? 78 : w < 900 ? 132 : 128; W.pr = Math.min(devicePixelRatio || 1, W.maxPr || 2); W.r.setPixelRatio(W.pr); W.r.setSize(w, h, false); W.cam.aspect = w / h; W.cam.updateProjectionMatrix();
}
export function camStep(dt, T) {
  for (const k in cam) { const s = cam[k]; if (s.q !== undefined) s.t += (s.q - s.t) * (1 - Math.exp(-dt * s.m)); s.step(dt); } const L = lean, f = 1 - Math.exp(-dt * 3.2); L.sx += (L.x - L.sx) * f; L.sy += (L.y - L.sy) * f;
  const c = W.cam; if (Math.abs(c.fov - cam.fov.x) > .01) { c.fov = cam.fov.x; c.updateProjectionMatrix(); } const tv = Math.tan(c.fov * Math.PI / 360), cap = W.capPx, vis = Math.max(.4, (W.vh - cap) / W.vh), dist = Math.max(cam.w.x / (2 * tv * c.aspect), cam.h.x / (2 * tv * vis));
  const q = calm ? .25 : 1, idle = calm ? 0 : Math.sin(T * .23) * .02, az = cam.az.x - L.sx * .2 * q + idle, el = Math.max(.06, cam.el.x + L.sy * .1 * q + (calm ? 0 : Math.sin(T * .31) * .008)); W.shake *= Math.exp(-dt * 2.6); const sh = calm ? 0 : W.shake;
  c.position.set(cam.tx.x + Math.sin(az) * Math.cos(el) * dist + Math.sin(T * 71) * sh * .05, cam.ty.x + Math.sin(el) * dist + Math.sin(T * 83) * sh * .05, cam.tz.x + Math.cos(az) * Math.cos(el) * dist); c.lookAt(cam.tx.x, cam.ty.x, cam.tz.x);
  c.setViewOffset(W.vw, W.vh, 0, cap / 2, W.vw, W.vh); c.updateMatrixWorld();
}
export function viewOf(o) { const tv = Math.tan((o.fov || 30) * Math.PI / 360), as = W.vw / W.vh, vis = Math.max(.4, (W.vh - W.capPx) / W.vh), d = Math.max(o.w / (2 * tv * as), o.h / (2 * tv * vis)), y = o.ty + Math.sin(o.el) * d, z = o.tz + Math.cos(o.el) * d; return (px, py, pz) => [px - o.tx, ((y - py) * Math.sin(o.el) + (z - pz) * Math.cos(o.el)) * tv * as]; }
const v = new THREE.Vector3(); export function toScreen(o, x = 0, y = 0, z = 0) { o.isObject3D ? (v.set(x, y, z), o.localToWorld(v)) : v.set(...o); v.project(W.cam); return [(v.x + 1) / 2 * W.vw, (1 - v.y) / 2 * W.vh, v.z]; }
const ray = W.ray = new THREE.Raycaster(); export function rayAt(x, y) { ray.setFromCamera({ x: x / W.vw * 2 - 1, y: 1 - y / W.vh * 2 }, W.cam); return ray; }

const P = { sky: [C('#e4f0ff'), C('#ffb59a'), C('#4a68c8')], gnd: [C('#d9c49a'), C('#a86a78'), C('#2b3a7c')], bg: [C('#bfe0ee'), C('#e08d74'), C('#0b1130')], sunLow: C('#ff7a35'), sunHi: C('#fff1d6'), moon: C('#a6c0ff') }; const light = { p: new THREE.Vector3() };
export function setLight(th, reach = 1) {
  const c = Math.cos(th), s = Math.sin(th), day = ss(.06, .78, c), night = ss(.1, -.55, c), dusk = 1 - Math.min(1, day + night), n = day + night + dusk, K = [day / n, dusk / n, night / n]; W.day = day; W.night = night; W.dusk = dusk;
  mix3(W.hemi.color, ...P.sky, ...K); mix3(W.hemi.groundColor, ...P.gnd, ...K); W.hemi.intensity = 1.75 * K[0] + 1.75 * K[1] + 1.5 * K[2]; mix3(W.scene.background, ...P.bg, ...K);
  if (c > -.2) { W.key.color.copy(P.sunLow).lerp(P.sunHi, ss(0, .55, c)); W.key.intensity = 2.9 * ss(-.2, .22, c); light.p.set(s * 13, Math.max(2.6, c * 13), mix(3.5, 9.5, ss(0, .6, c))); }
  else { W.key.color.copy(P.moon); W.key.intensity = 3.3 * ss(.2, .75, -c); light.p.set(-s * 9, Math.max(4, -c * 9.5), -8.5); }
  W.key.position.copy(light.p).multiplyScalar(reach).add(W.key.target.position); G.sun.value.copy(light.p); G.edge.value = .62 * night + .12 * dusk; const S = W.sky; if (S) S.wheel.u.uGlow.value = .3 * dusk + .16 * night;
}

export async function buildSky(parent) {
  await Promise.all([texture('wheel'), texture('a1')]); const S = W.sky = { g: new THREE.Group(), a: new Spring(-.62, 34, 9.5), on: 0, moonK: new Spring(1, 20, 7), sunK: new Spring(1, 40, 9), gh: 0 }; S.g.position.set(0, 1.1, -3.6); parent.add(S.g); S.rise = new Spring(0, 26, 5);
  S.wheel = piece('wheel', { rows: 1, th: .12, at: [11.5, 11.5], noBack: true, cast: false, grain: .35 }); S.g.add(S.wheel);
  S.sun = new THREE.Group(); S.moon = new THREE.Group(); const sun = S.sunM = piece('sun', { rows: 1, at: [1.25, 1.25] }), moon = S.moonM = piece('moon', { rows: 1, at: [1.05, 1.05] }); S.sunH = glowDisc('#ffcf70', 9, W.glow); S.moonH = glowDisc('#9fbcff', 11, W.glow); S.sunH.position.z = S.moonH.position.z = -.14; S.sunH.renderOrder = S.moonH.renderOrder = 1; S.sun.add(sun, S.sunH); S.moon.add(moon, S.moonH); S.g.add(S.sun, S.moon);
  S.ghost = [['sun', 1.25], ['moon', 1.05]].map(([n, r]) => { const m = piece(n, { rows: 1, at: [r, r], cast: false, recv: false, noBack: true }); m.material.transparent = true; m.material.depthWrite = false; m.material.opacity = 0; m.u.uGlow.value = .5; m.visible = false; m.renderOrder = 2; S.g.add(m); return m; });
  const shp = new THREE.BufferGeometry(), vs = []; for (let i = 0; i < 10; i++) { const a = i / 10 * 6.2832, b = (i + 1) / 10 * 6.2832, ra = i % 2 ? .42 : 1, rb = i % 2 ? 1 : .42; vs.push(0, 0, 0, Math.sin(a) * ra, Math.cos(a) * ra, 0, Math.sin(b) * rb, Math.cos(b) * rb, 0); } for (let i = 0; i < vs.length; i += 9) { const t = [vs[i + 3], vs[i + 4], 0]; vs[i + 3] = vs[i + 6]; vs[i + 4] = vs[i + 7]; vs[i + 6] = t[0]; vs[i + 7] = t[1]; }
  shp.setAttribute('position', new THREE.Float32BufferAttribute(vs, 3)); const N = 150, sm = S.starMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false }); sm.onBeforeCompile = s => { s.uniforms.uT = G.time; s.uniforms.uN = S.starU; s.vertexShader = 'uniform float uT,uN; varying float vK;\n' + s.vertexShader.replace('#include <begin_vertex>', 'float ph=float(gl_InstanceID)*2.399; float tw=.62+.38*sin(uT*(.9+fract(ph)*1.6)+ph*3.); float on=smoothstep(fract(ph*.37)*.75,fract(ph*.37)*.75+.25,uN); vK=tw*on; vec3 transformed=position*(.55+.45*tw)*on;'); s.fragmentShader = 'varying float vK;\n' + s.fragmentShader.replace('#include <color_fragment>', 'diffuseColor.rgb=mix(vec3(1.,.93,.7),vec3(.85,.92,1.),fract(vK*7.)); diffuseColor.a=vK;'); }; S.starU = { value: 0 };
  const st = S.stars = new THREE.InstancedMesh(shp, sm, N), M = new THREE.Matrix4(), rnd = (() => { let s = 11; return () => (s = (s * 16807) % 2147483647) / 2147483647; })(); for (let i = 0; i < N; i++) { const a = Math.PI + (rnd() - .5) * 2.05, r = 2.2 + Math.sqrt(rnd()) * 9; const z = i < 14 ? .16 : .045 + rnd() * .05; M.makeScale(z, z, 1).setPosition(Math.sin(a) * r, Math.cos(a) * r, .14); st.setMatrixAt(i, M); } st.frustumCulled = false; S.wheel.add(st);
  S.fit = () => { [S.rx, S.ry] = W.wide ? [8.2, 5.7] : [3.7, 5.4]; S.ry += S.tall || 0; { const [k, a] = W.wide ? [1.42, 1.75] : [1, .9]; S.wheel.scale.set(k * Math.max(1, W.vw / W.vh / a), k * Math.max(1, W.vw / W.vh / a), 1); } S.notch = Math.PI + Math.asin((W.wide ? 1.1 : .88) / S.rx); }; S.fit(); return S;
}
function ghostStep(S, dt) { const g = S.gh, m = g && S.ghost[g.moon ? 1 : 0]; for (const x of S.ghost) x.visible = x === m && g.o > .02; if (!m) return; m.material.opacity = g.o * .55; m.position.set(Math.sin(g.a) * S.rx, Math.cos(g.a) * S.ry, .36); m.scale.setScalar(g.moon ? S.moonK.x * .85 : 1); m.u.uGlow.value = g.moon ? 1.1 : .5; }
export function skyStep(dt, T) {
  const S = W.sky; if (!S) return; let up = S.rise.step(dt); if (!S.rise.t && up < 0) { S.rise.set(0); up = 0; } S.g.visible = up > .01; S.g.rotation.x = -(1 - up) * Math.PI / 2; S.g.scale.setScalar(Math.max(.01, ss(0, .75, up))); /* it opens like a fan as it stands up, so that its lower half never lies over the ground */ if (!S.g.visible) return;
  const a = S.held ? S.a.follow(dt) : S.a.step(dt), c = Math.cos(a), s = Math.sin(a), k = S.moonK.step(dt), sk = Math.max(.001, S.sunK.step(dt)); S.sun.scale.setScalar(sk); ghostStep(S, dt); S.wheel.rotation.z = -a; S.sun.position.set(s * S.rx, c * S.ry, .32); S.moon.position.set(-s * S.rx, -c * S.ry, .32);
  S.sunM.rotation.z = -a * 1.4 + (calm ? 0 : T * .05); S.moonM.rotation.z = -a * .3; S.moon.scale.setScalar(k * (1 + (W.howl || 0) * .06)); S.sunM.u.uGlow.value = .35 + .2 * ss(.5, -.05, c); S.moonM.u.uGlow.value = .75 * W.night + .1;
  S.sunH.material.opacity = .55 * ss(-.35, .2, c); S.moonH.material.opacity = .62 * W.night * (1 + (W.howl || 0) * .5); S.starU.value = W.night * (S.onS = (S.onS ?? 1) + ((S.starsOn ?? 1) - (S.onS ?? 1)) * (1 - Math.exp(-dt * .8))); S.sun.visible = c > -.75; S.moon.visible = c < .75;
}
