import { onBeforeUnmount, onMounted, ref } from 'vue';
import { api } from '../../core/api';

type PublicRecord = {
  id: string;
  data: { name?: string; images?: string; price?: string | number; unit?: string; description?: string };
};

export function useShowroom() {
  const products = ref<PublicRecord[]>([]);
  const projects = ref<PublicRecord[]>([]);
  const productState = ref<'loading' | 'ready' | 'error'>('loading');
  const projectState = ref<'loading' | 'ready' | 'error'>('loading');
  const inquiry = ref({ name: '', phone: '', description: '' });
  const inquiryState = ref<'idle' | 'sending' | 'success' | 'error'>('idle');
  const index = ref<Record<string, number>>({});

  function images(record: PublicRecord) {
    return String(record.data.images || '').split(',').map(url => url.trim()).filter(Boolean);
  }

  function step(record: PublicRecord, direction: number) {
    const count = images(record).length;
    if (count) index.value[record.id] = ((index.value[record.id] || 0) + direction + count) % count;
  }

  async function load() {
    const [productResult, projectResult] = await Promise.allSettled([
      api<PublicRecord[]>('/api/public/products'),
      api<PublicRecord[]>('/api/public/projects-public'),
    ]);
    if (productResult.status === 'fulfilled') {
      products.value = productResult.value;
      productState.value = 'ready';
    } else {
      productState.value = 'error';
    }
    if (projectResult.status === 'fulfilled') {
      projects.value = projectResult.value;
      projectState.value = 'ready';
    } else {
      projectState.value = 'error';
    }
  }

  let disposeMotion: (() => void) | undefined;
  let disposed = false;
  onMounted(() => {
    void load();
    void import('../../modules/showroom/motion').then(({ startShowroomMotion }) => {
      if (!disposed) disposeMotion = startShowroomMotion();
    }).catch(() => { /* Content remains visible if motion cannot load. */ });
  });
  onBeforeUnmount(() => {
    disposed = true;
    disposeMotion?.();
  });

  async function send() {
    inquiryState.value = 'sending';
    try {
      await api('/api/public/inquiries', 'POST', inquiry.value);
      inquiry.value = { name: '', phone: '', description: '' };
      inquiryState.value = 'success';
    } catch {
      inquiryState.value = 'error';
    }
  }

  return { images, index, inquiry, inquiryState, products, productState, projects, projectState, send, step };
}
