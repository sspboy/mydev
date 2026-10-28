<!-- 模板说明：尺寸优化 · 批量图片处理 -->
<template>
  <a-layout class="size-layout">
    <menu_head />

    <a-layout class="workspace-layout">
      <a-layout-sider v-model:collapsed="store.state.menu.coll" :trigger="null" collapsible>
        <menu_left :menudata="PAGEDATA.menudata" />
      </a-layout-sider>

      <a-layout-content class="content_border resize-content">
        <div class="resize-workspace">
          <section class="settings-card">
            <div class="panel-head">
              <div>
                <h2>处理设置</h2>
                <p>设置输出尺寸、缩放方式与格式</p>
              </div>
              <a-tag color="blue">{{ outW }} × {{ outH }}</a-tag>
            </div>

            <div class="panel-body settings-body">
              <div class="field-block">
                <div class="field-label">保存文件夹</div>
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
                        @click="applySquare(600, '600')"
                      >
                        600 × 600
                      </a-button>
                      <a-button
                        size="small"
                        class="size-chip"
                        :class="{ active: selectedSquare === '800' }"
                        :aria-pressed="selectedSquare === '800'"
                        @click="applySquare(800, '800')"
                      >
                        800 × 800
                      </a-button>
                      <a-button
                        size="small"
                        class="size-chip"
                        :class="{ active: selectedSquare === 'custom' }"
                        :aria-pressed="selectedSquare === 'custom'"
                        @click="toggleSquareCustom"
                      >
                        自定义边长
                      </a-button>
                      <div v-if="squareCustomOpen" class="size-custom">
                        <a-input-number
                          v-model:value="squareCustomSize"
                          :min="1"
                          :max="8192"
                          :step="10"
                          style="flex: 1; width: auto;"
                          addon-after="px"
                        />
                        <a-button type="primary" @click="applyCustomSquare">确定</a-button>
                      </div>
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
            <div class="panel-head">
              <div>
                <h2>图片队列</h2>
                <p>支持 JPG / PNG / WebP，最多 20 张</p>
              </div>
              <div class="queue-head-actions">
                <span class="meta">{{ queue.length }} 张</span>
                <a-button type="text" size="small" :disabled="processing" @click="clearQueue">清空</a-button>
              </div>
            </div>

            <div class="panel-body queue-body">
              <a-radio-group
                v-model:value="sourceMode"
                button-style="solid"
                size="small"
                class="full-segment source-segment"
                @change="handleSourceChange"
              >
                <a-radio-button value="local">本地图片</a-radio-button>
                <a-radio-button value="asset">素材中心</a-radio-button>
              </a-radio-group>

              <a-upload-dragger
                v-show="queue.length < MAX_ITEMS"
                class="queue-drop"
                :multiple="true"
                :show-upload-list="false"
                :before-upload="beforeUpload"
                accept="image/png,image/jpeg,image/webp"
              >
                <p class="ant-upload-drag-icon"><InboxOutlined /></p>
                <p class="drop-title">拖入图片，或 <span class="link">选择本地图片</span></p>
                <p class="drop-sub">支持 JPG / PNG / WebP，可多选</p>
              </a-upload-dragger>

              <div class="queue-list">
                <a-empty v-if="!queue.length" description="队列为空，从本地图片或素材中心添加图片" />

                <div v-for="item in queue" :key="item.id" class="q-item" :class="'is-' + item.status">
                  <div class="q-thumb">
                    <img v-if="item.url" :src="item.url" :alt="item.name" />
                    <PictureOutlined v-else />
                  </div>
                  <div class="q-info">
                    <div class="q-name" :title="item.name">{{ item.name }}</div>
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
                    <template v-if="item.status === 'processing'">
                      <a-tag color="blue">处理中 {{ item.progress }}%</a-tag>
                      <a-progress
                        :percent="item.progress"
                        :show-info="false"
                        size="small"
                        stroke-color="#1677ff"
                      />
                    </template>
                    <template v-else-if="item.status === 'done'">
                      <a-tag color="green">处理成功</a-tag>
                      <div class="q-actions">
                        <a-button size="small" type="primary" ghost @click="saveItem(item)">
                          {{ folderReady ? '保存' : '下载' }}
                        </a-button>
                        <a-button size="small" @click="removeItem(item)">移除</a-button>
                      </div>
                    </template>
                    <template v-else-if="item.status === 'error'">
                      <a-tag color="red">处理失败</a-tag>
                      <a-button size="small" type="text" danger @click="removeItem(item)">移除</a-button>
                    </template>
                    <template v-else>
                      <a-tag>待处理</a-tag>
                      <a-button size="small" type="text" @click="removeItem(item)">移除</a-button>
                    </template>
                  </div>
                </div>
              </div>
            </div>

            <div class="action-bar">
              <div class="ab-meta">
                待处理 <b>{{ counts.ready }}</b> 张
                <span v-if="processing"> · 处理中 <b>{{ counts.processing }}</b> 张</span>
                · 处理成功 <b>{{ counts.done }}</b> 张 · 输出 {{ outW }}×{{ outH }} {{ outputFormat.toUpperCase() }}
              </div>
              <div class="ab-actions">
                <a-button v-if="counts.done" @click="saveAll">
                  <DownloadOutlined />
                  {{ folderReady ? '保存全部' : '下载全部' }} ({{ counts.done }})
                </a-button>
                <a-button @click="openHistory">
                  <HistoryOutlined />
                  查看记录<span v-if="history.length"> ({{ history.length }})</span>
                </a-button>
                <a-button
                  type="primary"
                  :disabled="processing || (!counts.ready && !counts.done)"
                  @click="startProcessing"
                >
                  {{ startLabel }}
                </a-button>
              </div>
            </div>
          </section>
        </div>
      </a-layout-content>
    </a-layout>
  </a-layout>

  <a-drawer
    v-model:open="assetDrawerOpen"
    placement="right"
    :width="420"
    class="asset-drawer"
    @close="closeAssetDrawer"
  >
    <template #title>
      <div class="drawer-title">
        <span class="drawer-eyebrow">线上素材库</span>
        <span class="drawer-title-text">素材中心</span>
      </div>
    </template>

    <div class="asset-grid">
      <div v-for="asset in assets" :key="asset.id" class="asset-item">
        <div class="asset-thumb">
          <img :src="asset.url" :alt="asset.name" loading="lazy" />
        </div>
        <div class="asset-meta">
          <span class="asset-name" :title="asset.name">{{ asset.name }}</span>
          <span class="asset-dim">{{ asset.w }}×{{ asset.h }}</span>
          <a-button size="small" type="primary" ghost @click="addAsset(asset)">添加</a-button>
        </div>
      </div>
    </div>

    <template #footer>
      <div class="drawer-footer">
        <span class="drawer-note">点击素材加入图片队列，已加入 <b>{{ assetInQueue }}</b> 张</span>
        <a-button type="primary" @click="closeAssetDrawer">完成</a-button>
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
import { computed, onBeforeUnmount, onMounted, reactive, ref, shallowRef } from 'vue';
import { useStore } from 'vuex';
import { message } from 'ant-design-vue';
import {
  CloseOutlined,
  DownloadOutlined,
  FolderOpenOutlined,
  HistoryOutlined,
  InboxOutlined,
  PictureOutlined,
  PlusOutlined,
  RightOutlined
} from '@ant-design/icons-vue';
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

