import { THREE, PIECES, piece, joint, Spring, ss, mix, calm } from '../../engine.js'; import { W, toScreen, shot } from '../../world.js'; import * as S from '../../sound.js'; import { wait, until, say, hint } from '../../director.js'; import { walk } from '../../stagecraft.js';
import { stage } from '../../stage.js'; import * as mine from './data.js';

export const VID = [['mi-film', 'https://youtu.be/5EKDh5OE0gY', 'Mindaugas, pirmasis karalius']];

const SHOTS = {
  wide: [{ tx: 0, ty: 3.45, tz: 1, el: .24, az: 0, w: 15, h: 11.2 }, { tx: 0, ty: 4.2, tz: 1, el: .3, az: 0, w: 9.2, h: 14.6 }],
  pup: [{ tx: -2.1, ty: .75, tz: 3.4, el: .16, az: 0, w: 4.2, h: 2.8 }, { tx: -1.45, ty: .8, tz: 2.6, el: .18, az: 0, w: 3.2, h: 4.4 }],
  hills: [{ tx: 0, ty: 1.0, tz: .1, el: .5, az: 0, w: 12.4, h: 7.0 }, { tx: 0, ty: .8, tz: .2, el: .5, az: 0, w: 5.6, h: 6.4 }],
  lands: [{ tx: 0, ty: .4, tz: -.1, el: .72, az: 0, w: 11.4, h: 6.6 }, { tx: 0, ty: .5, tz: .0, el: .72, az: 0, w: 5.4, h: 6.2 }],
  shop: [{ tx: 0, ty: 1.7, tz: .2, el: .18, az: 0, w: 8.4, h: 5.4 }, { tx: -.1, ty: 2.0, tz: .9, el: .16, az: 0, w: 4.7, h: 8.0 }],
  crown: [{ tx: -.5, ty: 1.8, tz: -.8, el: .17, az: 0, w: 5.4, h: 3.5 }, { tx: -.5, ty: 1.8, tz: -.4, el: .19, az: 0, w: 4.5, h: 6.2 }],
  gag: [{ tx: -1.7, ty: .9, tz: .1, el: .16, az: 0, w: 4.4, h: 2.9 }, { tx: -1.1, ty: 1.0, tz: 1.6, el: .18, az: 0, w: 3.4, h: 4.6 }],
  hall: [{ tx: 0, ty: 1.9, tz: .1, el: .18, az: 0, w: 9.4, h: 6.0 }, { tx: 0, ty: 2.1, tz: .8, el: .17, az: 0, w: 5.1, h: 8.6 }],
  king: [{ tx: 0, ty: 2.1, tz: -.4, el: .14, az: 0, w: 6.4, h: 4.4 }, { tx: -.25, ty: 2.3, tz: .2, el: .15, az: 0, w: 5.5, h: 7.8 }],
  statue: [{ tx: 0, ty: 2.2, tz: .4, el: .18, az: 0, w: 9.4, h: 6.2 }, { tx: -.2, ty: 2.3, tz: .6, el: .2, az: 0, w: 5.6, h: 8.2 }]
};
const TZ = () => W.wide ? 2.75 : 4.15, SP = () => W.wide ? [-2.0, .2] : [-1.5, 1.7];
const N = 5, Z = [.3, -.6, -1.05, -.6, .3], HILL = ['mi-hill1', 'mi-hill2', 'mi-hill1', 'mi-hill2', 'mi-hill1'], DUKE = ['mi-duke1', 'mi-duke2', 'mi-mind', 'mi-duke1', 'mi-duke2'];
const TINT = ['#f2b45a', '#e98a6a', '#f3d35c', '#6fc3b2', '#b99be0'], ONE = new THREE.Color('#86c25e'), WHITE = new THREE.Color('#ffffff'), TC = TINT.map(c => new THREE.Color(c));
const P0 = () => W.wide ? [-4.3, -2.15, 0, 2.15, 4.3].map((x, k) => [x, Z[k]]) : [[-1.55, -1.7], [1.55, -1.7], [0, -.35], [-1.55, 1.0], [1.55, 1.0]], P1 = () => W.wide ? [-2.6, -1.3, 0, 1.3, 2.6].map((x, k) => [x, Z[k] * .55]) : [[-.8, -1.0], [.8, -1.0], [0, -.3], [-.8, .4], [.8, .4]], landS = () => W.wide ? .62 : .66;
const v3 = new THREE.Vector3();
const OPT = {
  id: 'mindaugas', url: import.meta.url, mine, films: VID, shots: SHOTS, late: ['mi2'], ground: { name: 'mi-ground', around: '#a9cf7c' }, ridges: ['mi-ridge1', 'mi-ridge2'], pup: { x: -2.2, z: 3.4, s: .62 },
  build({ st, add, hang }) {
    for (const [i, x, z, s, n] of [[0, -6.6, -1.6, 1.1, 'birch'], [1, 6.4, -1.8, 1.2, 'fir-green'], [2, -9.4, -.4, 1.2, 'lolly'], [3, 9.2, -.2, 1.1, 'birch'], [4, -5.6, 1.6, .8, 'bush'], [5, 5.8, 1.4, .8, 'bush']]) add('tree' + i, n, x, z, { s, tree: i < 4, early: true });
    for (const [i, x, z, s, n] of [[0, -2.5, 4.4, 1.0, 'bush'], [1, -1.4, 4.9, .85, 'daisy'], [2, 1.6, 4.8, .9, 'tulip'], [3, 2.6, 4.2, 1.0, 'bush'], [4, .2, 5.2, .75, 'daisy'], [5, -1.9, 6.6, 1.3, 'grass'], [6, 1.0, 6.9, 1.1, 'bush'], [7, 2.4, 6.4, 1.2, 'grass'], [8, -.4, 7.1, 1.1, 'grass']]) add('fg' + i, n, x, z, { s, early: true, tree: true }); /* the near row: paper grass at the page's edge */
    hang('cloud', 'cloud1', -3.2, 7.4, -1.8, { early: true, glow: .1 }); hang('cloud2', 'cloud2', 4.0, 7.9, -2.2, { early: true, glow: .1 });
    st.lands = []; for (let k = 0; k < N; k++) {
      const g = new THREE.Group(); st.g.add(g); const m = piece('mi-land', { rows: 1, at: [1.5, 1.1], cast: false }); m.rotation.x = -Math.PI / 2; m.position.y = .012 + k * .004; m.material.color.copy(TC[k]); g.add(m);
      const L = { g, m, s: new Spring(0, 60, 6), k }; L.hill = add('hill' + k, HILL[k], 0, -.35, { s: .62, k: 50 }, g); L.castle = add('castle' + k, 'mi-castle', 0, -.45, { s: .62, y: (k % 2 ? 1.25 : 1.45) * .62 - .12, k: 70 }, g);
      L.duke = add('duke' + k, DUKE[k], k < 2 ? .62 : -.62, .35, { s: .52, flip: k > 2, glow: .3 }, g); if (k === 3 || k === 4) L.duke.m.material.color.set(k === 3 ? '#cfe0ff' : '#ffe0c8'); st.lands.push(L);
    }
    st.joinS = new Spring(0, 30, 8); st.oneS = new Spring(0, 9, 5); st.thump = new Spring(0, 90, 7);
    add('smith', 'mi-smith', 2.35, -.7, { flip: true, glow: .3 });
    st.crowns = [0, 1].map(i => { const f = add('crown' + i, 'mi-crown', 0, 0, { s: 1.25, k: 80, glow: .2 }); f.P = { x: new Spring(0, 40, 8), y: new Spring(0, 40, 8), z: new Spring(0, 40, 8) }; f.sc = new Spring(1.25, 50, 6); f.tilt = new Spring(0, 60, 5); return f; });
    st.sparks = [0, 1, 2, 3].map(i => { const m = piece('mi-spark', { rows: 1, at: [.35, .35], cast: false }); m.visible = false; m.material.transparent = true; st.g.add(m); return { m, t: 9 }; });
    add('mind', 'mi-mind', 0, 0, { glow: .3 }); add('morta', 'mi-morta', 0, 0, { flip: true, glow: .3 });
  },
}; const T = stage(OPT);
function late2({ add, hang, st }) {
    add('knight', 'mi-knight', 0, 0, { glow: .3 }); add('bishop', 'mi-bishop', 0, 0, { glow: .3 }); add('monks', 'mi-monks', 0, 0, { s: .95, glow: .3 });
    add('king', 'mi-king', 0, -.55, { glow: .3 }); add('queen', 'mi-queen', 2.5, -.9, { flip: true, glow: .3 });
    st.banners = [-4.3, -2.6, 2.6, 4.3].map((x, i) => hang('banner' + i, 'mi-banner', x, 4.6 - (i % 3 ? .25 : 0), -1.8, { glow: .15, s: .95, turn: .04, cast: false }));
    add('bkShop', 'mi-bk-shop', 0, -2.0, { k: 38, glow: .2 }); add('bkHall', 'mi-bk-hall', 0, -2.0, { k: 38, glow: .2 }); add('bkCrown', 'mi-bk-crown', 0, -2.0, { k: 38, glow: .2 }); add('bkCity', 'mi-bk-city', 0, -2.9, { k: 34, glow: .1 });
    { const m = piece('mi-floor', { rows: 1, at: [6, 4.2], cast: false }); m.rotation.x = -Math.PI / 2; m.position.set(0, .006, -2.0); m.scale.y = 2.4; m.visible = false; st.g.add(m); st.floor = m; }
    add('plinth', 'mi-plinth', 0, -.5, { s: 1.05, k: 45 }); add('statue', 'mi-statue', 0, -.45, { s: 1.25, y: 1.02, k: 40 }); add('bird', 'bird', 0, 0, { s: .75, k: 90 });
    for (const [i, x, z, n] of [[0, -3.6, 1.6, 'daisy'], [1, -2.9, 2.2, 'tulip'], [2, 3.3, 1.8, 'daisy'], [3, 2.6, 2.4, 'tulip'], [4, -4.4, .4, 'daisy'], [5, 4.2, .6, 'tulip']]) add('flower' + i, n, x, z, { s: .75 }).x0 = x;
    const m = piece('tab', { rows: 1, at: [1.1, .5], cast: false }); m.rotation.x = -Math.PI / 2; m.position.set(-2.4, .02, TZ()); m.visible = false; st.g.add(m); st.tab = m; st.tab0 = () => W.wide ? -2.4 : -1.3; st.tabL = () => W.wide ? 3.4 : 2.4;
    st.road = new Spring(0, 30, 8); st.lift = new Spring(0, 40, 7); st.fly = new Spring(0, 14, 4.2); st.wave = 0;
}
const O = {
  arrive() {
    const { st } = T; for (const L of st.lands) { L.has = 0; L.s.set(0); L.m.visible = false; L.m.material.color.copy(TC[L.k]); } st.joinS.set(0); st.oneS.set(0); st.thump.set(0); st.join = 0; st.n = 0; st.rub = 0; st.pull = 0; st.down = 0; st.waves = 0; st.prog = 0; st.onPup = 0; st.slide = null; st.perch = null; st.at = 0; st.wt = 0;
    for (const f of st.crowns) { f.hold = null; f.m.material.color.set('#ffffff'); f.sc.set(1.25); f.tilt.set(0); } for (const s of st.sparks) { s.t = 9; s.m.visible = false; } if (st.tab) { st.tab.visible = false; st.road.set(0); st.lift.set(0); st.fly.set(0); }
    for (const k of ['mind', 'bishop', 'bird']) if (st.by[k]) st.by[k].m.scale.x = 1; S.hush(1);
    if (st.floor) st.floor.visible = false; W.fire.intensity = 0; st.warm = 0;
    st.place();
  },
  step(dt, t) {
    const { st } = T; if (!st.lands) return; const j = st.joinS.step(dt), one = st.oneS.step(dt), th = st.thump.step(dt), A = P0(), B = P1(), e = ss(0, 1, j);
    for (const L of st.lands) { const s = L.s.step(dt), k = L.k - 2; L.m.visible = s > .01; L.m.scale.setScalar(Math.max(.01, s) * landS() * (1 + th * .08)); L.g.position.set(mix(A[L.k][0], B[L.k][0], e), 0, mix(A[L.k][1], B[L.k][1], e)); L.m.material.color.copy(TC[L.k]).lerp(ONE, one); L.hill.m.material.color.copy(WHITE).lerp(TC[L.k], .42 * (1 - one)); }
    for (const f of st.crowns) { const p = f.g.position; if (f.hold) { const h = f.hold(); f.P.x.t = h[0]; f.P.y.t = h[1]; f.P.z.t = h[2]; } p.set(f.P.x.step(dt), f.P.y.step(dt), f.P.z.step(dt)); f.g.scale.setScalar(f.sc.step(dt)); f.m.rotation.z = f.tilt.step(dt) + (f.hold && !calm ? Math.sin(t * 2.2 + f.id.length) * .04 : 0); }
    for (const s of st.sparks) { if (s.t > 1.2) { s.m.visible = false; continue; } s.t += dt; const u = s.t / 1.2; s.m.visible = true; s.m.scale.setScalar(Math.sin(Math.PI * Math.min(1, u)) * .7 + .01); s.m.rotation.z = u * 2; s.m.material.opacity = 1 - u * u; }
    if (st.warm !== undefined) { W.fire.intensity += ((st.warm || 0) - W.fire.intensity) * Math.min(1, dt * 1.5); if (st.warm) { v3.set(0, 3.2, .6); st.g.localToWorld(v3); W.fire.position.copy(v3); W.fire.color.set('#ffb066'); } }
    if (st.tab) { const r = st.road.step(dt); st.tab.position.x = st.tab0() + r * st.tabL(); st.lift.step(dt); st.fly.step(dt); } st.slide?.step(dt);
  },
  progress: () => T.st.prog,
  tap(x, y) {
    const { st } = T; if (st.game !== 'castles') return; let best = null, d = 1e9; for (const L of st.lands) { if (L.has) continue; const [a, b] = toScreen(L.g, 0, .6, 0), q = Math.hypot(a - x, b - y); if (q < d) { d = q; best = L; } }
    if (best && d < Math.max(140, W.vw * .2)) { castle(best); return true; }
  },
  grab(x, y) { const h = O.grab1(x, y), g = T.st.game; return h && { move: (X, Y) => { if (T.st.game === g) h.move(X, Y); }, up: () => { if (T.st.game === g) h.up(); } }; },
  grab1(x, y) {
    const { st } = T, g = st.game; if (!g || g === 'castles') return null;
    if (g === 'join') { const j0 = st.join, x0 = x; return { move(X) { st.join = Math.min(1, Math.max(j0, j0 + Math.abs(X - x0) / (W.vw * .38))); st.joinS.set(st.join); st.prog = Math.round(st.join * 10); }, up() { if (st.join < .8) { st.join = 0; st.joinS.t = 0; } else { st.join = 1; st.joinS.t = 1; } } }; }
    if (g === 'rub') { let px = x, py = y; return { move(X, Y) { const [a, b] = toScreen(st.crowns[0].g, 0, .3, 0); if (Math.hypot(a - X, b - Y) < Math.max(120, W.vw * .2)) { const d = Math.hypot(X - px, Y - py); rubBy(d / (W.vw * 2.2)); } px = X; py = Y; }, up() { } }; }
    if (g === 'road') { const r0 = st.road.x, x0 = x, len = Math.abs(toScreen(st.g, st.tab0() + st.tabL(), 0, TZ())[0] - toScreen(st.g, st.tab0(), 0, TZ())[0]) * 1.05; return { move(X) { const n = Math.min(1, Math.max(r0, r0 + (X - x0) / len)); if (Math.floor(n * 8) !== Math.floor(st.pull * 8)) S.play('pop2', { gain: .5, rate: .8 + n * .5 }); st.pull = n; st.road.set(n); st.prog = Math.round(n * 10); }, up() { if (st.pull < .92) { st.pull = Math.max(0, st.pull - .25); st.road.t = st.pull; } else { st.pull = 1; st.road.t = 1; } } }; }
    if (g === 'crown') { const y0 = y, d0 = st.down, len = Math.abs(toScreen(st.g, 0, 3.6, -.5)[1] - toScreen(st.g, 0, 2.6, -.5)[1]); return { move(X, Y) { st.down = Math.min(1, Math.max(d0, d0 + (Y - y0) / len)); st.prog = Math.round(st.down * 10); }, up() { if (st.down < .9) st.down = Math.max(0, st.down - .3); else st.down = 1; } }; }
    if (g === 'wave') { let px = x, dir = 0, run = 0; return { move(X) { const d = X - px; px = X; if (!d) return; const s = Math.sign(d); if (s !== dir) { if (run > W.vw * .08) waveOnce(); run = 0; dir = s; } run += Math.abs(d); }, up() { if (run > W.vw * .12) waveOnce(); } }; }
    return null;
  },
  key() { const { st } = T, g = st.game; if (g === 'castles') { const L = st.lands.find(L => !L.has); if (L) castle(L); return true; } if (g === 'join') { st.join = 1; st.joinS.t = 1; return true; } if (g === 'rub') { rubBy(.35); return true; } if (g === 'road') { st.pull = Math.min(1, st.pull + .34); st.road.t = st.pull; return true; } if (g === 'crown') { st.down = 1; return true; } if (g === 'wave') { waveOnce(); return true; } },
  leave() { const { st } = T; st.warm = 0; st.slide = null; for (const L of st.lands) L.s.t = 0; if (st.tab) st.tab.visible = st.floor.visible = false; }, gone() { W.fire.intensity = 0; W.fire.color.set(0xff8a2a); }
}; Object.assign(OPT, O);
export const { st, SH, fetchAll, step, arrive, unfold, leave, gone, tap, grab, key, sounds, tex } = T; const { later, pop, put, look, hop } = T;
export async function build(parent, stripes) { await T.build(parent, stripes); late2({ add: T.add, hang: T.hang, st }); st.place(); }
st.place = () => {
  if (!st.lands) return; const b = st.by, P = (k, x, z, sx) => { const f = b[k]; if (!f) return; f.g.position.set(x, f.o.y || 0, z); if (sx !== undefined) f.m.scale.x = sx; };
  P('smith', W.wide ? 2.35 : 1.6, -.75); P('mind', -1.25, -1.25); P('morta', 1.25, -1.25);
  if (b.knight) { P('knight', -8, -.2); P('bishop', -9.4, -.5); P('monks', -10.8, -1.2); P('king', 0, -.55); P('queen', W.wide ? 2.55 : 2.0, -.85); P('bird', .25, -.2); b.bird.g.position.y = 4.42; for (let i = 0; i < 6; i++) { const f = b['flower' + i], x = f.x0; f.g.position.x = Math.sign(x) * (W.wide ? Math.abs(x) * 1.1 : Math.min(3.2, Math.abs(x))); } }
  for (const f of st.crowns) { f.P.x.set(0); f.P.y.set(0); f.P.z.set(0); }
  if (st.banners) st.banners.forEach((h, i) => { h.g.position.x = (W.wide ? [-4.3, -2.6, 2.6, 4.3] : [-3.0, -1.85, 1.85, 3.0])[i]; });
};

