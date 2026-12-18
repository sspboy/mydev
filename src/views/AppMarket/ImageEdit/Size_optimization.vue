<!-- 模板说明：尺寸优化 · 批量图片处理 -->
<template>

    <!-- 异步加载通用素材选择组件 -->
    <selectimg
      v-if="selectImgState.selectimg_open"
      :data="selectImgState"
      @add_img_callback="addLibraryImages"
    />

  <a-layout class="size-layout">


    <a-layout>
      
      <menu_left :menudata="PAGEDATA.menudata" />

      <a-layout-content class="content_border">

        <!--head 导航组件  开始-->
        <menu_head />
        <!--head 导航组件  结束-->


        <div class="resize-workspace">
          <section class="settings-card">
            <div class="panel-head">
              <div>
                <h2>处理设置</h2>
              </div>
            </div>

            <div class="panel-body settings-body">
              <div class="field-block">
                <div class="field-label">保存文件夹 <span style="color:#ff4d4f">*</span></div>
                <div class="folder-row" :class="{ 'is-set': folderSet, 'is-stale': folderSet && !folderReady }">
                  <a-button class="folder-pick" @click="pickFolder">
                    <span class="fp-icon"><FolderOpenOutlined /></span>
                    <span class="fp-text">
                      <span class="fp-name">{{ folderName }}</span>
                      <span class="fp-sub">{{ folderSub }}</span>
                    </span>
                    <span class="fp-tag">{{ folderTag }}</span>
                  </a-button>
                  <a-button v-if="folderSet" class="fp-clear" @click="clearFolder">
                    <CloseOutlined />
                  </a-button>
                </div>
              </div>

              <div class="field-block">
                <div class="field-label">平台尺寸预设</div>
                <div class="preset-list">
                  <div class="preset-group" :class="{ 'is-open': douyinOpen }">
                    <a-button
                      block
                      class="preset-btn"
                      :class="{ active: selectedPreset === 'douyin' && !douyinOpen }"
                      :aria-expanded="douyinOpen"
                      aria-controls="douyin-preset-sizes"
                      @click="toggleDouyin"
                    >
                      <span class="preset-copy">
                        <span class="pt">抖音商品图</span>
                        <span class="pd">1:1 · 600 / 800</span>
                      </span>
                      <RightOutlined class="preset-arrow" />
                    </a-button>
                    <div id="douyin-preset-sizes" v-show="douyinOpen" class="preset-sizes">
                      <a-button
                        size="small"
                        class="size-chip"
                        :class="{ active: selectedSquare === '600' }"
                        :aria-pressed="selectedSquare === '600'"
                        @click="applySquare(600)"
                      >
                        600 × 600
                      </a-button>
                      <a-button
                        size="small"
                        class="size-chip"
                        :class="{ active: selectedSquare === '800' }"
                        :aria-pressed="selectedSquare === '800'"
                        @click="applySquare(800)"
                      >
                        800 × 800
                      </a-button>
                    </div>
                  </div>

                  <div class="preset-group" :class="{ 'is-open': ratio34Open }">
                    <a-button
                      block
                      class="preset-btn"
                      :class="{ active: selectedPreset === '34' && !ratio34Open }"
                      :aria-expanded="ratio34Open"
                      aria-controls="ratio34-preset-sizes"
                      @click="toggleRatio34"
                    >
                      <span class="preset-copy">
                        <span class="pt">商品 3:4 长图</span>
                        <span class="pd">3:4 · 主图常用</span>
                      </span>
                      <RightOutlined class="preset-arrow" />
                    </a-button>
                    <div id="ratio34-preset-sizes" v-show="ratio34Open" class="preset-sizes">
                      <a-button
                        size="small"
                        class="size-chip"
                        :class="{ active: selected34 === '600x800' }"
                        :aria-pressed="selected34 === '600x800'"
                        @click="applyRatio34(600, 800, '600x800')"
                      >
                        600 × 800
                      </a-button>
                      <a-button
                        size="small"
                        class="size-chip"
                        :class="{ active: selected34 === '750x1000' }"
                        :aria-pressed="selected34 === '750x1000'"
                        @click="applyRatio34(750, 1000, '750x1000')"
                      >
                        750 × 1000
                      </a-button>
                      <a-button
                        size="small"
                        class="size-chip"
                        :class="{ active: selected34 === '800x1067' }"
                        :aria-pressed="selected34 === '800x1067'"
                        @click="applyRatio34(800, 1067, '800x1067')"
                      >
                        800 × 1067
                      </a-button>
                    </div>
                  </div>

                  <div v-for="preset in customPresets" :key="preset.id" class="preset-item">
                    <a-button
                      block
                      class="preset-btn"
                      :class="{ active: selectedPreset === preset.id }"
                      @click="applyPreset(preset)"
                    >
                      <span class="preset-copy">
                        <span class="pt">{{ preset.name }}</span>
                        <span class="pd">{{ preset.w }} × {{ preset.h }}</span>
                      </span>
                    </a-button>
                    <a-button
                      type="text"
                      size="small"
                      class="preset-del"
                      @click.stop="removePreset(preset.id)"
                    >
                      <CloseOutlined />
                    </a-button>
                  </div>
                </div>

                <a-button block class="preset-add" @click="togglePresetForm">
                  <PlusOutlined />
                  <span>自定义尺寸</span>
                </a-button>

                <div v-if="showPresetForm" class="preset-form">
                  <a-input
                    v-model:value="presetDraft.name"
                    placeholder="预设名称，如 视频号主图"
                    :maxlength="16"
                    @press-enter="savePreset"
                  />
                  <div class="preset-dims">
                    <a-input-number v-model:value="presetDraft.w" :min="1" :max="8192" style="flex: 1;" />
                    <span>×</span>
                    <a-input-number v-model:value="presetDraft.h" :min="1" :max="8192" style="flex: 1;" />
                  </div>
                  <div class="preset-form-act">
                    <a-button type="primary" @click="savePreset">添加</a-button>
                    <a-button @click="showPresetForm = false">取消</a-button>
                  </div>
                </div>
              </div>
              <div class="field-block">
                <div class="field-label">缩放方式</div>
                <a-radio-group v-model:value="fitMode" button-style="solid" class="full-segment">
                  <a-radio-button value="contain">等比留白</a-radio-button>
                  <a-radio-button value="cover">居中裁剪</a-radio-button>
                  <a-radio-button value="stretch">拉伸填充</a-radio-button>
                </a-radio-group>
                <p class="field-tip">{{ fitTip }}</p>
              </div>

              <div class="field-block">
                <div class="field-label">背景</div>
                <a-radio-group v-model:value="background" class="bg-group" @change="handleBackgroundChange">
                  <a-radio value="white" class="bg-option">
                    <span class="rt">白色</span>
                    <span class="rd">纯白底，符合平台要求</span>
                  </a-radio>
                  <a-radio value="transparent" class="bg-option">
                    <span class="rt">透明</span>
                    <span class="rd">仅 PNG 支持</span>
                  </a-radio>
                </a-radio-group>
              </div>

              <div class="field-block">
                <div class="field-label">输出格式</div>
                <a-radio-group
                  v-model:value="outputFormat"
                  button-style="solid"
                  class="full-segment"
                  @change="handleFormatChange"
                >
                  <a-radio-button value="jpg">JPG</a-radio-button>
                  <a-radio-button value="png">PNG</a-radio-button>
                </a-radio-group>
                <p class="field-tip">{{ formatTip }}</p>
              </div>
            </div>
          </section>

          <section class="queue-card">
            
            <div class="panel-head" style="height: 49px;">
              <div>
                <h2>图片队列</h2>
              </div>

              <a-radio-group
                v-model:value="sourceMode"
                button-style="solid"
                size="small"
                @change="handleSourceChange"
              >
              
                <a-radio-button 
                  class="font_size_12" 
                  value="local" 
                  @click="pickLocalFiles">添加本地图片</a-radio-button>

                <a-radio-button 
                  class="font_size_12" 
                  value="asset" 
                  @click="openAssetSelector">添加素材中心</a-radio-button>
              </a-radio-group>

              <div class="queue-head-actions">

                <span class="meta">{{ queue.length }} 张</span>

                <a-button type="text" size="small" @click="openSaveFolder">
                  <FolderOpenOutlined />
                  <span>打开保存文件夹</span>
                </a-button>

                <a-button 
                  type="dashed" 
                  size="small" 
                  :disabled="processing || counts.processing > 0" @click="clearQueue">清空队列</a-button>
              </div>
              
            </div>

            <div class="panel-body queue-body">
              <input
                ref="localFileInput"
                class="local-file-input"
                type="file"
                multiple
                accept="image/png,image/jpeg,image/webp"
                @change="handleLocalFileChange"
              />

              <div class="queue-list">


                <a-empty
                  v-if="!queue.length"
                  :description="sourceMode === 'asset'
                    ? '尚未选择素材，再次点击“素材中心”继续选择'
                    : '队列为空，请点击“本地图片”选择图片'"
                />

                <div v-for="item in queue" :key="item.id" class="q-item" :class="'is-' + item.status">
                  <div class="q-thumbs">
                    <div v-if="item.url" class="q-thumb">
                      <a-image
                        :src="item.url"
                        :alt="item.name"
                        :preview="{ title: '原图' }"
                      />
                    </div>
                    <div v-else class="q-thumb q-thumb-empty"><PictureOutlined /></div>
                    <div v-if="item.resultUrl" class="q-thumb">
                      <a-image
                        :src="item.resultUrl"
                        :alt="'处理后 ' + item.name"
                        :preview="{ title: '处理后' }"
                      />
                    </div>
                  </div>
                  <div class="q-info">
                    <div class="q-name" :title="item.name">
                      <span class="q-name-text">{{ item.name }}</span>
                      <a-tag v-if="item.status === 'processing'" color="blue">处理中</a-tag>
                      <a-tag v-else-if="item.status === 'done'" color="green">处理成功</a-tag>
                      <a-tag v-else-if="item.status === 'error'" color="red">处理失败</a-tag>
                      <a-tag v-else>待处理</a-tag>
                    </div>
                    <div class="q-meta">
                      <span>{{ sourceLabel(item) }} · 原始 {{ item.w || '—' }}×{{ item.h || '—' }}</span>
                      <span>{{ fmtSize(item.size) }}</span>
                      <span v-if="item.status === 'done'" class="out-meta">
                        → 输出
                        <b>
                          {{ item.outW }}×{{ item.outH }}
                          {{ String(item.outFormat || outputFormat).toUpperCase() }}
                          {{ fmtSize(item.resultSize) }}
                        </b>
                      </span>
                    </div>
                  </div>
                  <div class="q-right">
                    <div class="q-actions">
                      <a-button
                        size="small"
                        type="primary"
                        :loading="item.status === 'processing'"
                        :disabled="!item.url || item.status === 'processing'"
                        @click="processItem(item)"
                      >
                        处理
                      </a-button>
                      <a-button v-if="item.status === 'done'" size="small" @click="saveItem(item)">
                        {{ item.savedName ? '重新保存' : '保存' }}
                      </a-button>
                      <a-button size="small" :disabled="item.status === 'processing'" @click="removeItem(item)">移除</a-button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            
          </section>
        </div>
      </a-layout-content>








    </a-layout>
  </a-layout>








  <a-drawer v-model:open="folderFilesOpen" placement="right" :width="460" @close="closeFolderFiles">
    <template #title>
      <div class="drawer-title">
        <span class="drawer-eyebrow">保存目录</span>
        <span class="drawer-title-text">{{ folderName || '本地文件夹' }}</span>
      </div>
    </template>

    <div class="history-toolbar">
      <span class="meta">共 <b>{{ folderFiles.length }}</b> 个文件</span>
      <a-button size="small" :loading="folderFilesLoading" @click="loadFolderFiles">刷新</a-button>
    </div>

    <div v-if="!folderSet" class="history-empty">
      请先选择一个本地文件夹
    </div>
    <div v-else-if="folderFilesLoading" class="history-empty">
      正在读取文件...
    </div>
    <div v-else-if="!folderFiles.length" class="history-empty">
      文件夹中暂无文件
    </div>
    <div v-else class="history-list">
      <div v-for="file in folderFiles" :key="file.name + '-' + file.lastModified" class="history-item">
        <div class="history-thumb">
          <a-image
            v-if="file.thumb"
            :src="file.thumb"
            :alt="file.name"
            :preview="{ title: file.name }"
            class="folder-file-preview"
          />
        </div>
        <div class="history-info">
          <div class="history-name" :title="file.name">{{ file.name }}</div>
          <div class="history-meta">
            <span>{{ fmtSize(file.size) }}</span>
            <span v-if="file.lastModified"> · {{ fmtTime(file.lastModified) }}</span>
          </div>
        </div>
        <div class="history-act">
          <a-button size="small" @click="saveFolderFileAs(file)">下载</a-button>
          <a-button size="small" danger @click="deleteFolderFile(file)">删除</a-button>
        </div>
      </div>
    </div>

    <template #footer>
      <div class="drawer-footer">
        <span class="drawer-note">仅显示当前文件夹下的文件</span>
        <a-button @click="closeFolderFiles">关闭</a-button>
      </div>
    </template>
  </a-drawer>

  <a-drawer v-model:open="historyDrawerOpen" placement="right" :width="420" @close="closeHistory">
    <template #title>
      <div class="drawer-title">
        <span class="drawer-eyebrow">处理记录</span>
        <span class="drawer-title-text">历史明细</span>
      </div>
    </template>

    <div class="history-toolbar">
      <span class="meta">共 <b>{{ history.length }}</b> 条记录</span>
      <a-button v-if="history.length" type="text" danger size="small" @click="clearHistory">
        清空记录
      </a-button>
    </div>

    <div class="history-summary">
      <span class="stat-chip">输出尺寸 <b>{{ historySizeCount }} 种</b></span>
      <span class="stat-chip">累计体积 <b>{{ fmtSize(historyTotalBytes) }}</b></span>
    </div>

    <div v-if="!history.length" class="history-empty">
      暂无处理记录，完成处理的图片会自动记录在这里
    </div>

    <div v-else class="history-list">
      <div v-for="record in history" :key="record.id" class="history-item">
        <div class="history-thumb">
          <img v-if="record.thumb" :src="record.thumb" :alt="record.name" loading="lazy" />
        </div>
        <div class="history-info">
          <div class="history-name" :title="record.name">{{ record.name }}</div>
          <div class="history-meta">
            原始 {{ record.srcW || '—' }}×{{ record.srcH || '—' }} → 输出
            <b>{{ record.outW }}×{{ record.outH }} {{ String(record.format || 'jpg').toUpperCase() }}</b>
            · {{ fmtSize(record.bytes) }}
          </div>
          <div class="history-sub">
            <span>{{ record.fitLabel }}</span>
            <span>{{ record.bgLabel }}</span>
            <span>{{ fmtTime(record.at) }}</span>
          </div>
        </div>
        <div class="history-act">
          <a-button size="small" @click="reuseHistory(record)">套用尺寸</a-button>
        </div>
      </div>
    </div>

    <template #footer>
      <div class="drawer-footer">
        <span class="drawer-note">记录保存在本地浏览器，最近 <b>60</b> 条</span>
        <a-button @click="closeHistory">关闭</a-button>
      </div>
    </template>
  </a-drawer>




