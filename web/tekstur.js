// tekstur.js — semua tekstur dibuat saat start (pabrik batu/relief Borobudur tetap ada bila diperlukan). Foto CC0 dipakai hanya sebagai butiran batu/tanah.
import * as T from './lib/three.module.js';
import { acak, fbm, noise, klem, campur, TAU } from './util.js';
export const KANJI = { gambar: null, isi: ["旅館", "米", "薬", "茶", "魚", "本", "酒", "花", "時計", "広島", "長崎", "八月", "六日", "製図室", "安全第一", "長崎行", "証明書", "平和", "九日", "船"] };
const kanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', { willReadFrequently: true })]; };
const muatGambar = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('gagal memuat ' + src)); i.src = src; });
export function tex(c, srgb = true, ulang = true) { const t = new T.CanvasTexture(c); if (srgb) t.colorSpace = T.SRGBColorSpace; if (ulang) t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; return t; }

// tinggi (Float32Array 0..1) -> normal map
export function keNormal(H, w, h, kuat, ulang = true) {
  const [c, x] = kanvas(w, h), d = x.createImageData(w, h), D = d.data;
  const at = (i, j) => H[(ulang ? (j + h) % h : klem(j, 0, h - 1)) * w + (ulang ? (i + w) % w : klem(i, 0, w - 1))];
  for (let j = 0, k = 0; j < h; j++) for (let i = 0; i < w; i++, k += 4) {
    const nx = (at(i - 1, j) - at(i + 1, j)) * kuat, ny = (at(i, j + 1) - at(i, j - 1)) * kuat, l = 1 / Math.hypot(nx, ny, 1);
    D[k] = (nx * l * .5 + .5) * 255; D[k + 1] = (ny * l * .5 + .5) * 255; D[k + 2] = (l * .5 + .5) * 255; D[k + 3] = 255;
  }
  x.putImageData(d, 0, 0); return tex(c, false, ulang);
}

// Balok andesit tanpa semen: susunan bata rata, sambungan rapat, butiran dari foto batu berlumut.
function batuSusun(foto, { S = 1024, baris = 14, kolom = 7, seed = 1, celah = 2.2, warna = [158, 153, 144], kontras = .5, acakLebar = .35 } = {}) {
  const R = acak(seed), [c, x] = kanvas(S, S), H = new Float32Array(S * S), hb = S / baris; x.fillStyle = '#2a2722'; x.fillRect(0, 0, S, S);
  const petak = [];
  for (let b = 0; b < baris; b++) {
    let xs = [], u = kolom < 2 ? 0 : (b % 2) * .5 + R() * .12; for (let k = 0; k < kolom; k++) xs.push((k + u + (R() - .5) * acakLebar) * S / kolom);
    for (let k = 0; k < kolom; k++) { const a = xs[k], z = k + 1 < kolom ? xs[k + 1] : xs[0] + S; petak.push([a, b * hb, z - a, hb]); }
  }
  for (const [px, py, w, h] of petak) {
    const n = .87 + R() * .22, warm = (R() - .5) * 16, sx = R() * (foto.width - w * 1.3), sy = R() * (foto.height - h * 1.3), tinggi = .55 + R() * .3, tx = (R() - .5) * .16, ty = (R() - .5) * .16;
    for (const o of [0, -S]) {
      const X = px + o; if (X > S || X + w < 0) continue;
      x.save(); x.beginPath(); x.rect(X + celah / 2, py + celah / 2, w - celah, h - celah); x.clip();
      x.fillStyle = `rgb(${warna[0] * n + warm},${warna[1] * n},${warna[2] * n - warm})`; x.fillRect(X, py, w, h);
      x.globalAlpha = kontras; x.globalCompositeOperation = 'luminosity'; x.drawImage(foto, sx, sy, w * 1.2, h * 1.2, X, py, w, h);
      x.globalAlpha = .55; x.globalCompositeOperation = 'soft-light'; x.fillStyle = n > .97 ? '#fff' : '#777'; x.fillRect(X, py, w, h); x.restore();
      for (let j = Math.max(0, py | 0); j < Math.min(S, py + h); j++) for (let i = Math.max(0, X | 0); i < Math.min(S, X + w); i++) {
        const e = Math.min(i - X, X + w - i, j - py, py + h - j); H[j * S + i] = klem(e / 7) ** .6 * .5 + tinggi * .35 + ((i - X) / w - .5) * tx + ((j - py) / h - .5) * ty;
      }
    }
  }
  const d = x.getImageData(0, 0, S, S), D = d.data;
  for (let k = 0; k < S * S; k++) { const l = (D[k * 4] + D[k * 4 + 1] + D[k * 4 + 2]) / 765, e = klem(H[k] * 1.7), m = (.5 + .5 * e) * (.62 + .55 * l + .18); H[k] += l * .32; for (let q = 0; q < 3; q++) { const abu = l * 255; D[k * 4 + q] = klem(campur(warna[q] * (.35 + l * 1.25), campur(abu, D[k * 4 + q], .6), .45) * m, 0, 255); } }
  x.putImageData(d, 0, 0); return { map: tex(c), normalMap: keNormal(H, S, S, 3.2) };
}

