/** Geometric preview only. No profile dimensions, tolerances or structural rules are implied. */
export type DoorParameters = { width: number; height: number; panels: number; color: string };
export type Point = { x: number; y: number };
export type Segment = { start: Point; end: Point };
export type DoorGeometry = { width: number; height: number; color: string; segments: Segment[]; panels: number; widthMm: number; heightMm: number };

export function validateDoorParameters(input: DoorParameters): string | null {
  // Bounds protect numerical stability of the visual renderer, not fabrication limits.
  if (!Number.isFinite(input.width) || !Number.isFinite(input.height) || input.width < 1 || input.height < 1 || input.width > 1_000_000 || input.height > 1_000_000) return 'Kích thước xem trước cần nằm trong khoảng 1–1.000.000 mm.';
  if (!Number.isInteger(input.panels) || input.panels < 1 || input.panels > 20) return 'Số cánh phải là số nguyên từ 1 đến 20.';
  if (!/^#[0-9a-f]{6}$/i.test(input.color)) return 'Màu khung không hợp lệ.';
  return null;
}

export function createDoorGeometry(input: DoorParameters): DoorGeometry | null {
  if (validateDoorParameters(input)) return null;
  const scale = 2 / Math.max(input.width, input.height);
  const width = input.width * scale, height = input.height * scale;
  const segments: Segment[] = [
    { start: { x: 0, y: 0 }, end: { x: width, y: 0 } },
    { start: { x: width, y: 0 }, end: { x: width, y: height } },
    { start: { x: width, y: height }, end: { x: 0, y: height } },
    { start: { x: 0, y: height }, end: { x: 0, y: 0 } },
  ];
  for (let i = 1; i < input.panels; i++) {
    const x = width * i / input.panels;
    segments.push({ start: { x, y: 0 }, end: { x, y: height } });
  }
  return { width, height, color: input.color, segments, panels: input.panels, widthMm: input.width, heightMm: input.height };
}
