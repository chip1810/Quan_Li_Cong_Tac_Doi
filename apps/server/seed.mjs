import { get, run } from './db.mjs';
import { hashPassword, now, id, strong } from './auth.mjs';
export async function seed() {
    if (await get('SELECT id FROM users LIMIT 1'))
        return;
    const demo = process.env.DEMO_MODE !== 'false' && !process.env.DATABASE_URL;
    const pass = process.env.ADMIN_PASSWORD || (demo ? 'Demo@SonTay2026!' : '');
    if (!strong(pass))
        throw Error('ADMIN_PASSWORD must contain 12–128 characters for initial setup.');
    const admin = id();
    await run('INSERT INTO users VALUES (?,?,?,?,?,?,?,?,?)', [admin, (process.env.ADMIN_EMAIL || 'admin@school.local').toLowerCase(), 'Tổng phụ trách Đội', hashPassword(pass), 'ADMIN', null, null, 1, 1]);
    const add = async (kind, data) => { const key = id(); await run('INSERT INTO records VALUES (?,?,?,?,?,?)', [key, kind, JSON.stringify(data), admin, now(), now()]); return key; };
    const year = await add('years', { name: '2026–2027', startDate: '2026-09-01', endDate: '2027-05-31' });
    const camps = [];
    for (let i = 1; i <= 3; i++)
        camps.push(await add('campuses', { name: 'Phân hiệu ' + i, code: 'PH0' + i, address: '', description: 'Tên tạm – cập nhật theo thực tế' }));
    if (!demo)
        return;
    const teacher = await add('teachers', { name: 'Giáo viên minh họa', campusId: camps[0], email: 'teacher@school.local', status: 'Đang công tác' });
    const classId = await add('classes', { name: '6A (mẫu)', yearId: year, campusId: camps[0], grade: '6', teacherId: teacher });
    const uid = id();
    await run('INSERT INTO users VALUES (?,?,?,?,?,?,?,?,?)', [uid, 'teacher@school.local', 'Giáo viên minh họa', hashPassword(pass), 'TEACHER', camps[0], teacher, 1, 1]);
    const plan = await add('plans', { name: 'Sinh hoạt Liên đội (mẫu)', yearId: year, campusId: camps[0], period: 'Tuần', startDate: '2026-12-07', endDate: '2026-12-13', status: 'Đang thực hiện' });
    await add('tasks', { name: 'Chuẩn bị sinh hoạt dưới cờ (mẫu)', yearId: year, campusId: camps[0], classId, planId: plan, assigneeId: uid, startDate: '2026-12-07', dueDate: '2026-12-13', priority: 'Bình thường', description: 'Cập nhật kết quả và minh chứng sau khi thực hiện.', status: 'Chưa thực hiện' });
}
