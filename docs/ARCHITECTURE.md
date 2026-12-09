# Thiết kế hệ thống

Frontend React gọi REST API same-origin. Backend Node HTTP là modular monolith nhỏ: xác thực, policy, storage adapter, routes. Mã schema form dùng chung giữa client và server, nhưng server vẫn tự kiểm tra mọi request. SQLite mặc định; PostgreSQL qua pg khi có DATABASE_URL. Mỗi danh mục là một loại `records.kind`, payload JSON được kiểm tra theo schema tại shared/config.mjs.

## ERD vật lý

```mermaid
erDiagram
 USERS ||--o{ SESSIONS : authenticates
 USERS ||--o{ NOTIFICATIONS : receives
 RECORDS ||--o{ FILES : attaches
 USERS ||--o{ AUDIT : performs
 USERS ||--o{ RECORDS : creates
```

Sessions và notifications có FK đến users, files có FK đến records; audit và created_by là tham chiếu logic. Các cột JSON được quản lý bởi API và được kiểm tra trước khi ghi. Chưa phải mô hình chuẩn hóa hoàn toàn. Khi mở rộng, nên chuyển các thực thể lõi sang bảng riêng, bổ sung FK/unique index/transaction và migration có version.

## Quan hệ nghiệp vụ

```mermaid
erDiagram
 ACADEMIC_YEAR ||--o{ CLASS : contains
 CAMPUS ||--o{ CLASS : hosts
 CAMPUS ||--o{ TEACHER : employs
 TEACHER o|--o{ CLASS : leads
 CLASS ||--o{ STUDENT : current
 STUDENT ||--o{ ENROLLMENT : history
 CLASS ||--o{ ENROLLMENT : history
 CAMPUS ||--o{ PLAN : plans
 PLAN o|--o{ TASK : defines
 USER ||--o{ TASK : assigned
 CAMPUS ||--o{ ACTIVITY : holds
 CAMPUS ||--o{ SOCIAL_ACTIVITY : holds
 CLASS ||--o{ COMPETITION : scored
 STUDENT o|--o{ REWARD : receives
 STUDENT ||--o{ VIOLATION : private_record
 TASK ||--o{ FILE : evidence
```

## API chính

| API | Mục đích |
|---|---|
| POST /api/login, /api/logout, /api/password | Xác thực và mật khẩu |
| GET /api/me, /api/bootstrap | Phiên hiện tại và dữ liệu đã lọc quyền |
| GET/POST /api/records/:kind | Đọc/tạo dữ liệu |
| PUT/DELETE /api/records/:kind/:id | Sửa/xóa |
| POST /api/task-action/:id | start, submit, approve, return |
| GET/POST /api/files?kind=...&id=... | Danh sách/upload minh chứng |
| GET/DELETE /api/files/:id | Tải/xóa minh chứng |
| GET/POST/PUT /api/accounts | Admin quản lý tài khoản |
| GET /api/notifications, POST /api/notifications/:id | Hộp thông báo |
| GET /api/audit | Admin xem nhật ký |
| POST /api/parse-excel, /api/import/:kind | Nhập Excel theo dòng |
| POST /api/excel/:kind, /api/report-excel | Xuất Excel |

## Chính sách vai trò

- ADMIN: toàn hệ thống; không tự hạ quyền/khóa tài khoản. Dữ liệu lịch sử lớp sinh tự động. Xóa bị chặn khi có tham chiếu/tệp.
- MANAGER: chỉ đọc; hồ sơ học sinh bỏ số điện thoại phụ huynh, ngày sinh, dân tộc, ghi chú. Không đọc danh mục vi phạm/lịch sử lớp chi tiết.
- CAMPUS: đọc phạm vi phân hiệu; được quản lý nghiệp vụ địa phương, không tạo tài khoản, năm học, phân hiệu, lớp hoặc hồ sơ giáo viên.
- TEACHER: lớp chủ nhiệm theo teacherId, học sinh và nghiệp vụ được phép của lớp; thực hiện nhiệm vụ cá nhân. Không duyệt nhiệm vụ.
- MEMBER: đọc dữ liệu hoạt động chung của phân hiệu và nhiệm vụ cá nhân, cập nhật trạng thái/gửi kết quả nhiệm vụ được giao; không đọc hồ sơ học sinh/vi phạm.

## Vòng đời nhiệm vụ

Chưa thực hiện -> Đang thực hiện -> Chờ duyệt -> Hoàn thành. Chờ duyệt -> Yêu cầu bổ sung -> gửi lại hoặc bắt đầu lại. Quá hạn là chỉ báo tính từ hạn thực hiện, không phải trạng thái lưu. Khi đổi người thực hiện chỉ cho phép nhiệm vụ chưa bắt đầu. Bản ghi đã hoàn thành không sửa nội dung qua route thông thường; admin có thể quản lý tệp theo quyền đã cấp.