function castle(L) { const { st } = T; L.has = 1; st.n++; st.prog = st.n; L.castle.pop(0); L.castle.a.v = 2; S.play('pop' + (1 + L.k % 3), { gain: .8, rate: .9 + L.k * .07 }); S.play('chime' + (1 + L.k % 4), { gain: .4 }); later(.35, () => { L.duke.pop(0); S.play('pop2', { gain: .5, rate: 1.2 }); }); later(.6, () => { L.hill.push(.6); }); st.pup.ears(4); }
function rubBy(d) { const { st } = T, c = st.crowns[0], r0 = st.rub; st.rub = Math.min(1, st.rub + d); st.prog = Math.round(st.rub * 12); const dull = new THREE.Color('#8f8476'); c.m.material.color.copy(dull).lerp(new THREE.Color('#ffffff'), ss(0, 1, st.rub)); if (Math.floor(st.rub * 5) !== Math.floor(r0 * 5)) { spark(c, (Math.random() - .5) * .8, .2 + Math.random() * .4); S.play('chime' + (1 + (st.rub * 5 | 0) % 4), { gain: .5 }); c.push(.4); } }
function spark(f, x = 0, y = .3) { const { st } = T, s = st.sparks.find(s => s.t > 1.2) || st.sparks[0]; f.g.updateWorldMatrix(true, false); v3.set(x, y, .25); f.g.localToWorld(v3); st.g.worldToLocal(v3); s.m.position.copy(v3); s.t = 0; }
function waveOnce() { const { st } = T; st.waves++; st.prog = st.waves; st.pup.wag(); st.pup.ears(6); st.pup.a.v += 1.5; S.play('chime' + (1 + st.waves % 4), { gain: .6 }); const b = st.by.bird; b.a.v += 4; b.push(st.waves % 2 ? .8 : -.8); }
const head = (sx, sy) => { const p = st.pup, d = PIECES['pup-body']; let y0 = 9; for (let i = 1; i < d.p.length; i += 2) y0 = Math.min(y0, d.p[i]); const [x, y] = joint('pup-body', sx, sy); p.m.updateWorldMatrix(true, false); v3.set(x - d.w / 2, y - y0 - .02, .12); p.m.localToWorld(v3); st.g.worldToLocal(v3); return [v3.x, v3.y, v3.z]; };
const hold = (f, k, dy, dz = .12) => { const g = st.by[k].g, s = st.by[k].s; return () => [g.position.x, g.position.y + dy * s, g.position.z + dz]; };

