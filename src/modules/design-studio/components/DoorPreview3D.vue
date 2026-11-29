<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref, watch } from 'vue';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import type { DoorGeometry } from '../doorGeometry';

const props = defineProps<{ geometry: DoorGeometry }>();
const host = ref<HTMLElement | null>(null);
const unavailable = ref(false);
let renderer: THREE.WebGLRenderer | undefined;
let scene: THREE.Scene | undefined;
let camera: THREE.PerspectiveCamera | undefined;
let controls: OrbitControls | undefined;
let model: THREE.Group | undefined;
let observer: ResizeObserver | undefined;
function render() { if (renderer && scene && camera) renderer.render(scene, camera); }
function disposeModel() {
  if (!model) return;
  scene?.remove(model);
  model.traverse(object => {
    if (object instanceof THREE.Mesh) {
      object.geometry.dispose();
      const materials = Array.isArray(object.material) ? object.material : [object.material];
      materials.forEach(material => material.dispose());
    }
  });
  model = undefined;
}
function rebuild() {
  if (!scene) return;
  disposeModel();
  const { width, height, segments, color } = props.geometry;
  model = new THREE.Group();
  // These widths are screen-model styling, never real profile specifications.
  const frameMaterial = new THREE.MeshStandardMaterial({ color, metalness: 0.35, roughness: 0.5 });
  const glassMaterial = new THREE.MeshStandardMaterial({ color: 0xb7d0cf, transparent: true, opacity: 0.5, roughness: 0.3, side: THREE.DoubleSide });
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(width, height), glassMaterial);
  glass.position.set(width / 2, height / 2, 0); model.add(glass);
  for (const segment of segments) {
    const dx = segment.end.x - segment.start.x, dy = segment.end.y - segment.start.y;
    const bar = new THREE.Mesh(new THREE.BoxGeometry(Math.max(Math.abs(dx), 0.018), Math.max(Math.abs(dy), 0.018), 0.025), frameMaterial);
    bar.position.set((segment.start.x + segment.end.x) / 2, (segment.start.y + segment.end.y) / 2, 0.01);
    model.add(bar);
  }
  model.position.set(-width / 2, -height / 2, 0);
  scene.add(model); render();
}
function resize() {
  if (!host.value || !renderer || !camera) return;
  const width = host.value.clientWidth, height = host.value.clientHeight;
  if (!width || !height) return;
  renderer.setSize(width, height, false); camera.aspect = width / height; camera.updateProjectionMatrix(); render();
}
function contextLost(event: Event) { event.preventDefault(); unavailable.value = true; }
onMounted(() => {
  if (!host.value) return;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.domElement.addEventListener('webglcontextlost', contextLost);
    renderer.domElement.tabIndex = 0;
    renderer.domElement.setAttribute('aria-label', 'Mô hình cửa minh họa 3D. Dùng chuột hoặc thao tác chạm để xoay và thu phóng.');
    host.value.appendChild(renderer.domElement);
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(35, 1, 0.01, 100); camera.position.set(2.8, 2, 5);
    scene.add(new THREE.HemisphereLight(0xffffff, 0x73807e, 2));
    const light = new THREE.DirectionalLight(0xffffff, 2); light.position.set(3, 4, 5); scene.add(light);
    controls = new OrbitControls(camera, renderer.domElement); controls.enableDamping = false; controls.addEventListener('change', render);
    controls.minDistance = 2; controls.maxDistance = 12; controls.listenToKeyEvents(renderer.domElement); controls.update();
    observer = new ResizeObserver(resize); observer.observe(host.value);
    rebuild(); resize();
  } catch { unavailable.value = true; }
});
watch(() => props.geometry, rebuild);
onBeforeUnmount(() => {
  observer?.disconnect(); controls?.removeEventListener('change', render); controls?.dispose(); disposeModel();
  if (renderer) { renderer.domElement.removeEventListener('webglcontextlost', contextLost); renderer.dispose(); renderer.domElement.remove(); }
});
</script>
<template><div class="door-3d" ref="host"><p v-if="unavailable" class="door-3d-error" role="status">Thiết bị không hỗ trợ xem 3D. Vui lòng chuyển về chế độ 2D.</p></div></template>

<style scoped src="./DoorPreview3D.css"></style>
