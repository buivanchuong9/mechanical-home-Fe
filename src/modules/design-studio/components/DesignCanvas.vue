<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue';
import { createCanvasFrame, getDesignTemplate, type DesignMarkKind, type DesignType } from '../designTypes';
import './DesignCanvas.css';

type DesignMark = { id: number; kind: DesignMarkKind; x: number; y: number };
type CanvasPoint = { x: number; y: number };
type DragState = { id: number; pointerId: number; start: CanvasPoint; origin: CanvasPoint };

const props = defineProps<{
  type: DesignType;
  width: number;
  height: number;
  panels: number;
  color: string;
}>();

const svg = ref<SVGSVGElement | null>(null);
const selectedId = ref<number | null>(null);
const draggedTool = ref<DesignMarkKind | null>(null);
const frame = computed(() => createCanvasFrame(props.width, props.height));
const template = computed(() => getDesignTemplate(props.type));
const panelCount = computed(() => Number.isInteger(props.panels) ? Math.min(20, Math.max(1, props.panels)) : 1);
const panelsArray = computed(() => Array.from({ length: panelCount.value }, (_, index) => index));
const divisions = computed(() => Array.from({ length: Math.max(0, panelCount.value - 1) }, (_, index) => index + 1));
const gridRowCount = computed(() => Math.max(2, Math.min(20, Math.round(panelCount.value * frame.value.height / frame.value.width))));
const gridRows = computed(() => Array.from({ length: Math.max(0, gridRowCount.value - 1) }, (_, index) => index + 1));
const drawings = reactive<Record<DesignType, DesignMark[]>>({
  door: [],
  window: [],
  roller: [],
  ceiling: [],
  railing: [],
  stairs: [],
  fence: [],
  gate: [],
  partition: [],
});
const marks = computed(() => drawings[props.type]);
let nextId = 0;
let drag: DragState | null = null;

const doorLeaves = computed(() => panelsArray.value.map(index => {
  const leafWidth = frame.value.width / panelCount.value;
  const left = frame.value.x + leafWidth * index;
  const right = left + leafWidth;
  return {
    left,
    right,
    handleX: index % 2 === 0 ? right - leafWidth * .12 : left + leafWidth * .12,
    swing: `M ${left} ${frame.value.y + frame.value.height} A ${leafWidth * .55} ${frame.value.height * .5} 0 0 ${index % 2 === 0 ? 0 : 1} ${right} ${frame.value.y + frame.value.height}`,
  };
}));

const rollerSlats = computed(() => Array.from({ length: panelCount.value }, (_, index) => index + 1));
const railingPosts = computed(() => Array.from({ length: panelCount.value + 1 }, (_, index) => index));
const fencePickets = computed(() => panelsArray.value.map(index => {
  const width = Math.min(16, frame.value.width * .72 / panelCount.value);
  const x = frame.value.x + frame.value.width * .14 + frame.value.width * .72 * (index + .5) / panelCount.value - width / 2;
  const top = frame.value.y + frame.value.height * .28 + (index % 2 ? 10 : 0);
  const bottom = frame.value.y + frame.value.height * .83;
  return { path: `M ${x} ${bottom} L ${x} ${top + 8} L ${x + width / 2} ${top} L ${x + width} ${top + 8} L ${x + width} ${bottom}` };
}));

const stairGeometry = computed(() => {
  const count = panelCount.value;
  const x = frame.value.x + frame.value.width * .06;
  const bottom = frame.value.y + frame.value.height * .88;
  const run = frame.value.width * .82 / count;
  const rise = frame.value.height * .68 / count;
  let steps = `M ${x} ${bottom}`;
  for (let index = 0; index < count; index++) steps += ` h ${run} v ${-rise}`;
  const endX = x + run * count;
  const endY = bottom - rise * count;
  const balusters = Array.from({ length: Math.min(count, 7) }, (_, index) => {
    const step = Math.floor((index + 1) * count / (Math.min(count, 7) + 1));
    const bx = x + step * run;
    const by = bottom - (step + 1) * rise;
    return { x: bx, bottom: by - rise * .7 };
  });
  return {
    outline: `${steps} L ${endX} ${bottom} L ${x} ${bottom} Z`,
    handrail: `M ${x + run * .2} ${bottom - rise * .9} L ${endX} ${endY - rise * .9}`,
    balusters,
  };
});

