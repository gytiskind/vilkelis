import { THREE, G, PIECES, piece, joint, Spring, Flap, sheetGeo, paper, halo, calm, ss } from './engine.js';
import { W } from './world.js';
const at = (body, sx, sy, ax, ay) => { const [x, y] = joint(body, sx, sy); return [x - ax, y - ay]; };
const base = n => { const d = PIECES[n]; let y = 9; for (let i = 1; i < d.p.length; i += 2) y = Math.min(y, d.p[i]); return [d.w / 2, y + .02]; };

export class Pup extends Flap {
  constructor(x, z, o = {}) {
    super('pup-body', x, z, { rows: 1, wind: 0, k: 58, ...o }); const [ax, ay] = base('pup-body'), J = (n, sx, sy, z, par, px, py) => { const g = new THREE.Group(), m = piece(n, { rows: 1, at: joint(n, sx, sy) }); g.add(m); const p = at('pup-body', sx, sy, ax, ay); g.position.set(p[0] - (px || 0), p[1] - (py || 0), z); par.add(g); g.m = m; return g; };
    const B = this.m, h = this.head = new THREE.Group(), hp = at('pup-body', 430, 408, ax, ay); h.position.set(...hp, .07); B.add(h); const hm = piece('pup-head', { rows: 1, at: joint('pup-head', 430, 408) }); hm.position.z = .05; h.add(hm);
    this.eL = J('pup-earL', 300, 250, 0, h, ...hp); this.eR = J('pup-earR', 490, 165, 0, h, ...hp); this.tail = J('pup-tail', 160, 670, -.055, B);
    const lid = new THREE.CircleGeometry(1, 20), lm = new THREE.MeshLambertMaterial({ color: '#b5b2a9' }); this.lids = [[418, 291, .085, .085], [555, 254, .07, .074]].map(([x, y, a, b]) => { const e = new THREE.Mesh(lid, lm), p = at('pup-body', x, y, ax, ay); e.position.set(p[0] - hp[0], p[1] - hp[1] + b, .108); e.s = [a, b]; const g = new THREE.Group(); g.add(e); h.add(e); return e; });
    const mo = this.mouth = new THREE.Mesh(lid, new THREE.MeshBasicMaterial({ color: '#2a1f33' })), mp = at('pup-body', 536, 372, ax, ay); mo.position.set(mp[0] - hp[0], mp[1] - hp[1], .109); h.add(mo);
    this.sH = new Spring(0, 60, 5); this.sL = new Spring(0, 140, 4.5); this.sR = new Spring(0, 140, 4.5); this.sT = new Spring(0, 50, 2.6); this.blink = 2; this.talk = 0;
  }
  ears(f = 7) { this.sL.v += f; this.sR.v -= f * 1.1; }
  wag() { this.sT.v += 7; } hop() { this.jump = 1e-3; this.ears(5); this.wag(); }
  howl(t = 1.6) { this.howlT = t; }
  step(dt, T) {
    this.m.u.uGlow.value = this.head.children[0].u.uGlow.value = .2 * W.night; super.step(dt, T); if (!this.g.visible) return; this.m.u.uBend.value = 0;
    if (this.jump) { this.jump += dt * 2.3; if (this.jump >= 1) this.jump = 0; } this.lo = (this.lo || 0) + ((this.low ? 1 : 0) - (this.lo || 0)) * (1 - Math.exp(-dt * 9)); this.m.position.y = (this.jump ? Math.sin(this.jump * Math.PI) * .55 : 0) - this.lo * 1.05; if (this.lo > .1 && !calm) { this.eL.rotation.z += 0; this.m.position.x = Math.sin(T * 38) * .012 * this.lo; } else this.m.position.x = 0;
    this.howlT = Math.max(0, (this.howlT || 0) - dt); this.sH.t = this.howlT ? .5 : (calm ? 0 : Math.sin(T * .9) * .025); this.head.rotation.z = this.sH.step(dt);
    this.eL.rotation.z = this.sL.step(dt) - this.sH.v * .03 + (calm ? 0 : Math.max(0, Math.sin(T * .77) - .97) * 6); this.eR.rotation.z = this.sR.step(dt) - this.sH.v * .03; this.tail.rotation.z = this.sT.step(dt) + (calm ? 0 : Math.sin(T * 2.1) * .06);
    this.blink -= dt; if (this.blink < 0) this.blink = 2 + (Math.sin(T * 9.1) + 1) * 1.7; const b = this.blink < .16 ? Math.sin(this.blink / .16 * Math.PI) : 0; for (const e of this.lids) { e.visible = b > .05; e.scale.set(e.s[0] * 1.08, e.s[1] * 2.1 * b * .5 + .001, 1); e.position.z = .108; }
    const o = this.howlT ? .8 : this.talk > 0 ? Math.abs(Math.sin(T * 11) * Math.sin(T * 6.3)) : 0; this.talk -= dt; this.mouth.visible = o > .05; this.mouth.scale.set(.07, .02 + .075 * o, 1);
  }
}
export class Wolf {
  constructor(parent, y, z) {
    this.g = new THREE.Group(); this.g.position.set(-.35, y, z); this.y = y; this.s = 1.12; this.g.scale.setScalar(this.s); parent.add(this.g); const [ax, ay] = base('wolf-body'); this.b = piece('wolf-body', { rows: 1, th: .07 }); this.g.add(this.b);
    const p = at('wolf-body', 500, 480, ax, ay), h = this.h = new THREE.Group(); h.position.set(...p, .08); this.hy = p[1]; h.add(this.hm = piece('wolf-head', { rows: 1, th: .07, at: joint('wolf-head', 500, 480) })); this.g.add(h);
    this.up = new Spring(0, 9, 5.6); this.sh = new Spring(-.72, 24, 4.2); this.sh.x = -.72; this.r = new Spring(0, 60, 4); const m = at('wolf-body', 625, 170, ax, ay); this.mouth = [m[0] - p[0], m[1] - p[1]]; this.g.visible = false; const ej = joint('wolf-head', 526, 212), jj = joint('wolf-head', 500, 480), eg = new THREE.CircleGeometry(.1, 16); eg.scale(1.35, .85, 1); eg.rotateZ(.75); this.eye = new THREE.Mesh(eg, new THREE.MeshBasicMaterial({ color: '#ffd45e' })); this.eye.position.set(ej[0] - jj[0], ej[1] - jj[1], .085); this.eyeH = halo('#ffc04a', 1.5, W.glow); this.eyeH.position.copy(this.eye.position).setZ(.2); h.add(this.eye, this.eyeH); this.look = new Spring(0, 60, 9); for (const x of [this.b, this.hm]) { x.u.uGlow.value = .05; }
    this.halo = halo('#8fb2ff', 7, W.glow); this.halo.position.set(.2, 1.7, -.3); this.g.add(this.halo);
  }
  mouthAt(v) { return this.h.localToWorld(v.set(...this.mouth, .05)); }
  step(dt, T) { this.up.k = this.up.t ? 9 : 36; this.up.c = this.up.t ? 5.6 : 10; const u = this.up.step(dt); this.g.visible = u > .03; if (!this.g.visible) return; this.g.position.y = this.y - (1 - u) * 3.7; this.h.rotation.z = this.sh.step(dt) + (W.howl || 0) * Math.sin(T * 31) * .012; this.r.step(dt); this.g.rotation.z = this.r.x + this.up.v * .01; this.halo.material.opacity = .3 * W.night * Math.min(1, u); { const br = calm ? 0 : Math.sin(T * 1.7) * .012; this.b.scale.set(1 - br * .5, 1 + br, 1); this.h.position.y = this.hy + br * 1.6; } this.bk = (this.bk || 3) - dt; if (this.bk < 0) this.bk = 2.2 + Math.sin(T * 5.3) * .9; const lk = Math.max(0, this.look.step(dt)) * (this.bk < .15 ? .12 : 1); this.eye.visible = lk > .05; this.eye.scale.set(1, lk, 1); this.eyeH.material.opacity = .75 * lk * W.night; const g = .12 + .3 * (W.howl || 0); this.b.u.uGlow.value = this.hm.u.uGlow.value = g; }
}
export const hillY = x => Math.abs(x) >= 4.5 ? 0 : .02 + 3.25 * Math.pow(Math.sin(Math.PI * (x + 4.5) / 9), .86) * (1 + .03 * Math.sin((x + 4.5)));
export class Pack {
  constructor(parent, ridges) {
    const b = PIECES['wolf-body'], h = PIECES['wolf-head'], [ax, ay] = base('wolf-body'), g1 = sheetGeo(b, { rows: 1, noBack: true, at: [ax, ay] }), off = joint('wolf-body', h.off[0], h.off[1] + h.h * h.px), A2 = [ax - off[0], ay - off[1]], g2 = sheetGeo(h, { rows: 1, noBack: true, at: A2 }), geo = new THREE.BufferGeometry();
    for (const [n, k] of [['position', 3], ['normal', 3], ['uv', 2], ['uv1', 2]]) { const A = g1.attributes[n].array, B = g2.attributes[n].array, o = new Float32Array(A.length + B.length); o.set(A); o.set(B, A.length); if (n === 'position') for (let i = A.length + 2; i < o.length; i += 3) o[i] += .06; geo.setAttribute(n, new THREE.BufferAttribute(o, k)); }
    this.m = new THREE.InstancedMesh(geo, paper(G.tex.a2, { h: 9, grain: .3 }), 100); this.m.material.color.setRGB(.62, .74, 1.15); const e = joint('wolf-head', 526, 212), eg = new THREE.CircleGeometry(.13, 10); eg.scale(1.3, .8, 1); eg.rotateZ(.6); eg.translate(e[0] - A2[0], e[1] - A2[1], .2); this.e = new THREE.InstancedMesh(eg, new THREE.MeshBasicMaterial({ color: '#ffd873' }), 100);
    for (const m of [this.m, this.e]) { m.frustumCulled = false; m.visible = false; parent.add(m); } this.t = -1; this.ridges = ridges; this.place();
  }
  place() {
    const L = this.list = []; let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, put = (row, x, y, z, q) => L.push({ row, x, y: row && row < 5 ? Math.max(row === 4 ? -.02 : 0, Math.min(y, hillY(Math.min(4.5, Math.abs(x) + .45)) - .06)) : y, z, s: q * (.9 + r() * .2), f: r() < .4 ? -1 : 1, d: Math.abs(x) * .09 + r() * .25 }), line = (row, n, hw, gap, y, z, q) => { for (let i = 0; i < n; i++) { const t = (i + .5 + (r() - .5) * .35) / n * 2 - 1, x = Math.sign(t) * (gap + Math.abs(t) * (hw - gap)); put(row, x, typeof y === 'function' ? y(x) : y + r() * .1, z, q); } };
    line(0, 10, 3.7, 1.7, x => hillY(x) - .1, -1.32, .4); line(1, 9, 2.4, 0, 1.72, -1.02, .36); line(2, 13, 2.95, 0, 1.08, -.94, .39); line(3, 14, 3.5, 0, .42, -.86, .46); line(4, 16, 4.5, 0, -.02, -.45, .56); const hw = W.wide ? 11 : 5.4; [[2, 14, .44], [1, 12, .38], [0, 12, .32]].forEach(([k, n, q]) => { const R = this.ridges[k]; line(5, n, hw, 3.9, x => R.f(x) - .08, R.z + .14, q); });
  }
  show(on) { this.on = on; this.t = 0; this.m.visible = this.e.visible = true; }
  step(dt, T) {
    if (this.t < 0) return; this.t += dt; const M = this.M ||= new THREE.Matrix4(), R = this.R ||= new THREE.Matrix4(), E = this.E ||= new THREE.Euler(); let i = 0;
    for (const w of this.list) { const t = this.t - (this.on ? w.row * 1.0 + w.d : w.d * .5), u = this.on ? (t < 0 ? 0 : 1 - Math.exp(-5.5 * t) * Math.cos((calm ? 0 : 9) * t)) : (t < 0 ? 1 : Math.exp(-7 * t)), h = this.on ? Math.exp(-Math.pow((t - .75) * 1.5, 2)) : 0; w.u = u; E.set(-(1 - u) * Math.PI / 2, 0, w.f * (h * .2 + (calm ? 0 : Math.sin(T * 1.3 + w.x * 3) * .02))); M.makeRotationFromEuler(E); { const q = Math.min(1, u * 2.5); R.makeScale(w.s * w.f * q, w.s * q, w.s); } M.multiply(R).setPosition(w.x, w.y, w.z); if (u < .02) M.makeScale(0, 0, 0); this.m.setMatrixAt(i, M); const wink = Math.sin(T * .8 + w.x * 7 + w.row) > .985 ? .05 : 1; if (wink < 1 || h > .8 || u < .6) M.makeScale(0, 0, 0); this.e.setMatrixAt(i++, M); }
    this.m.instanceMatrix.needsUpdate = this.e.instanceMatrix.needsUpdate = true; if (!this.on && this.t > 3) { this.t = -1; this.m.visible = this.e.visible = false; }
  }
}
