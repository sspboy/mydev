<template>
<!--内容部分 菜单 右侧列表 开始-->
  <a-layout class="white-bg-layout">

    <!--head 导航组件  开始-->
    <menu_head />
    <!--head 导航组件  结束-->

    <!--内容部分 菜单 右侧列表 开始-->
    <a-layout class="workspace-layout">

      <!--左侧 菜单组件  开始-->
      <a-layout-sider v-model:collapsed="store.state.menu.coll" :trigger="null" collapsible>
        <menu_left :menudata="PAGEDATA.menudata" /> <!--局部组件-->
      </a-layout-sider>
      <!--左侧 菜单组件  结束-->

      <a-layout-content class="content_border white-bg-content">
        <div class="white-bg-workbench">
          <!-- 左：处理设置 -->
          <section class="panel panel-settings" aria-label="处理设置">
            <header class="panel-head">
              <h1 class="panel-title">白底图处理</h1>
            </header>
            <div class="panel-scroll">
              <section class="group">
                <h2 class="group-title">去背模式</h2>
                <div class="option-list">
                  <label class="option">
                    <input v-model="settings.mode" type="radio" name="white-bg-mode" value="smart" />
                    <span class="option-body">
                      <span class="option-name">智能去背（推荐）</span>
                      <span class="option-desc">自动识别主体，保留边缘细节，适合大多数商品图</span>
                    </span>
                  </label>
                  <label class="option">
                    <input v-model="settings.mode" type="radio" name="white-bg-mode" value="flat" />
                    <span class="option-body">
                      <span class="option-name">纯色背景（快速）</span>
                      <span class="option-desc">按全局色差去除单一底色，适合纯色背景场景</span>
                    </span>
                  </label>
                </div>
                <div class="field">
                  <div class="field-head">
                    <label for="white-bg-tolerance">色差容差</label>
                    <span class="num">{{ settings.tolerance }}</span>
                  </div>
                  <input
                    id="white-bg-tolerance"
                    v-model.number="settings.tolerance"
                    type="range"
                    min="8"
                    max="40"
                    step="1"
                  />
                  <p class="field-hint">数值越大，去除范围越广（可能误伤边缘）</p>
                </div>
                <div class="field">
                  <div class="field-head">
                    <label for="white-bg-feather">边缘羽化</label>
                    <span class="num">{{ settings.feather }} px</span>
                  </div>
                  <input
                    id="white-bg-feather"
                    v-model.number="settings.feather"
                    type="range"
                    min="0"
                    max="6"
                    step="1"
                  />
                  <p class="field-hint">让主体边缘更自然，减少锯齿感</p>
                </div>
              </section>

              <section class="group">
                <h2 class="group-title">颜色定义</h2>
                <div class="bg-chip">
                  <span class="swatch"></span>
                  <span class="bg-chip-label">输出底色</span>
                  <span class="num">#FFFFFF</span>
                </div>
              </section>

              <section class="group">
                <h2 class="group-title">导出设置</h2>
                <div class="field">
                  <span class="field-label">图片格式</span>
                  <div class="segmented segmented-sm">
                    <button
                      type="button"
                      class="seg-btn"
                      :class="{ 'is-active': settings.format === 'jpg' }"
                      :aria-pressed="settings.format === 'jpg'"
                      @click="settings.format = 'jpg'"
                    >
                      JPG
                    </button>
                    <button
                      type="button"
                      class="seg-btn"
                      :class="{ 'is-active': settings.format === 'png' }"
                      :aria-pressed="settings.format === 'png'"
                      @click="settings.format = 'png'"
                    >
                      PNG（保留透明）
                    </button>
                  </div>
                </div>
                <div class="field" :class="{ 'is-faded': settings.format === 'png' }">
                  <div class="field-head">
                    <label for="white-bg-quality">JPG 质量</label>
                    <span class="num">{{ settings.quality }}</span>
                  </div>
                  <input
                    id="white-bg-quality"
                    v-model.number="settings.quality"
                    type="range"
                    min="70"
                    max="100"
                    step="1"
                  />
                </div>
              </section>
            </div>
          </section>
          <!-- 右：图片队列 -->
          <section
            class="panel panel-queue"
            aria-label="图片队列"
            @dragover.prevent
            @drop.prevent="handleQueueDrop"
          >
            <header class="queue-head">
              <div class="queue-head-left">
                <h2 class="panel-title-sm">图片队列</h2>
                <span class="tag">{{ items.length }} 张</span>
              </div>
              <div class="segmented" role="tablist" aria-label="图片来源">
                <button
                  type="button"
                  class="seg-btn"
                  :class="{ 'is-active': source === 'local' }"
                  role="tab"
                  :aria-selected="source === 'local'"
                  @click="source = 'local'"
                >
                  本地图片
                </button>
                <button
                  type="button"
                  class="seg-btn"
                  :class="{ 'is-active': source === 'library' }"
                  role="tab"
                  :aria-selected="source === 'library'"
                  @click="source = 'library'"
                >
                  素材库
                </button>
              </div>
            </header>

            <div v-show="source === 'local'" class="source-area">
              <button
                type="button"
                class="dropzone"
                :class="{ 'is-over': dragOver }"
                @click="openFilePicker"
                @dragenter.prevent="dragOver = true"
                @dragover.prevent="dragOver = true"
                @dragleave.prevent="dragOver = false"
                @drop.stop.prevent="handleDrop"
              >
                <span class="dropzone-icon" aria-hidden="true">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.6"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  >
                    <path d="M12 16V4M12 4 7.5 8.5M12 4l4.5 4.5" />
                    <path d="M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" />
                  </svg>
                </span>
                <span class="dropzone-title">点击选择图片，或直接拖拽到这里</span>
                <span class="dropzone-meta">JPG / PNG / WebP · 单张不超过 10MB</span>
              </button>
              <input
                ref="fileInput"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                multiple
                hidden
                @change="handleFileChange"
              />
            </div>

            <div v-show="source === 'library'" class="source-area">
              <div class="lib-bar">
                <div class="lib-bar-text">
                  <p class="lib-bar-title">从线上素材库挑选商品图</p>
                  <p class="lib-bar-meta">示例素材 {{ materials.length }} 件 · 均为带底色的供应商原图</p>
                </div>
                <button type="button" class="btn btn-secondary" @click="openDrawer">打开素材库</button>
              </div>
              <div class="quick-strip">
                <button
                  v-for="material in quickMaterials"
                  :key="material.id"
                  type="button"
                  class="quick-card"
                  @click="addMaterial(material)"
                >
                  <span class="quick-thumb">
                    <img :src="material.src" :alt="material.name" />
                  </span>
                  <span class="quick-name">{{ material.name }}</span>
                </button>
              </div>
            </div>

            <ul v-if="items.length" class="queue-list">
              <li v-for="item in items" :key="item.id" class="queue-item">
                <span class="queue-thumb">
                  <img :src="item.resultThumb || item.src" :alt="item.name" />
                </span>
                <span class="queue-info">
                  <span class="queue-name">{{ item.name }}</span>
                  <span class="queue-meta">
                    <span class="src-badge">{{ sourceLabel(item) }}</span>
                    {{ item.width }} × {{ item.height }} · {{ item.sizeText }}
                  </span>
                </span>
                <span class="queue-actions">
                  <span class="status-pill" :class="'status-' + item.status">{{ statusText[item.status] }}</span>
                  <template v-if="item.status === 'done'">
                    <button type="button" class="mini-btn" aria-label="查看对比" @click="openCompare(item)">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round">
                        <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    </button>
                    <button type="button" class="mini-btn" aria-label="下载这张" @click="downloadOne(item)">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M12 4v11m0 0 4-4m-4 4-4-4" />
                        <path d="M5 19h14" />
                      </svg>
                    </button>
                  </template>
                  <button type="button" class="mini-btn" aria-label="移除图片" @click="removeItem(item)">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round">
                      <path d="M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12" />
                    </svg>
                  </button>
                </span>
              </li>
            </ul>

            <div v-if="!items.length" class="queue-empty">
              <p class="queue-empty-title">队列里还没有图片</p>
              <p class="queue-empty-desc">上方「本地图片」上传本地文件，或切到「素材库」挑选线上商品图。</p>
            </div>

            <footer class="action-bar">
              <div class="action-meta">
                <span class="num">{{ items.length }}</span> 张
                <span class="dot">·</span>
                待处理 <span class="num">{{ pendingCount }}</span>
                <span class="dot">·</span>
                已完成 <span class="num">{{ doneCount }}</span>
              </div>
              <div class="action-btns">
                <button type="button" class="btn btn-secondary" @click="openHistory">查看记录</button>
                <button type="button" class="btn btn-secondary" :disabled="busy || doneCount === 0" @click="downloadAll">
                  下载全部
                </button>
                <button type="button" class="btn btn-primary" :disabled="busy || pendingCount === 0" @click="processAll">
                  {{ processLabel }}
                </button>
              </div>
            </footer>
          </section>
          <!-- 历史记录抽屉 -->
          <div v-if="historyOpen" class="scrim" @click="closeHistory"></div>
          <aside
            v-if="historyOpen"
            class="drawer drawer-left"
            role="dialog"
            aria-modal="true"
            aria-labelledby="whiteBgHistoryTitle"
          >
            <header class="drawer-head">
              <h2 id="whiteBgHistoryTitle" class="panel-title-sm">白底图处理明细记录</h2>
              <button type="button" class="icon-btn" aria-label="关闭处理记录" @click="closeHistory">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </header>
            <div class="drawer-body">
              <div class="history-list">
                <div v-for="record in history" :key="record.id" class="history-item">
                  <div class="history-item-head">
                    <span class="history-time">{{ record.time }}</span>
                    <span class="history-count">共 {{ record.count }} 张</span>
                  </div>
                  <div class="history-names">{{ historyNames(record) }}</div>
                </div>
              </div>
              <p v-if="!history.length" class="history-empty">暂无处理记录</p>
            </div>
          </aside>

          <!-- 素材库抽屉 -->
          <div v-if="drawerOpen" class="scrim" @click="closeDrawer"></div>
          <aside
            v-if="drawerOpen"
            class="drawer"
            role="dialog"
            aria-modal="true"
            aria-labelledby="whiteBgDrawerTitle"
          >
            <header class="drawer-head">
              <h2 id="whiteBgDrawerTitle" class="panel-title-sm">素材库</h2>
              <button type="button" class="icon-btn" aria-label="关闭素材库" @click="closeDrawer">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </header>
            <div class="drawer-search">
              <input
                ref="libSearch"
                v-model="query"
                class="input"
                type="search"
                placeholder="搜索素材名称或编号"
                autocomplete="off"
              />
            </div>
            <div class="chip-row" role="tablist" aria-label="素材分类">
              <button
                v-for="cat in categories"
                :key="cat"
                type="button"
                class="chip"
                :class="{ 'is-active': category === cat }"
                role="tab"
                :aria-selected="category === cat"
                @click="category = cat"
              >
                {{ cat }} <span class="num">{{ categoryCount(cat) }}</span>
              </button>
            </div>
            <div class="drawer-body">
              <div class="lib-grid">
                <article v-for="material in filteredMaterials" :key="material.id" class="lib-card">
                  <div class="lib-thumb">
                    <img :src="material.src" :alt="material.name" loading="lazy" />
                  </div>
                  <div class="lib-body">
                    <p class="lib-name">{{ material.name }}</p>
                    <p class="lib-info">{{ material.id }} · {{ material.size }}</p>
                    <button type="button" class="lib-add" @click="addMaterial(material)">加入队列</button>
                  </div>
                </article>
                <p v-if="!filteredMaterials.length" class="lib-empty">该分类下暂无素材，换个关键词试试。</p>
              </div>
            </div>
          </aside>

          <!-- 处理结果对比 -->
          <div
            v-if="compareOpen && currentItem"
            class="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="whiteBgCompareTitle"
            @click.self="closeCompare"
          >
            <div class="modal-panel">
              <header class="modal-head">
                <h2 id="whiteBgCompareTitle" class="panel-title-sm">{{ currentItem.name }}</h2>
                <button type="button" class="icon-btn" aria-label="关闭对比" @click="closeCompare">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round">
                    <path d="M6 6l12 12M18 6L6 18" />
                  </svg>
                </button>
              </header>
              <div class="compare-grid">
                <figure class="compare-cell">
                  <figcaption>原图</figcaption>
                  <div class="compare-stage">
                    <img :src="currentItem.src" :alt="currentItem.name + ' 原图'" />
                  </div>
                </figure>
                <figure class="compare-cell">
                  <figcaption>白底图</figcaption>
                  <div class="compare-stage">
                    <img :src="compareResult" :alt="currentItem.name + ' 白底图'" />
                  </div>
                </figure>
              </div>
              <footer class="modal-foot">
                <span class="meta">{{ compareMeta }}</span>
                <div class="row">
                  <button type="button" class="btn btn-secondary" @click="downloadOne(currentItem)">下载这张</button>
                  <button type="button" class="btn btn-primary" @click="closeCompare">完成</button>
                </div>
              </footer>
            </div>
          </div>

          <div class="toast" :class="{ 'is-visible': toastVisible }" role="status" aria-live="polite">
            {{ toastMessage }}
          </div>
        </div>
      </a-layout-content>

    </a-layout>
  </a-layout>

