/**
 * lib/storage.js
 * Helper foto layanan di Supabase Storage (bucket dari SUPABASE_STORAGE_BUCKET).
 * Dipakai api/layanan.js (validasi & hapus foto lama) dan nanti api/upload.js.
 */
import supabase from './supabase.js';

const BUCKET = process.env.SUPABASE_STORAGE_BUCKET;

/** Awalan URL publik semua foto di bucket, mis. https://xxx.supabase.co/storage/v1/object/public/layanan-foto/ */
export function storagePublicPrefix() {
    const base = (process.env.SUPABASE_URL || '').replace(/\/+$/, '');
    return `${base}/storage/v1/object/public/${BUCKET}/`;
}

/**
 * foto_path hanya boleh berupa:
 *  - gambar statis bawaan situs (/assets/images/...), atau
 *  - URL foto di bucket Supabase milik kita.
 * Ini mencegah admin (atau penyerang yang berhasil login) menyisipkan URL luar
 * sembarangan ke <img> yang tampil di website publik.
 */
export function isAllowedPhotoPath(path) {
    if (typeof path !== 'string') return false;
    if (path.startsWith('/assets/images/') && !path.includes('..')) return true;
    return Boolean(BUCKET) && path.startsWith(storagePublicPrefix());
}

/** Hapus file dari bucket bila URL-nya milik bucket kita. Foto statis & URL lain diabaikan. */
export async function deletePhotoByUrl(url) {
    if (!BUCKET || typeof url !== 'string') return;
    const prefix = storagePublicPrefix();
    if (!url.startsWith(prefix)) return;

    const objectPath = decodeURIComponent(url.slice(prefix.length));
    const { error } = await supabase.storage.from(BUCKET).remove([objectPath]);
    if (error) {
        // Gagal hapus file tidak boleh menggagalkan penyimpanan data; cukup dicatat.
        console.error('[storage] gagal menghapus foto lama:', error.message);
    }
}
