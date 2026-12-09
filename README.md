# Quản lý công tác Đội – Sơn Tây Hạ

Bản MVP mở rộng (v1.0) cho Trường PTDTBT TH & THCS Sơn Tây Hạ. React + Vite (JavaScript/JSX), Node.js HTTP API, SQLite mặc định, tùy chọn PostgreSQL/Neon. Giao diện tiếng Việt, bố cục responsive cho desktop, tablet và điện thoại. Không cần tài khoản cloud để thử bằng dữ liệu mẫu.

## 1. Chạy trên Windows

Yêu cầu: Node.js **22.13 trở lên trong dòng 22 LTS** (hoặc phiên bản mới hơn có `node:sqlite`), npm, mạng Internet để tải các package lần đầu. Giải nén ZIP, mở thư mục chứa `package.json` bằng VS Code, mở Terminal (PowerShell):

```powershell
node -v
npm -v
Copy-Item .env.example .env
npm install
npm run dev
```

Mở **http://localhost:5173**. API chạy tại cổng 3001. Nếu PowerShell chặn npm.ps1, dùng `npm.cmd install` và `npm.cmd run dev` hoặc chọn Command Prompt. Không chạy hai phiên backend trên cùng cổng. Giữ terminal mở trong khi dùng app. `npm install` sẽ sinh package-lock.json; commit lockfile vào Git sau khi đã cài và xác minh build.

### Tài khoản demo

| Vai trò | Email | Mật khẩu tạm |
|---|---|---|
| Tổng phụ trách Đội | admin@school.local | Demo@SonTay2026! |
| Giáo viên chủ nhiệm | teacher@school.local | Demo@SonTay2026! |

Bắt buộc đổi mật khẩu ở lần đăng nhập đầu (12 ký tự trở lên). Tạo thêm tài khoản Ban giám hiệu, phụ trách phân hiệu và thành viên tại **Tài khoản**. Không có hồ sơ học sinh thật trong dữ liệu mẫu. Dữ liệu thử được tạo khi DB chưa có người dùng; mật khẩu demo chỉ có tác dụng lúc đó. Nếu muốn thử lại từ đầu: dừng server, đổi tên thư mục `data` thành `data-backup-...`, rồi khởi động lại (giữ bản sao; tuyệt đối không làm thao tác này với dữ liệu thật mà chưa sao lưu).

## 2. Xem trên điện thoại

Máy tính và điện thoại cùng mạng Wi-Fi đáng tin cậy. Chạy:

```powershell
npm run dev:lan
ipconfig
```

Vite sẽ in địa chỉ `Network`. Trên điện thoại mở `http://<IPv4-máy-tính>:5173` (ví dụ `http://192.168.1.10:5173`). Nếu không vào được, kiểm tra Windows Firewall, cho phép Node/Vite trong mạng Private; không mở cổng ra Internet. Đây là kết nối HTTP chỉ dành cho dữ liệu giả lập. Chế độ production phải dùng HTTPS. PWA service worker chỉ chạy trên HTTPS hoặc localhost, không chạy trên HTTP địa chỉ LAN.

## 3. Build production trên máy cá nhân

```powershell
npm run build
npm start
```

Mở http://localhost:3001. Node phục vụ cả frontend đã build và API trên cùng origin. PWA được đăng ký trong bản build. Có sẵn Dockerfile (chưa thử build trong môi trường bàn giao).

## 4. Dùng Neon PostgreSQL (tùy chọn)

1. Tạo database/branch riêng cho dự án trong Neon. Sao chép connection string của database mới, gồm SSL nếu Neon cung cấp.
2. Sửa `.env` (không commit `.env`, không chia sẻ connection string):

```dotenv
DATABASE_URL=postgresql://USER:PASSWORD@HOST/DB?sslmode=require
DEMO_MODE=false
ADMIN_EMAIL=admin@school.local
ADMIN_PASSWORD=ThayBangMatKhauManhRieng
```

3. Khởi động lại backend. Server tự tạo các bảng khi chưa có và tạo tài khoản quản trị/năm học/3 phân hiệu tạm. Neon **không** tự nhận dữ liệu đang có trong SQLite; cần quy trình migration/import riêng nếu đã nhập liệu. Nếu DB đã có tài khoản thì seed không chạy lại. Tệp minh chứng vẫn nằm trên máy chạy server, không nằm trong Neon.

Đề xuất triển khai một dịch vụ Node duy nhất (ví dụ máy chủ có reverse proxy HTTPS, hoặc nền tảng hỗ trợ volume bền vững) cùng Neon hoặc SQLite trên volume bền vững. Đặt `DEMO_MODE=false`, `COOKIE_SECURE=true`, `HOST=0.0.0.0`, `DATA_DIR` trỏ volume được sao lưu. Dùng mật khẩu mạnh riêng và khóa quyền truy cập hệ thống. Không triển khai demo công khai.

## 5. Cách sử dụng