</template>

<script>
import { computed, markRaw, nextTick, onBeforeUnmount, onMounted, reactive, ref } from 'vue';
import { useStore } from 'vuex';
// 网络请求工具引用
import axios from "axios";
import * as TOOL from '@/assets/JS_Model/tool';
import * as utils from '@/assets/JS_Model/public_model';

// 组件引用=====开始
import menu_left from '@/components/layout/menu_left.vue'
import menu_head from "@/components/layout/menu_head.vue";
import nav_pagination from "@/components/nav_pagination.vue";

// 白底图处理常量
const HISTORY_KEY = 'mydev.whiteBackground.history.v1';
const HISTORY_MAX = 100;
const MAX_FILE_SIZE = 10 * 1024 * 1024;
const STATUS_TEXT = { pending: '待处理', processing: '处理中', done: '已完成', error: '失败' };
const CATEGORIES = ['全部', '美妆个护', '家居日用', '服饰鞋包', '数码配件'];

// 素材库示例商品：均为带底色的供应商原图
const MATERIALS = [
  { id: 'SC-10243', name: '精华液玻璃瓶（正面）', cat: '美妆个护', kind: 'bottle', size: '600 × 600' },
  { id: 'SC-10244', name: '慢跑运动鞋（侧视）', cat: '服饰鞋包', kind: 'sneaker', size: '600 × 600' },
  { id: 'SC-10251', name: '哑光保温杯', cat: '家居日用', kind: 'tumbler', size: '600 × 600' },
  { id: 'SC-10266', name: '面霜玻璃罐', cat: '美妆个护', kind: 'jar', size: '600 × 600' },
  { id: 'SC-10270', name: '陶瓷马克杯', cat: '家居日用', kind: 'mug', size: '600 × 600' },
  { id: 'SC-10288', name: '帆布托特包', cat: '服饰鞋包', kind: 'tote', size: '600 × 600' }
];

// 示例商品配色（本地绘制，无实拍素材时使用）
const PALETTE = {
  bottle: { bg: [166, 197, 231], body: [214, 138, 61], body2: [172, 100, 36], cap: [246, 243, 236], label: [252, 251, 248] },
  sneaker: { bg: [233, 186, 202], upper: [46, 58, 89], panel: [76, 94, 132], sole: [252, 252, 252] },
  tumbler: { bg: [217, 220, 225], body: [143, 211, 190], body2: [88, 178, 152], lid: [57, 104, 92] },
  jar: { bg: [240, 214, 152], glass: [244, 242, 237], lid: [253, 252, 250] },
  mug: { bg: [189, 226, 196], cup: [253, 253, 253], coffee: [104, 66, 40] },
  tote: { bg: [205, 194, 229], bag: [216, 197, 164], bag2: [199, 177, 142], strap: [166, 137, 98] }
};

