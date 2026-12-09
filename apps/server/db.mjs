import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
export const dataDir = resolve(process.env.DATA_DIR || 'data');
mkdirSync(dataDir, { recursive: true });
let pg, sqlite;
if (process.env.DATABASE_URL) {
    const { Pool } = await import('pg');
    pg = new Pool({ connectionString: process.env.DATABASE_URL });
}
else {
    sqlite = new DatabaseSync(resolve(dataDir, 'app.sqlite'));
    sqlite.exec('PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON;');
}
const sql = (s) => { let i = 0; return s.replace(/\?/g, () => '$' + (++i)); };
export async function all(s, p = []) { return pg ? (await pg.query(sql(s), p)).rows : sqlite.prepare(s).all(...p); }
export async function get(s, p = []) { return (await all(s, p))[0]; }
export async function run(s, p = []) { if (pg)
    return pg.query(sql(s), p); return sqlite.prepare(s).run(...p); }
export async function close() { if (pg)
    await pg.end();
else
    sqlite.close(); }
export async function init() {
    for (const s of [
        `CREATE TABLE IF NOT EXISTS records (id TEXT PRIMARY KEY, kind TEXT NOT NULL, data TEXT NOT NULL, created_by TEXT NOT NULL, created_at TEXT NOT NULL, updated_at TEXT NOT NULL)`,
        `CREATE INDEX IF NOT EXISTS records_kind ON records(kind)`,
        `CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, email TEXT UNIQUE NOT NULL, name TEXT NOT NULL, password TEXT NOT NULL, role TEXT NOT NULL, campus_id TEXT, teacher_id TEXT, active INTEGER NOT NULL DEFAULT 1, must_change INTEGER NOT NULL DEFAULT 1)`,
        `CREATE TABLE IF NOT EXISTS sessions (token TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id), expires_at TEXT NOT NULL)`,
        `CREATE TABLE IF NOT EXISTS files (id TEXT PRIMARY KEY, parent_kind TEXT NOT NULL, parent_id TEXT NOT NULL REFERENCES records(id), name TEXT NOT NULL, mime TEXT NOT NULL, size INTEGER NOT NULL, created_by TEXT NOT NULL, created_at TEXT NOT NULL)`,
        `CREATE TABLE IF NOT EXISTS notifications (id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id), title TEXT NOT NULL, message TEXT NOT NULL, task_id TEXT, created_at TEXT NOT NULL, read_at TEXT, dedup TEXT UNIQUE)`,
        `CREATE TABLE IF NOT EXISTS audit (id TEXT PRIMARY KEY, actor TEXT NOT NULL, action TEXT NOT NULL, kind TEXT NOT NULL, target TEXT NOT NULL, at TEXT NOT NULL)`
    ])
        await run(s);
}
export const unpack = r => r && ({ ...JSON.parse(r.data), id: r.id, createdBy: r.created_by, createdAt: r.created_at, updatedAt: r.updated_at });
export async function records(kind) { return (await all('SELECT * FROM records WHERE kind=? ORDER BY created_at DESC', [kind])).map(unpack); }
export async function record(kind, id) { return unpack(await get('SELECT * FROM records WHERE kind=? AND id=?', [kind, id])); }