</template>

<script>
import { computed, defineAsyncComponent, onBeforeUnmount, onMounted, reactive, ref, shallowRef } from 'vue';
import { useStore } from 'vuex';
import { message, Modal } from 'ant-design-vue';
import {
  CloseOutlined,
  DownloadOutlined,
  FolderOpenOutlined,
  HistoryOutlined,
  PictureOutlined,
  PlusOutlined,
  RightOutlined
} from '@ant-design/icons-vue';
import ImageProcessor from '@/assets/douyinshop/ImageProcessor.js';
import menu_left from '@/components/layout/menu_left.vue';
import menu_head from '@/components/layout/menu_head.vue';

const MAX_ITEMS = 20;
const CUSTOM_KEY = 'mydev.sizeOptimization.presets.v1';
const HISTORY_KEY = 'mydev.sizeOptimization.history.v1';
const HISTORY_MAX = 60;
const FS_DB = 'mydev.sizeOptimization.fs';
const FS_STORE = 'handles';
const FS_KEY = 'output';
const EXT = { jpg: 'jpg', png: 'png', webp: 'webp' };
const MIME = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp' };
const FIT_TIPS = {
  contain: '等比缩放，多余区域填充白色',
  cover: '填满画布，超出部分居中裁剪',
  stretch: '拉伸到目标尺寸，可能轻微变形'
};
const FIT_LABELS = { contain: '等比留白', cover: '居中裁剪', stretch: '拉伸填充' };
const BG_LABELS = { white: '白底', transparent: '透明底' };

