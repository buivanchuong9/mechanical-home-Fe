# Huân Lượng Smart Workshop — Frontend

Frontend Vue 3, TypeScript và Vite gồm showroom, quản lý xưởng và công cụ phác thảo/tính toán. Các luồng dữ liệu cần backend tương thích; giao diện hiện chưa được xác minh với backend production.

## Chạy local

1. Dùng Node.js phiên bản phù hợp với Vite 6, chạy `npm install`.
2. Sao chép `.env.example` thành `.env`; đặt `VITE_API_BASE_URL` theo địa chỉ backend. `VITE_API_URL` cũ vẫn được hỗ trợ.
3. Chạy `npm run dev`; build bằng `npm run build`, chạy kiểm thử phép tính bằng `npm test` và xem bản build bằng `npm run preview`.

Không đưa secret vào biến `VITE_*`: chúng được đóng gói vào frontend. Backend phải tự xác thực và phân quyền.

## Cloudflare Pages

Build command: `npm run build`; output: `dist`. Đặt `VITE_API_BASE_URL` là URL HTTPS của backend và cấu hình CORS ở backend. `public/_redirects` hỗ trợ Vue Router history mode. Kiểm tra thực tế môi trường, HTTPS và API trước khi công khai.

Tiến độ: [skill/task.md](skill/task.md). Tài liệu kỹ thuật: [docs](docs/). Logo, ảnh công trình và mẫu do chủ xưởng cung cấp; một số ảnh trang trí là ảnh tham khảo Pexels, xem [nguồn ảnh](docs/IMAGE_CREDITS.md).
