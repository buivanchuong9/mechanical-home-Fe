/** Customer-facing browsing topics; matching uses only published API records. */
export const catalogGroups = [
  { id: 'nhom-kinh', label: 'Cửa nhôm kính', terms: ['cửa nhôm', 'nhôm kính', 'xingfa'] },
  { id: 'cua-thuy-luc', label: 'Cửa thủy lực & kính cường lực', terms: ['thủy lực', 'kính cường lực', 'bản lề sàn'] },
  { id: 'cua-cuon', label: 'Cửa cuốn & motor', terms: ['cửa cuốn', 'motor cửa', 'mô tơ cửa'] },
  { id: 'van-go', label: 'Cửa & vật liệu vân gỗ', terms: ['vân gỗ', 'giả gỗ', 'cửa gỗ'] },
  { id: 'tran-trang-tri', label: 'Trần, phào & tấm ốp', terms: ['trần', 'phào', 'tấm ốp', 'lam sóng', 'lam nhựa'] },
  { id: 'lan-can', label: 'Lan can & cầu thang', terms: ['lan can', 'cầu thang', 'tay vịn'] },
  { id: 'cong-hang-rao', label: 'Cổng & hàng rào', terms: ['cổng', 'hàng rào'] },
  { id: 'vat-tu-phu-kien', label: 'Vật tư & phụ kiện', terms: ['phụ kiện', 'bản lề', 'kẹp kính', 'khóa', 'tay nắm', 'ốc vít', 'vật tư'] },
] as const;
export function normalizeCatalogText(value: unknown): string {
  return String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase();
}
export function matchesCatalogGroup(value: unknown, groupId: string): boolean {
  const group = catalogGroups.find(item => item.id === groupId);
  if (!group) return true;
  const words = (input: unknown) => ` ${normalizeCatalogText(input).replace(/[^a-z0-9]+/g, ' ').trim()} `;
  const text = words(value);
  return group.terms.some(term => text.includes(words(term)));
}