// 内置素材中心示例图：使用 SVG 生成，便于直接体验素材选择流程
function assetSvg(w, h, body) {
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '" viewBox="0 0 800 800">' +
    '<rect width="800" height="800" fill="rgb(255,255,255)"/>' + body + '</svg>'
  );
}

const ASSETS = [
  {
    id: 'ast-01',
    name: '鎏金精华瓶.png',
    w: 800,
    h: 800,
    url: assetSvg(800, 800,
      '<ellipse cx="400" cy="652" rx="180" ry="24" fill="rgb(238,241,245)"/>' +
      '<rect x="366" y="240" width="68" height="84" fill="rgb(235,226,245)"/>' +
      '<rect x="344" y="162" width="112" height="84" rx="16" fill="rgb(190,174,214)"/>' +
      '<rect x="396" y="246" width="26" height="70" rx="8" fill="rgb(214,201,229)"/>' +
      '<rect x="302" y="324" width="196" height="306" rx="46" fill="rgb(214,201,229)"/>' +
      '<rect x="318" y="354" width="34" height="236" rx="17" fill="rgb(233,227,241)"/>' +
      '<rect x="328" y="432" width="144" height="170" rx="12" fill="rgb(255,255,255)" stroke="rgb(218,210,228)" stroke-width="3"/>' +
      '<rect x="354" y="470" width="92" height="16" rx="8" fill="rgb(191,176,214)"/>' +
      '<rect x="372" y="502" width="56" height="14" rx="7" fill="rgb(206,194,224)"/>')
  },
  {
    id: 'ast-02',
    name: '雪融面霜罐.png',
    w: 800,
    h: 800,
    url: assetSvg(800, 800,
      '<ellipse cx="400" cy="668" rx="196" ry="22" fill="rgb(238,241,245)"/>' +
      '<rect x="262" y="300" width="276" height="120" rx="26" fill="rgb(166,192,221)"/>' +
      '<rect x="240" y="296" width="320" height="40" rx="20" fill="rgb(214,227,240)"/>' +
      '<rect x="270" y="416" width="260" height="228" rx="36" fill="rgb(198,215,231)"/>' +
      '<rect x="286" y="438" width="40" height="196" rx="20" fill="rgb(224,234,244)"/>' +
      '<rect x="318" y="470" width="164" height="124" rx="10" fill="rgb(255,255,255)" stroke="rgb(208,220,232)" stroke-width="3"/>' +
      '<rect x="344" y="500" width="112" height="14" rx="7" fill="rgb(176,199,222)"/>' +
      '<rect x="352" y="532" width="96" height="12" rx="6" fill="rgb(198,215,231)"/>')
  },
  {
    id: 'ast-03',
    name: '荔色口红.png',
    w: 600,
    h: 800,
    url: assetSvg(600, 800,
      '<ellipse cx="400" cy="666" rx="120" ry="20" fill="rgb(238,241,245)"/>' +
      '<path d="M396 158l52 68-88 44-52-60z" fill="rgb(205,120,127)"/>' +
      '<path d="M308 150l92 80-22 20-64-56z" fill="rgb(176,88,101)"/>' +
      '<ellipse cx="398" cy="262" rx="44" ry="12" fill="rgb(226,232,240)"/>' +
      '<rect x="348" y="264" width="104" height="266" rx="24" fill="rgb(224,188,150)"/>' +
      '<rect x="362" y="278" width="30" height="240" rx="15" fill="rgb(235,210,181)"/>' +
      '<rect x="348" y="516" width="104" height="46" rx="12" fill="rgb(199,158,116)"/>' +
      '<ellipse cx="400" cy="588" rx="70" ry="16" fill="rgb(216,225,235)"/>')
  },
  {
    id: 'ast-04',
    name: '澄净爽肤水.png',
    w: 600,
    h: 800,
    url: assetSvg(600, 800,
      '<ellipse cx="400" cy="668" rx="152" ry="22" fill="rgb(238,241,245)"/>' +
      '<rect x="352" y="140" width="96" height="56" rx="16" fill="rgb(150,186,219)"/>' +
      '<rect x="360" y="196" width="80" height="62" rx="10" fill="rgb(183,207,229)"/>' +
      '<rect x="312" y="258" width="176" height="384" rx="42" fill="rgb(196,216,236)"/>' +
      '<rect x="330" y="276" width="34" height="330" rx="17" fill="rgb(226,238,248)"/>' +
      '<rect x="338" y="360" width="124" height="150" rx="12" fill="rgb(255,255,255)" stroke="rgb(205,219,233)" stroke-width="3"/>' +
      '<rect x="362" y="392" width="76" height="14" rx="7" fill="rgb(166,193,219)"/>' +
      '<rect x="356" y="426" width="88" height="12" rx="6" fill="rgb(190,209,228)"/>')
  },
  {
    id: 'ast-05',
    name: '空气气垫.png',
    w: 1080,
    h: 1440,
    url: assetSvg(1080, 1440,
      '<ellipse cx="400" cy="652" rx="206" ry="24" fill="rgb(238,241,245)"/>' +
      '<ellipse cx="400" cy="520" rx="196" ry="150" fill="rgb(205,219,233)"/>' +
      '<ellipse cx="400" cy="536" rx="150" ry="112" fill="rgb(236,241,247)"/>' +
      '<ellipse cx="400" cy="380" rx="198" ry="64" fill="rgb(183,203,223)"/>' +
      '<ellipse cx="400" cy="398" rx="150" ry="44" fill="rgb(255,255,255)" stroke="rgb(214,225,237)" stroke-width="3"/>' +
      '<ellipse cx="362" cy="394" rx="22" ry="8" fill="rgb(210,222,235)"/>')
  },
  {
    id: 'ast-06',
    name: '绵柔洁面乳.png',
    w: 750,
    h: 1000,
    url: assetSvg(750, 1000,
      '<ellipse cx="400" cy="668" rx="150" ry="22" fill="rgb(238,241,245)"/>' +
      '<rect x="356" y="214" width="88" height="96" rx="20" fill="rgb(176,199,222)"/>' +
      '<rect x="334" y="310" width="132" height="58" rx="18" fill="rgb(206,220,235)"/>' +
      '<rect x="320" y="368" width="160" height="284" rx="42" fill="rgb(216,229,240)"/>' +
      '<rect x="338" y="388" width="32" height="246" rx="16" fill="rgb(230,239,247)"/>' +
      '<rect x="340" y="456" width="120" height="118" rx="10" fill="rgb(255,255,255)" stroke="rgb(206,220,233)" stroke-width="3"/>' +
      '<rect x="364" y="482" width="72" height="12" rx="6" fill="rgb(176,199,222)"/>' +
      '<rect x="360" y="510" width="80" height="10" rx="5" fill="rgb(198,215,231)"/>')
  }
];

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

