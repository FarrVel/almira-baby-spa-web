/**
 * scripts/seed-admin.js
 * Membuat (atau memperbarui) akun admin awal di tabel `admin`.
 * Password dari .env.local di-hash dengan bcrypt sebelum disimpan,
 * jadi password asli tidak pernah masuk ke database maupun ke file SQL.
 *
 * Jalankan dari root proyek:   node scripts/seed-admin.js
 * Aman dijalankan ulang: bila username sudah ada, hash-nya diganti.
 */
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import { createClient } from '@supabase/supabase-js';

dotenv.config({ path: '.env.local' });

const {
    SUPABASE_URL,
    SUPABASE_SECRET_KEY,
    ADMIN_DEFAULT_USERNAME,
    ADMIN_DEFAULT_PASSWORD
} = process.env;

if (!SUPABASE_URL || !SUPABASE_SECRET_KEY || !ADMIN_DEFAULT_USERNAME || !ADMIN_DEFAULT_PASSWORD) {
    console.error(
        'Env belum lengkap. Pastikan .env.local berisi SUPABASE_URL, SUPABASE_SECRET_KEY, ' +
        'ADMIN_DEFAULT_USERNAME, dan ADMIN_DEFAULT_PASSWORD.'
    );
    process.exit(1);
}

if (ADMIN_DEFAULT_PASSWORD.length < 8) {
    console.error('ADMIN_DEFAULT_PASSWORD terlalu pendek. Gunakan minimal 8 karakter.');
    process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SECRET_KEY, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }
});

// Angka 10 = cost factor bcrypt (makin besar makin lambat dan makin sulit ditebak).
const passwordHash = await bcrypt.hash(ADMIN_DEFAULT_PASSWORD, 10);

const { error } = await supabase
    .from('admin')
    .upsert(
        { username: ADMIN_DEFAULT_USERNAME, password_hash: passwordHash },
        { onConflict: 'username' }
    );

if (error) {
    console.error('Gagal menyimpan akun admin:', error.message);
    process.exit(1);
}

console.log(`Akun admin "${ADMIN_DEFAULT_USERNAME}" berhasil disimpan.`);