function rgb(color, alpha) {
  return alpha === undefined
    ? 'rgb(' + color[0] + ',' + color[1] + ',' + color[2] + ')'
    : 'rgba(' + color[0] + ',' + color[1] + ',' + color[2] + ',' + alpha + ')';
}

function roundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
}

function softShadow(ctx, cx, cy, rx, ry) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(1, ry / rx);
  const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
  gradient.addColorStop(0, 'rgba(38, 38, 38, 0.15)');
  gradient.addColorStop(0.55, 'rgba(38, 38, 38, 0.11)');
  gradient.addColorStop(1, 'rgba(38, 38, 38, 0)');
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(0, 0, rx, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function vGradient(ctx, x, y, width, height, color1, color2) {
  const gradient = ctx.createLinearGradient(x, y, x + width, y);
  gradient.addColorStop(0, rgb(color1));
  gradient.addColorStop(1, rgb(color2));
  return gradient;
}

const DRAW = {
  bottle(ctx, p) {
    softShadow(ctx, 300, 478, 104, 20);
    ctx.fillStyle = vGradient(ctx, 222, 240, 156, 240, p.body, p.body2);
    roundRect(ctx, 222, 240, 156, 240, 28); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.30)';
    roundRect(ctx, 248, 264, 22, 180, 11); ctx.fill();
    ctx.fillStyle = rgb(p.cap);
    roundRect(ctx, 268, 206, 64, 44, 10); ctx.fill();
    roundRect(ctx, 256, 172, 88, 40, 9); ctx.fill();
    roundRect(ctx, 330, 180, 40, 13, 6); ctx.fill();
    ctx.fillStyle = rgb(p.label);
    roundRect(ctx, 246, 330, 108, 92, 8); ctx.fill();
    ctx.fillStyle = rgb(p.body2);
    ctx.fillRect(266, 356, 68, 7);
    ctx.fillRect(266, 372, 48, 5);
  },
  sneaker(ctx, p) {
    softShadow(ctx, 300, 452, 150, 22);
    ctx.fillStyle = rgb(p.upper);
    ctx.beginPath();
    ctx.moveTo(172, 396);
    ctx.bezierCurveTo(194, 344, 214, 306, 252, 296);
    ctx.bezierCurveTo(296, 284, 336, 306, 366, 334);
    ctx.bezierCurveTo(396, 360, 420, 368, 442, 372);
    ctx.lineTo(442, 396);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = rgb(p.panel);
    ctx.beginPath();
    ctx.moveTo(214, 392);
    ctx.bezierCurveTo(232, 340, 250, 314, 280, 306);
    ctx.bezierCurveTo(300, 302, 316, 312, 322, 330);
    ctx.bezierCurveTo(300, 344, 268, 362, 250, 392);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = rgb(p.sole);
    roundRect(ctx, 160, 388, 288, 40, 18); ctx.fill();
    ctx.fillStyle = 'rgba(16,24,40,0.10)';
    roundRect(ctx, 160, 414, 288, 14, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(252,252,252,0.85)';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    [[268, 322, 306, 306], [286, 340, 324, 322], [304, 356, 342, 338]].forEach((line) => {
      ctx.beginPath();
      ctx.moveTo(line[0], line[1]);
      ctx.lineTo(line[2], line[3]);
      ctx.stroke();
    });
  },
  tumbler(ctx, p) {
    softShadow(ctx, 300, 480, 86, 18);
    ctx.fillStyle = vGradient(ctx, 240, 180, 120, 300, p.body, p.body2);
    roundRect(ctx, 240, 180, 120, 300, 26); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.26)';
    roundRect(ctx, 262, 206, 18, 250, 9); ctx.fill();
    ctx.fillStyle = rgb(p.lid);
    roundRect(ctx, 226, 140, 148, 50, 15); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    roundRect(ctx, 240, 152, 120, 10, 5); ctx.fill();
  },
  jar(ctx, p) {
    softShadow(ctx, 300, 470, 100, 19);
    ctx.fillStyle = rgb(p.glass);
    roundRect(ctx, 214, 300, 172, 150, 20); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    roundRect(ctx, 236, 318, 26, 110, 13); ctx.fill();
    ctx.fillStyle = rgb(p.lid);
    roundRect(ctx, 204, 238, 192, 72, 16); ctx.fill();
    ctx.fillStyle = 'rgba(16,24,40,0.06)';
    roundRect(ctx, 204, 296, 192, 8, 4); ctx.fill();
    ctx.fillStyle = 'rgba(16,24,40,0.14)';
    ctx.fillRect(266, 352, 68, 6);
    ctx.fillRect(266, 368, 44, 4);
  },
  mug(ctx, p) {
    softShadow(ctx, 300, 478, 96, 18);
    ctx.strokeStyle = rgb(p.cup);
    ctx.lineWidth = 17;
    ctx.beginPath();
    ctx.arc(378, 330, 52, -Math.PI * 0.52, Math.PI * 0.52);
    ctx.stroke();
    ctx.fillStyle = rgb(p.cup);
    roundRect(ctx, 222, 224, 162, 232, 16); ctx.fill();
    ctx.fillStyle = rgb(p.coffee);
    ctx.beginPath();
    ctx.ellipse(303, 230, 74, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    roundRect(ctx, 240, 250, 20, 180, 10); ctx.fill();
  },
  tote(ctx, p) {
    softShadow(ctx, 300, 486, 132, 20);
    ctx.strokeStyle = rgb(p.strap);
    ctx.lineWidth = 13;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(246, 252); ctx.quadraticCurveTo(258, 150, 296, 146); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(354, 252); ctx.quadraticCurveTo(342, 150, 304, 146); ctx.stroke();
    ctx.fillStyle = vGradient(ctx, 196, 244, 208, 226, p.bag, p.bag2);
    ctx.beginPath();
    ctx.moveTo(204, 244);
    ctx.lineTo(396, 244);
    ctx.lineTo(420, 470);
    ctx.lineTo(180, 470);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    roundRect(ctx, 214, 258, 26, 180, 12); ctx.fill();
    ctx.fillStyle = 'rgba(16,24,40,0.08)';
    roundRect(ctx, 250, 330, 100, 62, 8); ctx.fill();
  }
};

function drawMaterial(kind) {
  const size = 600;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const palette = PALETTE[kind] || PALETTE.bottle;
  ctx.fillStyle = rgb(palette.bg);
  ctx.fillRect(0, 0, size, size);
  DRAW[kind](ctx, palette);
  return canvas.toDataURL('image/png');
}

function sizeText(bytes) {
  if (!bytes) return '—';
  if (bytes < 1024 * 1024) return Math.max(1, Math.round(bytes / 1024)) + ' KB';
  return (bytes / 1024 / 1024).toFixed(1) + ' MB';
}

function baseName(name) {
  return String(name).replace(/\.[^.]+$/, '');
}

// data URL 的近似字节数（base64 膨胀 4/3）
function dataUrlBytes(url) {
  const index = url.indexOf(',');
  return index < 0 ? 0 : Math.round((url.length - index - 1) * 0.75);
}

function srcSizeLabel(src) {
  return src.indexOf('data:') === 0 ? sizeText(dataUrlBytes(src)) : 'PNG';
}

function loadImage(src, isBlob) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    if (!isBlob && src.slice(0, 5) !== 'data:') image.crossOrigin = 'anonymous';
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('图片加载失败'));
    image.src = src;
  });
}

function nextFrame() {
  return new Promise((resolve) => {
    requestAnimationFrame(() => setTimeout(resolve, 0));
  });
}

function clamp(value, low, high) {
  if (value < low) return low;
  if (value > high) return high;
  return value;
}

// 阴影：按暗于背景的程度换算成柔和的不透明度（最高 35%）
function shadowAlphaOf(darker) {
  return Math.min(255, Math.round(clamp(darker / 40, 0, 1) * 0.35 * 255));
}

