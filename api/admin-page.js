/**
 * api/admin-page.js
 * Penjaga halaman admin. Halaman dashboard & form TIDAK lagi ada di folder public/
 * (yang disajikan ke semua orang), melainkan di views/admin/ dan hanya dikirim
 * oleh fungsi ini kalau cookie sesi admin valid. Kalau belum login -> dialihkan ke /admin.
 *
 * Diakses lewat rewrite di vercel.json:
 *   /admin/dashboard  ->  /api/admin-page?page=dashboard
 *   /admin/form       ->  /api/admin-page?page=form
 */
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { getAdmin } from '../lib/auth.js';

// Daftar putih: hanya nama ini yang boleh diminta. Input pengguna TIDAK
// pernah dipakai langsung sebagai path file (mencegah path traversal).
const PAGES = {
    dashboard: 'dashboard.html',
    form: 'form.html'
};

export default async function handler(req, res) {
    // Halaman berisi area admin: jangan di-cache, jangan diindeks, jangan boleh di-iframe.
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    res.setHeader('X-Frame-Options', 'DENY');

    if (req.method !== 'GET' && req.method !== 'HEAD') {
        res.setHeader('Allow', 'GET, HEAD');
        return res.status(405).send('Method tidak diizinkan.');
    }

    try {
        const page = req.query?.page;
        if (typeof page !== 'string' || !Object.hasOwn(PAGES, page)) {
            return res.status(404).send('Halaman tidak ditemukan.');
        }

        // Belum login / sesi habis -> ke halaman login
        if (!getAdmin(req)) {
            res.setHeader('Location', '/admin');
            return res.status(302).end();
        }

        const filePath = path.join(process.cwd(), 'views', 'admin', PAGES[page]);
        const html = await readFile(filePath, 'utf8');

        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        return res.status(200).send(html);
    } catch (err) {
        console.error('[api/admin-page]', err);
        return res.status(500).send('Terjadi kesalahan pada server.');
    }
}
