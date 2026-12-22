import * as S from './sound.js';
export const DUR = { l05: 5.07, l24: 1.96, siauliai: 12.41 }, MOUTH = {"l05":"3930674859952533346720000001499616435983000046994460653000000035995985871088562578983223442000482006","l24":"0688866677550000873358552645999900441"};
const FILM = new URLSearchParams(location.search).has('film'); let jobs = [], run = 0, voice = null; export const STOP = Symbol('stop');
export const on = { id: '' };
export const until = f => new Promise((ok, no) => jobs.push({ f, ok, no, run }));
export const wait = s => until(dt => (s -= dt) <= 0);
export function tick(dt) { const now = jobs; jobs = []; const keep = now.filter(j => { let d; try { d = j.f(dt); } catch (e) { j.no(e); return false; } if (d) { j.ok(); return false; } return true; }); jobs = keep.concat(jobs); }
export function cancel() { run++; const j = jobs; jobs = []; j.forEach(x => x.no(STOP)); voice?.then(v => v?.stop()); voice = null; on.id = ''; ui.talk(0); S.duck(false); ui.caption(''); ui.hint(); ui.link(); }
export async function play(fn) { cancel(); const r = run; try { await fn(); } catch (e) { if (e !== STOP) throw e; } return r === run; }
export const ui = { caption() { }, hint() { }, beat() { }, talk() { }, hots() { }, link() { }, cards() { } };
export async function say(id, text, who, stop) { on.id = id; const r = run; let s = DUR[id] + .15, cut, over = 0, w = FILM ? 0 : 2.5; const pg = pages(text), L = s; let n = 0; ui.caption(pg[0][0]); await until(dt => S.has(id) || (w -= dt) <= 0);
  S.duck(true); const o = { stale: () => r !== run || over }; voice = who === 'pup' ? speak(id, o, () => !o.stale()) : S.play(id, o); await until(dt => { while (n < pg.length - 1 && L - s + dt > pg[n][1] * L) ui.caption(pg[++n][0]); return (s -= dt) <= 0 || (cut = stop?.()); }); over = 1; S.duck(false); voice?.then(v => v?.stop()); if (who === 'pup') ui.talk(0); voice = null; on.id = ''; }
export function pages(t) { if (t.length < 88) return [[t, 1]]; const S_ = t.match(/[^.!?]+[.!?]+\s*/g) || [t], P = []; for (const q of S_) { const l = P[P.length - 1]; if (l && (l + q).length < 84) P[P.length - 1] += q; else P.push(q); } let k = 0; return P.map(q => [q.trim(), (k += q.length) / t.length]); }
const speak = (id, o, ok) => { const v = S.play(id, o); if (FILM) ui.talk(DUR[id], id); else v.then(x => { if (x && ok()) ui.talk(DUR[id], id, x.at); }); return v; };
export function awoo(p) { if (on.id) return false; const r = run; p.howl(.9); speak('l24', {}, () => r === run && !on.id); return true; }
export const hint = (k, t) => ui.hint(k, t);