function blurAlpha(alpha, width, height, radius) {
  const temp = new Uint8ClampedArray(alpha.length);
  const output = new Uint8ClampedArray(alpha.length);
  const inverse = 1 / (2 * radius + 1);
  let x;
  let y;
  let sum;
  for (y = 0; y < height; y++) {
    const row = y * width;
    sum = 0;
    for (x = -radius; x <= radius; x++) sum += alpha[row + clamp(x, 0, width - 1)];
    for (x = 0; x < width; x++) {
      temp[row + x] = sum * inverse;
      sum -= alpha[row + clamp(x - radius, 0, width - 1)];
      sum += alpha[row + clamp(x + radius + 1, 0, width - 1)];
    }
  }
  for (x = 0; x < width; x++) {
    sum = 0;
    for (y = -radius; y <= radius; y++) sum += temp[clamp(y, 0, height - 1) * width + x];
    for (y = 0; y < height; y++) {
      output[y * width + x] = sum * inverse;
      sum -= temp[clamp(y - radius, 0, height - 1) * width + x];
      sum += temp[clamp(y + radius + 1, 0, height - 1) * width + x];
    }
  }
  return output;
}

function erodeAlpha(alpha, width, height) {
  const output = new Uint8ClampedArray(alpha.length);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const index = y * width + x;
      let min = alpha[index];
      if (x > 0 && alpha[index - 1] < min) min = alpha[index - 1];
      if (x < width - 1 && alpha[index + 1] < min) min = alpha[index + 1];
      if (y > 0 && alpha[index - width] < min) min = alpha[index - width];
      if (y < height - 1 && alpha[index + width] < min) min = alpha[index + width];
      output[index] = min;
    }
  }
  return output;
}

