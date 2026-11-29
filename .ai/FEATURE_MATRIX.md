# Feature matrix
Các trạng thái không hàm ý backend đã được xác minh.

| Tính năng | Trạng thái | Bằng chứng / giới hạn |
| --- | --- | --- |
| Showroom, album, inquiry | PARTIAL | Giao diện mới và trạng thái API tại `src/pages/Showroom.vue`; cần browser và backend |
| Điều hướng responsive | IMPLEMENTED_UNVERIFIED | `src/App.vue`; chưa kiểm tra browser/viewport |
| Login, CRUD và upload | PARTIAL | Giao diện tiếng Việt, trạng thái và cảnh báo thay đổi chưa lưu; form chung, cần browser/backend |
| Catalog và chi tiết sản phẩm | PARTIAL | Nhóm hạng mục theo từ khóa, tìm kiếm, lọc, phân trang client và gallery; cần browser/backend và dữ liệu thực |
| Thiết kế | PARTIAL | Cửa: hình học chung cho SVG/Three.js, test hình học; 3D chưa kiểm tra runtime, không phải bản vẽ gia công |
| Tính giá và cắt | PARTIAL | Có nhập liệu và gọi API; chưa xác minh engine |
| Route splitting | IMPLEMENTED_UNVERIFIED | Bundle tách theo route; chưa browser smoke test |
| PWA | SCAFFOLD_ONLY | Có manifest, chưa có service worker/offline sync |
| 3D, workflow nghiệp vụ chuyên biệt, SEO nâng cao | NOT_IMPLEMENTED | Chưa có implementation |
| Backend contracts | PARTIAL | Runtime local đã kiểm tra health, login, CRUD/public products, price/cut và CORS; projects, inquiries, upload và các module còn lại chưa kiểm thử tích hợp đầy đủ |

| Form sản phẩm, đo đạc, chấm công | PARTIAL | Có UI chuyên biệt; API/runtime chưa xác minh, chưa có offline draft hay giao dịch cả ngày |