// ---- Relief: gambar siluet berlapis -> tinggi membulat -> normal + oklusi ----
function figur(x, cx, y, s, jenis, R) {
  x.save(); x.translate(cx, y); x.scale(s, s); x.lineCap = x.lineJoin = 'round';
  const E = (a, b, r, q = r, t = 0) => { x.beginPath(); x.ellipse(a, b, r, q, t, 0, TAU); x.fill(); }, L = (w, ...p) => { x.lineWidth = w; x.beginPath(); x.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) x.lineTo(p[i], p[i + 1]); x.stroke(); };
  if (jenis === 'duduk') { E(0, -14, 50, 17); E(-26, -26, 28, 12, .3); E(26, -26, 28, 12, -.3); x.beginPath(); x.moveTo(-19, -28); x.lineTo(-27, -86); x.quadraticCurveTo(0, -98, 27, -86); x.lineTo(19, -28); x.fill(); L(12, -25, -80, -40, -50, -10, -34); L(12, 25, -80, 40, -50, 10, -34); E(0, -114, 17, 20); E(0, -138, 9, 9); }
  if (jenis === 'berdiri') { const g = R() < .5 ? 1 : -1; L(15, -9, 0, -11, -46); L(15, 12, 0, 9, -46); x.beginPath(); x.moveTo(-22, -38); x.lineTo(-17, -84); x.lineTo(-24, -124); x.lineTo(24, -124); x.lineTo(16, -84); x.lineTo(23, -38); x.fill(); L(11, 22 * g, -118, 40 * g, -92, 32 * g, -140); L(11, -22 * g, -118, -34 * g, -90, -12 * g, -76); E(3 * g, -146, 15, 18); x.beginPath(); x.moveTo(-15, -158); x.lineTo(0, -188); x.lineTo(16, -158); x.fill(); }
  if (jenis === 'pohon') { L(15, 0, 0, 5, -70, -4, -118); for (let i = 0; i < 26; i++) { const a = R() * TAU, r = Math.sqrt(R()) * 54; E(Math.cos(a) * r, -152 + Math.sin(a) * r * .85, 13 + R() * 5, 9, R() * 3); } }
  if (jenis === 'gajah') { E(0, -72, 72, 46); E(76, -96, 33, 36); E(58, -98, 17, 30, .2); L(17, 100, -86, 114, -50, 106, -14, 122, -6); for (const a of [-50, -20, 26, 50]) L(23, a, -48, a, -8); L(8, -70, -82, -86, -40); L(8, 98, -66, 122, -60); }
  if (jenis === 'kapal') { x.beginPath(); x.moveTo(-175, -76); x.quadraticCurveTo(-130, -24, -70, -20); x.lineTo(100, -20); x.quadraticCurveTo(150, -28, 185, -88); x.lineTo(122, -58); x.lineTo(-118, -56); x.fill(); L(10, -56, -52, -46, -216); L(10, 62, -52, 54, -200); x.beginPath(); x.moveTo(-136, -198); x.lineTo(24, -214); x.lineTo(12, -106); x.lineTo(-112, -96); x.fill(); x.beginPath(); x.moveTo(30, -194); x.lineTo(130, -176); x.lineTo(114, -92); x.lineTo(40, -98); x.fill(); L(7, -158, -8, 150, -8); for (let i = 0; i < 6; i++) E(-90 + i * 34, -64, 9, 12); for (let i = 0; i < 9; i++) { x.lineWidth = 7; x.beginPath(); x.arc(-180 + i * 45, 14, 20, Math.PI, 0); x.stroke(); } }
  if (jenis === 'rumah') { x.fillRect(-60, -16, 120, 16); for (const a of [-48, -16, 16, 48]) x.fillRect(a - 5, -92, 10, 80); x.beginPath(); x.moveTo(-86, -90); x.lineTo(-48, -138); x.lineTo(48, -138); x.lineTo(86, -90); x.fill(); x.beginPath(); x.moveTo(-34, -142); x.lineTo(0, -182); x.lineTo(34, -142); x.fill(); }
  if (jenis === 'payung') { L(7, 0, 0, 0, -190); x.beginPath(); x.moveTo(-52, -186); x.quadraticCurveTo(0, -246, 52, -186); x.fill(); }
  x.restore();
}
function relief(foto) {
  const P = 768, W = P * 4, Ht = P * 2, [a, x] = kanvas(W, Ht), R = acak(77);
  x.fillStyle = '#000'; x.fillRect(0, 0, W, Ht);
  const isi = [
    [['kapal', 384, 1.75]], [['duduk', 384, 2.3], ['berdiri', 150, 1.9], ['berdiri', 620, 1.9], ['payung', 384, 2.3]], [['gajah', 330, 2], ['berdiri', 640, 1.95], ['payung', 300, 2.35]], [['pohon', 150, 2.5], ['duduk', 390, 2], ['duduk', 610, 1.8]],
    [['rumah', 250, 2.5], ['berdiri', 520, 2.1], ['berdiri', 670, 1.95]], [['berdiri', 120, 2.1], ['berdiri', 270, 2.15], ['pohon', 440, 2.3], ['berdiri', 640, 2.15]], [['duduk', 180, 1.9], ['rumah', 400, 2.7], ['duduk', 620, 1.9]], [['berdiri', 110, 2], ['gajah', 370, 1.8], ['pohon', 660, 2.4]]];
  isi.forEach((l, k) => { const ox = (k % 4) * P, oy = (k >> 2) * P; x.save(); x.beginPath(); x.rect(ox + 14, oy + 14, P - 28, P - 28); x.clip(); x.fillStyle = x.strokeStyle = '#fff'; x.fillRect(ox, oy + P - 88, P, 88); for (const [j, cx, s] of l) figur(x, ox + cx, oy + P - 96, s * 1.28, j, R); for (let i = 0; i < 9; i++) { x.beginPath(); x.ellipse(ox + R() * P, oy + 40 + R() * 60, 34, 13, R() - .5, 0, TAU); x.fill(); } x.restore(); });
  const ambil = px => { const [b, y] = kanvas(W, Ht); y.filter = `blur(${px}px)`; y.drawImage(a, 0, 0); return y.getImageData(0, 0, W, Ht).data; };
  const b1 = ambil(2), b2 = ambil(8), b3 = ambil(18), H = new Float32Array(W * Ht), [c, z] = kanvas(W, Ht);
  z.fillStyle = z.createPattern(foto, 'repeat'); z.fillRect(0, 0, W, Ht); const d = z.getImageData(0, 0, W, Ht), D = d.data;
  for (let k = 0; k < W * Ht; k++) {
    const i = k % W, j = (k / W) | 0, m = b1[k * 4] / 255, n = b2[k * 4] / 255, o = b3[k * 4] / 255, l = (D[k * 4] + D[k * 4 + 1] + D[k * 4 + 2]) / 765;
    const sel = Math.min(i % 256, 256 - i % 256, (j + ((i / 256 | 0) % 2) * 0) % 154, 154 - j % 154) < 1.6 ? .55 : 1;   // sambungan balok menerus di relief
    H[k] = (m * .42 + m * n * .95) + l * .13 + (sel - 1) * .25; const gelap = (.58 + .42 * m + .22 * m * n) * (1 - .5 * o * (1 - m)) * sel;
    for (let q = 0; q < 3; q++) D[k * 4 + q] = klem([172, 160, 142][q] * (.55 + l * .85) * gelap, 0, 255);
  }
  z.putImageData(d, 0, 0); return { map: tex(c, true, false), normalMap: keNormal(H, W, Ht, 5.5, false) };
}

