import * as S from './sound.js';
export const DUR = { l05: 5.07, l06: 6.84, l17: 3.71, l18: 4.18, l19: 2.8, l21: 4.28, l23: 7.31, l24: 1.96, l27: 5.07, l28: 4.68, l30: 6.24, l31: 7, l33: 7.89, l35: 7.99, l36: 3.71, l48: 2.61, siauliai: 12.41 };
const FILM = new URLSearchParams(location.search).has('film'); let jobs = [], run = 0, voice = null; export const STOP = Symbol('stop');
export const until = f => new Promise((ok, no) => jobs.push({ f, ok, no, run }));
export const wait = s => until(dt => (s -= dt) <= 0);
export function tick(dt) { const now = jobs; jobs = []; const keep = now.filter(j => { let d; try { d = j.f(dt); } catch (e) { j.no(e); return false; } if (d) { j.ok(); return false; } return true; }); jobs = keep.concat(jobs); }
export function cancel() { run++; const j = jobs; jobs = []; j.forEach(x => x.no(STOP)); voice?.then(v => v?.stop()); voice = null; S.duck(false); ui.caption(''); ui.hint(); ui.link(); }
export async function play(fn) { cancel(); const r = run; try { await fn(); } catch (e) { if (e !== STOP) throw e; } return r === run; }
export const ui = { caption() { }, hint() { }, beat() { }, talk() { }, hots() { }, link() { }, cards() { } };
export async function say(id, text, who, stop) { const r = run; let s = DUR[id] + .15, cut, over = 0, w = FILM ? 0 : 2.5; ui.caption(text, DUR[id]); await until(dt => S.has(id) || (w -= dt) <= 0);
  S.duck(true); voice = S.play(id, { stale: () => r !== run || over }); if (who === 'pup') ui.talk(DUR[id]); await until(dt => (s -= dt) <= 0 || (cut = stop?.())); over = 1; S.duck(false); voice?.then(v => v?.stop()); if (cut) ui.talk(0); voice = null; }
export const hint = (k, t) => ui.hint(k, t);
