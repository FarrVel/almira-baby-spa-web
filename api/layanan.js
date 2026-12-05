
import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';

// Membaca environment variable dari .env.local
dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SECRET_KEY;

const supabase = createClient(
    supabaseUrl,
    supabaseKey
);

export default async function handler(req, res) {
    // Endpoint khusus GET data layanan.
    if (req.method !== 'GET') {
        res.setHeader('Allow', ['GET']);
        return res.status(405).json({
            message: 'Method not allowed'
        });
    }

    try {
        const { data, error } = await supabase
            .from('layanan')
            .select(`
                id,
                nama_layanan,
                kategori,
                deskripsi,
                foto_path,
                alt_text,
                status_aktif,
                harga_layanan (
                    id,
                    nama_harga,
                    harga
                )
            `)
            .eq('status_aktif', true)
            .order('id', { ascending: true });

        if (error) {
            console.error('Supabase error:', error);

            return res.status(500).json({
                message: 'Gagal mengambil data layanan'
            });
        }

        return res.status(200).json({
            message: 'Data layanan berhasil diambil',
            data
        });

    } catch (error) {
        console.error('API error:', error);

        return res.status(500).json({
            message: 'Terjadi kesalahan pada server'
        });
    }
}
