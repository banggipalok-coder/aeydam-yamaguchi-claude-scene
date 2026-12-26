# Two Atomic Bombs — Tsutomu Yamaguchi (stickman 2D di dunia 3D, three.js)

1080x1920, 30 fps, 1620 frame = 54,0 detik (VO 53,88 dtk; selesai 8 frame setelah kata terakhir). 33 shot.

## Jalankan
- GitHub Actions: workflow `render-yamaguchi`. Urutannya: `check.mjs` (gerbang standar) -> 20 pekerjaan x 81 frame -> digabung. Hasil: artifact `yamaguchi-mp4`.
- Lokal: `npm install`, `export CHROME=/usr/bin/google-chrome`, `node render.mjs frames 0-1619`, `bash gabung.sh`.
- Pratinjau: `python3 -m http.server` dari folder `web/`, atau `node buat-satu-file.mjs` lalu klik dua kali `yamaguchi-satu-file.html`.
- Still: `VW=540 node render.mjs uji 0,162,425,832,1075,1536`. `CEPAT=1` untuk draf, `RESUME=1` melanjutkan render terputus.

## Gerbang standar
`node check.mjs` memeriksa 39 butir checklist (potongan keras, whip pan, ekor penutup, shot berdiri sejajar, efek tanpa penyebab di gambar, kaki meluncur, subtitle menimpa wajah, kenyaringan, dst.) dan keluar dengan kode 1 bila satu saja gagal. `buat-suara.mjs` juga menolak hasil di luar batas.

## Suara
- `campuran.wav` = narator + musik + efek, dipakai `gabung.sh`. `musik.wav` dan `sfx.wav` = lapisan terpisah. `suara.wav` = narator asli.
- `node buat-suara.mjs` membuat ulang semuanya; volume musik dan efek ada di baris `MUSIK` dan `EFEK`.
- Waktu efek hanya ada di `web/peristiwa.js`, dipakai bersama oleh gambar, suara, dan pemeriksaan. Ubah di sana, lalu jalankan `buat-suara.mjs`, `buat-subtitle.mjs`, `check.mjs`.

## Isi `web/`
| Berkas | Isi |
|---|---|
| animasi.js | 33 shot: kamera, transisi masuk, pose, ekspresi, suasana |
| kamera.js | interpolasi kamera dan aturan sambungan (whip, larut, tembus, potong) |
| peristiwa.js | daftar waktu kejadian dan efek suara |
| kantor.js | lokasi utama: kantor gambar galangan di Nagasaki, dan aula sekolah |
| dunia.js | Hiroshima dari udara, jalan berparit, pelabuhan Nagasaki |
| kereta.js | kereta uap, gerbong luar-dalam, peron, reruntuhan |
| letusan.js | awan jamur volumetrik dan cincin gelombang kejut |
| properti.js | rumah hancur, halaman berspanduk, tiket, kalender, sertifikat, foto, koper |
| tangan.js | tangan besar untuk shot makro |
| karakter.js | tokoh 2D: Yamaguchi (muda, berperban, tua), bos, istri, warga, siswa, hero |
| pasca.js | SSAO, bloom, fokus, warna, dan lintasan transisi |
| main, langit, bahan, bangunan, tekstur, efek, util | dasar yang sama seperti video sebelumnya |

## Pustaka & aset
three.js r160 (disertakan), font Anton, dua foto tekstur lama, dan satu gambar baru buatan sendiri `web/tex/kanji.png` (tulisan Jepang, supaya tidak bergantung font di mesin render). Tidak ada pustaka, model, atau sampel suara baru.

## Catatan isi
Gambar kapur, adegan bos meremas gambar, dan sertifikat adalah dramatisasi, bukan dokumen asli. Korban luka tidak ditampilkan; luka hanya berupa baju hangus dan perban.
