<script setup lang="ts">
import { computed } from 'vue';
const props = defineProps<{ modelValue: Record<string, any>; busy: boolean }>();
const emit = defineEmits<{ 'update:modelValue': [value: Record<string, any>]; upload: [event: Event] }>();
function update(field: string, value: string) { emit('update:modelValue', { ...props.modelValue, [field]: value }); }
const images = computed(() => String(props.modelValue.images || '').split(',').map(url => url.trim()).filter(Boolean));
function move(index: number, direction: number) {
  const next = [...images.value], target = index + direction;
  if (target < 0 || target >= next.length) return;
  [next[index], next[target]] = [next[target]!, next[index]!];
  update('images', next.join(','));
}
function remove(index: number) { update('images', images.value.filter((_, position) => position !== index).join(',')); }
</script>
<template>
  <div class="product-editor"><p class="editor-intro">Bắt đầu với ảnh, tên và giá. Các thông tin khác có thể bổ sung bên dưới.</p><label class="upload-control">Chụp hoặc chọn ảnh<input type="file" accept="image/jpeg,image/png,image/webp" multiple :disabled="busy" @change="emit('upload', $event)"><small>Ảnh được tải lên máy chủ ngay khi chọn. Hãy lưu sản phẩm sau khi tải ảnh.</small></label><div v-if="images.length" class="editor-images"><div v-for="(url, index) in images" :key="`${url}-${index}`" class="editor-image"><img :src="url" :alt="`Ảnh sản phẩm ${index + 1}`"><div><button type="button" :disabled="busy || index === 0" :aria-label="`Đưa ảnh ${index + 1} lên trước`" @click="move(index, -1)">↑</button><button type="button" :disabled="busy || index === images.length - 1" :aria-label="`Đưa ảnh ${index + 1} xuống sau`" @click="move(index, 1)">↓</button><button type="button" :disabled="busy" :aria-label="`Bỏ ảnh ${index + 1} khỏi sản phẩm`" @click="remove(index)">×</button></div></div></div><div class="form-grid product-basic"><label>Tên sản phẩm<input :value="modelValue.name ?? ''" :disabled="busy" @input="update('name', ($event.target as HTMLInputElement).value)"></label><label>Giá bán<input :value="modelValue.price ?? ''" :disabled="busy" inputmode="decimal" @input="update('price', ($event.target as HTMLInputElement).value)"></label><label>Đơn vị tính<input :value="modelValue.unit ?? ''" :disabled="busy" @input="update('unit', ($event.target as HTMLInputElement).value)"></label></div><details class="editor-advanced"><summary>Thông tin bổ sung</summary><div class="form-grid"><label>Danh mục<input :value="modelValue.category ?? ''" :disabled="busy" @input="update('category', ($event.target as HTMLInputElement).value)"></label><label>Thương hiệu<input :value="modelValue.brand ?? ''" :disabled="busy" @input="update('brand', ($event.target as HTMLInputElement).value)"></label><label>Trạng thái công khai<select :value="String(modelValue.published ?? 'false')" :disabled="busy" @change="update('published', ($event.target as HTMLSelectElement).value)"><option value="false">Chưa công khai</option><option value="true">Công khai</option></select></label><label>Đường dẫn ảnh<input :value="modelValue.images ?? ''" :disabled="busy" @input="update('images', ($event.target as HTMLInputElement).value)"></label><label class="editor-description">Mô tả<textarea :value="modelValue.description ?? ''" :disabled="busy" rows="3" @input="update('description', ($event.target as HTMLTextAreaElement).value)"></textarea></label></div></details></div>
</template>

<style scoped src="./ProductFields.css"></style>