// 去背 + 合成纯白底
function processToWhite(image, settings) {
  const maxSide = 2000;
  const naturalWidth = image.naturalWidth || image.width;
  const naturalHeight = image.naturalHeight || image.height;
  const scale = Math.min(1, maxSide / Math.max(naturalWidth, naturalHeight));
  const width = Math.max(1, Math.round(naturalWidth * scale));
  const height = Math.max(1, Math.round(naturalHeight * scale));

  const work = document.createElement('canvas');
  work.width = width;
  work.height = height;
  const workCtx = work.getContext('2d', { willReadFrequently: true });
  workCtx.drawImage(image, 0, 0, width, height);

  const imageData = workCtx.getImageData(0, 0, width, height);
  const pixels = imageData.data;
  const total = width * height;

  // 背景基色：取四边像素均值
  const samples = [];
  const stepX = Math.max(1, Math.floor(width / 24));
  const stepY = Math.max(1, Math.floor(height / 24));
  let x;
  let y;
  let index;
  for (x = 0; x < width; x += stepX) {
    samples.push(x);
    samples.push((height - 1) * width + x);
  }
  for (y = 0; y < height; y += stepY) {
    samples.push(y * width);
    samples.push(y * width + width - 1);
  }
  let bgR = 0;
  let bgG = 0;
  let bgB = 0;
  for (let p = 0; p < samples.length; p++) {
    index = samples[p] * 4;
    bgR += pixels[index];
    bgG += pixels[index + 1];
    bgB += pixels[index + 2];
  }
  bgR /= samples.length;
  bgG /= samples.length;
  bgB /= samples.length;
  const bgLuma = 0.2126 * bgR + 0.7152 * bgG + 0.0722 * bgB;

  // 每个像素到背景色的距离
  const distance = new Float32Array(total);
  for (let p = 0, i = 0; p < total; p++, i += 4) {
    const dr = pixels[i] - bgR;
    const dg = pixels[i + 1] - bgG;
    const db = pixels[i + 2] - bgB;
    distance[p] = Math.sqrt(dr * dr + dg * dg + db * db) / 1.732;
  }

  const threshold = 6 + settings.tolerance * 0.85;
  const soft = threshold + Math.max(6, threshold * 0.45);
  let alpha = new Uint8ClampedArray(total);

  if (settings.mode === 'flat') {
    // 纯色背景：全局色度键
    for (let p = 0; p < total; p++) {
      const d = distance[p];
      const ramp = d <= threshold ? 0 : (d <= soft ? Math.round((d - threshold) / (soft - threshold) * 255) : 255);
      const darker = bgLuma - (0.2126 * pixels[p * 4] + 0.7152 * pixels[p * 4 + 1] + 0.0722 * pixels[p * 4 + 2]);
      if (darker > 6 && d <= soft) {
        alpha[p] = settings.keepShadow ? Math.max(ramp, shadowAlphaOf(darker)) : 0;
      } else {
        alpha[p] = ramp;
      }
    }
  } else {
    // 智能去背：从四边泛洪，仅连通到画外的背景被去除
    const visited = new Uint8Array(total);
    const stack = new Int32Array(total);
    let stackPointer = 0;
    const push = (pixelIndex) => {
      if (!visited[pixelIndex]) {
        visited[pixelIndex] = 1;
        stack[stackPointer++] = pixelIndex;
      }
    };
    for (x = 0; x < width; x++) {
      push(x);
      push((height - 1) * width + x);
    }
    for (y = 0; y < height; y++) {
      push(y * width);
      push(y * width + width - 1);
    }
    while (stackPointer > 0) {
      const current = stack[--stackPointer];
      const cx = current % width;
      const cy = (current / width) | 0;
      if (cx > 0 && !visited[current - 1] && distance[current - 1] <= soft) push(current - 1);
      if (cx < width - 1 && !visited[current + 1] && distance[current + 1] <= soft) push(current + 1);
      if (cy > 0 && !visited[current - width] && distance[current - width] <= soft) push(current - width);
      if (cy < height - 1 && !visited[current + width] && distance[current + width] <= soft) push(current + width);
    }
    for (let p = 0; p < total; p++) {
      if (!visited[p]) {
        alpha[p] = 255;
        continue;
      }
      const d = distance[p];
      const luma = 0.2126 * pixels[p * 4] + 0.7152 * pixels[p * 4 + 1] + 0.0722 * pixels[p * 4 + 2];
      const darker = bgLuma - luma;
      const ramp = d <= threshold ? 0 : Math.round((d - threshold) / (soft - threshold) * 255);
      if (darker > 6) {
        alpha[p] = settings.keepShadow ? Math.max(ramp, shadowAlphaOf(darker)) : 0;
      } else {
        alpha[p] = ramp;
      }
    }
  }

  if (settings.feather > 0) alpha = blurAlpha(alpha, width, height, settings.feather);
  if (settings.dewhite) alpha = erodeAlpha(alpha, width, height);

  for (let p = 0, i = 0; p < total; p++, i += 4) pixels[i + 3] = alpha[p];
  workCtx.putImageData(imageData, 0, 0);

  // 自动裁掉主体外的多余留白
  let sourceX = 0;
  let sourceY = 0;
  let sourceWidth = width;
  let sourceHeight = height;
  if (settings.autocrop) {
    let minX = width;
    let minY = height;
    let maxX = -1;
    let maxY = -1;
    for (y = 0; y < height; y++) {
      for (x = 0; x < width; x++) {
        if (alpha[y * width + x] > 14) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
    if (maxX > minX && maxY > minY) {
      const pad = Math.round(Math.max(width, height) * 0.02);
      sourceX = Math.max(0, minX - pad);
      sourceY = Math.max(0, minY - pad);
      sourceWidth = Math.min(width - sourceX, maxX - minX + 1 + pad * 2);
      sourceHeight = Math.min(height - sourceY, maxY - minY + 1 + pad * 2);
    }
  }

  const output = document.createElement('canvas');
  output.width = Math.max(1, sourceWidth);
  output.height = Math.max(1, sourceHeight);
  const outputCtx = output.getContext('2d');
  outputCtx.fillStyle = 'rgb(255, 255, 255)';
  outputCtx.fillRect(0, 0, output.width, output.height);
  outputCtx.drawImage(work, sourceX, sourceY, sourceWidth, sourceHeight, 0, 0, output.width, output.height);
  return output;
}

function thumbOf(canvas, maxSize) {
  const max = maxSize || 220;
  const scale = Math.min(1, max / Math.max(canvas.width, canvas.height));
  const thumb = document.createElement('canvas');
  thumb.width = Math.max(1, Math.round(canvas.width * scale));
  thumb.height = Math.max(1, Math.round(canvas.height * scale));
  const ctx = thumb.getContext('2d');
  ctx.fillStyle = 'rgb(255, 255, 255)';
  ctx.fillRect(0, 0, thumb.width, thumb.height);
  ctx.drawImage(canvas, 0, 0, thumb.width, thumb.height);
  return thumb.toDataURL('image/jpeg', 0.86);
}

function toBlob(canvas, format, quality) {
  return new Promise((resolve) => {
    const mime = format === 'png' ? 'image/png' : 'image/jpeg';
    canvas.toBlob((blob) => resolve(blob), mime, format === 'png' ? undefined : quality / 100);
  });
}

export default {
  name: 'Size_optimization',
  components: {
    menu_left,
    menu_head,
    nav_pagination
  },
  props: {
    data: { type: Object },
  },
  setup(props, ctx) {

    const store = useStore();// 共享数据

    const PAGEDATA = reactive({
      title: '白底图',
      menudata: {
        key: '105',
        openKeys: 'PicEdit'
      }
    });

    const settings = reactive({
      mode: 'smart',
      tolerance: 22,
      feather: 2,
      keepShadow: true,
      dewhite: true,
      autocrop: true,
      format: 'jpg',
      quality: 92
    });

    const materials = ref([]);
    const items = ref([]);
    const source = ref('local');
    const category = ref('全部');
    const query = ref('');
    const drawerOpen = ref(false);
    const historyOpen = ref(false);
    const history = ref(readHistory());
    const compareOpen = ref(false);
    const currentItem = ref(null);
    const compareResult = ref('');
    const busy = ref(false);
    const dragOver = ref(false);
    const fileInput = ref(null);
    const libSearch = ref(null);
    const toastMessage = ref('');
    const toastVisible = ref(false);
    const categories = CATEGORIES;
    const statusText = STATUS_TEXT;

    let toastTimer = null;
    let sequence = 0;
    let unmounted = false;

    const quickMaterials = computed(() => materials.value.slice(0, 4));

    const filteredMaterials = computed(() => {
      const keyword = query.value.trim().toLowerCase();
      return materials.value.filter((material) => {
        const matchCategory = category.value === '全部' || material.cat === category.value;
        const matchKeyword = !keyword
          || material.name.toLowerCase().indexOf(keyword) >= 0
          || material.id.toLowerCase().indexOf(keyword) >= 0;
        return matchCategory && matchKeyword;
      });
    });

    const pendingCount = computed(() => items.value.filter((item) => item.status !== 'done').length);
    const doneCount = computed(() => items.value.filter((item) => item.status === 'done').length);

    const processLabel = computed(() => {
      if (busy.value) return '处理中…';
      if (pendingCount.value > 0) return '开始处理（' + pendingCount.value + '）';
      return '开始处理';
    });

    const compareMeta = computed(() => {
      const item = currentItem.value;
      if (!item) return '';
      const formatLabel = settings.format === 'png' ? 'PNG' : 'JPG ' + settings.quality;
      return item.width + ' × ' + item.height + ' · 背景 #FFFFFF · ' + formatLabel;
    });

    function readHistory() {
      try {
        const raw = localStorage.getItem(HISTORY_KEY);
        if (!raw) return [];
        const list = JSON.parse(raw);
        return Array.isArray(list) ? list : [];
      } catch (error) {
        return [];
      }
    }

    function buildMaterials() {
      materials.value = MATERIALS.map((material) => ({
        ...material,
        src: drawMaterial(material.kind)
      }));
    }

    function addSampleItems() {
      [materials.value[0], materials.value[2]].forEach((material) => {
        if (!material) return;
        loadImage(material.src).then((image) => {
          addItem({
            name: material.name,
            source: 'library',
            src: material.src,
            width: image.naturalWidth,
            height: image.naturalHeight,
            sizeText: srcSizeLabel(material.src)
          });
        }).catch(() => {});
      });
    }

    function categoryCount(cat) {
      return cat === '全部'
        ? materials.value.length
        : materials.value.filter((material) => material.cat === cat).length;
    }

    function historyNames(record) {
      const names = Array.isArray(record.names) ? record.names : [];
      let text = names.slice(0, 3).join('、');
      if (names.length > 3) {
        text += ' 等 ' + names.length + ' 张';
      } else if (names.length) {
        text += '（' + names.length + ' 张）';
      }
      return text;
    }

    function persistHistory() {
      try {
        localStorage.setItem(HISTORY_KEY, JSON.stringify(history.value));
      } catch (error) {
        // 隐私模式或容量不足时忽略持久化失败
      }
    }

    function addHistoryEntry(doneItems) {
      if (!doneItems.length) return;
      const now = new Date();
      const pad = (num) => (num < 10 ? '0' : '') + num;
      const time = now.getFullYear() + '-'
        + pad(now.getMonth() + 1) + '-'
        + pad(now.getDate()) + ' '
        + pad(now.getHours()) + ':'
        + pad(now.getMinutes()) + ':'
        + pad(now.getSeconds());
      const entry = {
        id: 'hist-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8),
        time,
        count: doneItems.length,
        names: doneItems.map((item) => item.name)
      };
      history.value.unshift(entry);
      if (history.value.length > HISTORY_MAX) history.value = history.value.slice(0, HISTORY_MAX);
      persistHistory();
    }

    function addItem(options) {
      sequence += 1;
      items.value.push({
        id: 'item-' + sequence,
        name: options.name,
        source: options.source,
        src: options.src,
        isBlob: !!options.isBlob,
        width: options.width,
        height: options.height,
        sizeText: options.sizeText,
        status: 'pending',
        resultCanvas: null,
        resultThumb: null,
        error: ''
      });
    }

    function addLocalFiles(files) {
      const list = Array.from(files || []);
      let rejected = 0;
      list.forEach((file) => {
        if (!/^image\/(png|jpeg|webp)$/.test(file.type) || file.size > MAX_FILE_SIZE) {
          rejected += 1;
          return;
        }
        const url = URL.createObjectURL(file);
        loadImage(url, true).then((image) => {
          if (unmounted) {
            URL.revokeObjectURL(url);
            return;
          }
          addItem({
            name: file.name,
            source: 'local',
            src: url,
            isBlob: true,
            width: image.naturalWidth,
            height: image.naturalHeight,
            sizeText: sizeText(file.size)
          });
        }).catch(() => {
          URL.revokeObjectURL(url);
          rejected += 1;
        });
      });
      if (rejected > 0) {
        toast(rejected + ' 个文件不支持（仅 JPG / PNG / WebP，单张 ≤10MB）');
      } else if (list.length) {
        toast('已加入 ' + list.length + ' 张图片');
      }
    }

    function addMaterial(material) {
      loadImage(material.src).then((image) => {
        addItem({
          name: material.name,
          source: 'library',
          src: material.src,
          width: image.naturalWidth,
          height: image.naturalHeight,
          sizeText: srcSizeLabel(material.src)
        });
        toast('已加入队列：' + material.name);
      }).catch(() => {
        toast('素材加载失败：' + material.name);
      });
    }

    function removeItem(item) {
      const index = items.value.findIndex((entry) => entry.id === item.id);
      if (index < 0) return;
      const removed = items.value[index];
      if (removed.isBlob && removed.src) URL.revokeObjectURL(removed.src);
      items.value.splice(index, 1);
      if (currentItem.value && currentItem.value.id === item.id) closeCompare();
    }

    function sourceLabel(item) {
      return item.source === 'library' ? '素材库' : '本地';
    }

    function openFilePicker() {
      if (fileInput.value) fileInput.value.click();
    }

    function handleFileChange(event) {
      addLocalFiles(event.target.files);
      event.target.value = '';
    }

    function handleDrop(event) {
      dragOver.value = false;
      if (event.dataTransfer && event.dataTransfer.files) addLocalFiles(event.dataTransfer.files);
    }

    function handleQueueDrop(event) {
      if (event.dataTransfer && event.dataTransfer.files && event.dataTransfer.files.length) {
        addLocalFiles(event.dataTransfer.files);
      }
    }

    function toast(message) {
      toastMessage.value = message;
      toastVisible.value = true;
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => {
        toastVisible.value = false;
      }, 2400);
    }

    function openDrawer() {
      drawerOpen.value = true;
      nextTick(() => {
        if (libSearch.value) libSearch.value.focus();
      });
    }

    function closeDrawer() {
      drawerOpen.value = false;
    }

    function openHistory() {
      history.value = readHistory();
      historyOpen.value = true;
    }

    function closeHistory() {
      historyOpen.value = false;
    }

    async function processAll() {
      if (busy.value) return;
      const targets = items.value.filter((item) => item.status === 'pending' || item.status === 'error');
      if (!targets.length) {
        toast('没有待处理的图片');
        return;
      }

      busy.value = true;
      let okCount = 0;
      const doneItems = [];
      for (let index = 0; index < targets.length; index++) {
        if (unmounted) break;
        const item = targets[index];
        item.status = 'processing';
        item.error = '';
        await nextFrame();
        try {
          const image = await loadImage(item.src, item.isBlob);
          const canvas = processToWhite(image, settings);
          item.resultCanvas = markRaw(canvas);
          item.resultThumb = thumbOf(canvas, 240);
          item.status = 'done';
          okCount += 1;
          doneItems.push({ name: item.name });
        } catch (error) {
          item.status = 'error';
          item.error = error && error.message ? error.message : '处理失败';
        }
      }
      busy.value = false;
      if (doneItems.length > 0) addHistoryEntry(doneItems);
      toast(okCount ? '处理完成，' + okCount + ' 张已生成白底图' : '处理失败，请检查图片');
    }

    function extFor() {
      return settings.format === 'png' ? 'png' : 'jpg';
    }

    function downloadOne(item) {
      if (!item || !item.resultCanvas) return;
      toBlob(item.resultCanvas, settings.format, settings.quality).then((blob) => {
        if (!blob) {
          toast('导出失败，请重试');
          return;
        }
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement('a');
        anchor.href = url;
        anchor.download = baseName(item.name) + '-白底.' + extFor();
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
        setTimeout(() => URL.revokeObjectURL(url), 4000);
        toast('已导出 ' + anchor.download);
      });
    }

    function downloadAll() {
      const done = items.value.filter((item) => item.status === 'done' && item.resultCanvas);
      if (!done.length) {
        toast('还没有可下载的结果');
        return;
      }
      done.forEach((item, index) => {
        setTimeout(() => downloadOne(item), index * 350);
      });
      toast('正在导出 ' + done.length + ' 张白底图');
    }

    function openCompare(item) {
      if (!item || !item.resultCanvas) return;
      currentItem.value = item;
      compareResult.value = thumbOf(item.resultCanvas, 900);
      compareOpen.value = true;
    }

    function closeCompare() {
      compareOpen.value = false;
      currentItem.value = null;
      compareResult.value = '';
    }

    function handleKeydown(event) {
      if (event.key !== 'Escape') return;
      if (compareOpen.value) {
        closeCompare();
        return;
      }
      if (drawerOpen.value) {
        closeDrawer();
        return;
      }
      if (historyOpen.value) closeHistory();
    }

    onMounted(() => {
      buildMaterials();
      addSampleItems();
      document.addEventListener('keydown', handleKeydown);
    });

    onBeforeUnmount(() => {
      unmounted = true;
      document.removeEventListener('keydown', handleKeydown);
      clearTimeout(toastTimer);
      items.value.forEach((item) => {
        if (item.isBlob && item.src) URL.revokeObjectURL(item.src);
      });
    });

    return {
      PAGEDATA,
      store,
      settings,
      materials,
      items,
      source,
      category,
      query,
      drawerOpen,
      historyOpen,
      history,
      compareOpen,
      currentItem,
      compareResult,
      busy,
      dragOver,
      fileInput,
      libSearch,
      toastMessage,
      toastVisible,
      categories,
      statusText,
      quickMaterials,
      filteredMaterials,
      pendingCount,
      doneCount,
      processLabel,
      compareMeta,
      categoryCount,
      historyNames,
      openFilePicker,
      handleFileChange,
      handleDrop,
      handleQueueDrop,
      addMaterial,
      removeItem,
      sourceLabel,
      openDrawer,
      closeDrawer,
      openHistory,
      closeHistory,
      processAll,
      downloadOne,
      downloadAll,
      openCompare,
      closeCompare
    };
  }
}
</script>

<style scoped>
.white-bg-layout {
  height: 100vh;
  width: 100vw;
  background: #fff;
}

.workspace-layout {
  flex: 1 1 auto;
  min-height: 0;
}

.white-bg-content {
  display: flex;
  min-height: 0;
  height: 100%;
  margin: 0 !important;
  padding: 0 !important;
  overflow: hidden;
  background: #fff;
}

.white-bg-workbench {
  /* 基础色板 */
  --bg: #FAFAFA;
  --surface: #FFFFFF;
  --fg: #101828;
  --muted: #667085;
  --border: #E4E7EC;
  --accent: #2F6FEB;
  --success: #12B76A;
  --danger: #F04438;

  /* 派生色 */
  --accent-soft: rgba(47, 111, 235, 0.10);
  --accent-line: rgba(47, 111, 235, 0.34);
  --fg-soft: rgba(16, 24, 40, 0.05);
  --border-soft: rgba(16, 24, 40, 0.08);
  --success-soft: rgba(18, 183, 106, 0.12);
  --danger-soft: rgba(240, 68, 56, 0.10);
  --scrim: rgba(16, 24, 40, 0.42);
  --shadow: 0 16px 40px rgba(16, 24, 40, 0.14);
  --shadow-sm: 0 1px 2px rgba(16, 24, 40, 0.06);
  --swatch-white: #FFFFFF;

  /* 字体 */
  --font-display: 'Inter', system-ui, -apple-system, 'Segoe UI', 'Helvetica Neue', Arial, sans-serif;
  --font-body: 'Inter', system-ui, -apple-system, 'Segoe UI', 'Helvetica Neue', Arial, sans-serif;
  --font-mono: 'JetBrains Mono', ui-monospace, 'SF Mono', Menlo, Consolas, monospace;

  /* 尺度 */
  --radius: 8px;
  --radius-lg: 12px;
  --radius-xl: 16px;
  --panel-w: 340px;
  --gap-xs: 8px;
  --gap-sm: 12px;
  --gap-md: 16px;
  --gap-lg: 24px;

  display: grid;
  grid-template-columns: var(--panel-w) minmax(0, 1fr);
  width: 100%;
  height: 100%;
  min-height: 0;
  background: var(--bg);
  color: var(--fg);
  font-family: var(--font-body);
  font-size: 14px;
  line-height: 1.55;
  -webkit-font-smoothing: antialiased;
  text-rendering: optimizeLegibility;
}

.white-bg-workbench,
.white-bg-workbench *,
.white-bg-workbench *::before,
.white-bg-workbench *::after {
  box-sizing: border-box;
}

.white-bg-workbench img,
.white-bg-workbench svg {
  display: block;
  max-width: 100%;
}

.white-bg-workbench button,
.white-bg-workbench input,
.white-bg-workbench select {
  font: inherit;
}

.white-bg-workbench button {
  cursor: pointer;
}

.white-bg-workbench p,
.white-bg-workbench h1,
.white-bg-workbench h2,
.white-bg-workbench h3 {
  margin: 0;
}

.white-bg-workbench h1,
.white-bg-workbench h2,
.white-bg-workbench h3 {
  text-wrap: balance;
}

.white-bg-workbench :focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
  border-radius: 4px;
}

