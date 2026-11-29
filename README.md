# Nhôm Kính Huân Lượng — Frontend

Website giới thiệu sản phẩm và dịch vụ của Huân Lượng, kèm danh mục sản phẩm, khu vực quản lý xưởng và công cụ hỗ trợ phác thảo.

## Chức năng

- **Showroom:** giới thiệu giải pháp, công trình và kênh liên hệ.
- **Danh mục sản phẩm:** duyệt theo hạng mục, tìm kiếm, sắp xếp và xem chi tiết.
- **Quản lý xưởng:** các màn hình đăng nhập và thao tác dữ liệu theo những module hiện có.
- **Công cụ thiết kế:** nhập kích thước, xem trước khung 2D/3D và sử dụng một số phép tính hỗ trợ.

Các chức năng đọc hoặc ghi dữ liệu cần kết nối backend; giao diện dự phòng trạng thái khi API không khả dụng.

## Công nghệ

- Vue 3, TypeScript và Vite 6
- Vue Router và Pinia
- Three.js cho phần xem trước 3D
- Node.js Test Runner cho các bài kiểm tra hiện có

## Chạy trên máy cá nhân

### Yêu cầu

- Node.js tương thích với Vite 6
- npm
- Backend đang chạy nếu cần kiểm tra các chức năng gọi API

### Cài đặt

```bash
npm ci
cp .env.example .env
```

Mặc định frontend kết nối backend tại `http://localhost:5080`. Nếu backend chạy ở địa chỉ khác, cập nhật `.env`:

```dotenv
VITE_API_BASE_URL=http://localhost:5080
```

Sau đó khởi chạy ứng dụng:

```bash
npm run dev
```

Vite hiển thị địa chỉ local trong terminal, thường là `http://localhost:5173`.

## Lệnh thường dùng

| Lệnh | Mô tả |
| --- | --- |
| `npm run dev` | Chạy máy chủ phát triển Vite |
| `npm run build` | Kiểm tra kiểu TypeScript và tạo bản build trong `dist/` |
| `npm test` | Chạy các bài kiểm tra Node.js hiện có |
| `npm run preview` | Xem thử bản build production tại local |

## Cấu trúc mã nguồn

```text
src/
├── core/       # Kết nối API và tiện ích nền tảng
├── modules/    # Logic nghiệp vụ và component dùng lại
├── pages/      # Màn hình được tổ chức theo thư mục riêng
├── App.vue     # Khung ứng dụng dùng chung
├── main.ts     # Khởi tạo ứng dụng và cấu hình route
└── style.css   # Kiểu dáng dùng chung

public/
└── images/     # Ảnh tĩnh được phục vụ trực tiếp từ ứng dụng

tests/          # Kiểm thử logic và dữ liệu đầu vào
docs/           # Tài liệu kỹ thuật, triển khai và nguồn ảnh
```

## Triển khai

Ứng dụng có thể triển khai trên Cloudflare Pages:

- Build command: `npm run build`
- Thư mục đầu ra: `dist`
- Cấu hình `VITE_API_BASE_URL` trỏ đến backend HTTPS trước khi build.
- Cấu hình CORS ở backend cho domain frontend. `public/_redirects` hỗ trợ các route phía client.

Sau khi triển khai, cần kiểm tra lại kết nối API, HTTPS và các route trên môi trường thực tế. Xem thêm [hướng dẫn triển khai](docs/DEPLOYMENT.md).

## Bảo mật và giới hạn

Không lưu secret trong biến `VITE_*`: các giá trị này được đóng gói vào mã frontend. Frontend có thể ẩn hoặc hiện giao diện theo trạng thái đăng nhập, nhưng backend vẫn phải xác thực, phân quyền và kiểm tra dữ liệu cho mọi request.

Các bài kiểm tra hiện có tập trung vào logic tính toán và validation; chúng không thay thế kiểm thử tích hợp với backend hoặc kiểm thử toàn bộ luồng trên trình duyệt.

## Tài liệu

- [Tích hợp API](docs/API_INTEGRATION.md)
- [Ma trận chức năng](docs/FEATURE_MATRIX.md)
- [Triển khai](docs/DEPLOYMENT.md)
- [Nguồn ảnh](docs/IMAGE_CREDITS.md)
- [Lịch sử thay đổi](docs/CHANGELOG.md)