function clampInt(value, min, max) {
  const num = parseInt(value, 10);
  if (Number.isNaN(num)) return min;
  return Math.min(max, Math.max(min, num));
}

function fmtSize(bytes) {
  if (bytes == null) return '—';
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1048576) return (bytes / 1024).toFixed(0) + ' KB';
  return (bytes / 1048576).toFixed(1) + ' MB';
}

function fmtTime(timestamp) {
  const date = new Date(timestamp);
  const pad = (num) => (num < 10 ? '0' : '') + num;
  return (date.getMonth() + 1) + '-' + pad(date.getDate()) + ' ' + pad(date.getHours()) + ':' + pad(date.getMinutes());
}

function outputName(item, width, height, format) {
  const base = item.name.replace(/\.[a-zA-Z0-9]+$/, '');
  return base + '_' + width + 'x' + height + '.' + EXT[format];
}

function makeThumb(canvas) {
  try {
    const scale = Math.min(96 / canvas.width, 96 / canvas.height, 1);
    const width = Math.max(1, Math.round(canvas.width * scale));
    const height = Math.max(1, Math.round(canvas.height * scale));
    const thumb = document.createElement('canvas');
    thumb.width = width;
    thumb.height = height;
    const ctx = thumb.getContext('2d');
    ctx.fillStyle = 'rgb(255,255,255)';
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(canvas, 0, 0, width, height);
    return thumb.toDataURL('image/jpeg', 0.6);
  } catch (error) {
    return '';
  }
}

