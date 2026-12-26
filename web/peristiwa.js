// peristiwa.js — SATU daftar kejadian (detik VO). Gambar (animasi.js), bunyi (buat-suara.mjs), dan pemeriksaan (check.mjs) membaca angka yang sama, jadi suara selalu jatuh di frame sentuhan.
// jenis: 'kontak' = dua benda bersentuhan di layar | 'gerak' = benda/kamera melintas | 'suasana' = ruang. sebab = apa yang terlihat di gambar pada frame itu.
export const P = {
  kapur1: .06, kapur2: .42, tepuk: 1.12, kereta: 1.62, kilat1: 2.44, kaca1: 2.62, meja1: 3.46,
  koper: 6.02, duduk: 6.62, tiket: 7.42, sobek: 9.04, lepas: 9.36, henti: 12.30, kilat2: 13.02, gelombang: 15.42, lempar: 15.52, jatuh: 16.52, koperJatuh: 16.36,
  denging: 17.44, pegang: 19.68, peluit: 20.02, jendela: 21.62, lilit: [22.86, 23.10, 23.34, 23.58, 23.82, 24.06], pintu: 24.74, cangkir: 25.72, gebrak: [26.94, 27.46], remas: 28.02, buang: 28.72, kapur3: 29.64, kapur4: 30.02, kapur5: 30.40, tepuk2: 30.90, tarik: 31.92, kolong: 32.40, kilat3: 33.22, kaca2: 34.28,
  kertas: 37.42, lari: [38.18, 38.42, 38.66, 38.90, 39.14, 39.38, 39.62], balok: 40.52, bunker: 41.20, peluk: 42.10, genggam: 43.42, cap: 45.66, paku1: 46.98, paku2: 47.60, usap1: 50.55, usap2: 51.28, tali: [52.16, 52.42, 52.68], kencang: 52.92,
};
const E = (t, bunyi, jenis, sebab, o = {}) => ({ t, bunyi, jenis, sebab, ...o });
export const PERISTIWA = [
  E(P.kapur1, 'kapur', 'kontak', 'ujung kapur menggores papan tulis', { lama: .30 }), E(P.tepuk, 'tepukKayu', 'kontak', 'telapak Yamaguchi menepuk papan tulis', { k: .7 }),
  E(P.kereta, 'keretaLewat', 'gerak', 'lokomotif melintas di depan kamera', { lama: .85 }), E(P.kilat1, 'ledakan', 'kontak', 'langit di jendela memutih, awan jamur naik', { k: .8, lama: 1.9 }), E(P.kaca1, 'kaca', 'kontak', 'kaca jendela pecah ke dalam'), E(P.meja1, 'gedebuk', 'kontak', 'Yamaguchi mendarat di kolong meja'),
  E(P.koper, 'gedebukKoper', 'kontak', 'dua telapak menekan tutup koper'), E(P.duduk, 'gedebuk', 'kontak', 'hero menjatuhkan diri duduk di atas koper', { k: .6 }), E(P.tiket, 'kertas', 'kontak', 'dua jari menjepit tiket', { k: .7 }), E(P.sobek, 'sobek', 'kontak', 'jari menyobek lembar kalender', { lama: .32 }),
  E(P.kilat2, 'ledakan', 'kontak', 'kilat memutihkan layar lalu awan jamur', { k: 1, lama: 2.6 }), E(P.gelombang, 'angin', 'gerak', 'dinding debu menyapu jalan', { lama: .9 }), E(P.jatuh, 'gedebuk', 'kontak', 'badan jatuh ke dasar parit', { k: 1 }), E(P.denging, 'denging', 'suasana', 'tangan menutup telinga, dunia berdenyut kabur', { lama: 2.1 }),
  E(P.pegang, 'besi', 'kontak', 'tangan mencengkeram gagang pintu kereta'), E(P.peluit, 'peluit', 'suasana', 'uap keluar dari cerobong lokomotif', { lama: .9 }), E(20.36, 'rodaBesi', 'kontak', 'roda melewati sambungan rel'),
  ...P.lilit.filter((_, i) => i === 0).map((t, i) => E(t, 'kain', 'kontak', `lilitan perban ke-${i * 3 + 1} menutup lengan`)),
  E(P.pintu, 'pintuGeser', 'kontak', 'pintu geser kantor terbuka di relnya', { lama: .4 }), E(P.cangkir, 'pecahBelah', 'kontak', 'cangkir teh menghantam lantai'), ...P.gebrak.map((t, i) => E(t, 'gebrak', 'kontak', 'kedua telapak bos menggebrak meja', { k: 1 - i * .15 })), E(P.remas, 'remas', 'kontak', 'bos meremas gambar awan', { lama: .34 }), E(P.buang, 'ketukKaleng', 'kontak', 'gumpalan kertas masuk tempat sampah'),
  E(P.kapur3, 'kapur', 'kontak', 'kapur menggores alas awan', { lama: .3 }), E(P.kapur5, 'kapur', 'kontak', 'kapur menutup garis terakhir', { lama: .36 }), E(P.tepuk2, 'tepukKayu', 'kontak', 'Yamaguchi menepuk gambar awan'), E(P.tarik, 'kain', 'kontak', 'Yamaguchi menyambar kerah bos', { k: 1.2 }), E(P.kolong, 'gedebuk', 'kontak', 'dua badan jatuh ke kolong meja', { k: .9 }),
  E(P.kilat3, 'ledakan', 'kontak', 'awan jamur kedua di luar jendela', { k: 1, lama: 2.8 }), E(P.kaca2, 'kaca', 'kontak', 'seluruh kaca jendela pecah'),
  ...P.lari.filter((_, i) => i === 1 || i === 3).map(t => E(t, 'langkah', 'kontak', 'telapak menapak saat berlari')), E(P.balok, 'baloK', 'kontak', 'balok menghantam tanah'), E(P.bunker, 'engsel', 'gerak', 'pintu bunker terdorong keluar', { lama: .5 }), E(P.peluk, 'peluk', 'kontak', 'dua badan berpelukan'), E(42.44, 'bayi', 'suasana', 'mulut bayi terbuka tertawa', { lama: .7 }),
  E(P.cap, 'cap', 'kontak', 'stempel menekan sertifikat'), E(P.paku1, 'paku', 'kontak', 'paku payung menembus foto Hiroshima'), E(P.paku2, 'paku', 'kontak', 'paku payung menembus foto Nagasaki'), E(P.usap1, 'usap', 'kontak', 'penghapus menyapu awan kapur', { lama: .55 }),
  ...P.tali.slice(2).map(t => E(t, 'tali', 'kontak', 'hero menarik tali, spanduk naik')),
].sort((a, b) => a.t - b.t);
