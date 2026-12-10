# Log Penggunaan AI (`AI-LOG.md`)

**Proyek:** Website Profil dan Katalog Almira Baby and Kids Spa  
**Kelompok:** PWEB (M) - Kelompok 14  
**Mata Kuliah:** ER234302 Pemrograman Web (M)  

> **Pernyataan Kelompok:**  
> Sesuai peraturan mata kuliah, setiap bantuan atau potongan kode yang dihasilkan dengan bantuan kecerdasan buatan (AI) dicatat pada dokumen ini. Seluruh anggota kelompok bertanggung jawab membaca, menguji, memahami cara kerja kode baris demi baris, dan siap menjelaskannya pada saat ujian lisan.

---

## Panduan Pencatatan

Setiap kali anggota kelompok menggunakan AI untuk membantu pembuatan kerangka halaman, kueri SQL, fungsi JavaScript, maupun *debugging*, wajib menambahkan entri baru pada tabel di bawah ini dengan rincian:
1. **Tanggal & Penanggung Jawab**: Siapa anggota yang meminta bantuan AI.
2. **Berkas / Fitur Terkait**: Path file atau modul yang dikerjakan.
3. **Prompt / Tujuan Penggunaan**: Ringkasan apa yang ditanyakan atau diminta ke AI.
4. **Hasil & Modifikasi Kelompok**: Penjelasan bagian mana yang dipakai, disesuaikan, dan bagaimana cara kerjanya.

---

## Riwayat Penggunaan AI

| No | Tanggal | Anggota | Berkas / Komponen | Prompt / Tujuan Penggunaan | Hasil & Penjelasan Pemahaman Kode |
| :-: | :---: | :--- | :--- | :--- | :--- |
| 1 | 20 Nov 2026 | Farrel Aryasatya Raharjo | Setup Repositori, Struktur Folder, `README.md`, `AI-LOG.md`, `.gitignore`, `.env.example`, `vercel.json`, `package.json` | Membuat inisialisasi awal (*project setup*) sesuai struktur folder proposal, dokumentasi `README.md`, template `AI-LOG.md`, konfigurasi routing `vercel.json`, serta menyiapkan daftar branch proyek. | AI hanya membantu menyiapkan kerangka folder kosong (*placeholder*) dan konfigurasi awal repositori. Seluruh implementasi kode fitur dikerjakan oleh masing-masing anggota kelompok pada branch terkait. |
| 2 | 23 Nov 2026 | Farrel Aryasatya Raharjo | `public/index.html`, `public/layanan.html`, `public/profil.html`, `public/kontak.html`, `README.md` | Membantu menyusun kerangka HTML5 semantik dan atribut SEO dasar untuk halaman Beranda, Katalog Layanan (filter & pencarian), Profil, dan Kontak beserta embed peta lokasi serta tabel jam pelayanan. | Struktur HTML disesuaikan dengan data asli mitra Almira Baby & Kids Spa (layanan, alamat Mojosari, kontak WhatsApp `081332487575`, dan embed `<iframe>` Google Maps), dilengkapi `<title>`, `<meta name="description">`, serta atribut aksesibilitas (`aria-label`, `alt`). |
| 3 | 26 Nov 2026 | Farrel Aryasatya Raharjo | `public/admin/login.html`, `public/admin/dashboard.html`, `public/admin/form.html`, `public/css/admin.css`, `public/js/admin.js` | Membantu membuat struktur halaman, styling layout CSS, dan interaksi awal Panel Admin (login, tabel kelola layanan, form tambah/ubah, filter, pratinjau upload foto, validasi *inline*, serta dialog hapus). | Menggunakan komponen HTML `<dialog>` untuk konfirmasi hapus, CSS Grid/Flexbox untuk layout sidebar dan tabel responsif, serta validasi DOM JavaScript (`setError`, batas deskripsi 300 karakter, format dan ukuran foto maks 2 MB) yang menampilkan pesan error langsung pada kolom input. |
| 4 | 26 Nov 2026 | Farrel Aryasatya Raharjo | `public/index.html`, `public/layanan.html`, `public/profil.html`, `public/kontak.html` | Merapikan konsistensi struktur markup antarmuka halaman publik (header navigasi, kartu layanan, footer) dan menyeragamkan pemanggilan path relatif CSS/JS. | Path aset diseragamkan ke `css/style.css` dan `js/main.js`, serta struktur kelas komponen dirapikan agar konsisten di seluruh halaman publik. |
| 5 | 29 Nov 2026 | Farrel Aryasatya Raharjo | `public/css/admin.css`, `public/css/style.css`, `public/assets/images/*.webp`, `public/*.html` | Menyelaraskan token desain CSS sesuai *Graphic Standard Manual* (GSM), mengganti *placeholder* dengan foto layanan asli `.webp`, dan mengoptimalkan pemuatan Google Fonts lewat tag `<link>`. | Variabel `:root` (palet warna pink/kuning/mint, radius, shadow, font Poppins & Caveat) diseragamkan dengan penyesuaian kontras tombol (`#d92b63`), gambar diberi `loading="lazy"` dan teks `alt` deskriptif, serta `@import` font diganti `<link rel="preconnect">` agar pemuatan halaman lebih cepat. |
| 6 | 5 Des 2026 | Nathan Alden | api/auth | Membantu membuat fungsi autentifikasi | menggunakan jwt dan bcrypt untuk autentifikasi. |
| 7 | 6 Des 2026 | Nathan Alden | api/layanan api/admin-page + api/upload + lib/storage | Membantu membuat login admin terautentifikasi dan CRUD di layanan.js | Implementasi proteksi halaman admin, unggah foto ke storage, dan operasi CRUD layanan terautentikasi. |
| 8 | 7 Des 2026 | Farrel Aryasatya Raharjo | `public/index.html`, `public/admin/login.html`, `views/admin/dashboard.html`, `public/css/style.css`, `public/css/admin.css`, `public/js/admin.js`, `public/assets/images/tempat.webp` | Menambahkan aset foto tempat pada halaman user serta logo pada login & sidebar dashboard admin, menyelesaikan *merge conflict* `index.html`, dan melakukan *debugging* alur tombol *logout* admin. | Menambahkan styling `.avatar img` (`object-fit: cover`) untuk logo sidebar, menyatukan perubahan saat *merge conflict*, serta memperbaiki `href` dan redirect fungsi logout setelah `DELETE /api/auth` agar mengarah tepat ke `/admin/login` menggunakan `location.replace()`. |
| 9 | 8 Des 2026 | Farrel Aryasatya Raharjo | `public/js/user/common.js`, `public/js/user/beranda.js`, `public/js/user/layanan.js`, `public/js/admin/common.js`, `public/js/admin/login.js`, `public/js/admin/dashboard.js`, `public/js/admin/form.js`, `public/*.html`, `public/admin/login.html`, `views/admin/*.html` | Merefaktor kode JavaScript monolitik (`main.js` dan `admin.js`) menjadi modular menggunakan ES Modules yang dipisahkan sesuai halaman user dan admin. | Utilitas bersama (pemanggil `fetch` API, format Rupiah, helper pembuat elemen DOM dengan `textContent` agar aman dari XSS, navigasi *hamburger* mobile, logout, dan dialog hapus) diekspor dari `common.js`, lalu diimpor menggunakan `<script type="module">` pada script spesifik tiap halaman sehingga setiap halaman hanya mengeksekusi kode yang relevan. |

