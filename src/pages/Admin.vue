<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import { onBeforeRouteLeave, onBeforeRouteUpdate, useRoute } from 'vue-router';
import { api } from '../core/api';
import { modules } from '../modules/registry';
import { fieldLabel } from '../modules/workshop/fieldLabels';
import ProductFields from '../modules/products/components/ProductFields.vue';
import MeasurementFields from '../modules/measurements/components/MeasurementFields.vue';
import AttendanceFields from '../modules/attendance/components/AttendanceFields.vue';
import { validateMeasurement } from '../modules/measurements/validation';

type RecordRow = { id: string; data: Record<string, unknown> };
const route = useRoute();
const key = computed(() => String(route.params.module || 'products'));
const schema = computed(() => modules[key.value]);
const token = ref(sessionStorage.getItem('token'));
const password = ref('');
const rows = ref<RecordRow[]>([]);
const form = ref<Record<string, any>>({});
const id = ref('');
const initialForm = ref('{}');
const loading = ref(false);
const busy = ref(false);
const error = ref('');
const notice = ref('');
let requestVersion = 0;
const dirty = computed(() => JSON.stringify(form.value) !== initialForm.value);
const confirmDiscard = () => !busy.value && (!dirty.value || window.confirm('Bạn có thay đổi chưa lưu. Bạn có muốn rời khỏi biểu mẫu?'));
onBeforeRouteLeave(() => confirmDiscard());
onBeforeRouteUpdate(() => confirmDiscard());
function beforeUnload(event: BeforeUnloadEvent) { if (dirty.value || busy.value) { event.preventDefault(); event.returnValue = ''; } }
window.addEventListener('beforeunload', beforeUnload);
onBeforeUnmount(() => { requestVersion++; window.removeEventListener('beforeunload', beforeUnload); });
function reset() { id.value = ''; form.value = {}; initialForm.value = '{}'; }
async function load() {
  const version = ++requestVersion;
  rows.value = [];
  if (!token.value || !schema.value) { loading.value = false; return; }
  loading.value = true;
  try {
    const result = await api<RecordRow[]>('/api/admin/' + key.value);
    if (version === requestVersion) rows.value = result;
  } catch {
    if (version === requestVersion) error.value = 'Không tải được dữ liệu. Vui lòng kiểm tra kết nối hoặc đăng nhập lại.';
  } finally { if (version === requestVersion) loading.value = false; }
}
watch(key, () => { reset(); error.value = ''; notice.value = ''; void load(); }, { immediate: true });
async function login() {
  busy.value = true; error.value = ''; notice.value = '';
  try {
    const result = await api<{ token: string }>('/api/auth/login', 'POST', { password: password.value });
    sessionStorage.setItem('token', result.token); token.value = result.token; password.value = '';
    await load();
  } catch { error.value = 'Không thể đăng nhập. Kiểm tra mật khẩu hoặc kết nối và thử lại.'; }
  finally { busy.value = false; }
}
async function save() {
  if (key.value === 'measurements') { const validationError = validateMeasurement(form.value); if (validationError) { error.value = validationError; notice.value = ''; return; } }
  busy.value = true; error.value = ''; notice.value = '';
  try {
    await api('/api/admin/' + key.value + (id.value ? '/' + id.value : ''), id.value ? 'PUT' : 'POST', form.value);
    reset(); notice.value = 'Đã lưu thông tin.'; await load();
  } catch { error.value = 'Không lưu được thông tin. Dữ liệu đang nhập vẫn được giữ lại.'; }
  finally { busy.value = false; }
}
async function upload(event: Event) {
  const input = event.target as HTMLInputElement;
  const files = input.files;
  if (!files?.length) return;
  if (Array.from(files).some(file => file.size > 10_000_000 || !['image/jpeg', 'image/png', 'image/webp'].includes(file.type))) { error.value = 'Chỉ hỗ trợ ảnh JPG, PNG hoặc WebP, tối đa 10 MB mỗi ảnh.'; input.value = ''; return; }
  busy.value = true; error.value = ''; notice.value = '';
  try {
    const urls = String(form.value.images || '').split(',').map(url => url.trim()).filter(Boolean);
    for (const file of Array.from(files)) {
      const data = new FormData(); data.append('file', file);
      const result = await api<{ url: string }>('/api/media', 'POST', data);
      urls.push(result.url);
      // Preserve successful uploads if a later file fails.
      form.value.images = urls.join(',');
    }
    notice.value = 'Đã tải ảnh lên. Hãy lưu thông tin để hoàn tất.';
  } catch { error.value = 'Không tải được một số ảnh. Các ảnh đã tải thành công vẫn được giữ lại.'; }
  finally { input.value = ''; busy.value = false; }
}
function edit(row: RecordRow) {
  if (!confirmDiscard()) return;
  id.value = row.id; form.value = { ...row.data }; initialForm.value = JSON.stringify(form.value);
  error.value = ''; notice.value = ''; document.getElementById('record-form')?.scrollIntoView({ behavior: 'smooth' });
}
function newRecord() { if (confirmDiscard()) { reset(); error.value = ''; notice.value = ''; } }
function logout() {
  if (!confirmDiscard()) return;
  requestVersion++; sessionStorage.removeItem('token'); token.value = null; rows.value = []; reset(); error.value = ''; notice.value = '';
}
async function remove(row: RecordRow) {
  if (id.value === row.id && dirty.value && !window.confirm('Bản ghi có thay đổi chưa lưu. Tiếp tục xóa?')) return;
  if (!window.confirm('Bạn có chắc muốn xóa bản ghi này?')) return;
  busy.value = true; error.value = ''; notice.value = '';
  try { await api('/api/admin/' + key.value + '/' + row.id, 'DELETE'); if (id.value === row.id) reset(); notice.value = 'Đã xóa bản ghi.'; await load(); }
  catch { error.value = 'Không xóa được bản ghi. Vui lòng thử lại.'; }
  finally { busy.value = false; }
}
function displayValue(value: unknown): string {
  if (value === null || value === undefined || value === '') return '—';
  return typeof value === 'object' ? JSON.stringify(value) : String(value);
}
</script>