export default {
  name: 'Sizeoptimization',
  components: {
    menu_left,
    menu_head,
    CloseOutlined,
    DownloadOutlined,
    FolderOpenOutlined,
    HistoryOutlined,
    PictureOutlined,
    PlusOutlined,
    RightOutlined,
    selectimg: defineAsyncComponent(() => import('@/components/AppMarket/Douyinshop/ProductList/selectImg.vue'))
  },
  setup() {
    const store = useStore();
    const PAGEDATA = reactive({
      title: '尺寸优化',
      menudata: {
        key: '107',
        openKeys: 'PicEdit'
      }
    });

    const outW = ref(800);
    const outH = ref(800);
    const fitMode = ref('contain');
    const outputFormat = ref('jpg');
    const background = ref('white');
    const fitTip = computed(() => FIT_TIPS[fitMode.value]);
    const formatTip = computed(() => (
      outputFormat.value === 'jpg'
        ? 'JPG 体积小，适合平台主图'
        : 'PNG 无损导出，支持透明背景'
    ));

    const douyinOpen = ref(false);
    const ratio34Open = ref(false);
    const selectedPreset = ref('douyin');
    const selectedSquare = ref('800');
    const selected34 = ref('');
    const customPresets = ref(loadCustomPresets());
    const showPresetForm = ref(false);
    const presetDraft = reactive({ name: '', w: 1080, h: 1260 });

    const queue = ref([]);
    const processing = ref(false);
    const counts = computed(() => {
      const result = { ready: 0, processing: 0, done: 0, error: 0 };
      queue.value.forEach((item) => {
        result[item.status] = (result[item.status] || 0) + 1;
      });
      return result;
    });
    const startLabel = computed(() => {
      if (processing.value) return '处理中…';
      if (counts.value.ready) return '开始处理 (' + counts.value.ready + ')';
      if (counts.value.done) return '再次处理';
      return '开始处理';
    });

    const supportsFS = typeof window !== 'undefined' && typeof window.showDirectoryPicker === 'function';
    const dirHandle = shallowRef(null);
    const folderReady = ref(false);
    const folderSet = computed(() => !!dirHandle.value);
    const folderName = computed(() => {
      if (!supportsFS) return '当前浏览器不支持';
      return dirHandle.value ? dirHandle.value.name : '选择保存文件夹';
    });
    const folderSub = computed(() => {
      if (!supportsFS) return '请使用 Chrome / Edge 选择保存文件夹';
      if (!dirHandle.value) return '下载时直接写入该文件夹';
      return folderReady.value ? '下载时直接写入该文件夹' : '需要重新授权才能写入';
    });
    const folderTag = computed(() => {
      if (!supportsFS) return '不支持';
      if (!dirHandle.value) return '未设置';
      return folderReady.value ? '已连接' : '待授权';
    });

    const sourceMode = ref('local');
    const localFileInput = ref(null);
    const selectImgState = reactive({ selectimg_open: false });
    const folderFilesOpen = ref(false);
    const folderFiles = ref([]);
    const folderFilesLoading = ref(false);
    const historyDrawerOpen = ref(false);
    const history = ref(loadHistory());
    const historySizeCount = computed(() => {
      return new Set(history.value.map((record) => record.outW + '×' + record.outH)).size;
    });
    const historyTotalBytes = computed(() => {
      return history.value.reduce((total, record) => total + (record.bytes || 0), 0);
    });

    let uid = 0;
    let unmounted = false;

    function loadCustomPresets() {
      try {
        const raw = localStorage.getItem(CUSTOM_KEY);
        const list = raw ? JSON.parse(raw) : [];
        if (!Array.isArray(list)) return [];
        return list.map((item, index) => ({
          id: item.id || 'preset-custom-' + (index + 1),
          name: String(item.name || '自定义尺寸').slice(0, 16),
          w: clampInt(item.w, 1, 8192),
          h: clampInt(item.h, 1, 8192),
          custom: true
        }));
      } catch (error) {
        return [];
      }
    }

    function persistCustomPresets() {
      try {
        localStorage.setItem(CUSTOM_KEY, JSON.stringify(customPresets.value.map((preset) => ({
          id: preset.id,
          name: preset.name,
          w: preset.w,
          h: preset.h
        }))));
      } catch (error) {
        // 隐私模式或容量不足时忽略持久化失败
      }
    }

    function applyPreset(preset) {
      selectedPreset.value = preset.id;
      selectedSquare.value = '';
      selected34.value = '';
      douyinOpen.value = false;
      ratio34Open.value = false;
      outW.value = clampInt(preset.w, 1, 8192);
      outH.value = clampInt(preset.h, 1, 8192);
    }

    function removePreset(id) {
      customPresets.value = customPresets.value.filter((preset) => preset.id !== id);
      persistCustomPresets();
      if (selectedPreset.value === id) selectedPreset.value = '';
      message.success('预设已删除');
    }

    function applySquare(side) {
      const size = clampInt(side, 1, 8192);
      outW.value = size;
      outH.value = size;
      selectedPreset.value = 'douyin';
      selectedSquare.value = String(size);
      selected34.value = '';
      ratio34Open.value = false;
    }

    function applyRatio34(width, height, key) {
      outW.value = clampInt(width, 1, 8192);
      outH.value = clampInt(height, 1, 8192);
      selectedPreset.value = '34';
      selected34.value = key;
      selectedSquare.value = '';
      douyinOpen.value = false;
    }

    function toggleDouyin() {
      douyinOpen.value = !douyinOpen.value;
      if (douyinOpen.value) ratio34Open.value = false;
    }

    function toggleRatio34() {
      ratio34Open.value = !ratio34Open.value;
      if (ratio34Open.value) douyinOpen.value = false;
    }

    function togglePresetForm() {
      showPresetForm.value = !showPresetForm.value;
      if (!showPresetForm.value) return;
      presetDraft.name = '';
      presetDraft.w = outW.value;
      presetDraft.h = outH.value;
    }

    function savePreset() {
      const preset = {
        id: 'preset-custom-' + Date.now().toString(36),
        name: String(presetDraft.name || '').trim().slice(0, 16) || '自定义尺寸',
        w: clampInt(presetDraft.w, 1, 8192),
        h: clampInt(presetDraft.h, 1, 8192),
        custom: true
      };
      customPresets.value.push(preset);
      persistCustomPresets();
      applyPreset(preset);
      showPresetForm.value = false;
      message.success('预设已添加');
    }

    function handleBackgroundChange() {
      if (background.value === 'transparent' && outputFormat.value === 'jpg') {
        outputFormat.value = 'png';
        message.info('透明背景已自动切换为 PNG');
      }
    }

    function handleFormatChange() {
      if (outputFormat.value === 'jpg' && background.value === 'transparent') {
        background.value = 'white';
        message.info('JPG 不支持透明背景，已切换为白色背景');
      }
    }

    function openDb() {
      return new Promise((resolve, reject) => {
        if (!window.indexedDB) {
          reject(new Error('当前浏览器不支持 IndexedDB'));
          return;
        }
        const request = indexedDB.open(FS_DB, 1);
        request.onupgradeneeded = () => {
          request.result.createObjectStore(FS_STORE);
        };
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
    }

    function idbPut(key, value) {
      return openDb().then((db) => new Promise((resolve, reject) => {
        const transaction = db.transaction(FS_STORE, 'readwrite');
        transaction.objectStore(FS_STORE).put(value, key);
        transaction.oncomplete = () => resolve();
        transaction.onerror = () => reject(transaction.error);
      }));
    }

    function idbGet(key) {
      return openDb().then((db) => new Promise((resolve, reject) => {
        const transaction = db.transaction(FS_STORE, 'readonly');
        const request = transaction.objectStore(FS_STORE).get(key);
        request.onsuccess = () => resolve(request.result || null);
        request.onerror = () => reject(request.error);
      }));
    }

    function idbDel(key) {
      return openDb().then((db) => new Promise((resolve, reject) => {
        const transaction = db.transaction(FS_STORE, 'readwrite');
        transaction.objectStore(FS_STORE).delete(key);
        transaction.oncomplete = () => resolve();
        transaction.onerror = () => reject(transaction.error);
      }));
    }

    async function openSaveFolder() {
      if (!dirHandle.value) {
        await pickFolder();
        return;
      }
      const granted = await ensureFolder();
      if (!granted) {
        message.warning('???????????????????');
        return;
      }
      folderFilesOpen.value = true;
      await loadFolderFiles();
    }

    function closeFolderFiles() {
      folderFilesOpen.value = false;
    }

    function isImageFileName(name) {
      return /\.(png|jpe?g|webp|gif|bmp)$/i.test(String(name || ''));
    }

    async function loadFolderFiles() {
      if (!dirHandle.value) {
        folderFiles.value = [];
        return;
      }
      folderFilesLoading.value = true;
      try {
        const granted = await ensureFolder();
        if (!granted) {
          message.warning('???????????????????');
          folderFiles.value = [];
          return;
        }
        const list = [];
        for await (const entry of dirHandle.value.values()) {
          // 展示当前文件夹下的所有文件；子文件夹不递归展开
          if (!entry || entry.kind !== 'file') continue;
          const file = await entry.getFile();
          list.push({
            name: entry.name,
            size: file.size,
            lastModified: file.lastModified,
            thumb: '',
            isImage: isImageFileName(entry.name),
            _file: file
          });
        }
        list.sort((a, b) => (b.lastModified || 0) - (a.lastModified || 0));
        folderFiles.value = list.slice(0, 200);

        const previewItems = folderFiles.value.filter((item) => item.isImage).slice(0, 40);
        for (const item of previewItems) {
          try {
            item.thumb = await readFileThumb(item._file);
          } catch (e) {
            item.thumb = '';
          }
        }
      } catch (error) {
        console.error('[SizeOptimization] loadFolderFiles failed:', error);
        message.error('??????????' + ((error && error.message) || '????'));
      } finally {
        folderFilesLoading.value = false;
      }
    }

    function readFileThumb(file) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(reader.error || new Error('read thumb failed'));
        reader.readAsDataURL(file);
      });
    }

    async function saveFolderFileAs(item) {
      if (!item || !item._file) return;
      const url = URL.createObjectURL(item._file);
      const link = document.createElement('a');
      link.href = url;
      link.download = item.name;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    }

    function deleteFolderFile(item) {
      if (!item || !dirHandle.value) return;
      Modal.confirm({
        title: '确认删除文件？',
        content: '删除后无法从当前文件夹恢复：“' + item.name + '”',
        okText: '删除',
        cancelText: '取消',
        okType: 'danger',
        async onOk() {
          const granted = await ensureFolder();
          if (!granted) {
            message.warning('文件夹未授权写入，无法删除文件');
            return;
          }
          try {
            await dirHandle.value.removeEntry(item.name);
            message.success('已删除“' + item.name + '”');
            await loadFolderFiles();
          } catch (error) {
            message.error('删除失败：' + ((error && error.message) || '未知错误'));
          }
        }
      });
    }

    async function pickFolder() {
      if (!supportsFS) {
        message.warning('????????????????? Chrome / Edge');
        return;
      }
      try {
        const handle = await window.showDirectoryPicker({
          id: 'mydev-size-output',
          mode: 'readwrite',
          startIn: dirHandle.value || 'downloads'
        });
        let permission = 'granted';
        if (handle.requestPermission) {
          permission = await handle.requestPermission({ mode: 'readwrite' });
        }
        dirHandle.value = handle;
        folderReady.value = permission === 'granted';
        idbPut(FS_KEY, handle).catch(() => {});
        message.success(folderReady.value
          ? '?????' + handle.name + '?????????????'
          : '????????????????');
      } catch (error) {
        if (error && (error.name === 'AbortError' || error.name === 'NotAllowedError')) return;
        message.error('?????????' + ((error && error.message) || '????'));
      }
    }
    async function pickFolder(options = {}) {
      const openAfterPick = !!options.openAfterPick;
      if (!supportsFS) {
        message.warning('当前浏览器不支持选择文件夹，请使用 Chrome / Edge');
        return;
      }
      try {
        const handle = await window.showDirectoryPicker({
          id: 'mydev-size-output',
          mode: 'readwrite',
          startIn: dirHandle.value || 'downloads'
        });
        let permission = 'granted';
        if (handle.requestPermission) {
          permission = await handle.requestPermission({ mode: 'readwrite' });
        }
        dirHandle.value = handle;
        folderReady.value = permission === 'granted';
        idbPut(FS_KEY, handle).catch(() => {});
        message.success(folderReady.value
          ? '已连接到“' + handle.name + '”，下载将直接写入此文件夹'
          : '已选择文件夹，写入前需要重新授权');
        if (openAfterPick && folderReady.value) {
          await openDirectoryHandle(handle);
        }
      } catch (error) {
        if (error && (error.name === 'AbortError' || error.name === 'NotAllowedError')) return;
        message.error('无法访问该文件夹：' + ((error && error.message) || '未知错误'));
      }
    }

    function clearFolder() {
      dirHandle.value = null;
      folderReady.value = false;
      idbDel(FS_KEY).catch(() => {});
      message.success('已断开保存文件夹，输出将走浏览器下载');
    }

    async function restoreFolder() {
      if (!supportsFS) return;
      try {
        const handle = await idbGet(FS_KEY);
        if (!handle) return;
        dirHandle.value = handle;
        if (handle.queryPermission) {
          folderReady.value = (await handle.queryPermission({ mode: 'readwrite' })) === 'granted';
        }
      } catch (error) {
        dirHandle.value = null;
        folderReady.value = false;
      }
    }

    async function ensureFolder() {
      if (!dirHandle.value) return false;
      try {
        if (dirHandle.value.queryPermission) {
          const current = await dirHandle.value.queryPermission({ mode: 'readwrite' });
          if (current === 'granted') {
            folderReady.value = true;
            return true;
          }
        }
        if (dirHandle.value.requestPermission) {
          const permission = await dirHandle.value.requestPermission({ mode: 'readwrite' });
          folderReady.value = permission === 'granted';
          return folderReady.value;
        }
      } catch (error) {
        console.error('[SizeOptimization] ensureFolder failed:', error);
        folderReady.value = false;
        return false;
      }
      return folderReady.value;
    }

    async function uniqueName(name) {
      const dot = name.lastIndexOf('.');
      const base = dot > 0 ? name.slice(0, dot) : name;
      const extension = dot > 0 ? name.slice(dot) : '';
      let candidate = name;
      for (let index = 2; index < 200; index++) {
        try {
          await dirHandle.value.getFileHandle(candidate);
          candidate = base + ' (' + index + ')' + extension;
        } catch (error) {
          // NotFoundError ???????????????????????
          if (error && error.name === 'NotFoundError') return candidate;
          throw error;
        }
      }
      return base + ' (' + Date.now() + ')' + extension;
    }

    async function writeToFolder(name, blob) {
      if (!dirHandle.value) throw new Error('????????');
      const finalName = await uniqueName(name);
      const fileHandle = await dirHandle.value.getFileHandle(finalName, { create: true });
      const writable = await fileHandle.createWritable();
      try {
        await writable.write(blob);
        await writable.close();
      } catch (error) {
        try { await writable.abort(); } catch (e) {}
        throw error;
      }
      return finalName;
    }

    function triggerDownload(item) {
      const link = document.createElement('a');
      link.href = item.resultUrl;
      link.download = item.outName || outputName(item, item.outW, item.outH, item.outFormat);
      document.body.appendChild(link);
      link.click();
      link.remove();
    }

    async function saveItem(item) {
      if (!item || !item.resultUrl) return;
      const name = item.outName || outputName(item, item.outW, item.outH, item.outFormat);
      if (dirHandle.value) {
        const granted = await ensureFolder();
        if (granted) {
          try {
            const blob = await (await fetch(item.resultUrl)).blob();
            const savedName = await writeToFolder(name, blob);
            item.savedName = savedName;
            message.success('已保存到“' + dirHandle.value.name + '” / ' + savedName);
            return;
          } catch (error) {
            const errName = (error && error.name) || '';
            if (errName === 'NotAllowedError' || errName === 'SecurityError') {
              folderReady.value = false;
            }
            console.error('[SizeOptimization] saveItem write failed:', error);
            message.warning('写入文件夹失败：' + ((error && error.message) || '未知错误') + '，已改为浏览器下载');
          }
        } else {
          message.warning('保存文件夹未授权写入，已改为浏览器下载');
        }
      }
      triggerDownload(item);
    }

    async function saveAll() {
      const doneItems = queue.value.filter((item) => item.status === 'done');
      if (!doneItems.length) return;
      if (dirHandle.value) {
        const granted = await ensureFolder();
        if (granted) {
          let success = 0;
          let failed = 0;
          for (const item of doneItems) {
            try {
              const blob = await (await fetch(item.resultUrl)).blob();
              const savedName = await writeToFolder(item.outName || outputName(item, item.outW, item.outH, item.outFormat), blob);
              item.savedName = savedName;
              success++;
            } catch (error) {
              const errName = (error && error.name) || '';
              if (errName === 'NotAllowedError' || errName === 'SecurityError') {
                folderReady.value = false;
              }
              console.error('[SizeOptimization] saveAll write failed:', error);
              failed++;
            }
          }
          if (success > 0) {
            message.success('??? ' + success + ' ?????' + dirHandle.value.name + '?' + (failed ? '?' + failed + ' ???' : ''));
          } else {
            message.warning('????????' + failed + ' ???????????????');
          }
          return;
        }
        message.warning('???????????????????');
      }
      doneItems.forEach(triggerDownload);
      message.success('????? ' + doneItems.length + ' ???');
    }

    function handleSourceChange() {
      if (sourceMode.value === 'asset') {
        openAssetSelector();
      } else {
        selectImgState.selectimg_open = false;
      }
    }

    function openAssetSelector() {
      sourceMode.value = 'asset';
      selectImgState.selectimg_open = true;
    }

    function pickLocalFiles() {
      if (queue.value.length >= MAX_ITEMS) {
        message.warning('最多添加 ' + MAX_ITEMS + ' 张图片');
        return;
      }
      if (localFileInput.value) localFileInput.value.click();
    }

    function handleLocalFileChange(event) {
      const files = Array.from(event.target.files || []);
      event.target.value = '';
      files.forEach((file) => beforeUpload(file));
    }

    function addLibraryImages(selectedMaterials) {
      const selected = Array.isArray(selectedMaterials) ? selectedMaterials : [];
      const photos = selected.filter((material) => material.material_type === 'photo' && material.byte_url);
      if (!photos.length) {
        message.warning('请选择图片素材');
        return;
      }

      const available = MAX_ITEMS - queue.value.length;
      if (available <= 0) {
        message.warning('最多添加 ' + MAX_ITEMS + ' 张图片');
        return;
      }

      const accepted = photos.slice(0, available);
      accepted.forEach((material) => {
        const photoInfo = material.photo_info || {};
        const sizeKb = Number(material.size);
        const item = reactive({
          id: 'i' + (++uid),
          name: material.materil_name || ('素材图-' + material.material_id),
          size: Number.isFinite(sizeKb) ? sizeKb * 1024 : null,
          w: photoInfo.width || null,
          h: photoInfo.height || null,
          url: material.byte_url,
          kind: 'asset',
          status: 'ready',
          progress: 0
        });
        queue.value.push(item);
        if (!item.w || !item.h) readImageDims(item);
      });

      if (accepted.length < photos.length) {
        message.warning('已达到 ' + MAX_ITEMS + ' 张上限，仅加入 ' + accepted.length + ' 张');
      } else {
        message.success('已从素材中心加入 ' + accepted.length + ' 张图片');
      }
    }

    function beforeUpload(file) {
      const isImage = (
        (/^image\//.test(file.type) && /(png|jpe?g|webp)/i.test(file.type)) ||
        /\.(png|jpe?g|webp)$/i.test(file.name)
      );
      if (!isImage) {
        message.warning('仅支持 JPG、PNG、WEBP 图片');
        return false;
      }
      if (queue.value.length >= MAX_ITEMS) {
        message.warning('最多添加 ' + MAX_ITEMS + ' 张图片');
        return false;
      }
      readFile(file);
      return false;
    }

    function readFile(file) {
      const item = reactive({
        id: 'i' + (++uid),
        name: file.name,
        size: file.size,
        kind: 'file',
        status: 'ready',
        progress: 0,
        url: ''
      });
      queue.value.push(item);
      const reader = new FileReader();
      reader.onload = () => {
        item.url = reader.result;
        readImageDims(item);
      };
      reader.onerror = () => {
        item.status = 'error';
      };
      reader.readAsDataURL(file);
    }

    function readImageDims(item) {
      const image = new Image();
      image.onload = () => {
        item.w = image.naturalWidth;
        item.h = image.naturalHeight;
      };
      if (item.kind === 'asset') image.crossOrigin = 'anonymous';
      image.src = item.url;
    }

    function sourceLabel(item) {
      if (item.kind === 'asset') return '素材中心';
      if (item.kind === 'sample') return '示例图';
      return '本地图片';
    }

    function removeItem(item) {
      if (item.status === 'processing') {
        message.warning('处理中的图片暂不能移除');
        return;
      }
      if (item.resultUrl) URL.revokeObjectURL(item.resultUrl);
      queue.value = queue.value.filter((current) => current.id !== item.id);
    }

    function clearQueue() {
      if (processing.value || counts.value.processing) return;
      queue.value.forEach((item) => {
        if (item.resultUrl) URL.revokeObjectURL(item.resultUrl);
      });
      queue.value = [];
    }

    function loadHistory() {
      try {
        const raw = localStorage.getItem(HISTORY_KEY);
        const list = raw ? JSON.parse(raw) : [];
        return Array.isArray(list) ? list.slice(0, HISTORY_MAX) : [];
      } catch (error) {
        return [];
      }
    }

    function persistHistory() {
      let list = history.value.slice(0, HISTORY_MAX);
      while (true) {
        try {
          localStorage.setItem(HISTORY_KEY, JSON.stringify(list));
          history.value = list;
          return;
        } catch (error) {
          if (list.length <= 1) return;
          list = list.slice(0, Math.floor(list.length / 2));
        }
      }
    }

    function pushHistory(record) {
      history.value.unshift(record);
      if (history.value.length > HISTORY_MAX) history.value.length = HISTORY_MAX;
      persistHistory();
    }

    function clearHistory() {
      history.value = [];
      try {
        localStorage.removeItem(HISTORY_KEY);
      } catch (error) {
        // 忽略本地存储异常
      }
    }

    function openHistory() {
      selectImgState.selectimg_open = false;
      historyDrawerOpen.value = true;
    }

    function closeHistory() {
      historyDrawerOpen.value = false;
    }

    function reuseHistory(record) {
      outW.value = clampInt(record.outW, 1, 8192);
      outH.value = clampInt(record.outH, 1, 8192);
      selectedPreset.value = '';
      selectedSquare.value = '';
      selected34.value = '';
      if (record.format === 'jpg' || record.format === 'png') outputFormat.value = record.format;
      if (record.fit) fitMode.value = record.fit;
      if (record.bg) background.value = record.bg;
      if (outputFormat.value === 'jpg' && background.value === 'transparent') background.value = 'white';
      closeHistory();
      message.success('已套用 ' + outW.value + '×' + outH.value + ' 输出设置');
    }

    async function processItem(item) {
      if (!item.url || item.status === 'processing') return;
      if (!dirHandle.value) {
        message.warning('请先在左侧设置保存文件夹，再进行处理');
        return;
      }
      // 先在用户点击触发的调用栈里拿到文件夹写入授权，避免后续 await 导致授权弹窗失效
      const canWriteFolder = await ensureFolder();
      if (!canWriteFolder) {
        message.warning('保存文件夹未授权写入，请重新选择或授权后再处理');
        return;
      }
      const width = outW.value;
      const height = outH.value;
      const format = outputFormat.value;
      const fit = fitMode.value;
      const bg = background.value;
      item.status = 'processing';
      try {
        const { canvas, blob } = await ImageProcessor.resize(item.url, {
          width, height, fit, background: bg, type: MIME[format]
        });
        if (unmounted) return;
        if (item.resultUrl) URL.revokeObjectURL(item.resultUrl);
        item.resultUrl = URL.createObjectURL(blob);
        item.resultSize = blob.size;
        item.outW = width;
        item.outH = height;
        item.outFormat = format;
        item.outName = outputName(item, width, height, format);
        item.status = 'done';
        item.savedName = '';
        pushHistory({
          id: 'h' + Date.now().toString(36) + (uid++).toString(36),
          name: item.name,
          srcW: item.w || 0,
          srcH: item.h || 0,
          outW: width,
          outH: height,
          format: EXT[format],
          fit, bg,
          fitLabel: FIT_LABELS[fit],
          bgLabel: BG_LABELS[bg],
          bytes: blob.size,
          at: Date.now(),
          thumb: makeThumb(canvas)
        });
        // 处理成功后自动写入已设置的保存文件夹
        try {
          item.savedName = await writeToFolder(item.outName, blob);
          message.success('已保存到“' + dirHandle.value.name + '” / ' + item.savedName);
        } catch (error) {
          const name = (error && error.name) || '';
          if (name === 'NotAllowedError' || name === 'SecurityError') {
            folderReady.value = false;
          }
          console.error('[SizeOptimization] writeToFolder failed:', error);
          message.warning('写入文件夹失败：' + ((error && error.message) || '未知错误') + '，可点“保存”重试');
        }
      } catch (error) {
        if (unmounted) return;
        item.status = item.resultUrl ? 'done' : 'error';
        console.error('[SizeOptimization] process failed:', error);
        message.error(item.name + ' 处理失败：' + ((error && error.message) || '请重试'));
      }
    }

    async function startProcessing() {
      if (processing.value) return;
      const status = counts.value.ready ? 'ready' : 'done';
      const todo = queue.value.filter((item) => item.status === status);
      processing.value = true;
      try {
        for (const item of todo) {
          if (unmounted) break;
          if (queue.value.includes(item) && item.status === status) await processItem(item);
        }
      } finally {
        processing.value = false;
      }
    }

    onMounted(() => {
      message.config({ duration: 2, maxCount: 3 });
      restoreFolder();
    });

    onBeforeUnmount(() => {
      unmounted = true;
      queue.value.forEach((item) => {
        if (item.resultUrl) URL.revokeObjectURL(item.resultUrl);
      });
    });

    applySquare(800);

    return {
      PAGEDATA,
      store,
      MAX_ITEMS,
      selectImgState,
      outW,
      outH,
      fitMode,
      outputFormat,
      background,
      fitTip,
      formatTip,
      douyinOpen,
      ratio34Open,
      selectedPreset,
      selectedSquare,
      selected34,
      customPresets,
      showPresetForm,
      presetDraft,
      queue,
      processing,
      counts,
      startLabel,
      folderSet,
      folderReady,
      folderName,
      folderSub,
      folderTag,
      sourceMode,
      localFileInput,
      historyDrawerOpen,
      history,
      historySizeCount,
      historyTotalBytes,
      pickFolder,
      openSaveFolder,
      clearFolder,
      folderFilesOpen,
      folderFiles,
      folderFilesLoading,
      closeFolderFiles,
      loadFolderFiles,
      saveFolderFileAs,
      deleteFolderFile,
      applySquare,
      applyRatio34,
      toggleDouyin,
      toggleRatio34,
      applyPreset,
      removePreset,
      togglePresetForm,
      savePreset,
      handleBackgroundChange,
      handleFormatChange,
      handleSourceChange,
      openAssetSelector,
      pickLocalFiles,
      handleLocalFileChange,
      addLibraryImages,
      removeItem,
      clearQueue,
      saveItem,
      saveAll,
      processItem,
      startProcessing,
      openHistory,
      closeHistory,
      clearHistory,
      reuseHistory,
      fmtSize,
      fmtTime,
      sourceLabel
    };
  }
};
</script>

