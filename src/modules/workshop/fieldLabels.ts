/** Labels only: field names remain unchanged in requests to the existing API. */
export const fieldLabels: Record<string, string> = {
  name: 'Tên', category: 'Danh mục', brand: 'Thương hiệu', price: 'Giá bán', unit: 'Đơn vị tính',
  description: 'Mô tả', images: 'Đường dẫn ảnh', published: 'Trạng thái công khai', sku: 'Mã vật tư',
  cost: 'Giá nhập', supplier: 'Nhà cung cấp', phone: 'Số điện thoại', address: 'Địa chỉ',
  customer: 'Khách hàng', status: 'Trạng thái', project: 'Công trình', width: 'Chiều rộng (mm)',
  height: 'Chiều cao (mm)', length: 'Chiều dài (mm)', quantity: 'Số lượng', notes: 'Ghi chú',
  template: 'Mẫu thiết kế', panels: 'Số ô', color: 'Màu sắc', amount: 'Số tiền', material: 'Vật tư',
  direction: 'Loại thu / chi hoặc nhập / xuất', worker: 'Thợ', date: 'Ngày', session: 'Buổi',
  dailyRate: 'Lương mỗi ngày', from: 'Từ ngày', to: 'Đến ngày', advance: 'Ứng lương',
  bonus: 'Thưởng', paid: 'Đã thanh toán', value: 'Giá trị',
};
export function fieldLabel(field: string): string { return fieldLabels[field] || field; }
