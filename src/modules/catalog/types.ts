export interface CatalogProduct {
  id: string;
  data: { name?: string; category?: string; brand?: string; price?: string | number; unit?: string; description?: string; images?: string };
}
export function imageUrls(product: CatalogProduct): string[] {
  return String(product.data.images || '').split(',').map(url => url.trim()).filter(Boolean);
}