1. Đăng nhập admin và đổi mật khẩu. Cập nhật tên thật của 3 phân hiệu và năm học.
2. Tạo giáo viên, lớp (liên kết GVCN), học sinh. Có nhập Excel cho giáo viên/học sinh; file `.xlsx` có tiêu đề theo mẫu tải CSV hoặc tên trường. Dữ liệu lỗi được báo theo dòng. Tên lớp trùng giữa phân hiệu/năm học nên dùng ID để tránh nhập nhầm. Các ngày định dạng yyyy-mm-dd hoặc kiểu Date của Excel.
3. Tạo tài khoản giáo viên, chọn đúng hồ sơ và phân hiệu. Tạo kế hoạch theo ngày/tuần/tháng/học kỳ/năm; tạo mỗi phân hiệu một kế hoạch nếu triển khai toàn trường.
4. Giao công việc cho tài khoản thực hiện, hạn hoàn thành và mức ưu tiên. Người thực hiện mở chi tiết, bắt đầu, đính kèm minh chứng và gửi kết quả. Admin hoặc phụ trách phân hiệu có quyền duyệt/trả lại; hoàn thành khi được duyệt. Quá hạn tính theo ngày Việt Nam.
5. Nhập hoạt động Đội, xã hội, thi đua (4 tiêu chí, mỗi tiêu chí tối đa 25 điểm – đây là mẫu đề xuất), khen thưởng, nhắc nhở và văn bản. Không công khai danh sách vi phạm học sinh.
6. Xem báo cáo, lọc năm học/phân hiệu và khoảng thời gian; xuất XLSX/CSV hoặc dùng nút In/Lưu PDF của trình duyệt. Nhật ký ghi nhận thao tác; thông báo trong app kiểm tra khoảng mỗi phút, không phải push khi đã đóng web.

## 6. Cấu trúc dự án

```text
apps/web/            React, Vite, CSS responsive, PWA
  src/main.jsx       UI, trang, form, workflow
  src/api.js         Fetch API và download
  src/style.css      Layout, mobile, print
  public/            Manifest, service worker, biểu tượng
apps/server/         Node.js HTTP API
  index.mjs          Routes và nghiệp vụ
  db.mjs             SQLite/PG adapter và schema
  auth.mjs           Scrypt, cookie session, xác thực
  policy.mjs         Phân quyền và kiểm tra dữ liệu
  seed.mjs           Dữ liệu khởi tạo
shared/config.mjs    Danh mục, field schema, vai trò
scripts/dev.mjs      Khởi động web/API
 tests/api.test.mjs   Kiểm thử tích hợp backend
 docs/                Roadmap, ERD, hướng dẫn nghiệm thu
```

## 7. Kiểm thử và giới hạn bàn giao

```powershell
npm test
```

Tại môi trường tạo gói: **6/6 nhóm kiểm thử API chạy đạt trên SQLite**, kiểm tra cú pháp các module JS và JSX cũng đạt. Không có Internet để cài React/Vite, pg, ExcelJS, nên **chưa chạy npm install/build, chưa thử end-to-end trên trình duyệt, chưa đo layout trên thiết bị thật, chưa kiểm chứng Neon và đường dẫn đọc/ghi XLSX**. Không khẳng định toàn bộ 14 phase đã nghiệm thu production. Chức năng PDF dùng in trình duyệt, không dùng Puppeteer. Giao diện dùng CSS riêng thay cho Tailwind/shadcn; API dùng Node HTTP và SQL adapter thay cho Express/Prisma; JavaScript/JSX thay cho TypeScript; phiên đăng nhập dùng cookie HTTP-only thay JWT; lưu file cục bộ thay R2. Các lựa chọn này giảm phụ thuộc và cho phép test backend ngay. Thông báo dùng polling; chưa có Socket.IO.

**Offline**: service worker chỉ cache app shell/static asset, không cache API và hồ sơ trẻ em. Trong tab đang mở, có thể xem dữ liệu đã tải; form đang nhập giữ trong bộ nhớ, cần bấm lưu lại khi có mạng. Chưa có hàng đợi đồng bộ offline bền vững. Không lưu dữ liệu nhạy cảm vào localStorage/IndexedDB. Chưa có push notification khi đóng trình duyệt.

**Báo cáo lịch sử**: khi đổi lớp có ghi lịch sử phân lớp, nhưng dashboard/hồ sơ học sinh tính theo hồ sơ hiện hành, chưa tái dựng đầy đủ số liệu tại một thời điểm quá khứ. Cần bổ sung snapshot năm học trước nếu dùng báo cáo lịch sử chính thức. Cần xác nhận tiêu chí thi đua, tên phân hiệu và phân quyền thực tế. Kiến trúc records dùng JSON + kiểm tra tham chiếu ở API, chưa có toàn bộ ràng buộc FK riêng cho từng danh mục và chưa có transaction đa bản ghi hoàn chỉnh; phù hợp thử nghiệm quy mô nhỏ, cần củng cố trước production nhiều người ghi đồng thời.

**An toàn dữ liệu trẻ em**: không đưa dữ liệu thật lên demo. Trước khi triển khai, phải có phê duyệt của nhà trường, kiểm tra đầy đủ quyền theo vai trò, HTTPS, quy trình lưu/xóa và giới hạn thu thập dữ liệu, quét tệp tải lên, kiểm thử tải, kiểm toán bảo mật. Sao lưu DB và thư mục `data/files` có mã hóa và giới hạn truy cập; kiểm thử phục hồi. SQLite: dừng server rồi sao lưu cả thư mục `data` (gồm DB/WAL và file). Neon: sao lưu DB theo công cụ Neon/pg_dump và sao lưu riêng thư mục file; cần kế hoạch phục hồi đồng bộ. Không sử dụng cloud drive công khai cho minh chứng.

Xem `docs/PHASES.md` và `docs/ARCHITECTURE.md` để biết phạm vi và checklist nghiệm thu.
