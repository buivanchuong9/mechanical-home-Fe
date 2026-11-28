/** Visual estimates only; these are not fabrication calculations. */
export function positiveNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0;
}
export function nonNegativeNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0;
}
export function validPanels(value: unknown): value is number {
  return positiveNumber(value) && Number.isInteger(value) && value <= 20;
}
export function areaInSquareMetres(width: number, height: number): number {
  return width * height / 1_000_000;
}
export function parseCutLengths(value: string): number[] | null {
  const parts = value.split(',').map(part => part.trim());
  if (!parts.length || parts.some(part => !part)) return null;
  const lengths = parts.map(Number);
  return lengths.every(positiveNumber) ? lengths : null;
}
/** Matches the currently inspected backend integer-mm cutting contract. */
export function validCutPlan(stock: unknown, kerf: unknown, cuts: number[] | null): boolean {
  return positiveNumber(stock) && Number.isSafeInteger(stock) && nonNegativeNumber(kerf) && Number.isSafeInteger(kerf)
    && cuts !== null && cuts.length > 0 && cuts.length <= 1000
    && cuts.every(length => Number.isSafeInteger(length) && length + kerf <= stock);
}
