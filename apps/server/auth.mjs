import { randomBytes, scryptSync, timingSafeEqual, createHash, randomUUID } from 'node:crypto';
import { get, run } from './db.mjs';
export const now = () => new Date().toISOString();
export const id = () => randomUUID();
export const hashPassword = p => { const salt = randomBytes(16).toString('hex'); return salt + ':' + scryptSync(p, salt, 64).toString('hex'); };
export function verifyPassword(p, h) { try {
    const [salt, key] = h.split(':');
    return timingSafeEqual(Buffer.from(key, 'hex'), scryptSync(p, salt, 64));
}
catch {
    return false;
} }
const digest = s => createHash('sha256').update(s).digest('hex');
export function publicUser(u) { return { id: u.id, email: u.email, name: u.name, role: u.role, campusId: u.campus_id, teacherId: u.teacher_id, active: !!u.active, mustChange: !!u.must_change }; }
export async function session(req) { const t = (req.headers.cookie || '').match(/(?:^|;\s*)sth_session=([a-f0-9]+)/)?.[1]; if (!t)
    return null; const u = await get('SELECT users.* FROM sessions JOIN users ON sessions.user_id=users.id WHERE token=? AND expires_at>? AND active=1', [digest(t), now()]); return u ? publicUser(u) : null; }
function cookie(t, max) { return `sth_session=${t}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${max}${process.env.COOKIE_SECURE === 'true' ? '; Secure' : ''}`; }
export async function login(res, u) { const t = randomBytes(32).toString('hex'); await run('INSERT INTO sessions VALUES (?,?,?)', [digest(t), u.id, new Date(Date.now() + 7 * 86400000).toISOString()]); res.setHeader('Set-Cookie', cookie(t, 604800)); }
export async function logout(req, res) { const t = (req.headers.cookie || '').match(/(?:^|;\s*)sth_session=([a-f0-9]+)/)?.[1]; if (t)
    await run('DELETE FROM sessions WHERE token=?', [digest(t)]); res.setHeader('Set-Cookie', cookie('', 0)); }
export function strong(p) { return typeof p === 'string' && p.length >= 12 && p.length <= 128; }
