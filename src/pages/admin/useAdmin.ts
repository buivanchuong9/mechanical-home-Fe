import { computed, onBeforeUnmount, ref, watch } from 'vue';
import { onBeforeRouteLeave, onBeforeRouteUpdate, useRoute } from 'vue-router';
import { api } from '../../core/api';
import { modules } from '../../modules/registry';
import { validateMeasurement } from '../../modules/measurements/validation';

type RecordRow = { id: string; data: Record<string, unknown> };

export function useAdmin() {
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

  function beforeUnload(event: BeforeUnloadEvent) {
    if (dirty.value || busy.value) {
      event.preventDefault();
      event.returnValue = '';
    }
  }
  window.addEventListener('beforeunload', beforeUnload);
  onBeforeUnmount(() => {
    requestVersion++;
    window.removeEventListener('beforeunload', beforeUnload);
  });

  function reset() {
    id.value = '';
    form.value = {};
    initialForm.value = '{}';
  }

  async function load() {
    const version = ++requestVersion;
    rows.value = [];
    if (!token.value || !schema.value) {
      loading.value = false;
      return;
    }
    loading.value = true;
    try {
      const result = await api<RecordRow[]>('/api/admin/' + key.value);
      if (version === requestVersion) rows.value = result;
    } catch {
      if (version === requestVersion) error.value = 'Không tải được dữ liệu. Vui lòng kiểm tra kết nối hoặc đăng nhập lại.';
    } finally {
      if (version === requestVersion) loading.value = false;
    }
  }

  watch(key, () => {
    reset();
    error.value = '';
    notice.value = '';
    void load();
  }, { immediate: true });

  async function login() {
    busy.value = true;
    error.value = '';
    notice.value = '';
    try {
      const result = await api<{ token: string }>('/api/auth/login', 'POST', { password: password.value });
      sessionStorage.setItem('token', result.token);
      token.value = result.token;
      password.value = '';
      await load();
    } catch {
      error.value = 'Không thể đăng nhập. Kiểm tra mật khẩu hoặc kết nối và thử lại.';
    } finally {
      busy.value = false;
    }
  }

  async function save() {
    if (key.value === 'measurements') {
      const validationError = validateMeasurement(form.value);
      if (validationError) {
        error.value = validationError;
        notice.value = '';
        return;
      }
    }
    busy.value = true;
    error.value = '';
    notice.value = '';
    try {
      await api('/api/admin/' + key.value + (id.value ? '/' + id.value : ''), id.value ? 'PUT' : 'POST', form.value);
      reset();
      notice.value = 'Đã lưu thông tin.';
      await load();
    } catch {
      error.value = 'Không lưu được thông tin. Dữ liệu đang nhập vẫn được giữ lại.';
    } finally {
      busy.value = false;
    }
  }

  async function upload(event: Event) {
    const input = event.target as HTMLInputElement;
    const files = input.files;
    if (!files?.length) return;
    if (Array.from(files).some(file => file.size > 10_000_000 || !['image/jpeg', 'image/png', 'image/webp'].includes(file.type))) {
      error.value = 'Chỉ hỗ trợ ảnh JPG, PNG hoặc WebP, tối đa 10 MB mỗi ảnh.';
      input.value = '';
      return;
    }
    busy.value = true;
    error.value = '';
    notice.value = '';
    try {
      const urls = String(form.value.images || '').split(',').map(url => url.trim()).filter(Boolean);
      for (const file of Array.from(files)) {
        const data = new FormData();
        data.append('file', file);
        const result = await api<{ url: string }>('/api/media', 'POST', data);
        urls.push(result.url);
        form.value.images = urls.join(',');
      }
      notice.value = 'Đã tải ảnh lên. Hãy lưu thông tin để hoàn tất.';
    } catch {
      error.value = 'Không tải được một số ảnh. Các ảnh đã tải thành công vẫn được giữ lại.';
    } finally {
      input.value = '';
      busy.value = false;
    }
  }

  function edit(row: RecordRow) {
    if (!confirmDiscard()) return;
    id.value = row.id;
    form.value = { ...row.data };
    initialForm.value = JSON.stringify(form.value);
    error.value = '';
    notice.value = '';
    document.getElementById('record-form')?.scrollIntoView({ behavior: 'smooth' });
  }

  function newRecord() {
    if (confirmDiscard()) {
      reset();
      error.value = '';
      notice.value = '';
    }
  }

  function logout() {
    if (!confirmDiscard()) return;
    requestVersion++;
    sessionStorage.removeItem('token');
    token.value = null;
    rows.value = [];
    reset();
    error.value = '';
    notice.value = '';
  }

  async function remove(row: RecordRow) {
    if (id.value === row.id && dirty.value && !window.confirm('Bản ghi có thay đổi chưa lưu. Tiếp tục xóa?')) return;
    if (!window.confirm('Bạn có chắc muốn xóa bản ghi này?')) return;
    busy.value = true;
    error.value = '';
    notice.value = '';
    try {
      await api('/api/admin/' + key.value + '/' + row.id, 'DELETE');
      if (id.value === row.id) reset();
      notice.value = 'Đã xóa bản ghi.';
      await load();
    } catch {
      error.value = 'Không xóa được bản ghi. Vui lòng thử lại.';
    } finally {
      busy.value = false;
    }
  }

  function displayValue(value: unknown): string {
    if (value === null || value === undefined || value === '') return '—';
    return typeof value === 'object' ? JSON.stringify(value) : String(value);
  }

  return {
    busy,
    displayValue,
    dirty,
    edit,
    error,
    form,
    id,
    key,
    loading,
    login,
    logout,
    modules,
    newRecord,
    notice,
    password,
    remove,
    rows,
    save,
    schema,
    token,
    upload,
  };
}
