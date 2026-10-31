<template>
<!--内容部分 菜单 右侧列表 开始-->
<a-layout class="remove-watermark-layout">

    <!--head 导航组件  开始-->
    <menu_head />
    <!--head 导航组件  结束-->

    <!--内容部分 菜单 右侧列表 开始-->
    <a-layout class="workspace-layout">

        <!--左侧 菜单组件  开始-->
        <a-layout-sider v-model:collapsed="store.state.menu.coll" :trigger="null" collapsible>
        <menu_left :menudata="PAGEDATA.menudata"/> <!--局部组件-->
        </a-layout-sider>
        <!--左侧 菜单组件  结束-->

        <a-layout-content class="content_border remove-watermark-content">
          <div ref="workbenchRef" class="watermark-workbench">
            <main class="workspace">
              <aside class="control-panel" aria-label="去水印操作区">
                <div class="panel-scroll">
                  <a-form layout="vertical">
                  <section class="control-section">
                    <div class="section-heading">
                      <span class="step-index">01</span>
                      <h2>去水印模式</h2>
                    </div>
                    <a-form-item>
                      <a-radio-group :value="mode" @update:value="setMode">
                        <a-radio-button value="manual">手动涂抹</a-radio-button>
                        <a-radio-button value="auto">自动识别</a-radio-button>
                        <a-radio-button value="batch">批量处理</a-radio-button>
                      </a-radio-group>
                    </a-form-item>
                  </section>

                  <section class="control-section">
                    <div class="section-heading">
                      <span class="step-index">02</span>
                      <h2>图片输入</h2>
                      <span class="section-note">{{ inputModeNote }}</span>
                    </div>
                    <a-upload-dragger
                      :multiple="mode === 'batch'"
                      :show-upload-list="false"
                      :before-upload="beforeUpload"
                      :disabled="processing"
                      accept="image/jpeg,image/png,image/webp"
                    >
                      <p class="ant-upload-drag-icon"><InboxOutlined /></p>
                      <p class="ant-upload-text">{{ dropzoneTitle }}</p>
                      <p class="ant-upload-hint">{{ dropzoneHelp }} JPG · PNG · WEBP · {{ mode === 'batch' ? '批量 ≤ 20 张' : '单张 ≤ 20 MB' }}</p>
                      <a-button type="link" size="small" @click.stop="useSample">试用示例图</a-button>
                    </a-upload-dragger>
                    <div v-if="image && mode !== 'batch'" class="file-card">
                      <img class="file-thumb" :src="objectUrl" alt="当前图片缩略图" />
                      <div class="file-info">
                        <strong class="file-name">{{ fileName }}</strong>
                        <div class="file-meta">
                          <span>{{ fileDimensions }}</span>
                          <span class="meta-separator"></span>
                          <span>{{ fileSizeText }}</span>
                        </div>
                      </div>
                      <a-button type="text" danger size="small" @click.stop="resetCurrentImage()">重置</a-button>
                    </div>
                  </section>
                  <section v-show="mode === 'manual'" class="control-section">
                    <div class="section-heading">
                      <span class="step-index">03</span>
                      <h2>涂抹蒙版</h2>
                      <span class="section-note">画笔</span>
                    </div>
                    <a-form-item :label="`笔刷大小：${brushSize} px`">
                      <a-slider v-model:value="brushSize" :min="6" :max="120" :step="2" />
                    </a-form-item>
                    <a-form-item :label="`硬度：${hardness}%`">
                      <a-slider v-model:value="hardness" :min="0" :max="100" :step="5" />
                    </a-form-item>
                    <a-form-item extra="在右侧图片上涂抹水印。商品主体边缘建议保留少量余量。">
                      <a-space wrap>
                        <a-button size="small" :disabled="undoMaskDisabled" @click="undoMask">撤销</a-button>
                        <a-button size="small" :disabled="redoMaskDisabled" @click="redoMask">重做</a-button>
                        <a-button size="small" danger :disabled="clearMaskDisabled" @click="clearMask">清除</a-button>
                      </a-space>
                    </a-form-item>
                  </section>

                  <section v-show="mode === 'auto'" class="control-section">
                    <div class="section-heading">
                      <span class="step-index">03</span>
                      <h2>检测区域</h2>
                      <span class="section-note">可编辑</span>
                    </div>
                    <a-form-item label="检测类型">
                      <a-checkbox-group v-model:value="selectedTypes">
                        <a-checkbox v-for="type in detectTypes" :key="type.value" :value="type.value">
                          {{ type.label }}
                        </a-checkbox>
                      </a-checkbox-group>
                    </a-form-item>
                    <a-form-item :label="`检测灵敏度：${sensitivity}%`">
                      <a-slider v-model:value="sensitivity" :min="20" :max="100" :step="5" />
                    </a-form-item>
                    <a-form-item>
                      <a-space wrap>
                        <a-button :loading="detecting" @click="detectRegionsForCurrent">
                          {{ detecting ? '检测中…' : '自动检测' }}
                        </a-button>
                        <a-button :type="addRegionMode ? 'primary' : 'default'" @click="toggleAddRegionMode()">
                          {{ addRegionMode ? '取消添加' : '添加区域' }}
                        </a-button>
                      </a-space>
                    </a-form-item>
                    <div class="region-head">
                      <span>检测结果</span>
                      <span>{{ regions.length }} 个区域</span>
                    </div>
                    <div class="region-list">
                      <p v-if="!regions.length" class="list-empty">点击「自动检测」，自动生成可编辑蒙版。</p>
                      <div
                        v-for="region in regions"
                        :key="region.id"
                        class="region-item"
                        :class="{ 'is-selected': region.id === selectedRegionId, 'is-disabled': !region.enabled }"
                        role="button"
                        tabindex="0"
                        @click="selectRegion(region)"
                        @keydown.enter.prevent="selectRegion(region)"
                        @keydown.space.prevent="selectRegion(region)"
                      >
                        <span class="region-dot"></span>
                        <span class="region-copy">
                          <strong>{{ region.label }}</strong>
                          <span>{{ regionMeta(region) }}</span>
                        </span>
                        <a-switch v-model:checked="region.enabled" size="small" :aria-label="`启用或停用${region.label}`" @click.stop @change="onRegionToggle" />
                        <a-button type="text" danger size="small" :aria-label="`删除${region.label}`" @click.stop="removeRegion(region.id)">删除</a-button>
                      </div>
                    </div>
                  </section>

                  <section v-show="mode === 'batch'" class="control-section">
                    <div class="section-heading">
                      <span class="step-index">03</span>
                      <h2>批量队列</h2>
                      <span class="section-note">{{ batch.length }} / 20</span>
                    </div>
                    <a-space>
                      <a-upload
                        :multiple="true"
                        :show-upload-list="false"
                        :before-upload="beforeUpload"
                        :disabled="processing"
                        accept="image/jpeg,image/png,image/webp"
                      >
                        <a-button>添加图片</a-button>
                      </a-upload>
                      <a-button :disabled="!batch.length || processing" @click="clearBatch">清空队列</a-button>
                    </a-space>
                    <div class="batch-list">
                      <p v-if="!batch.length" class="list-empty">最多添加 20 张图片，按队列顺序处理。</p>
                      <div
                        v-for="(item, index) in batch"
                        :key="item.id"
                        class="batch-item"
                        :class="{ 'is-active': item.id === activeBatchId }"
                        :data-state="item.status"
                        :title="item.name"
                        @click="selectBatchItem(item.id, false)"
                      >
                        <div class="batch-main">
                          <img class="batch-thumb" :src="item.url" :alt="`${item.name} 缩略图`" />
                          <div class="batch-copy">
                            <strong>{{ item.name }}</strong>
                            <span>{{ String(index + 1).padStart(2, '0') }} · {{ item.width }} × {{ item.height }}</span>
                          </div>
                          <span class="batch-state" :data-state="item.status">{{ batchStatusText(item) }}</span>
                        </div>
                        <div class="batch-progress"><span :style="{ width: `${batchProgress(item)}%` }"></span></div>
                      </div>
                    </div>
                  </section>

                  <section class="control-section param-section">
                    <div class="section-heading">
                      <span class="step-index">04</span>
                      <h2>修复参数</h2>
                    </div>
                    <a-form-item :label="`修复强度：${repairStrength}%`">
                      <a-slider v-model:value="repairStrength" :min="20" :max="100" :step="2" />
                    </a-form-item>
                    <a-form-item label="保护商品主体" extra="自动识别时避开画面中心的主体区域">
                      <a-switch v-model:checked="protectSubject" />
                    </a-form-item>
                  </section>
                  </a-form>
                </div>
                <div class="panel-footer">
                  <div class="footer-summary">
                    <span>{{ summaryText }}</span>
                    <span class="elapsed">{{ elapsedText }}</span>
                  </div>
                  <a-button type="primary" block :disabled="processDisabled" @click="runCurrentJob">{{ processBtnText }}</a-button>
                </div>
              </aside>
              <section class="preview-panel" aria-label="预览对比区">
                <header class="preview-toolbar">
                  <div class="preview-heading">
                    <h2>预览对比</h2>
                    <span>{{ viewHint }}</span>
                  </div>
                  <div class="view-tabs" role="tablist" aria-label="预览视图">
                    <button
                      v-for="item in viewOptions"
                      :key="item.value"
                      class="view-tab"
                      :class="{ 'is-active': view === item.value }"
                      type="button"
                      :disabled="item.resultOnly && !hasResult"
                      @click="setView(item.value)"
                    >
                      {{ item.label }}
                    </button>
                  </div>
                  <div class="zoom-controls" aria-label="缩放控制">
                    <button class="icon-button" type="button" aria-label="缩小" title="缩小" @click="setZoom(zoom / 1.25)">
                      <svg viewBox="0 0 18 18" aria-hidden="true"><path d="M4 9h10"></path></svg>
                    </button>
                    <span class="zoom-value">{{ zoomPercent }}</span>
                    <button class="icon-button" type="button" aria-label="放大" title="放大" @click="setZoom(zoom * 1.25)">
                      <svg viewBox="0 0 18 18" aria-hidden="true"><path d="M4 9h10M9 4v10"></path></svg>
                    </button>
                    <button class="zoom-fit" type="button" @click="setZoom(1)">适应</button>
                  </div>
                </header>
                <div ref="stageRef" class="stage">
                  <div v-show="!image" class="stage-empty">
                    <div class="empty-illustration" aria-hidden="true">
                      <svg viewBox="0 0 120 96">
                        <rect x="17" y="13" width="86" height="68" rx="10"></rect>
                        <circle cx="39" cy="33" r="6"></circle>
                        <path d="m24 69 22-22 14 14 13-12 25 20"></path>
                        <rect x="67" y="50" width="33" height="18" rx="9"></rect>
                        <path d="M76 59h15"></path>
                      </svg>
                    </div>
                    <h3>上传商品图片，开始修复</h3>
                    <p>拖拽、点击或粘贴图片。水印蒙版与修复结果都只保留在本机浏览器中。</p>
                    <a-upload
                      :multiple="mode === 'batch'"
                      :show-upload-list="false"
                      :before-upload="beforeUpload"
                      :disabled="processing"
                      accept="image/jpeg,image/png,image/webp"
                    >
                      <a-button>选择图片</a-button>
                    </a-upload>
                  </div>
                  <div
                    v-show="image"
                    ref="previewFrameRef"
                    class="preview-frame"
                    :class="previewFrameClass"
                    :style="previewFrameStyle"
                  >
                    <canvas
                      ref="previewCanvasRef"
                      aria-label="图片预览与蒙版编辑画布"
                      @pointerdown.prevent="onCanvasPointerDown"
                      @pointermove.prevent="onCanvasPointerMove"
                      @pointerup.prevent="onCanvasPointerUp"
                      @pointercancel.prevent="onCanvasPointerUp"
                    ></canvas>
                    <div v-show="canvasHintVisible" class="canvas-hint">{{ canvasHint }}</div>
                    <div v-show="compareLineVisible" class="compare-line" :style="{ left: `${split}%` }">
                      <span class="compare-knob">
                        <svg viewBox="0 0 18 18" aria-hidden="true"><path d="m7 5-4 4 4 4M11 5l4 4-4 4"></path></svg>
                      </span>
                    </div>
                  </div>
                  <div v-if="processing" class="processing-overlay">
                    <div class="processing-card" role="status" aria-live="polite">
                      <div class="processing-top">
                        <span class="processing-spinner" aria-hidden="true"></span>
                        <div>
                          <strong>{{ processingTitle }}</strong>
                          <span>{{ processingStage }}</span>
                        </div>
                        <span class="processing-percent">{{ processingPercent }}%</span>
                      </div>
                      <div class="progress-track"><span :style="{ width: `${processingPercent}%` }"></span></div>
                      <div class="processing-foot">
                        <span>本地 Canvas 处理</span>
                        <span>已用时 <b>{{ processingElapsed }}</b></span>
                      </div>
                    </div>
                  </div>
                </div>
                <footer class="preview-footer">
                  <div class="compare-control">
                    <span>原图</span>
                    <input
                      v-model.number="split"
                      type="range"
                      min="0"
                      max="100"
                      step="1"
                      :disabled="!hasResult"
                      aria-label="原图与结果对比位置"
                      @input="onSplitInput"
                    />
                    <span>结果</span>
                    <output>{{ split }}%</output>
                  </div>
                  <div class="preview-actions">
                    <span class="output-meta">{{ outputMeta }}</span>
                    <button class="btn btn-ghost btn-small" type="button" :disabled="!hasResult" @click="undoResult">撤销结果</button>
                    <button class="btn btn-dark btn-small" type="button" :disabled="!canDownload" @click="downloadCurrent">
                      <svg viewBox="0 0 18 18" aria-hidden="true"><path d="M9 3v8M5.8 7.9 9 11.1l3.2-3.2M3.5 14.5h11"></path></svg>
                      <span>{{ downloadLabel }}</span>
                    </button>
                  </div>
                </footer>
              </section>
            </main>
            <div v-if="toastVisible" class="toast" role="status" aria-live="polite">{{ toastMessage }}</div>
          </div>
        </a-layout-content>

      </a-layout>
  </a-layout>