.num {
  font-family: var(--font-mono);
  font-variant-numeric: tabular-nums;
}

.meta {
  font-family: var(--font-mono);
  font-size: 12px;
  color: var(--muted);
}

.panel {
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  background: var(--surface);
}

.panel-settings {
  border-right: 1px solid var(--border);
}

.panel-head {
  padding: var(--gap-lg) var(--gap-lg) var(--gap-md);
  border-bottom: 1px solid var(--border);
}

.panel-title {
  margin: 0 0 6px;
  font-family: var(--font-display);
  font-size: 19px;
  font-weight: 600;
  letter-spacing: -0.015em;
}

.panel-title-sm {
  margin: 0;
  font-family: var(--font-display);
  font-size: 15px;
  font-weight: 600;
  letter-spacing: -0.01em;
}

.panel-scroll {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: var(--gap-lg);
}

.group {
  padding-bottom: var(--gap-lg);
  margin-bottom: var(--gap-lg);
  border-bottom: 1px solid var(--border);
}

.group:last-of-type {
  border-bottom: 0;
}

.group-title {
  margin: 0 0 var(--gap-md);
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.04em;
  color: var(--muted);
}

.option-list {
  display: flex;
  flex-direction: column;
  gap: var(--gap-xs);
  margin-bottom: var(--gap-md);
}

