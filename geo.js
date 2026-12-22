export const KM = 44;
const R = 6371, D = Math.PI / 180, tm = (lat, lon) => { const p = lat * D, l = (lon - 24) * D; return [R * Math.atanh(Math.cos(p) * Math.sin(l)), R * Math.atan2(Math.tan(p), Math.cos(l))]; };
export const PLACES = { vilnius: [54.687, 25.280], trakai: [54.638, 24.934], siauliai: [55.934, 23.314] }; const V = tm(...PLACES.vilnius);
export const project = (lat, lon) => { const [e, n] = tm(lat, lon); return [(e - V[0]) / KM, (V[1] - n) / KM]; };
export const at = k => project(...PLACES[k]);
export const PAGE = { w: 11.4, h: 10.4, x: -1.855, z: -1.033 }, LAND = { w: 9, h: 7, ax: 4.625, ay: 3.45 };