</template>

<script>
import { computed, ref, reactive, shallowRef, nextTick, onMounted, onUnmounted, markRaw } from 'vue';
import { useStore } from 'vuex';
// 网络请求工具引用
import axios from "axios";
import * as TOOL from '@/assets/JS_Model/tool';
import * as utils from '@/assets/JS_Model/public_model';
import { InboxOutlined } from '@ant-design/icons-vue';

// 组件引用=====开始
import menu_left from '@/components/layout/menu_left.vue'
import menu_head from "@/components/layout/menu_head.vue";
import nav_pagination from "@/components/nav_pagination.vue";

const MAX_FILE_SIZE = 20 * 1024 * 1024;
const BATCH_LIMIT = 20;
const TYPE_LABELS = {
  watermark: '半透明水印',
  logo: '平台 Logo',
  text: '促销文字',
  ad: '广告块',
  custom: '自定义区域'
};
const ZONE_MAP = {
  logo: { x: 0.065, y: 0.045, w: 0.25, h: 0.13 },
  watermark: { x: 0.67, y: 0.035, w: 0.275, h: 0.13 },
  text: { x: 0.1, y: 0.765, w: 0.48, h: 0.145 },
  ad: { x: 0.58, y: 0.625, w: 0.34, h: 0.22 }
};
const THEME = {
  bg: '#fafafa',
  surface: '#ffffff',
  fg: '#111111',
  border: '#e5e5e5',
  accent: '#2f6feb',
  muted: '#6b6b6b'
};
const VIEW_OPTIONS = [
  { value: 'original', label: '原图' },
  { value: 'mask', label: '蒙版' },
  { value: 'result', label: '结果', resultOnly: true },
  { value: 'compare', label: '对比', resultOnly: true }
];
const DETECT_TYPES = [
  { value: 'watermark', label: '水印' },
  { value: 'logo', label: 'Logo' },
  { value: 'text', label: '文字' },
  { value: 'ad', label: '广告块' }
];

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const nextFrame = () => new Promise((resolve) => requestAnimationFrame(() => resolve()));
const formatSeconds = (seconds) => `${Math.max(0, seconds).toFixed(1)}s`;

