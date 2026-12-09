import { resources, roles, sensitive, taskStatuses } from '../../shared/config.mjs';
import { records, record, get, all } from './db.mjs';
import { publicUser } from './auth.mjs';
export const fail = (status, message) => { throw Object.assign(new Error(message), { status }); };
export const elevated = u => u.role === 'ADMIN' || u.role === 'MANAGER';
export async function context(u) { return { u, classes: (await records('classes')).filter(c => c.teacherId && c.teacherId === u.teacherId).map(c => c.id) }; }
export function canRead(c, kind, r) { const { u, classes } = c; if (u.role === 'ADMIN')
    return true; if (u.role === 'MANAGER')
    return !['violations', 'enrollments'].includes(kind); if (kind === 'years')
    return true; if (kind === 'campuses')
    return r.id === u.campusId; if (kind === 'tasks')
    return r.assigneeId === u.id || (u.role === 'CAMPUS' && r.campusId === u.campusId); if (r.campusId !== u.campusId)
    return false; if (u.role === 'CAMPUS')
    return true; if (u.role === 'MEMBER')
    return ['plans', 'activities', 'social', 'documents'].includes(kind) && !r.classId; if (kind === 'classes')
    return classes.includes(r.id); if (kind === 'teachers')
    return r.id === u.teacherId; if (sensitive.includes(kind) || kind === 'competitions')
    return classes.includes(r.classId); return !r.classId || classes.includes(r.classId); }
export function sanitize(c, kind, r) { if (kind === 'students' && c.u.role === 'MANAGER') {
    const { guardian, phone, birthDate, ethnicity, description, ...rest } = r;
    return rest;
} return r; }
export function canWrite(c, kind, r) { const { u, classes } = c; if (u.role === 'ADMIN')
    return true; if (u.role === 'MANAGER' || u.role === 'MEMBER')
    return false; if (!canRead(c, kind, r))
    return false; if (u.role === 'CAMPUS')
    return !['years', 'campuses', 'teachers', 'classes', 'enrollments'].includes(kind); return ['students', 'activities', 'social', 'rewards', 'violations', 'members'].includes(kind) && classes.includes(r.classId); }
export async function visible(c, kind) { if (kind === 'users') {
    const rows = (await all('SELECT * FROM users WHERE active=1')).map(publicUser);
    return rows.filter(r => c.u.role === 'ADMIN' || r.id === c.u.id || (c.u.role === 'CAMPUS' && r.campusId === c.u.campusId)).map(r => ({ id: r.id, name: r.name, role: r.role, campusId: r.campusId, teacherId: r.teacherId }));
} return (await records(kind)).filter(r => canRead(c, kind, r)).map(r => sanitize(c, kind, r)); }
export async function validate(c, kind, input, old) {
    const cfg = resources[kind];
    if (!Object.hasOwn(resources, kind))
        fail(404, 'Không có danh mục');
    const d = {};
    for (const f of cfg.fields) {
        let v = input[f.key];
        if (v === undefined || v === null || v === '') {
            if (f.required)
                fail(400, `Thiếu ${f.label}`);
            continue;
        }
        if (f.type === 'number') {
            v = Number(v);
            if (!Number.isFinite(v) || v < (f.min ?? 0) || v > (f.max ?? 1000000000000))
                fail(400, `${f.label} không hợp lệ`);
        }
        else {
            if (typeof v !== 'string')
                fail(400, `${f.label} không hợp lệ`);
            v = v.trim();
            if (v.length > (f.type === 'textarea' ? 12000 : 500) || (!v && f.required))
                fail(400, `${f.label} không hợp lệ`);
            if (f.type === 'date' && (!/^\d{4}-\d{2}-\d{2}$/.test(v) || Number.isNaN(Date.parse(v)) || new Date(v).toISOString().slice(0, 10) !== v))
                fail(400, `${f.label} không hợp lệ`);
            if (f.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v))
                fail(400, 'Email không hợp lệ');
            if (f.type === 'select' && !f.options.includes(v))
                fail(400, `${f.label} không hợp lệ`);
            if (f.type === 'ref') {
                const target = f.resource === 'users' ? await get('SELECT id,name,campus_id AS "campusId",active FROM users WHERE id=?', [v]) : await record(f.resource, v);
                if (!target || target.active === 0)
                    fail(400, `${f.label} không tồn tại`);
                if (f.resource !== 'users' && !canRead(c, f.resource, target))
                    fail(403, `Không có quyền chọn ${f.label}`);
                if (f.resource === 'users' && c.u.role !== 'ADMIN' && target.campusId !== c.u.campusId)
                    fail(403, 'Người thực hiện ngoài phân hiệu');
            }
        }
        d[f.key] = v;
    }
    if (d.startDate && (d.endDate || d.dueDate) && d.startDate > (d.endDate || d.dueDate))
        fail(400, 'Ngày kết thúc phải sau ngày bắt đầu');
    for (const [key, refKind] of [['classId', 'classes'], ['teacherId', 'teachers'], ['studentId', 'students'], ['planId', 'plans']])
        if (d[key]) {
            const r = await record(refKind, d[key]);
            if (d.campusId && r.campusId && d.campusId !== r.campusId)
                fail(400, 'Dữ liệu không cùng phân hiệu');
            if (d.yearId && r.yearId && d.yearId !== r.yearId)
                fail(400, 'Dữ liệu không cùng năm học');
            if (d.classId && r.classId && d.classId !== r.classId)
                fail(400, 'Học sinh không thuộc lớp đã chọn');
        }
    if (d.assigneeId) {
        const a = await get('SELECT * FROM users WHERE id=?', [d.assigneeId]);
        if (a.role !== 'ADMIN' && a.campus_id !== d.campusId)
            fail(400, 'Người thực hiện không thuộc phân hiệu');
        if (a.role === 'TEACHER' && d.classId && (await record('classes', d.classId)).teacherId !== a.teacher_id)
            fail(400, 'Giáo viên không phụ trách lớp này');
    }
    if (['campuses', 'students'].includes(kind)) {
        if ((await records(kind)).some(r => r.id !== old?.id && r.code?.toLowerCase() === d.code?.toLowerCase()))
            fail(409, 'Mã đã tồn tại');
    }
    if (kind === 'classes' && (await records(kind)).some(r => r.id !== old?.id && r.name.toLowerCase() === d.name.toLowerCase() && r.yearId === d.yearId && r.campusId === d.campusId))
        fail(409, 'Lớp đã tồn tại trong năm học');
    if (kind === 'competitions') {
        if ((await records(kind)).some(r => r.id !== old?.id && r.classId === d.classId && r.week === d.week && r.yearId === d.yearId))
            fail(409, 'Lớp đã được chấm tuần này');
        d.name = `Thi đua tuần ${d.week}`;
        d.total = d.scoreHygiene + d.scoreDiscipline + d.scoreAttendance + d.scoreActivities;
    }
    if (kind === 'tasks') {
        d.status = old?.status || taskStatuses[0];
        d.result = old?.result || '';
        d.review = old?.review || '';
        if (old?.status === 'Hoàn thành')
            fail(409, 'Nhiệm vụ đã hoàn thành');
        if (old && old.assigneeId !== d.assigneeId && old.status !== 'Chưa thực hiện')
            fail(409, 'Chỉ đổi người thực hiện khi chưa bắt đầu');
    }
    return d;
}