---

## Pemetaan Pemahaman Kode Anggota (Persiapan Ujian Lisan)

| Anggota | NRP | Bagian Kode yang Dikuasai & Dijelaskan Saat Ujian Lisan |
| :--- | :---: | :--- |
| **Farrel Aryasatya Raharjo** | `5053251036` | Struktur HTML5 semantik, SEO dasar, embed peta, & optimasi aset foto/font halaman publik (`public/*.html`, `public/assets/images/*.webp`), struktur & styling GSM Panel Admin (`public/admin/login.html`, `views/admin/*.html`, `public/css/admin.css`), interaksi form validasi *inline*, filter tabel, dialog hapus, & alur logout admin (`public/js/admin/*.js`), modularisasi ES Modules (`public/js/*`), serta konfigurasi deployment Vercel (`vercel.json`). |
| **Nathan Alden** | `5053251024` | Skema, relasi, dan seeding database PostgreSQL di Supabase (`database/schema.sql`, `database/seed.sql`, `scripts/seed-admin.js`, `lib/supabase.js`), endpoint API serverless & proteksi halaman admin (`api/auth.js`, `api/layanan.js`, `api/upload.js`, `api/admin-page.js`), autentikasi JWT cookie & hash password `bcrypt` (`lib/auth.js`), unggah gambar ke Supabase Storage (`lib/storage.js`), serta integrasi `fetch` API ke katalog publik dan CRUD Panel Admin. |
| **Deara Briliana Putri** | `5053251027` | Perancangan wireframe, sistem desain *Graphic Standard Manual* (GSM), serta aset ikon & identitas visual (`public/assets/icons/*`, `public/assets/images/logo.png`), implementasi styling utama & tata letak responsif `360px` halaman user (`public/css/style.css`), konsistensi komponen visual publik (footer, penataan foto profil, & widget ulasan Google Maps pada `public/index.html` dan `public/profil.html`), serta interaksi UI/UX halaman user meliputi navigasi *hamburger* mobile, filter kategori & pencarian katalog, dan modal Reservasi Baby Spa via WhatsApp beserta validasi inputnya (`public/js/user/common.js`, `public/js/user/layanan.js`). |

### Pembagian Fokus Ujian Lisan

1. **Farrel Aryasatya Raharjo — Front-end:** Struktur HTML & SEO halaman publik, antarmuka & interaksi Panel Admin, modularisasi ES Modules, serta deployment Vercel.
2. **Nathan Alden — Back-end:** Database PostgreSQL (Supabase), API serverless & proteksi route, autentikasi JWT/`bcrypt`, unggah storage, serta integrasi API ke front-end.
3. **Deara Briliana Putri — UI/UX Design:** Wireframe & GSM, styling utama & responsivitas `360px` halaman user, komponen visual publik, serta interaksi UI/UX user (navigasi mobile, filter/pencarian, & modal reservasi WhatsApp).