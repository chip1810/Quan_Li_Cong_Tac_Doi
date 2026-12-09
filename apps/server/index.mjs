import http from 'node:http';
import { resolve, extname, join } from 'node:path';
import { existsSync, createReadStream } from 'node:fs';
import { mkdir, writeFile, unlink, stat } from 'node:fs/promises';
import { resources, roles, attachable, taskStatuses } from '../../shared/config.mjs';
import { init, all, get, run, records, record, dataDir } from './db.mjs';
import { seed } from './seed.mjs';
import { id, now, hashPassword, verifyPassword, session, login, logout, publicUser, strong } from './auth.mjs';
import { context, canRead, canWrite, visible, validate, fail, elevated } from './policy.mjs';
await init();
await seed();
const filesDir = join(dataDir, 'files');
await mkdir(filesDir, { recursive: true });
const dist = resolve('apps/web/dist');
const json = (res, body, status = 200) => { res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(body)); };
async function bytes(req, limit = 1024 * 1024) { let n = 0; const parts = []; for await (const chunk of req) {
    n += chunk.length;
    if (n > limit)
        fail(413, 'Tệp hoặc dữ liệu quá lớn');
    parts.push(chunk);
} return Buffer.concat(parts); }
async function body(req) { try {
    return JSON.parse((await bytes(req)).toString() || '{}');
}
catch (e) {
    if (e.status)
        throw e;
    fail(400, 'JSON không hợp lệ');
} }
const audit = (u, action, kind, target) => run('INSERT INTO audit VALUES (?,?,?,?,?,?)', [id(), u.id, action, kind, target, now()]);
const notify = async (uid, title, message, taskId, dedup = null) => { if (!uid)
    return; await run('INSERT INTO notifications (id,user_id,title,message,task_id,created_at,read_at,dedup) VALUES (?,?,?,?,?,?,?,?) ON CONFLICT(dedup) DO NOTHING', [id(), uid, title, message, taskId, now(), null, dedup]); };
const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
async function reminders() { const d = today(), tomorrow = new Date(d + 'T00:00:00Z'); tomorrow.setUTCDate(tomorrow.getUTCDate() + 1); const next = tomorrow.toISOString().slice(0, 10); for (const t of await records('tasks'))
    if (!['Hoàn thành', 'Chờ duyệt'].includes(t.status) && t.dueDate <= next)
        await notify(t.assigneeId, t.dueDate < d ? 'Nhiệm vụ quá hạn' : 'Nhiệm vụ sắp đến hạn', t.name, t.id, `${t.id}:${d}:${t.assigneeId}`); }
const limiter = new Map();
setInterval(() => { for (const [k, v] of limiter)
    if (v.until < Date.now())
        limiter.delete(k); run('DELETE FROM sessions WHERE expires_at<=?', [now()]).catch(console.error); reminders().catch(console.error); }, 60000).unref();
function throttle(key) { const n = limiter.get(key) || { count: 0, until: Date.now() + 600000 }; if (n.until < Date.now()) {
    n.count = 0;
    n.until = Date.now() + 600000;
} if (++n.count > 15)
    fail(429, 'Thử lại sau 10 phút'); limiter.set(key, n); }