watch(() => props.type, () => {
  selectedId.value = null;
  draggedTool.value = null;
  drag = null;
});

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function pointInCanvas(event: { clientX: number; clientY: number }): CanvasPoint | null {
  const element = svg.value;
  const matrix = element?.getScreenCTM();
  if (!element || !matrix) return null;
  const point = element.createSVGPoint();
  point.x = event.clientX;
  point.y = event.clientY;
  const transformed = point.matrixTransform(matrix.inverse());
  return { x: transformed.x, y: transformed.y };
}

function addMark(kind: DesignMarkKind, point?: CanvasPoint) {
  if (marks.value.length >= 40) return;
  const sameKindCount = marks.value.filter(mark => mark.kind === kind).length;
  const spread = clamp((sameKindCount + 1) / (sameKindCount + 2), .18, .82);
  const normalized = point
    ? {
        x: clamp((point.x - frame.value.x) / frame.value.width, .08, .92),
        y: clamp((point.y - frame.value.y) / frame.value.height, .08, .92),
      }
    : {
        x: kind === 'vertical' ? spread : .5 + (sameKindCount % 3 - 1) * .12,
        y: kind === 'horizontal' ? spread : kind === 'opening' ? .56 : .7,
      };
  const mark = { id: ++nextId, kind, ...normalized };
  marks.value.push(mark);
  selectedId.value = mark.id;
}

function startPaletteDrag(event: DragEvent, kind: DesignMarkKind) {
  draggedTool.value = kind;
  if (event.dataTransfer) {
    event.dataTransfer.effectAllowed = 'copy';
    event.dataTransfer.setData('text/plain', kind);
  }
}

function dropTool(event: DragEvent) {
  event.preventDefault();
  const kind = draggedTool.value;
  const point = pointInCanvas(event);
  if (kind && point) addMark(kind, point);
  draggedTool.value = null;
}

function startMarkDrag(event: PointerEvent, mark: DesignMark) {
  if (event.button !== 0) return;
  const point = pointInCanvas(event);
  if (!point) return;
  event.preventDefault();
  selectedId.value = mark.id;
  drag = {
    id: mark.id,
    pointerId: event.pointerId,
    start: point,
    origin: { x: mark.x, y: mark.y },
  };
  svg.value?.setPointerCapture(event.pointerId);
}

function moveMark(event: PointerEvent) {
  if (!drag || drag.pointerId !== event.pointerId) return;
  const point = pointInCanvas(event);
  const mark = marks.value.find(item => item.id === drag?.id);
  if (!point || !mark) return;
  const dx = (point.x - drag.start.x) / frame.value.width;
  const dy = (point.y - drag.start.y) / frame.value.height;
  if (mark.kind === 'vertical') mark.x = clamp(drag.origin.x + dx, .06, .94);
  else if (mark.kind === 'horizontal') mark.y = clamp(drag.origin.y + dy, .06, .94);
  else {
    mark.x = clamp(drag.origin.x + dx, .16, .84);
    mark.y = clamp(drag.origin.y + dy, .2, .8);
  }
}

function endMarkDrag(event: PointerEvent) {
  if (!drag || drag.pointerId !== event.pointerId) return;
  if (svg.value?.hasPointerCapture(event.pointerId)) svg.value.releasePointerCapture(event.pointerId);
  drag = null;
}

function removeMark(id: number) {
  const index = marks.value.findIndex(mark => mark.id === id);
  if (index >= 0) marks.value.splice(index, 1);
  if (selectedId.value === id) selectedId.value = null;
}

function removeSelected() {
  if (selectedId.value !== null) removeMark(selectedId.value);
}