function makeSampleURL() {
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="0 0 800 800">' +
    '<rect width="800" height="800" fill="rgb(255,255,255)"/>' +
    '<ellipse cx="400" cy="648" rx="170" ry="26" fill="rgb(238,241,245)"/>' +
    '<rect x="366" y="238" width="68" height="86" fill="rgb(230,238,247)"/>' +
    '<rect x="344" y="160" width="112" height="84" rx="16" fill="rgb(159,182,204)"/>' +
    '<rect x="396" y="244" width="26" height="72" rx="8" fill="rgb(198,215,230)"/>' +
    '<rect x="302" y="324" width="196" height="300" rx="44" fill="rgb(210,224,239)"/>' +
    '<rect x="318" y="352" width="34" height="230" rx="17" fill="rgb(232,241,250)"/>' +
    '<rect x="328" y="428" width="144" height="168" rx="12" fill="rgb(255,255,255)" stroke="rgb(211,221,232)" stroke-width="3"/>' +
    '<rect x="354" y="462" width="92" height="16" rx="8" fill="rgb(185,202,219)"/>' +
    '<rect x="372" y="494" width="56" height="14" rx="7" fill="rgb(201,215,228)"/>' +
    '<rect x="366" y="530" width="68" height="12" rx="6" fill="rgb(215,225,236)"/>' +
    '<rect x="352" y="568" width="96" height="10" rx="5" fill="rgb(227,234,242)"/>' +
    '</svg>';
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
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
    InboxOutlined,
    PictureOutlined,
    PlusOutlined,
    RightOutlined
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
    const squareCustomOpen = ref(false);
    const squareCustomSize = ref(1000);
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
    const assetDrawerOpen = ref(false);
    const historyDrawerOpen = ref(false);
    const history = ref(loadHistory());
    const assetInQueue = computed(() => queue.value.filter((item) => item.kind === 'asset').length);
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

    function applySquare(side, key) {
      const size = clampInt(side, 1, 8192);
      outW.value = size;
      outH.value = size;
      selectedPreset.value = 'douyin';
      selectedSquare.value = key;
      selected34.value = '';
      ratio34Open.value = false;
      squareCustomOpen.value = false;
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

    function toggleSquareCustom() {
      squareCustomOpen.value = !squareCustomOpen.value;
    }

    function applyCustomSquare() {
      applySquare(squareCustomSize.value, 'custom');
      message.success('已应用自定义边长');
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

    async function pickFolder() {
      if (!supportsFS) {
        message.warning('当前浏览器不支持选择文件夹，请使用 Chrome / Edge');
        return;
      }
      try {
        const handle = await window.showDirectoryPicker({
          id: 'mydev-size-output',
          mode: 'readwrite',
          startIn: 'downloads'
        });
        let permission = 'granted';
        if (handle.requestPermission) {
          permission = await handle.requestPermission({ mode: 'readwrite' });
        }
        dirHandle.value = handle;
        folderReady.value = permission === 'granted';
        idbPut(FS_KEY, handle).catch(() => {});
        message.success(folderReady.value
          ? '已连接「' + handle.name + '」，下载将直接写入此文件夹'
          : '已选择文件夹，写入前需要重新授权');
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
      if (folderReady.value) return true;
      try {
        const permission = await dirHandle.value.requestPermission({ mode: 'readwrite' });
        folderReady.value = permission === 'granted';
      } catch (error) {
        folderReady.value = false;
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
          return candidate;
        }
      }
      return base + ' (' + Date.now() + ')' + extension;
    }

    async function writeToFolder(name, blob) {
      const finalName = await uniqueName(name);
      const fileHandle = await dirHandle.value.getFileHandle(finalName, { create: true });
      const writable = await fileHandle.createWritable();
      await writable.write(blob);
      await writable.close();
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
      if (dirHandle.value && await ensureFolder()) {
        try {
          const blob = await (await fetch(item.resultUrl)).blob();
          await writeToFolder(name, blob);
          message.success('已保存到「' + dirHandle.value.name + '」：' + name);
          return;
        } catch (error) {
          message.warning('写入文件夹失败，已改为浏览器下载');
        }
      }
      triggerDownload(item);
    }

    async function saveAll() {
      const doneItems = queue.value.filter((item) => item.status === 'done');
      if (!doneItems.length) return;
      if (dirHandle.value && await ensureFolder()) {
        let success = 0;
        let failed = 0;
        for (const item of doneItems) {
          try {
            const blob = await (await fetch(item.resultUrl)).blob();
            await writeToFolder(item.outName || outputName(item, item.outW, item.outH, item.outFormat), blob);
            success++;
          } catch (error) {
            failed++;
          }
        }
        message.success('已保存 ' + success + ' 个文件到「' + dirHandle.value.name + '」' + (failed ? '，' + failed + ' 个失败' : ''));
        return;
      }
      doneItems.forEach(triggerDownload);
      message.success('已开始下载 ' + doneItems.length + ' 张图片');
    }

    function handleSourceChange() {
      if (sourceMode.value === 'asset') {
        assetDrawerOpen.value = true;
      } else {
        assetDrawerOpen.value = false;
      }
    }

    function closeAssetDrawer() {
      assetDrawerOpen.value = false;
      sourceMode.value = 'local';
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
      image.src = item.url;
    }

    function addSample() {
      queue.value.push(reactive({
        id: 'i' + (++uid),
        name: '示例图.png',
        size: 1284406,
        w: 800,
        h: 800,
        url: makeSampleURL(),
        kind: 'sample',
        status: 'ready',
        progress: 0
      }));
    }

    function addAsset(asset) {
      if (queue.value.length >= MAX_ITEMS) {
        message.warning('最多添加 ' + MAX_ITEMS + ' 张图片');
        return;
      }
      queue.value.push(reactive({
        id: 'i' + (++uid),
        name: asset.name,
        size: Math.round(asset.w * asset.h * 3.6),
        w: asset.w,
        h: asset.h,
        url: asset.url,
        kind: 'asset',
        status: 'ready',
        progress: 0
      }));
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
      if (processing.value) return;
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
      assetDrawerOpen.value = false;
      sourceMode.value = 'local';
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

    function processItem(item) {
      return new Promise((resolve) => {
        const format = outputFormat.value;
        const needWhite = background.value === 'white' || format === 'jpg';
        const image = new Image();

        image.onload = () => {
          try {
            const width = outW.value;
            const height = outH.value;
            const canvas = document.createElement('canvas');
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');

            if (needWhite) {
              ctx.fillStyle = 'rgb(255,255,255)';
              ctx.fillRect(0, 0, width, height);
            }

            const imageWidth = image.naturalWidth || image.width;
            const imageHeight = image.naturalHeight || image.height;
            let drawWidth;
            let drawHeight;
            let drawX = 0;
            let drawY = 0;

            if (fitMode.value === 'contain') {
              const scale = Math.min(width / imageWidth, height / imageHeight);
              drawWidth = imageWidth * scale;
              drawHeight = imageHeight * scale;
              drawX = (width - drawWidth) / 2;
              drawY = (height - drawHeight) / 2;
            } else if (fitMode.value === 'cover') {
              const scale = Math.max(width / imageWidth, height / imageHeight);
              drawWidth = imageWidth * scale;
              drawHeight = imageHeight * scale;
              drawX = (width - drawWidth) / 2;
              drawY = (height - drawHeight) / 2;
            } else {
              drawWidth = width;
              drawHeight = height;
            }

            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = 'high';
            ctx.drawImage(image, drawX, drawY, drawWidth, drawHeight);

            const quality = format === 'png' ? undefined : 0.92;
            canvas.toBlob((blob) => {
              if (blob) {
                if (item.resultUrl) URL.revokeObjectURL(item.resultUrl);
                item.resultUrl = URL.createObjectURL(blob);
                item.resultSize = blob.size;
                item.outW = width;
                item.outH = height;
                item.outFormat = format;
                item.outName = outputName(item, width, height, format);
                item.status = 'done';
                if (!unmounted) {
                  pushHistory({
                    id: 'h' + Date.now().toString(36) + (uid++).toString(36),
                    name: item.name,
                    srcW: item.w || 0,
                    srcH: item.h || 0,
                    outW: width,
                    outH: height,
                    format: EXT[format],
                    fit: fitMode.value,
                    bg: background.value,
                    fitLabel: FIT_LABELS[fitMode.value],
                    bgLabel: BG_LABELS[background.value],
                    bytes: blob.size,
                    at: Date.now(),
                    thumb: makeThumb(canvas)
                  });
                }
              } else {
                item.status = 'error';
              }
              resolve();
            }, MIME[format], quality);
          } catch (error) {
            item.status = 'error';
            resolve();
          }
        };

        image.onerror = () => {
          item.status = 'error';
          resolve();
        };
        image.src = item.url;
      });
    }

    function runProgress(item) {
      return new Promise((resolve) => {
        let progress = 0;
        const timer = setInterval(() => {
          if (unmounted) {
            clearInterval(timer);
            resolve();
            return;
          }
          progress = Math.min(100, progress + 8 + Math.random() * 18);
          item.progress = Math.round(progress);
          if (progress >= 100) {
            clearInterval(timer);
            resolve();
          }
        }, 55);
      });
    }

    async function startProcessing() {
      if (processing.value) return;
      let todo = queue.value.filter((item) => item.status === 'ready');

      if (!todo.length) {
        const doneItems = queue.value.filter((item) => item.status === 'done');
        if (!doneItems.length) return;
        doneItems.forEach((item) => {
          if (item.resultUrl) URL.revokeObjectURL(item.resultUrl);
          item.resultUrl = null;
          item.resultSize = null;
          item.outW = null;
          item.outH = null;
          item.outName = null;
          item.outFormat = null;
          item.status = 'ready';
          item.progress = 0;
        });
        todo = queue.value.filter((item) => item.status === 'ready');
      }

      if (!todo.length) return;
      processing.value = true;
      try {
        for (const item of todo) {
          item.status = 'processing';
          item.progress = 0;
          await runProgress(item);
          await processItem(item);
        }
      } finally {
        processing.value = false;
      }

      if (!unmounted) {
        const failed = queue.value.filter((item) => item.status === 'error').length;
        if (failed) message.warning(failed + ' 张图片处理失败，请重试');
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

    applySquare(800, '800');
    addSample();

    return {
      PAGEDATA,
      store,
      MAX_ITEMS,
      assets: ASSETS,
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
      squareCustomOpen,
      squareCustomSize,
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
      assetDrawerOpen,
      historyDrawerOpen,
      history,
      assetInQueue,
      historySizeCount,
      historyTotalBytes,
      pickFolder,
      clearFolder,
      applySquare,
      applyRatio34,
      toggleDouyin,
      toggleRatio34,
      applyCustomSquare,
      toggleSquareCustom,
      applyPreset,
      removePreset,
      togglePresetForm,
      savePreset,
      handleBackgroundChange,
      handleFormatChange,
      handleSourceChange,
      beforeUpload,
      addAsset,
      closeAssetDrawer,
      removeItem,
      clearQueue,
      saveItem,
      saveAll,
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

.resize-content {
  display: flex;
  min-height: 0;
  height: 100%;
  margin: 0 !important;
  padding: 0 !important;
  overflow: hidden;
  background: #fff;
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

.panel-head p {
  margin: 4px 0 0;
  color: #8c8c8c;
  font-size: 11px;
  line-height: 1.4;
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

.preset-arrow {
  flex: none;
  width: 12px;
  height: 12px;
  color: #8c8c8c;
  transition: transform 0.15s ease;
}

.preset-group.is-open .preset-arrow {
  transform: rotate(90deg);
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

.size-custom {
  display: flex;
  flex: 1 1 100%;
  gap: 8px;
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

.queue-drop {
  flex: none;
  margin-bottom: 12px;
}

.queue-drop :deep(.ant-upload-drag) {
  padding: 20px 16px;
  background: #fafafa;
  border: 1px dashed #d9d9d9;
  border-radius: 10px;
  transition: border-color 0.15s ease, background 0.15s ease;
}

.queue-drop :deep(.ant-upload-drag:hover) {
  border-color: #1677ff;
  background: #f0f7ff;
}

.queue-drop :deep(.ant-upload-drag-icon) {
  margin: 0 auto 8px;
}

.queue-drop :deep(.ant-upload-drag-icon .anticon) {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  color: #8c8c8c;
  font-size: 20px;
  background: #fff;
  border: 1px solid #e8e8e8;
  border-radius: 10px;
}

.drop-title {
  margin: 0;
  color: #262626;
  font-size: 12px;
  font-weight: 600;
}

.drop-title .link {
  color: #1677ff;
}

.drop-sub {
  margin: 4px 0 0;
  color: #8c8c8c;
  font-size: 10px;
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

.q-thumb {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 52px;
  height: 52px;
  overflow: hidden;
  color: #bfbfbf;
  background: #fafafa;
  border: 1px solid #f0f0f0;
  border-radius: 6px;
}

.q-thumb img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.q-info {
  flex: 1 1 auto;
  min-width: 0;
}

.q-name {
  overflow: hidden;
  color: #262626;
  font-size: 12px;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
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

.q-right :deep(.ant-tag) {
  margin: 0;
  font-size: 10px;
}

.q-right :deep(.ant-progress) {
  width: 130px;
  margin: 0;
  line-height: 1;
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
  .resize-content {
    overflow-y: auto;
  }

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
</style>
