let ctx, master, music, muted = false; const raw = {}, buf = {}, loops = {}; export const URLS = {};
try { muted = localStorage.getItem('muted') === '1'; } catch { }
const LV = { 'm-day': .16, 'm-dream': .22, 'm-building': .2, day: .3, night: .3, fire: .0, wolf: .95, pack: .85, unfold: .5, turn: .55, thud: .7, ratchet: .0, star: .8, straw: .35, knock: .8, splash: .45, pop1: .4, pop2: .4, pop3: .4, chime1: .2, chime2: .2, chime3: .2, chime4: .2 };
export const has = n => { if (ctx) get(n); return !ctx || !!buf[n]; };
export const load = names => Promise.all(names.map(n => raw[n] ||= fetch(URLS[n] || `audio/${n}.mp3`).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).catch(() => { delete raw[n]; return null; })));
const dec = {}, get = n => dec[n] ||= (async () => { load([n]); const a = await raw[n]; if (a) try { return buf[n] = await ctx.decodeAudioData(a.slice(0)); } catch { } setTimeout(() => delete dec[n], 1500); return null; })();
export function start() {
  if (ctx) { ctx.resume(); return; } const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { }
  ctx = new A(); master = ctx.createGain(); master.gain.value = muted ? 0 : 1; const c = ctx.createDynamicsCompressor(); c.threshold.value = -10; c.ratio.value = 6; master.connect(c).connect(ctx.destination); music = ctx.createGain(); music.connect(master); ctx.resume();
  document.addEventListener('visibilitychange', () => document.hidden ? ctx.suspend() : ctx.resume());
  for (const n in raw) get(n);
}
export async function play(n, o = {}) { if (!ctx) return; const b = await get(n); if (!b || o.stale?.()) return; const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; s.playbackRate.value = o.rate || 1; g.gain.value = (o.gain ?? 1) * (LV[n] ?? 1); s.connect(g); if (o.pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = o.pan; g.connect(p).connect(master); } else g.connect(master); s.start(0); const t0 = ctx.currentTime + (ctx.outputLatency || 0); return { at: () => ctx.state === 'running' ? ctx.currentTime - t0 : -1, /* how far the ear is in it; -1 = nothing is heard now */ stop: () => { g.gain.setTargetAtTime(0, ctx.currentTime, .08); s.stop(ctx.currentTime + .5); } }; }
export async function loop(n, v, tc = .8) { const L = loops[n] ||= { v: 0 }; L.v = v; if (!ctx) return; if (!L.g) { if (!v) return; L.g = ctx.createGain(); L.g.gain.value = 0; L.g.connect(n.startsWith('m-') ? music : master); const b = await get(n); if (!b) return; const s = ctx.createBufferSource(); s.buffer = b; s.loop = true; s.connect(L.g); s.start(0); } L.g.gain.setTargetAtTime(L.v, ctx.currentTime, tc); }
export const duck = on => { if (ctx) music.gain.setTargetAtTime(on ? .38 : 1, ctx.currentTime, .25); };
export const hush = v => { if (ctx) music.gain.setTargetAtTime(v, ctx.currentTime, .3); };
export const level = n => LV[n];
export function mute(v) { if (v !== undefined) { muted = v; if (ctx) master.gain.setTargetAtTime(v ? 0 : 1, ctx.currentTime, .05); try { localStorage.setItem('muted', v ? '1' : '0'); } catch { } } return muted; }
