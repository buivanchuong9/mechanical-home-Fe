/** Existing API accepts the current form payload; validate only supplied measurements. */
export function validateMeasurement(data: Record<string, unknown>): string | null {
  for (const field of ['width', 'height', 'length', 'quantity']) {
    const raw = data[field];
    if (raw === undefined || raw === null || String(raw).trim() === '') continue;
    const value = Number(raw);
    if (!Number.isFinite(value) || value <= 0 || (field === 'quantity' && !Number.isInteger(value))) {
      return field === 'quantity' ? 'Số lượng phải là số nguyên lớn hơn 0.' : 'Kích thước phải là số lớn hơn 0, tính bằng mm.';
    }
  }
  return null;
}
