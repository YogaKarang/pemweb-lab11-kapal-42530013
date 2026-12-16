# Tactical Naval Combat (Kapal-Kapalan Melawan Bot AI)

Praktikum Pemrograman Web, Pertemuan 11: Eksplorasi ES6+ & Manipulasi DOM Dinamis.
Dibuat dengan Vanilla JavaScript murni, tanpa pustaka maupun API eksternal.

## Identitas
- Nama: I Wayan Yoga Karang Saputra
- NIM: 42530013
- Mata Kuliah: Pemrograman Web

## Deskripsi
Game pertempuran kapal di atas dua papan laut berukuran 8x8. Pemain melawan Bot AI
secara bergiliran. Pihak yang lebih dulu menenggelamkan seluruh 11 petak kapal lawan
dinyatakan menang, dan hasilnya ditampilkan lewat modal kustom (tanpa `alert()`/`confirm()`).

## Cara Bermain
1. Buka `index.html` di browser (disarankan memakai ekstensi Live Server).
2. Klik petak pada **Radar Musuh** untuk menembakkan torpedo.
3. HIT menampilkan ikon ledakan, MISS menampilkan ikon cipratan air.
4. Setelah Anda menembak, Bot AI membalas pada papan **Armada Anda**.
5. Tombol **Mulai Ulang Permainan** mengulang permainan kapan saja.

## Armada
| Kapal | Panjang |
|-------|---------|
| Kapal Induk (Carrier) | 4 petak |
| Kapal Penjelajah (Cruiser) | 3 petak |
| Kapal Perusak (Destroyer) | 2 petak |
| Kapal Selam (Submarine) | 2 petak |

Kapal ditempatkan secara acak (horizontal atau vertikal) tanpa saling bertumpuk.

## Teknik yang Digunakan
- Sintaks ES6+: `const`/`let`, arrow function, template literal, destructuring, `forEach`, `filter`, `some`
- Seleksi DOM: `querySelector`, `querySelectorAll`, selector atribut, dan `dataset`
- Pembangkitan grid dinamis dengan `DocumentFragment` dan `replaceChildren()`
- Event Delegation: satu listener pada `#board-bot` untuk seluruh 64 sel
- Log pertempuran memakai `textContent` (aman dari XSS)
- Modal hasil pertandingan dikendalikan lewat `classList`

## Fitur Lab Challenge
1. **Panel statistik akurasi real-time:** total tembakan, jumlah HIT, dan persentase akurasi
2. **Bot AI Target Mode:** setelah HIT, bot memprioritaskan petak bertetangga sebelum menembak acak
3. **Indikator kapal tenggelam:** nama kapal musuh dicoret (`classList.add('sunk')`) saat seluruh petaknya hancur

## Struktur Proyek
```
pemweb-lab11-kapal-42530013/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── game.js
├── assets/
│   └── images/
└── README.md
```

## Kredit Aset
| File | Sumber (URL) | Lisensi |
|------|--------------|---------|
| ship-player.png | Kenney, Pirate Pack: https://kenney.nl/assets/pirate-pack | CC0 1.0 |
| explosion.png | Kenney, Smoke Particles: https://kenney.nl/assets/smoke-particles | CC0 1.0 |
| splash.png | Kenney, Particle Pack: https://opengameart.org/content/particle-pack-80-sprites | CC0 1.0 |