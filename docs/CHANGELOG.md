# Thay đổi

- Thêm showroom kiến trúc với hero minh họa, nội dung API và trạng thái lỗi.
- Chia route thành bundle riêng, sửa lỗi TypeScript baseline.
- Làm mới shell quản trị và form CRUD, nhãn tiếng Việt, trạng thái tải/lỗi/thành công, bảo vệ thay đổi chưa lưu và tránh response cũ ghi đè module mới.
- Hỗ trợ `VITE_API_BASE_URL` với fallback `VITE_API_URL`; bỏ giá tham khảo mặc định không có nguồn xác minh.
- Thêm catalog và trang chi tiết dựa trên danh sách API hiện có; tìm kiếm/lọc/sắp xếp/phân trang phía client.
- Làm mới công cụ phác thảo, xác thực đầu vào, chống kết quả API cũ và thêm kiểm thử phép tính.
- Đối chiếu backend cùng cấp; thêm form sản phẩm, đo đạc và chấm công theo buổi, giới hạn upload, sơ đồ cắt theo API và kiểm thử validation.
- Tinh chỉnh trang chủ với ảnh tham khảo Pexels, typography thống nhất, bố cục giải pháp và GSAP lazy-load; nguồn ảnh tại IMAGE_CREDITS.md.
- Thêm nhóm catalogue cửa thủy lực, vân gỗ, trần/tấm ốp, cổng, lan can và phụ kiện; nhóm lọc dữ liệu công khai, không tạo record sản phẩm.
- Thêm bản xem trước cửa 2D/3D từ hình học dùng chung, kiểm tra đầu vào và kiểm thử đơn vị; không dùng cho gia công.
- Tích hợp logo, ba ảnh công trình và tám mẫu vật liệu do chủ xưởng cung cấp; các mẫu hiển thị độc lập với API sản phẩm.