async function store(u, kind, d, old) { const key = old?.id || id(), stamp = now(); if (old)
    await run('UPDATE records SET data=?,updated_at=? WHERE id=? AND kind=?', [JSON.stringify(d), stamp, key, kind]);
else
    await run('INSERT INTO records VALUES (?,?,?,?,?,?)', [key, kind, JSON.stringify(d), u.id, stamp, stamp]); await audit(u, old ? 'UPDATE' : 'CREATE', kind, key); if (kind === 'tasks' && (!old || old.assigneeId !== d.assigneeId))
    await notify(d.assigneeId, 'Nhiệm vụ mới', d.name, key); if (kind === 'students' && (!old || old.classId !== d.classId || old.yearId !== d.yearId)) {
    for (const h of (await records('enrollments')).filter(h => h.studentId === key && !h.endDate)) {
        const { id: hid, createdAt, createdBy, updatedAt, ...data } = h;
        data.endDate = today();
        await run('UPDATE records SET data=?,updated_at=? WHERE id=?', [JSON.stringify(data), stamp, hid]);
    }
    const h = { studentId: key, yearId: d.yearId, campusId: d.campusId, classId: d.classId, startDate: today() };
    await run('INSERT INTO records VALUES (?,?,?,?,?,?)', [id(), 'enrollments', JSON.stringify(h), u.id, stamp, stamp]);
} return record(kind, key); }
const mimes = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.ico': 'image/x-icon' };
async function api(req, res, url) {
    const p = url.pathname.split('/').filter(Boolean).slice(1), m = req.method;
    const [route, key, action] = p;
    if (!['GET', 'HEAD'].includes(m)) {
        const origin = req.headers.origin;
        if (origin) {
            let host;
            try {
                host = new URL(origin).host;
            }
            catch {
                fail(403, 'Origin không hợp lệ');
            }
            const allowed = (process.env.ALLOWED_ORIGINS || '').split(',').map(x => x.trim());
            if (host !== req.headers.host && !allowed.includes(origin) && !(process.env.DEMO_MODE !== 'false' && !process.env.DATABASE_URL && /^localhost:5173$|^127\.0\.0\.1:5173$/.test(host)))
                fail(403, 'Nguồn yêu cầu không hợp lệ');
        }
    }
    if (route === 'health' && m === 'GET')
        return json(res, { ok: true });
    if (route === 'login' && m === 'POST') {
        const b = await body(req);
        throttle(req.socket.remoteAddress);
        const u = await get('SELECT * FROM users WHERE email=? AND active=1', [String(b.email || '').trim().toLowerCase()]);
        if (!u || typeof b.password !== 'string' || b.password.length > 128 || !verifyPassword(b.password, u.password))
            fail(401, 'Email hoặc mật khẩu không đúng');
        await login(res, u);
        await audit(u, 'LOGIN', 'users', u.id);
        return json(res, publicUser(u));
    }
    const u = await session(req);
    if (!u)
        fail(401, 'Vui lòng đăng nhập');
    if (route === 'me' && m === 'GET')
        return json(res, u);
    if (route === 'logout' && m === 'POST') {
        await logout(req, res);
        return json(res, { ok: true });
    }
    if (route === 'password' && m === 'POST') {
        const b = await body(req), raw = await get('SELECT * FROM users WHERE id=?', [u.id]);
        if (!verifyPassword(String(b.current || '').slice(0, 128), raw.password) || !strong(b.password))
            fail(400, 'Mật khẩu hiện tại sai hoặc mật khẩu mới chưa đủ 12 ký tự');
        if (verifyPassword(b.password, raw.password))
            fail(400, 'Mật khẩu mới phải khác mật khẩu cũ');
        await run('UPDATE users SET password=?,must_change=0 WHERE id=?', [hashPassword(b.password), u.id]);
        await run('DELETE FROM sessions WHERE user_id=?', [u.id]);
        await login(res, raw);
        await audit(u, 'PASSWORD', 'users', u.id);
        return json(res, { ok: true });
    }
    if (u.mustChange)
        fail(403, 'Đổi mật khẩu lần đầu trước khi tiếp tục');
    const c = await context(u);
    if (route === 'bootstrap' && m === 'GET') {
        const data = {};
        for (const k of [...Object.keys(resources), 'users'])
            data[k] = await visible(c, k);
        return json(res, { user: u, data });
    }
    if (route === 'accounts') {
        if (u.role !== 'ADMIN')
            fail(403, 'Chỉ quản trị viên');
        if (m === 'GET')
            return json(res, (await all('SELECT * FROM users ORDER BY name')).map(publicUser));
        if (m === 'POST' || (m === 'PUT' && key)) {
            const b = await body(req), old = key ? await get('SELECT * FROM users WHERE id=?', [key]) : null;
            if (key && !old)
                fail(404, 'Không tìm thấy tài khoản');
            const email = String(b.email || '').trim().toLowerCase(), name = String(b.name || '').trim(), role = b.role;
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !name || name.length > 200 || !Object.hasOwn(roles, role))
                fail(400, 'Thông tin tài khoản không hợp lệ');
            if (old?.id === u.id && (role !== 'ADMIN' || b.active === false))
                fail(400, 'Không được tự khóa hoặc hạ quyền');
            if (!['ADMIN', 'MANAGER'].includes(role) && !await record('campuses', b.campusId))
                fail(400, 'Chọn phân hiệu');
            if (role === 'TEACHER') {
                const t = await record('teachers', b.teacherId);
                if (!t || t.campusId !== b.campusId)
                    fail(400, 'Chọn hồ sơ giáo viên cùng phân hiệu');
            }
            if ((await get('SELECT id FROM users WHERE email=?', [email]))?.id && (await get('SELECT id FROM users WHERE email=?', [email])).id !== key)
                fail(409, 'Email đã tồn tại');
            if ((!old || b.password) && !strong(b.password))
                fail(400, 'Mật khẩu tối thiểu 12 ký tự');
            const a = [email, name, b.password ? hashPassword(b.password) : old.password, role, ['ADMIN', 'MANAGER'].includes(role) ? null : b.campusId, role === 'TEACHER' ? b.teacherId : null, b.active === false ? 0 : 1, b.password ? 1 : old.must_change];
            const uid = key || id();
            if (old) {
                await run('UPDATE users SET email=?,name=?,password=?,role=?,campus_id=?,teacher_id=?,active=?,must_change=? WHERE id=?', [...a, uid]);
                await run('DELETE FROM sessions WHERE user_id=?', [uid]);
            }
            else
                await run('INSERT INTO users (email,name,password,role,campus_id,teacher_id,active,must_change,id) VALUES (?,?,?,?,?,?,?,?,?)', [...a, uid]);
            await audit(u, old ? 'UPDATE' : 'CREATE', 'users', uid);
            return json(res, publicUser(await get('SELECT * FROM users WHERE id=?', [uid])));
        }
    }
    if (route === 'records') {
        const kind = key, rid = action;
        if (!Object.hasOwn(resources, kind))
            fail(404, 'Danh mục không tồn tại');
        if (m === 'GET')
            return json(res, await visible(c, kind));
        if (m === 'POST' || m === 'PUT') {
            const old = rid ? await record(kind, rid) : null;
            if (m === 'PUT' && !old)
                fail(404, 'Không tìm thấy bản ghi');
            if (m === 'POST' && rid)
                fail(400, 'Đường dẫn không hợp lệ');
            if (old && !canWrite(c, kind, old))
                fail(403, 'Không có quyền sửa');
            if (kind === 'enrollments')
                fail(403, 'Lịch sử lớp được sinh tự động');
            const d = await validate(c, kind, await body(req), old);
            if (!canWrite(c, kind, { ...d, id: rid }))
                fail(403, 'Không có quyền ghi dữ liệu này');
            return json(res, await store(u, kind, d, old), old ? 200 : 201);
        }
        if (m === 'DELETE') {
            const old = await record(kind, rid);
            if (!old)
                fail(404, 'Không tìm thấy bản ghi');
            if (u.role !== 'ADMIN')
                fail(403, 'Chỉ quản trị viên được xóa');
            if (kind === 'enrollments')
                fail(403, 'Không xóa lịch sử lớp');
            for (const k of Object.keys(resources))
                for (const r of await records(k))
                    if (resources[k].fields.some(f => f.type === 'ref' && f.resource === kind && r[f.key] === rid))
                        fail(409, 'Bản ghi đang được tham chiếu: ' + resources[k].label);
            if (await get('SELECT id FROM files WHERE parent_id=?', [rid]))
                fail(409, 'Bản ghi có minh chứng, hãy xóa minh chứng trước');
            if ((await all('SELECT * FROM users')).some(a => a.campus_id === rid || a.teacher_id === rid))
                fail(409, 'Bản ghi đang liên kết tài khoản');
            await run('DELETE FROM records WHERE id=?', [rid]);
            await audit(u, 'DELETE', kind, rid);
            return json(res, { ok: true });
        }
    }
    if (route === 'task-action' && m === 'POST') {
        const t = await record('tasks', key);
        if (!t || !canRead(c, 'tasks', t))
            fail(404, 'Không tìm thấy nhiệm vụ');
        const b = await body(req), own = t.assigneeId === u.id, reviewer = u.role === 'ADMIN' || (u.role === 'CAMPUS' && t.campusId === u.campusId && t.assigneeId !== u.id);
        const { id: tid, createdAt, createdBy, updatedAt, ...d } = t;
        const result = String(b.result || '').trim().slice(0, 12000), review = String(b.review || '').trim().slice(0, 12000);
        if (b.action === 'start' && own && ['Chưa thực hiện', 'Yêu cầu bổ sung'].includes(t.status))
            d.status = 'Đang thực hiện';
        else if (b.action === 'submit' && own && ['Đang thực hiện', 'Yêu cầu bổ sung'].includes(t.status) && result) {
            d.status = 'Chờ duyệt';
            d.result = result;
            for (const a of await all('SELECT * FROM users WHERE active=1'))
                if (a.role === 'ADMIN' || (a.role === 'CAMPUS' && a.campus_id === t.campusId))
                    await notify(a.id, 'Nhiệm vụ chờ duyệt', t.name, t.id);
        }
        else if (b.action === 'approve' && reviewer && t.status === 'Chờ duyệt') {
            d.status = 'Hoàn thành';
            d.review = review;
        }
        else if (b.action === 'return' && reviewer && t.status === 'Chờ duyệt' && review) {
            d.status = 'Yêu cầu bổ sung';
            d.review = review;
        }
        else
            fail(400, 'Không đủ quyền hoặc trạng thái / nội dung không hợp lệ');
        await run('UPDATE records SET data=?,updated_at=? WHERE id=?', [JSON.stringify(d), now(), tid]);
        await audit(u, b.action, 'tasks', tid);
        if (['approve', 'return'].includes(b.action))
            await notify(t.assigneeId, d.status, t.name, tid);
        return json(res, await record('tasks', tid));
    }
    if (route === 'notifications') {
        if (m === 'GET') {
            await reminders();
            return json(res, await all('SELECT * FROM notifications WHERE user_id=? ORDER BY created_at DESC LIMIT 200', [u.id]));
        }
        if (m === 'POST') {
            await run('UPDATE notifications SET read_at=? WHERE user_id=? AND id=?', [now(), u.id, key]);
            return json(res, { ok: true });
        }
    }
    if (route === 'audit' && m === 'GET') {
        if (u.role !== 'ADMIN')
            fail(403, 'Chỉ quản trị viên');
        return json(res, await all('SELECT audit.*,users.name AS actor_name FROM audit LEFT JOIN users ON audit.actor=users.id ORDER BY at DESC LIMIT 500'));
    }
    if (route === 'files') {
        if (m === 'GET' && !key) {
            const kind = url.searchParams.get('kind'), pid = url.searchParams.get('id'), r = await record(kind, pid);
            if (!r || !attachable.includes(kind) || !canRead(c, kind, r))
                fail(404, 'Không tìm thấy hồ sơ');
            return json(res, await all('SELECT * FROM files WHERE parent_id=? ORDER BY created_at DESC', [pid]));
        }
        if (m === 'POST' && !key) {
            const kind = url.searchParams.get('kind'), pid = url.searchParams.get('id'), r = await record(kind, pid);
            if (!r || !attachable.includes(kind) || !(canWrite(c, kind, r) || (kind === 'tasks' && r.assigneeId === u.id && ['Chưa thực hiện', 'Đang thực hiện', 'Yêu cầu bổ sung'].includes(r.status))))
                fail(403, 'Không được tải minh chứng');
            if (kind === 'tasks' && r.status === 'Hoàn thành')
                fail(409, 'Nhiệm vụ đã hoàn thành');
            const name = String(url.searchParams.get('name') || 'file').replace(/[\r\n/\\]/g, '_').slice(0, 180);
            const mime = String(req.headers['content-type'] || 'application/octet-stream');
            const allowed = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'video/mp4'];
            if (!allowed.includes(mime))
                fail(400, 'Chỉ chấp nhận JPG, PNG, WEBP, PDF, DOCX, XLSX, MP4');
            const data = await bytes(req, 20 * 1024 * 1024);
            if (!data.length)
                fail(400, 'Tệp rỗng');
            const fid = id();
            await writeFile(join(filesDir, fid), data, { flag: 'wx' });
            try {
                await run('INSERT INTO files VALUES (?,?,?,?,?,?,?,?)', [fid, kind, pid, name, mime, data.length, u.id, now()]);
            }
            catch (e) {
                await unlink(join(filesDir, fid));
                throw e;
            }
            await audit(u, 'UPLOAD', kind, pid);
            return json(res, { id: fid }, 201);
        }
        if (key) {
            const f = await get('SELECT * FROM files WHERE id=?', [key]), r = f && await record(f.parent_kind, f.parent_id);
            if (!r || !canRead(c, f.parent_kind, r))
                fail(404, 'Tệp không tồn tại');
            if (m === 'GET') {
                res.writeHead(200, { 'Content-Type': 'application/octet-stream', 'Content-Disposition': `attachment; filename*=UTF-8''${encodeURIComponent(f.name)}`, 'Content-Length': f.size, 'Cache-Control': 'no-store' });
                createReadStream(join(filesDir, key)).pipe(res);
                return;
            }
            if (m === 'DELETE') {
                if (u.role !== 'ADMIN' && !(f.created_by === u.id && ((f.parent_kind === 'tasks' && r.assigneeId === u.id && ['Chưa thực hiện', 'Đang thực hiện', 'Yêu cầu bổ sung'].includes(r.status)) || canWrite(c, f.parent_kind, r))))
                    fail(403, 'Không có quyền xóa tệp');
                await run('DELETE FROM files WHERE id=?', [key]);
                await unlink(join(filesDir, key)).catch(() => { });
                await audit(u, 'DELETE_FILE', f.parent_kind, f.parent_id);
                return json(res, { ok: true });
            }
        }
    }
    if (route === 'import' && m === 'POST' && ['students', 'teachers'].includes(key)) {
        if (!['ADMIN', 'CAMPUS', 'TEACHER'].includes(u.role))
            fail(403, 'Không được nhập dữ liệu');
        const b = await body(req);
        if (!Array.isArray(b.rows) || b.rows.length > 500)
            fail(400, 'Tối đa 500 dòng/lần');
        const errors = [];
        let added = 0;
        for (let i = 0; i < b.rows.length; i++) {
            try {
                const d = await validate(c, key, b.rows[i]);
                if (!canWrite(c, key, d))
                    fail(403, 'Ngoài phạm vi quyền');
                await store(u, key, d);
                added++;
            }
            catch (e) {
                errors.push({ row: i + 2, message: e.status ? e.message : 'Lỗi lưu dữ liệu' });
            }
        }
        return json(res, { added, errors });
    }
    if (route === 'excel' && m === 'POST') {
        const kind = key;
        if (!Object.hasOwn(resources, kind))
            fail(404, 'Danh mục không hợp lệ');
        const ExcelJS = (await import('exceljs')).default;
        const wb = new ExcelJS.Workbook(), ws = wb.addWorksheet('Du lieu');
        const rows = await visible(c, kind);
        const fields = resources[kind].fields.filter(f => !(u.role === 'MANAGER' && kind === 'students' && ['guardian', 'phone', 'birthDate', 'ethnicity', 'description'].includes(f.key)));
        ws.columns = fields.map(f => ({ header: f.label, key: f.key, width: 24 }));
        const lookups = {};
        for (const f of fields.filter(f => f.type === 'ref'))
            lookups[f.key] = Object.fromEntries((await visible(c, f.resource)).map(r => [r.id, r.name || r.id]));
        const b = await body(req);
        for (const r of rows.filter(r => (!b.yearId || !r.yearId || r.yearId === b.yearId) && (!b.campusId || !r.campusId || r.campusId === b.campusId)))
            ws.addRow(Object.fromEntries(fields.map(f => [f.key, lookups[f.key]?.[r[f.key]] ?? r[f.key] ?? ''])));
        ws.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
        ws.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF9F1239' } };
        ws.views = [{ state: 'frozen', ySplit: 1 }];
        const out = await wb.xlsx.writeBuffer();
        res.writeHead(200, { 'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'Content-Disposition': `attachment; filename="${kind}.xlsx"` });
        return res.end(out);
    }
    if (route === 'report-excel' && m === 'POST') {
        const b = await body(req);
        const d = {};
        for (const k of Object.keys(resources)) {
            d[k] = (await visible(c, k)).filter(r => (!b.yearId || !r.yearId || r.yearId === b.yearId) && (!b.campusId || !r.campusId || r.campusId === b.campusId));
            if (['tasks', 'plans', 'activities', 'social', 'rewards', 'violations', 'competitions', 'documents'].includes(k))
                d[k] = d[k].filter(r => { const day = r.date || r.startDate; return (!b.from || day >= b.from) && (!b.to || day <= b.to); });
        }
        const tasks = d.tasks, done = tasks.filter(t => t.status === 'Hoàn thành').length, overdue = tasks.filter(t => !['Hoàn thành', 'Chờ duyệt'].includes(t.status) && t.dueDate < today()).length;
        const rows = [['Học sinh', d.students.length], ['Đội viên', d.students.filter(r => r.membership === 'Đội viên').length], ['Nhi đồng', d.students.filter(r => r.membership === 'Nhi đồng').length], ['Lớp học', d.classes.length], ['Giáo viên', d.teachers.length], ['Kế hoạch', d.plans.length], ['Nhiệm vụ', tasks.length], ['Hoàn thành', done], ['Quá hạn', overdue], ['Tỷ lệ hoàn thành (%)', tasks.length ? Math.round(done / tasks.length * 100) : 0], ['Hoạt động Đội', d.activities.length], ['Hoạt động xã hội', d.social.length], ['Kinh phí hoạt động Đội (VNĐ)', d.activities.reduce((a, r) => a + Number(r.cost || 0), 0)], ['Tiền vận động (VNĐ)', d.social.reduce((a, r) => a + Number(r.amount || 0), 0)], ['Khen thưởng', d.rewards.length]];
        const ExcelJS = (await import('exceljs')).default, wb = new ExcelJS.Workbook(), ws = wb.addWorksheet('Bao cao');
        ws.columns = [{ header: 'Chỉ tiêu', width: 44 }, { header: 'Giá trị', width: 20 }];
        ws.addRows(rows);
        ws.getRow(1).font = { bold: true };
        ws.views = [{ state: 'frozen', ySplit: 1 }];
        const ranking = Object.values(d.competitions.reduce((a, r) => { const x = a[r.classId] || { id: r.classId, total: 0, n: 0 }; x.total += r.total; x.n++; a[r.classId] = x; return a; }, {})).sort((a, b) => b.total / b.n - a.total / a.n);
        const rank = wb.addWorksheet('Thi dua');
        rank.columns = [{ header: 'Hạng', width: 10 }, { header: 'Lớp', width: 24 }, { header: 'Số lần chấm', width: 18 }, { header: 'Điểm TB /100', width: 20 }];
        rank.addRows(ranking.map((r, i) => [i + 1, d.classes.find(c => c.id === r.id)?.name || '—', r.n, Math.round(r.total / r.n * 10) / 10]));
        rank.getRow(1).font = { bold: true };
        const out = await wb.xlsx.writeBuffer();
        res.writeHead(200, { 'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'Content-Disposition': 'attachment; filename="bao-cao.xlsx"' });
        return res.end(out);
    }
    if (route === 'parse-excel' && m === 'POST') {
        if (!['ADMIN', 'CAMPUS', 'TEACHER'].includes(u.role))
            fail(403, 'Không được nhập dữ liệu');
        const ExcelJS = (await import('exceljs')).default;
        const wb = new ExcelJS.Workbook();
        await wb.xlsx.load(await bytes(req, 2 * 1024 * 1024));
        const ws = wb.worksheets[0];
        if (!ws || ws.rowCount > 501 || ws.columnCount > 40)
            fail(400, 'Tối đa 500 dòng và 40 cột');
        const headers = ws.getRow(1).values.slice(1), rows = [];
        for (let i = 2; i <= ws.rowCount; i++) {
            const row = ws.getRow(i);
            if (!row.hasValues)
                continue;
            const obj = {};
            headers.forEach((h, j) => { if (typeof h !== 'string')
                return; const cell = row.getCell(j + 1); obj[h] = cell.value instanceof Date ? cell.value.toISOString().slice(0, 10) : cell.text; });
            rows.push(obj);
        }
        return json(res, { rows });
    }
    fail(404, 'API không tồn tại');
}
const server = http.createServer(async (req, res) => { res.setHeader('X-Content-Type-Options', 'nosniff'); res.setHeader('Referrer-Policy', 'same-origin'); res.setHeader('X-Frame-Options', 'DENY'); try {
    const url = new URL(req.url, 'http://localhost');
    if (url.pathname.startsWith('/api/'))
        return await api(req, res, url);
    if (!['GET', 'HEAD'].includes(req.method))
        fail(405, 'Method không hợp lệ');
    let path = resolve(dist, '.' + decodeURIComponent(url.pathname));
    if (path !== dist && !path.startsWith(dist + (process.platform === 'win32' ? '\\' : '/')))
        fail(403, 'Đường dẫn không hợp lệ');
    if (!existsSync(path) || !(await stat(path)).isFile()) {
        path = join(dist, 'index.html');
    }
    if (!existsSync(path))
        return json(res, { message: 'Frontend chưa build. Chạy npm run dev hoặc npm run build.' }, 404);
    res.setHeader('Content-Type', mimes[extname(path)] || 'application/octet-stream');
    res.setHeader('Cache-Control', path.includes('/assets/') ? 'public,max-age=31536000,immutable' : 'no-cache');
    if (req.method === 'HEAD')
        return res.end();
    createReadStream(path).pipe(res);
}
catch (e) {
    if (!res.headersSent) {
        if (!e.status)
            console.error(e);
        json(res, { message: e.status ? e.message : 'Lỗi máy chủ' }, e.status || 500);
    }
    else
        res.destroy();
} });
server.listen(Number(process.env.PORT || 3001), process.env.HOST || '127.0.0.1', () => console.log(`API ready http://${process.env.HOST || '127.0.0.1'}:${process.env.PORT || 3001}`));
