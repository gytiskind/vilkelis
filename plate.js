import { THREE } from './engine.js'; import { MONTHS } from './days.js';
const CW = 600, NW = 150, CH = 150, W = 1200, H = 1500, PX = 296, INK = '#5a2a1c', PAPER = '#fdf7e8', FONT = '800 108px Figtree,system-ui,sans-serif', size = {}; let quads, last = '';
const cell = s => { const m = MONTHS.indexOf(s); if (m >= 0) return [(m % 2) * CW, (m >> 1) * CH, CW]; const n = +s - 1; return [(n % 8) * NW, 900 + (n >> 3) * CH, NW]; };
function write(cv) { const c = cv.getContext('2d'); c.fillStyle = PAPER; c.fillRect(0, 0, W, H); c.fillStyle = INK; c.font = FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; for (const s of [...MONTHS, ...Array.from({ length: 31 }, (_, i) => String(i + 1))]) { const [x, y, w] = cell(s); size[s] = Math.min(w - 6, c.measureText(s).width + 8); c.fillText(s, x + w / 2, y + CH / 2 + 4); } }
export function buildPlate() {
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; write(cv); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const g = new THREE.Mesh(new THREE.BoxGeometry(2.75, .05, .6), new THREE.MeshLambertMaterial({ color: PAPER })); g.castShadow = g.receiveShadow = true; const M = new THREE.MeshLambertMaterial({ map: t });
  quads = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, CH / PX), M); m.rotation.x = -Math.PI / 2; m.position.y = .0262; m.receiveShadow = true; g.add(m); return m; });
  document.fonts?.load(FONT).then(() => { write(cv); t.needsUpdate = true; const l = last; last = ''; if (l) showDate(l); }).catch(() => { }); return g;
}
export function showDate(s) {
  if (s === last) return false; last = s; const P = s.split(' '), L = P.map(q => size[q] / PX), gap = .1; let x = -(L[0] + L[1] + gap) / 2;
  P.forEach((q, i) => { const m = quads[i], w = L[i], [cx, cy, cw] = cell(q), u0 = (cx + cw / 2 - size[q] / 2) / W, u1 = (cx + cw / 2 + size[q] / 2) / W, v1 = 1 - cy / H, v0 = 1 - (cy + CH) / H; m.scale.x = w; m.position.x = x + w / 2; x += w + gap; const a = m.geometry.attributes.uv; a.setXY(0, u0, v1); a.setXY(1, u1, v1); a.setXY(2, u0, v0); a.setXY(3, u1, v0); a.needsUpdate = true; }); return true;
}
