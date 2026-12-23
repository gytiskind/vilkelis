import * as THREE from './vendor/three.module.min.js';
import { PIECES, AT } from './data.js';
export { THREE, PIECES, AT };
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const still = calm || (q => q.has('film') && !q.has('lively'))(new URLSearchParams(location.search));
export const ss = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
export const mix = (a, b, t) => a + (b - a) * t;
export const G = { edge: { value: 0 }, time: { value: 0 }, cook: { value: 0 }, sun: { value: new THREE.Vector3(0, 1, 0) }, tex: {}, url: {} };
const COOK = `uniform float uCook,uTime; uniform vec3 uSun; varying vec3 vWP;
float cookie(vec3 p){ vec2 q=p.xz-uSun.xz/uSun.y*p.y; q=mat2(.9,-.44,.44,.9)*q; q.x+=sin(uTime*.13)*.35; vec2 d=.5-abs(fract(q/vec2(5.6,7.)+vec2(.18,.4))-.5); float b=smoothstep(.0,.075,d.x)*smoothstep(.0,.06,d.y), l=1.;
 for(int i=0;i<7;i++){ float k=float(i); vec2 c=vec2(-7.5+k*1.25+sin(uTime*.55+k*1.7)*.4,-7.+mod(k*2.3,3.6)+k*.45+cos(uTime*.43+k)*.3), r=q-c; float a=k*.9+sin(uTime*.6+k)*.25; r=mat2(cos(a),-sin(a),sin(a),cos(a))*r; l*=1.-.62*exp(-dot(r*vec2(1.,2.2),r*vec2(1.,2.2))*.9); }
 return mix(.42,1.06,b)*l; }
`;

export async function texture(name, o = {}) {
  if (G.tex[name]) return G.tex[name];
  const p = G.tex[name] = (async () => {
    const im = new Image(); im.src = G.url[name] || `img/${name}.webp`; await im.decode().catch(() => new Promise((ok, no) => { if (im.complete) return im.naturalWidth ? ok() : no(new Error('no picture ' + name)); im.onload = ok; im.onerror = no; })); const t = new THREE.Texture(im);
    if (!o.data) t.colorSpace = THREE.SRGBColorSpace;
    if (o.repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 4; t.needsUpdate = true; if (o.channel) t.channel = o.channel; return G.tex[name] = t;
  })(); p.catch(() => { delete G.tex[name]; }); return p;
}

const BEND_N = '#include <beginnormal_vertex>\nfloat ky=clamp(position.y/uH,0.,1.); objectNormal.y-=2.*uBend*ky*objectNormal.z;';
const BEND_P = '#include <begin_vertex>\nfloat kz=clamp(position.y/uH,0.,1.); transformed.z+=uBend*uH*kz*kz;';
export function paper(map, o = {}) {
  const m = new THREE.MeshLambertMaterial({ map, normalMap: G.tex.grain, color: o.color || 0xffffff, transparent: !!o.transparent, opacity: o.opacity ?? 1 });
  m.normalScale.setScalar(o.grain ?? .3); const u = m.u = { uBend: { value: 0 }, uH: { value: o.h || 1 }, uGlow: { value: 0 } };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u, { uEdge: G.edge, uCook: G.cook, uTime: G.time, uSun: G.sun });
    s.vertexShader = 'uniform float uBend,uH; varying vec3 vWP;\n' + s.vertexShader.replace('#include <beginnormal_vertex>', BEND_N).replace('#include <begin_vertex>', BEND_P).replace('#include <project_vertex>', '#include <project_vertex>\nvec4 wq=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwq=instanceMatrix*wq;\n#endif\nvWP=(modelMatrix*wq).xyz;');
    s.fragmentShader = 'uniform float uEdge,uGlow;\n' + COOK + s.fragmentShader.replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nif(uCook>.01) reflectedLight.directDiffuse*=mix(1.,cookie(vWP),uCook);').replace('#include <emissivemap_fragment>',
      'float ed=smoothstep(.62,.86,min(diffuseColor.r,diffuseColor.b)); totalEmissiveRadiance+=ed*uEdge*vec3(.36,.5,.86)+diffuseColor.rgb*uGlow;');
  };
  m.customProgramCacheKey = () => 'paper'; return m;
}
function depthMat(u) {
  const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  m.onBeforeCompile = s => { Object.assign(s.uniforms, { uBend: u.uBend, uH: u.uH }); s.vertexShader = 'uniform float uBend,uH;\n' + s.vertexShader.replace('#include <begin_vertex>', BEND_P); };
  m.customProgramCacheKey = () => 'paperdepth'; return m;
}

