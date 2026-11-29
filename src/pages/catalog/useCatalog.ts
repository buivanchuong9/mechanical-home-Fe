import { computed, onMounted, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { api } from '../../core/api';
import { matchesCatalogGroup, normalizeCatalogText } from '../../modules/catalog/groups';
import { materialSamples } from '../../modules/catalog/samples';
import type { CatalogProduct } from '../../modules/catalog/types';

export function useCatalog() {
  const route = useRoute();
  const products = ref<CatalogProduct[]>([]);
  const loading = ref(true);
  const error = ref(false);
  const query = ref('');
  const category = ref('');
  const imageIndex = ref(0);
  const page = ref(1);
  const sort = ref('default');
  const sampleDialog = ref<HTMLDialogElement | null>(null);

  watch(() => route.params.id, () => {
    imageIndex.value = 0;
  });

  const activeGroup = computed(() => typeof route.query.nhom === 'string' ? route.query.nhom : '');
  const selected = computed(() => products.value.find(product => String(product.id) === String(route.params.id)));

  function materialSampleSlug(code: string) {
    return `mau-vat-lieu-${code.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
  }

  const selectedSample = computed(() => materialSamples.find(sample => materialSampleSlug(sample.code) === route.params.id));
  const categories = computed(() => Array.from(
    new Set(products.value.map(product => product.data.category).filter((value): value is string => Boolean(value))),
  ).sort((a, b) => a.localeCompare(b, 'vi')));

  const visible = computed(() => {
    const term = normalizeCatalogText(query.value.trim());
    return products.value.filter(product => {
      const text = [product.data.name, product.data.category, product.data.brand, product.data.description]
        .filter(Boolean)
        .join(' ');
      return (!category.value || product.data.category === category.value)
        && (!term || normalizeCatalogText(text).includes(term))
        && matchesCatalogGroup(text, activeGroup.value);
    });
  });

  const pageSize = 12;
  const sorted = computed(() => {
    const list = [...visible.value];
    if (sort.value === 'name') {
      list.sort((a, b) => String(a.data.name || '').localeCompare(String(b.data.name || ''), 'vi'));
    }
    return list;
  });
  const pageCount = computed(() => Math.max(1, Math.ceil(sorted.value.length / pageSize)));
  const pageProducts = computed(() => sorted.value.slice((page.value - 1) * pageSize, page.value * pageSize));

  watch(activeGroup, () => {
    query.value = '';
    category.value = '';
    page.value = 1;
  });
  watch([query, category, sort], () => {
    page.value = 1;
  });

  async function load() {
    loading.value = true;
    error.value = false;
    try {
      products.value = await api<CatalogProduct[]>('/api/public/products');
    } catch {
      error.value = true;
    } finally {
      loading.value = false;
    }
  }

  onMounted(load);

  return {
    activeGroup,
    categories,
    category,
    error,
    imageIndex,
    load,
    loading,
    materialSampleSlug,
    page,
    pageCount,
    pageProducts,
    products,
    query,
    route,
    sampleDialog,
    selected,
    selectedSample,
    sort,
    visible,
  };
}
