<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { api } from '../core/api';
import { catalogGroups } from '../modules/catalog/groups';

type PublicRecord = { id: string; data: { name?: string; images?: string; price?: string | number; unit?: string; description?: string } };
const products = ref<PublicRecord[]>([]);
const projects = ref<PublicRecord[]>([]);
const productState = ref<'loading' | 'ready' | 'error'>('loading');
const projectState = ref<'loading' | 'ready' | 'error'>('loading');
const inquiry = ref({ name: '', phone: '', description: '' });
const inquiryState = ref<'idle' | 'sending' | 'success' | 'error'>('idle');
const index = ref<Record<string, number>>({});
function images(record: PublicRecord) { return String(record.data.images || '').split(',').map(url => url.trim()).filter(Boolean); }
function step(record: PublicRecord, direction: number) { const count = images(record).length; if (count) index.value[record.id] = ((index.value[record.id] || 0) + direction + count) % count; }
async function load() {
  const [productResult, projectResult] = await Promise.allSettled([api<PublicRecord[]>('/api/public/products'), api<PublicRecord[]>('/api/public/projects-public')]);
  if (productResult.status === 'fulfilled') { products.value = productResult.value; productState.value = 'ready'; } else productState.value = 'error';
  if (projectResult.status === 'fulfilled') { projects.value = projectResult.value; projectState.value = 'ready'; } else projectState.value = 'error';
}
let disposeMotion: (() => void) | undefined;
let disposed = false;
onMounted(() => {
  void load();
  void import('../modules/showroom/motion').then(({ startShowroomMotion }) => {
    if (!disposed) disposeMotion = startShowroomMotion();
  }).catch(() => { /* Content remains visible if motion cannot load. */ });
});
onBeforeUnmount(() => { disposed = true; disposeMotion?.(); });
async function send() {
  inquiryState.value = 'sending';
  try { await api('/api/public/inquiries', 'POST', inquiry.value); inquiry.value = { name: '', phone: '', description: '' }; inquiryState.value = 'success'; }
  catch { inquiryState.value = 'error'; }
}
</script>

