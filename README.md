# Pillar's Space — Monitor Instagram

Dashboard manajemen konten untuk mencatat dan memantau performa postingan Instagram **@MasjidMuslimBillionaire**. Berjalan sepenuhnya di browser, tanpa server, database, atau proses build.

> Angka statistik **diisi manual** (atau lewat impor CSV). Aplikasi ini tidak terhubung ke API Instagram.

## Fitur

### Monitor Data
- Tambah, update, dan hapus data konten (Reels, Carousel, Foto)
- Kartu total Views, Likes, Komentar, Shares, dan Saves
- Pencarian judul, filter jenis konten, dan urutan (terbaru, views tertinggi, likes tertinggi). Kartu total mengikuti hasil pencarian dan filter
- Tautan langsung ke postingan (opsional)
- Ekspor dan impor CSV

### Engagement Rate
- ER bulan terpilih dibandingkan dengan bulan sebelumnya
- Rekap bulanan, dengan diagram views dan interaksi per minggu
- Tren ER 3 bulan
- 8 konten dengan ER tertinggi
- Komposisi interaksi (likes, komentar, shares, saves)
- Tabel perbandingan metrik dan daftar ER setiap konten

## Cara Menjalankan

1. Unduh atau clone repository:

   ```bash
   git clone https://github.com/pillardilah41-cmd/pillars-space.git
   ```

2. Buka `index.html` di browser modern (Chrome, Edge, Firefox, atau Safari versi terbaru).

Jika ingin memakai server lokal (opsional, butuh Python):

```bash
python -m http.server 8000
```

Lalu buka `http://localhost:8000`.

> Tombol tambah konten dan impor CSV memakai `crypto.randomUUID()`, yang hanya tersedia di konteks aman. Gunakan HTTPS, `localhost`, atau buka file langsung; jangan lewat HTTP biasa dengan alamat IP.

## Cara Memakai

1. Saat pertama dibuka, muncul dua data berlabel `[CONTOH]`. Itu bukan angka asli akun dan bisa dihapus.
2. Klik **+ Tambah Konten**, isi judul, jenis, tanggal upload, dan statistiknya.
3. Klik **Update** untuk memperbarui angka sebuah konten.
4. Buka menu **Engagement Rate** dan pilih bulan yang ingin dilihat.

## Rumus Engagement Rate

```
ER = (likes + komentar + shares + saves) ÷ views × 100
```

- Konten dikelompokkan menurut **bulan upload**.
- ER bulanan dihitung dari total interaksi dibagi total views, bukan rata-rata ER tiap konten.
- Jika views bernilai 0, ER ditampilkan sebagai `–`.

## Penyimpanan Data

Data disimpan di `localStorage` browser (kunci `pillars-space-posts`). Artinya:

- Data hanya ada di browser dan perangkat tersebut, tidak tersinkron otomatis.
- Menghapus data situs di browser akan menghapus semua catatan.
- **Ekspor CSV secara rutin** sebagai cadangan, atau untuk memindahkan data ke perangkat lain.

## Format CSV

Baris pertama adalah nama kolom:

```csv
title,type,date,link,views,likes,comments,shares,saves
"Kajian Subuh","Reels","2026-11-20","","12500","830","41","120","95"
```

| Kolom | Keterangan |
|---|---|
| `title` | Judul konten (wajib) |
| `type` | `Reels`, `Carousel`, atau `Foto` |
| `date` | Tanggal upload, format `YYYY-MM-DD` (wajib) |
| `link` | URL postingan (opsional) |
| `views`, `likes`, `comments`, `shares`, `saves` | Angka bulat, tanpa pemisah ribuan |

Catatan impor:

- Impor **mengganti seluruh data** yang ada, bukan menambahkan. Ada konfirmasi sebelum diganti.
- Pemisah koma dan titik koma (Excel Indonesia) sama-sama didukung.
- Baris tanpa judul atau dengan format tanggal yang salah akan dilewati. Excel kadang mengubah format tanggal saat menyimpan, jadi periksa kembali kolom `date`.

## Struktur Proyek

```
pillars-space/
├── index.html      # Struktur halaman dan formulir
├── style.css       # Tampilan (efek panel kaca, responsif)
├── app.js          # Data, halaman Monitor, ekspor/impor CSV
├── er.js           # Perhitungan dan halaman Engagement Rate
├── charts.js       # Diagram dan rekap bulanan
└── background.jpg  # Gambar latar
```

Urutan pemuatan skrip penting: `app.js` → `er.js` → `charts.js`.

## Teknologi

HTML, CSS, dan JavaScript murni, tanpa library atau dependensi.
