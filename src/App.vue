<script setup lang="ts">
import { ref, watch } from 'vue';
import { useRoute } from 'vue-router';
const route = useRoute();
const menuOpen = ref(false);
watch(() => route.fullPath, () => { menuOpen.value = false; });
</script>

<template>
  <div class="app-shell">
    <a class="skip-link" href="#main-content">Chuyển đến nội dung</a>
    <header class="site-header">
      <RouterLink class="brand" to="/" aria-label="Nhôm kính Huân Lượng - trang chủ">
        <img class="brand-logo" src="/images/logo.jpg" alt="" width="64" height="64">
        <span><strong>NHÔM KÍNH HUÂN LƯỢNG</strong><small>NHÔM KÍNH & CƠ KHÍ</small></span>
      </RouterLink>
      <button class="menu-toggle" type="button" :aria-expanded="menuOpen" aria-controls="main-nav" @click="menuOpen = !menuOpen">{{ menuOpen ? 'Đóng' : 'Menu' }} <span aria-hidden="true">{{ menuOpen ? '×' : '☰' }}</span></button>
      <nav id="main-nav" class="main-nav" :class="{ 'is-open': menuOpen }" aria-label="Điều hướng chính">
        <RouterLink to="/">Trang chủ</RouterLink>
        <RouterLink to="/catalog">Sản phẩm</RouterLink>
        <a href="/#cong-trinh" @click="menuOpen = false">Công trình</a>
        <RouterLink to="/tools">Công cụ thiết kế</RouterLink>
        <RouterLink to="/admin">Quản trị</RouterLink>
      </nav>
      <a class="header-contact" href="tel:0976891209"><span>Liên hệ tư vấn</span><strong>0976 891 209</strong></a>
    </header>
    <main id="main-content"><RouterView /></main>
  </div>
</template>
