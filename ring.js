import { THREE, paper } from './engine.js'; import { START, STEP, YEAR, wrap } from './days.js';
const MONTH = ['sausis', 'vasaris', 'kovas', 'balandis', 'gegužė', 'birželis', 'liepa', 'rugpjūtis', 'rugsėjis', 'spalis', 'lapkritis', 'gruodis'], COL = ['#3f6d9c', '#5583ae', '#7fae6a', '#94bf62', '#b3cc55', '#e9c04a', '#efac3c', '#ea9440', '#dd7a3c', '#c95f38', '#8e6a63', '#345c8c'];
const R0 = 3.73, R1 = 4.41, CW = 1024, CH = 300, Y = .142, N = 18, WEEK = [1, 8, 15, 22, 29];
let teeth; const M4 = new THREE.Matrix4(), M5 = new THREE.Matrix4(), out = new Float32Array(YEAR).fill(-1), C = new THREE.Color();
const week = d => { const m = START.findIndex((s, i) => d < START[i + 1]); return WEEK.includes(d - START[m] + 1); };
function draw(cv) {
  const c = cv.getContext('2d'); MONTH.forEach((t, i) => {
    const n = START[i + 1] - START[i], x0 = (i % 2) * CW, y0 = (i >> 1) * CH, dx = CW / n; c.save(); c.translate(x0, y0); c.beginPath(); c.rect(0, 0, CW, CH); c.clip(); c.fillStyle = COL[i]; c.fillRect(0, 0, CW, CH); c.fillStyle = 'rgba(255,255,255,.07)'; for (let d = 0; d < n; d += 2) c.fillRect(d * dx, 0, dx, CH);
    c.fillStyle = 'rgba(255,255,255,.75)'; c.fillRect(0, 0, CW, 4); c.fillStyle = 'rgba(30,15,10,.28)'; c.fillRect(CW - 5, 0, 5, CH); c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(0, 0, 4, CH);
    c.textAlign = 'center'; c.textBaseline = 'alphabetic'; const ink = (s, x, y, f) => { c.font = f; c.fillStyle = 'rgba(40,20,10,.35)'; c.fillText(s, x + 2, y + 5); c.fillStyle = '#fffaf0'; c.fillText(s, x, y); };
    ink(t, CW / 2, 138, '800 132px Figtree,system-ui,sans-serif'); c.fillStyle = '#fffaf0'; for (let d = 1; d <= n; d++) { const w = WEEK.includes(d), x = (d - .5) * dx; c.fillRect(x - (w ? 4 : 2.5), w ? 246 : 264, w ? 8 : 5, 60); if (w && d < 29) ink(String(d), Math.max(24, x), 236, '800 66px Figtree,system-ui,sans-serif'); } c.restore();
  });
}
export function buildRing(rot) {
  const cv = document.createElement('canvas'); cv.width = CW * 2; cv.height = CH * 6; draw(cv); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; document.fonts?.load('800 60px Figtree').then(() => { draw(cv); t.needsUpdate = true; }).catch(() => { });
  const pos = [], nor = [], uv = [], uv1 = [], ix = [], K = 14; for (let i = 0; i < 12; i++) for (let k = 0; k <= K; k++) { const a = (START[i] + (START[i + 1] - START[i]) * k / K) * STEP; for (const [r, v] of [[R0, 1], [R1, 0]]) { pos.push(Math.sin(a) * r, 0, Math.cos(a) * r); nor.push(0, 1, 0); uv.push((i % 2 + .001 + k / K * .998) / 2, 1 - ((i >> 1) + 1 - v) / 6); uv1.push(pos.at(-3) * .34, pos.at(-1) * .34); } if (k < K) { const b = (i * (K + 1) + k) * 2; ix.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); } }
  const g = new THREE.BufferGeometry(), F = (n, a, s) => g.setAttribute(n, new THREE.Float32BufferAttribute(a, s)); F('position', pos, 3); F('normal', nor, 3); F('uv', uv, 2); F('uv1', uv1, 2); g.setIndex(ix); const m = new THREE.Mesh(g, paper(t, { h: 1, grain: .4 })); m.position.y = Y; m.receiveShadow = true; rot.add(m);
  teeth = new THREE.InstancedMesh(new THREE.BoxGeometry(.05, .045, .6).translate(0, 0, -.3), new THREE.MeshLambertMaterial(), YEAR);  teeth.frustumCulled = false; for (let d = 0; d < YEAR; d++) { const i = START.findIndex((s, j) => d < START[j + 1]); teeth.setColorAt(d, week(d) ? C.set('#fffaf0') : C.set(COL[i]).lerp(new THREE.Color('#fffaf0'), .45)); } rot.add(teeth); turnRing(0, 1);
}
export function turnRing(x, all) {
  let n = 0; for (let d = 0; d < YEAR; d++) { const k = Math.abs(wrap(d + .5 - x)); if (k > N && out[d] === 0 && !all) continue; const o = k > N ? 0 : Math.exp(-k * k / 7); if (Math.abs(o - out[d]) < .002) continue; out[d] = o; const a = (d + .5) * STEP; M4.makeRotationY(a).multiply(M5.makeTranslation(0, .072, (week(d) ? 4.52 : 4.48) + o * .2)); teeth.setMatrixAt(d, M4); n++; }
  if (n) teeth.instanceMatrix.needsUpdate = true;
}