function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '—';
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function baseName(name) {
  return (name || 'image').replace(/\.[^.]+$/, '').replace(/[\\/:*?"<>|]+/g, '-');
}

function uid() {
  if (window.crypto && typeof window.crypto.randomUUID === 'function') return window.crypto.randomUUID();
  return `id-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function loadImageFile(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => resolve({ image, url });
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('无法读取图片'));
    };
    image.src = url;
  });
}

function isAcceptedFile(file) {
  return file && /^image\/(jpeg|png|webp)$/i.test(file.type) && file.size <= MAX_FILE_SIZE;
}

let crcTable = null;
function crc32(data) {
  if (!crcTable) {
    crcTable = new Uint32Array(256);
    for (let n = 0; n < 256; n += 1) {
      let c = n;
      for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      crcTable[n] = c >>> 0;
    }
  }
  let crc = 0xffffffff;
  for (let i = 0; i < data.length; i += 1) crc = crcTable[(crc ^ data[i]) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

function toDosDateTime(date) {
  const year = Math.max(1980, date.getFullYear());
  return {
    time: (date.getHours() << 11) | (date.getMinutes() << 5) | Math.floor(date.getSeconds() / 2),
    date: ((year - 1980) << 9) | ((date.getMonth() + 1) << 5) | date.getDate()
  };
}

function createZip(files) {
  const encoder = new TextEncoder();
  const localParts = [];
  const centralParts = [];
  const dos = toDosDateTime(new Date());
  let localOffset = 0;
  const entries = files.map((file) => {
    const nameBytes = encoder.encode(file.name);
    const crc = crc32(file.data);
    const local = new Uint8Array(30 + nameBytes.length + file.data.length);
    const localView = new DataView(local.buffer);
    localView.setUint32(0, 0x04034b50, true);
    localView.setUint16(4, 20, true);
    localView.setUint16(6, 0x0800, true);
    localView.setUint16(8, 0, true);
    localView.setUint16(10, dos.time, true);
    localView.setUint16(12, dos.date, true);
    localView.setUint32(14, crc, true);
    localView.setUint32(18, file.data.length, true);
    localView.setUint32(22, file.data.length, true);
    localView.setUint16(26, nameBytes.length, true);
    localView.setUint16(28, 0, true);
    local.set(nameBytes, 30);
    local.set(file.data, 30 + nameBytes.length);
    localParts.push(local);
    return { nameBytes, crc, size: file.data.length, offset: localOffset };
  });

  let centralSize = 0;
  entries.forEach((entry) => {
    const central = new Uint8Array(46 + entry.nameBytes.length);
    const view = new DataView(central.buffer);
    view.setUint32(0, 0x02014b50, true);
    view.setUint16(4, 20, true);
    view.setUint16(6, 20, true);
    view.setUint16(8, 0x0800, true);
    view.setUint16(10, 0, true);
    view.setUint16(12, dos.time, true);
    view.setUint16(14, dos.date, true);
    view.setUint32(16, entry.crc, true);
    view.setUint32(20, entry.size, true);
    view.setUint32(24, entry.size, true);
    view.setUint16(28, entry.nameBytes.length, true);
    view.setUint16(30, 0, true);
    view.setUint16(32, 0, true);
    view.setUint16(34, 0, true);
    view.setUint16(36, 0, true);
    view.setUint32(38, 0, true);
    view.setUint32(42, entry.offset, true);
    central.set(entry.nameBytes, 46);
    centralParts.push(central);
    centralSize += central.length;
    localOffset += 30 + entry.nameBytes.length + entry.size;
  });

  const end = new Uint8Array(22);
  const endView = new DataView(end.buffer);
  endView.setUint32(0, 0x06054b50, true);
  endView.setUint16(4, 0, true);
  endView.setUint16(6, 0, true);
  endView.setUint16(8, entries.length, true);
  endView.setUint16(10, entries.length, true);
  endView.setUint32(12, centralSize, true);
  endView.setUint32(16, localOffset, true);
  endView.setUint16(20, 0, true);
  return new Blob([...localParts, ...centralParts, end], { type: 'application/zip' });
}

export default {
  name: 'Size_optimization',
  components: {
    menu_left,
    menu_head,
    nav_pagination,
    InboxOutlined
  },
  props: {
    data: { type: Object },
  },
  setup() {
    const store = useStore();

    const PAGEDATA = reactive({
      title: '去水印',
      menudata: {
        key: '113',
        openKeys: 'PicEdit'
      }
    });

    const workbenchRef = ref(null);
    const stageRef = ref(null);
    const previewFrameRef = ref(null);
    const previewCanvasRef = ref(null);

    const mode = ref('manual');
    const image = shallowRef(null);
    const currentFile = shallowRef(null);
    const objectUrl = ref('');
    const fileName = ref('');
    const imageWidth = ref(0);
    const imageHeight = ref(0);
    const view = ref('mask');
    const zoom = ref(1);
    const split = ref(50);
    const brushSize = ref(36);
    const hardness = ref(70);
    const sensitivity = ref(55);
    const repairStrength = ref(82);
    const protectSubject = ref(true);
    const selectedTypes = ref(DETECT_TYPES.map((item) => item.value));
    const strokes = ref([]);
    const redoStrokes = ref([]);
    const currentStroke = ref(null);
    const regions = ref([]);
    const selectedRegionId = ref(null);
    const addRegionMode = ref(false);
    const draftRegion = ref(null);
    const resultCanvas = shallowRef(null);
    const resultBlob = shallowRef(null);
    const resultWidth = ref(0);
    const resultHeight = ref(0);
    const lastElapsed = ref(0);
    const processing = ref(false);
    const modelReady = ref(false);
    const detecting = ref(false);
    const statusType = ref('loading');
    const statusText = ref('引擎加载中');
    const batch = ref([]);
    const activeBatchId = ref(null);
    const toastVisible = ref(false);
    const toastMessage = ref('');
    const frameWidth = ref(0);
    const frameHeight = ref(0);
    const processingTitle = ref('正在修复图片');
    const processingStage = ref('构建水印蒙版');
    const processingPercent = ref(0);
    const processingElapsed = ref('0.0s');

    let pointerDrawing = false;
    let pointerRegioning = false;
    let renderQueued = false;
    let renderHandle = 0;
    let toastTimer = null;
    let operationTimer = null;
    let modelTimer = null;
    let resizeObserver = null;

    const hasResult = computed(() => Boolean(resultCanvas.value));
    const zoomPercent = computed(() => `${Math.round(zoom.value * 100)}%`);
    const inputModeNote = computed(() => mode.value === 'batch' ? '批量 · 最多 20 张' : '单张');
    const dropzoneTitle = computed(() => mode.value === 'batch' ? '拖拽多张图片到这里' : '拖拽图片到这里');
    const dropzoneHelp = computed(() => mode.value === 'batch' ? '或点击添加 · 按队列顺序处理' : '或点击上传 · 支持 Ctrl / ⌘ + V 粘贴');
    const fileDimensions = computed(() => image.value ? `${imageWidth.value} × ${imageHeight.value}` : '—');
    const fileSizeText = computed(() => formatBytes(currentFile.value?.size || 0));
    const previewFrameStyle = computed(() => ({ width: `${frameWidth.value}px`, height: `${frameHeight.value}px` }));
    const previewFrameClass = computed(() => {
      if (!image.value) return {};
      if (view.value === 'mask' && mode.value === 'manual') return { 'is-editing': true };
      if (view.value === 'mask' && mode.value === 'auto' && addRegionMode.value) return { 'is-regioning': true };
      return { 'is-ready': true };
    });
    const canvasHintVisible = computed(() => Boolean(image.value) && !processing.value && view.value === 'mask');
    const canvasHint = computed(() => {
      if (mode.value === 'manual') return '按住鼠标涂抹水印区域';
      if (addRegionMode.value) return '拖拽框选自定义检测区域';
      return '点击检测框可选中 · 在左侧删除';
    });
    const compareLineVisible = computed(() => view.value === 'compare' && hasResult.value);
    const viewHint = computed(() => {
      if (processing.value) return '正在本地修复';
      if (!image.value) return '上传图片后开始标记';
      if (hasResult.value) return '拖动滑杆查看修复结果';
      if (mode.value === 'manual') return '在右侧画布涂抹水印区域';
      if (mode.value === 'batch') return '批量处理后查看单张结果';
      if (addRegionMode.value) return '在画布上拖拽框选区域';
      return '点击检测框可选中 · 可手动添加区域';
    });
    const summaryText = computed(() => {
      if (mode.value === 'batch') {
        const total = batch.value.length;
        if (!total) return '批量队列为空';
        const pending = batch.value.filter((item) => item.status === 'pending').length;
        const active = batch.value.filter((item) => item.status === 'processing').length;
        const done = batch.value.filter((item) => item.status === 'done').length;
        const failed = batch.value.filter((item) => item.status === 'error').length;
        return `${total} 张 · 待处理 ${pending + active} · 已完成 ${done}${failed ? ` · 失败 ${failed}` : ''}`;
      }
      if (!image.value) return '等待上传图片';
      if (hasResult.value) return '已完成 · 可下载 PNG';
      if (mode.value === 'manual') return strokes.value.length ? `${strokes.value.length} 笔涂抹 · 待处理` : '已载入 · 涂抹水印区域';
      const count = regions.value.filter((region) => region.enabled).length;
      return count ? `${count} 个区域 · 待处理` : '已载入 · 检测水印区域';
    });
    const elapsedText = computed(() => lastElapsed.value ? `耗时 ${formatSeconds(lastElapsed.value)}` : '—');
    const processBtnText = computed(() => {
      if (mode.value === 'batch') {
        return batch.value.some((item) => item.status === 'done') ? '重新批量处理' : '开始批量处理';
      }
      return hasResult.value ? '重新去水印' : '开始去水印';
    });
    const processDisabled = computed(() => processing.value || (mode.value === 'batch' ? !batch.value.length : !image.value));
    const canDownload = computed(() => hasResult.value || (mode.value === 'batch' && batch.value.some((item) => Boolean(item.resultBlob))));
    const downloadLabel = computed(() => mode.value === 'batch' ? (canDownload.value ? '打包下载' : '下载 ZIP') : '下载 PNG');
    const outputMeta = computed(() => hasResult.value ? `输出 ${resultWidth.value} × ${resultHeight.value} · PNG` : 'PNG 无损导出');
    const undoMaskDisabled = computed(() => mode.value !== 'manual' || strokes.value.length === 0);
    const redoMaskDisabled = computed(() => mode.value !== 'manual' || redoStrokes.value.length === 0);
    const clearMaskDisabled = computed(() => strokes.value.length === 0 && regions.value.length === 0);

    function setMode(nextMode) {
      if (processing.value || !['manual', 'auto', 'batch'].includes(nextMode)) return;
      const previousMode = mode.value;
      mode.value = nextMode;
      if (previousMode === 'batch' && nextMode !== 'batch') resetCurrentImage(true);
      addRegionMode.value = false;
      draftRegion.value = null;
      if (nextMode === 'batch' && batch.value.length && !image.value) {
        const target = batch.value.find((item) => item.id === activeBatchId.value) || batch.value[0];
        selectBatchItem(target.id, false);
      }
      if (!hasResult.value && (view.value === 'result' || view.value === 'compare')) {
        view.value = 'mask';
      }
      nextTick(() => {
        rebuildPreviewFrame();
        scheduleRender();
      });
    }

    function setStatus(type, text) {
      statusType.value = type;
      statusText.value = text;
    }

    function showToast(message, duration = 2300) {
      clearTimeout(toastTimer);
      toastMessage.value = message;
      toastVisible.value = true;
      toastTimer = window.setTimeout(() => {
        toastVisible.value = false;
      }, duration);
    }

    function setProgress(progress, stageLabel) {
      const percent = Math.round(clamp(progress, 0, 1) * 100);
      processingPercent.value = percent;
      if (stageLabel) processingStage.value = stageLabel;
      setStatus('processing', `处理中 · ${percent}%`);
    }

    function startOperationClock() {
      const started = performance.now();
      clearInterval(operationTimer);
      operationTimer = window.setInterval(() => {
        processingElapsed.value = formatSeconds((performance.now() - started) / 1000);
      }, 100);
      processingElapsed.value = '0.0s';
      return started;
    }

    function stopOperationClock(started) {
      clearInterval(operationTimer);
      operationTimer = null;
      const seconds = (performance.now() - started) / 1000;
      processingElapsed.value = formatSeconds(seconds);
      lastElapsed.value = seconds;
      return seconds;
    }

    function beforeUpload(file, fileList) {
      const files = Array.isArray(fileList) && fileList.length ? fileList : [file];
      if (file === files[files.length - 1]) handleFiles(files);
      return false;
    }

    async function useSample() {
      if (processing.value) return;
      try {
        const file = await createSampleFile();
        handleFiles([file]);
      } catch (error) {
        showToast(error.message || '示例图生成失败');
      }
    }

    function handleFiles(files) {
      if (!files.length || processing.value) return;
      const valid = files.filter(isAcceptedFile);
      if (valid.length !== files.length) showToast('已忽略格式不支持或超过 20 MB 的文件');
      if (!valid.length) {
        showToast('请选择 JPG、PNG 或 WEBP 图片');
        return;
      }
      if (mode.value === 'batch') {
        addBatchFiles(valid);
      } else {
        if (valid.length > 1) showToast('单张模式仅载入第一张图片');
        loadSingleFile(valid[0]);
      }
    }

    async function loadSingleFile(file) {
      try {
        const loaded = await loadImageFile(file);
        if (objectUrl.value) URL.revokeObjectURL(objectUrl.value);
        image.value = markRaw(loaded.image);
        currentFile.value = file;
        objectUrl.value = loaded.url;
        fileName.value = file.name || '粘贴的图片';
        imageWidth.value = loaded.image.naturalWidth;
        imageHeight.value = loaded.image.naturalHeight;
        strokes.value = [];
        redoStrokes.value = [];
        currentStroke.value = null;
        regions.value = [];
        selectedRegionId.value = null;
        addRegionMode.value = false;
        draftRegion.value = null;
        resultCanvas.value = null;
        resultBlob.value = null;
        resultWidth.value = 0;
        resultHeight.value = 0;
        view.value = 'mask';
        zoom.value = 1;
        split.value = 50;
        await nextTick();
        rebuildPreviewFrame();
        renderPreview();
        if (modelReady.value) setStatus('ready', '本地引擎就绪');
        showToast('图片已载入，在右侧涂抹水印区域');
      } catch (error) {
        showToast(error.message || '图片读取失败');
      }
    }

    function resetCurrentImage(skipRevoke = false) {
      if (processing.value) return;
      if (objectUrl.value && !skipRevoke) URL.revokeObjectURL(objectUrl.value);
      image.value = null;
      currentFile.value = null;
      objectUrl.value = '';
      fileName.value = '';
      imageWidth.value = 0;
      imageHeight.value = 0;
      strokes.value = [];
      redoStrokes.value = [];
      currentStroke.value = null;
      regions.value = [];
      selectedRegionId.value = null;
      addRegionMode.value = false;
      draftRegion.value = null;
      resultCanvas.value = null;
      resultBlob.value = null;
      resultWidth.value = 0;
      resultHeight.value = 0;
      lastElapsed.value = 0;
      view.value = 'mask';
      zoom.value = 1;
      split.value = 50;
      if (modelReady.value) setStatus('ready', '本地引擎就绪');
    }

    async function createSampleFile() {
      const canvas = document.createElement('canvas');
      canvas.width = 1200;
      canvas.height = 1200;
      const ctx = canvas.getContext('2d');
      const background = ctx.createLinearGradient(0, 0, 0, canvas.height);
      background.addColorStop(0, THEME.surface);
      background.addColorStop(1, THEME.bg);
      ctx.fillStyle = background;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.strokeStyle = colorWithAlpha(THEME.fg, 0.035);
      ctx.lineWidth = 1;
      for (let x = 80; x < canvas.width; x += 80) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
      }
      for (let y = 80; y < canvas.height; y += 80) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
      }

      ctx.save();
      ctx.fillStyle = colorWithAlpha(THEME.fg, 0.08);
      ctx.beginPath();
      ctx.ellipse(600, 980, 230, 42, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      const roundRect = (x, y, w, h, r) => {
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.arcTo(x + w, y, x + w, y + h, r);
        ctx.arcTo(x + w, y + h, x, y + h, r);
        ctx.arcTo(x, y + h, x, y, r);
        ctx.arcTo(x, y, x + w, y, r);
        ctx.closePath();
      };

      ctx.fillStyle = THEME.surface;
      ctx.strokeStyle = colorWithAlpha(THEME.fg, 0.16);
      ctx.lineWidth = 2;
      roundRect(420, 280, 360, 650, 78);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = colorWithAlpha(THEME.fg, 0.92);
      roundRect(505, 206, 190, 104, 34);
      ctx.fill();

      ctx.fillStyle = colorWithAlpha(THEME.fg, 0.08);
      roundRect(466, 486, 268, 310, 26);
      ctx.fill();

      ctx.fillStyle = THEME.accent;
      ctx.textAlign = 'center';
      ctx.font = '600 28px Inter, sans-serif';
      ctx.fillText('CLEAN LAB', 600, 552);
      ctx.fillStyle = THEME.fg;
      ctx.font = '600 42px Inter, sans-serif';
      ctx.fillText('Daily Serum', 600, 608);
      ctx.fillStyle = THEME.muted;
      ctx.font = '400 19px Inter, sans-serif';
      ctx.fillText('30 ml  /  1.0 fl.oz', 600, 648);
      ctx.fillStyle = colorWithAlpha(THEME.fg, 0.12);
      ctx.fillRect(515, 690, 170, 1);
      ctx.fillStyle = colorWithAlpha(THEME.fg, 0.7);
      ctx.font = '500 16px Inter, sans-serif';
      ctx.fillText('FRAGRANCE FREE', 600, 733);

      ctx.save();
      ctx.translate(915, 215);
      ctx.rotate(-0.12);
      ctx.fillStyle = colorWithAlpha(THEME.surface, 0.62);
      roundRect(-130, -44, 260, 88, 14);
      ctx.fill();
      ctx.fillStyle = colorWithAlpha(THEME.fg, 0.58);
      ctx.font = '700 38px Inter, sans-serif';
      ctx.fillText('VIP SHOP', 0, 13);
      ctx.restore();

      ctx.save();
      ctx.translate(235, 952);
      ctx.rotate(0.1);
      ctx.fillStyle = colorWithAlpha(THEME.surface, 0.64);
      roundRect(-120, -42, 240, 84, 12);
      ctx.fill();
      ctx.fillStyle = colorWithAlpha(THEME.fg, 0.5);
      ctx.font = '600 31px Inter, sans-serif';
      ctx.fillText('SALE 50%', 0, 11);
      ctx.restore();

      ctx.fillStyle = colorWithAlpha(THEME.surface, 0.7);
      ctx.beginPath();
      ctx.arc(1030, 925, 58, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = colorWithAlpha(THEME.border, 0.8);
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = colorWithAlpha(THEME.fg, 0.46);
      ctx.font = '600 18px Inter, sans-serif';
      ctx.fillText('NEW', 1030, 932);

      const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
      if (!blob) throw new Error('示例图生成失败');
      return new File([blob], '示例商品图.png', { type: 'image/png' });
    }

    function colorWithAlpha(color, alpha) {
      const value = (color || '').trim();
      if (value.startsWith('#')) {
        const hex = value.slice(1);
        const full = hex.length === 3 ? hex.split('').map((char) => char + char).join('') : hex;
        const number = Number.parseInt(full, 16);
        const r = (number >> 16) & 255;
        const g = (number >> 8) & 255;
        const b = number & 255;
        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
      }
      return value;
    }

    function rebuildPreviewFrame() {
      if (!image.value) return;
      const stage = stageRef.value;
      const canvas = previewCanvasRef.value;
      if (!stage || !canvas) return;
      const availableWidth = Math.max(180, stage.clientWidth - 48);
      const availableHeight = Math.max(180, stage.clientHeight - 48);
      const fitScale = Math.min(availableWidth / imageWidth.value, availableHeight / imageHeight.value);
      const baseWidth = Math.max(120, imageWidth.value * fitScale);
      const baseHeight = Math.max(120, imageHeight.value * fitScale);
      frameWidth.value = Math.round(baseWidth * zoom.value);
      frameHeight.value = Math.round(baseHeight * zoom.value);

      const maxCanvasDimension = 2200;
      const canvasScale = Math.min(1, maxCanvasDimension / Math.max(imageWidth.value, imageHeight.value));
      const canvasWidth = Math.max(2, Math.round(imageWidth.value * canvasScale));
      const canvasHeight = Math.max(2, Math.round(imageHeight.value * canvasScale));
      if (canvas.width !== canvasWidth || canvas.height !== canvasHeight) {
        canvas.width = canvasWidth;
        canvas.height = canvasHeight;
      }
    }

    function setZoom(value) {
      zoom.value = clamp(value, 0.5, 4);
      rebuildPreviewFrame();
      scheduleRender();
    }

    function scheduleRender() {
      if (renderQueued) return;
      renderQueued = true;
      renderHandle = requestAnimationFrame(() => {
        renderQueued = false;
        renderHandle = 0;
        renderPreview();
      });
    }

    function renderPreview() {
      const canvas = previewCanvasRef.value;
      if (!image.value || !canvas) return;
      const ctx = canvas.getContext('2d');
      const width = canvas.width;
      const height = canvas.height;
      ctx.clearRect(0, 0, width, height);
      ctx.drawImage(image.value, 0, 0, width, height);

      if (view.value === 'mask') {
        drawMaskOverlay(ctx, width, height, false);
        if (mode.value === 'auto') drawRegionBoxes(ctx, width, height);
      } else if (view.value === 'result' && resultCanvas.value) {
        ctx.drawImage(resultCanvas.value, 0, 0, width, height);
      } else if (view.value === 'compare' && resultCanvas.value) {
        const splitX = Math.round(width * (split.value / 100));
        ctx.save();
        ctx.beginPath();
        ctx.rect(splitX, 0, width - splitX, height);
        ctx.clip();
        ctx.drawImage(resultCanvas.value, 0, 0, width, height);
        ctx.restore();
      }
    }

    function drawMaskOverlay(ctx, width, height, forProcessing) {
      const maskColor = forProcessing ? THEME.surface : colorWithAlpha(THEME.accent, 0.46);
      const edgeColor = forProcessing ? THEME.surface : colorWithAlpha(THEME.accent, 0.72);
      ctx.save();
      if (mode.value === 'auto') {
        const activeRegions = regions.value.filter((region) => region.enabled);
        ctx.fillStyle = maskColor;
        ctx.strokeStyle = edgeColor;
        activeRegions.forEach((region) => {
          const x = region.x * width;
          const y = region.y * height;
          const w = region.w * width;
          const h = region.h * height;
          ctx.fillRect(x, y, w, h);
          if (!forProcessing) {
            ctx.lineWidth = Math.max(1, width / 900);
            ctx.strokeRect(x, y, w, h);
          }
        });
        if (draftRegion.value && !forProcessing) {
          const region = draftRegion.value;
          ctx.fillStyle = colorWithAlpha(THEME.accent, 0.2);
          ctx.strokeStyle = colorWithAlpha(THEME.accent, 0.82);
          ctx.lineWidth = Math.max(1.5, width / 700);
          ctx.setLineDash([8, 6]);
          ctx.fillRect(region.x * width, region.y * height, region.w * width, region.h * height);
          ctx.strokeRect(region.x * width, region.y * height, region.w * width, region.h * height);
          ctx.setLineDash([]);
        }
      } else {
        const activeStrokes = currentStroke.value ? [...strokes.value, currentStroke.value] : strokes.value;
        activeStrokes.forEach((stroke) => {
          drawStroke(ctx, stroke, width, height, maskColor);
        });
      }
      ctx.restore();
    }

    function drawStroke(ctx, stroke, width, height, color) {
      if (!stroke.points.length) return;
      const lineWidth = Math.max(1, stroke.size * width);
      ctx.save();
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = lineWidth;
      const softness = (1 - (stroke.hardness ?? 1)) * lineWidth * 0.65;
      if (softness > 0.1) {
        ctx.shadowColor = color;
        ctx.shadowBlur = softness;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 0;
      }
      if (stroke.points.length === 1) {
        const point = stroke.points[0];
        ctx.beginPath();
        ctx.arc(point.x * width, point.y * height, lineWidth / 2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.beginPath();
        stroke.points.forEach((point, index) => {
          const x = point.x * width;
          const y = point.y * height;
          if (index === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        ctx.stroke();
      }
      ctx.restore();
    }

    function drawRegionBoxes(ctx, width, height) {
      const fontSize = Math.max(11, Math.round(width * 0.011));
      ctx.save();
      ctx.textBaseline = 'middle';
      regions.value.forEach((region) => {
        const x = region.x * width;
        const y = region.y * height;
        const w = region.w * width;
        const h = region.h * height;
        const selected = region.id === selectedRegionId.value;
        ctx.setLineDash([7, 5]);
        ctx.lineWidth = selected ? Math.max(2.2, width / 640) : Math.max(1.4, width / 900);
        ctx.strokeStyle = selected ? colorWithAlpha(THEME.surface, 0.98) : colorWithAlpha(THEME.surface, 0.82);
        ctx.shadowColor = colorWithAlpha(THEME.fg, 0.55);
        ctx.shadowBlur = 2;
        ctx.strokeRect(x, y, w, h);
        ctx.shadowBlur = 0;
        ctx.setLineDash([]);

        const label = region.label || TYPE_LABELS[region.type] || '检测区域';
        ctx.font = `600 ${fontSize}px Inter, sans-serif`;
        const textWidth = ctx.measureText(label).width;
        const paddingX = fontSize * 0.55;
        const pillW = textWidth + paddingX * 2;
        const pillH = fontSize * 1.8;
        const pillX = clamp(x, 4, width - pillW - 4);
        const pillY = y > pillH + 4 ? y - pillH - 4 : y + 4;
        ctx.fillStyle = selected ? colorWithAlpha(THEME.accent, 0.92) : colorWithAlpha(THEME.fg, 0.78);
        roundRectPath(ctx, pillX, pillY, pillW, pillH, pillH / 2);
        ctx.fill();
        ctx.fillStyle = THEME.surface;
        ctx.fillText(label, pillX + paddingX, pillY + pillH / 2 + 0.5);
      });
      ctx.restore();
    }

    function roundRectPath(ctx, x, y, w, h, r) {
      const radius = Math.min(r, w / 2, h / 2);
      ctx.beginPath();
      ctx.moveTo(x + radius, y);
      ctx.arcTo(x + w, y, x + w, y + h, radius);
      ctx.arcTo(x + w, y + h, x, y + h, radius);
      ctx.arcTo(x, y + h, x, y, radius);
      ctx.arcTo(x, y, x + w, y, radius);
      ctx.closePath();
    }

    function eventPoint(event) {
      const canvas = previewCanvasRef.value;
      const rect = canvas.getBoundingClientRect();
      return {
        x: clamp((event.clientX - rect.left) / Math.max(1, rect.width), 0, 1),
        y: clamp((event.clientY - rect.top) / Math.max(1, rect.height), 0, 1),
        rect
      };
    }

    function onCanvasPointerDown(event) {
      if (!image.value || processing.value || view.value !== 'mask') return;
      const point = eventPoint(event);
      const canvas = previewCanvasRef.value;
      canvas?.setPointerCapture?.(event.pointerId);

      if (mode.value === 'manual') {
        if (hasResult.value) clearResultState();
        pointerDrawing = true;
        currentStroke.value = {
          points: [{ x: point.x, y: point.y }],
          size: brushSize.value / Math.max(1, point.rect.width),
          hardness: hardness.value / 100
        };
        scheduleRender();
        return;
      }

      if (mode.value === 'auto') {
        if (addRegionMode.value) {
          pointerRegioning = true;
          draftRegion.value = { x: point.x, y: point.y, w: 0, h: 0 };
          scheduleRender();
          return;
        }
        const hit = [...regions.value].reverse().find((region) => {
          return point.x >= region.x && point.x <= region.x + region.w && point.y >= region.y && point.y <= region.y + region.h;
        });
        selectedRegionId.value = hit ? hit.id : null;
        scheduleRender();
      }
    }

    function onCanvasPointerMove(event) {
      if (!pointerDrawing && !pointerRegioning) return;
      const point = eventPoint(event);
      if (pointerDrawing && currentStroke.value) {
        const points = currentStroke.value.points;
        const last = points[points.length - 1];
        if (Math.hypot(point.x - last.x, point.y - last.y) > 0.0015) {
          points.push({ x: point.x, y: point.y });
          scheduleRender();
        }
        return;
      }
      if (pointerRegioning && draftRegion.value) {
        const startX = draftRegion.value.x;
        const startY = draftRegion.value.y;
        draftRegion.value = {
          x: Math.min(startX, point.x),
          y: Math.min(startY, point.y),
          w: Math.abs(point.x - startX),
          h: Math.abs(point.y - startY)
        };
        scheduleRender();
      }
    }

    function onCanvasPointerUp(event) {
      if (pointerDrawing && currentStroke.value) {
        if (currentStroke.value.points.length) {
          strokes.value.push(currentStroke.value);
          redoStrokes.value = [];
        }
        currentStroke.value = null;
        pointerDrawing = false;
        scheduleRender();
      }

      if (pointerRegioning && draftRegion.value) {
        const draft = draftRegion.value;
        draftRegion.value = null;
        pointerRegioning = false;
        if (draft.w > 0.012 && draft.h > 0.012) {
          const region = {
            id: uid(),
            type: 'custom',
            label: TYPE_LABELS.custom,
            x: clamp(draft.x, 0, 1),
            y: clamp(draft.y, 0, 1),
            w: clamp(draft.w, 0, 1 - draft.x),
            h: clamp(draft.h, 0, 1 - draft.y),
            enabled: true,
            source: 'manual'
          };
          regions.value.push(region);
          selectedRegionId.value = region.id;
          clearResultState();
          toggleAddRegionMode(false);
          showToast('已添加自定义区域');
        }
        scheduleRender();
      }
      const canvas = previewCanvasRef.value;
      if (canvas?.hasPointerCapture?.(event.pointerId)) {
        canvas.releasePointerCapture(event.pointerId);
      }
    }

    function setView(nextView) {
      if ((nextView === 'result' || nextView === 'compare') && !hasResult.value) {
        showToast('请先完成一次去水印处理');
        return;
      }
      view.value = nextView;
      scheduleRender();
    }

    function onSplitInput() {
      scheduleRender();
    }

    function undoMask() {
      if (mode.value !== 'manual' || !strokes.value.length) return;
      redoStrokes.value.push(strokes.value.pop());
      clearResultState();
      scheduleRender();
    }

    function redoMask() {
      if (mode.value !== 'manual' || !redoStrokes.value.length) return;
      strokes.value.push(redoStrokes.value.pop());
      clearResultState();
      scheduleRender();
    }

    function clearMask() {
      if (mode.value === 'manual') {
        if (!strokes.value.length && !currentStroke.value) return;
        strokes.value = [];
        redoStrokes.value = [];
        currentStroke.value = null;
      } else {
        if (!regions.value.length) return;
        regions.value = [];
        selectedRegionId.value = null;
      }
      clearResultState();
      scheduleRender();
      showToast('蒙版已清除');
    }

    function clearResultState() {
      if (mode.value === 'batch' && activeBatchId.value) {
        const item = batch.value.find((entry) => entry.id === activeBatchId.value);
        if (item) {
          item.resultCanvas = null;
          item.resultBlob = null;
          item.resultWidth = 0;
          item.resultHeight = 0;
          item.status = 'pending';
          item.progress = 0;
          item.elapsed = 0;
        }
      }
      resultCanvas.value = null;
      resultBlob.value = null;
      resultWidth.value = 0;
      resultHeight.value = 0;
      lastElapsed.value = 0;
      if (view.value === 'result' || view.value === 'compare') view.value = 'mask';
      scheduleRender();
    }

    function toggleAddRegionMode(force) {
      if (mode.value !== 'auto') return;
      if (!image.value) {
        showToast('请先上传图片');
        return;
      }
      addRegionMode.value = typeof force === 'boolean' ? force : !addRegionMode.value;
      if (addRegionMode.value) {
        view.value = 'mask';
        selectedRegionId.value = null;
        showToast('在右侧图片上拖拽框选区域');
      }
      scheduleRender();
    }

    function selectRegion(region) {
      selectedRegionId.value = region.id;
      scheduleRender();
    }

    function onRegionToggle() {
      clearResultState();
      scheduleRender();
    }

    function regionMeta(region) {
      const cx = region.x + region.w / 2;
      const cy = region.y + region.h / 2;
      const vertical = cy < 0.34 ? '上' : cy > 0.66 ? '下' : '中';
      const horizontal = cx < 0.34 ? '左' : cx > 0.66 ? '右' : '中';
      const position = `${horizontal}${vertical}`.replace('中中', '中央');
      return `${position} · ${Math.round(region.w * 100)}% × ${Math.round(region.h * 100)}%`;
    }

    async function detectRegionsForCurrent() {
      if (!image.value || processing.value) return;
      const types = [...selectedTypes.value];
      if (!types.length) {
        showToast('请至少选择一种检测类型');
        return;
      }
      detecting.value = true;
      setStatus('loading', '自动检测中');
      try {
        await nextFrame();
        await new Promise((resolve) => setTimeout(resolve, 260));
        const detected = detectRegionsForImage(image.value, sensitivity.value, types, protectSubject.value);
        regions.value = detected;
        selectedRegionId.value = detected[0]?.id || null;
        addRegionMode.value = false;
        view.value = 'mask';
        clearResultState();
        scheduleRender();
        setStatus('ready', detected.length ? `检测完成 · ${detected.length} 个区域` : '未检测到区域');
        showToast(detected.length ? `检测到 ${detected.length} 个可编辑区域` : '未检测到明显水印，可手动添加区域');
      } catch (error) {
        setStatus('error', '检测失败');
        showToast(error.message || '检测失败，请重试');
      } finally {
        detecting.value = false;
      }
    }

    function detectRegionsForImage(sourceImage, detectSensitivity, types, protectMainSubject) {
      const maxSide = 260;
      const scale = Math.min(1, maxSide / Math.max(sourceImage.naturalWidth, sourceImage.naturalHeight));
      const width = Math.max(2, Math.round(sourceImage.naturalWidth * scale));
      const height = Math.max(2, Math.round(sourceImage.naturalHeight * scale));
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      ctx.drawImage(sourceImage, 0, 0, width, height);
      const pixels = ctx.getImageData(0, 0, width, height).data;
      const gray = new Float32Array(width * height);
      for (let i = 0, p = 0; i < gray.length; i += 1, p += 4) {
        gray[i] = (pixels[p] * 0.2126 + pixels[p + 1] * 0.7152 + pixels[p + 2] * 0.0722) / 255;
      }

      const scoreZone = (zone) => {
        const x0 = clamp(Math.floor(zone.x * width), 1, width - 2);
        const y0 = clamp(Math.floor(zone.y * height), 1, height - 2);
        const x1 = clamp(Math.ceil((zone.x + zone.w) * width), 2, width - 1);
        const y1 = clamp(Math.ceil((zone.y + zone.h) * height), 2, height - 1);
        let total = 0;
        let count = 0;
        for (let y = y0; y < y1; y += 1) {
          for (let x = x0; x < x1; x += 1) {
            const i = y * width + x;
            const gx = gray[i + 1] - gray[i - 1];
            const gy = gray[i + width] - gray[i - width];
            total += Math.min(1, Math.sqrt(gx * gx + gy * gy) * 2.2);
            count += 1;
          }
        }
        return count ? total / count : 0;
      };

      const growth = (1 - detectSensitivity / 100) * 0.022;
      return types.map((type) => {
        const base = ZONE_MAP[type] || ZONE_MAP.watermark;
        const zone = { ...base };
        if (type === 'ad' && protectMainSubject) {
          zone.x = Math.max(zone.x, 0.62);
          zone.y = Math.max(zone.y, 0.71);
          zone.h = Math.min(zone.h, 0.17);
        }
        const score = scoreZone(zone);
        zone.x = clamp(zone.x - growth, 0.01, 0.96);
        zone.y = clamp(zone.y - growth, 0.01, 0.94);
        zone.w = clamp(zone.w + growth * 2, 0.06, 0.98 - zone.x);
        zone.h = clamp(zone.h + growth * 2, 0.04, 0.96 - zone.y);
        return {
          id: uid(),
          type,
          label: TYPE_LABELS[type],
          x: zone.x,
          y: zone.y,
          w: zone.w,
          h: zone.h,
          enabled: true,
          source: 'auto',
          score
        };
      });
    }

    function removeRegion(id) {
      regions.value = regions.value.filter((region) => region.id !== id);
      if (selectedRegionId.value === id) selectedRegionId.value = null;
      clearResultState();
      scheduleRender();
      showToast('已删除检测区域');
    }

    async function addBatchFiles(files) {
      const capacity = BATCH_LIMIT - batch.value.length;
      if (capacity <= 0) {
        showToast('单批最多处理 20 张图片');
        return;
      }
      const accepted = files.slice(0, capacity);
      if (files.length > capacity) showToast(`已达到上限，仅添加前 ${capacity} 张`);
      const loadedItems = [];
      for (const file of accepted) {
        try {
          const loaded = await loadImageFile(file);
          loadedItems.push({
            id: uid(),
            file,
            url: loaded.url,
            image: markRaw(loaded.image),
            name: file.name || '粘贴的图片',
            width: loaded.image.naturalWidth,
            height: loaded.image.naturalHeight,
            status: 'pending',
            progress: 0,
            resultCanvas: null,
            resultBlob: null,
            resultWidth: 0,
            resultHeight: 0,
            regions: [],
            elapsed: 0,
            error: ''
          });
        } catch (error) {
          showToast(`${file.name || '图片'}读取失败`);
        }
      }
      if (!loadedItems.length) return;
      batch.value.push(...loadedItems);
      if (!activeBatchId.value) await selectBatchItem(loadedItems[0].id, false);
      showToast(`已添加 ${loadedItems.length} 张图片到队列`);
    }

    async function selectBatchItem(id, announce = true) {
      const item = batch.value.find((entry) => entry.id === id);
      if (!item) return;
      activeBatchId.value = id;
      image.value = item.image;
      currentFile.value = item.file;
      objectUrl.value = item.url;
      fileName.value = item.name;
      imageWidth.value = item.width;
      imageHeight.value = item.height;
      strokes.value = [];
      redoStrokes.value = [];
      currentStroke.value = null;
      regions.value = item.regions || [];
      selectedRegionId.value = null;
      addRegionMode.value = false;
      resultCanvas.value = item.resultCanvas;
      resultBlob.value = item.resultBlob;
      resultWidth.value = item.resultWidth;
      resultHeight.value = item.resultHeight;
      lastElapsed.value = item.elapsed;
      view.value = item.resultCanvas ? 'compare' : 'mask';
      zoom.value = 1;
      split.value = 50;
      await nextTick();
      rebuildPreviewFrame();
      renderPreview();
      if (announce) showToast(`正在预览：${item.name}`);
    }

    function batchStatusText(item) {
      if (item.status === 'processing') return `处理中 ${Math.round(item.progress)}%`;
      if (item.status === 'done') return '已完成';
      if (item.status === 'error') return '失败';
      return '待处理';
    }

    function batchProgress(item) {
      return item.status === 'done' ? 100 : item.progress || 0;
    }

    async function clearBatch() {
      if (processing.value || !batch.value.length) return;
      batch.value.forEach((item) => URL.revokeObjectURL(item.url));
      batch.value = [];
      activeBatchId.value = null;
      resetCurrentImage(true);
      showToast('批量队列已清空');
    }

    async function runCurrentJob() {
      if (processing.value) return;
      if (mode.value === 'batch') await runBatchJob();
      else await processSingleImage();
    }

    async function processSingleImage() {
      if (!image.value) {
        showToast('请先上传图片');
        return;
      }
      if (mode.value === 'manual' && !strokes.value.length) {
        showToast('请先在右侧图片上涂抹水印区域');
        return;
      }
      if (mode.value === 'auto' && !regions.value.some((region) => region.enabled)) {
        await detectRegionsForCurrent();
        if (!regions.value.some((region) => region.enabled)) {
          showToast('请先检测或手动添加水印区域');
          return;
        }
      }

      processing.value = true;
      processingTitle.value = '正在修复图片';
      processingPercent.value = 0;
      const started = startOperationClock();
      try {
        const result = await processImageToResult(
          image.value,
          {
            strokes: mode.value === 'manual' ? strokes.value : [],
            regions: mode.value === 'auto' ? regions.value.filter((region) => region.enabled) : []
          },
          1800,
          repairStrength.value / 100,
          (progress, label) => setProgress(progress, label)
        );
        resultCanvas.value = markRaw(result.canvas);
        resultBlob.value = result.blob;
        resultWidth.value = result.width;
        resultHeight.value = result.height;
        lastElapsed.value = stopOperationClock(started);
        view.value = 'compare';
        split.value = 50;
        await nextTick();
        renderPreview();
        setStatus('complete', `已完成 · ${formatSeconds(lastElapsed.value)}`);
        showToast('去水印完成，可拖动滑杆对比结果');
      } catch (error) {
        setStatus('error', '处理失败');
        showToast(error.message || '处理失败，请重试');
        stopOperationClock(started);
      } finally {
        processing.value = false;
      }
    }

    async function runBatchJob() {
      if (!batch.value.length) {
        showToast('请先添加批量图片');
        return;
      }
      const types = selectedTypes.value.length ? [...selectedTypes.value] : DETECT_TYPES.map((item) => item.value);
      processing.value = true;
      processingTitle.value = '批量处理中';
      processingPercent.value = 0;
      const started = startOperationClock();
      let lastDoneId = null;
      let failed = 0;

      for (let index = 0; index < batch.value.length; index += 1) {
        const item = batch.value[index];
        item.status = 'processing';
        item.progress = 1;
        item.error = '';
        item.resultCanvas = null;
        item.resultBlob = null;
        await selectBatchItem(item.id, false);
        setProgress(index / batch.value.length, `正在处理第 ${index + 1} / ${batch.value.length} 张`);
        try {
          await nextFrame();
          const detected = detectRegionsForImage(item.image, sensitivity.value, types, protectSubject.value);
          item.regions = detected;
          regions.value = detected;
          scheduleRender();
          const result = await processImageToResult(
            item.image,
            { strokes: [], regions: detected },
            1200,
            repairStrength.value / 100,
            (progress, label) => {
              item.progress = Math.round(progress * 100);
              setProgress((index + progress) / batch.value.length, `第 ${index + 1} / ${batch.value.length} 张 · ${label}`);
            }
          );
          item.resultCanvas = markRaw(result.canvas);
          item.resultBlob = result.blob;
          item.resultWidth = result.width;
          item.resultHeight = result.height;
          item.status = 'done';
          item.progress = 100;
          item.elapsed = result.elapsed;
          lastDoneId = item.id;
          if (activeBatchId.value === item.id) {
            resultCanvas.value = item.resultCanvas;
            resultBlob.value = item.resultBlob;
            resultWidth.value = item.resultWidth;
            resultHeight.value = item.resultHeight;
            lastElapsed.value = item.elapsed;
            view.value = 'compare';
            renderPreview();
          }
        } catch (error) {
          failed += 1;
          item.status = 'error';
          item.progress = 0;
          item.error = error.message || '处理失败';
        }
        await new Promise((resolve) => setTimeout(resolve, 90));
      }

      processing.value = false;
      lastElapsed.value = stopOperationClock(started);
      const doneCount = batch.value.filter((item) => item.status === 'done').length;
      if (lastDoneId) await selectBatchItem(lastDoneId, false);
      if (failed) setStatus('error', `批量完成 · ${doneCount} 成功 / ${failed} 失败`);
      else setStatus('complete', `批量完成 · ${doneCount} 张`);
      showToast(`批量处理完成：${doneCount} 张成功${failed ? `，${failed} 张失败` : ''}`);
    }

    async function processImageToResult(sourceImage, maskSpec, maxSide, strength, onProgress) {
      const started = performance.now();
      const sourceWidth = sourceImage.naturalWidth;
      const sourceHeight = sourceImage.naturalHeight;
      const scale = Math.min(1, maxSide / Math.max(sourceWidth, sourceHeight));
      const width = Math.max(2, Math.round(sourceWidth * scale));
      const height = Math.max(2, Math.round(sourceHeight * scale));

      onProgress?.(0.06, '读取原图');
      await nextFrame();

      const workCanvas = document.createElement('canvas');
      workCanvas.width = width;
      workCanvas.height = height;
      const workCtx = workCanvas.getContext('2d', { willReadFrequently: true });
      workCtx.drawImage(sourceImage, 0, 0, width, height);

      onProgress?.(0.22, '构建水印蒙版');
      await nextFrame();
      const mask = buildMaskForProcessing(width, height, maskSpec);
      const maskData = mask.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, width, height).data;
      const alpha = new Float32Array(width * height);
      let coverage = 0;
      for (let i = 0, p = 3; i < alpha.length; i += 1, p += 4) {
        const value = maskData[p] / 255;
        alpha[i] = value;
        if (value > 0.02) coverage += 1;
      }
      if (!coverage) throw new Error('蒙版为空，请先标记水印区域');

      onProgress?.(0.4, '分析边缘纹理');
      await nextFrame();
      const sourceData = workCtx.getImageData(0, 0, width, height);

      onProgress?.(0.58, '计算修复像素');
      await nextFrame();
      const repaired = inpaintPixels(sourceData, alpha, strength);

      onProgress?.(0.9, '合成修复结果');
      await nextFrame();
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      canvas.getContext('2d').putImageData(repaired, 0, 0);

      onProgress?.(0.97, '生成 PNG');
      const blob = await canvasToBlob(canvas);
      onProgress?.(1, '完成');
      return {
        canvas,
        blob,
        width,
        height,
        elapsed: (performance.now() - started) / 1000
      };
    }

    function buildMaskForProcessing(width, height, maskSpec) {
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = THEME.surface;
      ctx.strokeStyle = THEME.surface;

      (maskSpec.regions || []).forEach((region) => {
        if (!region.enabled) return;
        ctx.fillRect(region.x * width, region.y * height, region.w * width, region.h * height);
      });
      (maskSpec.strokes || []).forEach((stroke) => {
        if (!stroke.points.length) return;
        const lineWidth = Math.max(1, stroke.size * width);
        ctx.save();
        ctx.fillStyle = THEME.surface;
        ctx.strokeStyle = THEME.surface;
        ctx.lineWidth = lineWidth;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        const softness = (1 - (stroke.hardness ?? 1)) * lineWidth * 0.55;
        if (softness > 0.1) {
          ctx.shadowColor = THEME.surface;
          ctx.shadowBlur = softness;
        }
        if (stroke.points.length === 1) {
          const point = stroke.points[0];
          ctx.beginPath();
          ctx.arc(point.x * width, point.y * height, lineWidth / 2, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.beginPath();
          stroke.points.forEach((point, index) => {
            const x = point.x * width;
            const y = point.y * height;
            if (index === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          });
          ctx.stroke();
        }
        ctx.restore();
      });
      return canvas;
    }

    function inpaintPixels(imageData, hardAlpha, strength) {
      const width = imageData.width;
      const height = imageData.height;
      const count = width * height;
      const source = imageData.data;
      const alpha = featherMask(hardAlpha, width, height);
      const sumsR = new Float32Array(count);
      const sumsG = new Float32Array(count);
      const sumsB = new Float32Array(count);
      const sumsW = new Float32Array(count);

      for (let y = 0; y < height; y += 1) {
        let has = false;
        let lastR = 0;
        let lastG = 0;
        let lastB = 0;
        let distance = 0;
        for (let x = 0; x < width; x += 1) {
          const index = y * width + x;
          const p = index * 4;
          if (alpha[index] < 0.03) {
            has = true;
            lastR = source[p];
            lastG = source[p + 1];
            lastB = source[p + 2];
            distance = 0;
          } else if (has) {
            distance += 1;
            const weight = 1 / (distance + 1);
            sumsR[index] += lastR * weight;
            sumsG[index] += lastG * weight;
            sumsB[index] += lastB * weight;
            sumsW[index] += weight;
          }
        }
      }
      for (let y = 0; y < height; y += 1) {
        let has = false;
        let lastR = 0;
        let lastG = 0;
        let lastB = 0;
        let distance = 0;
        for (let x = width - 1; x >= 0; x -= 1) {
          const index = y * width + x;
          const p = index * 4;
          if (alpha[index] < 0.03) {
            has = true;
            lastR = source[p];
            lastG = source[p + 1];
            lastB = source[p + 2];
            distance = 0;
          } else if (has) {
            distance += 1;
            const weight = 1 / (distance + 1);
            sumsR[index] += lastR * weight;
            sumsG[index] += lastG * weight;
            sumsB[index] += lastB * weight;
            sumsW[index] += weight;
          }
        }
      }
      for (let x = 0; x < width; x += 1) {
        let has = false;
        let lastR = 0;
        let lastG = 0;
        let lastB = 0;
        let distance = 0;
        for (let y = 0; y < height; y += 1) {
          const index = y * width + x;
          const p = index * 4;
          if (alpha[index] < 0.03) {
            has = true;
            lastR = source[p];
            lastG = source[p + 1];
            lastB = source[p + 2];
            distance = 0;
          } else if (has) {
            distance += 1;
            const weight = 1 / (distance + 1);
            sumsR[index] += lastR * weight;
            sumsG[index] += lastG * weight;
            sumsB[index] += lastB * weight;
            sumsW[index] += weight;
          }
        }
      }
      for (let x = 0; x < width; x += 1) {
        let has = false;
        let lastR = 0;
        let lastG = 0;
        let lastB = 0;
        let distance = 0;
        for (let y = height - 1; y >= 0; y -= 1) {
          const index = y * width + x;
          const p = index * 4;
          if (alpha[index] < 0.03) {
            has = true;
            lastR = source[p];
            lastG = source[p + 1];
            lastB = source[p + 2];
            distance = 0;
          } else if (has) {
            distance += 1;
            const weight = 1 / (distance + 1);
            sumsR[index] += lastR * weight;
            sumsG[index] += lastG * weight;
            sumsB[index] += lastB * weight;
            sumsW[index] += weight;
          }
        }
      }

      let avgR = 0;
      let avgG = 0;
      let avgB = 0;
      let avgCount = 0;
      for (let i = 0; i < count; i += 1) {
        if (alpha[i] < 0.03) {
          const p = i * 4;
          avgR += source[p];
          avgG += source[p + 1];
          avgB += source[p + 2];
          avgCount += 1;
        }
      }
      if (avgCount) {
        avgR /= avgCount;
        avgG /= avgCount;
        avgB /= avgCount;
      }

      const filled = new Uint8ClampedArray(source);
      const effective = clamp(0.6 + strength * 0.55, 0, 1);
      for (let i = 0; i < count; i += 1) {
        const a = alpha[i];
        if (a < 0.03) continue;
        const p = i * 4;
        const weight = sumsW[i];
        const fillR = weight > 0 ? sumsR[i] / weight : avgR;
        const fillG = weight > 0 ? sumsG[i] / weight : avgG;
        const fillB = weight > 0 ? sumsB[i] / weight : avgB;
        const mix = clamp(a * effective, 0, 1);
        filled[p] = source[p] * (1 - mix) + fillR * mix;
        filled[p + 1] = source[p + 1] * (1 - mix) + fillG * mix;
        filled[p + 2] = source[p + 2] * (1 - mix) + fillB * mix;
      }

      for (let pass = 0; pass < 2; pass += 1) {
        const previous = new Uint8ClampedArray(filled);
        for (let y = 1; y < height - 1; y += 1) {
          for (let x = 1; x < width - 1; x += 1) {
            const index = y * width + x;
            if (alpha[index] < 0.08) continue;
            let r = 0;
            let g = 0;
            let b = 0;
            for (let oy = -1; oy <= 1; oy += 1) {
              for (let ox = -1; ox <= 1; ox += 1) {
                const p = ((y + oy) * width + (x + ox)) * 4;
                r += previous[p];
                g += previous[p + 1];
                b += previous[p + 2];
              }
            }
            const p = index * 4;
            filled[p] = r / 9;
            filled[p + 1] = g / 9;
            filled[p + 2] = b / 9;
          }
        }
      }

      return new ImageData(filled, width, height);
    }

    function featherMask(hardAlpha, width, height) {
      const soft = new Float32Array(hardAlpha.length);
      for (let y = 0; y < height; y += 1) {
        for (let x = 0; x < width; x += 1) {
          const index = y * width + x;
          if (hardAlpha[index] <= 0) continue;
          let total = 0;
          let samples = 0;
          for (let oy = -1; oy <= 1; oy += 1) {
            for (let ox = -1; ox <= 1; ox += 1) {
              const nx = clamp(x + ox, 0, width - 1);
              const ny = clamp(y + oy, 0, height - 1);
              total += hardAlpha[ny * width + nx];
              samples += 1;
            }
          }
          soft[index] = total / samples;
        }
      }
      return soft;
    }

    function canvasToBlob(canvas) {
      return new Promise((resolve, reject) => {
        canvas.toBlob((blob) => {
          if (blob) resolve(blob);
          else reject(new Error('PNG 导出失败'));
        }, 'image/png');
      });
    }

    function downloadCurrent() {
      if (mode.value === 'batch') {
        downloadBatchZip();
        return;
      }
      if (!resultBlob.value) {
        showToast('请先完成去水印处理');
        return;
      }
      downloadBlob(resultBlob.value, `${baseName(fileName.value)}-去水印.png`);
    }

    function downloadBlob(blob, name) {
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = name;
      anchor.style.display = 'none';
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1200);
      showToast(`已导出 ${name}`);
    }

    async function downloadBatchZip() {
      const doneItems = batch.value.filter((item) => item.status === 'done' && item.resultBlob);
      if (!doneItems.length) {
        showToast('队列中还没有已完成的图片');
        return;
      }
      try {
        const files = [];
        for (let index = 0; index < doneItems.length; index += 1) {
          const item = doneItems[index];
          const data = new Uint8Array(await item.resultBlob.arrayBuffer());
          files.push({
            name: `${String(index + 1).padStart(2, '0')}-${baseName(item.name)}-去水印.png`,
            data
          });
        }
        const zip = createZip(files);
        const stamp = new Date().toISOString().slice(0, 10);
        downloadBlob(zip, `电商图片去水印-${stamp}.zip`);
      } catch (error) {
        showToast(error.message || '批量打包失败');
      }
    }

    async function undoResult() {
      if (mode.value === 'batch' && activeBatchId.value) {
        const item = batch.value.find((entry) => entry.id === activeBatchId.value);
        if (!item || !item.resultCanvas) return;
        item.resultCanvas = null;
        item.resultBlob = null;
        item.resultWidth = 0;
        item.resultHeight = 0;
        item.status = 'pending';
        item.progress = 0;
        item.elapsed = 0;
        resultCanvas.value = null;
        resultBlob.value = null;
        resultWidth.value = 0;
        resultHeight.value = 0;
        lastElapsed.value = 0;
        view.value = 'mask';
        scheduleRender();
        setStatus('ready', '结果已撤销');
        showToast('当前图片结果已撤销，可重新处理');
        return;
      }
      if (!resultCanvas.value) return;
      clearResultState();
      view.value = 'mask';
      scheduleRender();
      setStatus('ready', '结果已撤销');
      showToast('处理结果已撤销，蒙版仍保留');
    }

    function onPaste(event) {
      const files = Array.from(event.clipboardData?.files || []).filter((file) => file.type.startsWith('image/'));
      if (files.length) {
        event.preventDefault();
        handleFiles(files);
      }
    }

    function onKeydown(event) {
      const tag = event.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z') {
        event.preventDefault();
        if (event.shiftKey) redoMask();
        else undoMask();
      }
      if ((event.key === 'Delete' || event.key === 'Backspace') && selectedRegionId.value && mode.value === 'auto') {
        event.preventDefault();
        removeRegion(selectedRegionId.value);
      }
    }

    function preventGlobalDrop(event) {
      event.preventDefault();
    }

    onMounted(() => {
      setStatus('loading', '引擎加载中');
      modelTimer = window.setTimeout(() => {
        modelReady.value = true;
        if (!processing.value) setStatus('ready', '本地引擎就绪');
      }, 950);

      document.addEventListener('paste', onPaste);
      document.addEventListener('keydown', onKeydown);
      document.addEventListener('dragover', preventGlobalDrop);
      document.addEventListener('drop', preventGlobalDrop);

      if ('ResizeObserver' in window && stageRef.value) {
        resizeObserver = new ResizeObserver(() => {
          if (!image.value) return;
          rebuildPreviewFrame();
          scheduleRender();
        });
        resizeObserver.observe(stageRef.value);
      }
    });

    onUnmounted(() => {
      clearTimeout(toastTimer);
      clearTimeout(modelTimer);
      clearInterval(operationTimer);
      if (renderHandle) cancelAnimationFrame(renderHandle);
      resizeObserver?.disconnect();
      document.removeEventListener('paste', onPaste);
      document.removeEventListener('keydown', onKeydown);
      document.removeEventListener('dragover', preventGlobalDrop);
      document.removeEventListener('drop', preventGlobalDrop);
      const urls = new Set([objectUrl.value, ...batch.value.map((item) => item.url)].filter(Boolean));
      urls.forEach((url) => URL.revokeObjectURL(url));
    });

    return {
      store,
      PAGEDATA,
      workbenchRef,
      stageRef,
      previewFrameRef,
      previewCanvasRef,
      mode,
      image,
      objectUrl,
      fileName,
      fileDimensions,
      fileSizeText,
      view,
      zoom,
      zoomPercent,
      split,
      brushSize,
      hardness,
      sensitivity,
      repairStrength,
      protectSubject,
      selectedTypes,
      detectTypes: DETECT_TYPES,
      strokes,
      regions,
      selectedRegionId,
      addRegionMode,
      processing,
      detecting,
      batch,
      activeBatchId,
      toastVisible,
      toastMessage,
      processingTitle,
      processingStage,
      processingPercent,
      processingElapsed,
      viewOptions: VIEW_OPTIONS,
      hasResult,
      inputModeNote,
      dropzoneTitle,
      dropzoneHelp,
      previewFrameStyle,
      previewFrameClass,
      canvasHintVisible,
      canvasHint,
      compareLineVisible,
      viewHint,
      summaryText,
      elapsedText,
      processBtnText,
      processDisabled,
      canDownload,
      downloadLabel,
      outputMeta,
      undoMaskDisabled,
      redoMaskDisabled,
      clearMaskDisabled,
      setMode,
      beforeUpload,
      useSample,
      resetCurrentImage,
      undoMask,
      redoMask,
      clearMask,
      selectRegion,
      regionMeta,
      onRegionToggle,
      removeRegion,
      toggleAddRegionMode,
      detectRegionsForCurrent,
      clearBatch,
      selectBatchItem,
      batchStatusText,
      batchProgress,
      runCurrentJob,
      setView,
      setZoom,
      onCanvasPointerDown,
      onCanvasPointerMove,
      onCanvasPointerUp,
      onSplitInput,
      undoResult,
      downloadCurrent
    };
  }
}
</script>

<style scoped>
.remove-watermark-layout {
  height: 100vh;
  width: 100vw;
  background: #fff;
}

.workspace-layout {
  flex: 1 1 auto;
  min-height: 0;
}

.remove-watermark-content {
  display: flex;
  height: 100%;
  min-height: 0;
  margin: 0 !important;
  padding: 0 !important;
  overflow: hidden;
  background: #fff;
}

.watermark-workbench {
  --bg: #fafafa;
  --surface: #ffffff;
  --surface-warm: #ffffff;
  --fg: #111111;
  --fg-2: #111111;
  --muted: #6b6b6b;
  --meta: #6b6b6b;
  --border: #e5e5e5;
  --border-soft: #e5e5e5;
  --accent: #2f6feb;
  --accent-on: #ffffff;
  --accent-hover: color-mix(in oklab, var(--accent), black 8%);
  --accent-active: color-mix(in oklab, var(--accent), black 14%);
  --success: #17a34a;
  --warn: #eab308;
  --danger: #dc2626;
  --font-display: "Inter", -apple-system, system-ui, sans-serif;
  --font-body: "Inter", -apple-system, system-ui, sans-serif;
  --font-mono: ui-monospace, "JetBrains Mono", monospace;
  --tracking-display: -0.01em;
  --radius-sm: 8px;
  --radius-md: 12px;
  --radius-pill: 9999px;
  --elev-raised: 0 2px 8px color-mix(in oklab, var(--fg), transparent 92%);
  --focus-ring: 0 0 0 3px color-mix(in oklab, var(--accent), transparent 70%);
  --motion-fast: 150ms;
  --motion-base: 200ms;
  --ease-standard: cubic-bezier(0.2, 0, 0, 1);

  width: 100%;
  height: 100%;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: var(--surface);
  color: var(--fg);
  font-family: var(--font-body);
  font-size: 14px;
  line-height: 1.5;
  -webkit-font-smoothing: antialiased;
  text-rendering: optimizeLegibility;
}

.watermark-workbench,
.watermark-workbench *,
.watermark-workbench *::before,
.watermark-workbench *::after {
  box-sizing: border-box;
}

.watermark-workbench h1,
.watermark-workbench h2,
.watermark-workbench h3,
.watermark-workbench p {
  margin: 0;
}

.watermark-workbench button:not(.ant-btn):not(.ant-switch),
.watermark-workbench input:not(.ant-input),
.watermark-workbench select:not(.ant-select-selector) {
  font: inherit;
  color: inherit;
}

.watermark-workbench button:not(.ant-btn):not(.ant-switch):focus-visible,
.watermark-workbench [tabindex]:not([class*="ant-"]):focus-visible {
  outline: none;
  box-shadow: var(--focus-ring);
}

.watermark-workbench svg {
  display: block;
}

.workspace {
  width: 100%;
  flex: 1;
  min-height: 0;
  display: grid;
  grid-template-columns: minmax(312px, 360px) minmax(0, 1fr);
  gap: 0;
  padding: 0;
  background: var(--surface);
}

.control-panel,
.preview-panel {
  min-width: 0;
  min-height: 0;
  background: var(--surface);
  border: 0;
  border-radius: 0;
  overflow: hidden;
}

.control-panel {
  display: flex;
  flex-direction: column;
  border-right: 1px solid var(--border);
}

.panel-scroll {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  scrollbar-width: thin;
  scrollbar-color: var(--border) transparent;
}

.panel-scroll::-webkit-scrollbar {
  width: 8px;
}

.panel-scroll::-webkit-scrollbar-thumb {
  background: var(--border);
  border: 2px solid var(--surface);
  border-radius: var(--radius-pill);
}

.control-section {
  padding: 17px 18px;
  border-bottom: 1px solid var(--border);
}

.control-section:last-child {
  border-bottom: 0;
}

.section-heading {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 13px;
}

.step-index {
  color: var(--muted);
  font-family: var(--font-mono);
  font-size: 9.5px;
  letter-spacing: 0.06em;
}

.section-heading h2 {
  font-family: var(--font-display);
  font-size: 12.5px;
  font-weight: 650;
  letter-spacing: 0.01em;
  line-height: 1.2;
}

.section-note {
  margin-left: auto;
  color: var(--muted);
  font-size: 10.5px;
  white-space: nowrap;
}

.file-card {
  display: grid;
  grid-template-columns: 46px minmax(0, 1fr) auto;
  align-items: center;
  gap: 10px;
  margin-top: 10px;
  padding: 8px;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: var(--surface);
}

.file-thumb {
  width: 46px;
  height: 46px;
  border-radius: 6px;
  border: 1px solid var(--border);
  object-fit: cover;
  background: color-mix(in oklab, var(--fg) 4%, var(--surface));
}

.file-info {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.file-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 11.5px;
  font-weight: 550;
}

.file-meta {
  display: flex;
  align-items: center;
  gap: 6px;
  color: var(--muted);
  font-family: var(--font-mono);
  font-size: 9.5px;
}

.meta-separator {
  width: 2px;
  height: 2px;
  border-radius: 50%;
  background: var(--muted);
}

.icon-button {
  width: 28px;
  height: 28px;
  display: inline-grid;
  place-items: center;
  padding: 0;
  border: 1px solid var(--border);
  border-radius: 7px;
  background: var(--surface);
  color: var(--muted);
  transition: color var(--motion-fast) var(--ease-standard), border-color var(--motion-fast) var(--ease-standard), background var(--motion-fast) var(--ease-standard);
}

.icon-button svg {
  width: 15px;
  height: 15px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.35;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.icon-button:hover {
  color: var(--fg);
  border-color: color-mix(in oklab, var(--fg) 35%, var(--border));
}

.icon-button:disabled {
  opacity: 0.38;
  cursor: not-allowed;
}

.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 36px;
  padding: 8px 14px;
  border: 1px solid transparent;
  border-radius: var(--radius-sm);
  background: transparent;
  color: var(--fg);
  font-size: 12px;
  font-weight: 550;
  line-height: 1.2;
  letter-spacing: -0.003em;
  transition: background var(--motion-fast) var(--ease-standard), border-color var(--motion-fast) var(--ease-standard), color var(--motion-fast) var(--ease-standard), transform 80ms var(--ease-standard);
}

.btn:active:not(:disabled) {
  transform: translateY(1px);
}

.btn svg {
  width: 15px;
  height: 15px;
  flex: none;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.45;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.btn:disabled {
  opacity: 0.42;
  cursor: not-allowed;
}

.btn-dark {
  background: var(--fg);
  border-color: var(--fg);
  color: var(--surface);
}

.btn-dark:hover:not(:disabled) {
  background: color-mix(in oklab, var(--fg) 86%, var(--surface));
}

.btn-ghost {
  background: transparent;
  border-color: transparent;
  color: var(--muted);
}

.btn-ghost:hover:not(:disabled) {
  color: var(--fg);
  background: color-mix(in oklab, var(--fg) 4%, transparent);
}

.btn-small {
  min-height: 30px;
  padding: 6px 10px;
  font-size: 10.5px;
  gap: 5px;
}

.btn-small svg {
  width: 13px;
  height: 13px;
}

.region-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 14px;
  padding-top: 11px;
  border-top: 1px solid var(--border);
  color: var(--muted);
  font-size: 10px;
}

.region-head span:last-child {
  font-family: var(--font-mono);
  font-size: 9.5px;
}

.region-list {
  display: flex;
  flex-direction: column;
  gap: 5px;
  margin-top: 7px;
}

.list-empty {
  padding: 12px;
  border: 1px dashed var(--border);
  border-radius: var(--radius-sm);
  color: var(--muted);
  text-align: center;
  font-size: 10px;
  line-height: 1.5;
}

.region-item {
  display: grid;
  grid-template-columns: 7px minmax(0, 1fr) auto auto;
  align-items: center;
  gap: 7px;
  min-height: 39px;
  padding: 5px 5px 5px 8px;
  border: 1px solid transparent;
  border-radius: 6px;
  background: color-mix(in oklab, var(--fg) 2.7%, var(--surface));
  cursor: pointer;
  transition: border-color var(--motion-fast) var(--ease-standard), background var(--motion-fast) var(--ease-standard), opacity var(--motion-fast) var(--ease-standard);
}

.region-item:hover {
  background: color-mix(in oklab, var(--fg) 4.5%, var(--surface));
}

.region-item.is-selected {
  border-color: color-mix(in oklab, var(--fg) 28%, var(--border));
  background: var(--surface);
}

.region-item.is-disabled {
  opacity: 0.58;
}

.region-dot {
  width: 7px;
  height: 7px;
  border-radius: 2px;
  background: var(--fg);
}

.region-copy {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.region-copy strong {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 10.5px;
  font-weight: 550;
}

.region-copy span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--muted);
  font-family: var(--font-mono);
  font-size: 8.5px;
}

.batch-list {
  display: flex;
  flex-direction: column;
  gap: 5px;
  margin-top: 9px;
  max-height: 226px;
  overflow-y: auto;
  padding-right: 2px;
}

.batch-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 7px;
  border: 1px solid transparent;
  border-radius: 7px;
  background: color-mix(in oklab, var(--fg) 2.6%, var(--surface));
  cursor: pointer;
  transition: border-color var(--motion-fast) var(--ease-standard), background var(--motion-fast) var(--ease-standard);
}

.batch-item:hover {
  background: color-mix(in oklab, var(--fg) 4.2%, var(--surface));
}

.batch-item.is-active {
  border-color: color-mix(in oklab, var(--fg) 28%, var(--border));
  background: var(--surface);
}

.batch-main {
  display: grid;
  grid-template-columns: 34px minmax(0, 1fr) auto;
  align-items: center;
  gap: 8px;
}

.batch-thumb {
  width: 34px;
  height: 34px;
  object-fit: cover;
  border: 1px solid var(--border);
  border-radius: 5px;
  background: var(--bg);
}

.batch-copy {
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.batch-copy strong {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 10px;
  font-weight: 550;
}

.batch-copy span {
  color: var(--muted);
  font-family: var(--font-mono);
  font-size: 8.5px;
}

.batch-state {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 6px;
  border-radius: var(--radius-pill);
  background: color-mix(in oklab, var(--fg) 5%, transparent);
  color: var(--muted);
  font-size: 8.5px;
  white-space: nowrap;
}

.batch-state::before {
  content: "";
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: currentColor;
}

.batch-state[data-state="processing"] {
  color: var(--warn);
  background: color-mix(in oklab, var(--warn) 11%, transparent);
}

.batch-state[data-state="done"] {
  color: var(--success);
  background: color-mix(in oklab, var(--success) 9%, transparent);
}

.batch-state[data-state="error"] {
  color: var(--danger);
  background: color-mix(in oklab, var(--danger) 8%, transparent);
}

.batch-progress {
  height: 2px;
  border-radius: var(--radius-pill);
  background: color-mix(in oklab, var(--fg) 8%, transparent);
  overflow: hidden;
}

.batch-progress span {
  display: block;
  height: 100%;
  width: 0;
  border-radius: inherit;
  background: var(--fg);
  transition: width var(--motion-base) var(--ease-standard);
}

.batch-item[data-state="done"] .batch-progress span {
  background: var(--success);
}

.batch-item[data-state="error"] .batch-progress span {
  background: var(--danger);
}

.panel-footer {
  flex: none;
  padding: 12px 18px 14px;
  border-top: 1px solid var(--border);
  background: var(--surface);
}

.footer-summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 8px;
  color: var(--muted);
  font-size: 10px;
}

.elapsed {
  font-family: var(--font-mono);
  font-size: 9.5px;
  font-variant-numeric: tabular-nums;
}

.preview-panel {
  display: flex;
  flex-direction: column;
}

.preview-toolbar {
  flex: none;
  min-height: 52px;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 12px;
  border-bottom: 1px solid var(--border);
  background: var(--surface);
}

.preview-heading {
  min-width: 120px;
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.preview-heading h2 {
  font-family: var(--font-display);
  font-size: 12.5px;
  font-weight: 650;
  letter-spacing: -0.005em;
}

.preview-heading span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--muted);
  font-size: 9.5px;
}

.view-tabs {
  display: flex;
  align-items: center;
  gap: 2px;
  padding: 3px;
  border-radius: var(--radius-sm);
  background: transparent;
  border: 1px solid var(--border);
}

.view-tab {
  min-height: 25px;
  padding: 4px 10px;
  border: 1px solid transparent;
  border-radius: 6px;
  background: transparent;
  color: var(--muted);
  font-size: 10.5px;
  transition: color var(--motion-fast) var(--ease-standard), background var(--motion-fast) var(--ease-standard), border-color var(--motion-fast) var(--ease-standard);
}

.view-tab:hover:not(:disabled) {
  color: var(--fg);
}

.view-tab.is-active {
  background: var(--surface);
  border-color: var(--border);
  color: var(--fg);
  box-shadow: 0 1px 2px color-mix(in oklab, var(--fg) 7%, transparent);
}

.view-tab:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}

.zoom-controls {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-left: auto;
}

.zoom-controls .icon-button {
  width: 26px;
  height: 26px;
}

.zoom-value {
  min-width: 42px;
  color: var(--muted);
  font-family: var(--font-mono);
  font-size: 9.5px;
  text-align: center;
  font-variant-numeric: tabular-nums;
}

.zoom-fit {
  height: 26px;
  padding: 0 8px;
  border: 1px solid var(--border);
  border-radius: 6px;
  background: var(--surface);
  color: var(--muted);
  font-size: 9.5px;
}

.zoom-fit:hover {
  color: var(--fg);
  border-color: color-mix(in oklab, var(--fg) 30%, var(--border));
}

.stage {
  position: relative;
  flex: 1;
  min-height: 0;
  overflow: auto;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: var(--surface);
  scrollbar-width: thin;
  scrollbar-color: var(--border) transparent;
}

.stage-empty {
  width: min(460px, 88%);
  margin: auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 30px;
}

.empty-illustration {
  width: 120px;
  color: color-mix(in oklab, var(--fg) 34%, var(--surface));
  margin-bottom: 14px;
}

.empty-illustration svg {
  width: 100%;
  height: auto;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.4;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.stage-empty h3 {
  font-family: var(--font-display);
  font-size: 15px;
  font-weight: 600;
  letter-spacing: -0.01em;
}

.stage-empty p {
  max-width: 42ch;
  margin-top: 6px;
  color: var(--muted);
  font-size: 11px;
  line-height: 1.55;
}

.stage-empty .btn {
  margin-top: 15px;
}

.preview-frame {
  position: relative;
  flex: none;
  margin: auto;
  border: 1px solid color-mix(in oklab, var(--fg) 14%, var(--border));
  border-radius: var(--radius-sm);
  overflow: hidden;
  background: var(--surface);
  box-shadow: 0 8px 24px color-mix(in oklab, var(--fg) 10%, transparent);
}

.preview-frame canvas {
  display: block;
  width: 100%;
  height: 100%;
  touch-action: none;
}

.preview-frame.is-editing canvas,
.preview-frame.is-regioning canvas {
  cursor: crosshair;
}

.preview-frame.is-ready canvas {
  cursor: default;
}

.canvas-hint {
  position: absolute;
  left: 50%;
  bottom: 12px;
  transform: translateX(-50%);
  padding: 5px 10px;
  border-radius: var(--radius-pill);
  background: color-mix(in oklab, var(--fg) 72%, transparent);
  color: var(--surface);
  font-size: 9.5px;
  white-space: nowrap;
  pointer-events: none;
  backdrop-filter: blur(6px);
}

.compare-line {
  position: absolute;
  top: 0;
  bottom: 0;
  left: 50%;
  width: 1px;
  background: var(--surface);
  box-shadow: 0 0 0 0.5px color-mix(in oklab, var(--fg) 20%, transparent), 0 0 12px color-mix(in oklab, var(--fg) 18%, transparent);
  pointer-events: none;
  z-index: 3;
}

.compare-knob {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 28px;
  height: 28px;
  display: grid;
  place-items: center;
  border: 1px solid color-mix(in oklab, var(--fg) 15%, var(--border));
  border-radius: 50%;
  background: var(--surface);
  color: var(--fg);
  box-shadow: 0 2px 8px color-mix(in oklab, var(--fg) 18%, transparent);
}

.compare-knob svg {
  width: 13px;
  height: 13px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.4;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.processing-overlay {
  position: absolute;
  inset: 0;
  z-index: 5;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: color-mix(in oklab, var(--bg) 58%, transparent);
  backdrop-filter: blur(6px);
}

.processing-card {
  width: min(360px, 92%);
  padding: 16px;
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  background: var(--surface);
  box-shadow: 0 18px 46px color-mix(in oklab, var(--fg) 16%, transparent);
}

.processing-top {
  display: grid;
  grid-template-columns: 22px minmax(0, 1fr) auto;
  align-items: center;
  gap: 9px;
}

.processing-top > div {
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.processing-top strong {
  font-size: 11.5px;
  font-weight: 600;
}

.processing-top div span {
  color: var(--muted);
  font-size: 9.5px;
}

.processing-percent {
  font-family: var(--font-mono);
  font-size: 10px;
  font-variant-numeric: tabular-nums;
}

.processing-spinner {
  width: 18px;
  height: 18px;
  border: 2px solid color-mix(in oklab, var(--fg) 12%, transparent);
  border-top-color: var(--fg);
  border-radius: 50%;
  animation: watermark-spin 0.8s linear infinite;
}

@keyframes watermark-spin {
  to { transform: rotate(360deg); }
}

.progress-track {
  height: 4px;
  margin-top: 13px;
  border-radius: var(--radius-pill);
  background: color-mix(in oklab, var(--fg) 9%, transparent);
  overflow: hidden;
}

.progress-track span {
  display: block;
  width: 0;
  height: 100%;
  border-radius: inherit;
  background: var(--fg);
  transition: width 160ms var(--ease-standard);
}

.processing-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: 8px;
  color: var(--muted);
  font-size: 8.5px;
}

.processing-foot b {
  font-family: var(--font-mono);
  font-weight: 500;
}

.preview-footer {
  flex: none;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 12px;
  border-top: 1px solid var(--border);
  background: var(--surface);
}

.compare-control {
  flex: 1;
  min-width: 220px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.compare-control > span {
  color: var(--muted);
  font-size: 9.5px;
  white-space: nowrap;
}

.compare-control input {
  flex: 1;
  min-width: 80px;
}

.compare-control output {
  min-width: 30px;
  color: var(--muted);
  font-family: var(--font-mono);
  font-size: 9px;
  text-align: right;
}

.preview-actions {
  display: flex;
  align-items: center;
  gap: 5px;
  margin-left: auto;
}

.output-meta {
  margin-right: 2px;
  color: var(--muted);
  font-family: var(--font-mono);
  font-size: 9px;
  white-space: nowrap;
}

.toast {
  position: fixed;
  left: 50%;
  bottom: 54px;
  transform: translateX(-50%);
  z-index: 100;
  max-width: min(440px, calc(100vw - 32px));
  padding: 9px 13px;
  border-radius: var(--radius-sm);
  background: var(--fg);
  color: var(--surface);
  box-shadow: 0 8px 28px color-mix(in oklab, var(--fg) 24%, transparent);
  font-size: 11px;
  text-align: center;
  animation: watermark-toast-in var(--motion-base) var(--ease-standard);
}

@keyframes watermark-toast-in {
  from { opacity: 0; transform: translate(-50%, 5px); }
  to { opacity: 1; transform: translate(-50%, 0); }
}

@media (max-width: 1260px) {
  .workspace {
    grid-template-columns: minmax(300px, 330px) minmax(0, 1fr);
  }
}

@media (max-width: 1000px) {
  .workspace {
    grid-template-columns: minmax(276px, 300px) minmax(0, 1fr);
  }

  .preview-heading {
    min-width: 96px;
  }
}

@media (max-width: 760px) {
  .remove-watermark-content {
    overflow: auto;
  }

  .watermark-workbench {
    height: auto;
    min-height: 100%;
    overflow: visible;
  }

  .workspace {
    flex: none;
    grid-template-columns: minmax(0, 1fr);
    gap: 0;
    padding: 0;
  }

  .control-panel {
    height: auto;
    border-right: 0;
    border-bottom: 1px solid var(--border);
  }

  .panel-scroll {
    overflow: visible;
  }

  .preview-panel {
    min-height: 640px;
  }

  .stage {
    min-height: 500px;
  }

}

@media (max-width: 640px) {
  .control-section {
    padding: 14px;
  }

  .panel-footer {
    padding: 11px 14px 13px;
  }

  .preview-toolbar {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    gap: 7px 10px;
    padding: 8px 10px;
  }

  .preview-heading {
    min-width: 0;
  }

  .view-tabs {
    grid-column: 1 / -1;
    grid-row: 2;
    width: 100%;
  }

  .view-tab {
    flex: 1;
  }

  .zoom-controls {
    grid-column: 2;
    grid-row: 1;
  }

  .preview-panel {
    min-height: 590px;
  }

  .stage {
    min-height: 440px;
    padding: 12px;
  }

  .stage-empty {
    padding: 22px 12px;
  }

  .preview-footer {
    flex-direction: column;
    align-items: stretch;
    gap: 7px;
    padding: 8px 10px;
  }

  .compare-control {
    min-width: 0;
  }

  .preview-actions {
    width: 100%;
    margin-left: 0;
    justify-content: flex-end;
  }

  .output-meta {
    margin-right: auto;
  }

  .icon-button,
  .zoom-fit {
    min-height: 32px;
  }

  .toast {
    bottom: 18px;
  }
}

@media (max-width: 420px) {
  .preview-heading span {
    display: none;
  }

  .preview-panel {
    min-height: 560px;
  }

  .stage {
    min-height: 410px;
  }

  .output-meta {
    display: none;
  }

  .footer-summary {
    font-size: 9.5px;
  }

  .zoom-value {
    min-width: 34px;
  }
}

@media (max-height: 760px) and (min-width: 761px) {
  .control-section {
    padding-block: 14px;
  }

}

@media (prefers-reduced-motion: reduce) {
  .watermark-workbench *,
  .watermark-workbench *::before,
  .watermark-workbench *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    scroll-behavior: auto !important;
    transition-duration: 0.01ms !important;
  }
}
</style>
