<script setup lang="ts">
import { defineAsyncComponent } from 'vue';
import DesignCanvas from '../../modules/design-studio/components/DesignCanvas.vue';
import { useTools } from './useTools';

const DoorPreview3D = defineAsyncComponent(() => import('../../modules/design-studio/components/DoorPreview3D.vue'));
const {
  area, calculateCuts, checkPrice, color, cuttingValid, cutError, cutLoading, cutResult, cuts,
  dimensionsValid, doorError, doorGeometry, estimate, height, kerf, panelLabel, panels, parsedCuts,
  priceError, priceLoading, priceResult, pricingValid, quantity, rate, stock, templateLabel,
  templates, type, view3d, width,
} = useTools();
</script>

<template>
  <div class="studio-page">
    <div class="studio-heading"><div><div class="workshop-kicker">HUÂN LƯỢNG / CÔNG CỤ</div><h1>Phác thảo không gian.</h1><p>Điều chỉnh kích thước và xem nhanh một phương án khung cơ bản.</p></div><RouterLink to="/admin" class="workshop-secondary">Về quản lý xưởng</RouterLink></div>
    <div class="studio-warning"><strong>Lưu ý:</strong> Mỗi hạng mục có hình phác thảo riêng. Có thể kéo thả thành phần để trao đổi ý tưởng với chủ nhà và thợ; bản vẽ này không thay thế bản vẽ kỹ thuật hoặc thông số gia công.</div>
    <div class="studio-layout">
      <section class="studio-controls">
        <div class="studio-section-title"><span>THIẾT LẬP</span><h2>Thông số phác thảo</h2></div>
        <label>Loại hạng mục
          <select v-model="type">
            <option v-for="item in templates" :key="item[0]" :value="item[0]">{{ item[1] }}</option>
          </select>
        </label>
        <div class="studio-fields">
          <label>Chiều rộng / dài <span>mm</span><input v-model.number="width" type="number" min="1" step="1"></label>
          <label>Chiều cao / rộng <span>mm</span><input v-model.number="height" type="number" min="1" step="1"></label>
          <label>{{ panelLabel }} <span>1–20</span><input v-model.number="panels" type="number" min="1" max="20" step="1"></label>
          <label>Màu khung<input v-model="color" type="color"></label>
        </div>
        <p v-if="type === 'door' && doorError" class="studio-validation" role="status">{{ doorError }}</p>
        <p v-else-if="!dimensionsValid" class="studio-validation" role="status">Nhập kích thước hợp lệ và số lượng từ 1 đến 20.</p>
        <div class="studio-divider"></div>
        <div class="studio-section-title"><span>ƯỚC TÍNH</span><h2>Giá theo diện tích</h2></div>
        <div class="studio-fields">
          <label>Số lượng<input v-model.number="quantity" type="number" min="1" step="1"></label>
          <label>Đơn giá <span>đ / m²</span><input v-model.number="rate" type="number" min="0" step="any"></label>
        </div>
        <p v-if="!pricingValid" class="studio-validation">Nhập số lượng nguyên lớn hơn 0 và đơn giá không âm.</p>
        <div class="estimate">
          <span>Ước tính theo số liệu nhập</span>
          <strong>{{ pricingValid ? estimate.toLocaleString('vi-VN') + ' đ' : '—' }}</strong>
          <small>Chưa bao gồm các chi phí khác; không phải báo giá chính thức.</small>
        </div>
        <button class="workshop-primary studio-button" :disabled="!pricingValid || priceLoading" @click="checkPrice">
          {{ priceLoading ? 'Đang kiểm tra...' : 'Kiểm tra giá qua API' }}
        </button>
        <p v-if="priceError" class="studio-validation" role="alert">{{ priceError }}</p>
        <div v-if="priceResult" class="studio-result" role="status">Diện tích tổng: {{ priceResult.area.toLocaleString('vi-VN') }} m²<br>Giá theo API: {{ priceResult.total.toLocaleString('vi-VN') }} đ</div>
      </section>
      <section class="studio-viewport">
        <div class="viewport-head">
          <div>
            <span>XEM TRƯỚC {{ type === 'door' && view3d ? '3D' : '2D' }}</span>
            <h2>Phác thảo {{ templateLabel }}</h2>
          </div>
          <span>MINH HỌA</span>
        </div>
        <div v-if="type === 'door'" class="door-view-toggle" role="group" aria-label="Chế độ xem">
          <button type="button" :aria-pressed="!view3d" @click="view3d = false">2D</button>
          <button type="button" :aria-pressed="view3d" @click="view3d = true">3D</button>
          <span>3D là khung cơ bản; các chi tiết kéo thả chỉ hiển thị ở chế độ 2D.</span>
        </div>
        <div class="drawing-area drawing-area-editor">
          <DoorPreview3D v-if="type === 'door' && view3d && doorGeometry" :geometry="doorGeometry" />
          <DesignCanvas
            v-show="dimensionsValid && !(type === 'door' && view3d)"
            :type="type"
            :width="width"
            :height="height"
            :panels="panels"
            :color="color"
          />
          <p v-if="!dimensionsValid">Nhập thông số hợp lệ để xem phác thảo.</p>
        </div>
        <div class="viewport-footer">
          <div><span>DIỆN TÍCH</span><strong>{{ dimensionsValid ? area.toFixed(3) + ' m²' : '—' }}</strong></div>
          <div><span>{{ panelLabel.toLocaleUpperCase('vi-VN') }}</span><strong>{{ dimensionsValid ? panels : '—' }}</strong></div>
          <div><span>TRẠNG THÁI</span><strong>Chỉ xem trước</strong></div>
        </div>
      </section>
    </div>
    <section class="cutting-panel"><div><div class="workshop-kicker">VẬT TƯ</div><h2>Tính phương án cắt</h2><p>Nhập chiều dài cây và các đoạn cần cắt. Kết quả được tính bởi API của hệ thống.</p></div><div><div class="cutting-fields"><label>Chiều dài cây (mm)<input v-model.number="stock" type="number" min="1" step="1"></label><label>Hao hụt mỗi nhát (mm)<input v-model.number="kerf" type="number" min="0" step="1"></label><label>Các đoạn (mm), cách nhau bằng dấu phẩy<input v-model="cuts" type="text" inputmode="decimal"></label></div><p v-if="!cuttingValid" class="studio-validation">Dùng số nguyên mm; tối đa 1.000 đoạn, mỗi đoạn cộng hao hụt không vượt chiều dài cây.</p><button class="workshop-primary" :disabled="!cuttingValid || cutLoading" @click="calculateCuts">{{ cutLoading ? 'Đang tính...' : 'Tính phương án' }}</button><p v-if="cutError" class="studio-validation" role="alert">{{ cutError }}</p><div v-if="cutResult" class="cut-results" role="status"><h3>{{ cutResult.count }} cây vật liệu</h3><p>Phương án gần đúng theo thuật toán first-fit decreasing; hao hụt lưỡi cưa tính cho mỗi đoạn.</p><div v-for="(bar, index) in cutResult.bars" :key="index" class="cut-bar"><strong>Cây {{ index + 1 }}</strong><div class="cut-bar-segments"><span v-for="(piece, pieceIndex) in bar.pieces" :key="pieceIndex" :style="{ flexGrow: piece }">{{ piece }}</span><span v-if="bar.remaining > 0" class="cut-remainder" :style="{ flexGrow: bar.remaining }">{{ bar.remaining }}</span></div><small>Còn lại: {{ bar.remaining }} mm</small></div></div></div></section>
  </div>
</template>

<style scoped src="./Tools.css"></style>