const clipY = (P, y, up) => { const o = []; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], ia = up ? a.y >= y : a.y <= y, ib = up ? b.y >= y : b.y <= y; if (ia) o.push(a); if (ia !== ib) { const t = (y - a.y) / (b.y - a.y); o.push(new THREE.Vector2(a.x + (b.x - a.x) * t, y)); } } return o; };
export function sheetGeo(d, o = {}) {
  const th = o.th ?? .05, rows = o.rows ?? 5; let P = []; for (let i = 0; i < d.p.length; i += 2) P.push(new THREE.Vector2(d.p[i], d.p[i + 1]));
  if (THREE.ShapeUtils.area(P) < 0) P.reverse();
  let y0 = 1e9, y1 = -1e9; for (const v of P) { y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); }
  const [ox, oy] = o.at || [d.w * .5, y0 + .02], pos = [], nor = [], uv = [], uv1 = [], U = v => [d.uv[0] + v.x / d.w * d.uv[2], d.uv[1] + v.y / d.h * d.uv[3]];
  const kraft = AT[d.t] ? [35 / 2048, 1 - 53 / AT[d.t]] : null;
  const add = (x, y, z, n, t) => { pos.push(x - ox, y - oy, z); nor.push(...n); uv.push(...t); uv1.push(x * .34, (y + z) * .34); };
  for (let r = 0; r < rows; r++) {
    const a = y0 + (y1 - y0) * r / rows, b = y0 + (y1 - y0) * (r + 1) / rows; let Q = P; if (rows > 1) { if (r) Q = clipY(Q, a, true); if (r < rows - 1) Q = clipY(Q, b, false); }
    if (Q.length < 3) continue;
    for (const f of THREE.ShapeUtils.triangulateShape(Q, [])) { const v = f.map(i => Q[i]); if (THREE.ShapeUtils.area(v) < 0) v.reverse(); for (const q of v) add(q.x, q.y, th, [0, 0, 1], U(q)); if (!o.noBack) for (const q of [v[0], v[2], v[1]]) add(q.x, q.y, 0, [0, 0, -1], kraft || U(q)); }
  }
  for (let i = 0; i < P.length; i++) {
    const a = P[i], b = P[(i + 1) % P.length], dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1, n = [dy / l, -dx / l, 0], ua = U(a), ub = U(b);
    add(a.x, a.y, 0, n, ua); add(b.x, b.y, 0, n, ub); add(b.x, b.y, th, n, ub); add(a.x, a.y, 0, n, ua); add(b.x, b.y, th, n, ub); add(a.x, a.y, th, n, ua);
  }
  const g = new THREE.BufferGeometry(), F = (n, a, k) => g.setAttribute(n, new THREE.Float32BufferAttribute(a, k)); F('position', pos, 3); F('normal', nor, 3); F('uv', uv, 2); F('uv1', uv1, 2); g.h = y1 - y0; g.computeBoundingSphere(); return g;
}
const geoCache = new Map();
export function piece(name, o = {}) {
  const d = PIECES[name], key = name + JSON.stringify([o.th, o.rows, o.at, o.noBack]); let g = geoCache.get(key); if (!g) geoCache.set(key, g = sheetGeo(d, o));
  const m = new THREE.Mesh(g, paper(G.tex[d.t], { h: g.h, grain: o.grain, color: o.color })); m.castShadow = o.cast !== false; m.receiveShadow = o.recv !== false;
  if (m.castShadow) m.customDepthMaterial = depthMat(m.material.u); m.name = name; m.u = m.material.u; return m;
}
export function merge(ms, parent) {
  parent.updateWorldMatrix(true, false); const inv = parent.matrixWorld.clone().invert(), A = {}; for (const m of ms) { m.updateWorldMatrix(true, false); const g = m.geometry.clone().applyMatrix4(inv.clone().multiply(m.matrixWorld)); for (const n of ['position', 'normal', 'uv', 'uv1']) (A[n] ||= []).push(...g.attributes[n].array); g.dispose(); m.removeFromParent(); }
  const g = new THREE.BufferGeometry(); for (const n in A) g.setAttribute(n, new THREE.Float32BufferAttribute(A[n], n.startsWith('uv') ? 2 : 3)); const o = new THREE.Mesh(g, ms[0].material); o.castShadow = ms[0].castShadow; o.receiveShadow = ms[0].receiveShadow; o.name = 'merged'; parent.add(o); return o;
}
export const joint = (n, sx, sy) => { const d = PIECES[n]; return [(sx - d.off[0]) / d.px, d.h - (sy - d.off[1]) / d.px]; };

