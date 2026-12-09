# Sơn Tây Hạ — Frontend V3

Bản refactor dựa trên web.zip V2 do người dùng cung cấp. Đây là bản thay thế thư mục `apps/web`, không phải toàn bộ project. Không cần migration Neon; không đổi API hoặc dữ liệu.

## Cài đặt trên Windows

1. Dừng `npm run dev` (Ctrl+C).
2. Tại thư mục gốc dự án `son-tay-ha`, đổi tên `apps/web` thành `apps/web-backup-v2` (hoặc sao lưu ở vị trí ngoài project). Không ghi đè chồng file cũ.
3. Giải nén ZIP, chép thư mục `web` vào `apps/`, để có `apps/web/package.json`, `apps/web/src/main.jsx`.
4. Giữ nguyên `.env`, `apps/server` và `shared/config.mjs` của dự án.
5. Chạy từ thư mục gốc:

```powershell
npm install
npm run dev
```

Mở http://127.0.0.1:5173. Đăng nhập bằng tài khoản hiện tại trên Neon. Nếu trình duyệt còn giữ bundle cũ, Ctrl+Shift+R; với PWA đã cài, kiểm tra Service Workers trong DevTools. Không xóa dữ liệu Neon.

Kiểm tra build: `npm run build` (từ gốc). Kiểm tra API: `npm test`.
Nếu dự án root dùng workspace dạng `apps/*`, hãy lưu bản backup bên ngoài `apps/` để tránh trùng tên package.

## Kiến trúc

- `src/main.jsx`: entrypoint, React root, toast và đăng ký service worker.
- `src/App.jsx`: xác thực, đăng xuất và luồng đổi mật khẩu lần đầu.
- `src/layouts/`: AppLayout, AppSidebar, AppHeader, ContextBar, MobileNavigation, PageTransition.
- `src/features/`: trang riêng cho từng nghiệp vụ; 15 trang cấu hình CRUD có file Page riêng. Các trang vẫn dùng chung `resources/ResourcePage.jsx`, `RecordForm.jsx`, `Detail.jsx`, `Importer.jsx`, `resourceUtils.js`, `ResourceCards.jsx`, `ResourceOverview.jsx` để không nhân bản nghiệp vụ.
- `src/components/`: Button, Icon, Status, ThemeToggle, Modal, ConfirmDialog, Alert, Empty.
- `src/styles/`: base, auth, layout, dashboard, tables, dialogs, misc, responsive và redesign.css. V3 giữ CSS nền cũ đã phân nhóm, lớp redesign bổ sung các token/override mới.
- `src/api.js`: không thay đổi API client; cookie session như bản V2.

## Thay đổi UI

Sidebar navy có thể thu gọn (lưu sở thích), header breadcrumb và icon riêng; bộ lọc compact; dashboard, login, button, modal, bảng dữ liệu và empty state được thiết kế lại. Thêm card view, task board chỉ xem theo trạng thái, thống kê đơn giản tính từ dữ liệu API đang được lọc. Không tự suy đoán trạng thái hoạt động từ ngày tổ chức; chỉ đếm lịch từ hôm nay và lượt tham gia ghi nhận.

Modal dùng portal, focus trap, Escape và chuyển focus về nút mở; Motion page transition và reduced motion. CSS responsive cho mobile/tablet/desktop, menu mobile và bảng cuộn hoặc thẻ. Không thêm dependency: vẫn sử dụng các package V2.

## Kiểm tra và giới hạn

- JSX/JS transpile bằng TypeScript: đạt; kiểm tra tham chiếu tên: không phát hiện tên không khai báo.
- Nạp ESM graph của App và 15 trang CRUD bằng các dependency đã prebundle trong ZIP: đạt. Đây không phải Vite production build.
- CSS parse bằng PostCSS: đạt.
- Bộ test API V1 trên SQLite tạm: 6/6 đạt; không phải kiểm thử tích hợp frontend/Neon.
- Không truy cập được npm registry trong môi trường tạo file (EAI_AGAIN), nên chưa chạy npm install/build mới.
- Chromium chặn điều hướng (ERR_BLOCKED_BY_ADMINISTRATOR), chưa thể nghiệm thu responsive bằng trình duyệt hoặc cung cấp ảnh chụp thực tế.
- ZIP đầu vào không chứa `shared/config.mjs`; dùng bản V1 đã có để kiểm tra import. Bản bàn giao không ghi đè file shared trên máy người dùng. Nếu config đã thay đổi lớn so với V1, cần kiểm tra tương thích.
- Chưa triển khai calendar, global search toàn hệ thống, offline mutation queue hoặc Kanban drag-and-drop. Kanban chỉ xem, vẫn thao tác nghiệp vụ qua detail form cũ. Không đánh dấu toàn bộ roadmap 20 phase đã hoàn tất.

## Checklist sau khi thay thế

- `npm run build` thành công; login, logout, đổi mật khẩu và role menu.
- Tạo/sửa/xóa bản ghi bằng dữ liệu thử (không dùng dữ liệu học sinh thật); import/export; upload/download; phê duyệt nhiệm vụ.
- Desktop 1280/1440, mobile 320/375/390/430, tablet 768: kiểm tra dashboard, bảng/thẻ, modal, bộ lọc, drawer, dark mode và task board. Bảng Kanban được phép cuộn ngang trong khu vực riêng, không phải toàn trang.
- Giữ backup V2 đến khi nghiệm thu.
