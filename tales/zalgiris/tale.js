import { THREE, PIECES, piece, Spring, ss, mix, texture, still } from '../../engine.js'; import { W, toScreen, shot } from '../../world.js'; import * as S from '../../sound.js'; import { wait, until, say } from '../../director.js'; import { walk } from '../../stagecraft.js';
import { stage } from '../../stage.js'; import * as mine from './data.js';

export const VID = [['za-film', 'https://youtu.be/eauElHUAmlo', 'Vytautas ir Žalgiris']];

const SHOTS = {
  wide: [{ tx: 0, ty: 3.45, tz: 1, el: .24, az: 0, w: 15, h: 11.2 }, { tx: 0, ty: 4.2, tz: 1, el: .3, az: 0, w: 9.2, h: 14.6 }],
  pup: [{ tx: -2.3, ty: .75, tz: 2.6, el: .16, az: 0, w: 4.2, h: 2.8 }, { tx: -1.3, ty: .8, tz: 2.5, el: .18, az: 0, w: 3.2, h: 4.4 }],
  cousins: [{ tx: -.4, ty: 1.4, tz: .9, el: .2, az: 0, w: 8.6, h: 5.2 }, { tx: -.2, ty: 2.6, tz: 1.2, el: .17, az: 0, w: 4.5, h: 8.0 }],
  river: [{ tx: 0, ty: .7, tz: .1, el: .5, az: 0, w: 10, h: 6 }, { tx: -.1, ty: 2.3, tz: 1.0, el: .3, az: 0, w: 4.8, h: 8.2 }],
  village: [{ tx: .1, ty: 1.2, tz: .5, el: .26, az: 0, w: 8.6, h: 5.2 }, { tx: -.2, ty: 2.5, tz: 1.0, el: .18, az: 0, w: 4.6, h: 8.2 }],
  field: [{ tx: 0, ty: 1.2, tz: .2, el: .36, az: 0, w: 11.4, h: 6.6 }, { tx: 0, ty: 2.4, tz: .8, el: .22, az: 0, w: 5.2, h: 8.6 }],
  ring: [{ tx: 0, ty: .9, tz: -.2, el: .45, az: 0, w: 8.6, h: 6.2 }, { tx: -.3, ty: 2.0, tz: .4, el: .5, az: 0, w: 5.4, h: 8.4 }],
  home: [{ tx: -.6, ty: .9, tz: 2.2, el: .2, az: 0, w: 6.0, h: 3.8 }, { tx: -.5, ty: 1.8, tz: 2.2, el: .2, az: 0, w: 3.8, h: 6.6 }]
};
const v3 = new THREE.Vector3(), Wd = (a, b) => W.wide ? a : b, RC = [0, -.4], R = () => W.wide ? 2.4 : 1.95;
const OPT = {
  id: 'zalgiris', url: import.meta.url, mine, films: VID, shots: SHOTS, first: 'pup', late: ['za2'] /* every other sheet comes with the door and is on the graphics card before the story starts */, ground: { name: 'za-ground', around: '#a9cf7c' }, ridges: ['za-ridge1', 'za-ridge2'], pup: { x: -2.3, z: 2.6, s: .62 },
  build({ st, add, hang }) {
    for (const [i, x, z, s, n] of [[0, -6.6, -1.6, 1.1, 'birch'], [1, 6.4, -1.8, 1.2, 'fir-green'], [2, -9.4, -.4, 1.2, 'lolly'], [3, 9.2, -.2, 1.1, 'birch'], [4, -5.6, 1.6, .8, 'bush'], [5, 5.8, 1.4, .8, 'bush']]) add('tree' + i, n, x, z, { s, tree: i < 4, early: true });
    for (const [i, x, z, s, n] of [[0, -2.5, 4.4, 1.0, 'bush'], [1, -1.4, 4.9, .85, 'daisy'], [2, 1.6, 4.8, .9, 'tulip'], [3, 2.6, 4.2, 1.0, 'bush'], [4, .2, 5.2, .75, 'daisy']]) add('fg' + i, n, x, z, { s, early: true, tree: true });
    hang('cloud', 'cloud1', -3.2, 7.4, -1.8, { early: true, glow: .1 }); hang('cloud2', 'cloud2', 4.0, 7.9, -2.2, { early: true, glow: .1 });
    add('vyt', 'za-vyt', 0, -.3, { glow: .3 }); add('jog', 'za-jog', 0, -.3, { glow: .3 }); st.stars = [0, 1, 2].map(i => add('star' + i, 'star', 0, 0, { s: .3, k: 90, glow: .4 }));
    const rv = st.river = piece('za-river', { rows: 1, at: [PIECES['za-river'].w / 2, PIECES['za-river'].h / 2], cast: false }); rv.rotation.set(-Math.PI / 2, 0, Math.PI / 2); rv.position.set(.25, .015, -.4); rv.scale.set(.9, .95, 1); rv.visible = false; st.lay.add(rv);
    const bg = st.bridge = new THREE.Group(), bm = piece('za-bridge', { rows: 1, at: [0, 0] }); bg.add(bm); bg.position.set(-.75, .02, .35); bg.visible = false; st.lay.add(bg); st.bm = bm;
    add('lt', 'za-lt', 0, 0, { s: .7, glow: .3 }); add('pl', 'za-pl', 0, 0, { s: .7, glow: .3 }); add('vytr', 'za-vytr', 0, 0, { s: .8, glow: .3 });
    const g = new THREE.Group(), m = piece('za-ball', { rows: 1, at: [PIECES['za-ball'].w / 2, PIECES['za-ball'].h / 2] }); g.add(m); g.scale.setScalar(.46 / PIECES['za-ball'].w); g.visible = false; st.g.add(g);
    st.ball = { g, m, x: new Spring(0, 40, 8), y: new Spring(.23, 60, 4), z: new Spring(0, 40, 8), hold: null };
    st.meetS = new Spring(0, 30, 8); st.bridgeS = new Spring(0, 30, 8); st.backS = new Spring(0, 30, 8);
  },
}; const T = stage(OPT);
function late2({ add }) {
  add('kr', 'za-kr', 0, 0, { s: .7, glow: .3 }); add('kr2', 'za-kr2', 0, 0, { s: .7, glow: .3 });   add('sign', 'za-sign', 0, 0, { s: .8, k: 60 }); add('flag', 'za-flag', 0, 0, { s: .75, k: 50, glow: .3 });
  st.notes = [0, 1, 2].map(i => { const m = piece('za-note', { rows: 1, at: [.3, .4], cast: false }); m.material.transparent = true; m.visible = false; m.scale.setScalar(.6); st.g.add(m); return { m, t: 9, x: 0, z: 0 }; });
  st.ringG = new THREE.Group(); st.g.add(st.ringG); st.rings = [0, 1, 2, 3, 4, 5].map(i => add('ring' + i, i % 2 ? 'za-pl' : 'za-lt', 0, 0, { s: .42, glow: .3, k: 70 }, st.ringG));
}
const O = {
  arrive() {
    const { st } = T; st.meet = 0; st.meetS.set(0); st.span = 0; st.bridgeS.set(0); st.back = 0; st.backS.set(0); st.bounces = 0; st.ring = 0; st.ringA = null; st.kicks = 0; st.prog = 0; st.at = 0; st.spin = 0; st.riding = null;
    st.room = null; for (const k of ['vyt', 'jog', 'lt', 'pl', 'vytr', 'kr', 'kr2', 'flag']) if (st.by[k]) { st.by[k].m.scale.x = 1; st.by[k].r.set(0); st.by[k].g.rotation.y = 0; }
    st.river.visible = false; st.bridge.visible = false; const B = st.ball; B.hold = null; B.g.visible = false; B.y.set(.23); B.m.rotation.z = 0; if (st.notes) st.notes.forEach(n => { n.t = 9; n.m.visible = false; }); if (st.ringG) st.ringG.rotation.y = 0; W.fire.intensity = 0; st.warm = 0; S.hush(1); put(st.pup, Wd(-2.3, -1.6), Wd(2.6, 2.4));
  },
  step(dt, t) {
    const { st } = T; if (!st.ball) return; const B = st.ball, p = B.g.position, x0 = p.x;
    if (B.hold) { const h = B.hold(); B.x.t = h[0]; B.z.t = h[2]; } p.set(B.x.step(dt), Math.max(.23, B.y.step(dt)), B.z.step(dt)); if (B.y.x < .23 && B.y.v < 0) { B.y.x = .23; B.y.v = -B.y.v * .3; } B.m.rotation.z -= (p.x - x0) / .23;
    const e = st.bridgeS.step(dt); st.bm.scale.set(Math.max(.001, e) * st.bLen() / PIECES['za-bridge'].w, .42, 1); st.meetS.step(dt); st.backS.step(dt);
    if (st.notes) for (const n of st.notes) { if (n.t > 2) { n.m.visible = false; continue; } n.t += dt; const u = n.t / 2; n.m.visible = true; n.m.position.set(n.x + Math.sin(u * 6 + n.x) * .25, 2.0 + u * 1.6, n.z); n.m.material.opacity = 1 - u * u; }
    if (st.ringG) { st.ringG.rotation.y += dt * st.spin; for (const f of st.rings) { f.g.rotation.y = -st.ringG.rotation.y; const x = f.g.getWorldPosition(v3).x; if (st.spin && f.px !== undefined && Math.abs(x - f.px) > 1e-4) f.m.scale.x = Math.sign(x - f.px); f.px = x; } }
    if (st.warm !== undefined) { W.fire.intensity += ((st.warm || 0) - W.fire.intensity) * Math.min(1, dt * 1.5); if (st.warm) { v3.set(0, 3.0, 1.2); st.g.localToWorld(v3); W.fire.position.copy(v3); W.fire.color.set('#ffb066'); } }
  },
  progress: () => T.st.prog,
  tap(x, y) {
    const { st } = T, g = st.game; if (g !== 'dribble' && g !== 'share') return; const [a, b] = toScreen(st.ball.g, 0, 0, 0);
    if (Math.hypot(a - x, b - y) < Math.max(110, W.vw * .16)) { g === 'dribble' ? bounce() : kickBack(); return true; }
  },
  grab(x, y) { const h = O.grab1(x, y), g = T.st.game; return h && { move: (X, Y) => { if (T.st.game === g) h.move(X, Y); }, up: () => { if (T.st.game === g) h.up(); } }; },
  grab1(x, y) {
    const { st } = T, g = st.game; if (!g) return null;
    if (g === 'meet') { const m0 = st.meet, x0 = x, s = toScreen(st.g, 0, 1, -.3)[0] < x ? -1 : 1; /* towards the middle, whichever cousin the finger holds */ return { move(X) { st.meet = Math.min(1, Math.max(m0, m0 + Math.max(0, s * (X - x0)) / (W.vw * .3))); /* only towards the other cousin */ st.meetS.set(st.meet); st.prog = Math.round(st.meet * 10); }, up() { if (st.meet < .8) { st.meet = 0; st.meetS.t = 0; } else { st.meet = 1; st.meetS.t = 1; } } }; }
    if (g === 'bridge') { const s0 = st.span, x0 = x, len = Math.abs(toScreen(st.g, st.bX() + st.bLen(), 0, .35)[0] - toScreen(st.g, st.bX(), 0, .35)[0]); return { move(X) { const n = Math.min(1, Math.max(s0, s0 + (X - x0) / len)); if (Math.floor(n * 6) !== Math.floor(st.span * 6)) S.play('knock', { gain: .45, rate: .9 + n * .4 }); st.span = n; st.bridgeS.set(n); st.prog = Math.round(n * 10); }, up() { if (st.span < .9) { st.span = Math.max(0, st.span - .25); st.bridgeS.t = st.span; } else { st.span = 1; st.bridgeS.t = 1; } } }; }
    if (g === 'back') { const b0 = st.back, x0 = x; return { move(X) { const n = Math.min(1, Math.max(b0, b0 + (X - x0) / (W.vw * .45))); st.back = n; st.backS.set(n); st.prog = Math.round(n * 10); }, up() { if (st.back < .85) { st.back = Math.max(0, st.back - .2); st.backS.t = st.back; } else { st.back = 1; st.backS.t = 1; } } }; }
    if (g === 'ring') { const [cx, cy] = toScreen(st.g, RC[0], 0, RC[1]); let a0 = Math.atan2(y - cy, x - cx); return { move(X, Y) { if (Math.hypot(X - cx, Y - cy) < 25) return; const a = Math.atan2(Y - cy, X - cx); let d = a - a0; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; a0 = a; ringBy(Math.abs(d) / (2 * Math.PI * .8)); }, up() { } }; }
    if (g === 'share') { const [a, b] = toScreen(st.ball.g, 0, 0, 0); if (Math.hypot(a - x, b - y) > Math.max(150, W.vw * .25)) return null; const y0 = y; return { move(X, Y) { if (y0 - Y > 40) kickBack(); }, up() { } }; }
    return null;
  },
  key() { const { st } = T, g = st.game; if (g === 'meet') { st.meet = 1; st.meetS.t = 1; return true; } if (g === 'bridge') { st.span = 1; st.bridgeS.t = 1; return true; } if (g === 'dribble') { bounce(); return true; } if (g === 'back') { st.back = 1; st.backS.t = 1; return true; } if (g === 'ring') { ringBy(.34); return true; } if (g === 'share') { kickBack(); return true; } },
  leave() { const { st } = T; st.warm = 0; st.spin = 0; { const B = st.ball; B.hold = null; B.x.t = B.x.x - 14; } /* the ball rolls away */ if (st.notes) st.notes.forEach(n => { n.t = 9; n.m.visible = false; }); }, gone() { W.fire.intensity = 0; T.st.warm = 0; }
}; Object.assign(OPT, O);
export const { st, SH, fetchAll, step, arrive, unfold, leave, gone, tap, grab, key, sounds, tex } = T; const { later, pop, put, look, hop } = T;
const BK = { bkHome: ['za-bk-home', -2.7], bkRiver: ['za-bk-river', -2.7], bkField: ['za-bk-field', -2.7] };
export async function build(parent, stripes) { await T.build(parent, stripes); if (st.rings) return; late2({ add: T.add }); for (const [k, [name, z]] of Object.entries(BK)) T.add(k, name, 0, z, { k: 18, c: 5.6, glow: .2 }); }
function room(k) { st.room = k; for (const n in BK) st.by[n].pop(n === k ? .15 : 0, n === k ? 1 : 0); if (k) S.play('unfold', { rate: 1.1, gain: .6 }); }
st.bX = () => W.wide ? -.75 : -.7; st.bLen = () => 2.1;

