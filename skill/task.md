# Theo dõi nhiệm vụ HuanLuong Smart Workshop

Nguồn yêu cầu: tài liệu “Frontend Master Engineering Prompt” người dùng đính kèm. File này ban đầu rỗng. Trạng thái phản ánh mã và kiểm tra thực tế, không đồng nghĩa toàn bộ nghiệp vụ đã chạy.

Ký hiệu: ✅ hoàn tất trong phạm vi ghi rõ · 🟡 đang làm / một phần · ⬜ chưa làm · ⛔ phụ thuộc thông tin hoặc backend.

## Phase 0 — Kiểm kê và chuẩn bị: 🟡
- ✅ Kiểm tra cấu trúc, route, client API, các module và dependency hiện có; ghi nhận giới hạn hợp đồng backend.
- ✅ Chạy build ban đầu, xác định và sửa hai lỗi TypeScript; chạy lại production build.
- ✅ Tạo checkpoint `.ai/`, `AGENTS.md` và bảng trạng thái này.
- ✅ Khám phá danh sách skill được cung cấp; áp dụng skill Sites cho quy trình phát triển local. Chưa tạo skill riêng vì chưa xác định nhu cầu tái sử dụng cụ thể.
- 🟡 Đã đối chiếu mã backend cùng cấp và ghi contract; backend chưa chạy, chưa kiểm thử luồng tích hợp.
- 🟡 Đã xem trang chủ desktop; chưa kiểm tra đầy đủ các viewport. Người dùng yêu cầu không tiếp tục tự kiểm tra trên web.

## Phase 1 — Kiến trúc và design system: 🟡
- ✅ Tách bundle theo route; giới hạn gửi token ở các endpoint public và đăng nhập.
- 🟡 Vue Router, Pinia và TypeScript đã có; module nghiệp vụ hiện vẫn dựa vào trang CRUD chung.
- 🟡 Đã bổ sung token màu cơ bản, shell điều hướng responsive và phong cách chung; shared components, layout chuyên biệt và theme management chưa hoàn thành.

## Phase 2 — Website showroom: 🟡
- 🟡 Đã thiết kế lại trang chủ với hero, điều hướng di động, sản phẩm, công trình, quy trình, liên hệ và trạng thái tải/lỗi riêng; logo, ảnh hero, ảnh công trình và mẫu đã dùng tệp do chủ xưởng cung cấp; các ảnh Pexels khác được ghi chú tham khảo. Các luồng API chưa xác minh với backend.
- 🟡 Catalog và chi tiết sản phẩm: có nhóm cửa thủy lực, vân gỗ, trần/tấm ốp, phụ kiện; tìm kiếm, lọc, sắp xếp, phân trang client và ảnh thu nhỏ. Nhóm lọc theo tên/mô tả sản phẩm đã công khai; chưa xác minh browser/backend. Project detail, vật liệu, motion nâng cao và SEO đầy đủ chưa làm.

## Phase 3 — Workshop core: 🟡
- 🟡 Đã nâng cấp giao diện CRUD tổng quát, nhãn tiếng Việt, phản hồi lưu/lỗi và cảnh báo thay đổi chưa lưu; hỗ trợ đăng nhập và upload theo API hiện có. Chưa xác minh với backend hoặc browser.
- 🟡 Form sản phẩm có chọn/sắp xếp ảnh và công khai; form đo đạc theo mm; form chấm công theo buổi. Chưa xác minh runtime/backend; dashboard, hai chế độ và workflow nhân công còn thiếu.

## Phase 4 — Design Studio: 🟡
- 🟡 Phác thảo cửa tham số SVG 2D và Three.js 3D cùng hình học đã kiểm tra; kích thước chỉ dùng xem trước, không phải bản vẽ gia công. Có kiểm thử hình học, chưa xác minh WebGL/browser.
- 🟡 Cửa có mô hình hình học khung chia cánh; cửa cuốn, trần, lan can, hàng rào, chi tiết kết cấu và công cụ dùng chung chưa hoàn thành.

## Phase 5 — Vận hành: 🟡
- 🟡 CRUD tổng quát, tính giá và sơ đồ cắt theo contract backend đã đọc; chưa xác minh kết quả runtime.
- ⬜ BOM, tối ưu cắt trực quan, báo giá, kho, mua hàng, CRM và dự án theo quy trình chuyên biệt.

## Phase 6 — Lương và tài chính: 🟡
- 🟡 Các trường CRUD tổng quát cho chấm công, lương và thu chi đã có; chưa xác minh nghiệp vụ.
- ⬜ Tổng hợp, tính lương, thanh toán, công nợ và phân tích.

## Phase 7 — Chất lượng production: ⬜
- 🟡 Có unit test cho tính diện tích và kiểm tra đầu vào; tài liệu vận hành và hỗ trợ `VITE_API_BASE_URL`. Browser, kiểm thử luồng, accessibility, performance, SEO, PWA thực, security review và deployment readiness chưa hoàn thành.

Chi tiết và bước tiếp theo: `.ai/STATUS.md`, `.ai/FEATURE_MATRIX.md`, `.ai/TEST_STATUS.md`, `.ai/HANDOFF.md`.
