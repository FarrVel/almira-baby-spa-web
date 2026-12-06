/**
 * api/layanan.js
 * CRUD layanan. Harga disimpan di tabel harga_layanan (satu layanan boleh punya banyak harga).
 *
 *   GET    /api/layanan            publik   daftar layanan AKTIF
 *   GET    /api/layanan?all=1      admin    semua layanan (termasuk nonaktif)
 *   GET    /api/layanan?id=3       admin    satu layanan (untuk form ubah)
 *   POST   /api/layanan            admin    tambah layanan
 *   PUT    /api/layanan?id=3       admin    ubah layanan
 *   PATCH  /api/layanan?id=3       admin    ubah status aktif: { "status_aktif": true|false }
 *   DELETE /api/layanan?id=3       admin    hapus layanan permanen
 *
 * Bentuk satu layanan (request & response):
 *   { id, nama_layanan, kategori, deskripsi, foto_path, alt_text, status_aktif,
 *     harga_layanan: [{ id, nama_harga, harga }] }
 */
import supabase from '../lib/supabase.js';
import { requireAdmin } from '../lib/auth.js';
import { isAllowedPhotoPath, deletePhotoByUrl } from '../lib/storage.js';

const KATEGORI = ['pijat', 'spa', 'terapi', 'lainnya'];
const MAX_HARGA_ITEM = 10;

const SELECT = `
    id, nama_layanan, kategori, deskripsi, foto_path, alt_text, status_aktif,
    harga_layanan ( id, nama_harga, harga )
`;

/* ------------------------------------------------------------------ helper */

function parseId(raw) {
    const id = Number(raw);
    return Number.isInteger(id) && id > 0 ? id : null;
}

async function getOne(id) {
    const { data, error } = await supabase
        .from('layanan')
        .select(SELECT)
        .eq('id', id)
        .order('id', { referencedTable: 'harga_layanan', ascending: true })
        .maybeSingle();
    if (error) throw error;
    return data;
}

/**
 * Validasi di server (frontend bisa dilewati, jadi server tidak boleh percaya).
 * Hanya field yang dikenal yang diambil; field lain (mis. id) diabaikan.
 */
function validate(body) {
    const errors = {};
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
        return { errors: { body: 'Body harus berupa objek JSON.' } };
    }
    const text = v => (typeof v === 'string' ? v.trim() : '');

    const nama = text(body.nama_layanan);
    if (!nama) errors.nama_layanan = 'Nama layanan wajib diisi.';
    else if (nama.length > 150) errors.nama_layanan = 'Nama layanan maksimal 150 karakter.';

    if (!KATEGORI.includes(body.kategori)) {
        errors.kategori = `Kategori harus salah satu dari: ${KATEGORI.join(', ')}.`;
    }

    const deskripsi = text(body.deskripsi);
    if (!deskripsi) errors.deskripsi = 'Deskripsi wajib diisi.';
    else if (deskripsi.length > 300) errors.deskripsi = 'Deskripsi maksimal 300 karakter.';

    const foto = text(body.foto_path);
    if (!foto) errors.foto_path = 'Foto wajib diunggah.';
    else if (foto.length > 255 || !isAllowedPhotoPath(foto)) errors.foto_path = 'Alamat foto tidak valid.';

    const alt = text(body.alt_text);
    if (!alt) errors.alt_text = 'Teks alternatif (alt) wajib diisi.';
    else if (alt.length > 255) errors.alt_text = 'Teks alternatif maksimal 255 karakter.';

    if (body.status_aktif !== undefined && typeof body.status_aktif !== 'boolean') {
        errors.status_aktif = 'Status harus true atau false.';
    }

    const tiers = [];
    if (!Array.isArray(body.harga_layanan) || body.harga_layanan.length === 0) {
        errors.harga_layanan = 'Minimal satu harga wajib diisi.';
    } else if (body.harga_layanan.length > MAX_HARGA_ITEM) {
        errors.harga_layanan = `Maksimal ${MAX_HARGA_ITEM} harga per layanan.`;
    } else {
        body.harga_layanan.forEach((item, i) => {
            const namaHarga = text(item?.nama_harga);
            const harga = item?.harga;
            if (!namaHarga) errors[`harga_layanan.${i}.nama_harga`] = 'Nama harga wajib diisi.';
            else if (namaHarga.length > 150) errors[`harga_layanan.${i}.nama_harga`] = 'Nama harga maksimal 150 karakter.';
            if (!Number.isInteger(harga) || harga <= 0 || harga > 100000000) {
                errors[`harga_layanan.${i}.harga`] = 'Harga harus berupa bilangan bulat lebih dari 0.';
            }
            tiers.push({ nama_harga: namaHarga, harga });
        });
    }

    const values = { nama_layanan: nama, kategori: body.kategori, deskripsi, foto_path: foto, alt_text: alt };
    if (body.status_aktif !== undefined) values.status_aktif = body.status_aktif;

    return { values, tiers, errors };
}

/* ---------------------------------------------------------------- handlers */

