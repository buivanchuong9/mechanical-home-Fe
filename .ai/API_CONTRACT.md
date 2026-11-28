# API contract

Đối chiếu mã tại repository cùng cấp `HuanLuong.BE/src/HuanLuong.Api` (chưa kiểm thử runtime). Base URL: `VITE_API_BASE_URL`, fallback `VITE_API_URL`, mặc định `http://localhost:5080`.

- `POST /api/auth/login`: password, trả JWT; `/api/admin/{module}` CRUD yêu cầu authorization. GET tối đa 1.000 records `{id,data,updatedAt}`.
- `GET /api/public/products` và `/api/public/projects-public`: tối đa 1.000 records, lọc `published` bằng `true`, trả các trường public được phép. `POST /api/public/inquiries`: name, phone, description bắt buộc.
- `POST /api/media`: bearer token, multipart `file`; JPEG, PNG, WebP tối đa 10.000.000 byte, trả `{url}`.
- `POST /api/tools/price`: bearer token, width/height/rate/extras decimal, quantity integer; trả `{area,total}`.
- `POST /api/tools/cut`: bearer token, stock/kerf/cuts integer mm; tối đa 1.000 đoạn, mỗi đoạn cộng kerf không vượt stock. Trả `{method,bars:[{pieces,remaining}],count}`; first-fit decreasing, không đảm bảo tối ưu toàn cục.
- `attendance`: worker, date YYYY-MM-DD, session `morning` hoặc `afternoon`, dailyRate >= 0; unique theo thợ/ngày/buổi. Không có API transaction ghi cả ngày.

Cần kiểm tra chạy thực tế, CORS, lỗi, authorization và các schema nghiệp vụ còn lại trước khi coi tích hợp là verified.