<style scoped>
.size-layout {
  height: 100vh;
  width: 100vw;
  background: #fff;
}

.workspace-layout {
  flex: 1 1 auto;
  min-height: 0;
}

.resize-workspace {
  display: grid;
  grid-template-columns: 340px minmax(0, 1fr);
  width: 100%;
  height: 100%;
  min-height: 0;
  background: #fff;
}

.settings-card,
.queue-card {
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  background: #fff;
}

.settings-card {
  border-right: 1px solid #f0f0f0;
}

.panel-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  flex: 0 0 auto;
  padding: 14px 18px;
  border-bottom: 1px solid #f0f0f0;
}

.panel-head h2 {
  margin: 0;
  color: #101828;
  font-size: 15px;
  font-weight: 600;
  line-height: 1.3;
}


.panel-body {
  padding: 16px 18px;
}

.settings-body {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  padding-bottom: 26px;
}

.field-block + .field-block {
  margin-top: 18px;
}

.field-label {
  margin-bottom: 8px;
  color: #262626;
  font-size: 12px;
  font-weight: 600;
}

.field-tip {
  margin: 8px 0 0;
  color: #8c8c8c;
  font-size: 11px;
  line-height: 1.5;
}

.meta {
  color: #8c8c8c;
  font-size: 11px;
}

