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
| 2 | 5 Des 2026 | Nathan Alden | api/auth | Membantu membuat fungsi autentifikasi | menggunakan jwt dan bcrypt untuk autentifikasi. |
| 3 | 6 Des 2026 | Nathan Alden | api/layanan api/admin-page + api/upload + lib/storage | Membantu membuat login admin terautentifikasi dan CRUD di layanan.js |

---

## Pemetaan Pemahaman Kode Anggota (Persiapan Ujian Lisan)

| Anggota | NRP | Bagian Kode yang Dikuasai & Dijelaskan Saat Ujian Lisan |
| :--- | :---: | :--- |
| **Farrel Aryasatya Raharjo** | `5053251036` | Halaman publik statis dan struktur HTML semantik (`public/*.html`), integrasi katalog layanan (`public/js/main.js`), SEO dasar, tata letak responsif `360px` (`public/css/style.css`), serta konfigurasi deployment Vercel (`vercel.json`). |
| **Nathan Alden** | `5053251024` | Skema dan relasi database PostgreSQL (`database/schema.sql`, `database/seed.sql`), implementasi endpoint API serverless (`api/auth.js`, `api/layanan.js`, `api/upload.js`), koneksi database Supabase (`lib/supabase.js`), autentikasi admin menggunakan JWT dan hash password `bcrypt`, serta pengamanan akses API. |
| **Deara Briliana Putri** | `5053251027` | Perancangan wireframe dan desain UI/UX Panel Admin, struktur antarmuka dashboard (`public/admin/*.html`), styling Panel Admin (`public/css/admin.css`), interaksi formulir CRUD (`public/js/admin.js`), serta validasi input dan penampilan pesan error langsung pada halaman. |

### Pembagian Fokus Ujian Lisan

1. **Farrel Aryasatya Raharjo — Front-end:** Halaman publik, integrasi katalog, SEO, responsivitas, dan deployment.
2. **Nathan Alden — Back-end:** Database PostgreSQL, API serverless, integrasi Supabase, autentikasi, dan keamanan.
3. **Deara Briliana Putri — UI/UX Design:** Wireframe, desain Panel Admin, interaksi formulir CRUD, dan validasi pesan error.