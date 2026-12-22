import * as DOORS from './tales/index.js';
export const DAYS = Object.values(DOORS).filter(d => d.on && d.art).sort((a, b) => a.on[0] * 32 + a.on[1] - b.on[0] * 32 - b.on[1]);
export const MONTHS = ['sausio', 'vasario', 'kovo', 'balandžio', 'gegužės', 'birželio', 'liepos', 'rugpjūčio', 'rugsėjo', 'spalio', 'lapkričio', 'gruodžio'], LONG = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
export const START = LONG.reduce((a, n) => [...a, a.at(-1) + n], [0]), YEAR = 365, STEP = Math.PI * 2 / YEAR;
export const dayOf = (m, d) => START[m - 1] + d - .5, wrap = d => ((d + YEAR / 2) % YEAR + YEAR) % YEAR - YEAR / 2;
export const nameOf = x => { const d = Math.floor(((x % YEAR) + YEAR) % YEAR), m = START.findIndex((s, i) => d < START[i + 1]); return MONTHS[m] + ' ' + (d - START[m] + 1); };
export const open = () => DAYS;
export function today(t = new Date()) { const now = dayOf(t.getMonth() + 1, Math.min(t.getDate(), LONG[t.getMonth()])), near = open().map(d => [wrap(dayOf(...d.on) - now), d]).filter(([k]) => k > -14 && k < 36).sort((a, b) => Math.abs(a[0]) - Math.abs(b[0]))[0]; return { day: near ? dayOf(...near[1].on) : now, feast: near?.[1] }; }