export class Spring {
  constructor(v = 0, k = 70, c = 7) { this.x = this.t = v; this.v = 0; this.k = k; this.c = calm ? 2 * Math.sqrt(k) : c; }
  step(dt) { const n = Math.ceil(dt / .009), h = dt / n, c = calm ? Math.max(this.c, 2 * Math.sqrt(this.k)) : this.c; /* less motion: no overshoot, whatever damping the scene asks for */ for (let i = 0; i < n; i++) { this.v += ((this.t - this.x) * this.k - this.v * c) * h; this.x += this.v * h; } if (this.v > .04 || this.v < -.04) G.stir = 1; /* something moves: its shadow goes with it (main.js frame) */ return this.x; }
  follow(dt) { const x0 = this.x; this.x += (this.t - this.x) * (1 - Math.exp(-dt / .012)); const v = dt ? (this.x - x0) / dt : 0; this.v += (v - this.v) * (1 - Math.exp(-dt / .05)); if (v) G.stir = 1; return this.x; }
  set(v) { this.x = this.t = v; this.v = 0; }
}
export class Flap {
  constructor(name, x, z, o = {}) {
    this.name = name; this.o = o; this.g = new THREE.Group(); this.g.position.set(x, o.y || 0, z); this.s = o.s || 1; this.g.scale.setScalar(this.s); this.dir = o.dir || -1; this.lean = o.lean || 0;
    this.m = o.mesh || piece(name, o); if (o.flip) this.m.scale.x = -1; this.h = new THREE.Group(); this.h.add(this.m); this.g.add(this.h); const w = PIECES[name]?.w || 1;
    this.a = new Spring(0, o.k || 62 / Math.sqrt(w * this.s / 2), o.c || 5.2); this.r = new Spring(0, 90, 3.2); this.b = new Spring(0, 120, 5); this.t = -1; this.ph = x * 1.7 + z; this.wind = o.wind ?? .01; this.g.visible = false; this.w = w * this.s;
  }
  pop(d = 0, v = 1) { this.t = d; this.goal = v; return this; }
  push(f) { if (this.a.x < .6) return; const k = calm ? .3 : 1; this.r.v += f * k; this.b.v += Math.abs(f) * 1.6 * k; }
  step(dt, T) {
    if (this.t >= 0 && (this.t -= dt) < 0) { this.a.t = this.goal; this.onpop?.(); if (this.goal && !this.a.x) this.a.v = 1.2; }
    if (this.goal === 0 && this.a.x < .36 && this.a.v < -4.5) this.a.v = -4.5; /* a small sheet folds so fast that its last third was gone between two frames */ let a = this.a.step(dt); if (this.goal === 0 && a < 0) { this.a.set(0); a = 0; } const up = Math.min(1, a); this.g.visible = a > .015 || !!this.o.keep; if (!this.g.visible) return;
    if (!this.o.keep) { const e = this.e = (this.e ?? .32) + ((this.goal === 0 ? .7 : .32) - (this.e ?? .32)) * (1 - Math.exp(-dt * 16)); /* folding, it is pulled into its slot early: a big sheet does not sweep through its neighbours */ this.h.scale.y = Math.max(.001, ss(.012, e, a)); this.h.scale.z = Math.max(.12, ss(0, .2, a)); } /* it comes out of its fold line and goes back into it: a sheet never lies there whole from one frame to the next */ this.r.step(dt); this.b.step(dt);
    this.g.rotation.x = this.dir * (1 - (a > 1 ? 1 + (a - 1) * .55 : a)) * Math.PI / 2 - this.lean * up; /* it swings past its place, but never so far that it lies down on its face */ this.g.rotation.z = this.r.x + (calm ? 0 : Math.sin(T * 1.1 + this.ph) * this.wind * up);
    this.m.u.uBend.value = this.b.x * .5 - this.dir * this.a.v * .035 + (calm ? 0 : Math.sin(T * 1.6 + this.ph) * this.wind * 1.4);
  }
}
export class Hang {
  constructor(name, x, y, z, o = {}) {
    this.name = name; this.o = o; this.g = new THREE.Group(); this.g.position.set(x, y + 9, z); this.sw = new THREE.Group(); this.g.add(this.sw); this.y = y; const d = PIECES[name]; this.m = piece(name, { rows: 1, at: [d.w / 2, d.h - .06], ...o }); this.m.scale.setScalar(o.s || 1); this.m.position.y = -9; this.sw.add(this.m);
    const l = new THREE.Mesh(thread, o.lineMat); l.position.y = -9 + 4.5 - .02; l.scale.y = 9; this.sw.add(l); this.p = new Spring(o.up ?? 0, 26, 3.4); this.r = new Spring(0, 9, .7); this.spin = new Spring(0, 22, 1.6); this.ph = x * 2.1 + z; this.t = -1;
  }
  drop(d, v) { this.t = d; this.goal = v; }
  push(f) { this.r.v += f * .35; this.spin.v += f * 3.4; }
  step(dt, T) { if (this.t >= 0 && (this.t -= dt) < 0) this.p.t = this.goal; this.g.position.y = this.y + 9 + this.p.step(dt); this.g.visible = this.p.x < (this.o.hideAt ?? 99) * (this.goal > 12 ? 2.4 : 1); /* a goal beyond 12 = up and out of a picture that opens wide meanwhile */ this.r.step(dt); this.sw.rotation.z = this.r.x * .06 + (calm ? 0 : Math.sin(T * .55 + this.ph) * .012); this.m.rotation.y = this.spin.step(dt) + (calm ? 0 : Math.sin(T * .8 + this.ph) * (this.o.turn ?? .22)); }
}
export const thread = new THREE.BoxGeometry(.012, 1, .012);
export function dotTex(stops, s = 128) { const c = document.createElement('canvas'); c.width = c.height = s; const x = c.getContext('2d'), g = x.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2); for (const [a, b] of stops) g.addColorStop(a, b); x.fillStyle = g; x.fillRect(0, 0, s, s); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
export function glowDisc(color, s, tex) { const m = new THREE.Mesh(new THREE.PlaneGeometry(s, s), new THREE.MeshBasicMaterial({ map: tex, color, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 })); return m; }
export function halo(color, s, tex) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 })); m.scale.setScalar(s); return m; }