async function read(req, res) {
    // Satu layanan (untuk form ubah)
    if (req.query.id !== undefined) {
        if (!requireAdmin(req, res)) return;
        const id = parseId(req.query.id);
        if (!id) return res.status(400).json({ message: 'ID layanan tidak valid.' });
        const data = await getOne(id);
        if (!data) return res.status(404).json({ message: 'Layanan tidak ditemukan.' });
        return res.status(200).json({ message: 'Data layanan berhasil diambil.', data });
    }

    // Daftar: publik hanya melihat yang aktif; ?all=1 khusus admin
    const all = req.query.all === '1';
    if (all && !requireAdmin(req, res)) return;

    let query = supabase
        .from('layanan')
        .select(SELECT)
        .order('id', { ascending: true })
        .order('id', { referencedTable: 'harga_layanan', ascending: true });
    if (!all) query = query.eq('status_aktif', true);

    const { data, error } = await query;
    if (error) throw error;
    return res.status(200).json({ message: 'Data layanan berhasil diambil.', data });
}

async function create(req, res) {
    if (!requireAdmin(req, res)) return;

    const { values, tiers, errors } = validate(req.body);
    if (Object.keys(errors).length > 0) {
        return res.status(400).json({ message: 'Data layanan tidak valid.', errors });
    }

    const { data: created, error } = await supabase.from('layanan').insert(values).select('id').single();
    if (error) throw error;

    const { error: hargaError } = await supabase
        .from('harga_layanan')
        .insert(tiers.map(t => ({ layanan_id: created.id, ...t })));
    if (hargaError) {
        // supabase-js tidak punya transaksi: batalkan layanan yang baru dibuat agar tidak setengah jadi.
        await supabase.from('layanan').delete().eq('id', created.id);
        throw hargaError;
    }

    const data = await getOne(created.id);
    return res.status(201).json({ message: 'Layanan berhasil ditambahkan.', data });
}

async function update(req, res) {
    if (!requireAdmin(req, res)) return;

    const id = parseId(req.query.id);
    if (!id) return res.status(400).json({ message: 'ID layanan tidak valid.' });

    const existing = await getOne(id);
    if (!existing) return res.status(404).json({ message: 'Layanan tidak ditemukan.' });

    const { values, tiers, errors } = validate(req.body);
    if (Object.keys(errors).length > 0) {
        return res.status(400).json({ message: 'Data layanan tidak valid.', errors });
    }

    // Urutan aman: tambah harga baru -> ubah layanan -> hapus harga lama.
    // Bila langkah di tengah gagal, data lama tidak hilang.
    const oldIds = existing.harga_layanan.map(h => h.id);

    const { data: inserted, error: insertError } = await supabase
        .from('harga_layanan')
        .insert(tiers.map(t => ({ layanan_id: id, ...t })))
        .select('id');
    if (insertError) throw insertError;

    const { error: updateError } = await supabase.from('layanan').update(values).eq('id', id);
    if (updateError) {
        await supabase.from('harga_layanan').delete().in('id', inserted.map(r => r.id));
        throw updateError;
    }

    if (oldIds.length > 0) {
        const { error: deleteError } = await supabase.from('harga_layanan').delete().in('id', oldIds);
        if (deleteError) throw deleteError; // aman diulang: simpan lagi akan mengganti semua harga
    }

    if (existing.foto_path && existing.foto_path !== values.foto_path) {
        await deletePhotoByUrl(existing.foto_path);
    }

    const data = await getOne(id);
    return res.status(200).json({ message: 'Layanan berhasil diperbarui.', data });
}

async function setStatus(req, res) {
    if (!requireAdmin(req, res)) return;

    const id = parseId(req.query.id);
    if (!id) return res.status(400).json({ message: 'ID layanan tidak valid.' });

    if (typeof req.body?.status_aktif !== 'boolean') {
        return res.status(400).json({
            message: 'Data tidak valid.',
            errors: { status_aktif: 'Status harus true atau false.' }
        });
    }

    const { data, error } = await supabase
        .from('layanan')
        .update({ status_aktif: req.body.status_aktif })
        .eq('id', id)
        .select('id, status_aktif')
        .maybeSingle();
    if (error) throw error;
    if (!data) return res.status(404).json({ message: 'Layanan tidak ditemukan.' });

    return res.status(200).json({ message: 'Status layanan diperbarui.', data });
}

async function remove(req, res) {
    if (!requireAdmin(req, res)) return;

    const id = parseId(req.query.id);
    if (!id) return res.status(400).json({ message: 'ID layanan tidak valid.' });

    const { data: existing, error: findError } = await supabase
        .from('layanan')
        .select('id, foto_path')
        .eq('id', id)
        .maybeSingle();
    if (findError) throw findError;
    if (!existing) return res.status(404).json({ message: 'Layanan tidak ditemukan.' });

    // harga_layanan ikut terhapus otomatis (ON DELETE CASCADE)
    const { error } = await supabase.from('layanan').delete().eq('id', id);
    if (error) throw error;

    await deletePhotoByUrl(existing.foto_path);
    return res.status(200).json({ message: 'Layanan berhasil dihapus.' });
}

/* ---------------------------------------------------------------- entrypoint */

export default async function handler(req, res) {
    res.setHeader('Cache-Control', 'no-store');

    try {
        switch (req.method) {
            case 'GET':    return await read(req, res);
            case 'POST':   return await create(req, res);
            case 'PUT':    return await update(req, res);
            case 'PATCH':  return await setStatus(req, res);
            case 'DELETE': return await remove(req, res);
            default:
                res.setHeader('Allow', 'GET, POST, PUT, PATCH, DELETE');
                return res.status(405).json({ message: 'Method tidak diizinkan.' });
        }
    } catch (err) {
        console.error('[api/layanan]', err?.message || err);
        return res.status(500).json({ message: 'Terjadi kesalahan pada server.' });
    }
}
