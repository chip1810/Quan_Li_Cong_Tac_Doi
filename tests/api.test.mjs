import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { once } from 'node:events';
const dir = await mkdtemp(join(tmpdir(), 'sth-test-'));
const port = 19381;
const server = spawn(process.execPath, ['apps/server/index.mjs'], { env: { ...process.env, PORT: String(port), HOST: '127.0.0.1', DATA_DIR: dir, DATABASE_URL: '', DEMO_MODE: 'true', ADMIN_EMAIL: 'admin@school.local', ADMIN_PASSWORD: 'Demo@SonTay2026!' }, stdio: ['ignore', 'pipe', 'pipe'] });
let log = '';
server.stdout.on('data', x => log += x);
server.stderr.on('data', x => log += x);
const base = `http://127.0.0.1:${port}/api`;
for (let i = 0; i < 100; i++) {
    try {
        if ((await fetch(base + '/health')).ok)
            break;
    }
    catch { }
    await new Promise(r => setTimeout(r, 50));
}
assert.match(log, /API ready/, log);
function client() { let cookie = ''; return async (path, method = 'GET', body, expect = 200) => { const raw = body instanceof Uint8Array; const r = await fetch(base + path, { method, headers: { cookie, ...(body === undefined ? {} : { 'content-type': raw ? 'image/png' : 'application/json' }) }, body: body === undefined ? undefined : raw ? body : JSON.stringify(body) }); if (r.headers.get('set-cookie'))
    cookie = r.headers.get('set-cookie').split(';')[0]; const value = r.headers.get('content-type')?.includes('json') ? await r.json() : new Uint8Array(await r.arrayBuffer()); assert.equal(r.status, expect, `${method} ${path}: ${JSON.stringify(value)}`); return value; }; }