.option {
  display: flex;
  gap: 10px;
  align-items: flex-start;
  padding: 10px 12px;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  cursor: pointer;
  transition: border-color 0.15s ease, background 0.15s ease;
}

.option:hover {
  border-color: var(--accent-line);
}

.option:has(input:checked) {
  border-color: var(--accent);
  background: var(--accent-soft);
}

.option input[type="radio"] {
  appearance: none;
  -webkit-appearance: none;
  margin: 2px 0 0;
  width: 16px;
  height: 16px;
  flex: 0 0 16px;
  border: 1.5px solid var(--muted);
  border-radius: 50%;
  background: var(--surface);
  transition: border-color 0.15s ease, background 0.15s ease;
}

.option input[type="radio"]:checked {
  border-color: var(--accent);
  border-width: 5px;
}

.option-body {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.option-name {
  font-size: 14px;
  font-weight: 500;
}

.option-desc {
  font-size: 12px;
  color: var(--muted);
  line-height: 1.55;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-top: var(--gap-md);
}

.field.is-faded {
  opacity: 0.45;
}

.field-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--gap-sm);
}

.field-head label,
.field-label {
  font-size: 13px;
  color: var(--muted);
}

.field-head .num {
  font-size: 13px;
  color: var(--fg);
}

.field-hint {
  margin: 0;
  font-size: 12px;
  color: var(--muted);
  line-height: 1.5;
}

input[type="range"] {
  width: 100%;
  height: 20px;
  accent-color: var(--accent);
  cursor: pointer;
}

.input {
  width: 100%;
  padding: 9px 12px;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: var(--surface);
  color: var(--fg);
  font-size: 14px;
}

.input:focus {
  outline: 2px solid var(--accent-soft);
  border-color: var(--accent);
}

.bg-chip {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 9px 12px;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  font-size: 13px;
}

.bg-chip-label {
  color: var(--muted);
}

.bg-chip .num {
  margin-left: auto;
  font-size: 12px;
  color: var(--muted);
}

.swatch {
  width: 18px;
  height: 18px;
  border-radius: 4px;
  border: 1px solid var(--border);
  background: var(--swatch-white);
}

.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 9px 16px;
  border-radius: var(--radius);
  border: 1px solid transparent;
  font-size: 14px;
  font-weight: 500;
  letter-spacing: -0.005em;
  white-space: nowrap;
  transition: background 0.15s ease, border-color 0.15s ease, color 0.15s ease, transform 0.05s ease;
}

.btn:active {
  transform: translateY(1px);
}

.btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
  transform: none;
}

.btn-primary {
  background: var(--accent);
  color: var(--surface);
  border-color: var(--accent);
}

.btn-primary:hover:not(:disabled) {
  background: color-mix(in oklch, var(--accent) 86%, black);
}

.btn-secondary {
  background: var(--surface);
  color: var(--fg);
  border-color: var(--border);
}

.btn-secondary:hover:not(:disabled) {
  border-color: var(--muted);
  background: var(--fg-soft);
}

.icon-btn {
  width: 32px;
  height: 32px;
  display: grid;
  place-items: center;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: var(--surface);
  color: var(--muted);
}

.icon-btn:hover {
  color: var(--fg);
  border-color: var(--muted);
}

.icon-btn svg {
  width: 16px;
  height: 16px;
}

.segmented {
  display: inline-flex;
  padding: 3px;
  gap: 2px;
  background: var(--fg-soft);
  border-radius: var(--radius);
}

.seg-btn {
  border: 0;
  background: transparent;
  color: var(--muted);
  font-size: 13px;
  font-weight: 500;
  padding: 6px 14px;
  border-radius: 6px;
  transition: background 0.15s ease, color 0.15s ease;
}

.seg-btn:hover {
  color: var(--fg);
}

.seg-btn.is-active {
  background: var(--surface);
  color: var(--fg);
  box-shadow: var(--shadow-sm);
}

.segmented-sm .seg-btn {
  padding: 5px 12px;
  font-size: 12px;
}

.queue-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--gap-md);
  padding: var(--gap-md) var(--gap-lg);
  border-bottom: 1px solid var(--border);
}

.queue-head-left {
  display: flex;
  align-items: center;
  gap: 10px;
}

.tag {
  display: inline-flex;
  align-items: center;
  padding: 2px 8px;
  border: 1px solid var(--border);
  border-radius: 999px;
  font-family: var(--font-mono);
  font-size: 11px;
  color: var(--muted);
}

.source-area {
  padding: var(--gap-lg) var(--gap-lg) 0;
}

.dropzone {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: var(--gap-lg) var(--gap-md);
  border: 1.5px dashed var(--border);
  border-radius: var(--radius-lg);
  background: var(--bg);
  color: var(--muted);
  text-align: center;
  transition: border-color 0.15s ease, background 0.15s ease;
}

.dropzone:hover,
.dropzone.is-over {
  border-color: var(--accent);
  background: var(--accent-soft);
}

.dropzone-icon {
  width: 36px;
  height: 36px;
  display: grid;
  place-items: center;
  margin-bottom: 4px;
  border-radius: 50%;
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--accent);
}

.dropzone-icon svg {
  width: 18px;
  height: 18px;
}

.dropzone-title {
  font-size: 14px;
  font-weight: 500;
  color: var(--fg);
}

.dropzone-meta {
  font-family: var(--font-mono);
  font-size: 11px;
  color: var(--muted);
}

.lib-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--gap-md);
  padding: 14px 16px;
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  background: var(--bg);
}

.lib-bar-title {
  margin: 0;
  font-size: 14px;
  font-weight: 500;
}

.lib-bar-meta {
  margin: 2px 0 0;
  font-size: 12px;
  color: var(--muted);
}

.quick-strip {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: var(--gap-sm);
  margin-top: var(--gap-md);
}

.quick-card {
  padding: 6px;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: var(--surface);
  text-align: left;
  transition: border-color 0.15s ease, transform 0.12s ease;
}

.quick-card:hover {
  border-color: var(--accent);
  transform: translateY(-1px);
}

.quick-thumb {
  aspect-ratio: 1 / 1;
  border-radius: 6px;
  overflow: hidden;
  background: var(--fg-soft);
}

