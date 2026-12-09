# Roadmap & trạng thái bàn giao

| Phase | Phạm vi hiện có | Còn phải xác minh / hoàn thiện |
|---|---|---|
| 01 Setup | npm workspaces, React/Vite, Node, SQLite/Neon adapter, env | npm install/build và Neon thực tế |
| 02 Auth | 5 vai trò, cookie HTTP-only, hash scrypt, đổi mật khẩu lần đầu, khóa tài khoản | HTTPS, kiểm thử bảo mật đầy đủ |
| 03 School | Năm học, 3 phân hiệu, lớp, liên kết GVCN | Xác nhận danh mục thật |
| 04 Student/Teacher | CRUD, nhập Excel, kiểm tra mã trùng, tự ghi lịch sử lớp | Chạy thử ExcelJS và quy trình chuyển năm |
| 05 Team | Thành viên, Chi đội/Sao, vai trò | Cơ cấu thực tế của trường |
| 06 Planning | Ngày/tuần/tháng/học kỳ/năm, chủ điểm, thời hạn | Kế hoạch nhiều phân hiệu tạo từng bản ghi |
| 07 Tasks | Giao việc, bắt đầu, gửi duyệt, duyệt/trả lại, nhắc hạn | Kiểm thử đa người dùng đồng thời |
| 08 Activities | Hoạt động Đội/xã hội, số tham gia, tiền/hiện vật, minh chứng | Xác nhận trường nghiệp vụ |
| 09 Competition | 4 tiêu chí mẫu, tính tổng, thi đua tập thể, khen thưởng/nhắc nhở | Quy chế thi đua chính thức |
| 10 Files | Upload/download riêng tư, 20MB, văn bản, kiểm tra quyền | Quét malware, lưu trữ bền vững |
| 11 Notifications | Hộp thông báo, nhắc hạn, duyệt, polling | Push/email khi đóng app chưa có |
| 12 Reports | Dashboard, lọc, XLSX/CSV, in PDF, xếp hạng | Xác minh Excel/PDF, snapshot báo cáo lịch sử |
| 13 PWA | Manifest, service worker, layout responsive, giữ form trong tab mất mạng | Chưa đồng bộ offline bền vững; kiểm thử trình duyệt/điện thoại |
| 14 Testing/deploy | 6 nhóm test API đạt, env, Dockerfile, hướng dẫn | E2E, CI, build, bảo mật, tải và triển khai thật |

## Checklist nghiệm thu trên máy người dùng

- [ ] npm install và npm run build không lỗi.
- [ ] Test đăng nhập/đổi mật khẩu/logout với từng vai trò; thao tác không hợp lệ bị từ chối ở API, kể cả khi gọi trực tiếp.
- [ ] Tạo 2 phân hiệu, 2 lớp, GVCN và học sinh giả lập; kiểm tra giáo viên không xem được hồ sơ lớp khác.
- [ ] Nhập XLSX có ngày sinh, mã có số 0 đầu, tên lớp trùng; dòng lỗi có thông báo; thử xuất XLSX và mở lại trong Excel.
- [ ] Giao việc, chuyển trạng thái, trả lại, gửi lại, duyệt, nhắc hạn; kiểm tra thông báo và nhật ký.
- [ ] Upload tệp được phép, thử tải tệp bằng tài khoản không có quyền, thử giới hạn dung lượng.
- [ ] Kiểm tra dashboard, lọc, báo cáo, XLSX và in PDF A4.
- [ ] Kiểm tra ở 320/360/390/430/768/1024/1440 px; bảng chuyển thành thẻ trên mobile, menu và modal hoạt động, không cuộn ngang toàn trang.
- [ ] Test trên iOS Safari, Android Chrome, desktop Chrome/Edge; mất mạng và kết nối lại; cài PWA trên HTTPS/localhost nếu được hỗ trợ.
- [ ] Sao lưu và phục hồi DB + file ở môi trường thử nghiệm; kiểm tra truy cập sau phục hồi.
- [ ] Triển khai với HTTPS, DEMO_MODE=false, COOKIE_SECURE=true, mật khẩu quản trị riêng, volume lưu trữ. Không sử dụng dữ liệu thật trước khi được phép và hoàn thành nghiệm thu.
