import { THREE, G, PIECES, piece, Spring, Flap, paper, calm, ss } from '../../engine.js';
import { W } from '../../world.js'; import * as S from '../../sound.js';
const V = new THREE.Vector3(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), one = new THREE.Vector3();
class Bird {
  constructor(par, i) { this.i = i; this.g = new THREE.Group(); this.b = piece('bird', { rows: 1, th: .03, at: [.65, .3] }); this.g.add(this.b); this.w = [-1, 1].map(s => { const h = new THREE.Group(), m = piece('wing', { rows: 1, th: .02, at: [.31, .06] }); m.rotation.x = 0; h.position.set(-.05, .1, .02 + s * .03); h.add(m); h.s = s; this.g.add(h); return h; }); this.g.scale.setScalar(.72 - i * .05); this.s = i * 2.1; this.scare = 0; this.up = 0; par.add(this.g); this.b.userData.own = this; this.w.forEach(w => w.userData.own = this); }
  away() { return X?.away; }
  tap() { this.scare = 1; S.play('turn', { rate: 1.5, gain: .6 }); }
  step(dt, T) { const day = this.away() ? 0 : ss(.25, .7, W.day) * (W.sky.rise.x > .8 ? 1 : 0); this.up += (day - this.up) * (1 - Math.exp(-dt * .9)); this.g.visible = this.up > .03 && !!W.sky.rise.t; if (!this.g.visible) return; for (const m of [this.b, ...this.w.map(w => w.children[0])]) m.castShadow = this.up > .6; this.scare *= Math.exp(-dt * .9); const sp = .16 * (1 + this.scare * 3), hw = W.wide ? 11 : 6.4; this.s += dt * sp * 2.2; const a = this.s, x = Math.sin(a) * hw, dx = Math.cos(a), y = 6.6 + (this.i % 3) * .8 + Math.sin(a * 2.3 + this.i) * .7 + this.scare * 1.4 + (1 - this.up) * 7; this.g.position.set(x, y, -2.5 + Math.cos(a) * .5 + this.i * .12); this.g.rotation.y = dx > 0 ? Math.min(0, -.9 + dx * 2) : Math.PI - Math.min(0, -.9 - dx * 2); this.g.rotation.z = Math.cos(a * 2.3 + this.i) * .12 + .06;
    const glide = Math.max(0, Math.sin(T * .7 + this.i * 2)) * (1 - this.scare), f = Math.sin(T * (9 + this.scare * 10) + this.i) * (1 - glide * .85); for (const w of this.w) w.rotation.x = w.s * (.95 + f * .75); }
}
let X; export class Extras {
  constructor(st, add) {
    X = this; this.st = st; const g = st.g; this.birds = Array.from({ length: 3 }, (_, i) => new Bird(g, i));
    this.f = new THREE.Group(); this.f.add(piece('fish', { rows: 1, th: .04, at: [.6, .33] })); this.f.visible = false; g.add(this.f); this.ft = -1; this.rip = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.RingGeometry(.86, 1, 40), new THREE.MeshBasicMaterial({ color: '#f2fbff', transparent: true, depthWrite: false, opacity: 0 })); m.rotation.x = -Math.PI / 2; m.visible = false; m.t = 9; g.add(m); return m; });
    const d = piece('drop', { rows: 1, th: .03, cast: false }); this.dr = new THREE.InstancedMesh(d.geometry, paper(G.tex.a1, { h: 1 }), 16); this.dr.frustumCulled = false; this.dr.visible = false; g.add(this.dr); this.rt = -1;
    this.fl = Array.from({ length: 9 }, (_, i) => { const f = add('fl' + i, ['tulip', 'daisy', 'bell'][i % 3], 0, 4, { s: .8, k: 120, c: 6, wind: .03 }); f.tap = () => { f.pop(0, 0); S.play('pop2', { gain: .4 }); }; return f; }); this.fi = 0; this.peek = [];
    const w = W.wide ? 1 : 0; this.hide(add, 'elnias', -1.35, -.35, { s: .72, near: 2.6, when: 'day' }); this.hide(add, 'lape', .95, .75, { s: .74, near: 1.6 }); this.hide(add, 'ezys', 1.75, 6.9, { s: .8, near: 1.7 }); this.hide(add, 'vovere', -3.05 - w * 2.6, 6.2, { s: .85, near: 1.8, when: 'day' }); this.hide(add, PIECES.peleda ? 'peleda' : 'owl', 3.3 + w * 2.6, 6.6, { s: .8, near: 1.8, when: 'night' }); this.hide(add, 'gandras', -1.75, 3.4, { s: .7, near: 1.1, when: 'day' });
  }
  list(L) { for (const b of this.birds) if (b.g.visible) L.push(b.g); }
  hide(add, name, x, z, o = {}) { if (!PIECES[name]) return; const f = add('p-' + name, name, x, z, { wind: .004, k: 95, c: 6, ...o }); f.near = o.near || 1.7; f.when = o.when; f.tap = () => { f.push(1); S.play('pop3'); f.until = Math.max(f.until, 1.5); }; f.until = -1; this.peek.push(f); return f; }
  look(n, s = 3) { const f = this.peek.find(f => f.name === n); if (f && f.until < 0) { f.pop(0); f.until = s; S.play('pop1', { rate: 1.3, gain: .6 }); } }
  rustle(t) { const p = t.g.position, f = this.peek.filter(f => f.until < 0 && (!f.when || (f.when === 'night') === W.night > .5)).map(f => [Math.hypot(f.g.position.x - p.x, f.g.position.z - p.z), f]).sort((a, b) => a[0] - b[0])[0]; if (f && f[0] < f[1].near) { f[1].pop(.12); f[1].until = 3.4; S.play('pop1', { rate: 1.3 }); } else if (W.day > .5 && t.name !== 'grass') this.birds.forEach(b => { if (Math.random() < .5) b.scare = 1; }); }
  fish(p) { if (this.ft >= 0) return; this.ft = 0; this.fp = [p.x, p.z]; this.ripple(p.x - .5, p.z); S.play('splash'); }
  ripple(x, z) { const r = this.rip.sort((a, b) => b.t - a.t)[0]; r.t = 0; r.position.set(x, .03, z); }
  flower(p) { if (p.z < -.6 || Math.abs(p.x) > 12) return; const f = this.fl[this.fi++ % this.fl.length]; f.g.position.set(p.x, 0, p.z); f.a.set(0); f.pop(0); S.play('chime' + (1 + this.fi % 4), { rate: 1.2, gain: .8 }); }
  rain(c) { this.c = c; this.rt = 0; S.play('splash', { rate: 1.6, gain: .4 }); }
  step(dt, T) {
    for (const b of this.birds) b.step(dt, T); for (const f of this.peek) if (f.until > 0 && (f.until -= dt) <= 0) { f.pop(0, 0); f.until = -1; }
    if (this.ft >= 0) { this.ft += dt * 1.05; const k = this.ft; this.f.visible = k < 1; if (k < 1) { this.f.position.set(this.fp[0] - .55 + k * 1.1, Math.sin(k * Math.PI) * 1.7 - .25, this.fp[1]); this.f.rotation.z = Math.cos(k * Math.PI) * 1.15; this.f.children[0].rotation.y = Math.sin(T * 22) * .25; } else { this.ripple(this.fp[0] + .5, this.fp[1]); this.ft = -1; } }
    for (const r of this.rip) if (r.t < 1.2) { r.t += dt; const k = r.t / 1.2; r.visible = k < 1; r.scale.setScalar(.15 + k * .75); r.material.opacity = .8 * (1 - k); }
    if (this.rt >= 0) { this.rt += dt; const c = this.c.g.position, y0 = this.c.y - .9; this.dr.visible = this.rt < 3; for (let i = 0; i < 16; i++) { const t = this.rt - i * .09, y = y0 - 4.6 * t * t; one.setScalar(t > 0 && y > .1 ? 1 : 0); M.compose(V.set(c.x + Math.sin(i * 4.1) * .75, y, c.z + .3), Q.identity(), one); this.dr.setMatrixAt(i, M); } this.dr.instanceMatrix.needsUpdate = true; if (this.rt > 3) this.rt = -1; }
  }
}
