# Our Little Universe — Raffy ♡ Velin

Website hadiah digital tahun baru **2027** yang romantis, modern, interaktif, dan **mobile-first** (nyaman dibuka di Android, iPhone, tablet, dan desktop melalui WhatsApp).

## Struktur Folder

```text
our-little-universe/
├── index.html
├── css/
│   └── style.css
├── js/
│   ├── gift-data.js   # File data foto, tulisan & kunci yang di-export dari HP
│   └── script.js      # Logika interaksi utama
├── assets/
│   ├── images/        # Opsional: tempat foto statis
│   └── music/         # Tempat file lagu MP3 (our-song.mp3)
└── README.md
```

## Fitur Utama

1. **Private Lock Screen** — Halaman kunci tanggal jadian (default: `12082026`, bisa diubah atau dimatikan).
2. **Welcome** — Langit malam berbintang, bulan sabit lembut, hati melayang, nama **Raffy ♡ Velin**, tanggal **12 August 2026**, hitungan hari otomatis, dan tombol **Open Your Surprise ❤️**.
3. **Our Memories** — Galeri scrapbook/polaroid **15 slot foto**, upload banyak foto sekaligus atau satu per satu dari HP, lightbox zoom + navigasi kiri/kanan, dan caption otomatis tersimpan.
4. **A Letter For You** — Amplop digital interaktif dengan segel lilin `R♡V`. Saat diketuk, amplop terbuka dengan efek hati kecil dan surat nyaman dibaca di HP.
5. **My Wishes For Us** — Tiga kartu romantis (*More Laughter*, *More Understanding*, *Still Together*) dengan efek hover & tap glow.
6. **Our Little Journey** — Timeline dimulai dari `12 August 2026 — The Beginning of Us`, lengkap dengan placeholder yang bisa diedit, tambah kenangan baru, tanggal, cerita singkat, dan foto.
7. **Happy New Year 2027** — Animasi kembang api canvas, confetti, floating hearts, tombol **Make a Wish ✨** dengan pesan kejutan, serta tombol kembali ke halaman awal.
8. **Music Player** — Tombol Play/Pause musik romantis (tidak pernah autoplay sebelum diklik).
9. **Full Mobile Editor + Export** — Edit **semua tulisan, surat, wishes, pesan 2027, foto, caption, timeline, dan kode kunci** langsung dari HP, lalu **Export `gift-data.js`**.

---

## Cara Edit Semua Foto & Tulisan Langsung dari HP

1. Buka website lewat link kamu (atau tambahkan `?edit=1` di akhir alamat, contoh: `https://namasite.netlify.app/?edit=1`).
2. Di mode edit (`?edit=1`), layar kunci dilewati otomatis agar kamu leluasa mengedit:
   - **Foto & Caption** → langsung di bagian **Our Memories**.
   - **Timeline** → tekan **Edit** atau **Tambah Kenangan** di bagian **Our Little Journey**.
   - **Semua Tulisan, Surat, Wishes, Pesan 2027 & Kode Kunci** → scroll ke paling bawah lalu tekan tombol **Edit Hadiah** di footer.
3. Setelah semua sudah pas, buka tab **Kunci & Export** di dalam panel **Edit Hadiah**, lalu tekan **Export gift-data.js**.
4. File `gift-data.js` akan terdownload otomatis (sudah berisi semua foto terkompresi + tulisan + timeline + pengaturan kunci).

---

## Cara Supaya Hasil Editan Langsung Muncul di HP Velin

1. Ganti file `js/gift-data.js` di dalam folder `our-little-universe/` dengan file `gift-data.js` hasil download dari HP kamu tadi.
2. (Opsional) Masukkan file lagu favorit kalian ke `assets/music/our-song.mp3`.
3. Upload folder `our-little-universe` ke hosting gratis:
   - **Netlify Drop** (`https://app.netlify.com/drop`) — drag & drop foldernya, langsung dapat link HTTPS.
   - **Vercel** atau **GitHub Pages**.
4. Saat Velin membuka link **tanpa `?edit=1`**:
   - Otomatis masuk ke **Lock Screen Tanggal Jadian (`12082026`)**.
   - Setelah memasukkan kode yang benar, **semua foto & tulisan buatanmu langsung tampil**.
   - Tombol **Upload / Edit / Reset / Tambah Kenangan** otomatis disembunyikan supaya Velin menikmati hadiah yang bersih dan romantis!

> **Catatan jujur tentang privasi:** Lock Screen (`12082026`) efektif menjaga hadiah dari orang yang tidak sengaja membuka link (dan menambah kesan spesial buat Velin), namun karena website ini berjalan tanpa backend/server, proteksi utamanya tetap dengan hanya membagikan link tersebut kepada Velin saja.

## Cara Mengganti Musik

1. Simpan file lagu format `.mp3` di `assets/music/our-song.mp3`.
2. Jika ingin memakai nama file lain, ubah nilai `MUSIC_SRC` di bagian `CONFIG` pada file `js/script.js`.
3. Selama file `our-song.mp3` belum ada, tombol **Music** tetap berfungsi dan memunculkan panduan serta opsi pilih lagu dari perangkat.

## Cara Menjalankan Secara Lokal

- **Buka langsung:** klik dua kali `index.html`.
- **Via Node.js:** gunakan ekstensi **Live Server** di VS Code, atau jalankan static server lokal apa pun di folder `our-little-universe`.
- **Via Python:** `python -m http.server 8000` lalu buka `http://localhost:8000`.
