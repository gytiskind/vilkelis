export const DAYS = [
  { id: 'kucios', on: [12, 24], mood: 'feast', home: { win: [[-.527, .449, .34, .33], [.527, .449, .34, .33]], door: [-.16, .02], chim: [.54, 1.56] }, art: 'mini-kucios', size: 1.0, spot: [-21, 2.45], sign: 'sign-kucios', foot: 1, ink: '#35549b', hello: ['k02', 'Šiandien Kūčios! O kas jas sugalvojo?'], words: 'Kūčios: pirmoji žvaigždė ir šieno stiebelis', hint: 'Paliesk namelį. Čia Kūčios!', story: true },
  { id: 'kaledos', on: [12, 25], mood: 'feast', lights: [[-.52, .95, '#ff6a4a'], [.46, .9, '#ffd34f'], [-.2, 1.65, '#6fd0ff'], [.34, 2.05, '#ff8ac0'], [-.08, 2.65, '#ffd34f']], star: [.0, 3.35], art: 'xmas-tree', size: .62, spot: [17, 2.35], sign: 'sign-kaledos', foot: 0, rs: 3.43, ink: '#a8332a', words: 'Kalėdos: kelionė aplink pasaulį', hint: 'Paliesk eglutę. Čia Kalėdos!', story: true },
];
export const MONTHS = ['sausio', 'vasario', 'kovo', 'balandžio', 'gegužės', 'birželio', 'liepos', 'rugpjūčio', 'rugsėjo', 'spalio', 'lapkričio', 'gruodžio'], LONG = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
export const START = LONG.reduce((a, n) => [...a, a.at(-1) + n], [0]), YEAR = 365, STEP = Math.PI * 2 / YEAR;
export const dayOf = (m, d) => START[m - 1] + d - .5, wrap = d => ((d + YEAR / 2) % YEAR + YEAR) % YEAR - YEAR / 2;
export const nameOf = x => { const d = Math.floor(((x % YEAR) + YEAR) % YEAR), m = START.findIndex((s, i) => d < START[i + 1]); return MONTHS[m] + ' ' + (d - START[m] + 1); };
export const open = () => DAYS.filter(d => d.story);
export function today(t = new Date()) { const now = dayOf(t.getMonth() + 1, Math.min(t.getDate(), LONG[t.getMonth()])), near = open().map(d => [wrap(dayOf(...d.on) - now), d]).filter(([k]) => k > -14 && k < 36).sort((a, b) => Math.abs(a[0]) - Math.abs(b[0]))[0]; return { day: near ? dayOf(...near[1].on) : now, feast: near?.[1] }; }
