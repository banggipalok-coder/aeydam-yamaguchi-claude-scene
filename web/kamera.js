// kamera.js — kunci kamera tiap shot + aturan sambungan antarshot (whip pan, larut, tembus benda, potong keras).
import { klem, campur } from './util.js';
import { SHOT, AKHIR, guncang } from './animasi.js';
export const DURASI = AKHIR, FPS = 30, FRAME = Math.round(AKHIR * 30);
const lunak = k => k * k * (3 - 2 * k), GAYA = { lunak: k => k * .35 + lunak(k) * .65, rata: k => k, keluar: k => 1 - (1 - k) ** 3, masuk: k => k * k, sentak: k => 1 - Math.pow(2, -9 * k) * (1 - k) };
export const DUR = { whip: .20, larut: .20, tembus: .17 };   // setengah durasi transisi (detik)
export function kameraShot(s, t) {
  const L = s.k; let i = 0; while (i < L.length - 2 && t >= L[i + 1][0]) i++; const A = L[i], B = L[i + 1] || A, u = B === A ? 0 : (t - A[0]) / (B[0] - A[0]), g = GAYA[B[5] || s.gaya || 'lunak'], k = u <= 0 ? u * .35 : u >= 1 ? 1 + (u - 1) * .35 : g(u);   // di luar batas shot kamera tetap mengalir pelan
  const m = (a, b) => a.map((v, j) => campur(v, b[j], k)), ik = s.ikut?.(t) || 0, pos = m(A[1], B[1]), lihat = m(A[2], B[2]), fov = campur(A[3], B[3], klem(k, -.2, 1.2)), roll = campur(A[4] || 0, B[4] || 0, k), h = (s.tangan ?? 1) * .5;
  pos[0] += ik; lihat[0] += ik; const gx = Math.sin(t * 1.9) * .010 + Math.sin(t * 4.3 + 1) * .005, gy = Math.sin(t * 2.3 + 2) * .008 + Math.sin(t * 5.1) * .004, q = guncang(t, s), d = Math.hypot(pos[0] - lihat[0], pos[1] - lihat[1], pos[2] - lihat[2]) / 8;
  lihat[0] += (gx * h * 2 + q * Math.sin(t * 71) * .16) * d; lihat[1] += (gy * h * 2 + q * Math.sin(t * 83 + 1) * .16) * d; let geser = 0; const w = DUR.whip;
  if (s.masuk === 'whip' && t < s.a + w) { const v = 1 - klem((t - s.a) / w); geser += v * v * .85 * (s.arahMasuk ?? 1); } const n = s.lanjut; if (n?.masuk === 'whip' && t > s.b - w) { const v = klem((t - s.b + w) / w); geser -= v * v * .85 * (n.arahMasuk ?? 1); }
  return { pos, lihat, fov, roll: roll + q * Math.sin(t * 61) * .012, geser };
}
SHOT.forEach((s, i) => { s.lanjut = SHOT[i + 1]; s.i = i; });
export const shotPada = t => SHOT.find(s => t < s.b - 1e-6) || SHOT[SHOT.length - 1];
export function sambungan(t) {
  const s = shotPada(t), n = s.lanjut, w = DUR.whip; let sapu = 0;
  for (const [q, p, m] of [[s, SHOT[s.i - 1], s.masuk], [n, s, n?.masuk]]) { if (!q || !p) continue; const d = DUR[m]; if (!d || m === 'whip') continue; const dd = q.durMasuk ? q.durMasuk / 2 : d; if (Math.abs(t - q.a) < dd - 1e-6) { const k = lunak((t - q.a + dd) / (2 * dd)); return m === 'larut' ? { A: p, B: q, k } : { A: p, B: q, k: klem((k - .28) / .44), za: k * 1.5, zb: (1 - k) * -.30, pusat: q.pusatMasuk }; } }
  if (s.masuk === 'whip' && t < s.a + w) { const v = 1 - (t - s.a) / w; sapu = v * v * .62; } if (n?.masuk === 'whip' && t > s.b - w) { const v = (t - s.b + w) / w; sapu = v * v * .62; } return { A: s, sapu };
}
