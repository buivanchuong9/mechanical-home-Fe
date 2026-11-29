/** Customer-facing browsing topics; matching uses only published API records. */
export const catalogGroups = [
  {
    id: 'nhom-kinh',
    label: 'Cửa nhôm kính',
    image: '/images/reference-facade.webp',
    terms: ['cửa nhôm', 'nhôm kính', 'xingfa'],
  },
  {
    id: 'cua-thuy-luc',
    label: 'Cửa thủy lực & kính cường lực',
    image: '/images/anhthat2.jpg',
    terms: ['thủy lực', 'kính cường lực', 'bản lề sàn'],
  },
  {
    id: 'cua-cuon',
    label: 'Cửa cuốn & motor',
    image: '/images/categories/roller-shutter.jpg',
    terms: ['cửa cuốn', 'motor cửa', 'mô tơ cửa'],
  },
  {
    id: 'van-go',
    label: 'Cửa & vật liệu vân gỗ',
    image: '/images/reference-interior.webp',
    terms: ['vân gỗ', 'giả gỗ', 'cửa gỗ'],
  },
  {
    id: 'tran-trang-tri',
    label: 'Trần, phào & tấm ốp',
    image: '/images/anhthat1.jpg',
    terms: ['trần', 'phào', 'tấm ốp', 'lam sóng', 'lam nhựa'],
  },
  {
    id: 'lan-can',
    label: 'Lan can & cầu thang',
    image: '/images/categories/stair-railing.jpg',
    terms: ['lan can', 'cầu thang', 'tay vịn'],
  },
  {
    id: 'cong-hang-rao',
    label: 'Cổng & hàng rào',
    image: '/images/anhthat3.jpg',
    terms: ['cổng', 'hàng rào'],
  },
  {
    id: 'vat-tu-phu-kien',
    label: 'Vật tư & phụ kiện',
    image: '/images/categories/door-hardware.jpg',
    terms: ['phụ kiện', 'bản lề', 'kẹp kính', 'khóa', 'tay nắm', 'ốc vít', 'vật tư'],
  },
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