function moveWithKeyboard(event: KeyboardEvent, mark: DesignMark) {
  const step = event.shiftKey ? .05 : .015;
  if (event.key === 'Delete' || event.key === 'Backspace') {
    event.preventDefault();
    removeMark(mark.id);
  } else if (event.key.startsWith('Arrow')) {
    event.preventDefault();
    selectedId.value = mark.id;
    if (mark.kind === 'vertical') {
      if (event.key === 'ArrowLeft') mark.x = clamp(mark.x - step, .06, .94);
      if (event.key === 'ArrowRight') mark.x = clamp(mark.x + step, .06, .94);
    } else if (mark.kind === 'horizontal') {
      if (event.key === 'ArrowUp') mark.y = clamp(mark.y - step, .06, .94);
      if (event.key === 'ArrowDown') mark.y = clamp(mark.y + step, .06, .94);
    } else {
      if (event.key === 'ArrowLeft') mark.x = clamp(mark.x - step, .16, .84);
      if (event.key === 'ArrowRight') mark.x = clamp(mark.x + step, .16, .84);
      if (event.key === 'ArrowUp') mark.y = clamp(mark.y - step, .2, .8);
      if (event.key === 'ArrowDown') mark.y = clamp(mark.y + step, .2, .8);
    }
  }
}

function markLabel(mark: DesignMark) {
  return template.value.tools.find(tool => tool.kind === mark.kind)?.label || 'Thành phần bản vẽ';
}

function openingBox(mark: DesignMark) {
  const width = frame.value.width * .2;
  const height = frame.value.height * .46;
  const cx = frame.value.x + mark.x * frame.value.width;
  const cy = frame.value.y + mark.y * frame.value.height;
  return { x: cx - width / 2, y: cy - height / 2, width, height };
}

function extraStepPath(mark: DesignMark) {
  const cx = frame.value.x + mark.x * frame.value.width;
  const cy = frame.value.y + mark.y * frame.value.height;
  return `M ${cx - 48} ${cy + 30} h 24 v -18 h 24 v -18 h 24`;
}