.quick-thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.quick-name {
  display: block;
  margin-top: 6px;
  font-size: 12px;
  color: var(--fg);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.queue-list {
  list-style: none;
  margin: 0;
  padding: var(--gap-lg);
  display: flex;
  flex-direction: column;
  gap: var(--gap-xs);
  flex: 1;
  min-height: 0;
  overflow-y: auto;
}

.queue-item {
  display: grid;
  grid-template-columns: 56px minmax(0, 1fr) auto;
  gap: var(--gap-sm);
  align-items: center;
  padding: 10px;
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  background: var(--surface);
  transition: border-color 0.15s ease;
}

.queue-item:hover {
  border-color: var(--muted);
}

.queue-thumb {
  width: 56px;
  height: 56px;
  display: grid;
  place-items: center;
  border-radius: var(--radius);
  overflow: hidden;
  border: 1px solid var(--border-soft);
  background: var(--fg-soft);
}

.queue-thumb img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.queue-info {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.queue-name {
  font-size: 13px;
  font-weight: 500;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.queue-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  font-family: var(--font-mono);
  font-size: 11px;
  color: var(--muted);
}

.src-badge {
  padding: 1px 6px;
  border: 1px solid var(--border);
  border-radius: 4px;
  font-family: var(--font-body);
  font-size: 11px;
}

.queue-actions {
  display: flex;
  align-items: center;
  gap: 6px;
}

.status-pill {
  display: inline-flex;
  align-items: center;
  padding: 3px 9px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 500;
  white-space: nowrap;
}

.status-pending {
  background: var(--fg-soft);
  color: var(--muted);
}

.status-processing {
  background: var(--accent-soft);
  color: var(--accent);
}

.status-done {
  background: var(--success-soft);
  color: var(--success);
}

.status-error {
  background: var(--danger-soft);
  color: var(--danger);
}

.mini-btn {
  width: 28px;
  height: 28px;
  display: grid;
  place-items: center;
  border: 1px solid var(--border);
  border-radius: 6px;
  background: var(--surface);
  color: var(--muted);
}

.mini-btn:hover {
  color: var(--fg);
  border-color: var(--muted);
}

.mini-btn svg {
  width: 14px;
  height: 14px;
}

.mini-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.queue-empty {
  padding: var(--gap-lg);
  text-align: center;
}

.queue-empty-title {
  margin: 0;
  font-size: 14px;
  font-weight: 500;
}

.queue-empty-desc {
  margin: 4px 0 0;
  font-size: 13px;
  color: var(--muted);
}

.action-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--gap-md);
  padding: var(--gap-md) var(--gap-lg);
  border-top: 1px solid var(--border);
  background: var(--surface);
}

.action-meta {
  font-size: 13px;
  color: var(--muted);
}

.action-meta .num {
  color: var(--fg);
}

.dot {
  margin: 0 6px;
  opacity: 0.5;
}

.action-btns {
  display: flex;
  gap: var(--gap-xs);
}

.scrim {
  position: fixed;
  inset: 0;
  z-index: 30;
  background: var(--scrim);
  animation: white-bg-fade-in 0.18s ease;
}

.drawer {
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  z-index: 31;
  width: 480px;
  max-width: 92vw;
  display: flex;
  flex-direction: column;
  border-left: 1px solid var(--border);
  background: var(--surface);
  box-shadow: var(--shadow);
  animation: white-bg-slide-in-right 0.22s cubic-bezier(0.2, 0, 0, 1);
}

.drawer-left {
  right: auto;
  left: 0;
  border-left: 0;
  border-right: 1px solid var(--border);
  animation-name: white-bg-slide-in-left;
}

@keyframes white-bg-slide-in-right {
  from { transform: translateX(24px); opacity: 0.4; }
  to { transform: none; opacity: 1; }
}

@keyframes white-bg-slide-in-left {
  from { transform: translateX(-24px); opacity: 0.4; }
  to { transform: none; opacity: 1; }
}

@keyframes white-bg-fade-in {
  from { opacity: 0; }
  to { opacity: 1; }
}

.drawer-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--gap-md) var(--gap-lg);
  border-bottom: 1px solid var(--border);
}

.drawer-search {
  padding: var(--gap-md) var(--gap-lg) var(--gap-sm);
}

.chip-row {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  padding: 0 var(--gap-lg) var(--gap-md);
}

.chip {
  padding: 4px 12px;
  border: 1px solid var(--border);
  border-radius: 999px;
  background: var(--surface);
  color: var(--muted);
  font-size: 12px;
}

.chip:hover {
  color: var(--fg);
  border-color: var(--muted);
}

.chip.is-active {
  background: var(--fg);
  border-color: var(--fg);
  color: var(--surface);
}

.drawer-body {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 0 var(--gap-lg) var(--gap-lg);
}

.lib-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--gap-md);
}

.lib-card {
  display: flex;
  flex-direction: column;
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  overflow: hidden;
  background: var(--surface);
  transition: border-color 0.15s ease;
}

.lib-card:hover {
  border-color: var(--accent);
}

.lib-thumb {
  aspect-ratio: 1 / 1;
  overflow: hidden;
  background: var(--fg-soft);
}

.lib-thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.lib-body {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 10px;
}

.lib-name {
  margin: 0;
  font-size: 13px;
  font-weight: 500;
  line-height: 1.35;
}

.lib-info {
  margin: 0;
  font-family: var(--font-mono);
  font-size: 11px;
  color: var(--muted);
}

.lib-add {
  margin-top: auto;
  padding: 6px 10px;
  border: 1px solid var(--border);
  border-radius: 6px;
  background: var(--surface);
  color: var(--fg);
  font-size: 12px;
  font-weight: 500;
}

.lib-add:hover {
  background: var(--accent);
  border-color: var(--accent);
  color: var(--surface);
}

.lib-empty {
  grid-column: 1 / -1;
  padding: var(--gap-lg) 0;
  text-align: center;
  color: var(--muted);
  font-size: 13px;
}

.history-list {
  display: flex;
  flex-direction: column;
  gap: var(--gap-xs);
}

.history-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 10px 12px;
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  background: var(--surface);
}

.history-item-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--gap-sm);
}

.history-time {
  font-family: var(--font-mono);
  font-size: 12px;
  color: var(--muted);
}

.history-count {
  font-size: 12px;
  color: var(--muted);
}

.history-names {
  font-size: 13px;
  line-height: 1.5;
  color: var(--fg);
  word-break: break-word;
}

.history-empty {
  margin: var(--gap-lg) 0 0;
  text-align: center;
  color: var(--muted);
  font-size: 13px;
}

.modal {
  position: fixed;
  inset: 0;
  z-index: 40;
  display: grid;
  place-items: center;
  padding: var(--gap-lg);
  background: var(--scrim);
}

.modal-panel {
  width: min(920px, 100%);
  max-height: 88vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid var(--border);
  border-radius: var(--radius-xl);
  background: var(--surface);
  box-shadow: var(--shadow);
}

.modal-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--gap-md) var(--gap-lg);
  border-bottom: 1px solid var(--border);
}

.compare-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1px;
  overflow: auto;
  background: var(--border);
}

.compare-cell {
  margin: 0;
  display: flex;
  flex-direction: column;
  background: var(--surface);
}

.compare-cell figcaption {
  padding: 10px var(--gap-lg);
  border-bottom: 1px solid var(--border-soft);
  font-family: var(--font-mono);
  font-size: 12px;
  color: var(--muted);
}

.compare-stage {
  min-height: 320px;
  display: grid;
  place-items: center;
  padding: var(--gap-lg);
  background: var(--bg);
}

.compare-stage img {
  max-width: 100%;
  max-height: 420px;
  object-fit: contain;
}

.modal-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--gap-md);
  padding: var(--gap-md) var(--gap-lg);
  border-top: 1px solid var(--border);
}

.modal-foot .row {
  display: flex;
  gap: var(--gap-xs);
}

.toast {
  position: fixed;
  left: 50%;
  bottom: 24px;
  z-index: 60;
  padding: 9px 16px;
  border-radius: var(--radius);
  background: var(--fg);
  color: var(--surface);
  font-size: 13px;
  box-shadow: var(--shadow);
  opacity: 0;
  pointer-events: none;
  transform: translate(-50%, 12px);
  transition: opacity 0.18s ease, transform 0.18s ease;
}

.toast.is-visible {
  opacity: 1;
  transform: translate(-50%, 0);
}

@media (max-width: 1080px) {
  .white-bg-workbench {
    --panel-w: 300px;
  }
}

@media (max-width: 860px) {
  .white-bg-content {
    overflow: auto;
  }

  .white-bg-workbench {
    grid-template-columns: 1fr;
    grid-template-rows: max-content max-content;
    height: auto;
    min-height: 100%;
    align-content: start;
    align-self: flex-start;
  }

  .panel-settings {
    border-right: 0;
    border-bottom: 1px solid var(--border);
  }

  .panel-scroll {
    flex: none;
    overflow: visible;
  }

  .queue-list {
    flex: none;
    overflow: visible;
  }

  .compare-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 640px) {
  .queue-head,
  .action-bar {
    flex-wrap: wrap;
  }

  .action-btns {
    width: 100%;
    justify-content: flex-end;
  }

  .lib-bar {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