function daun(kisi, warna) {   // gugus daun lebar, tiap helai punya tulang & gradasi
  const S = 512, [c, x] = kanvas(S, S), R = acak(kisi); x.lineCap = 'round';
  x.strokeStyle = '#4a3a1c'; x.lineWidth = 5; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; x.beginPath(); x.moveTo(256, 256); x.quadraticCurveTo(256 + Math.cos(a) * 80, 256 + Math.sin(a) * 60, 256 + Math.cos(a + .3) * 175, 256 + Math.sin(a + .3) * 175); x.stroke(); }
  for (let i = 0; i < 62; i++) {
    const a = R() * TAU, r = 40 + Math.sqrt(R()) * 165, p = 34 + R() * 20, l = p * .56; x.save(); x.translate(256 + Math.cos(a) * r, 256 + Math.sin(a) * r); x.rotate(a + (R() - .5) * 1.5);
    const g = x.createLinearGradient(-p, 0, p, 0), [h, s, v] = warna(R); g.addColorStop(0, `hsl(${h - 6},${s}%,${v * .74}%)`); g.addColorStop(1, `hsl(${h + 6},${s}%,${v * 1.12}%)`); x.fillStyle = g;
    x.beginPath(); x.moveTo(-p, 0); x.quadraticCurveTo(-p * .3, -l * 1.25, p, 0); x.quadraticCurveTo(-p * .3, l * 1.25, -p, 0); x.fill();
    x.fillStyle = 'rgba(0,30,0,.16)'; x.beginPath(); x.moveTo(-p, 0); x.quadraticCurveTo(-p * .3, l * 1.25, p, 0); x.fill(); x.strokeStyle = 'rgba(235,255,170,.35)'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(-p, 0); x.lineTo(p * .85, 0); x.stroke(); x.restore();
  }
  return tex(c, true, false);
}
function pelepah() { // separuh pelepah kelapa: tulang di bawah (v=0), anak daun ke atas
  const [c, x] = kanvas(1024, 256), R = acak(5); x.lineCap = 'round';
  for (let i = 0; i < 88; i++) { const u = i / 88, X = 20 + u * 950, L = Math.sin(Math.min(1, u * 1.5 + .22) * Math.PI * .5) * (1 - u ** 4 * .75) * 238; const h = 74 + R() * 22; x.fillStyle = `hsl(${h},${52 + R() * 14}%,${27 + R() * 15}%)`; x.beginPath(); x.moveTo(X - 6, 252); x.quadraticCurveTo(X + 20, 252 - L * .5, X + 46 + R() * 16, 252 - L); x.quadraticCurveTo(X + 34, 252 - L * .45, X + 8, 252); x.fill(); }
  x.fillStyle = '#8d8a3c'; x.fillRect(0, 246, 1000, 10); return tex(c, true, false);
}
function kulit() {
  const S = 512, H = new Float32Array(S * S), [c, x] = kanvas(S, S), d = x.createImageData(S, S);
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const k = j * S + i, w = fbm(i / 64, j / 128, 3, 8 >> 0) * 26, a = Math.abs(Math.sin((i + w) / S * Math.PI * 11)), g = klem(a * 1.5) ** .7 * (.75 + .25 * noise(i / 8, j / 32, 0)); H[k] = g; const v = .36 + .64 * g; d.data.set([142 * v, 116 * v, 86 * v, 255], k * 4); }
  x.putImageData(d, 0, 0); return { map: tex(c), normalMap: keNormal(H, S, S, 3) };
}
function derau() { const S = 256, [c, x] = kanvas(S, S), d = x.createImageData(S, S); for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) d.data.set([fbm(i / 32, j / 32, 5, 8) * 255, fbm(i / 16 + .5, j / 16, 4, 16) * 255, noise(i / 4, j / 4, 64) * 255, 255], (j * S + i) * 4); x.putImageData(d, 0, 0); return tex(c, false); }
function rerata(foto, S = 1024, k = .5) { // foto tanah -> peta detail abu di sekitar 0.5
  const [c, x] = kanvas(S, S); x.filter = 'grayscale(1) contrast(1.15)'; x.drawImage(foto, 0, 0, S, S); const d = x.getImageData(0, 0, S, S), D = d.data; let m = 0; for (let i = 0; i < D.length; i += 4) m += D[i]; m /= D.length / 4;
  for (let i = 0; i < D.length; i += 4) { const v = 127 + (D[i] - m) * k * 2; D[i] = D[i + 1] = D[i + 2] = v; } x.putImageData(d, 0, 0); return tex(c, false);
}
function kepul() { const S = 256, [c, x] = kanvas(S, S), d = x.createImageData(S, S); for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const u = i / S * 2 - 1, v = j / S * 2 - 1, n = fbm(i / 40, j / 40, 5), r = Math.hypot(u, v) + (n - .5) * .75, a = klem((.82 - r) * 2.1); const s = klem(.86 + (n - .5) * .5 - v * .2); d.data.set([255 * s, 255 * s, 255 * s, 255 * a * a * (3 - 2 * a)], (j * S + i) * 4); } x.putImageData(d, 0, 0); return tex(c, true, false); }

