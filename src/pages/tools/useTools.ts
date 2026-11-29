import { computed, ref, watch } from 'vue';
import { api } from '../../core/api';
import { areaInSquareMetres, nonNegativeNumber, parseCutLengths, positiveNumber, validCutPlan, validPanels } from '../../modules/design-studio/calculations';
import { createDoorGeometry, validateDoorParameters } from '../../modules/design-studio/doorGeometry';

type PriceResult = { area: number; total: number };
type CutResult = { method: string; count: number; bars: { pieces: number[]; remaining: number }[] };

export function useTools() {
  const view3d = ref(false);
  const width = ref<number>(2400);
  const height = ref<number>(2200);
  const panels = ref<number>(4);
  const quantity = ref<number>(1);
  const rate = ref<number>(0);
  const type = ref('door');
  const color = ref('#444444');
  const stock = ref<number>(6000);
  const kerf = ref<number>(3);
  const cuts = ref('2200,2200,1500');
  const priceResult = ref<PriceResult | null>(null);
  const cutResult = ref<CutResult | null>(null);
  const priceError = ref('');
  const cutError = ref('');
  const priceLoading = ref(false);
  const cutLoading = ref(false);
  let priceVersion = 0;
  let cutVersion = 0;

  watch([width, height, panels, quantity, rate], () => {
    priceVersion++;
    priceResult.value = null;
    priceError.value = '';
  });
  watch([stock, kerf, cuts], () => {
    cutVersion++;
    cutResult.value = null;
    cutError.value = '';
  });

  const templates = [
    ['door', 'Cửa đi'], ['window', 'Cửa sổ'], ['roller', 'Cửa cuốn'], ['ceiling', 'Trần nhà'],
    ['railing', 'Lan can'], ['stairs', 'Cầu thang'], ['fence', 'Hàng rào'], ['gate', 'Cửa cổng'], ['partition', 'Vách ngăn'],
  ];
  const doorParameters = computed(() => ({ width: width.value, height: height.value, panels: panels.value, color: color.value }));
  const doorGeometry = computed(() => createDoorGeometry(doorParameters.value));
  const doorError = computed(() => validateDoorParameters(doorParameters.value));
  const dimensionsValid = computed(() => positiveNumber(width.value) && positiveNumber(height.value)
    && Number.isFinite(width.value * height.value) && validPanels(panels.value));
  const pricingValid = computed(() => dimensionsValid.value && positiveNumber(quantity.value)
    && Number.isInteger(quantity.value) && nonNegativeNumber(rate.value)
    && Number.isFinite(areaInSquareMetres(width.value, height.value) * quantity.value * rate.value));
  const parsedCuts = computed(() => parseCutLengths(cuts.value));
  const cuttingValid = computed(() => validCutPlan(stock.value, kerf.value, parsedCuts.value));
  const scale = computed(() => dimensionsValid.value ? Math.min(300 / width.value, 200 / height.value) : 0);
  const previewWidth = computed(() => dimensionsValid.value ? width.value * scale.value : 0);
  const previewHeight = computed(() => dimensionsValid.value ? height.value * scale.value : 0);
  const area = computed(() => dimensionsValid.value ? areaInSquareMetres(width.value, height.value) : 0);
  const estimate = computed(() => pricingValid.value ? area.value * quantity.value * rate.value : 0);

  async function checkPrice() {
    if (!pricingValid.value || priceLoading.value) return;
    priceLoading.value = true;
    priceError.value = '';
    priceResult.value = null;
    const version = priceVersion;
    try {
      const result = await api<PriceResult>('/api/tools/price', 'POST', {
        width: width.value,
        height: height.value,
        quantity: quantity.value,
        rate: rate.value,
        extras: 0,
      });
      if (version === priceVersion) priceResult.value = result;
    } catch {
      if (version === priceVersion) priceError.value = 'Không thể lấy kết quả từ máy chủ. Vui lòng kiểm tra kết nối và thử lại.';
    } finally {
      priceLoading.value = false;
    }
  }

  async function calculateCuts() {
    if (!cuttingValid.value || cutLoading.value) return;
    cutLoading.value = true;
    cutError.value = '';
    cutResult.value = null;
    const version = cutVersion;
    try {
      const result = await api<CutResult>('/api/tools/cut', 'POST', {
        stock: stock.value,
        kerf: kerf.value,
        cuts: parsedCuts.value,
      });
      if (version === cutVersion) cutResult.value = result;
    } catch {
      if (version === cutVersion) cutError.value = 'Không thể tính phương án cắt từ máy chủ. Vui lòng kiểm tra kết nối và thử lại.';
    } finally {
      cutLoading.value = false;
    }
  }

  return {
    area,
    calculateCuts,
    checkPrice,
    color,
    cuttingValid,
    cutError,
    cutLoading,
    cutResult,
    cuts,
    dimensionsValid,
    doorError,
    doorGeometry,
    estimate,
    height,
    kerf,
    panels,
    parsedCuts,
    priceError,
    priceLoading,
    priceResult,
    pricingValid,
    previewHeight,
    previewWidth,
    quantity,
    rate,
    stock,
    templates,
    type,
    view3d,
    width,
  };
}
