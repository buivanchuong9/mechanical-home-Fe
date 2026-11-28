# Kiểm thử

- `npm run build`: TypeScript và Vite build thành công; chạy lại sau mỗi thay đổi.
- HTTP local của trang và ảnh hero từng trả 200; chưa xác minh tương tác hoặc responsive.
- Browser host từng báo không khả dụng. Chưa có Playwright, lint hoặc unit tests được cấu hình; chưa kiểm thử backend, accessibility hoặc Lighthouse.
- Các luồng đăng nhập, CRUD, upload và tính toán cần backend tương thích để kiểm thử tích hợp. Không coi build thành công là xác nhận chức năng.
- `npm test`: 3 kiểm thử đơn vị về kích thước, tính diện tích và dữ liệu cắt đã qua. Đây không phải kiểm thử tích hợp hoặc E2E.

- `npm test`: 6 kiểm thử đơn vị qua sau bổ sung validation đo đạc và điều kiện cắt theo contract. Backend có mã nguồn cùng cấp nhưng localhost:5080 không phản hồi; chưa kiểm thử tích hợp.
