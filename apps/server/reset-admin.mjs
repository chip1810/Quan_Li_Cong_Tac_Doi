
import { get, run, close } from './db.mjs';
import { hashPassword, strong } from './auth.mjs';

async function resetAdmin() {
    const email = (
        process.env.ADMIN_EMAIL || 'admin@school.local'
    ).trim().toLowerCase();

    const password = process.env.ADMIN_PASSWORD;

    if (!strong(password)) {
        throw new Error(
            'Mật khẩu phải có từ 12 đến 128 ký tự.'
        );
    }

    const user = await get(
        'SELECT * FROM users WHERE email=? AND role=?',
        [email, 'ADMIN']
    );

    if (!user) {
        throw new Error('Không tìm thấy tài khoản Admin.');
    }

    await run(
        'UPDATE users SET password=?, must_change=1 WHERE id=?',
        [hashPassword(password), user.id]
    );

    await run(
        'DELETE FROM sessions WHERE user_id=?',
        [user.id]
    );

    console.log('================================');
    console.log('Đặt lại mật khẩu thành công!');
    console.log('Email:', email);
    console.log('================================');
}

try {
    await resetAdmin();
} catch (error) {
    console.error(error.message);
    process.exitCode = 1;
} finally {
    await close();
}
