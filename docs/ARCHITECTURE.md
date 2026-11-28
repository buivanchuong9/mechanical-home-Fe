# Kiến trúc

Vue 3/Vite với Vue Router lazy-load các trang `Showroom`, `Admin`, `Tools`. `src/App.vue` là shell; `src/core/api.ts` là fetch adapter; `src/modules/registry.ts` mô tả các trường CRUD hiện có; `src/modules/workshop/fieldLabels.ts` ánh xạ nhãn, không thay đổi tên trường API. CSS dùng token cơ bản và layout responsive.

Quản trị vẫn là CRUD chung, chưa phải các workflow chuyên biệt. Token hiện lưu sessionStorage; frontend kiểm tra token để hiển thị màn hình nhưng backend phải thực thi xác thực và phân quyền. Không coi UI guard là bảo mật.

Catalog tại `src/pages/Catalog.vue` dùng API danh sách hiện có và lọc/phân trang phía client; detail tìm theo id trong danh sách. Công cụ tách phép tính và validation trong `src/modules/design-studio/calculations.ts`. Cả hai cần kiểm thử browser/backend.

Phác thảo cửa tách validation/hình học tại `src/modules/design-studio/doorGeometry.ts`; SVG và Three.js tiêu thụ cùng kết quả. Three.js được lazy-load khi người dùng chọn 3D; viewport giải phóng WebGL resources và có thông báo fallback 2D. Không có thông số gia công được chứng thực.