function pematang(foto) { const [c, x] = kanvas(512, 512); x.drawImage(foto, 0, 0, 512, 512); x.globalCompositeOperation = 'multiply'; x.fillStyle = '#cfd48a'; x.fillRect(0, 0, 512, 512); const t = tex(c); t.repeat.set(.5, .5); return t; }
function beton(ul) { const [c, x] = kanvas(512, 512), R = acak(77); x.fillStyle = '#d9cfba'; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 1600; i++) { x.fillStyle = R() < .5 ? 'rgba(120,105,80,.07)' : 'rgba(255,255,255,.12)'; x.fillRect(R() * 512, R() * 512, 2 + R() * 18, 2 + R() * 10); } x.fillStyle = 'rgba(90,75,55,.55)'; for (let i = 0; i < 4; i++) { x.fillRect(i * 128, 0, 3, 512); x.fillRect(0, i * 128, 512, 3); } const t = tex(c); ul ? t.repeat.set(ul * .5, ul * .5) : t.repeat.set(60, 65); return t; }
function genteng() { const [c, x] = kanvas(512, 512), R = acak(31); x.fillStyle = '#5e2518'; x.fillRect(0, 0, 512, 512); for (let j = 0; j < 12; j++) for (let i = -1; i < 13; i++) { const a = i * 42.7 + (j % 2) * 21, b = j * 42.7, v = R(), g = x.createLinearGradient(a, 0, a + 42, 0); g.addColorStop(0, `hsl(${12 + v * 8},${48 + v * 12}%,${26 + v * 8}%)`); g.addColorStop(.45, `hsl(${14 + v * 8},${54 + v * 12}%,${43 + v * 9}%)`); g.addColorStop(1, `hsl(${10 + v * 8},50%,${24 + v * 8}%)`); x.fillStyle = g; x.beginPath(); x.moveTo(a + 1, b); x.lineTo(a + 41, b); x.lineTo(a + 41, b + 33); x.quadraticCurveTo(a + 21, b + 48, a + 1, b + 33); x.fill(); x.fillStyle = 'rgba(20,5,0,.35)'; x.fillRect(a, b, 42, 6); } return tex(c); }
export async function buatTekstur() {
  try { const f = new FontFace('Anton', `url(${window.GAMBAR?.Anton || 'font/Anton-Regular.ttf'})`); document.fonts.add(await f.load()); } catch (e) { console.log('font Anton tidak termuat, memakai cadangan'); }
  const [lumut, rumput] = await Promise.all(['mossy_rock', 'leafy_grass'].map(n => muatGambar(window.GAMBAR?.[n] || `tex/${n}.jpg`)));
  KANJI.gambar = await muatGambar(window.GAMBAR?.kanji || 'tex/kanji.png');
  const polos = kanvas(8, 8); polos[1].fillStyle = '#fff'; polos[1].fillRect(0, 0, 8, 8); const kb = kanvas(512, 512); kb[1].drawImage(lumut, 0, 0, 512, 512); kb[1].globalCompositeOperation = 'saturation'; kb[1].fillStyle = '#888'; kb[1].globalAlpha = .75; kb[1].fillRect(0, 0, 512, 512);
  return {
    daunLebar: daun(11, R => [72 + R() * 26, 62 + R() * 16, 30 + R() * 14]), daunGelap: daun(23, R => [92 + R() * 26, 48 + R() * 14, 24 + R() * 11]), pelepah: pelepah(), pematang: pematang(rumput), beton: beton(), betonK: beton(.5), genteng: genteng(), polosBatu: batuSusun(lumut, { S: 512, seed: 5, baris: 8, kolom: 4, celah: 4, warna: [186, 178, 164], kontras: .45 }), putih: tex(polos[0]), detailBatu: tex(kb[0]), kulit: kulit(), derau: derau(), detail: rerata(rumput), kepul: kepul(),
  };
}

