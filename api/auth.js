/**
 * api/auth.js
 * Endpoint autentikasi admin.
 *
 *   POST   /api/auth   login   body JSON: { username, password }
 *   GET    /api/auth   cek sesi (dipakai dashboard untuk menjaga halaman)
 *   DELETE /api/auth   logout
 */
import bcrypt from 'bcryptjs';
import supabase from '../lib/supabase.js';
import { signToken, setSessionCookie, clearSessionCookie, getAdmin } from '../lib/auth.js';

// Hash palsu: bila username tidak ditemukan, bcrypt.compare tetap dijalankan
// agar waktu respons sama, sehingga penyerang tidak bisa menebak username yang valid.
const DUMMY_HASH = bcrypt.hashSync('hash-palsu-untuk-penyamaan-waktu', 10);

function validateLogin(body) {
    const username = typeof body?.username === 'string' ? body.username.trim() : '';
    const password = typeof body?.password === 'string' ? body.password : '';
    const errors = {};

    if (!username) errors.username = 'Username wajib diisi.';
    else if (username.length > 50) errors.username = 'Username maksimal 50 karakter.';

    if (!password) errors.password = 'Password wajib diisi.';
    else if (password.length > 200) errors.password = 'Password terlalu panjang.';

    return { username, password, errors };
}

async function login(req, res) {
    const { username, password, errors } = validateLogin(req.body);
    if (Object.keys(errors).length > 0) {
        return res.status(400).json({ message: 'Data login tidak valid.', errors });
    }

    const { data: admin, error } = await supabase
        .from('admin')
        .select('id, username, password_hash')
        .eq('username', username)
        .maybeSingle();
    if (error) throw error;

    const match = await bcrypt.compare(password, admin ? admin.password_hash : DUMMY_HASH);

    // Pesan sengaja sama untuk "username tidak ada" dan "password salah".
    if (!admin || !match) {
        return res.status(401).json({ message: 'Username atau password salah.' });
    }

    setSessionCookie(req, res, signToken(admin));
    return res.status(200).json({ message: 'Login berhasil.', admin: { username: admin.username } });
}

function logout(req, res) {
    clearSessionCookie(req, res);
    return res.status(200).json({ message: 'Logout berhasil.' });
}

function session(req, res) {
    const admin = getAdmin(req);
    if (!admin) {
        return res.status(401).json({ authenticated: false, message: 'Belum login.' });
    }
    return res.status(200).json({ authenticated: true, admin: { username: admin.username } });
}

export default async function handler(req, res) {
    res.setHeader('Cache-Control', 'no-store');

    try {
        switch (req.method) {
            case 'POST':
                return await login(req, res);
            case 'DELETE':
                return logout(req, res);
            case 'GET':
                return session(req, res);
            default:
                res.setHeader('Allow', 'GET, POST, DELETE');
                return res.status(405).json({ message: 'Method tidak diizinkan.' });
        }
    } catch (err) {
        console.error('[api/auth]', err);
        return res.status(500).json({ message: 'Terjadi kesalahan pada server.' });
    }
}
