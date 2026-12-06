import dotenv from 'dotenv';

// Membaca environment variable dari file lokal.
// Pada deployment, Vercel menyediakan environment variable sendiri.
dotenv.config({ path: '.env.local' });