.meta b {
  color: #262626;
}

/* 保存文件夹 */
.folder-row {
  display: flex;
  align-items: stretch;
  gap: 8px;
}

.folder-pick {
  display: flex;
  flex: 1 1 auto;
  align-items: center;
  justify-content: flex-start;
  gap: 10px;
  min-width: 0;
  height: auto;
  padding: 8px 10px;
  text-align: left;
}

.folder-pick :deep(span) {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.fp-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: 30px;
  height: 30px;
  color: #8c8c8c;
  background: #fafafa;
  border: 1px solid #e8e8e8;
  border-radius: 7px;
}

.fp-text {
  flex: 1 1 auto;
  flex-direction: column;
  align-items: flex-start;
  gap: 1px;
  min-width: 0;
  overflow: hidden;
}

.fp-name,
.fp-sub {
  display: block;
  width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.fp-name {
  color: #262626;
  font-size: 12px;
  font-weight: 600;
}

.fp-sub {
  color: #8c8c8c;
  font-size: 10px;
}

.fp-tag {
  flex: none;
  display: inline-flex;
  padding: 2px 7px;
  color: #8c8c8c;
  background: #f5f5f5;
  border-radius: 999px;
  font-size: 10px;
  font-weight: 600;
}

.folder-row.is-set .folder-pick {
  border-color: #b7eb8f;
  background: #f6ffed;
}

.folder-row.is-set .fp-icon {
  color: #52c41a;
}

.folder-row.is-set .fp-tag {
  color: #389e0d;
  background: #f6ffed;
}

.folder-row.is-stale .folder-pick {
  border-color: #ffe58f;
  background: #fffbe6;
}

.folder-row.is-stale .fp-tag {
  color: #d48806;
  background: #fff7e6;
}

.fp-clear {
  flex: none;
  width: 34px;
  height: auto;
  padding: 0 8px;
}

/* 平台尺寸预设 */
.preset-list {
  display: grid;
  grid-template-columns: 1fr;
  gap: 8px;
}

.preset-group,
.preset-item {
  position: relative;
}

.preset-btn {
  height: auto;
  padding: 8px 10px;
  text-align: left;
  line-height: 1.25;
}

.preset-group > .preset-btn {
  position: relative;
  padding-right: 32px;
}

.preset-btn :deep(span) {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  width: 100%;
}

.preset-copy {
  flex-direction: column;
  align-items: flex-start !important;
  justify-content: flex-start !important;
  gap: 2px !important;
  min-width: 0;
}

.preset-copy .pt,
.preset-copy .pd {
  display: block;
  width: 100%;
}

.preset-copy .pt {
  color: #262626;
  font-size: 12px;
  font-weight: 600;
}

.preset-copy .pd {
  color: #8c8c8c;
  font-size: 10px;
}

.preset-btn.active {
  border-color: #1677ff;
  color: #0958d9;
  background: #e6f4ff;
}

.preset-btn.active .pt {
  color: #0958d9;
}

.preset-btn .preset-arrow {
  position: absolute;
  top: 50%;
  right: 10px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: 12px;
  height: 12px;
  margin: 0;
  line-height: 0;
  color: #8c8c8c;
  transform: translateY(-50%);
  transition: transform 0.15s ease;
}

.preset-group.is-open .preset-arrow {
  transform: translateY(-50%) rotate(90deg);
}

.preset-sizes {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 8px;
  padding: 10px;
  background: #fafafa;
  border: 1px solid #f0f0f0;
  border-radius: 8px;
}

.size-chip {
  min-width: 0;
  height: 28px;
  padding: 0 10px;
  font-size: 11px;
  border-radius: 6px;
}

.size-chip.active {
  border-color: #1677ff;
  color: #0958d9;
  background: #e6f4ff;
}

.preset-item .preset-btn {
  width: 100%;
}

.preset-del {
  position: absolute;
  top: 4px;
  right: 4px;
  width: 24px;
  min-width: 24px;
  height: 24px;
  padding: 0;
  color: #8c8c8c;
  opacity: 0;
  transition: opacity 0.15s ease, color 0.15s ease;
}

.preset-item:hover .preset-del {
  opacity: 1;
}

.preset-del:hover {
  color: #ff4d4f !important;
}

.preset-add {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: auto;
  margin-top: 8px;
  padding: 8px 10px;
  color: #595959;
  border-style: dashed;
}

.preset-add :deep(span) {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.preset-form {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 8px;
  padding: 12px;
  background: #fafafa;
  border: 1px solid #f0f0f0;
  border-radius: 8px;
}

.preset-dims {
  display: flex;
  align-items: center;
  gap: 8px;
}

.preset-form-act {
  display: flex;
  gap: 8px;
}

/* 分段控件、背景 */
.full-segment {
  display: flex;
  width: 100%;
}

.full-segment :deep(.ant-radio-button-wrapper) {
  flex: 1 1 0;
  text-align: center;
  font-size: 11px;
}

.source-segment {
  margin-bottom: 12px;
}

.bg-group {
  display: grid;
  gap: 8px;
  width: 100%;
}

.bg-group :deep(.ant-radio-wrapper) {
  display: flex;
  align-items: center;
  width: 100%;
  margin: 0;
  padding: 7px 10px;
  border: 1px solid #f0f0f0;
  border-radius: 8px;
}

.bg-group :deep(.ant-radio-wrapper-checked) {
  border-color: #1677ff;
  background: #f0f7ff;
}

.bg-option .rt {
  margin-left: 2px;
  color: #262626;
  font-size: 12px;
  font-weight: 600;
}

.bg-option .rd {
  margin-left: auto;
  color: #8c8c8c;
  font-size: 10px;
}

/* 图片队列 */
.queue-head-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: none;
}

.queue-body {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  min-height: 0;
  overflow: hidden;
}

.queue-list {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  gap: 8px;
  min-height: 0;
  overflow-y: auto;
  padding-right: 2px;
}

.local-file-input {
  display: none;
}

.queue-list :deep(.ant-empty) {
  margin: auto 0;
}

.q-item {
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  gap: 12px;
  padding: 10px;
  background: #fff;
  border: 1px solid #f0f0f0;
  border-radius: 8px;
}

.q-thumbs {
  display: flex;
  flex: none;
  align-items: center;
  gap: 6px;
}

/* a-image 根节点为 Fragment，父组件 scoped 样式(data-v)无法命中，改用全局选择器 */
:global(.q-thumb) {
  flex: none;
  width: 80px;
  height: 80px;
  max-width: 80px;
  max-height: 80px;
  overflow: hidden;
  background: #fafafa;
  border: 1px solid #f0f0f0;
  border-radius: 6px;
}

:global(.q-thumb .ant-image-img) {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
}

:global(.q-thumb .ant-image) {
  display: block;
  width: 100%;
  height: 100%;
}

.q-thumb-empty {
  display: flex;
  align-items: center;
  justify-content: center;
  color: #bfbfbf;
}

.q-info {
  flex: 1 1 auto;
  min-width: 0;
}

.q-name {
  display: flex;
  align-items: center;
  gap: 6px;
  overflow: hidden;
  color: #262626;
  font-size: 12px;
  font-weight: 600;
}

.q-name-text {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.q-name :deep(.ant-tag) {
  flex: none;
  margin: 0;
  font-size: 10px;
  font-weight: 400;
}

.q-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 8px;
  margin-top: 3px;
  color: #8c8c8c;
  font-size: 10px;
  line-height: 1.4;
}

.q-meta .out-meta b {
  color: #262626;
  font-weight: 600;
}

.q-right {
  display: flex;
  flex: none;
  flex-direction: column;
  align-items: flex-end;
  gap: 6px;
  min-width: 140px;
}

.q-actions {
  display: flex;
  gap: 6px;
}

.action-bar {
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 12px 18px;
  background: #fff;
  border-top: 1px solid #f0f0f0;
}

.ab-meta {
  color: #8c8c8c;
  font-size: 11px;
  line-height: 1.5;
}

.ab-meta b {
  color: #262626;
}

.ab-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 8px;
}

