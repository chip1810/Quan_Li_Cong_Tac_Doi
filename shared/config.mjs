export const roles = { ADMIN: 'Tổng phụ trách Đội', MANAGER: 'Ban Giám hiệu', CAMPUS: 'Phụ trách phân hiệu', TEACHER: 'Giáo viên chủ nhiệm', MEMBER: 'Thành viên phụ trách' };
const f = (key, label, type = 'text', required = false, extra = {}) => ({ key, label, type, required, ...extra });
const ref = (key, label, resource, required = true) => f(key, label, 'ref', required, { resource });
const opt = (key, label, options, required = true) => f(key, label, 'select', required, { options });
const year = () => ref('yearId', 'Năm học', 'years');
const campus = () => ref('campusId', 'Phân hiệu', 'campuses');
const cls = (required = true) => ref('classId', 'Lớp học', 'classes', required);
const title = (label = 'Tên') => f('name', label, 'text', true);
const desc = (label = 'Nội dung') => f('description', label, 'textarea');
const date = (key, label, required = true) => f(key, label, 'date', required);
export const taskStatuses = ['Chưa thực hiện', 'Đang thực hiện', 'Chờ duyệt', 'Hoàn thành', 'Yêu cầu bổ sung'];
export const resources = {
    years: { label: 'Năm học', icon: '◷', group: 'Danh mục', fields: [title('Tên năm học'), date('startDate', 'Ngày bắt đầu'), date('endDate', 'Ngày kết thúc')] },
    campuses: { label: 'Phân hiệu', icon: '⌂', group: 'Danh mục', fields: [title('Tên phân hiệu'), f('code', 'Mã phân hiệu', 'text', true), f('address', 'Địa chỉ'), desc('Ghi chú')] },
    classes: { label: 'Lớp học', icon: '▦', group: 'Danh mục', fields: [title('Tên lớp'), year(), campus(), opt('grade', 'Khối', ['1', '2', '3', '4', '5', '6', '7', '8', '9']), ref('teacherId', 'GVCN', 'teachers', false), f('teamName', 'Chi đội / Sao nhi đồng')] },
    teachers: { label: 'Giáo viên', icon: '♙', group: 'Danh mục', fields: [title('Họ và tên'), campus(), f('email', 'Email', 'email'), f('phone', 'Điện thoại'), f('position', 'Chức vụ'), opt('status', 'Trạng thái', ['Đang công tác', 'Ngừng công tác'])] },
    students: { label: 'Học sinh', icon: '♧', group: 'Danh mục', fields: [title('Họ và tên'), f('code', 'Mã học sinh', 'text', true), date('birthDate', 'Ngày sinh', false), opt('gender', 'Giới tính', ['Nam', 'Nữ', 'Khác'], false), f('ethnicity', 'Dân tộc'), f('guardian', 'Phụ huynh'), f('phone', 'Điện thoại phụ huynh'), year(), campus(), cls(), opt('membership', 'Đối tượng', ['Nhi đồng', 'Đội viên', 'Chưa kết nạp']), desc('Ghi chú')] },
    enrollments: { label: 'Lịch sử lớp', icon: '↻', group: 'Danh mục', fields: [ref('studentId', 'Học sinh', 'students'), year(), campus(), cls(), date('startDate', 'Ngày vào lớp'), date('endDate', 'Ngày rời lớp', false)] },
    members: { label: 'Thành viên Đội', icon: '⚑', group: 'Danh mục', fields: [title('Họ tên / Tổ phụ trách'), year(), campus(), cls(false), ref('studentId', 'Học sinh', 'students', false), ref('teacherId', 'Giáo viên', 'teachers', false), opt('position', 'Vai trò', ['Ban chỉ huy Liên đội', 'Ban chỉ huy Chi đội', 'Đội cờ đỏ', 'Phụ trách Đội', 'Bí thư Chi đoàn', 'Khác']), desc('Nhiệm vụ')] },
    plans: { label: 'Kế hoạch', icon: '▤', group: 'Điều hành', fields: [title('Tên kế hoạch'), year(), campus(), opt('period', 'Loại kế hoạch', ['Ngày', 'Tuần', 'Tháng', 'Học kỳ', 'Năm']), date('startDate', 'Bắt đầu'), date('endDate', 'Kết thúc'), f('theme', 'Chủ điểm'), ref('teacherId', 'Người phụ trách', 'teachers', false), desc(), opt('status', 'Trạng thái', ['Dự kiến', 'Đang thực hiện', 'Hoàn thành'])] },
    tasks: { label: 'Công việc', icon: '✓', group: 'Điều hành', fields: [title('Tên nhiệm vụ'), year(), campus(), cls(false), ref('planId', 'Kế hoạch', 'plans', false), ref('assigneeId', 'Người thực hiện', 'users'), date('startDate', 'Ngày giao'), date('dueDate', 'Hạn hoàn thành'), opt('priority', 'Ưu tiên', ['Bình thường', 'Cao', 'Khẩn']), desc('Yêu cầu'), f('result', 'Kết quả', 'textarea'), f('review', 'Nhận xét duyệt', 'textarea')] },
    activities: { label: 'Hoạt động Đội', icon: '⚑', group: 'Hoạt động', fields: [title('Tên hoạt động'), year(), campus(), cls(false), date('date', 'Ngày tổ chức'), f('place', 'Địa điểm'), ref('teacherId', 'Phụ trách', 'teachers', false), f('studentCount', 'Số học sinh', 'number'), f('teacherCount', 'Số giáo viên', 'number'), f('cost', 'Thực chi (VNĐ)', 'number'), desc('Kết quả')] },
    social: { label: 'Hoạt động xã hội', icon: '♡', group: 'Hoạt động', fields: [title('Tên hoạt động'), year(), campus(), cls(false), date('date', 'Ngày tổ chức'), f('place', 'Địa điểm'), f('partner', 'Đơn vị phối hợp'), f('studentCount', 'Số học sinh', 'number'), f('teacherCount', 'Số giáo viên', 'number'), f('amount', 'Tiền vận động (VNĐ)', 'number'), f('goods', 'Hiện vật'), f('beneficiaries', 'Đối tượng hỗ trợ'), desc('Kết quả')] },
    competitions: { label: 'Thi đua', icon: '★', group: 'Hoạt động', fields: [year(), campus(), cls(), date('date', 'Ngày chấm'), f('week', 'Tuần', 'number', true, { min: 1, max: 53 }), ...['Hygiene', 'Discipline', 'Attendance', 'Activities'].map((k, i) => f('score' + k, ['Vệ sinh', 'Nề nếp', 'Chuyên cần', 'Phong trào'][i], 'number', true, { max: 25 })), desc('Nhận xét')] },
    rewards: { label: 'Khen thưởng', icon: '♛', group: 'Hoạt động', fields: [title('Tên thành tích'), year(), campus(), cls(false), ref('studentId', 'Học sinh', 'students', false), ref('teacherId', 'Giáo viên', 'teachers', false), date('date', 'Ngày khen'), opt('level', 'Cấp', ['Trường', 'Xã', 'Tỉnh', 'Khác']), desc()] },
    violations: { label: 'Nhắc nhở', icon: '!', group: 'Hoạt động', fields: [title('Nội dung ghi nhận'), year(), campus(), cls(), ref('studentId', 'Học sinh', 'students'), date('date', 'Ngày ghi nhận'), desc('Biện pháp giáo dục'), f('result', 'Kết quả khắc phục', 'textarea')] },
    documents: { label: 'Hồ sơ – văn bản', icon: '▱', group: 'Hồ sơ', fields: [title('Tên văn bản'), year(), campus(), date('date', 'Ngày ban hành'), f('code', 'Số ký hiệu'), opt('kind', 'Loại', ['Công văn', 'Kế hoạch', 'Báo cáo', 'Biên bản', 'Khác']), desc()] },
};
export const attachable = ['tasks', 'activities', 'social', 'documents', 'plans', 'rewards'];
export const sensitive = ['students', 'enrollments', 'violations', 'members', 'rewards'];
export const displayName = (r) => r?.name || r?.code || r?.id || '';
