/**
 * lib/auth.js
 * Helper autentikasi admin: membuat/memverifikasi token JWT, mengatur cookie sesi,
 * dan requireAdmin() untuk melindungi endpoint lain (layanan, upload).
 *
 * Token disimpan di cookie HttpOnly, jadi JavaScript di browser tidak bisa
 * membacanya (aman dari pencurian lewat XSS).
 */
import './env.js';
import jwt from 'jsonwebtoken';

export const COOKIE_NAME = 'almira_admin';
const SESSION_SECONDS = 60 * 60 * 8; // sesi berlaku 8 jam

function getSecret() {
    const secret = process.env.JWT_SECRET;
    if (!secret || secret.length < 32) {
        throw new Error('JWT_SECRET belum diatur atau terlalu pendek (minimal 32 karakter)');
    }
    return secret;
}

export function signToken(admin) {
    return jwt.sign(
        { sub: String(admin.id), username: admin.username },
        getSecret(),
        { algorithm: 'HS256', expiresIn: SESSION_SECONDS }
    );
}

function verifyToken(token) {
    const secret = getSecret(); // di luar try agar salah konfigurasi tidak tersamar jadi "token invalid"
    try {
        return jwt.verify(token, secret, { algorithms: ['HS256'] });
    } catch {
        return null; // token palsu, rusak, atau kedaluwarsa
    }
}

function readCookie(req, name) {
    const header = req.headers.cookie;
    if (!header) return null;
    for (const part of header.split(';')) {
        const i = part.indexOf('=');
        if (i === -1) continue;
        if (part.slice(0, i).trim() === name) return part.slice(i + 1).trim();
    }
    return null;
}

// Flag Secure hanya dipasang di HTTPS (production/preview), bukan di localhost.
function isSecureRequest(req) {
    const host = req.headers.host || '';
    return !/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host);
}

export function setSessionCookie(req, res, token) {
    const parts = [
        `${COOKIE_NAME}=${token}`,
        'Path=/',
        'HttpOnly',
        'SameSite=Strict',
        `Max-Age=${SESSION_SECONDS}`
    ];
    if (isSecureRequest(req)) parts.push('Secure');
    res.setHeader('Set-Cookie', parts.join('; '));
}

export function clearSessionCookie(req, res) {
    const parts = [`${COOKIE_NAME}=`, 'Path=/', 'HttpOnly', 'SameSite=Strict', 'Max-Age=0'];
    if (isSecureRequest(req)) parts.push('Secure');
    res.setHeader('Set-Cookie', parts.join('; '));
}

/** Mengembalikan { id, username } bila cookie sesi valid, selain itu null. */
export function getAdmin(req) {
    const token = readCookie(req, COOKIE_NAME);
    if (!token) return null;
    const payload = verifyToken(token);
    if (!payload) return null;
    return { id: Number(payload.sub), username: payload.username };
}

/**
 * Pelindung endpoint. Pemakaian di handler lain:
 *
 *   const admin = requireAdmin(req, res);
 *   if (!admin) return;   // respons 401 sudah dikirim
 */
export function requireAdmin(req, res) {
    const admin = getAdmin(req);
    if (!admin) {
        res.status(401).json({ message: 'Sesi tidak valid atau sudah berakhir. Silakan login kembali.' });
        return null;
    }
    return admin;
}
