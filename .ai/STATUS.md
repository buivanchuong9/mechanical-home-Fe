# Status
Showroom được cập nhật theo hướng doanh nghiệp, dùng ảnh tham khảo Pexels và typography sans-serif, giữ API sản phẩm/công trình/inquiry. GSAP được lazy-load cho chuyển động showroom, hỗ trợ reduced motion và cleanup. Build và 6 unit test qua. Đã xem hero desktop trong Safari; chưa kiểm tra responsive đầy đủ, người dùng yêu cầu không tiếp tục tự chạy kiểm thử web. Các phase khác vẫn theo `skill/task.md`; backend chưa xác minh runtime.

Catalog có các nhóm cửa thủy lực, cửa/vật liệu vân gỗ, trần/tấm ốp và phụ kiện; nhóm lọc theo từ khóa trên dữ liệu sản phẩm công khai từ API, không tạo sản phẩm giả. Logo, 3 ảnh công trình và 8 ảnh mẫu do người dùng cung cấp đã được gắn vào giao diện. `npm test` 8 test và build thành công; không chạy browser theo yêu cầu.

Design Studio: bắt đầu thiết kế cửa với hình học chia cánh dùng chung cho SVG và 3D Three.js tải riêng. Ranh giới kích thước là bảo vệ số học, không phải giới hạn kỹ thuật; chưa có quy tắc gia công được phê duyệt. Chưa xác minh WebGL/browser theo yêu cầu không tự test web.

Trang chủ dùng ảnh thực `anhthat1.jpg` ở hero và hiển thị 3 ảnh công trình; catalogue hiển thị 8 mẫu thực độc lập với API. Logo dùng `logo.jpg` theo yêu cầu. Build thành công; chưa kiểm tra browser theo yêu cầu.