/* 抽屉 */
.drawer-title {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.drawer-eyebrow {
  color: #8c8c8c;
  font-size: 10px;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.drawer-title-text {
  color: #101828;
  font-size: 15px;
  font-weight: 600;
}

.drawer-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.drawer-note {
  color: #8c8c8c;
  font-size: 11px;
}

.drawer-note b {
  color: #262626;
}

.asset-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
}

.asset-item {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: #fff;
  border: 1px solid #f0f0f0;
  border-radius: 8px;
}

.asset-item:hover {
  border-color: #bfbfbf;
}

.asset-thumb {
  aspect-ratio: 1 / 1;
  background: #fafafa;
}

.asset-thumb img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.asset-meta {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 10px;
}

.asset-name {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  color: #262626;
  font-size: 11px;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.asset-dim {
  flex: none;
  color: #8c8c8c;
  font-size: 9px;
}

.history-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 10px;
}

.history-summary {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 12px;
}

.stat-chip {
  display: inline-flex;
  gap: 4px;
  padding: 4px 9px;
  color: #8c8c8c;
  background: #fafafa;
  border: 1px solid #f0f0f0;
  border-radius: 8px;
  font-size: 10px;
}

.stat-chip b {
  color: #262626;
  font-weight: 600;
}

.history-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.history-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px;
  background: #fff;
  border: 1px solid #f0f0f0;
  border-radius: 8px;
}