// ================= TEKSTUR ROMA: plester, batu, lantai basal, genteng, kayu, mosaik, fresko, lapisan abu, batu apung =================
const halus01 = (a, b, x) => { x = klem((x - a) / (b - a)); return x * x * (3 - 2 * x); };
function voronoi(S, n, seed, jit = .85) { // -> tinggi membulat per sel + nomor sel; bisa diulang mulus
  const R = acak(seed), P = [...Array(n * n)].map(() => [R() * jit + (1 - jit) / 2, R() * jit + (1 - jit) / 2]), D = new Float32Array(S * S), I = new Uint16Array(S * S);
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const u = i / S * n, v = j / S * n, a = Math.floor(u), b = Math.floor(v); let f1 = 9, f2 = 9, id = 0; for (let q = -1; q < 2; q++) for (let p = -1; p < 2; p++) { const k = ((b + q + n) % n) * n + (a + p + n) % n, dx = a + p + P[k][0] - u, dy = b + q + P[k][1] - v, d = Math.sqrt(dx * dx + dy * dy); if (d < f1) { f2 = f1; f1 = d; id = k; } else if (d < f2) f2 = d; } D[j * S + i] = f2 - f1; I[j * S + i] = id; }
  return { D, I };
}
const lukis = (S, f, kuat = 3) => { const [c, x] = kanvas(S, S), d = x.createImageData(S, S), H = new Float32Array(S * S); for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const [r, g, b, h] = f(i, j, j * S + i); H[j * S + i] = h; const k = (j * S + i) * 4; d.data[k] = r; d.data[k + 1] = g; d.data[k + 2] = b; d.data[k + 3] = 255; } x.putImageData(d, 0, 0); return { map: tex(c), normalMap: keNormal(H, S, S, kuat), c, x }; };
export function teksturRoma() {
  const O = {}, h = i => ((Math.imul(i + 11, 2654435761) >>> 0) / 4294967296);
  O.plester = lukis(512, (i, j) => { const a = fbm(i / 128, j / 128, 5, 4), b = fbm(i / 32 + .5, j / 32, 4, 16), s = fbm(i / 32, j / 256, 3, 16), r = Math.abs(fbm(i / 85.33 + 3, j / 85.33, 4, 6) - .5) < .0042 * halus01(.50, .62, fbm(i / 128 + 7, j / 128 + 2, 3, 4)) ? .76 : 1, v = (.80 + .22 * a + .10 * (b - .5) - .16 * klem((s - .55) * 3)) * r; return [250 * v, 246 * v, 238 * v, b * .5 + a * .4 - (r < 1 ? .25 : 0)]; }, 2.2);
  { const V = voronoi(512, 9, 5); O.batu = lukis(512, (i, j, k) => { const e = klem(V.D[k] * 5.5), n = .70 + .38 * h(V.I[k]), b = fbm(i / 16, j / 16, 4, 32), v = campur(.50, n * (.80 + .36 * b), klem(e * 1.6)), w = h(V.I[k] + 77); return [232 * v, (222 - w * 14) * v, (204 - w * 34) * v, Math.sqrt(e) * .6 + b * .22]; }, 3); }
  { const V = voronoi(1024, 8, 9, .95); O.basal = lukis(1024, (i, j, k) => { const e = klem(V.D[k] * 4.6), n = .78 + .34 * h(V.I[k]), b = fbm(i / 32, j / 32, 5, 32), g = noise(i / 4, j / 4, 256), m = klem(e * 2.2 - .15), v = n * (.70 + .5 * b + .10 * (g - .5)), w = h(V.I[k] + 31) * .10; return [campur(118, (150 + 60 * w) * v, m), campur(98, 150 * v, m), campur(74, (152 - 50 * w) * v, m), Math.pow(e, .55) * .75 + b * .20 + g * .03]; }, 4.2); }
  const kerikil = (S, n, r0, r1, dasarW, warna, kuat, seed) => { const [c, x] = kanvas(S, S), [ch, h] = kanvas(S, S), R = acak(seed); x.fillStyle = dasarW; x.fillRect(0, 0, S, S); h.fillStyle = '#000'; h.fillRect(0, 0, S, S); const d0 = x.getImageData(0, 0, S, S), D0 = d0.data; for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const v = .78 + .44 * fbm(i / 32, j / 32, 5, S / 32), k = (j * S + i) * 4; for (let q = 0; q < 3; q++) D0[k + q] *= v; } x.putImageData(d0, 0, 0); for (let i = 0; i < n; i++) { const r = r0 + Math.pow(R(), 2.2) * (r1 - r0), a = R() * S, b = R() * S, t = R() * 3, e = .62 + R() * .3, w = warna[Math.floor(R() * warna.length)]; for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) { const X = a + ox, Y = b + oy; if (X < -r1 || X > S + r1 || Y < -r1 || Y > S + r1) continue; x.fillStyle = 'rgba(40,32,26,.38)'; x.beginPath(); x.ellipse(X + r * .16, Y + r * .22, r * 1.06, r * e * 1.06, t, 0, TAU); x.fill(); const g = x.createRadialGradient(X - r * .3, Y - r * .3, r * .1, X, Y, r * 1.1); g.addColorStop(0, w[0]); g.addColorStop(1, w[1]); x.fillStyle = g; x.beginPath(); x.ellipse(X, Y, r, r * e, t, 0, TAU); x.fill(); const q = h.createRadialGradient(X, Y, 0, X, Y, r); q.addColorStop(0, 'rgb(230,230,230)'); q.addColorStop(.7, 'rgb(150,150,150)'); q.addColorStop(1, 'rgb(50,50,50)'); h.fillStyle = q; h.beginPath(); h.ellipse(X, Y, r, r * e, t, 0, TAU); h.fill(); } } const hd = h.getImageData(0, 0, S, S).data, H = new Float32Array(S * S); for (let i = 0; i < S * S; i++) H[i] = hd[i * 4] / 255; return { map: tex(c), normalMap: keNormal(H, S, S, kuat) }; };
  O.apung = kerikil(1024, 5200, 5, 24, '#b9b1a3', [['#f6f1e6', '#bdb5a6'], ['#e4ddcf', '#a79f92'], ['#d2cabc', '#968e82'], ['#fbf7ee', '#c9c1b2']], 2.6, 6); O.pasir = kerikil(1024, 700, 2, 9, '#d8bd90', [['#efdcb6', '#b89a6c'], ['#cdb48a', '#a0855c'], ['#f4ecd8', '#c4b08c']], 1.6, 9);
  if (0) { const V = voronoi(512, 16, 21, .95); O.apungLama = lukis(512, (i, j, k) => { const e = klem(V.D[k] * 3.2), n = .74 + .34 * h(V.I[k]), g = noise(i / 3, j / 3, 0), por = g > .78 ? .74 : 1, v = n * (.52 + .5 * Math.sqrt(e)) * por, w = h(V.I[k] + 5); return [226 * v, (220 - 8 * w) * v, (208 - 22 * w) * v, Math.sqrt(e) * .9 - (por < 1 ? .12 : 0)]; }, 4.5); }
  O.genteng = lukis(512, (i, j) => { const kol = Math.floor(i / 102.4), bar = Math.floor(j / 102.4), u = (i / 102.4) % 1, v = (j / 102.4) % 1, n = h(kol * 7 + bar * 13), b = fbm(i / 32, j / 32, 4, 16), bibir = v < .10 ? .55 : 1, k = (.78 + .34 * n) * (.78 + .44 * b) * bibir * (.86 + .14 * v); return [214 * k, (118 + n * 18) * k, (78 + n * 16) * k, (1 - v) * .55 + (u < .06 || u > .94 ? .3 : 0) + b * .12]; }, 3.4);
  O.kawara = lukis(512, (i, j) => { const kol = Math.floor(i / 64), bar = Math.floor(j / 64), u = (i / 64) % 1, v = (j / 64) % 1, n = h(kol * 7 + bar * 13), b = fbm(i / 32, j / 32, 4, 16), g = Math.sin(u * Math.PI), k = (.70 + .34 * n) * (.74 + .5 * b) * (v < .12 ? .50 : 1) * (.66 + .42 * g); return [122 * k, 128 * k, 138 * k, (1 - v) * .4 + g * .6 + b * .08]; }, 3.6);
  O.kayu = lukis(512, (i, j) => { const p = Math.floor(i / 128), u = (i % 128) / 128, n = h(p + 3), g = fbm(i / 16 + p * 5, j / 170.67, 4, 0), s = Math.abs(Math.sin((g * 9 + u * 5 + n * 6))), v = (.62 + .30 * s + .16 * n) * (u < .03 || u > .97 ? .42 : 1); return [198 * v, 142 * v, 90 * v, s * .3 + (u < .03 || u > .97 ? -.5 : 0)]; }, 2.6);
  { // mosaik lantai hitam-putih: bingkai gelombang + kotak
    const [c, x] = kanvas(1024, 1024), R = acak(3), n = 96, s = 1024 / n; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = Math.min(i % 32, 31 - i % 32), b = Math.min(j % 32, 31 - j % 32), m = Math.min(a, b), k = Math.abs((i % 32) - 15.5) + Math.abs((j % 32) - 15.5); const g = m < 1 || (m > 2 && m < 4) || (k < 10 && k > 7) || k < 4, v = .82 + R() * .22; x.fillStyle = '#8d8272'; x.fillRect(i * s, j * s, s + 1, s + 1); x.fillStyle = g ? `rgb(${52 * v},${50 * v},${56 * v})` : `rgb(${238 * v},${230 * v},${212 * v})`; x.fillRect(i * s + 1, j * s + 1, s - 2, s - 2); } O.mosaik = tex(c); }
  { // lapisan abu & batu apung, 1 petak = 8 m; v=0 di bawah: apung putih, apung abu, abu halus berlapis
    const [c, x] = kanvas(1024, 1024), R = acak(8), L = [[0, .24, '#d8d2c4', 1], [.24, .42, '#a9a49b', 1], [.42, .47, '#7d766c', 0], [.47, .60, '#b6ab98', 0], [.60, .64, '#8b8174', 0], [.64, .80, '#c4b8a2', 0], [.80, .84, '#8f8576', 0], [.84, 1.01, '#ada08a', 0]]; for (const [a, b, w] of L) { x.fillStyle = w; x.fillRect(0, 1024 * (1 - b), 1024, 1024 * (b - a) + 1); } for (const [a, b, , ap] of L) { const N = ap ? 1500 : 420; for (let i = 0; i < N; i++) { const px = R() * 1024, py = 1024 * (1 - a - R() * (b - a)), r = ap ? 4 + R() * 9 : 1 + R() * 3, v = R(); x.fillStyle = `rgba(60,52,44,.35)`; x.beginPath(); x.ellipse(px, py + 2, r * 1.1, r * .85, R() * 3, 0, TAU); x.fill(); x.fillStyle = v < .5 ? 'rgba(250,246,236,.75)' : 'rgba(160,154,146,.8)'; x.beginPath(); x.ellipse(px, py, r, r * .75, R() * 3, 0, TAU); x.fill(); } } for (let i = 0; i < 130; i++) { x.strokeStyle = R() < .5 ? 'rgba(70,60,48,.20)' : 'rgba(255,248,232,.20)'; x.lineWidth = 1 + R() * 3; const y = R() * 600; x.beginPath(); x.moveTo(0, y); x.bezierCurveTo(300, y + R() * 26 - 13, 700, y + R() * 26 - 13, 1024, y); x.stroke(); } O.lapis = tex(c); }
  const gambarKain = (a, b) => { const [c, x] = kanvas(256, 256); x.fillStyle = a; x.fillRect(0, 0, 256, 256); x.fillStyle = b; for (let i = 0; i < 4; i++) x.fillRect(i * 64, 0, 32, 256); x.fillStyle = 'rgba(40,20,0,.10)'; for (let i = 0; i < 64; i++) x.fillRect(0, i * 4, 256, 1.5); return tex(c); }; O.kain = [gambarKain('#efe3c6', '#c23a2c'), gambarKain('#f0e6cc', '#d59a2e'), gambarKain('#e9dfca', '#3f7a86')];
  return O;
}