const admin = client(), teacher = client(), manager = client(), campus = client();
let data, student, task, aid, teacherId, classId, year, ph1, ph2;
try {
    await test('auth, đổi mật khẩu, chặn truy cập chưa xác thực', async () => { await client()('/bootstrap', 'GET', undefined, 401); await admin('/login', 'POST', { email: 'admin@school.local', password: 'Demo@SonTay2026!' }); await admin('/bootstrap', 'GET', undefined, 403); await admin('/password', 'POST', { current: 'Demo@SonTay2026!', password: 'Admin@New2026!' }); data = (await admin('/bootstrap')).data; assert.equal(data.campuses.length, 3); year = data.years[0].id; ph1 = data.teachers[0].campusId; ph2 = data.campuses.find(c => c.id !== ph1).id; classId = data.classes[0].id; teacherId = data.users.find(u => u.role === 'TEACHER').id; await teacher('/login', 'POST', { email: 'teacher@school.local', password: 'Demo@SonTay2026!' }); await teacher('/password', 'POST', { current: 'Demo@SonTay2026!', password: 'Teacher@New2026!' }); });
    await test('CRUD học sinh, lịch sử lớp, khóa dữ liệu trùng, giới hạn phân hiệu', async () => { const b = { name: 'Học sinh kiểm thử', code: 'TEST001', yearId: year, campusId: ph1, classId, membership: 'Đội viên', guardian: 'Phụ huynh thử', phone: '0900000000' }; student = await admin('/records/students', 'POST', b, 201); await admin('/records/students', 'POST', b, 409); assert.equal((await admin('/records/enrollments')).length, 1); assert.equal((await teacher('/records/students')).length, 1); await teacher('/records/students', 'POST', { ...b, code: 'OTHER', campusId: ph2 }, 403); await teacher('/accounts', 'GET', undefined, 403); await admin('/records/classes/' + classId, 'DELETE', undefined, 409); const other = await admin('/records/classes', 'POST', { name: '7B', yearId: year, campusId: ph2, grade: '7' }, 201); await admin('/records/students/' + student.id, 'PUT', { ...b, classId: other.id, campusId: ph2 }); assert.equal((await teacher('/records/students')).length, 0); const h = await admin('/records/enrollments'); assert.equal(h.length, 2); assert.equal(h.filter(x => !x.endDate).length, 1); await teacher('/records/students/' + student.id, 'PUT', b, 403); });
    await test('Ban giám hiệu chỉ xem và không đọc số điện thoại phụ huynh', async () => { await admin('/accounts', 'POST', { email: 'manager@school.local', name: 'BGH thử', role: 'MANAGER', password: 'Manager@Demo2026!' }); await manager('/login', 'POST', { email: 'manager@school.local', password: 'Manager@Demo2026!' }); await manager('/password', 'POST', { current: 'Manager@Demo2026!', password: 'Manager@New2026!' }); const r = (await manager('/records/students'))[0]; assert.equal(r.phone, undefined); assert.equal(r.guardian, undefined); await manager('/records/campuses', 'POST', { name: 'X', code: 'X' }, 403); });
    await test('Giao việc, thông báo, minh chứng riêng tư, gửi duyệt và yêu cầu bổ sung', async () => { task = await admin('/records/tasks', 'POST', { name: 'Nhiệm vụ test', yearId: year, campusId: ph1, classId, assigneeId: teacherId, startDate: '2026-12-01', dueDate: '2026-12-03', priority: 'Cao' }, 201); assert.ok((await teacher('/notifications')).some(n => n.task_id === task.id)); await teacher('/task-action/' + task.id, 'POST', { action: 'approve' }, 400); await teacher('/task-action/' + task.id, 'POST', { action: 'start' }); const file = await teacher('/files?kind=tasks&id=' + task.id + '&name=test.png', 'POST', Uint8Array.from([137, 80, 78, 71, 13, 10, 26, 10]), 201); aid = file.id; assert.equal((await teacher('/files/' + aid)).length, 8); await admin('/accounts', 'POST', { email: 'campus@school.local', name: 'PH khác', role: 'CAMPUS', campusId: ph2, password: 'Campus@Demo2026!' }); await campus('/login', 'POST', { email: 'campus@school.local', password: 'Campus@Demo2026!' }); await campus('/password', 'POST', { current: 'Campus@Demo2026!', password: 'Campus@New2026!' }); await campus('/files/' + aid, 'GET', undefined, 404); assert.ok(!(await campus('/records/tasks')).some(t => t.id === task.id)); await teacher('/task-action/' + task.id, 'POST', { action: 'submit', result: 'Đã thực hiện' }); await admin('/task-action/' + task.id, 'POST', { action: 'return', review: 'Bổ sung' }); await teacher('/task-action/' + task.id, 'POST', { action: 'submit', result: 'Đã bổ sung' }); const t = await admin('/task-action/' + task.id, 'POST', { action: 'approve', review: 'Đạt' }); assert.equal(t.status, 'Hoàn thành'); assert.ok((await admin('/audit')).some(a => a.action === 'approve')); });
    await test('Nhập dữ liệu từng dòng, lỗi dữ liệu không hợp lệ', async () => { const res = await admin('/import/teachers', 'POST', { rows: [{ name: 'GV nhập thử', campusId: ph1, status: 'Đang công tác' }, { name: 'Lỗi', campusId: 'bad', status: 'Đang công tác' }] }); assert.equal(res.added, 1); assert.equal(res.errors.length, 1); });
    await test('Thi đua giới hạn điểm, tính tổng tự động', async () => { const b = { yearId: year, campusId: ph1, classId, date: '2026-12-09', week: 14, scoreHygiene: 25, scoreDiscipline: 24, scoreAttendance: 23, scoreActivities: 22 }; const r = await admin('/records/competitions', 'POST', b, 201); assert.equal(r.total, 94); await admin('/records/competitions', 'POST', b, 409); await admin('/records/competitions', 'POST', { ...b, week: 15, scoreHygiene: 26 }, 400); });
}
finally {
    server.kill();
    await once(server, 'exit').catch(() => { });
    await rm(dir, { recursive: true, force: true });
}
