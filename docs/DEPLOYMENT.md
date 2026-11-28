# Deployment

Cloudflare Pages: `npm run build`, output `dist`; cấu hình `VITE_API_BASE_URL` HTTPS trước build. `_redirects` fallback về index cho route phía client. Xác nhận CORS, chứng chỉ, endpoint và kiểm tra các route/API trên môi trường triển khai. Không có service worker/offline sync; manifest chỉ là scaffold.