.history-thumb {
  flex: none;
  width: 52px;
  height: 52px;
  overflow: hidden;
  background: #fafafa;
  border: 1px solid #f0f0f0;
  border-radius: 6px;
}

.history-thumb img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.history-info {
  flex: 1 1 auto;
  min-width: 0;
}

.history-name {
  overflow: hidden;
  color: #262626;
  font-size: 12px;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.history-meta {
  margin-top: 2px;
  color: #8c8c8c;
  font-size: 10px;
  line-height: 1.4;
}

.history-meta b {
  color: #262626;
}

.history-sub {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 5px;
}

.history-sub span {
  padding: 1px 6px;
  color: #8c8c8c;
  background: #f5f5f5;
  border-radius: 4px;
  font-size: 9px;
}

.history-act {
  flex: none;
}

.history-empty {
  padding: 30px 0;
  color: #8c8c8c;
  font-size: 11px;
  text-align: center;
}

@media (max-width: 1080px) {


  .resize-workspace {
    grid-template-columns: minmax(0, 1fr);
    height: auto;
  }

  .settings-card {
    border-right: 0;
    border-bottom: 1px solid #f0f0f0;
  }

  .settings-body {
    overflow: visible;
  }

  .queue-card {
    min-height: 70vh;
  }

  .queue-list {
    max-height: 420px;
  }
}

@media (max-width: 720px) {
  .action-bar {
    flex-direction: column;
    align-items: stretch;
  }

  .ab-actions {
    justify-content: flex-start;
  }

  .q-right {
    min-width: 110px;
  }
}

/* 图片预览层挂载在 body 下，用全局选择器限制大图尺寸，避免预览图过大 */
:global(.ant-image-preview-img) {
  max-width: 70vw !important;
  max-height: 70vh !important;
}
</style>


