-- ============================================================================
-- database/seed.sql
-- ============================================================================

TRUNCATE TABLE public.harga_layanan, public.layanan RESTART IDENTITY CASCADE;

-- ----------------------------------------------------------------------------
-- layanan (urutan INSERT = urutan id = urutan tampil di katalog)
-- foto_path sementara menunjuk ke gambar statis di public/assets/images.
-- Foto yang diunggah admin nanti berisi URL Supabase Storage.
-- ----------------------------------------------------------------------------
INSERT INTO public.layanan (nama_layanan, kategori, deskripsi, foto_path, alt_text, status_aktif) VALUES
(
    'Baby & Kids Massage', 'pijat',
    'Pijat lembut untuk bayi hingga anak-anak, disesuaikan dengan tahapan usianya. Membantu si kecil lebih rileks dan nyaman serta mendukung tumbuh kembangnya.',
    'https://omkubuuvzcpihxktbeuy.supabase.co/storage/v1/object/public/layanan-foto/babymassage.webp', 'Pijat lembut untuk bayi dan anak', TRUE
),
(
    'Baby Spa', 'spa',
    'Rangkaian relaksasi lengkap untuk bayi usia 3 bulan–1 tahun: senam ringan (gymball), berenang, mandi air hangat, dan pijat bayi. Melatih motorik dan kekuatan otot sejak dini.',
    'https://omkubuuvzcpihxktbeuy.supabase.co/storage/v1/object/public/layanan-foto/babyspa.webp', 'Bayi berenang di baby spa', TRUE
),
(
    'Kids Spa', 'spa',
    'Pengalaman spa yang menyenangkan untuk anak usia 2 tahun ke atas. Sudah termasuk pijat relaksasi, masker coklat, berendam bubble, mandi bilas, dan nail art.',
    'https://omkubuuvzcpihxktbeuy.supabase.co/storage/v1/object/public/layanan-foto/kidsspa.webp', 'Anak berendam bubble di kids spa', TRUE
),
(
    'Massage Terapi', 'pijat',
    'Pijat kesehatan untuk membantu meredakan keluhan ringan pada anak dengan teknik yang aman dan menenangkan. Catatan: anak usia di atas 3 tahun dikenakan biaya tambahan Rp10.000.',
    'https://omkubuuvzcpihxktbeuy.supabase.co/storage/v1/object/public/layanan-foto/kidsmassage.webp', 'Terapi pijat untuk anak', TRUE
),
(
    'Paket Selapan', 'terapi',
    'Paket perawatan tradisional untuk menyambut selapan (35 hari) si kecil: cukur rambut, mandi bilas, bersihkan lidah dan telinga, pijat lembut, dan potong kuku.',
    'https://omkubuuvzcpihxktbeuy.supabase.co/storage/v1/object/public/layanan-foto/selapan.webp', 'Paket perawatan selapan bayi', TRUE
),
(
    'Layanan Lain-lain', 'lainnya',
    'Perawatan tambahan satuan yang praktis dan higienis.',
    'https://omkubuuvzcpihxktbeuy.supabase.co/storage/v1/object/public/layanan-foto/lain.webp', 'Perawatan tambahan satuan', TRUE
);

-- ----------------------------------------------------------------------------
-- harga_layanan
-- Kolom `ord` hanya dipakai untuk menjaga urutan baris saat INSERT
-- (id harga mengikuti urutan itu), tidak disimpan ke tabel.
-- ----------------------------------------------------------------------------
INSERT INTO public.harga_layanan (layanan_id, nama_harga, harga)
SELECT l.id, v.nama_harga, v.harga
FROM (VALUES
    -- Baby & Kids Massage (per rentang usia)
    ( 1, 'Baby & Kids Massage', '0–1 th',        35000),
    ( 2, 'Baby & Kids Massage', '1–2,5 th',      40000),
    ( 3, 'Baby & Kids Massage', '2,5–5 th',      45000),
    ( 4, 'Baby & Kids Massage', '5–7 th',        50000),
    ( 5, 'Baby & Kids Massage', '7 th ke atas',  60000),

    -- Harga tunggal
    ( 6, 'Baby Spa',            'Per sesi',      85000),
    ( 7, 'Kids Spa',            'Per sesi',     100000),

    -- Massage Terapi (per keluhan)
    ( 8, 'Massage Terapi', 'Terapi Batuk Pilek (pijat, nebu, sinar moksa)', 70000),
    ( 9, 'Massage Terapi', 'Nafsu Makan',        55000),
    (10, 'Massage Terapi', 'Diare',              50000),
    (11, 'Massage Terapi', 'Sembelit',           50000),
    (12, 'Massage Terapi', 'Bayi Sulit Tidur',   50000),
    (13, 'Massage Terapi', 'Stimulasi Berjalan', 50000),

    ( 14, 'Paket Selapan',      'Per paket',     75000),

    -- Layanan Lain-lain (satuan)
    (15, 'Layanan Lain-lain', 'Nebulizer',       25000),
    (16, 'Layanan Lain-lain', 'Cukur Gundul',    30000),
    (17, 'Layanan Lain-lain', 'Tindik Bayi',     30000),
    (18, 'Layanan Lain-lain', 'Potong Kuku',     20000),
    (19, 'Layanan Lain-lain', 'Hydro Moksa',     10000),
    (20, 'Layanan Lain-lain', 'Nail Art Anak',   20000)
) AS v(ord, nama_layanan, nama_harga, harga)
JOIN public.layanan l ON l.nama_layanan = v.nama_layanan
ORDER BY v.ord;