export async function tell(from = 1) {
  S.loop('m-day', 0, 1.2); S.loop('m-mi', .3); sounds(); const b = st.by, pup = st.pup, L = st.lands;
  const landsUp = () => { L.forEach(l => { l.s.set(1); l.hill.pop(0); l.castle.pop(0); l.duke.pop(0); l.has = 1; }); st.n = N; };
  if (from <= 1) {
    shot(SH.pup(), 1); put(pup, W.wide ? -2.2 : -1.55, W.wide ? 3.4 : 2.5); pup.g.scale.x = .62; later(.4, () => { pup.ears(6); pup.wag(); }); later(1.1, () => look('hills', .45));
    L.forEach((l, i) => later(2.0 + i * .22, () => { l.s.t = 1; S.play('pop' + (1 + i % 3), { gain: .5, rate: 1.1 }); })); await say('mi01', 'Seniai seniai Lietuvoje buvo daug mažų kraštų.'); L.forEach((l, i) => { l.hill.pop(i * .16); later(i * .16, () => S.play('pop' + (1 + i % 3), { gain: .55 })); }); await wait(1.2); pup.hop();
    await T.game('castles', { text: 'Paliesk kalvas!', point: c => { const l = L.find(l => !l.has) || L[2], [x, y] = toScreen(l.g, 0, .7, 0); return [x, y + Math.sin(c * 12.57) * 7]; }, done: () => st.n >= N, after: 7, auto: dt => { st.at = (st.at || 0) + dt; if (st.at > .7) { st.at = 0; const l = L.find(l => !l.has); if (l) castle(l); } } });
    await wait(.9); later(.2, () => L.forEach((l, i) => later(i * .14, () => { l.duke.a.v += 2.5; }))); await say('mi02', 'Kunigaikščiai gyveno pilyse ant kalvų.'); await wait(.2);
    later(.2, () => hop(['hill0', 'hill1', 'hill2', 'hill3', 'hill4'], .08)); later(1.2, () => L.forEach((l, i) => later(i * .1, () => { l.castle.a.v += 3; }))); later(2.1, () => { hop(['duke0', 'duke1', 'duke2', 'duke3', 'duke4'], .1); }); pup.hop(); await wait(.5); await say('mi03', 'Daug kalvų, daug pilių ir daug kunigaikščių!', 'pup'); await wait(.6);
  } else { landsUp(); look('hills'); put(pup, W.wide ? -2.2 : -1.55, W.wide ? 3.4 : 2.5); }
  if (from <= 2) {
    [2.92, 3.8, 4.92, 5.92, 7.0].forEach((t, i) => later(t, () => { L[i].duke.a.v += 4; L[i].duke.push(i % 2 ? .5 : -.5); S.play('chime' + (1 + i % 4), { gain: .55, rate: 1 + i * .1 }); })); await say('mi04', 'Penki kunigaikščiai! Suskaičiuokime kartu: vienas, du, trys, keturi, penki.', 'pup'); await wait(.4);
    look('lands', .5); later(.25, () => { L[2].duke.a.v += 4; S.play('chime3'); }); await say('mi05', 'Mindaugas pradėjo jungti mažus kraštus į vieną didelę Lietuvą.'); await wait(.3);
    await T.game('join', { text: 'Sutrauk kraštus į vieną!', point: c => { const e = ss(.1, .85, c), [x, y] = toScreen(L[4].g, 0, .1, .3), [x2] = toScreen(st.g, P1()[4][0], .1, P1()[4][1] + .3); return [mix(x, x2 - 30, e), y]; }, done: () => st.joinS.x > .97 && st.join >= 1, after: 7, auto: dt => { st.join = Math.min(1, st.join + dt * .5); st.joinS.t = st.join; } });
    S.play('thud', { gain: .55 }); W.shake = .25; st.thump.v += 6; st.oneS.t = 1; later(.3, () => S.play('chime4')); later(.5, () => hop(['duke0', 'duke1', 'duke2', 'duke3', 'duke4'], .12)); later(1.0, () => pup.hop()); await wait(1.6);
    later(.3, () => { L[2].duke.a.v += 5; S.play('chime3', { gain: .6 }); }); later(1.6, () => L.forEach((l, i) => i !== 2 && later(i * .1, () => l.duke.push(i < 2 ? -.6 : .6)))); await say('mi06', 'Bet Mindaugas tapo visos Lietuvos valdovu.'); await wait(1.0);
  } else { landsUp(); st.join = 1; st.joinS.set(1); st.oneS.set(1); }
  const fold = () => { L.forEach((l, i) => { l.duke.pop(i * .05, 0); l.castle.pop(.1 + i * .05, 0); l.hill.pop(.2 + i * .05, 0); l.s.t = 0; }); S.play('unfold', { rate: .9 }); };
  const crownsAt = () => { const [c0, c1] = st.crowns; c0.P.x.set(-1.05); c0.P.y.set(1.98); c0.P.z.set(-1.9); c1.P.x.set(.84); c1.P.y.set(1.98); c1.P.z.set(-1.9); };
  const room = k => { for (const n of ['bkShop', 'bkHall', 'bkCrown', 'bkCity']) b[n].pop(n === k ? .15 : 0, n === k ? 1 : 0); st.floor.visible = !!k && k !== 'bkCity'; for (let i = 0; i < 9; i++) b['fg' + i].pop(i * .05, k && k !== 'bkCity' ? 0 : 1); if (k) S.play('unfold', { rate: 1.1, gain: .6 }); };
  const EVE = () => mix(-.62, W.sky.notch, .62);
  if (from <= 3) {
    fold(); room('bkShop'); st.warm = 2.5; look('shop', .55); await wait(.7); crownsAt(); later(.55, () => { b.smith.pop(); S.play('pop3'); }); later(.9, () => { st.crowns[0].pop(); st.crowns[0].m.material.color.set('#8f8476'); S.play('pop1'); }); put(pup, ...SP()); pup.pop(.4);
    later(2.4, () => { b.smith.a.v += 3; b.smith.push(-.6); }); await say('mi07', 'Karaliui reikia karūnos. Karūnos buvo sukurtos kitame mieste, Rygoje.'); await wait(.2); look('crown', .5); await wait(.9);
    await T.game('rub', { text: 'Patrink karūną pirštu!', point: c => { const [x, y] = toScreen(st.crowns[0].g, 0, .3, 0), a = c * Math.PI * 6; return [x + Math.sin(a) * 42, y + Math.sin(a * 2) * 10]; }, done: () => st.rub >= 1, after: 7, auto: dt => rubBy(dt * .35) });
    spark(st.crowns[0], 0, .5); S.play('star', { gain: .45 }); b.smith.a.v += 4; pup.hop(); await wait(1.2); look('shop', .5); await wait(.6);
    const c1 = st.crowns[1]; c1.m.material.color.set('#ffffff'); c1.pop(); S.play('pop3'); S.play('chime4', { gain: .7 }); spark(c1, 0, .5); later(.2, () => { pup.ears(9); pup.a.v += 2; });
    await say('mi08', 'Ten sukūrė net dvi karūnas!'); await wait(.2);
    look('gag', .5); await wait(.6); st.slide = new Spring(0, 9, 3.2); c1.hold = () => head(500, 165 + 128 * (st.slide?.x || 0)); c1.sc.t = 1.45; S.play('pop2', { rate: 1.3 }); await wait(.7);
    st.slide.t = 1; S.play('turn', { rate: 1.6, gain: .5 }); await wait(.6); pup.ears(-7); await wait(.9); await say('mi09', 'Dvi? Kam reikia dviejų karūnų? Kaip manai?', 'pup'); await wait(.3); pup.push(-.8); later(.4, () => pup.push(.8)); await wait(.8);
    b.smith.pop(0, 0); put(b.mind, -1.25, -1.25); put(b.morta, 1.25, -1.25); look('shop', .5); later(.15, () => { b.mind.pop(); S.play('pop1'); }); const c0 = st.crowns[0];
    later(.9, () => { c0.hold = hold(c0, 'mind', 2.9); c0.sc.t = .9; S.play('chime2'); }); later(3.0, () => { b.morta.pop(); S.play('pop3'); }); later(3.6, () => { c1.hold = hold(c1, 'morta', 2.72); c1.sc.t = .85; st.slide = null; S.play('chime3'); later(.3, () => { pup.ears(8); }); });
    await say('mi10', 'Viena karūna karaliui Mindaugui. O kita karalienei Mortai, jo žmonai.'); await wait(.8);
  } else { fold(); room('bkShop'); st.warm = 2.5; look('shop'); put(pup, ...SP()); put(b.mind, -1.25, -1.25); put(b.morta, 1.25, -1.25); b.mind.pop(); b.morta.pop(); const [c0, c1] = st.crowns; c0.pop(); c1.pop(); c0.hold = hold(c0, 'mind', 2.9); c1.hold = hold(c1, 'morta', 2.72); c0.sc.set(.9); c1.sc.set(.85); }
  const k = b.knight, bi = b.bishop, mo = b.monks, [c0, c1] = st.crowns;
  if (from <= 4) {
    b.smith.pop(0, 0); room('bkHall'); st.warm = 0; look('hall', .5); later(.3, () => walk(b.mind, 1.0, -.5, .9, .12)); later(.5, () => walk(b.morta, W.wide ? 2.6 : 2.0, -1.0, .6, .1)); b.mind.m.scale.x = -1; c0.hold = hold(c0, 'knight', 1.55, .3); c1.hold = hold(c1, 'bishop', 1.6, .3); c0.sc.t = .75; c1.sc.t = .7; put(k, -7.6, -.2); put(bi, -9.0, -.5); put(mo, -10.4, -1.2); k.pop(); bi.pop(); mo.pop(); put(pup, W.wide ? -2.3 : -1.45, W.wide ? 1.3 : 2.6); pup.g.scale.x = .62;
    await wait(1.4); st.tab.visible = true; S.play('pop2'); await wait(.4);
    const gx = W.wide ? [-.6, -1.95, -3.35] : [-.55, -1.5, -1.85], gz = [-.2, -.55, -2.0]; until(dt => { if (!st.tab) return true; const r = st.road.x; [k, bi, mo].forEach((f, i) => { const x0 = -7.6 - i * 1.4, p = f.g.position; p.x = mix(x0, gx[i], r); p.z = gz[i]; p.y = r > .02 && r < .98 ? Math.abs(Math.sin(r * 22 + i)) * .1 : 0; f.r.t = r > .02 && r < .98 ? Math.sin(r * 22 + i) * .05 : 0; }); return st.game === 'road-done'; }).catch(() => { });
    await T.game('road', { text: 'Patrauk juostelę!', point: c => { const e = ss(.1, .85, c), [x, y] = toScreen(st.g, st.tab0() + e * st.tabL() * .95, .02, TZ()); return [x, y]; }, done: () => st.road.x > .97 && st.pull >= 1, after: 7, auto: dt => { st.pull = Math.min(1, st.pull + dt * .32); st.road.t = st.pull; } });
    st.game = 'road-done'; st.tab.visible = false; S.play('chime4'); b.mind.a.v += 3; later(.3, () => b.morta.a.v += 3); await wait(.8);
    later(.15, () => { k.a.v += 4; S.play('pop1'); }); later(.85, () => { bi.a.v += 4; S.play('pop2'); }); later(1.55, () => { mo.a.v += 4; mo.push(.5); S.play('pop3'); }); pup.hop(); await wait(.5); await say('mi11', 'Riteris, vyskupas, vienuoliai! Kiek daug svečių! Visi keliauja pas Mindaugą.', 'pup'); await wait(.8);
  } else { b.smith.pop(0, 0); room('bkHall'); st.warm = 0; look('hall'); put(b.mind, 1.25, -.5); b.mind.m.scale.x = -1; put(b.morta, W.wide ? 2.6 : 2.0, -.85); put(k, -.6, -.2); put(bi, -1.95, -.5); put(mo, -3.35, -1.2); k.pop(); bi.pop(); mo.pop(); c0.hold = hold(c0, 'knight', 1.55, .3); c1.hold = hold(c1, 'bishop', 1.6, .3); c0.sc.set(.75); c1.sc.set(.7); put(pup, -2.2, 2.6); }
  if (from <= 5) {
    later(.3, () => { walk(b.mind, 0, -.55, 1.0, .12).catch(() => { }); b.mind.m.scale.x = 1; }); later(.6, () => walk(k, -1.2, -.25, 1.0, .1)); later(.8, () => walk(bi, 1.2, -.45, 1.4, .1)); later(.9, () => walk(mo, W.wide ? -2.7 : -1.75, -2.1, 1, .1)); later(.2, () => room('bkCrown')); later(1.5, () => { bi.m.scale.x = -1; });
    for (let i = 0; i < 6; i++) later(3.1 + i * .22, () => { b['flower' + i].pop(); S.play('pop' + (1 + i % 3), { gain: .5, rate: 1.2 }); }); await say('mi12', 'Ir štai atėjo didžioji diena. Buvo vasara, liepos mėnuo.'); await wait(.3);
    look('king', .45); c0.hold = hold(c0, 'mind', 3.55, .2); c0.sc.t = .9; S.play('chime2'); await wait(.6); await say('mi13', 'Tai vadinasi karūnuoti. Karūną uždeda ant galvos, štai taip!', 'pup'); await wait(.2);
    const top = 3.55, end = 2.38; c0.hold = () => [b.mind.g.position.x, mix(top, end, ss(0, 1, st.down)), b.mind.g.position.z + .2];
    await T.game('crown', { text: 'Uždėk karūną!', point: c => { const e = ss(.1, .8, c), [x, y] = toScreen(st.g, 0, mix(top + .2, end + .3, e), -.35); return [x, y]; }, done: () => st.down >= 1 && c0.P.y.x < end + .12, after: 7, auto: dt => { st.down = Math.min(1, st.down + dt * .4); } });
    c0.hold = null; c0.a.set(0); c0.g.visible = false; b.king.a.set(1); b.king.g.visible = true; b.mind.a.set(0); b.king.t = -1; b.king.goal = 1; b.king.b.v += 3; spark(b.king, 0, 2.5); S.hush(.35); S.play('star', { gain: .6 }); S.play('chime4'); await wait(1.0);
    look('hall', .4); st.banners.forEach((h, i) => { h.drop(.3 + i * .35, 0); T.later(.3 + i * .35, () => S.play('chime' + (1 + i % 4), { gain: .45, rate: .9 + i * .08 })); });
    later(2.0, () => { c1.hold = hold(c1, 'queen', 2.12, .15); c1.sc.t = .7; }); later(2.75, () => { c1.hold = null; c1.a.set(0); c1.g.visible = false; b.queen.a.set(1); b.queen.goal = 1; b.queen.t = -1; b.queen.g.visible = true; b.morta.a.set(0); spark(b.queen, 0, 2.3); S.play('chime3'); });
    await say('mi14', 'Taip Mindaugas tapo pirmuoju Lietuvos karaliumi.'); await wait(1.0); S.hush(1); W.sky.a.t = EVE(); st.warm = 7;
    later(.2, () => hop(['knight', 'bishop', 'monks', 'queen'], .18)); later(4.1, () => { pup.howl(1.1); }); await say('mi15', 'Kokia didelė šventė! Pastaukime iš džiaugsmo, tik tyliai: auuu!', 'pup'); await wait(1.0);
  } else { b.mind.pop(0, 0); put(b.king, 0, -.55); b.king.pop(); put(k, -1.35, -.25); put(bi, 1.3, -.4); bi.m.scale.x = -1; put(mo, W.wide ? -2.7 : -1.75, -2.1); b.morta.pop(0, 0); b.queen.pop(); room('bkCrown'); W.sky.a.set(EVE()); st.warm = 7; st.banners.forEach(h => h.drop(0, 0)); for (let i = 0; i < 6; i++) b['flower' + i].pop(); c0.pop(0, 0); c1.pop(0, 0); c0.hold = c1.hold = null; look('hall'); }
  { const off = ['king', 'queen', 'knight', 'bishop', 'monks', 'mind', 'morta']; off.forEach((n, i) => b[n].pop(i * .06, 0)); st.banners.forEach((h, i) => h.drop(i * .05, 10)); c0.pop(0, 0); c1.pop(0, 0); S.play('unfold', { rate: .85 }); room('bkCity'); W.sky.a.t = -.62; st.warm = 0; await wait(.8); }
  look('statue', .45); pop('plinth', .1); later(.5, () => { b.statue.pop(); S.play('thud', { gain: .5 }); W.shake = .2; }); later(1.4, () => { b.bird.pop(); S.play('chime1', { gain: .5 }); }); put(pup, -1.6, 2.0); pup.g.scale.x = .62;
  await say('mi16', 'Vilniuje stovi karaliaus Mindaugo paminklas.'); await wait(.3); pup.ears(6); await wait(.4); await say('mi17', 'Kai būsi Vilniuje, aplankyk karalių su tėveliais. Ir pamojuok jam nuo manęs!', 'pup'); await wait(.2);
  await T.game('wave', { text: 'Pamojuok karaliui!', point: c => { const [x, y] = toScreen(b.statue.g, 0, 2.0, .3); return [x + Math.sin(c * Math.PI * 4) * Math.min(90, W.vw * .16), y]; }, done: () => st.waves >= 4, after: 7, auto: dt => { st.wt = (st.wt || 0) + dt; if (st.wt > .9) { st.wt = 0; waveOnce(); } } });
  await wait(.4); { const f = b.bird, p = f.g.position, a = [p.x, p.y, p.z]; let t = 0; S.play('chime4', { gain: .6 }); await until(dt => { t = Math.min(1, t + dt / 1.6); const h = head(520, 110), e = ss(0, 1, t); p.set(mix(a[0], h[0], e), mix(a[1], h[1] + .05, e) + Math.sin(Math.PI * t) * 1.2, mix(a[2], h[2] + .05, e)); f.m.scale.x = t < .5 ? -1 : 1; return t >= 1; }); st.perch = () => { const h = head(520, 110); p.set(h[0], h[1] + .05, h[2] + .05); }; pup.ears(8); pup.wag(); }
  until(() => { st.perch?.(); return !st.perch; }).catch(() => { }); await wait(.8);
  later(1.2, () => { pup.howl(1.2); }); later(1.5, () => { st.perch = null; const f = b.bird; f.a.v += 3; S.play('pop3', { rate: 1.4 }); let t = 0; const p = f.g.position, a = [p.x, p.y, p.z]; until(dt => { t = Math.min(1, t + dt / 1.4); p.set(a[0] + t * 3, a[1] + Math.sin(t * 2.6) * 2.2, a[2] - t); return t >= 1; }).catch(() => { }); }); await say('mi18', 'Iki kito karto! Auuu!', 'pup'); await wait(1.2);
  await T.ending();
}