function bounce() { const { st } = T, B = st.ball; if (B.y.x > .5) return; st.bounces++; st.prog = st.bounces; B.y.v = 7.5; S.play('thud', { gain: .5, rate: 1.4 + st.bounces * .05 }); st.pup.ears(5); if (st.bounces % 2) st.pup.wag(); }
function kickBack() { const { st } = T; if (st.kicks || st.game !== 'share') return; st.kicks = 1; st.prog = 1; S.play('pop2', { rate: .8 }); S.play('chime3', { gain: .5 }); st.ball.hold = held; st.ball.y.v = 3; }
function ringBy(d) { const { st } = T, r0 = st.ring; st.ring = Math.min(1, st.ring + d); st.prog = Math.round(st.ring * 12); st.rings.forEach((f, i) => { if (r0 < (i + .5) / 6 && st.ring >= (i + .5) / 6) { f.pop(); S.play('pop' + (1 + i % 3), { gain: .55, rate: .9 + i * .06 }); S.play('chime' + (1 + i % 4), { gain: .35 }); } }); }
function sing() { const { st } = T, f = st.by.kr; st.notes.forEach((n, i) => T.later(i * .45, () => { n.t = 0; n.x = f.g.position.x + (i - 1) * .7; n.z = f.g.position.z + .2; })); }
const held = () => { const p = st.pup.g.position, s = Math.sign(st.pup.g.scale.x) || 1; return [p.x + .62 * s, 0, p.z + .2]; };
const side = (f, x) => { f.m.scale.x = Math.sign(x) || 1; }, EVE = () => mix(-.62, W.sky.notch, .45);

