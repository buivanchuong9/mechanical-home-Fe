# Tích hợp API

`VITE_API_BASE_URL` được ưu tiên; `VITE_API_URL` vẫn hỗ trợ tương thích. Mặc định development: `http://localhost:5080`. Không đặt secrets vào cấu hình frontend. Những endpoint và schema trong [.ai/API_CONTRACT.md](../.ai/API_CONTRACT.md) đã đối chiếu mã backend cùng cấp nhưng chưa xác nhận bằng runtime. Login trả token; request không công khai gửi bearer token. Backend chịu trách nhiệm authorization, validation và CORS.
