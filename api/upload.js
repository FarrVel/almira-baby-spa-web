/**
 * api/upload.js
 * Unggah foto layanan ke Supabase Storage.
 *
 *   POST /api/upload   (admin)   multipart/form-data, field file bernama "foto"
 *
 * Berhasil (201):  { message, data: { foto_path: "<URL publik foto>" } }
 * Gagal   (400):   { message, errors: { foto: "<alasan>" } }
 *
 * Alur di frontend: unggah foto dulu -> ambil data.foto_path -> kirim bersama data
 * layanan ke POST/PUT /api/layanan.
 */
import { randomUUID } from 'node:crypto';
import Busboy from 'busboy';
import supabase from '../lib/supabase.js';
import { requireAdmin } from '../lib/auth.js';
import { storagePublicPrefix } from '../lib/storage.js';

const MAX_BYTES = 2 * 1024 * 1024; // 2 MB, sama dengan batas di form
const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

/** Kesalahan input pengguna -> dijawab 400 (bukan 500). */
class UploadError extends Error {}

/**
 * Jenis file ditentukan dari ISI file (magic bytes), bukan dari nama atau
 * Content-Type kiriman klien, karena keduanya mudah dipalsukan.
 */
function detectImage(buffer) {
    if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
        return { ext: 'jpg', contentType: 'image/jpeg' };
    }
    if (buffer.length >= 8 && buffer.subarray(0, 8).equals(PNG_SIGNATURE)) {
        return { ext: 'png', contentType: 'image/png' };
    }
    // WebP: "RIFF" + 4 byte ukuran + "WEBP"
    if (buffer.length >= 12 && buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP') {
        return { ext: 'webp', contentType: 'image/webp' };
    }
    return null;
}

/** Membaca satu file bernama "foto" dari request multipart, tertahan maksimal MAX_BYTES di memori. */
function readFoto(req) {
    return new Promise((resolve, reject) => {
        let busboy;
        try {
            busboy = Busboy({
                headers: req.headers,
                limits: { files: 1, fields: 0, parts: 2, fileSize: MAX_BYTES + 1 }
            });
        } catch {
            return reject(new UploadError('Permintaan harus berupa multipart/form-data.'));
        }

        let buffer = null;
        let tooLarge = false;

        busboy.on('file', (fieldName, stream) => {
            if (fieldName !== 'foto') {
                stream.resume(); // abaikan field file lain
                return;
            }
            const chunks = [];
            stream.on('data', chunk => chunks.push(chunk));
            stream.on('limit', () => { tooLarge = true; });
            stream.on('end', () => { buffer = Buffer.concat(chunks); });
        });

        busboy.on('error', err => reject(new UploadError(`Permintaan unggah tidak valid: ${err.message}`)));
        busboy.on('close', () => resolve({ buffer, tooLarge }));

        req.pipe(busboy);
    });
}

export default async function handler(req, res) {
    res.setHeader('Cache-Control', 'no-store');

    if (req.method !== 'POST') {
        res.setHeader('Allow', 'POST');
        return res.status(405).json({ message: 'Method tidak diizinkan.' });
    }

    // Cek login SEBELUM membaca isi request.
    // Jangan menyentuh req.body di fungsi ini: stream-nya harus dibaca oleh busboy.
    if (!requireAdmin(req, res)) return;

    try {
        const bucket = process.env.SUPABASE_STORAGE_BUCKET;
        if (!bucket) throw new Error('SUPABASE_STORAGE_BUCKET belum diatur');

        const { buffer, tooLarge } = await readFoto(req);

        // Dicek dua cara: event 'limit' dari busboy DAN panjang data sebenarnya.
        if (tooLarge || (buffer && buffer.length > MAX_BYTES)) {
            throw new UploadError('Ukuran foto maksimal 2 MB.');
        }
        if (!buffer || buffer.length === 0) throw new UploadError('Foto wajib diunggah (JPG/PNG/WebP, maks. 2 MB).');

        const image = detectImage(buffer);
        if (!image) throw new UploadError('Format foto harus JPG, PNG, atau WebP.');

        // Nama file diacak: tidak bisa ditebak dan tidak menimpa foto lain.
        const objectPath = `${randomUUID()}.${image.ext}`;

        const { error } = await supabase.storage
            .from(bucket)
            .upload(objectPath, buffer, {
                contentType: image.contentType,
                cacheControl: '31536000', // nama unik -> aman di-cache 1 tahun
                upsert: false
            });
        if (error) throw error;

        return res.status(201).json({
            message: 'Foto berhasil diunggah.',
            data: { foto_path: storagePublicPrefix() + objectPath }
        });
    } catch (err) {
        if (err instanceof UploadError) {
            return res.status(400).json({ message: 'Foto tidak valid.', errors: { foto: err.message } });
        }
        console.error('[api/upload]', err?.message || err);
        return res.status(500).json({ message: 'Terjadi kesalahan pada server.' });
    }
}