# PROSES — Website Profil dan Katalog Almira Baby and Kids Spa

**Mata Kuliah:** ER4302 Pemrograman Web  
**Kelas:** M  
**Kelompok:** 14  
**Mitra:** Almira Baby and Kids Spa  
**Lokasi Mitra:** Mojosari  
**Website:** https://almirababyspa.vercel.app/  
**Repository:** https://github.com/FarrVel/almira-baby-spa-web

---

## 1. Mitra dan Permasalahan

Almira Baby and Kids Spa merupakan UMKM yang bergerak di bidang layanan perawatan bayi dan anak di Mojosari. Beberapa layanan yang ditawarkan meliputi Baby & Kids Massage, Baby Spa, Kids Spa, dan Massage Terapi.

Berdasarkan hasil diskusi dan wawancara dengan mitra, informasi mengenai layanan dan harga sebelumnya tersedia melalui Instagram dan Google Maps. Kondisi tersebut membuat calon pelanggan perlu mencari informasi melalui beberapa media atau menghubungi pihak mitra terlebih dahulu untuk mengetahui detail layanan dan harga. Selain itu, pengelola belum memiliki media yang memungkinkan pembaruan informasi layanan secara mandiri.

Dari sudut pandang mitra, diperlukan sebuah media digital yang dapat menampilkan informasi usaha secara terpusat dan memudahkan calon pelanggan memperoleh informasi sebelum melakukan pemesanan.

Berdasarkan kebutuhan tersebut, kelompok mengembangkan website profil dan katalog Almira Baby and Kids Spa yang dilengkapi panel admin untuk membantu pengelolaan informasi layanan.

**Permasalahan yang ingin diselesaikan:**

1. Informasi profil usaha dan layanan belum tersedia dalam satu media terpusat.
2. Calon pelanggan perlu memperoleh informasi mengenai jenis layanan, deskripsi, dan harga dengan lebih mudah.
3. Mitra membutuhkan media digital untuk memperkenalkan usaha kepada calon pelanggan.
4. Mitra membutuhkan fasilitas untuk memperbarui informasi layanan dan harga secara mandiri.
5. Calon pelanggan membutuhkan akses yang mudah untuk menghubungi mitra dan menemukan lokasi usaha.

---

## 2. Rancangan Struktur Data

Website menggunakan Supabase sebagai layanan backend dengan PostgreSQL sebagai basis data. Supabase Storage digunakan untuk kebutuhan penyimpanan gambar.

Pada implementasi akhir, struktur basis data terdiri dari tiga tabel utama, yaitu `admin`, `layanan`, dan `harga_layanan`.

### 2.1 Struktur Tabel

| Tabel | Kolom | Fungsi |
|---|---|---|
| `admin` | `id`, `username`, `password_hash` | Menyimpan informasi akun administrator. |
| `layanan` | `id`, `nama_layanan`, `kategori`, `deskripsi`, `foto_path`, `alt_text`, `status_aktif` | Menyimpan informasi layanan yang ditampilkan pada website. |
| `harga_layanan` | `id`, `layanan_id`, `nama_harga`, `harga` | Menyimpan pilihan harga untuk setiap layanan. |

### 2.2 Relasi Antar Tabel

Tabel `layanan` memiliki hubungan one-to-many dengan tabel `harga_layanan`. Artinya, satu layanan dapat memiliki beberapa data harga.

Hubungan tersebut menggunakan kolom `layanan_id` pada tabel `harga_layanan` sebagai foreign key yang mengacu pada kolom `id` di tabel `layanan`.

Dengan struktur ini, satu layanan dapat memiliki beberapa kategori harga, misalnya berdasarkan kelompok usia, tanpa perlu membuat data layanan terpisah untuk setiap kategori.

### 2.3 Gambaran Struktur Data

```text
             SUPABASE
                 |
       +---------+---------+
       |                   |
     admin               layanan
                             |
                             | 1 : N
                             |
                       harga_layanan
```

---

## 3. Keputusan Desain dan Alasannya

### 3.1 Mendukung Beberapa Pilihan Harga dalam Satu Layanan

Salah satu keputusan desain yang diterapkan adalah menyediakan beberapa pilihan harga dalam satu layanan. Keputusan ini dibuat berdasarkan permintaan mitra karena terdapat layanan yang memiliki harga berbeda berdasarkan kategori usia.