const HOLE = new THREE.ShaderMaterial({ vertexShader: 'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'void main(){gl_FragColor=vec4(0.);}', blending: THREE.NoBlending, side: THREE.DoubleSide }), shade = back => { const m = new THREE.ShadowMaterial({ color: '#3d6494', opacity: .16 }); if (back) m.onBeforeCompile = s => { s.vertexShader = 'varying float vBack;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvBack = position.y;'); s.fragmentShader = 'varying float vBack;\n' + s.fragmentShader.replace('( 1.0 - getShadowMask() )', `( 1.0 - getShadowMask() ) * smoothstep(${(back + .6).toFixed(2)}, ${(back - 2.4).toFixed(2)}, vBack)`); }; return m; };
export function openSky(w, h, back) { const own = window.vkGround && window.vkGround !== 'sky' && window.vkGround, g = new THREE.Group(), a = new THREE.PlaneGeometry(w, h), b = new THREE.Mesh(a, own ? new THREE.MeshLambertMaterial({ color: own }) : HOLE), s = new THREE.Mesh(a, shade(back)); a.translate(0, h / 2, 0); s.position.z = .02; if (own) b.receiveShadow = true; else s.receiveShadow = true; s.visible = !own; b.name = s.name = 'sky-floor'; g.add(b, s); return g; }

export function flat(w, h, map, o = {}) {
  const g = new THREE.PlaneGeometry(w, h, 1, o.rows || 1); g.translate(0, h / 2, 0); if (o.back) { g.rotateY(Math.PI); const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, 1 - u.getX(i)); } const u = g.attributes.uv, p = g.attributes.position, u1 = new Float32Array(u.count * 2);
  for (let i = 0; i < u.count; i++) { if (o.flipV) u.setXY(i, u.getX(i), 1 - u.getY(i)); if (o.rep) u.setXY(i, u.getX(i) * w / o.rep, u.getY(i) * h / o.rep); u1[i * 2] = p.getX(i) * .34; u1[i * 2 + 1] = p.getY(i) * .34; } g.setAttribute('uv1', new THREE.BufferAttribute(u1, 2));
  const m = new THREE.Mesh(g, paper(map, { h, grain: o.grain ?? .35, color: o.color })); m.receiveShadow = true; m.castShadow = !!o.cast; if (o.cast) m.customDepthMaterial = depthMat(m.material.u); m.u = m.material.u; return m;
}