function downloadDrawing() {
  const source = svg.value;
  if (!source) return;
  const clone = source.cloneNode(true) as SVGSVGElement;
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  clone.setAttribute('width', '1600');
  clone.setAttribute('height', '1040');
  clone.querySelectorAll('.selection-highlight').forEach(element => element.remove());
  const background = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
  background.setAttribute('width', '800');
  background.setAttribute('height', '520');
  background.setAttribute('fill', '#f4f6f3');
  clone.insertBefore(background, clone.firstChild);
  const contents = new XMLSerializer().serializeToString(clone);
  const url = URL.createObjectURL(new Blob([contents], { type: 'image/svg+xml;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `phac-thao-${props.type}-${props.width}x${props.height}.svg`;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
</script>

<template>
  <div class="design-canvas-editor">
    <div class="design-canvas-tools">
      <div class="design-canvas-help">
        <strong>Tùy chỉnh bản phác thảo</strong>
        <span>Kéo một thành phần vào hình hoặc nhấn để thêm, sau đó kéo thả để sắp xếp.</span>
      </div>
      <div class="design-canvas-actions">
        <button
          v-for="tool in template.tools"
          :key="tool.kind"
          type="button"
          draggable="true"
          @dragstart="startPaletteDrag($event, tool.kind)"
          @dragend="draggedTool = null"
          @click="addMark(tool.kind)"
        >
          + {{ tool.label }}
        </button>
        <button type="button" class="design-canvas-remove" :disabled="selectedId === null" @click="removeSelected">Xóa phần chọn</button>
        <button type="button" class="design-canvas-download" @click="downloadDrawing">Tải bản phác thảo SVG</button>
      </div>
    </div>
    <svg
      ref="svg"
      class="design-canvas"
      viewBox="0 0 800 520"
      role="application"
      :aria-label="`Bản phác thảo ${template.label}, kích thước ${width} nhân ${height} milimét`"
      @pointermove="moveMark"
      @pointerup="endMarkDrag"
      @pointercancel="endMarkDrag"
      @dragover.prevent
      @drop="dropTool"
    >
      <defs>
        <pattern id="design-canvas-grid" width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#dce2dc" stroke-width="1" />
        </pattern>
      </defs>
      <rect x="0" y="0" width="800" height="520" fill="url(#design-canvas-grid)" />

      <g v-if="type === 'door'">
        <rect :x="frame.x" :y="frame.y" :width="frame.width" :height="frame.height" fill="#f7faf8" :stroke="color" stroke-width="9" />
        <line v-for="index in divisions" :key="index" :x1="frame.x + frame.width * index / panelCount" :y1="frame.y" :x2="frame.x + frame.width * index / panelCount" :y2="frame.y + frame.height" :stroke="color" stroke-width="5" />
        <path v-for="(leaf, index) in doorLeaves" :key="`swing-${index}`" :d="leaf.swing" fill="none" stroke="#819087" stroke-width="2" stroke-dasharray="6 6" />
        <circle v-for="(leaf, index) in doorLeaves" :key="`handle-${index}`" :cx="leaf.handleX" :cy="frame.y + frame.height * .52" r="5" fill="#a34a20" />
        <line :x1="frame.x" :y1="frame.y + frame.height" :x2="frame.x + frame.width" :y2="frame.y + frame.height" :stroke="color" stroke-width="8" />
      </g>

      <g v-else-if="type === 'window'">
        <rect :x="frame.x" :y="frame.y" :width="frame.width" :height="frame.height" fill="#dce9e8" :stroke="color" stroke-width="10" />
        <line v-for="index in divisions" :key="index" :x1="frame.x + frame.width * index / panelCount" :y1="frame.y" :x2="frame.x + frame.width * index / panelCount" :y2="frame.y + frame.height" :stroke="color" stroke-width="6" />
        <line :x1="frame.x" :y1="frame.y + frame.height * .56" :x2="frame.x + frame.width" :y2="frame.y + frame.height * .56" :stroke="color" stroke-width="6" />
        <path :d="`M ${frame.x + frame.width * .12} ${frame.y + frame.height * .22} h ${frame.width * .12} m ${-frame.width * .06} ${-frame.height * .06} v ${frame.height * .12} M ${frame.x + frame.width * .72} ${frame.y + frame.height * .22} h ${frame.width * .12} m ${-frame.width * .06} ${-frame.height * .06} v ${frame.height * .12}`" fill="none" stroke="#74847a" stroke-width="3" />
      </g>

      <g v-else-if="type === 'roller'">
        <rect :x="frame.x" :y="frame.y" :width="frame.width" :height="frame.height" fill="#cfd5d1" :stroke="color" stroke-width="10" />
        <rect :x="frame.x - 8" :y="frame.y - 16" :width="frame.width + 16" height="20" rx="4" fill="#737b76" :stroke="color" stroke-width="4" />
        <line v-for="index in rollerSlats" :key="index" :x1="frame.x + 5" :y1="frame.y + frame.height * index / panelCount" :x2="frame.x + frame.width - 5" :y2="frame.y + frame.height * index / panelCount" :stroke="index === panelCount ? '#313a35' : '#89938d'" :stroke-width="index === panelCount ? 9 : 3" />
        <rect :x="frame.x - 6" :y="frame.y" width="10" :height="frame.height" fill="#68736c" />
        <rect :x="frame.x + frame.width - 4" :y="frame.y" width="10" :height="frame.height" fill="#68736c" />
      </g>

      <g v-else-if="type === 'ceiling'">
        <rect :x="frame.x" :y="frame.y" :width="frame.width" :height="frame.height" fill="#f3f1e9" :stroke="color" stroke-width="8" />
        <line v-for="index in divisions" :key="`column-${index}`" :x1="frame.x + frame.width * index / panelCount" :y1="frame.y" :x2="frame.x + frame.width * index / panelCount" :y2="frame.y + frame.height" :stroke="color" stroke-width="3" />
        <line v-for="index in gridRows" :key="`row-${index}`" :x1="frame.x" :y1="frame.y + frame.height * index / gridRowCount" :x2="frame.x + frame.width" :y2="frame.y + frame.height * index / gridRowCount" :stroke="color" stroke-width="3" />
        <circle :cx="frame.x + frame.width / 2" :cy="frame.y + frame.height / 2" :r="Math.min(frame.width, frame.height) * .035" fill="#e8bd68" stroke="#8a774c" stroke-width="2" />
      </g>

      <g v-else-if="type === 'railing'">
        <line :x1="frame.x - 14" :y1="frame.y + frame.height * .22" :x2="frame.x + frame.width + 14" :y2="frame.y + frame.height * .22" :stroke="color" stroke-width="14" stroke-linecap="round" />
        <line :x1="frame.x" :y1="frame.y + frame.height * .65" :x2="frame.x + frame.width" :y2="frame.y + frame.height * .65" :stroke="color" stroke-width="7" />
        <line :x1="frame.x" :y1="frame.y + frame.height" :x2="frame.x + frame.width" :y2="frame.y + frame.height" :stroke="color" stroke-width="8" />
        <line v-for="index in railingPosts" :key="index" :x1="frame.x + frame.width * index / panelCount" :y1="frame.y + frame.height * .24" :x2="frame.x + frame.width * index / panelCount" :y2="frame.y + frame.height" :stroke="color" :stroke-width="index === 0 || index === panelCount ? 10 : 4" />
        <line :x1="frame.x - 24" :y1="frame.y + frame.height" :x2="frame.x + frame.width + 24" :y2="frame.y + frame.height" stroke="#7d8981" stroke-width="3" />
      </g>

      <g v-else-if="type === 'stairs'">
        <path :d="stairGeometry.outline" fill="#dce6e2" :stroke="color" stroke-width="5" stroke-linejoin="round" />
        <path :d="stairGeometry.handrail" fill="none" :stroke="color" stroke-width="8" stroke-linecap="round" />
        <line v-for="(baluster, index) in stairGeometry.balusters" :key="index" :x1="baluster.x" :y1="baluster.bottom" :x2="baluster.x" :y2="frame.y + frame.height * .24" :stroke="color" stroke-width="4" />
        <line :x1="frame.x" :y1="frame.y + frame.height * .9" :x2="frame.x + frame.width" :y2="frame.y + frame.height * .9" stroke="#7d8981" stroke-width="3" />
      </g>

      <g v-else-if="type === 'fence'">
        <line :x1="frame.x + frame.width * .08" :y1="frame.y + frame.height * .34" :x2="frame.x + frame.width * .92" :y2="frame.y + frame.height * .34" :stroke="color" stroke-width="10" />
        <line :x1="frame.x + frame.width * .08" :y1="frame.y + frame.height * .7" :x2="frame.x + frame.width * .92" :y2="frame.y + frame.height * .7" :stroke="color" stroke-width="10" />
        <path v-for="(picket, index) in fencePickets" :key="index" :d="picket.path" fill="#e2e8e3" :stroke="color" stroke-width="4" stroke-linejoin="round" />
        <line :x1="frame.x + frame.width * .05" :y1="frame.y + frame.height * .2" :x2="frame.x + frame.width * .05" :y2="frame.y + frame.height * .84" :stroke="color" stroke-width="12" />
        <line :x1="frame.x + frame.width * .95" :y1="frame.y + frame.height * .2" :x2="frame.x + frame.width * .95" :y2="frame.y + frame.height * .84" :stroke="color" stroke-width="12" />
      </g>

      <g v-else-if="type === 'gate'">
        <rect :x="frame.x - 20" :y="frame.y - 12" width="18" :height="frame.height + 24" fill="#747d76" />
        <rect :x="frame.x + frame.width + 2" :y="frame.y - 12" width="18" :height="frame.height + 24" fill="#747d76" />
        <g v-for="leaf in panelsArray" :key="leaf">
          <rect :x="frame.x + frame.width * leaf / panelCount" :y="frame.y + frame.height * .08" :width="frame.width / panelCount" :height="frame.height * .84" fill="#e0e6e2" :stroke="color" stroke-width="7" />
          <line :x1="frame.x + frame.width * (leaf + .14) / panelCount" :y1="frame.y + frame.height * .84" :x2="frame.x + frame.width * (leaf + .86) / panelCount" :y2="frame.y + frame.height * .16" :stroke="color" stroke-width="5" />
          <line :x1="frame.x + frame.width * leaf / panelCount" :y1="frame.y + frame.height * .54" :x2="frame.x + frame.width * (leaf + 1) / panelCount" :y2="frame.y + frame.height * .54" :stroke="color" stroke-width="5" />
        </g>
        <circle :cx="frame.x + frame.width / 2" :cy="frame.y + frame.height * .58" r="7" fill="#a34a20" />
      </g>

      <g v-else-if="type === 'partition'">
        <rect :x="frame.x" :y="frame.y" :width="frame.width" :height="frame.height" fill="#e2eeed" :stroke="color" stroke-width="9" />
        <line v-for="index in divisions" :key="index" :x1="frame.x + frame.width * index / panelCount" :y1="frame.y" :x2="frame.x + frame.width * index / panelCount" :y2="frame.y + frame.height" :stroke="color" stroke-width="6" />
        <line :x1="frame.x" :y1="frame.y + frame.height * .24" :x2="frame.x + frame.width" :y2="frame.y + frame.height * .24" :stroke="color" stroke-width="6" />
        <rect :x="frame.x + frame.width * .68" :y="frame.y + frame.height * .25" :width="frame.width * .24" :height="frame.height * .75" fill="#f7faf8" :stroke="color" stroke-width="5" />
        <circle :cx="frame.x + frame.width * .86" :cy="frame.y + frame.height * .62" r="4" fill="#a34a20" />
      </g>

      <g
        v-for="mark in marks"
        :key="mark.id"
        class="design-mark"
        :class="{ 'is-selected': selectedId === mark.id }"
        role="button"
        tabindex="0"
        :aria-label="`${markLabel(mark)}; kéo để di chuyển, Delete để xóa`"
        :aria-pressed="selectedId === mark.id"
        @pointerdown.stop="startMarkDrag($event, mark)"
        @focus="selectedId = mark.id"
        @keydown.stop="moveWithKeyboard($event, mark)"
      >
        <template v-if="mark.kind === 'vertical'">
          <line v-if="selectedId === mark.id" class="selection-highlight" :x1="frame.x + mark.x * frame.width" :y1="frame.y" :x2="frame.x + mark.x * frame.width" :y2="frame.y + frame.height" stroke="#e65c1c" stroke-width="12" opacity=".3" />
          <line :x1="frame.x + mark.x * frame.width" :y1="frame.y" :x2="frame.x + mark.x * frame.width" :y2="frame.y + frame.height" :stroke="color" stroke-width="5" />
          <line :x1="frame.x + mark.x * frame.width" :y1="frame.y" :x2="frame.x + mark.x * frame.width" :y2="frame.y + frame.height" stroke="transparent" stroke-width="24" />
        </template>
        <template v-else-if="mark.kind === 'horizontal'">
          <line v-if="selectedId === mark.id" class="selection-highlight" :x1="frame.x" :y1="frame.y + mark.y * frame.height" :x2="frame.x + frame.width" :y2="frame.y + mark.y * frame.height" stroke="#e65c1c" stroke-width="12" opacity=".3" />
          <line :x1="frame.x" :y1="frame.y + mark.y * frame.height" :x2="frame.x + frame.width" :y2="frame.y + mark.y * frame.height" :stroke="color" stroke-width="5" />
          <line :x1="frame.x" :y1="frame.y + mark.y * frame.height" :x2="frame.x + frame.width" :y2="frame.y + mark.y * frame.height" stroke="transparent" stroke-width="24" />
        </template>
        <template v-else-if="mark.kind === 'opening'">
          <rect v-if="selectedId === mark.id" class="selection-highlight" :x="openingBox(mark).x - 5" :y="openingBox(mark).y - 5" :width="openingBox(mark).width + 10" :height="openingBox(mark).height + 10" fill="none" stroke="#e65c1c" stroke-width="3" stroke-dasharray="7 5" />
          <rect :x="openingBox(mark).x" :y="openingBox(mark).y" :width="openingBox(mark).width" :height="openingBox(mark).height" fill="#e1ecea" :stroke="color" stroke-width="5" />
          <path :d="`M ${openingBox(mark).x} ${openingBox(mark).y + openingBox(mark).height} A ${openingBox(mark).width} ${openingBox(mark).width} 0 0 1 ${openingBox(mark).x + openingBox(mark).width} ${openingBox(mark).y + openingBox(mark).height}`" fill="none" stroke="#78877e" stroke-width="2" stroke-dasharray="6 5" />
        </template>
        <template v-else>
          <path v-if="selectedId === mark.id" class="selection-highlight" :d="extraStepPath(mark)" fill="none" stroke="#e65c1c" stroke-width="11" opacity=".3" />
          <path :d="extraStepPath(mark)" fill="none" :stroke="color" stroke-width="5" stroke-linejoin="round" />
        </template>
      </g>

      <text x="400" y="490" text-anchor="middle">{{ width }} × {{ height }} mm</text>
    </svg>
    <p class="design-canvas-note">Chỉ là phác thảo ý tưởng để trao đổi với thợ, không thay thế bản vẽ kỹ thuật hoặc thông số gia công.</p>
  </div>
</template>