export async function tell(from = 1) {
  S.loop('m-day', 0, 1.2); S.loop('m-za', .3); sounds(); texture('za2').catch(() => { }); const b = st.by, pup = st.pup, B = st.ball;
  const meadow = away => ['fg2', 'fg4'].forEach(k => b[k].pop(0, k === away ? 0 : 1)); meadow();
  const vx = () => Wd(-2.4, -1.45), jx = () => Wd(2.4, 1.45), near = () => Wd(.62, .5), meetAt = () => { const e = ss(0, 1, st.meetS.x); b.vyt.g.position.x = mix(vx(), -near(), e); b.jog.g.position.x = mix(jx(), near(), e); };
  const cousinsUp = () => { put(b.vyt, vx(), -.3); put(b.jog, jx(), -.3); b.vyt.g.scale.setScalar(1); b.jog.g.scale.setScalar(1); b.vyt.pop(); b.jog.pop(); };
  if (from <= 1) {
    look('pup', .9); room('bkHome'); B.g.visible = true; { const h = held(); B.x.set(h[0] - 4.5); B.z.set(h[2]); B.hold = held; } /* his ball rolls in after him */
    later(.2, () => { pup.ears(-6); B.y.v = 2.5; S.play('thud', { gain: .3, rate: 1.5 }); }); await wait(.9); await say('za01', 'Hmpf! Susipykau su draugu dėl kamuolio. Ar mes dar žaisim kartu?', 'pup'); await wait(.4);
    look('cousins', .8); later(.9, () => { cousinsUp(); S.play('pop1'); later(.25, () => S.play('pop3')); }); await say('za02', 'Prisimeni pusbrolius Vytautą ir Jogailą? Jie kartu laimėjo didelį mūšį.'); await wait(.2);
    later(1.85, () => { side(b.vyt, -1); b.vyt.push(-.8); S.play('knock', { gain: .4 }); later(.35, () => { side(b.jog, 1); b.jog.push(.8); S.play('knock', { gain: .4, rate: 1.2 }); }); }); await say('za03', 'Štai jie abu. Jie susipyko, bet paskui susitaikė.'); await wait(.3);
    until(() => { meetAt(); return st.game === 'met' || !st.meetS.x && st.game !== 'meet' && st.met; }).catch(() => { });
    await T.game('meet', { text: 'Suvesk juos kartu!', point: c => { const e = ss(.1, .85, c), [x, y] = toScreen(b.jog.g, 0, 1.3, .2), [x2] = toScreen(st.g, near() + .4, 1.3, -.1); return [mix(x, x2, e), y]; }, done: () => st.meetS.x > .97 && st.meet >= 1, after: 7, auto: dt => { st.meet = Math.min(1, st.meet + dt * .5); st.meetS.t = st.meet; } });
    st.game = 'met'; st.met = 1; meetAt(); side(b.vyt, 1); side(b.jog, -1); b.vyt.a.v += 3; later(.15, () => b.jog.a.v += 3); S.play('chime4'); S.play('star', { gain: .4 });
    st.stars.forEach((f, i) => { put(f, (i - 1) * .55, -.1, 2.7 + (i % 2) * .35); f.pop(.1 + i * .15); }); await wait(1.4); st.stars.forEach((f, i) => f.pop(i * .1, 0));
    pup.g.scale.x = -.62; S.play('knock', { gain: .35, rate: .8 }); await wait(.8); await say('za04', 'Hm... O aš dar pykstu.', 'pup'); await wait(.4);
    later(1.4, () => { b.vyt.push(.5); b.jog.push(-.5); }); later(4.2, () => { hop(['vyt', 'jog'], .15); S.play('chime2', { gain: .5 }); }); await say('za05', 'Nieko tokio. Kai žmonės susitaiko, tarp jų vėl būna taika. Tai reiškia, kad jie nebesipyksta ir nebekovoja vienas su kitu.'); await wait(.2);
    pup.g.scale.x = .62; pup.hop(); pup.ears(6); await wait(.8); await say('za06', 'Taika! Pasakyk su manim pašnibždom. Taika!', 'pup'); await wait(.6);
  } else { put(pup, Wd(-2.3, -1.6), Wd(2.6, 2.4)); pup.g.scale.x = .62; B.g.visible = true; B.hold = held; { const h0 = held(); B.x.set(h0[0]); B.z.set(h0[2]); } st.met = 1; st.meet = 1; st.meetS.set(1); cousinsUp(); meetAt(); side(b.jog, -1); room('bkHome'); look('cousins'); }
  if (from <= 2) {
    b.vyt.pop(0, 0); b.jog.pop(.1, 0); room('bkRiver'); meadow('fg4'); look('river', .8); await wait(.4); st.river.visible = true; S.play('splash', { gain: .4 });
    put(pup, Wd(-3.4, -1.85), Wd(2.4, 2.6)); put(b.pl, Wd(2.5, 1.85), -.9); b.pl.m.scale.x = -1; b.pl.g.scale.setScalar(Wd(.7, .62)); put(b.jog, Wd(3.3, 2.3), -2.0); b.jog.g.scale.setScalar(.75);
    put(b.lt, still ? Wd(-2.6, -1.95) : -9, -.6); b.lt.g.scale.setScalar(Wd(.7, .62)); put(b.vytr, still ? Wd(-2.0, -1.5) : -8, .9); b.vytr.g.scale.setScalar(Wd(.8, .62)); b.lt.pop(still ? 2.6 : 0); b.vytr.pop(still ? 2.8 : 0);
    if (!still) { later(.3, () => walk(b.lt, Wd(-2.6, -1.95), -.6, 2.6, .1)); later(.5, () => walk(b.vytr, Wd(-2.0, -1.5), .9, 2.4, .12)); } later(3.4, () => { b.pl.pop(); S.play('pop2'); }); later(3.9, () => { b.lt.a.v += 3; b.vytr.a.v += 2; });
    await say('za07', 'Prie didelės upės, Vyslos, lietuviai susitiko su lenkais.'); await wait(.6); st.bridge.visible = true; st.bridge.position.x = st.bX();
    await T.game('bridge', { text: 'Nutiesk tiltą!', point: c => { const e = ss(.1, .85, c), [x, y] = toScreen(st.g, st.bX() + e * st.bLen(), .3, .35); return [x, y]; }, done: () => st.bridgeS.x > .97 && st.span >= 1, after: 7, auto: dt => { st.span = Math.min(1, st.span + dt * .35); st.bridgeS.t = st.span; } });
    S.play('chime4'); S.play('thud', { gain: .4 }); b.pl.a.v += 3; await wait(.6);
    later(1.2, () => { b.jog.pop(); S.play('pop1'); }); later(3.3, () => { b.vytr.a.v += 4; b.jog.a.v += 4; S.play('chime3', { gain: .6 }); });
    later(6.4, () => { const by = () => { const p = b.lt.g.position, u = (p.x - st.bX()) / st.bLen(); p.y = u > 0 && u < 1 ? Math.sin(Math.PI * u) * .3 : 0; }; walk(b.lt, Wd(1.6, 1.0), .25, 2.6, .08).catch(() => { }); walk(b.vytr, Wd(3.4, 2.2), 1.1, 2.8, .1).catch(() => { }); until(() => { by(); return st.game !== 'bridge-done'; }).catch(() => { }); });
    st.game = 'bridge-done'; await say('za08', 'Lenkus atvedė jų karalius Jogaila. Abu pusbroliai vėl buvo kartu! Visi drauge perėjo į kitą upės krantą.'); await wait(1.2); st.game = null;
  } else { b.vyt.pop(0, 0); b.jog.pop(0, 0); room('bkRiver'); look('river'); }
  const fold2 = () => { meadow(); ['lt', 'pl', 'jog', 'vytr'].forEach((k, i) => b[k].pop(i * .06, 0)); st.river.visible = false; st.bridge.visible = false; S.play('unfold', { rate: .9 }); };
  if (from <= 3) {
    fold2(); room('bkField'); look('village', .8); await wait(.5); put(pup, Wd(-2.0, -1.5), Wd(1.9, 2.1)); B.hold = held;
    put(b.sign, Wd(-.4, -.2), -.2); put(b.flag, Wd(2.1, 1.75), -2.3); b.sign.pop(.6); later(.6, () => S.play('pop2'));
    later(4.0, () => { b.flag.pop(); S.play('pop1'); }); await say('za09', 'Kariai atkeliavo prie Žalgirio kaimo. Tada ten buvo kryžiuočių žemė. Šiandien ten yra Lenkija.'); await wait(.3);
    pup.hop(); pup.ears(8); b.sign.push(.4); await wait(.9); await say('za10', 'Žalgiris! Taip vadinasi ir Kauno krepšinio komanda!', 'pup'); await wait(.3);
    await T.game('dribble', { text: 'Paliesk kamuolį!', point: c => { const [x, y] = toScreen(B.g, 0, 0, 0); return [x, y - 30 + Math.abs(Math.sin(c * 12.57)) * 22]; }, done: () => st.bounces >= 3 && B.y.x < .4, after: 7, auto: dt => { st.at += dt; if (st.at > .8) { st.at = 0; bounce(); } } });
    await wait(.5); pup.wag();
    later(2.9, () => { const p = B.g.position, a = [p.x, p.z], s = b.sign.g.position; let t = 0; B.hold = null; pup.a.v += 2; S.play('pop2', { rate: .7 }); until(dt => { t = Math.min(1, t + dt / .7); B.x.set(mix(a[0], s.x - .3, t)); B.z.set(mix(a[1], s.z + .3, t)); if (t < .2) B.y.v = 4; return t >= 1; }).then(() => { b.sign.push(1.2); S.play('knock', { gain: .6 }); W.shake = .15; B.hold = held; }).catch(() => { }); });
    later(4.6, () => { pup.ears(-5); }); later(6.2, () => { pup.ears(6); pup.wag(); });
    await say('za11', 'Teisingai! Taip vadinasi ir Vilniaus futbolo komanda. Abi komandos pavadintos Žalgirio mūšio vardu.'); await wait(.8);
  } else { fold2(); room('bkField'); look('village'); put(pup, Wd(-2.0, -1.5), Wd(1.9, 2.1)); B.hold = held; }
  const LT = () => [Wd(-3.0, -1.75), -.3], KR = () => [Wd(2.7, 1.55), -.7];
  const field = () => { put(b.kr, ...KR()); b.kr.m.scale.x = -1; b.kr.g.scale.setScalar(Wd(.78, .66)); put(b.kr2, ...KR()); b.kr2.m.scale.x = -1; b.kr2.g.scale.setScalar(Wd(.78, .66)); put(b.pl, Wd(-.5, -.45), -1.7); b.pl.m.scale.x = 1; b.pl.g.scale.setScalar(Wd(.7, .5));
    put(b.lt, ...LT()); b.lt.m.scale.x = 1; b.lt.g.scale.setScalar(Wd(.78, .66)); put(b.vytr, Wd(-3.7, -2.0), 1.3); b.vytr.m.scale.x = 1; b.vytr.g.scale.setScalar(Wd(.8, .6)); put(pup, Wd(3.5, 1.65), Wd(2.4, 2.9)); meadow(Wd('', 'fg2')); pup.g.scale.x = -.62; B.hold = held; };
  const edge = () => Wd(-6.4, -3.7);
  if (from <= 4) {
    ['sign', 'flag'].forEach((k, i) => b[k].pop(i * .06, 0)); S.play('turn', { rate: .85, gain: .5 }); look('field', .8); await wait(.4); field();
    b.lt.pop(.1); b.pl.pop(.3); b.vytr.pop(.5); b.kr.pop(.7); [.1, .3, .5, .7].forEach((d, i) => later(d, () => S.play('pop' + (1 + i % 3), { gain: .6 })));
    later(3.6, () => { b.lt.a.v += 3; S.play('chime2', { gain: .5 }); });
    later(8.4, () => { b.lt.m.scale.x = -1; b.lt.push(-.6); walk(b.lt, -10, -.3, 2.4, .1).catch(() => { }); later(.9, () => { b.kr.push(.5); walk(b.kr, -10, -.7, 2.8, .1).catch(() => { }); }); });
    await say('za12', 'Dabar esame dideliame lauke prie Žalgirio. Mūšį pradėjo lietuviai. Po valandos dalis jų apsuko žirgus ir nujojo tolyn.'); await wait(1.4);
    later(1.0, () => { b.kr.m.scale.x = 1; walk(b.kr, Wd(1.0, .55), -.7, 2.4, .1).then(() => { b.kr.m.scale.x = -1; }).catch(() => { }); }); later(5.9, () => { sing(); b.kr.a.v += 3; later(.6, () => b.kr.a.v += 3); later(1.2, () => b.kr.a.v += 3); });
    await say('za13', 'Paskui kryžiuočiai grįžo atgal. Jie manė, kad jau laimėjo. Iš džiaugsmo net uždainavo!'); await wait(.4);
    const bx = () => Wd(-1.8, -1.35); put(b.lt, edge(), -.3); b.lt.m.scale.x = 1; until(() => { if (!st.back && st.game !== 'back') return st.game === 'back-done'; const e = ss(0, 1, st.backS.x), p = b.lt.g.position; p.x = mix(edge(), bx(), e); p.y = e > .02 && e < .98 ? Math.abs(Math.sin(e * 18)) * .1 : 0; return st.game === 'back-done'; }).catch(() => { });
    await T.game('back', { text: 'Atvesk raitelius atgal!', point: c => { const e = ss(.1, .85, c), [x, y] = toScreen(st.g, mix(edge() + .8, bx(), e), 1, -.3); return [x, y]; }, done: () => st.backS.x > .97 && st.back >= 1, after: 7, auto: dt => { st.back = Math.min(1, st.back + dt * .4); st.backS.t = st.back; } });
    st.game = 'back-done'; b.lt.g.position.x = bx(); b.lt.g.position.y = 0;
    b.kr2.g.position.copy(b.kr.g.position); b.kr.a.set(0); b.kr.pop(0, 0); b.kr.g.visible = false; b.kr2.a.set(1); b.kr2.g.visible = true; b.kr2.goal = 1; b.kr2.t = -1; b.kr2.a.v += 4; S.play('pop3', { rate: .7 }); S.play('chime1', { gain: .5 }); await wait(1.0);
    later(8.3, () => { b.kr2.a.v += 3; b.kr2.push(.6); }); later(9.7, () => { b.vytr.a.v += 3; S.play('chime4', { gain: .6 }); }); await say('za14', 'Ir tada nujoję lietuviai grįžo! Jie atjojo iš šono. Kryžiuočiai to visai nesitikėjo ir labai nustebo. Vytauto gudrybė pavyko!'); await wait(.4);
    pup.g.scale.x = .62; pup.hop(); await wait(.7); later(3.4, () => pup.howl(1.0)); await say('za15', 'Vytautas gudrus kaip vilkas! Pastaukim tyliai. Auuu!', 'pup'); await wait(.8);
  } else { ['sign', 'flag'].forEach(k => b[k].pop(0, 0)); room('bkField'); look('field'); field(); b.lt.g.position.x = Wd(-1.8, -1.35); b.kr2.g.position.x = Wd(1.0, .55); [b.lt, b.pl, b.vytr, b.kr2].forEach(f => f.pop()); pup.g.scale.x = .62; }
  if (from <= 5) {
    ['lt', 'pl', 'vytr', 'kr', 'kr2'].forEach((k, i) => b[k].pop(i * .05, 0)); room(null); meadow(); S.play('unfold', { rate: .8 }); W.sky.a.t = EVE(); st.warm = 5; look('ring', .8); await wait(.6); put(pup, Wd(-3.6, -2.2), Wd(2.0, 2.6));
    put(b.kr2, RC[0] - .1, RC[1]); b.kr2.m.scale.x = -1; b.kr2.g.scale.setScalar(Wd(.5, .42)); b.kr2.pop(); put(b.flag, RC[0] + .55, RC[1] - .45); b.flag.r.set(0); b.flag.pop(.3); S.play('pop2');
    st.ringG.position.set(RC[0], 0, RC[1]); st.rings.forEach((f, i) => { const a = i / 6 * Math.PI * 2 + Math.PI / 2; f.g.position.set(Math.cos(a) * R(), 0, -Math.sin(a) * R()); f.g.rotation.y = 0; f.px = undefined; f.g.scale.setScalar(Wd(.5, .44)); });
    await wait(1.0);
    await T.game('ring', { text: 'Apsuk ratą aplink juos!', point: c => { const [cx, cy] = toScreen(st.g, RC[0], 0, RC[1]), [ex, ey] = toScreen(st.g, RC[0] + R(), 0, RC[1]), [, fy] = toScreen(st.g, RC[0], 0, RC[1] + R()), a = c * Math.PI * 2; return [cx + Math.cos(a) * Math.abs(ex - cx), cy + Math.sin(a) * Math.abs(fy - cy)]; }, done: () => st.ring >= 1, after: 7, auto: dt => ringBy(dt * .22) });
    st.spin = .25; S.play('chime4'); await wait(.8); b.kr2.push(.4);
    later(7.6, () => { st.spin = .08; b.flag.r.t = 1.35; b.flag.push(.3); S.play('turn', { rate: .6, gain: .4 }); S.hush(.3); });
    await say('za16', 'Vakare lietuviai ir lenkai apsupo kryžiuočius: apstojo juos ratu iš visų pusių. Ir juos nugalėjo!'); await wait(1.8); st.spin = 0; S.hush(1);
  } else { room(null); W.sky.a.set(EVE()); st.warm = 5; look('ring'); st.rings.forEach(f => f.pop()); }
  { st.rings.forEach((f, i) => f.pop(i * .05, 0)); ['kr2', 'flag'].forEach(k => b[k].pop(.1, 0)); room('bkHome'); W.sky.a.t = -.62; st.warm = 0; look('home', .8); await wait(.7); put(pup, Wd(-1.6, -1.2), 1.9); pup.g.scale.x = .62; B.hold = held; }
  pup.hop(); pup.wag(); await wait(.8); await say('za17', 'Dabar suprantu! Draugai susipyksta, bet gali vėl draugauti. Pasidalinsime kamuoliu!', 'pup'); await wait(.2);
  { B.hold = null; const p = B.g.position, a = [p.x, p.z]; let t = 0; pup.a.v += 2; S.play('pop1', { rate: .8 }); await until(dt => { t = Math.min(1, t + dt / 1.1); B.x.set(mix(a[0], Wd(0, -.3), ss(0, 1, t))); B.z.set(mix(a[1], 3.5, ss(0, 1, t))); return t >= 1; }); }
  await T.game('share', { text: 'Paspirk kamuolį atgal!', point: c => { const [x, y] = toScreen(B.g, 0, 0, 0); return [x, y + 10 - ss(0, 1, c % 1) * 60]; }, done: () => st.kicks >= 1, after: 7, auto: () => kickBack() });
  await wait(.9); pup.hop(); later(.4, () => { pup.wag(); pup.ears(8); S.play('chime4', { gain: .6 }); }); await wait(1.4);
  later(1.9, () => pup.howl(1.0)); await say('za18', 'Iki kito karto, smalsuoli! Auuu!', 'pup'); await wait(1.0);
  await T.ending();
}