<template>
  <div class="workshop">
    <div v-if="!token" class="login-shell"><div class="login-card"><div class="workshop-kicker">HUÂN LƯỢNG SMART WORKSHOP</div><h1>Chào mừng<br>trở lại.</h1><p>Đăng nhập để quản lý công việc và thông tin của xưởng.</p><form @submit.prevent="login"><label for="password">Mật khẩu</label><input id="password" v-model="password" type="password" autocomplete="current-password" required placeholder="Nhập mật khẩu"><button class="workshop-primary" :disabled="busy">{{ busy ? 'Đang đăng nhập...' : 'Đăng nhập' }}</button></form><p v-if="error" class="workshop-alert error-alert" role="alert">{{ error }}</p><RouterLink class="back-link" to="/">← Về trang chủ</RouterLink></div><div class="login-aside"><span>KHÔNG GIAN LÀM VIỆC CỦA BẠN</span><h2>Gọn gàng hơn.<br><em>Chủ động hơn.</em></h2><p>Một nơi để theo dõi những công việc quan trọng của xưởng.</p></div></div>
    <div v-else class="workshop-layout">
      <aside class="workshop-sidebar"><div class="sidebar-heading"><span>KHÔNG GIAN XƯỞNG</span><strong>Quản lý công việc</strong></div><nav aria-label="Các mục quản lý"><RouterLink v-for="(module, moduleKey) in modules" :key="moduleKey" :to="'/admin/' + moduleKey" :class="{ selected: key === moduleKey }"><span class="nav-dot"></span>{{ module.label }}</RouterLink></nav><button class="logout-button" type="button" :disabled="busy" @click="logout">Đăng xuất</button></aside>
      <div class="workshop-content"><div class="workshop-topline"><span>HUÂN LƯỢNG / QUẢN LÝ XƯỞNG</span><RouterLink to="/tools">Mở công cụ thiết kế</RouterLink></div><template v-if="schema"><div class="workshop-title"><div><div class="workshop-kicker">QUẢN LÝ XƯỞNG</div><h1>{{ schema.label }}</h1><p>Thêm mới, cập nhật và theo dõi thông tin của xưởng.</p></div><button class="workshop-secondary" type="button" :disabled="busy" @click="newRecord">+ Thêm mới</button></div><p v-if="error" class="workshop-alert error-alert" role="alert">{{ error }}</p><p v-if="notice" class="workshop-alert success-alert" role="status">{{ notice }}</p><div class="workshop-columns"><section id="record-form" class="workshop-panel"><div class="panel-heading"><div><span>THÔNG TIN</span><h2>{{ id ? 'Chỉnh sửa' : 'Thêm mới' }}</h2></div><span v-if="dirty" class="unsaved">Chưa lưu</span></div><form @submit.prevent="save"><fieldset class="record-fields" :disabled="busy"><ProductFields v-if="key === 'products'" v-model="form" :busy="busy" @upload="upload" /><MeasurementFields v-else-if="key === 'measurements'" v-model="form" :busy="busy" @upload="upload" /><AttendanceFields v-else-if="key === 'attendance'" v-model="form" /><template v-else><div class="form-grid"><label v-for="field in schema.fields" :key="field">{{ fieldLabel(field) }}<textarea v-if="field === 'description' || field === 'notes'" v-model="form[field]" rows="3"></textarea><input v-else v-model="form[field]" :type="field === 'phone' ? 'tel' : 'text'"></label></div><label v-if="schema.fields.includes('images')" class="upload-control">Chụp hoặc chọn ảnh<input type="file" accept="image/jpeg,image/png,image/webp" multiple :disabled="busy" @change="upload"><small>Các ảnh tải lên sẽ được thêm vào trường đường dẫn ảnh.</small></label></template></fieldset><div class="form-actions"><button class="workshop-primary" :disabled="busy">{{ busy ? 'Đang xử lý...' : 'Lưu thông tin' }}</button><button class="workshop-secondary" type="button" :disabled="busy" @click="newRecord">Làm mới</button></div></form></section><section class="workshop-panel records-panel"><div class="panel-heading"><div><span>DANH SÁCH</span><h2>{{ schema.label }}</h2></div><span v-if="!loading" class="record-count">{{ rows.length }} bản ghi</span></div><p v-if="loading" class="records-state" role="status">Đang tải dữ liệu...</p><p v-else-if="!rows.length && !error" class="records-state">Chưa có bản ghi để hiển thị.</p><div v-else class="record-list"><article v-for="row in rows" :key="row.id" class="record-card"><dl><template v-for="(value, field) in row.data" :key="field"><div><dt>{{ fieldLabel(String(field)) }}</dt><dd>{{ displayValue(value) }}</dd></div></template></dl><div class="record-actions"><button type="button" :disabled="busy" @click="edit(row)">Chỉnh sửa</button><button type="button" :disabled="busy" @click="remove(row)">Xóa</button></div></article></div></section></div></template><div v-else class="workshop-panel"><h1>Không tìm thấy mục quản lý</h1><p>Hãy chọn một mục trong danh sách.</p></div></div>
    </div>
  </div>
</template>
