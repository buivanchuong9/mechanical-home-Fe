<script setup lang="ts">
import { computed, defineAsyncComponent, ref, watch } from 'vue';
import { api } from '../core/api';
import { createDoorGeometry, validateDoorParameters } from '../modules/design-studio/doorGeometry';
const DoorPreview3D = defineAsyncComponent(() => import('../modules/design-studio/components/DoorPreview3D.vue'));
const view3d = ref(false);
import { areaInSquareMetres, nonNegativeNumber, parseCutLengths, positiveNumber, validPanels, validCutPlan } from '../modules/design-studio/calculations';

const width = ref<number>(2400), height = ref<number>(2200), panels = ref<number>(4);
const quantity = ref<number>(1), rate = ref<number>(0), type = ref('door'), color = ref('#444444');
const stock = ref<number>(6000), kerf = ref<number>(3), cuts = ref('2200,2200,1500');
type PriceResult = { area: number; total: number };
type CutResult = { method: string; count: number; bars: { pieces: number[]; remaining: number }[] };
const priceResult = ref<PriceResult | null>(null), cutResult = ref<CutResult | null>(null);
const priceError = ref(''), cutError = ref('');
const priceLoading = ref(false), cutLoading = ref(false);
let priceVersion = 0, cutVersion = 0;
watch([width, height, panels, quantity, rate], () => { priceVersion++; priceResult.value = null; priceError.value = ''; });
watch([stock, kerf, cuts], () => { cutVersion++; cutResult.value = null; cutError.value = ''; });
const templates = [
  ['door', 'Cửa đi'], ['window', 'Cửa sổ'], ['roller', 'Cửa cuốn'], ['ceiling', 'Trần nhà'],
  ['railing', 'Lan can'], ['stairs', 'Cầu thang'], ['fence', 'Hàng rào'], ['gate', 'Cửa cổng'], ['partition', 'Vách ngăn'],
];
const doorParameters = computed(() => ({ width: width.value, height: height.value, panels: panels.value, color: color.value }));
const doorGeometry = computed(() => createDoorGeometry(doorParameters.value));
const doorError = computed(() => validateDoorParameters(doorParameters.value));
const dimensionsValid = computed(() => positiveNumber(width.value) && positiveNumber(height.value) && Number.isFinite(width.value * height.value) && validPanels(panels.value));
const pricingValid = computed(() => dimensionsValid.value && positiveNumber(quantity.value) && Number.isInteger(quantity.value) && nonNegativeNumber(rate.value) && Number.isFinite(areaInSquareMetres(width.value, height.value) * quantity.value * rate.value));
const parsedCuts = computed(() => parseCutLengths(cuts.value));
const cuttingValid = computed(() => validCutPlan(stock.value, kerf.value, parsedCuts.value));
const scale = computed(() => dimensionsValid.value ? Math.min(300 / width.value, 200 / height.value) : 0);
const previewWidth = computed(() => dimensionsValid.value ? width.value * scale.value : 0);
const previewHeight = computed(() => dimensionsValid.value ? height.value * scale.value : 0);
const area = computed(() => dimensionsValid.value ? areaInSquareMetres(width.value, height.value) : 0);
const estimate = computed(() => pricingValid.value ? area.value * quantity.value * rate.value : 0);
async function checkPrice() {
  if (!pricingValid.value || priceLoading.value) return;
  priceLoading.value = true; priceError.value = ''; priceResult.value = null;
  const version = priceVersion;
  try { const result = await api<PriceResult>('/api/tools/price', 'POST', { width: width.value, height: height.value, quantity: quantity.value, rate: rate.value, extras: 0 }); if (version === priceVersion) priceResult.value = result; }
  catch { if (version === priceVersion) priceError.value = 'Không thể lấy kết quả từ máy chủ. Vui lòng kiểm tra kết nối và thử lại.'; }
  finally { priceLoading.value = false; }
}
async function calculateCuts() {
  if (!cuttingValid.value || cutLoading.value) return;
  cutLoading.value = true; cutError.value = ''; cutResult.value = null;
  const version = cutVersion;
  try { const result = await api<CutResult>('/api/tools/cut', 'POST', { stock: stock.value, kerf: kerf.value, cuts: parsedCuts.value }); if (version === cutVersion) cutResult.value = result; }
  catch { if (version === cutVersion) cutError.value = 'Không thể tính phương án cắt từ máy chủ. Vui lòng kiểm tra kết nối và thử lại.'; }
  finally { cutLoading.value = false; }
}
</script>

