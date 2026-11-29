export type DesignType =
  | 'door'
  | 'window'
  | 'roller'
  | 'ceiling'
  | 'railing'
  | 'stairs'
  | 'fence'
  | 'gate'
  | 'partition';

export type DesignMarkKind = 'vertical' | 'horizontal' | 'opening' | 'steps';

export type DesignTool = {
  kind: DesignMarkKind;
  label: string;
};

export type DesignTemplate = {
  id: DesignType;
  label: string;
  panelLabel: string;
  defaultPanels: number;
  tools: DesignTool[];
};

export const designTemplates: DesignTemplate[] = [
  { id: 'door', label: 'Cửa đi', panelLabel: 'Số cánh', defaultPanels: 2, tools: [{ kind: 'vertical', label: 'Đố đứng' }, { kind: 'horizontal', label: 'Đố ngang' }, { kind: 'opening', label: 'Cánh mở' }] },
  { id: 'window', label: 'Cửa sổ', panelLabel: 'Số khoang', defaultPanels: 2, tools: [{ kind: 'vertical', label: 'Đố đứng' }, { kind: 'horizontal', label: 'Đố ngang' }, { kind: 'opening', label: 'Ô mở' }] },
  { id: 'roller', label: 'Cửa cuốn', panelLabel: 'Số nan', defaultPanels: 12, tools: [{ kind: 'horizontal', label: 'Nan ngang' }, { kind: 'vertical', label: 'Thanh dẫn' }] },
  { id: 'ceiling', label: 'Trần nhà', panelLabel: 'Số ô', defaultPanels: 4, tools: [{ kind: 'vertical', label: 'Mạch dọc' }, { kind: 'horizontal', label: 'Mạch ngang' }] },
  { id: 'railing', label: 'Lan can', panelLabel: 'Số trụ', defaultPanels: 10, tools: [{ kind: 'vertical', label: 'Trụ đứng' }, { kind: 'horizontal', label: 'Thanh ngang' }] },
  { id: 'stairs', label: 'Cầu thang', panelLabel: 'Số bậc', defaultPanels: 8, tools: [{ kind: 'steps', label: 'Nhịp bậc' }, { kind: 'horizontal', label: 'Tay vịn ngang' }] },
  { id: 'fence', label: 'Hàng rào', panelLabel: 'Số thanh đứng', defaultPanels: 12, tools: [{ kind: 'vertical', label: 'Thanh đứng' }, { kind: 'horizontal', label: 'Thanh ngang' }] },
  { id: 'gate', label: 'Cửa cổng', panelLabel: 'Số cánh', defaultPanels: 2, tools: [{ kind: 'vertical', label: 'Nan cổng' }, { kind: 'horizontal', label: 'Đố ngang' }, { kind: 'opening', label: 'Cánh mở' }] },
  { id: 'partition', label: 'Vách ngăn', panelLabel: 'Số khoang', defaultPanels: 3, tools: [{ kind: 'vertical', label: 'Vách đứng' }, { kind: 'horizontal', label: 'Đố ngang' }, { kind: 'opening', label: 'Ô cửa' }] },
];

export type CanvasFrame = { x: number; y: number; width: number; height: number };

export function getDesignTemplate(type: DesignType): DesignTemplate {
  const template = designTemplates.find(item => item.id === type);
  if (!template) throw new RangeError(`Unknown design type: ${type}`);
  return template;
}

export function createCanvasFrame(width: number, height: number): CanvasFrame {
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
    return { x: 120, y: 90, width: 560, height: 320 };
  }
  const scale = Math.min(560 / width, 320 / height);
  const frameWidth = width * scale;
  const frameHeight = height * scale;
  return {
    x: (800 - frameWidth) / 2,
    y: 55 + (360 - frameHeight) / 2,
    width: frameWidth,
    height: frameHeight,
  };
}