<template>
  <div class="showroom">
    <section class="hero" aria-labelledby="hero-title">
      <div class="hero-content wrap" data-hero-content>
        <div class="eyebrow"><span></span> NHÔM KÍNH · CƠ KHÍ · NỘI THẤT</div>
        <h1 id="hero-title">Giải pháp nhôm kính<br>cho không gian bền đẹp.</h1>
        <p>Thiết kế, gia công và hoàn thiện các hạng mục nhôm kính, cơ khí theo nhu cầu của từng công trình.</p>
        <div class="hero-actions"><RouterLink class="button button-primary" to="/catalog">Khám phá sản phẩm</RouterLink><a class="button button-outline" href="#lien-he">Nhận tư vấn</a></div>
      </div>
      <div class="hero-bottom wrap"><span>THIẾT KẾ CHO KHÔNG GIAN CỦA BẠN</span><a href="#cau-chuyen" class="hero-scroll">Cuộn để khám phá <span aria-hidden="true">↓</span></a><span>Ảnh thực tế của Huân Lượng</span></div>
    </section>
    <div class="value-strip"><div class="wrap value-inner"><div><span>01</span><strong>Nhôm kính</strong><small>Giải pháp cho không gian mở</small></div><div><span>02</span><strong>Cơ khí</strong><small>Chỉn chu trong từng chi tiết</small></div><div><span>03</span><strong>Nội thất</strong><small>Phù hợp với nhu cầu sử dụng</small></div><a href="#lien-he">Trao đổi nhu cầu <span>↗</span></a></div></div>
    <section id="cau-chuyen" class="story-section"><div class="wrap story-layout"><div class="story-copy" data-reveal><div class="eyebrow dark"><span></span> KHÔNG GIAN ĐƯỢC TẠO NÊN TỪ CHI TIẾT</div><h2>Không gian đẹp bắt đầu<br>từ những chi tiết tốt.</h2><p>Từ khung cửa, vách kính đến các hạng mục cơ khí, mỗi lựa chọn đều góp phần tạo nên sự thuận tiện và hài hòa cho không gian sử dụng.</p><RouterLink class="story-link" to="/catalog">Khám phá giải pháp <span aria-hidden="true">↗</span></RouterLink></div><figure class="story-image" data-image-reveal><img src="/images/anhthat1.jpg" alt="Không gian nội thất với vách trang trí và tấm ốp" loading="lazy"><figcaption>ẢNH THỰC TẾ · HUÂN LƯỢNG</figcaption></figure><div class="story-side" aria-hidden="true">VẬT LIỆU · ÁNH SÁNG · KHÔNG GIAN</div></div></section>
    <section class="solutions-section section-pad"><div class="wrap"><div class="solutions-heading" data-reveal><div><div class="eyebrow dark"><span></span> GIẢI PHÁP CỦA HUÂN LƯỢNG</div><h2>Phù hợp với từng<br>không gian sử dụng.</h2></div><p>Khám phá các hướng giải pháp cho nhà ở và công trình, từ cửa kính đến những chi tiết hoàn thiện.</p></div><div class="solutions-grid"><article class="solution-card" data-image-reveal><img src="/images/reference-facade.webp" alt="Mặt ngoài nhà hiện đại với các mảng kính" loading="lazy"><div class="solution-copy"><span>NHÀ Ở & CÔNG TRÌNH</span><h3>Cửa nhôm kính</h3><p>Giải pháp cửa cho không gian thông thoáng và liền mạch.</p></div></article><article class="solution-card" data-image-reveal><img src="/images/reference-interior.webp" alt="Không gian bên trong nhìn qua vách kính" loading="lazy"><div class="solution-copy"><span>KHÔNG GIAN NỘI THẤT</span><h3>Vách và cửa kính</h3><p>Chia không gian, giữ sự kết nối và ánh sáng.</p></div></article><article class="solution-card" data-image-reveal><img src="/images/reference-evening.webp" alt="Khung cửa kính trong một công trình vào buổi tối" loading="lazy"><div class="solution-copy"><span>CHI TIẾT HOÀN THIỆN</span><h3>Cơ khí & phụ kiện</h3><p>Các hạng mục và phụ kiện phù hợp với nhu cầu sử dụng.</p></div></article></div><div class="solutions-foot"><span>Ảnh tham khảo từ Pexels, không phải ảnh công trình Huân Lượng.</span><RouterLink to="/catalog">Xem danh mục sản phẩm</RouterLink></div></div></section>
    <section class="browse-categories section-pad"><div class="wrap"><div class="section-heading" data-reveal><div><div class="eyebrow dark"><span></span> CATALOGUE</div><h2>Khám phá theo hạng mục.</h2></div><p>Cửa thủy lực, cửa vân gỗ, trần trang trí và các giải pháp khác cho công trình của bạn.</p></div><nav class="browse-grid" aria-label="Danh mục sản phẩm"><RouterLink v-for="group in catalogGroups" :key="group.id" :to="{ path: '/catalog', query: { nhom: group.id } }"><span>{{ group.label }}</span><span aria-hidden="true">→</span></RouterLink></nav></div></section>
    <section id="san-pham" class="products-section section-pad wrap">
      <div class="section-heading" data-reveal><div><div class="eyebrow dark"><span></span> SẢN PHẨM</div><h2>Sản phẩm nổi bật.</h2></div><p>Từ cửa nhôm kính đến các hạng mục cơ khí, khám phá sản phẩm phù hợp cho công trình của bạn.</p></div>
      <div v-if="productState === 'loading'" class="empty-state" role="status">Đang tải sản phẩm...</div>
      <div v-else-if="productState === 'error'" class="empty-state" role="status"><strong>Chưa thể tải sản phẩm.</strong><p>Vui lòng thử lại sau hoặc liên hệ để được tư vấn.</p><a href="tel:0976891209">Gọi 0976 891 209</a></div>
      <div v-else-if="!products.length" class="empty-state">Sản phẩm đang được cập nhật. Liên hệ với chúng tôi để tìm giải pháp phù hợp.</div>
      <div v-else class="product-grid"><article v-for="r in products" :key="r.id" class="product-card"><div class="product-image"><img v-if="images(r).length" :src="images(r)[index[r.id] || 0]" :alt="r.data.name || 'Sản phẩm'" loading="lazy"><div v-else class="image-placeholder">NHÔM KÍNH HUÂN LƯỢNG</div><div v-if="images(r).length > 1" class="image-controls"><button type="button" :aria-label="`Ảnh trước của ${r.data.name}`" @click="step(r,-1)">←</button><button type="button" :aria-label="`Ảnh tiếp theo của ${r.data.name}`" @click="step(r,1)">→</button></div></div><div class="product-info"><span>SẢN PHẨM</span><h3>{{ r.data.name }}</h3><p v-if="r.data.description">{{ r.data.description }}</p><strong v-if="r.data.price !== undefined && r.data.price !== null && r.data.price !== ''">{{ r.data.price }} đ<span v-if="r.data.unit"> / {{ r.data.unit }}</span></strong></div></article></div><RouterLink class="catalog-all-link" to="/catalog">Xem tất cả sản phẩm</RouterLink>
    </section>
    <section class="approach"><div class="wrap approach-inner"><div data-reveal><div class="eyebrow"><span></span> KHÔNG GIAN CỦA BẠN</div><h2>Từ ý tưởng<br>đến hoàn thiện.</h2><p>Mỗi công trình bắt đầu bằng một nhu cầu riêng. Hãy chia sẻ ý tưởng để cùng tìm ra giải pháp phù hợp với không gian của bạn.</p><a class="text-link" href="#lien-he">Bắt đầu trao đổi <span>↗</span></a></div><div class="approach-list" data-reveal><div><span>01</span><div><h3>Lắng nghe</h3><p>Chia sẻ nhu cầu và không gian của bạn.</p></div></div><div><span>02</span><div><h3>Lựa chọn</h3><p>Cùng tìm giải pháp và vật liệu phù hợp.</p></div></div><div><span>03</span><div><h3>Hoàn thiện</h3><p>Chăm chút từng chi tiết cho công trình.</p></div></div></div></div></section>
    <section id="cong-trinh" class="projects-section section-pad wrap"><div class="section-heading" data-reveal><div><div class="eyebrow dark"><span></span> CÔNG TRÌNH</div><h2>Công trình thực tế.</h2></div><p>Khám phá các công trình được chia sẻ từ Huân Lượng.</p></div><div class="real-project-grid"><figure><a href="/images/anhthat1.jpg" target="_blank" rel="noopener noreferrer" aria-label="Xem ảnh nội thất thực tế, mở trong tab mới"><img src="/images/anhthat1.jpg" alt="Không gian nội thất với vách trang trí" loading="lazy"></a><figcaption>Ốp trang trí nội thất</figcaption></figure><figure><a href="/images/anhthat2.jpg" target="_blank" rel="noopener noreferrer" aria-label="Xem ảnh cửa kính thực tế, mở trong tab mới"><img src="/images/anhthat2.jpg" alt="Cửa kính khung tối màu" loading="lazy"></a><figcaption>Cửa kính</figcaption></figure><figure><a href="/images/anhthat3.jpg" target="_blank" rel="noopener noreferrer" aria-label="Xem ảnh cửa vân gỗ thực tế, mở trong tab mới"><img src="/images/anhthat3.jpg" alt="Bộ cửa màu vân gỗ" loading="lazy"></a><figcaption>Cửa vân gỗ</figcaption></figure></div><div v-if="projectState === 'loading'" class="empty-state" role="status">Đang tải thêm công trình...</div><div v-else-if="projectState === 'error'" class="empty-state" role="status">Chưa thể tải thêm công trình. Vui lòng thử lại sau.</div><div v-else-if="!projects.length" class="empty-state">Các công trình khác đang được cập nhật.</div><div v-else class="project-grid"><article v-for="r in projects" :key="r.id" class="project-card"><img v-for="url in images(r)" :key="url" :src="url" :alt="r.data.name || 'Công trình'" loading="lazy"><h3>{{ r.data.name }}</h3><p>{{ r.data.description }}</p></article></div></section>
    <section id="lien-he" class="contact-section"><div class="wrap contact-inner"><div data-reveal><div class="eyebrow"><span></span> CÙNG BẮT ĐẦU</div><h2>Hãy chia sẻ<br>nhu cầu của bạn.</h2><p>Để lại thông tin và nhu cầu của bạn, hoặc liên hệ trực tiếp với Huân Lượng.</p><a class="contact-phone" href="tel:0976891209">0976 891 209</a></div><form class="inquiry-form" @submit.prevent="send"><label>Họ và tên<input v-model.trim="inquiry.name" required autocomplete="name" placeholder="Tên của bạn"></label><label>Số điện thoại<input v-model.trim="inquiry.phone" required type="tel" autocomplete="tel" placeholder="Số điện thoại liên hệ"></label><label>Nhu cầu của bạn<textarea v-model.trim="inquiry.description" required rows="3" placeholder="Bạn đang cần tư vấn về hạng mục nào?"></textarea></label><button class="button button-primary" :disabled="inquiryState === 'sending'">{{ inquiryState === 'sending' ? 'Đang gửi...' : 'Gửi yêu cầu tư vấn' }}</button><p v-if="inquiryState === 'success'" class="form-message" role="status">Đã gửi yêu cầu. Cảm ơn bạn đã liên hệ.</p><p v-if="inquiryState === 'error'" class="form-message" role="alert">Không gửi được yêu cầu. Vui lòng thử lại hoặc gọi trực tiếp.</p></form></div></section>
    <footer class="site-footer"><div class="wrap footer-inner"><div><strong>HUÂN LƯỢNG</strong><p>Nhôm kính · Cơ khí · Nội thất</p></div><div><span>LIÊN HỆ</span><a href="tel:0976891209">0976 891 209</a></div><a href="#main-content">Về đầu trang ↑</a></div></footer>
  </div>
</template>
