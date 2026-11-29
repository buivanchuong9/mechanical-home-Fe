<script setup lang="ts">
import { computed, ref } from 'vue';
import { catalogGroups } from '../../modules/catalog/groups';
import { materialSamples } from '../../modules/catalog/samples';
import { imageUrls } from '../../modules/catalog/types';
import { useCatalog } from './useCatalog';

const {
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
} = useCatalog();

const bookProduct = computed(() => pageProducts.value[0]);
const bookTurnDirection = ref<'next' | 'previous'>('next');

function turnBook(direction: 'next' | 'previous') {
  const nextPage = page.value + (direction === 'next' ? 1 : -1);
  if (nextPage < 1 || nextPage > pageCount.value) return;
  bookTurnDirection.value = direction;
  page.value = nextPage;
}
</script>
<template>
  <div class="catalog-page">
    <div class="catalog-top wrap">
      <RouterLink to="/">Trang chủ</RouterLink><span>/</span>
      <RouterLink to="/catalog">Sản phẩm</RouterLink>
      <template v-if="route.params.id"><span>/</span><span>Chi tiết</span></template>
    </div>
    <div class="wrap catalog-content">
      <section v-if="!route.params.id" class="catalog-topics" aria-label="Nhóm sản phẩm">
        <div class="catalog-topics-intro">
          <div>
            <div class="eyebrow dark"><span></span> DANH MỤC GIẢI PHÁP</div>
            <h1>Chọn hạng mục bạn quan tâm.</h1>
          </div>
          <p>Tìm cửa, vật liệu hoàn thiện và phụ kiện phù hợp cho công trình của bạn.</p>
        </div>
        <nav class="catalog-topic-list" aria-label="Lọc theo nhóm">
          <RouterLink :to="{ path: '/catalog' }" :class="{ active: !activeGroup }">Tất cả hạng mục</RouterLink>
        </nav>
        <div class="catalog-topic-grid">
          <RouterLink
            v-for="(group, index) in catalogGroups"
            :key="group.id"
            class="catalog-topic-card"
            :class="{ active: activeGroup === group.id }"
            :to="{ path: '/catalog', query: { nhom: group.id } }"
            :aria-label="`Xem sản phẩm thuộc hạng mục ${group.label}`"
            :aria-current="activeGroup === group.id ? 'page' : undefined"
            :style="{ animationDelay: `${index * 55}ms` }"
          >
            <img :src="group.image" alt="" loading="lazy" decoding="async">
            <span class="catalog-topic-card-title">{{ group.label }}</span>
            <span class="catalog-topic-card-arrow" aria-hidden="true">↗</span>
          </RouterLink>
        </div>
        <p class="catalog-topic-note">Chọn hạng mục để lọc sản phẩm. Ảnh mang tính tham khảo; mẫu và cấu hình thực tế có thể khác.</p>
      </section>

      <section v-if="!route.params.id && (!activeGroup || activeGroup === 'van-go' || activeGroup === 'tran-trang-tri')" class="material-samples">
        <div class="material-samples-heading">
          <div>
            <div class="eyebrow dark"><span></span> MẪU THỰC TẾ</div>
            <h2>Mẫu vật liệu & màu sắc</h2>
          </div>
          <p>Chọn mẫu để xem thông tin và ảnh chi tiết. Liên hệ xưởng để xác nhận vật liệu, giá và tình trạng.</p>
        </div>
        <div class="material-sample-grid">
          <RouterLink v-for="sample in materialSamples" :key="sample.code" class="material-sample-card" :to="`/catalog/${materialSampleSlug(sample.code)}`" :aria-label="`Xem chi tiết mẫu ${sample.code}`">
            <div class="material-sample-image">
              <img :src="sample.image" :alt="`Mẫu vật liệu ${sample.code}`" loading="lazy">
              <span class="material-sample-cta">Xem chi tiết <span aria-hidden="true">→</span></span>
            </div>
            <span class="material-sample-title">Mẫu {{ sample.code }}<span aria-hidden="true">→</span></span>
          </RouterLink>
        </div>
        <a class="material-contact" href="tel:0976891209">Liên hệ tư vấn mẫu · 0976 891 209</a>
      </section>

      <template v-if="selectedSample">
        <section class="sample-product-page">
          <div class="sample-page-heading">
            <div class="sample-breadcrumb">
              <span>Mẫu vật liệu</span><i>/</i><strong>{{ selectedSample.code }}</strong>
            </div>
          </div>
          <div class="catalog-detail material-detail">
            <div class="sample-visual">
              <div class="sample-visual-topline"><span>Ảnh chụp tại xưởng</span></div>
              <img :src="selectedSample.image" :alt="`Ảnh thực tế mẫu vật liệu ${selectedSample.code}`">
              <span class="sample-visual-caption">Mẫu {{ selectedSample.code }}</span>
              <button class="sample-expand-button" type="button" @click="sampleDialog?.showModal()">Phóng to ảnh</button>
            </div>
            <div class="detail-copy material-detail-copy">
              <p class="material-detail-code">Mã mẫu: {{ selectedSample.code }}</p>
              <h1>Mẫu {{ selectedSample.code }}</h1>
              <p class="detail-description">Ảnh mẫu vật liệu thực tế do xưởng cung cấp. Màu sắc hiển thị có thể khác đôi chút tùy ánh sáng và màn hình; vui lòng liên hệ để xem mẫu và xác nhận thông tin trước khi đặt.</p>
              <div class="material-facts">
                <div><span>Mã mẫu</span><strong>{{ selectedSample.code }}</strong></div>
                <div><span>Thông tin vật liệu</span><strong>Liên hệ xưởng để xác nhận</strong></div>
                <div><span>Giá & tình trạng</span><strong>Vui lòng yêu cầu tư vấn</strong></div>
              </div>
              <div class="sample-contact-card">
                <span class="sample-contact-kicker">Tư vấn trực tiếp từ xưởng</span>
                <strong>Cần tư vấn thêm về mẫu này?</strong>
                <p>Gọi cho Huân Lượng để được xác nhận mẫu, vật liệu và báo giá.</p>
                <a class="button button-primary" href="tel:0976891209">Gọi 0976 891 209</a>
              </div>
              <RouterLink class="material-back-link" to="/catalog">← Quay lại danh mục sản phẩm</RouterLink>
            </div>
          </div>
          <dialog ref="sampleDialog" class="sample-lightbox" :aria-label="`Ảnh phóng to mẫu ${selectedSample.code}`" @keydown.esc.prevent="sampleDialog?.close()">
            <button type="button" class="sample-lightbox-close" aria-label="Đóng ảnh phóng to" @click="sampleDialog?.close()">Đóng ảnh</button>
            <img :src="selectedSample.image" :alt="`Ảnh phóng to mẫu vật liệu ${selectedSample.code}`">
          </dialog>
          <section class="other-samples">
            <div class="other-samples-heading">
              <h2>Khám phá thêm mẫu vật liệu</h2>
              <RouterLink to="/catalog">Xem tất cả mẫu <span aria-hidden="true">→</span></RouterLink>
            </div>
            <div class="material-sample-grid">
              <RouterLink v-for="sample in materialSamples.filter(item => item.code !== selectedSample?.code)" :key="sample.code" class="material-sample-card" :to="`/catalog/${materialSampleSlug(sample.code)}`">
                <div class="material-sample-image"><img :src="sample.image" :alt="`Mẫu vật liệu ${sample.code}`" loading="lazy"></div>
                <span class="material-sample-title">Mẫu {{ sample.code }}<span aria-hidden="true">→</span></span>
              </RouterLink>
            </div>
          </section>
        </section>
      </template>

      <div v-else-if="loading" class="empty-state" role="status">Đang tải sản phẩm...</div>
      <div v-else-if="error" class="empty-state" role="alert">
        <strong>Chưa thể tải sản phẩm.</strong>
        <p>Vui lòng thử lại hoặc liên hệ để được tư vấn.</p>
        <button class="catalog-retry" @click="load">Thử lại</button>
      </div>
      <template v-else-if="route.params.id">
        <div v-if="!selected" class="empty-state">Không tìm thấy sản phẩm. <RouterLink to="/catalog">Xem danh mục</RouterLink></div>
        <div v-else class="catalog-detail">
          <div class="detail-gallery">
            <img v-if="imageUrls(selected).length" :src="imageUrls(selected)[imageIndex] || imageUrls(selected)[0]" :alt="selected.data.name || 'Sản phẩm'">
            <div v-else class="image-placeholder">NHÔM KÍNH HUÂN LƯỢNG</div>
            <div v-if="imageUrls(selected).length > 1" class="detail-thumbnails">
              <button v-for="(url, i) in imageUrls(selected)" :key="i" :aria-label="`Xem ảnh ${i + 1}`" :aria-pressed="imageIndex === i" @click="imageIndex = i"><img :src="url" alt=""></button>
            </div>
          </div>
          <div class="detail-copy">
            <div class="eyebrow dark"><span></span> SẢN PHẨM</div>
            <h1>{{ selected.data.name }}</h1>
            <p v-if="selected.data.category" class="detail-category">{{ selected.data.category }}</p>
            <p v-if="selected.data.price !== undefined && selected.data.price !== null && selected.data.price !== ''" class="detail-price">{{ selected.data.price }} đ <small v-if="selected.data.unit">/ {{ selected.data.unit }}</small></p>
            <p v-else>Liên hệ để biết giá.</p>
            <p class="detail-description">{{ selected.data.description }}</p>
            <a class="button button-primary" href="/#lien-he">Yêu cầu tư vấn</a>
            <a class="detail-phone" href="tel:0976891209">Gọi 0976 891 209</a>
          </div>
        </div>
      </template>
      <template v-else>
        <div class="section-heading catalog-heading">
          <div>
            <div class="eyebrow dark"><span></span> KHÁM PHÁ SẢN PHẨM</div>
            <h2>Sản phẩm cho<br>không gian của bạn.</h2>
          </div>
          <p>Khám phá các sản phẩm hiện có và liên hệ để được tư vấn phù hợp với công trình.</p>
        </div>
        <div class="catalog-filters">
          <label>Tìm kiếm<input v-model="query" type="search" placeholder="Tên sản phẩm, thương hiệu..."></label>
          <label>Danh mục<select v-model="category"><option value="">Tất cả danh mục</option><option v-for="item in categories" :key="item" :value="item">{{ item }}</option></select></label>
          <label>Sắp xếp<select v-model="sort"><option value="default">Mặc định</option><option value="name">Tên sản phẩm</option></select></label>
          <span>{{ visible.length }} sản phẩm</span>
        </div>
        <div v-if="!visible.length" class="empty-state">{{ products.length ? 'Chưa tìm thấy sản phẩm phù hợp. Hãy thử nhóm khác hoặc liên hệ để xem thêm mẫu.' : 'Sản phẩm đang được cập nhật. Liên hệ để xem thêm mẫu.' }}</div>
        <div v-else class="catalog-book">
          <div class="catalog-book-header">
            <span>DANH MỤC SẢN PHẨM</span>
            <span aria-live="polite">TRANG {{ String(page).padStart(2, '0') }} <i>/</i> {{ String(pageCount).padStart(2, '0') }}</span>
          </div>
          <Transition :name="`catalog-book-${bookTurnDirection}`" mode="out-in">
            <article v-if="bookProduct" :key="bookProduct.id" class="catalog-book-spread">
              <div class="catalog-book-image-page">
                <div class="catalog-book-page-label">
                  <span>{{ bookProduct.data.category || 'SẢN PHẨM' }}</span>
                  <span>{{ String(page).padStart(2, '0') }}</span>
                </div>
                <div class="catalog-book-image">
                  <img v-if="imageUrls(bookProduct).length" :src="imageUrls(bookProduct)[0]" :alt="bookProduct.data.name || 'Sản phẩm'" loading="lazy">
                  <div v-else class="image-placeholder">NHÔM KÍNH HUÂN LƯỢNG</div>
                </div>
                <p class="catalog-book-image-caption">Hình ảnh sản phẩm · Huân Lượng</p>
              </div>
              <div class="catalog-book-info-page">
                <div class="catalog-book-edition">THÔNG TIN SẢN PHẨM</div>
                <h3>{{ bookProduct.data.name || 'Sản phẩm Huân Lượng' }}</h3>
                <p class="catalog-book-description">{{ bookProduct.data.description || 'Liên hệ Huân Lượng để được tư vấn thông tin chi tiết và lựa chọn sản phẩm phù hợp với công trình của bạn.' }}</p>
                <div class="catalog-book-facts">
                  <div><span>Danh mục</span><strong>{{ bookProduct.data.category || 'Sản phẩm' }}</strong></div>
                  <div v-if="bookProduct.data.brand"><span>Thương hiệu</span><strong>{{ bookProduct.data.brand }}</strong></div>
                </div>
                <div class="catalog-book-price">
                  <span>GIÁ THAM KHẢO</span>
                  <strong v-if="bookProduct.data.price !== undefined && bookProduct.data.price !== null && bookProduct.data.price !== ''">
                    {{ bookProduct.data.price }} đ<small v-if="bookProduct.data.unit"> / {{ bookProduct.data.unit }}</small>
                  </strong>
                  <strong v-else>Liên hệ để biết giá</strong>
                </div>
                <RouterLink class="catalog-book-detail-link" :to="'/catalog/' + encodeURIComponent(bookProduct.id)">
                  Xem chi tiết sản phẩm <span aria-hidden="true">→</span>
                </RouterLink>
              </div>
            </article>
          </Transition>
          <nav class="catalog-book-controls" aria-label="Lật trang sản phẩm">
            <button type="button" :disabled="page === 1" @click="turnBook('previous')">
              <span aria-hidden="true">←</span> Trang trước
            </button>
            <span class="catalog-book-page-count">{{ String(page).padStart(2, '0') }} <i>/</i> {{ String(pageCount).padStart(2, '0') }}</span>
            <button type="button" :disabled="page === pageCount" @click="turnBook('next')">
              Trang sau <span aria-hidden="true">→</span>
            </button>
          </nav>
          <div class="catalog-book-footer">
            <span>NHÔM KÍNH HUÂN LƯỢNG</span>
            <span>Khám phá sản phẩm · {{ visible.length }} sản phẩm</span>
          </div>
        </div>
      </template>
    </div>
  </div>
</template>

<style scoped src="./Catalog.css"></style>