<template>
  <div class="studio-page">
    <div class="studio-heading"><div><div class="workshop-kicker">HUÂN LƯỢNG / CÔNG CỤ</div><h1>Phác thảo không gian.</h1><p>Điều chỉnh kích thước và xem nhanh một phương án khung cơ bản.</p></div><RouterLink to="/admin" class="workshop-secondary">Về quản lý xưởng</RouterLink></div>
    <div class="studio-warning"><strong>Lưu ý:</strong> Đây là hình minh họa khung chung, chưa phản ánh cấu tạo theo từng loại và không phải bản vẽ gia công. Các phép tính qua API cần đăng nhập quản trị.</div>
    <div class="studio-layout">
      <section class="studio-controls"><div class="studio-section-title"><span>THIẾT LẬP</span><h2>Thông số phác thảo</h2></div><label>Loại hạng mục<select v-model="type"><option v-for="item in templates" :key="item[0]" :value="item[0]">{{ item[1] }}</option></select></label><div class="studio-fields"><label>Chiều rộng / dài <span>mm</span><input v-model.number="width" type="number" min="1" step="1"></label><label>Chiều cao / rộng <span>mm</span><input v-model.number="height" type="number" min="1" step="1"></label><label>Số ô <span>1–20</span><input v-model.number="panels" type="number" min="1" max="20" step="1"></label><label>Màu khung<input v-model="color" type="color"></label></div><p v-if="type === 'door' && doorError" class="studio-validation" role="status">{{ doorError }}</p><p v-else-if="!dimensionsValid" class="studio-validation" role="status">Nhập kích thước lớn hơn 0 và số ô nguyên từ 1 đến 20.</p><div class="studio-divider"></div><div class="studio-section-title"><span>ƯỚC TÍNH</span><h2>Giá theo diện tích</h2></div><div class="studio-fields"><label>Số lượng<input v-model.number="quantity" type="number" min="1" step="1"></label><label>Đơn giá <span>đ / m²</span><input v-model.number="rate" type="number" min="0" step="any"></label></div><p v-if="!pricingValid" class="studio-validation">Nhập số lượng nguyên lớn hơn 0 và đơn giá không âm.</p><div class="estimate"><span>Ước tính theo số liệu nhập</span><strong>{{ pricingValid ? estimate.toLocaleString('vi-VN') + ' đ' : '—' }}</strong><small>Chưa bao gồm các chi phí khác; không phải báo giá chính thức.</small></div><button class="workshop-primary studio-button" :disabled="!pricingValid || priceLoading" @click="checkPrice">{{ priceLoading ? 'Đang kiểm tra...' : 'Kiểm tra giá qua API' }}</button><p v-if="priceError" class="studio-validation" role="alert">{{ priceError }}</p><div v-if="priceResult" class="studio-result" role="status">Diện tích tổng: {{ priceResult.area.toLocaleString('vi-VN') }} m²<br>Giá theo API: {{ priceResult.total.toLocaleString('vi-VN') }} đ</div></section>
      <section class="studio-viewport"><div class="viewport-head"><div><span>XEM TRƯỚC {{ type === 'door' && view3d ? '3D' : '2D' }}</span><h2>{{ type === 'door' ? 'Phác thảo cửa' : 'Phác thảo khung' }}</h2></div><span>MINH HỌA</span></div><div v-if="type === 'door'" class="door-view-toggle" role="group" aria-label="Chế độ xem"><button type="button" :aria-pressed="!view3d" @click="view3d = false">2D</button><button type="button" :aria-pressed="view3d" @click="view3d = true">3D</button><span>Khung và số cánh chỉ để xem trước, không dùng gia công.</span></div><div class="drawing-area"><DoorPreview3D v-if="type === 'door' && view3d && doorGeometry" :geometry="doorGeometry" /><svg v-else-if="type === 'door' && doorGeometry" viewBox="0 0 340 240" role="img" :aria-label="`Khung cửa minh họa ${width} nhân ${height} milimét, ${panels} cánh`"><rect :x="(340 - doorGeometry.width * 100) / 2" :y="(220 - doorGeometry.height * 100) / 2" :width="doorGeometry.width * 100" :height="doorGeometry.height * 100" fill="#dce6e5"/><line v-for="(segment, i) in doorGeometry.segments" :key="i" :x1="(340 - doorGeometry.width * 100) / 2 + segment.start.x * 100" :y1="(220 - doorGeometry.height * 100) / 2 + segment.start.y * 100" :x2="(340 - doorGeometry.width * 100) / 2 + segment.end.x * 100" :y2="(220 - doorGeometry.height * 100) / 2 + segment.end.y * 100" :stroke="doorGeometry.color" stroke-width="3"/><text x="20" y="235">{{ width }} × {{ height }} mm</text></svg><svg v-else-if="type !== 'door' && dimensionsValid" viewBox="0 0 340 240" role="img" :aria-label="`Khung minh họa ${width} nhân ${height} milimét, ${panels} ô`"><rect x="20" y="15" :width="previewWidth" :height="previewHeight" fill="#dce6e5" :stroke="color" stroke-width="5"/><line v-for="i in panels - 1" :key="i" :x1="20 + previewWidth * i / panels" y1="15" :x2="20 + previewWidth * i / panels" :y2="15 + previewHeight" :stroke="color" stroke-width="3"/><text x="20" y="235">{{ width }} × {{ height }} mm</text></svg><p v-else>Nhập thông số hợp lệ để xem phác thảo.</p></div><div class="viewport-footer"><div><span>DIỆN TÍCH</span><strong>{{ dimensionsValid ? area.toFixed(3) + ' m²' : '—' }}</strong></div><div><span>SỐ Ô</span><strong>{{ dimensionsValid ? panels : '—' }}</strong></div><div><span>TRẠNG THÁI</span><strong>Chỉ xem trước</strong></div></div></section>
    </div>
    <section class="cutting-panel"><div><div class="workshop-kicker">VẬT TƯ</div><h2>Tính phương án cắt</h2><p>Nhập chiều dài cây và các đoạn cần cắt. Kết quả được tính bởi API của hệ thống.</p></div><div><div class="cutting-fields"><label>Chiều dài cây (mm)<input v-model.number="stock" type="number" min="1" step="1"></label><label>Hao hụt mỗi nhát (mm)<input v-model.number="kerf" type="number" min="0" step="1"></label><label>Các đoạn (mm), cách nhau bằng dấu phẩy<input v-model="cuts" type="text" inputmode="decimal"></label></div><p v-if="!cuttingValid" class="studio-validation">Dùng số nguyên mm; tối đa 1.000 đoạn, mỗi đoạn cộng hao hụt không vượt chiều dài cây.</p><button class="workshop-primary" :disabled="!cuttingValid || cutLoading" @click="calculateCuts">{{ cutLoading ? 'Đang tính...' : 'Tính phương án' }}</button><p v-if="cutError" class="studio-validation" role="alert">{{ cutError }}</p><div v-if="cutResult" class="cut-results" role="status"><h3>{{ cutResult.count }} cây vật liệu</h3><p>Phương án gần đúng theo thuật toán first-fit decreasing; hao hụt lưỡi cưa tính cho mỗi đoạn.</p><div v-for="(bar, index) in cutResult.bars" :key="index" class="cut-bar"><strong>Cây {{ index + 1 }}</strong><div class="cut-bar-segments"><span v-for="(piece, pieceIndex) in bar.pieces" :key="pieceIndex" :style="{ flexGrow: piece }">{{ piece }}</span><span v-if="bar.remaining > 0" class="cut-remainder" :style="{ flexGrow: bar.remaining }">{{ bar.remaining }}</span></div><small>Còn lại: {{ bar.remaining }} mm</small></div></div></div></section>
  </div>
</template>
