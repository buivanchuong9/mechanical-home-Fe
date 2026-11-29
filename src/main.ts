import { createApp } from 'vue';
import { createPinia } from 'pinia';
import { createRouter, createWebHistory } from 'vue-router';
import App from './App.vue';
import './style.css';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: () => import('./pages/showroom/Showroom.vue'), meta: { title: 'Nhôm Kính Huân Lượng' } },
    { path: '/catalog/:id?', component: () => import('./pages/catalog/Catalog.vue'), meta: { title: 'Sản phẩm | Nhôm Kính Huân Lượng' } },
    { path: '/admin/:module?', component: () => import('./pages/admin/Admin.vue'), meta: { title: 'Quản lý xưởng | Huân Lượng' } },
    { path: '/tools', component: () => import('./pages/tools/Tools.vue'), meta: { title: 'Công cụ thiết kế | Huân Lượng' } },
    { path: '/:pathMatch(.*)*', component: () => import('./pages/not-found/NotFound.vue'), meta: { title: 'Không tìm thấy trang | Huân Lượng' } },
  ],
  scrollBehavior(to, _from, savedPosition) { return savedPosition || (to.hash ? { el: to.hash } : { top: 0 }); },
});
router.afterEach(to => { document.title = String(to.meta.title || 'Nhôm Kính Huân Lượng'); });
createApp(App).use(createPinia()).use(router).mount('#app');