Oleh karena itu, formulir tambah dan ubah layanan pada panel admin dirancang agar pengelola dapat menambahkan beberapa baris harga untuk satu layanan. Setiap baris dapat berisi kategori atau kelompok usia beserta harga yang sesuai.

**Alasan:**

1. Menyesuaikan informasi harga dengan daftar harga yang diberikan oleh mitra.
2. Memudahkan calon pelanggan mengetahui perbedaan harga berdasarkan kategori usia.
3. Memudahkan mitra memperbarui harga melalui panel admin tanpa perlu membuat layanan baru untuk setiap kategori harga.

### 3.2 Perubahan Teknologi Backend dan Database

Pada rancangan awal proyek, teknologi yang direncanakan menggunakan PHP dan SQLite. Namun, pada implementasi akhir, kelompok menggunakan Supabase dengan PostgreSQL sebagai basis data.

Perubahan ini merupakan penyesuaian teknologi selama proses pengembangan. Implementasi akhir memanfaatkan Supabase untuk pengelolaan data dan penyimpanan gambar melalui Supabase Storage.

---

## 4. Bug dan Kendala yang Ditemui

### 4.1 Kesalahan Pengalihan Halaman Setelah Logout Admin

**Kendala:**

Pada proses pengembangan panel admin, ditemukan kendala pada fitur logout. Setelah admin menekan tombol Keluar, tujuan pengalihan halaman belum sesuai dengan yang diharapkan karena sistem masih mengarahkan pengguna ke halaman `/admin`.

**Penyelesaian:**

Perbaikan dilakukan pada file `public/js/admin.js`. Tujuan pengalihan halaman diubah dari `/admin` menjadi `/admin/login` setelah sistem mengirim request `DELETE` ke endpoint `/api/auth`.

Perubahan tersebut tercatat pada commit `ef91704` dengan pesan commit `fix: logout admin`.

**Hasil:**

Kode pengalihan halaman diperbaiki agar pengguna diarahkan ke halaman login admin setelah menjalankan proses logout.

**Bukti perubahan:** [Commit ef91704 – fix: logout admin](https://github.com/FarrVel/almira-baby-spa-web/commit/ef91704fbeeecd420d8acdc5af30308d47b365d4)

### 4.2 Kendala Kedua

Bagian ini akan dilengkapi setelah kendala kedua selama proses pengembangan berhasil diidentifikasi melalui riwayat pengerjaan, AI-LOG.md, atau riwayat commit GitHub.

---

## 5. Proses Pengembangan

Tahapan pengembangan website Almira Baby and Kids Spa yang telah dilakukan meliputi:

1. Melakukan diskusi dan wawancara dengan mitra untuk mengetahui profil usaha serta kebutuhan website.
2. Mengidentifikasi informasi yang perlu ditampilkan, seperti profil usaha, layanan, harga, kontak WhatsApp, lokasi, dan testimoni.
3. Menyusun rancangan tampilan website publik dan panel admin.
4. Mengembangkan halaman website menggunakan HTML, CSS, dan JavaScript.
5. Menyesuaikan teknologi backend dan database dari rancangan awal PHP dan SQLite menjadi Supabase dengan PostgreSQL.
6. Mengembangkan panel admin untuk membantu mitra mengelola informasi layanan, termasuk menambah, mengubah, menonaktifkan, dan menghapus layanan.
7. Melakukan pengujian dan perbaikan terhadap fitur website selama proses pengembangan.
8. Melakukan deployment website sehingga dapat diakses melalui tautan publik.

---

## 6. Rencana Validasi dan Serah Terima

Validasi bersama mitra direncanakan dilakukan pada tahap serah terima website. Beberapa aspek yang akan diperiksa meliputi:

1. Kesesuaian informasi profil dan layanan dengan kebutuhan mitra.
2. Ketepatan nama layanan, kategori, deskripsi, foto, dan harga.
3. Fungsi login dan pengelolaan layanan pada panel admin.
4. Kesesuaian perubahan data pada panel admin dengan informasi yang ditampilkan di website publik.
5. Fungsi tautan WhatsApp dan lokasi Google Maps.
6. Kesesuaian testimoni yang ditampilkan dengan sumber ulasan Google Maps.
7. Tampilan website pada perangkat desktop dan ponsel.
8. Kemampuan mitra dalam menggunakan panel admin untuk memperbarui informasi layanan.

Hasil validasi dan masukan dari mitra akan dicatat sebagai bahan evaluasi dan perbaikan akhir sebelum website diserahkan kepada mitra.