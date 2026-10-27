<template>
  <!--内容部分 菜单 右侧列表 开始-->
  <a-layout class="mainimage-layout">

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

      <a-layout-content class="content_border mainimage-content">
        <div class="video-workbench" :class="{ 'is-rendering': phase === 'rendering' }">
          <main class="workspace">
            <aside class="panel params" aria-labelledby="paramsTitle">
              <div class="panel-head">
                <div>
                  <h1 id="paramsTitle">参数设置</h1>
                  <p class="panel-sub">GenerateVideo · 单条视频输出</p>
                </div>
                <button class="icon-btn" type="button" title="恢复默认参数" aria-label="恢复默认参数" @click="resetParams">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M3.5 4.5v5h5" />
                    <path d="M4.2 14a8 8 0 1 0 1.6-7.4L3.5 9" />
                  </svg>
                </button>
              </div>

              <div class="panel-body">
                <section class="group">
                  <div class="group-head"><h2>输出规格</h2><span>01</span></div>

                  <div class="field">
                    <span id="sceneLabel" class="field-label">场景类型</span>
                    <div class="seg" role="radiogroup" aria-labelledby="sceneLabel">
                      <button
                        v-for="item in sceneOptions"
                        :key="item.value"
                        type="button"
                        role="radio"
                        :aria-checked="settings.scene === item.value"
                        @click="setScene(item.value)"
                      >
                        {{ item.label }}
                      </button>
                    </div>
                  </div>

                  <div class="field">
                    <span class="field-label">输出尺寸</span>
                    <div class="chips" role="group" aria-label="输出尺寸预设">
                      <button
                        v-for="preset in presets"
                        :key="preset.value"
                        class="chip-opt"
                        type="button"
                        :aria-pressed="settings.preset === preset.value"
                        @click="setPreset(preset)"
                      >
                        <span>{{ preset.label }}</span>
                        <span class="ratio">1:1</span>
                      </button>
                    </div>
                  </div>
                </section>

                <section class="group">
                  <div class="group-head"><h2>节奏与时长</h2><span>02</span></div>

                  <div class="field">
                    <span id="styleLabel" class="field-label">输出节奏</span>
                    <div class="seg" role="radiogroup" aria-labelledby="styleLabel">
                      <button
                        v-for="item in styleOptions"
                        :key="item.value"
                        type="button"
                        role="radio"
                        :aria-checked="settings.style === item.value"
                        @click="settings.style = item.value"
                      >
                        {{ item.label }}
                      </button>
                    </div>
                  </div>

                  <div class="field">
                    <div class="field-row">
                      <label class="field-label" for="inputDuration">视频时长</label>
                      <output class="value-out" for="inputDuration">{{ settings.duration }} 秒</output>
                    </div>
                    <input
                      id="inputDuration"
                      v-model.number="settings.duration"
                      type="range"
                      min="6"
                      max="9"
                      step="1"
                      :style="{ '--fill': durationFill }"
                    />
                    <div class="range-scale"><span>6 秒</span><span>9 秒</span></div>
                  </div>
                </section>

                <section class="group">
                  <div class="group-head"><h2>画面与转场</h2><span>03</span></div>

                  <div class="field">
                    <label class="field-label" for="inputTransition">转场风格</label>
                    <div class="select-wrap">
                      <select id="inputTransition" v-model="settings.transition">
                        <option v-for="item in transitions" :key="item.value" :value="item.value">{{ item.label }}</option>
                      </select>
                      <svg class="select-arrow" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <path d="m6 9 6 6 6-6" />
                      </svg>
                    </div>
                    <p class="hint">共 15 种风格，留空时按输出节奏随机匹配。</p>
                  </div>

                  <div class="switch-list">
                    <div class="switch-row">
                      <div>
                        <div class="switch-title">智能特效</div>
                        <div class="switch-desc">音画联动与静转动特效</div>
                      </div>
                      <button
                        class="switch"
                        type="button"
                        role="switch"
                        :aria-checked="settings.smart"
                        aria-label="智能特效"
                        @click="settings.smart = !settings.smart"
                      ></button>
                    </div>
                    <div class="switch-row">
                      <div>
                        <div class="switch-title">拼图特效</div>
                        <div class="switch-desc">单镜头内以拼图展示多个素材</div>
                      </div>
                      <button
                        class="switch"
                        type="button"
                        role="switch"
                        :aria-checked="settings.puzzle"
                        aria-label="拼图特效"
                        @click="settings.puzzle = !settings.puzzle"
                      ></button>
                    </div>
                  </div>
                </section>

                <section class="group">
                  <div class="group-head"><h2>背景音乐</h2><span>04</span></div>

                  <div class="field">
                    <div
                      class="bgm"
                      :class="{ 'is-filled': bgm, 'is-dragover': bgmDragOver }"
                      @dragenter.prevent="bgmDragOver = true"
                      @dragover.prevent="bgmDragOver = true"
                      @dragleave="bgmDragOver = false"
                      @drop.prevent="handleBgmDrop"
                    >
                      <button v-if="!bgm" class="bgm-empty" type="button" @click="pickBgm">
                        <span class="bgm-icon" aria-hidden="true">
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M9.5 17.5V6.2l9-1.7v11" />
                            <circle cx="7" cy="17.5" r="2.5" />
                            <circle cx="16.5" cy="15.5" r="2.5" />
                          </svg>
                        </span>
                        <span class="bgm-copy">
                          <span class="bgm-title">上传背景音乐</span>
                          <span class="bgm-desc">MP3 / WAV / M4A · 最多 1 首</span>
                        </span>
                        <span class="bgm-upload">上传</span>
                      </button>

                      <div v-else class="bgm-filled">
                        <button class="bgm-play" type="button" :aria-label="isBgmPlaying ? '暂停试听' : '试听背景音乐'" @click="toggleBgmPlay">
                          <svg v-if="!isBgmPlaying" width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8.5 5.5v13l10-6.5-10-6.5Z" /></svg>
                          <svg v-else width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="7" y="5" width="3.4" height="14" rx="1.1" /><rect x="13.6" y="5" width="3.4" height="14" rx="1.1" /></svg>
                        </button>
                        <div class="bgm-copy">
                          <p class="bgm-name" :title="bgm.name">{{ bgm.name }}</p>
                          <p class="bgm-meta">{{ bgmMeta }}</p>
                        </div>
                        <button class="icon-btn icon-btn-sm" type="button" title="替换背景音乐" aria-label="替换背景音乐" @click="pickBgm">
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                            <path d="M4 8h13l-3-3" />
                            <path d="M20 16H7l3 3" />
                          </svg>
                        </button>
                        <button class="icon-btn icon-btn-sm" type="button" title="移除背景音乐" aria-label="移除背景音乐" @click="clearBgm(false)">
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg>
                        </button>
                        <div class="bgm-track" aria-hidden="true"><span :style="{ width: bgmProgress + '%' }"></span></div>
                      </div>
                    </div>
                    <p class="hint">最多 1 首，作为音频轨参与合成。</p>
                  </div>
                </section>
              </div>
            </aside>

            <section class="panel stage-panel" aria-labelledby="previewTitle">
              <div class="panel-head stage-head">
                <div class="stage-head-main">
                  <div class="stage-title-row">
                    <h2 id="previewTitle">视频预览</h2>
                    <span class="chip chip-live"><span class="chip-dot" aria-hidden="true"></span>本地预览</span>
                  </div>
                  <p class="panel-sub">{{ stageSub }}</p>
                </div>
                <div class="head-actions">
                  <button class="btn btn-ghost btn-sm" type="button" data-url-trigger @click.stop="openUrlPopover">链接添加</button>
                  <button class="btn btn-secondary btn-sm" type="button" @click="pickFiles">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
                    添加素材
                  </button>
                </div>
              </div>

              <div class="stage-wrap">
                <div
                  class="stage-box"
                  :class="{ 'is-dragover': dragOver }"
                  @dragenter.prevent="dragOver = true"
                  @dragover.prevent="dragOver = true"
                  @dragleave="handleStageDragLeave"
                  @drop.prevent="handleStageDrop"
                  @click="handleStageClick"
                >
                  <div class="stage-frame" :class="{ 'is-empty': !hasVisual }" :style="{ aspectRatio: `${settings.width} / ${settings.height}` }">
                    <div v-if="!hasVisual" class="stage-empty">
                      <span class="empty-icon" aria-hidden="true">
                        <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round">
                          <rect x="2.5" y="4" width="19" height="16" rx="2.5" />
                          <path d="M7 4v16M17 4v16M2.5 9h4.5M2.5 15h4.5M17 9h4.5M17 15h4.5" />
                          <path d="m10.6 9.6 4.2 2.4-4.2 2.4V9.6Z" fill="currentColor" stroke="none" />
                        </svg>
                      </span>
                      <p class="empty-title">{{ materials.length ? '已添加音频素材' : '拖入素材，开始合成' }}</p>
                      <p class="empty-sub">{{ materials.length ? '画面将由场景、转场与智能特效自动生成' : '视频、图片、音频按列表顺序参与生成' }}</p>
                      <div v-if="!materials.length" class="empty-actions">
                        <button class="btn btn-on-dark" type="button" @click.stop="pickFiles">选择文件</button>
                        <button class="btn btn-on-dark-ghost" type="button" data-url-trigger @click.stop="openUrlPopover">链接添加</button>
                      </div>
                      <p v-if="!materials.length" class="empty-meta">MP4 / MOV / AVI / MKV · JPG / PNG · MP3 / WAV</p>
                    </div>

                    <video
                      v-if="firstVideo"
                      ref="previewVideo"
                      class="stage-media"
                      :src="firstVideo.url"
                      playsinline
                      muted
                      loop
                      @play="isPreviewPlaying = true"
                      @pause="isPreviewPlaying = false"
                      @loadedmetadata="onPreviewMetadata"
                    ></video>
                    <img v-else-if="firstImage" class="stage-media" :src="firstImage.url" alt="素材预览" />

                    <span v-if="phase === 'done'" class="stage-badge">
                      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4 12.5 5 5L20 6.5" /></svg>
                      预览已生成
                    </span>

                    <button
                      v-if="firstVideo && phase !== 'rendering'"
                      class="play-toggle"
                      :class="{ 'is-playing': isPreviewPlaying }"
                      type="button"
                      :aria-label="isPreviewPlaying ? '暂停预览' : '播放预览'"
                      @click.stop="togglePreview"
                    >
                      <svg v-if="!isPreviewPlaying" width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8.5 5.5v13l10-6.5-10-6.5Z" /></svg>
                      <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="7" y="5" width="3.6" height="14" rx="1.2" /><rect x="13.4" y="5" width="3.6" height="14" rx="1.2" /></svg>
                    </button>

                    <div v-if="phase === 'rendering'" class="stage-progress" aria-live="polite">
                      <div class="progress-top">
                        <span class="progress-stage">{{ progressLabel }}</span>
                        <span class="progress-pct"><span>{{ Math.round(progress) }}</span><i>%</i></span>
                      </div>
                      <div class="progress-track"><span :style="{ width: progress + '%' }"></span></div>
                      <p class="progress-note">本地预览渲染，不会上传素材</p>
                    </div>
                  </div>
                </div>

                <div class="strip-block">
                  <div class="strip-head">
                    <span>{{ stripCounts }}</span>
                    <span class="strip-duration" :class="{ 'is-warn': totalSeconds > 180 }">{{ stripDuration }}</span>
                  </div>
                  <div class="strip" aria-label="已添加素材">
                    <div v-for="material in materials" :key="material.id" class="mat">
                      <div class="mat-thumb" :class="material.type">
                        <img v-if="material.type === 'image'" :src="material.url" alt="" />
                        <svg v-else-if="material.type === 'video'" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                          <rect x="2.5" y="5" width="14" height="14" rx="2.5" />
                          <path d="m16.5 10 5-3v10l-5-3" />
                        </svg>
                        <svg v-else width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true">
                          <path d="M4 10v4M8 7v10M12 4v16M16 8v8M20 11v2" />
                        </svg>
                      </div>
                      <div class="mat-info">
                        <p class="mat-name" :title="material.name">{{ material.name }}</p>
                        <p class="mat-meta">
                          <span class="type-dot" :class="material.type"></span>
                          {{ materialMeta(material) }}
                        </p>
                      </div>
                      <button class="mat-remove" type="button" :aria-label="'移除 ' + material.name" @click.stop="removeMaterial(material.id)">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg>
                      </button>
                    </div>

                    <div v-if="bgm" class="mat mat-bgm">
                      <div class="mat-thumb audio">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true">
                          <path d="M4 10v4M8 7v10M12 4v16M16 8v8M20 11v2" />
                        </svg>
                      </div>
                      <div class="mat-info">
                        <p class="mat-name" :title="bgm.name">{{ bgm.name }}</p>
                        <p class="mat-meta">背景音乐{{ bgm.duration ? ' · ' + formatClock(bgm.duration) : '' }}{{ formatSize(bgm.size) }}</p>
                      </div>
                      <button class="mat-remove" type="button" aria-label="移除背景音乐" @click.stop="clearBgm(false)">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg>
                      </button>
                    </div>

                    <button class="add-tile" type="button" aria-label="添加素材" @click.stop="pickFiles">
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
                      <span>添加</span>
                    </button>
                  </div>
                </div>
              </div>

              <div class="stage-foot">
                <div class="foot-summary">{{ footSummary }}</div>
                <div class="foot-actions">
                  <button class="btn btn-secondary" type="button" @click="recordsOpen = true">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <circle cx="12" cy="12" r="8.5" />
                      <path d="M12 7.5V12l3 1.8" />
                    </svg>
                    <span>生成记录</span>
                    <span v-if="records.length" class="count-badge">{{ records.length }}</span>
                  </button>
                  <button class="btn btn-secondary" type="button" :disabled="phase === 'rendering'" @click="openPayload">请求参数</button>
                  <button v-if="phase === 'rendering'" class="btn btn-secondary" type="button" @click="cancelGenerate">取消生成</button>
                  <button v-else class="btn btn-primary" type="button" @click="startGenerate">{{ generateLabel }}</button>
                </div>
              </div>

              <div v-if="urlOpen" ref="urlPopover" class="popover">
                <div class="popover-head">
                  <h3>链接添加素材</h3>
                  <button class="icon-btn icon-btn-sm" type="button" aria-label="关闭链接添加" @click="closeUrlPopover">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg>
                  </button>
                </div>
                <form class="popover-form" @submit.prevent="handleUrlSubmit">
                  <label class="pop-label" for="urlType">素材类型</label>
                  <div class="select-wrap">
                    <select id="urlType" v-model="urlForm.type">
                      <option value="video">视频</option>
                      <option value="image">图片</option>
                      <option value="audio">音频</option>
                    </select>
                    <svg class="select-arrow" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
                  </div>
                  <label class="pop-label" for="urlInput">文件地址</label>
                  <input id="urlInput" v-model="urlForm.url" class="text-input" type="url" placeholder="https://…/video.mp4" autocomplete="off" required />
                  <label class="pop-label" for="urlName">文件名称 <span class="pop-optional">选填</span></label>
                  <input id="urlName" v-model="urlForm.name" class="text-input" type="text" placeholder="1-video1.mp4" autocomplete="off" />
                  <p class="hint">链接需可公开访问，地址中不能包含中文字符。</p>
                  <div class="popover-actions">
                    <button class="btn btn-secondary btn-sm" type="button" @click="closeUrlPopover">取消</button>
                    <button class="btn btn-primary btn-sm" type="submit">添加</button>
                  </div>
                </form>
              </div>
            </section>
          </main>

          <div v-if="recordsOpen" class="scrim" @click="recordsOpen = false"></div>
          <aside class="drawer" :class="{ 'is-open': recordsOpen }" :aria-hidden="recordsOpen ? 'false' : 'true'">
            <div class="drawer-head">
              <div>
                <h2>生成记录</h2>
                <p class="panel-sub">保存在本机浏览器，最多保留 30 条</p>
              </div>
              <button class="icon-btn" type="button" aria-label="关闭生成记录" @click="recordsOpen = false">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg>
              </button>
            </div>
            <div class="drawer-body">
              <div v-if="!records.length" class="drawer-empty">
                <p>暂无生成记录</p>
                <p class="hint">完成一次生成后会保存在这里。</p>
              </div>
              <div v-for="record in records" v-else :key="record.ts" class="rec">
                <div class="rec-top">
                  <span class="rec-time">{{ formatDate(record.ts) }}</span>
                  <span class="rec-size">{{ record.size }}</span>
                </div>
                <p class="rec-detail">
                  {{ record.scene }} · {{ record.duration }} · {{ record.count }} 段素材 · {{ record.transition }}
                  <template v-if="record.bgm"> · 配乐 {{ record.bgm }}</template>
                </p>
              </div>
            </div>
            <div class="drawer-foot">
              <button class="btn btn-secondary btn-sm" type="button" @click="clearRecords">清空记录</button>
            </div>
          </aside>

          <template v-if="payloadOpen">
            <div class="modal-scrim" @click="payloadOpen = false"></div>
            <div class="modal" role="dialog" aria-modal="true" aria-labelledby="payloadTitle">
              <div class="modal-head">
                <div>
                  <h2 id="payloadTitle">GenerateVideo 请求参数</h2>
                  <p class="panel-sub">本地素材需先上传至 OSS，FileUrl 以占位符表示。</p>
                </div>
                <button class="icon-btn" type="button" aria-label="关闭请求参数" @click="payloadOpen = false">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg>
                </button>
              </div>
              <pre class="payload-code">{{ payloadText }}</pre>
              <div class="modal-foot">
                <button class="btn btn-secondary btn-sm" type="button" @click="copyPayload">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <rect x="9" y="9" width="11" height="11" rx="2.3" />
                    <path d="M15 5.5A2.5 2.5 0 0 0 12.5 3H6.5A2.5 2.5 0 0 0 4 5.5v6A2.5 2.5 0 0 0 6.5 14" />
                  </svg>
                  复制参数
                </button>
                <button class="btn btn-primary btn-sm" type="button" @click="payloadOpen = false">知道了</button>
              </div>
            </div>
          </template>

          <div class="toast" :class="{ 'is-visible': toastVisible }" role="status" aria-live="polite">{{ toastMessage }}</div>
          <input ref="fileInput" type="file" accept="video/*,image/*,audio/*" multiple hidden @change="handleFileInput" />
          <input ref="bgmInput" type="file" accept="audio/*" hidden @change="handleBgmInput" />
          <audio
            ref="bgmAudio"
            :src="bgm ? bgm.url : undefined"
            preload="metadata"
            hidden
            @play="isBgmPlaying = true"
            @pause="isBgmPlaying = false"
            @loadedmetadata="onBgmMetadata"
            @timeupdate="onBgmTimeUpdate"
            @ended="onBgmEnded"
          ></audio>
        </div>
      </a-layout-content>
    </a-layout>
  </a-layout>
</template>

<script>
import { computed, ref, reactive, watch, nextTick, onMounted, onUnmounted } from 'vue';
import { useStore } from 'vuex';
// 网络请求工具引用
import axios from "axios";
import * as TOOL from '@/assets/JS_Model/tool';
import * as utils from '@/assets/JS_Model/public_model';

// 组件引用=====开始
import menu_left from '@/components/layout/menu_left.vue'
import menu_head from "@/components/layout/menu_head.vue";
import nav_pagination from "@/components/nav_pagination.vue";

const PARAM_KEY = 'jl_video_params_v1';
const RECORD_KEY = 'jl_video_records_v1';
const LIMITS = { video: 5, image: 40, audio: 1 };
const TYPE_LABEL = { video: '视频', image: '图片', audio: '音频' };
const SCENE_LABEL = { costume: '服饰场景', general: '通用场景', keeporder: '按素材顺序' };
const STYLE_LABEL = { slow: '舒缓', normal: '自然', fast: '动感' };
const TRANSITION_LABEL = {
  '': '随机转场',
  basic: '无转场',
  slow: '舒缓',
  fast: '动感',
  normal: '自然',
  ink: '水墨',
  glitch: '机械故障',
  shift: '切换',
  mosaic: '马赛克',
  shutter: '百叶窗',
  zoom: '缩放',
  mask: '遮罩',
  brush: '笔刷',
  wind: '风舞',
  smog: '烟雾'
};
const DEFAULT_SETTINGS = {
  scene: 'costume',
  preset: '750x750',
  width: 750,
  height: 750,
  style: 'normal',
  duration: 6,
  transition: '',
  smart: true,
  puzzle: false
};
const PRESETS = [
  { value: '750x750', label: '750×750', width: 750, height: 750 },
  { value: '640x640', label: '640×640', width: 640, height: 640 }
];
const STEPS = [
  [0, '解析素材与元数据'],
  [22, '生成分镜脚本'],
  [48, '合成转场与特效'],
  [74, '渲染输出'],
  [94, '准备预览']
];

function clampInt(value, min, max, fallback) {
  const number = Math.round(Number(value));
  if (!Number.isFinite(number)) return fallback;
  return Math.min(max, Math.max(min, number));
}

function readStoredParams() {
  try {
    const saved = JSON.parse(localStorage.getItem(PARAM_KEY) || 'null');
    if (!saved || typeof saved !== 'object') return {};
    return {
      scene: SCENE_LABEL[saved.scene] ? saved.scene : DEFAULT_SETTINGS.scene,
      width: clampInt(saved.width, 32, 2160, DEFAULT_SETTINGS.width),
      height: clampInt(saved.height, 32, 2160, DEFAULT_SETTINGS.height),
      style: STYLE_LABEL[saved.style] ? saved.style : DEFAULT_SETTINGS.style,
      duration: clampInt(saved.duration, 6, 9, DEFAULT_SETTINGS.duration),
      transition: typeof saved.transition === 'string' && TRANSITION_LABEL[saved.transition] !== undefined
        ? saved.transition
        : DEFAULT_SETTINGS.transition,
      smart: typeof saved.smart === 'boolean' ? saved.smart : DEFAULT_SETTINGS.smart,
      puzzle: typeof saved.puzzle === 'boolean' ? saved.puzzle : DEFAULT_SETTINGS.puzzle
    };
  } catch (error) {
    return {};
  }
}

function readStoredRecords() {
  try {
    const records = JSON.parse(localStorage.getItem(RECORD_KEY) || '[]');
    return Array.isArray(records) ? records : [];
  } catch (error) {
    return [];
  }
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
  setup() {
    const store = useStore();// 共享数据

    const PAGEDATA = reactive({
      title: '主图视频',
      menudata: {
        key: '122',
        openKeys: 'PicEdit'
      }
    });

    const settings = reactive({ ...DEFAULT_SETTINGS, ...readStoredParams() });
    const materials = ref([]);
    const bgm = ref(null);
    const phase = ref('idle');
    const progress = ref(0);
    const records = ref(readStoredRecords());
    const recordsOpen = ref(false);
    const payloadOpen = ref(false);
    const payloadText = ref('');
    const urlOpen = ref(false);
    const dragOver = ref(false);
    const bgmDragOver = ref(false);
    const isPreviewPlaying = ref(false);
    const isBgmPlaying = ref(false);
    const bgmProgress = ref(0);
    const toastVisible = ref(false);
    const toastMessage = ref('');
    const fileInput = ref(null);
    const bgmInput = ref(null);
    const previewVideo = ref(null);
    const bgmAudio = ref(null);
    const urlPopover = ref(null);
    const urlForm = reactive({ type: 'video', url: '', name: '' });

    const sceneOptions = [
      { value: 'costume', label: '服饰场景' },
      { value: 'general', label: '通用场景' },
      { value: 'keeporder', label: '按素材顺序' }
    ];
    const styleOptions = [
      { value: 'slow', label: '舒缓' },
      { value: 'normal', label: '自然' },
      { value: 'fast', label: '动感' }
    ];
    const transitions = Object.keys(TRANSITION_LABEL).map((value) => ({
      value,
      label: value === '' ? '随机（跟随节奏）' : TRANSITION_LABEL[value]
    }));

    let generateTimer = null;
    let toastTimer = null;
    let toastHideTimer = null;
    let sequence = 0;

    const firstVideo = computed(() => materials.value.find((item) => item.type === 'video') || null);
    const firstImage = computed(() => materials.value.find((item) => item.type === 'image') || null);
    const hasVisual = computed(() => Boolean(firstVideo.value || firstImage.value));
    const totalSeconds = computed(() => materials.value
      .filter((item) => item.type === 'video')
      .reduce((sum, item) => sum + (item.duration || 0), 0));
    const durationFill = computed(() => `${((settings.duration - 6) / 3) * 100}%`);
    const stripCounts = computed(() => `视频 ${countType('video')}/5 · 图片 ${countType('image')}/40 · 音频 ${usedCount('audio')}/1`);
    const stripDuration = computed(() => `总时长 ${formatClock(totalSeconds.value)} / 3:00`);
    const stageSub = computed(() => `${settings.width} × ${settings.height} · ${settings.duration} 秒`);
    const footSummary = computed(() => `${materials.value.length} 段素材 · ${settings.width} × ${settings.height} · ${settings.duration} 秒`);
    const generateLabel = computed(() => phase.value === 'done' ? '重新生成' : '生成视频');
    const progressLabel = computed(() => {
      let label = STEPS[0][1];
      STEPS.forEach((step) => {
        if (progress.value >= step[0]) label = step[1];
      });
      return label;
    });
    const bgmMeta = computed(() => {
      if (!bgm.value) return '';
      const parts = ['音频'];
      if (bgm.value.duration) parts.push(formatClock(bgm.value.duration));
      return parts.join(' · ') + formatSize(bgm.value.size);
    });

    function countType(type) {
      return materials.value.filter((item) => item.type === type).length;
    }

    function usedCount(type) {
      return countType(type) + (type === 'audio' && bgm.value ? 1 : 0);
    }

    function createId() {
      sequence += 1;
      return `m${Date.now().toString(36)}${sequence}`;
    }

    function saveParams() {
      try {
        localStorage.setItem(PARAM_KEY, JSON.stringify({
          scene: settings.scene,
          width: settings.width,
          height: settings.height,
          style: settings.style,
          duration: settings.duration,
          transition: settings.transition,
          smart: settings.smart,
          puzzle: settings.puzzle
        }));
      } catch (error) {
        // 浏览器存储不可用时忽略
      }
    }

    function saveRecords() {
      try {
        localStorage.setItem(RECORD_KEY, JSON.stringify(records.value.slice(0, 30)));
      } catch (error) {
        // 浏览器存储不可用时忽略
      }
    }

    function invalidate() {
      if (phase.value === 'done') phase.value = 'idle';
    }

    function setScene(value) {
      settings.scene = value;
    }

    function setPreset(preset) {
      settings.preset = preset.value;
      settings.width = preset.width;
      settings.height = preset.height;
    }

    function resetParams() {
      Object.assign(settings, DEFAULT_SETTINGS);
      showToast('已恢复默认参数');
    }

    function formatClock(seconds) {
      const total = Math.max(0, Math.round(seconds || 0));
      const minutes = Math.floor(total / 60);
      const remain = total % 60;
      return `${minutes}:${remain < 10 ? '0' + remain : remain}`;
    }

    function formatSize(bytes) {
      if (!bytes) return '';
      if (bytes >= 1024 * 1024 * 1024) return ` · ${(bytes / 1024 / 1024 / 1024).toFixed(1)} GB`;
      if (bytes >= 1024 * 1024) return ` · ${(bytes / 1024 / 1024).toFixed(1)} MB`;
      return ` · ${Math.max(1, Math.round(bytes / 1024))} KB`;
    }

    function formatDate(timestamp) {
      const date = new Date(timestamp);
      const pad = (number) => number < 10 ? `0${number}` : String(number);
      return `${date.getMonth() + 1}月${date.getDate()}日 ${pad(date.getHours())}:${pad(date.getMinutes())}`;
    }

    function materialMeta(material) {
      const parts = [`${TYPE_LABEL[material.type]}${material.local ? ' · 本地' : ' · 链接'}`];
      if (material.type === 'video' && material.duration) parts.push(formatClock(material.duration));
      return parts.join(' · ') + formatSize(material.size);
    }

    function showToast(message) {
      toastMessage.value = message;
      toastVisible.value = true;
      window.clearTimeout(toastTimer);
      window.clearTimeout(toastHideTimer);
      toastTimer = window.setTimeout(() => {
        toastVisible.value = false;
        toastHideTimer = window.setTimeout(() => {
          toastMessage.value = '';
        }, 220);
      }, 2400);
    }

    function detectType(file) {
      const mime = (file.type || '').toLowerCase();
      if (mime.indexOf('video/') === 0) return 'video';
      if (mime.indexOf('image/') === 0) return 'image';
      if (mime.indexOf('audio/') === 0) return 'audio';
      const extension = String(file.name || '').split('.').pop().toLowerCase();
      if (['mp4', 'mov', 'avi', 'mkv'].indexOf(extension) !== -1) return 'video';
      if (['jpg', 'jpeg', 'png'].indexOf(extension) !== -1) return 'image';
      if (['mp3', 'wav', 'm4a', 'aac', 'ogg'].indexOf(extension) !== -1) return 'audio';
      return '';
    }

    function probeDuration(material) {
      const probe = document.createElement('video');
      probe.preload = 'metadata';
      probe.onloadedmetadata = () => {
        const current = materials.value.find((item) => item.id === material.id);
        if (current && Number.isFinite(probe.duration)) current.duration = probe.duration;
        probe.removeAttribute('src');
        probe.load();
      };
      probe.src = material.url;
    }

    function addFiles(fileList) {
      const files = Array.from(fileList || []);
      let added = 0;
      let skipped = 0;
      let bgmBlocked = 0;

      files.forEach((file) => {
        const type = detectType(file);
        if (type === 'audio' && bgm.value) {
          bgmBlocked += 1;
          return;
        }
        if (!type || usedCount(type) >= LIMITS[type] || (type === 'video' && file.size > 1024 * 1024 * 1024)) {
          skipped += 1;
          return;
        }
        const material = {
          id: createId(),
          type,
          name: file.name,
          url: URL.createObjectURL(file),
          size: file.size,
          local: true,
          duration: 0
        };
        materials.value.push(material);
        added += 1;
        if (type === 'video') probeDuration(material);
      });

      if (added > 0) {
        invalidate();
        showToast(`已添加 ${added} 个素材`);
      }
      if (skipped > 0) showToast(`有 ${skipped} 个文件超出数量限制或格式不支持`);
      if (bgmBlocked > 0) showToast('背景音乐已占用音频轨，请先移除背景音乐');
      if (added === 0 && skipped === 0 && bgmBlocked === 0) showToast('未选择任何文件');
    }

    function pickFiles() {
      if (phase.value === 'rendering') return;
      fileInput.value?.click();
    }

    function handleFileInput(event) {
      addFiles(event.target.files);
      event.target.value = '';
    }

    function removeMaterial(id) {
      const index = materials.value.findIndex((item) => item.id === id);
      if (index === -1) return;
      const [material] = materials.value.splice(index, 1);
      if (material.local && material.url) URL.revokeObjectURL(material.url);
      invalidate();
    }

    function addLinkedMaterial(type, url, name) {
      if (type === 'audio' && bgm.value) {
        showToast('背景音乐已占用音频轨，请先移除背景音乐');
        return false;
      }
      if (usedCount(type) >= LIMITS[type]) {
        showToast(`该类型素材已达上限（最多 ${LIMITS[type]} 个）`);
        return false;
      }
      materials.value.push({
        id: createId(),
        type,
        name,
        url,
        size: 0,
        local: false,
        duration: 0
      });
      invalidate();
      showToast('已添加链接素材');
      return true;
    }

    function openUrlPopover() {
      urlOpen.value = true;
    }

    function closeUrlPopover() {
      urlOpen.value = false;
    }

    function handleUrlSubmit() {
      const url = urlForm.url.trim();
      if (!/^https?:\/\/\S+$/i.test(url)) {
        showToast('请输入以 http(s) 开头的有效链接');
        return;
      }
      if (/[\u4e00-\u9fa5]/.test(url)) {
        showToast('链接地址中不能包含中文字符');
        return;
      }
      let name = urlForm.name.trim();
      if (!name) {
        const segment = url.split('?')[0].split('#')[0].split('/').filter(Boolean).pop() || '素材';
        try {
          name = decodeURIComponent(segment);
        } catch (error) {
          name = segment;
        }
      }
      if (addLinkedMaterial(urlForm.type, url, name)) {
        urlForm.url = '';
        urlForm.name = '';
        closeUrlPopover();
      }
    }

    function pickBgm() {
      bgmInput.value?.click();
    }

    function handleBgmInput(event) {
      setBgm(event.target.files?.[0]);
      event.target.value = '';
    }

    function setBgm(file) {
      if (!file) return;
      if (detectType(file) !== 'audio') {
        showToast('请选择音频文件（MP3 / WAV / M4A）');
        return;
      }
      if (file.size > 1024 * 1024 * 1024) {
        showToast('音频文件不能超过 1 GB');
        return;
      }
      if (countType('audio') > 0) {
        showToast('素材列表已有音频，请先移除后再上传背景音乐');
        return;
      }
      clearBgm(true);
      bgm.value = {
        id: createId(),
        name: file.name,
        size: file.size,
        url: URL.createObjectURL(file),
        duration: 0
      };
      bgmProgress.value = 0;
      invalidate();
      nextTick(() => bgmAudio.value?.load());
      showToast('已添加背景音乐');
    }

    function clearBgm(silent) {
      const audio = bgmAudio.value;
      if (audio) {
        audio.pause();
        audio.removeAttribute('src');
        audio.load();
      }
      if (bgm.value?.url) URL.revokeObjectURL(bgm.value.url);
      bgm.value = null;
      isBgmPlaying.value = false;
      bgmProgress.value = 0;
      if (!silent) {
        invalidate();
        showToast('已移除背景音乐');
      }
    }

    function handleBgmDrop(event) {
      bgmDragOver.value = false;
      const file = event.dataTransfer?.files?.[0];
      if (file) setBgm(file);
    }

    function toggleBgmPlay() {
      const audio = bgmAudio.value;
      if (!audio || !bgm.value) return;
      if (audio.paused) {
        audio.play().catch(() => showToast('无法播放该音频'));
      } else {
        audio.pause();
      }
    }

    function onBgmMetadata() {
      const audio = bgmAudio.value;
      if (bgm.value && audio && Number.isFinite(audio.duration)) {
        bgm.value.duration = audio.duration;
      }
    }

    function onBgmTimeUpdate() {
      const audio = bgmAudio.value;
      if (!audio) return;
      const total = Number(audio.duration) || bgm.value?.duration || 0;
      bgmProgress.value = total > 0 ? Math.min(100, (audio.currentTime / total) * 100) : 0;
    }

    function onBgmEnded() {
      isBgmPlaying.value = false;
      bgmProgress.value = 0;
    }

    function handleStageDragLeave(event) {
      if (event.target === event.currentTarget) dragOver.value = false;
    }

    function handleStageDrop(event) {
      dragOver.value = false;
      if (event.dataTransfer?.files?.length) addFiles(event.dataTransfer.files);
    }

    function handleStageClick(event) {
      if (event.target.closest('button')) return;
      if (phase.value === 'rendering') return;
      if (!materials.value.length) pickFiles();
    }

    function togglePreview() {
      const video = previewVideo.value;
      if (!video) return;
      if (video.paused) video.play().catch(() => {});
      else video.pause();
    }

    function onPreviewMetadata() {
      const material = firstVideo.value;
      const video = previewVideo.value;
      if (material && video && Number.isFinite(video.duration) && !material.duration) {
        material.duration = video.duration;
      }
    }

    function startGenerate() {
      if (phase.value === 'rendering') return;
      if (!materials.value.length) {
        showToast(bgm.value ? '已设置背景音乐，还需添加视频或图片素材' : '请先添加至少 1 个素材');
        return;
      }
      closeUrlPopover();
      if (bgmAudio.value && !bgmAudio.value.paused) bgmAudio.value.pause();
      phase.value = 'rendering';
      progress.value = 0;
      const startedAt = performance.now();
      const total = 4600;
      generateTimer = window.setInterval(() => {
        progress.value = Math.min(100, ((performance.now() - startedAt) / total) * 100);
        if (progress.value >= 100) finishGenerate();
      }, 70);
    }

    function finishGenerate() {
      window.clearInterval(generateTimer);
      generateTimer = null;
      phase.value = 'done';
      progress.value = 100;
      addRecord();
      showToast('预览渲染完成，可在「请求参数」查看调用参数');
    }

    function cancelGenerate() {
      window.clearInterval(generateTimer);
      generateTimer = null;
      phase.value = 'idle';
      progress.value = 0;
      showToast('已取消本次生成');
    }

    function buildPayload() {
      const payload = {
        Action: 'GenerateVideo',
        Scene: settings.scene,
        Width: settings.width,
        Height: settings.height,
        Style: settings.style,
        Duration: settings.duration
      };
      if (settings.transition) payload.TransitionStyle = settings.transition;
      payload.SmartEffect = settings.smart;
      payload.PuzzleEffect = settings.puzzle;
      const files = materials.value.slice();
      if (bgm.value) {
        files.push({ type: 'audio', name: bgm.value.name, local: true, url: bgm.value.url });
      }
      files.forEach((material, index) => {
        const key = `FileList.${index + 1}`;
        payload[`${key}.Type`] = material.type;
        payload[`${key}.FileUrl`] = material.local ? '<需上传至 OSS>' : material.url;
        payload[`${key}.FileName`] = material.name;
      });
      return JSON.stringify(payload, null, 2);
    }

    function openPayload() {
      payloadText.value = buildPayload();
      payloadOpen.value = true;
    }

    async function copyPayload() {
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(payloadText.value);
        } else {
          const area = document.createElement('textarea');
          area.value = payloadText.value;
          area.style.position = 'fixed';
          area.style.opacity = '0';
          document.body.appendChild(area);
          area.select();
          document.execCommand('copy');
          area.remove();
        }
        showToast('请求参数已复制');
      } catch (error) {
        showToast('复制失败，请手动选择文本复制');
      }
    }

    function addRecord() {
      records.value.unshift({
        ts: Date.now(),
        scene: SCENE_LABEL[settings.scene],
        size: `${settings.width}×${settings.height}`,
        duration: `${settings.duration} 秒`,
        count: materials.value.length,
        transition: TRANSITION_LABEL[settings.transition] || '随机转场',
        bgm: bgm.value ? bgm.value.name : ''
      });
      records.value = records.value.slice(0, 30);
      saveRecords();
    }

    function clearRecords() {
      try {
        localStorage.removeItem(RECORD_KEY);
      } catch (error) {
        // 浏览器存储不可用时忽略
      }
      records.value = [];
      showToast('已清空生成记录');
    }

    function handleKeydown(event) {
      if (event.key !== 'Escape') return;
      if (payloadOpen.value) {
        payloadOpen.value = false;
        return;
      }
      if (recordsOpen.value) {
        recordsOpen.value = false;
        return;
      }
      if (urlOpen.value) closeUrlPopover();
    }

    function handleDocumentClick(event) {
      if (!urlOpen.value) return;
      const target = event.target;
      if (urlPopover.value?.contains(target)) return;
      if (target instanceof Element && target.closest('[data-url-trigger]')) return;
      closeUrlPopover();
    }

    function preventDocumentDrop(event) {
      const target = event.target;
      if (!(target instanceof Element) || !target.closest('.stage-box, .bgm')) {
        event.preventDefault();
      }
    }

    watch(settings, () => {
      invalidate();
      saveParams();
    }, { deep: true });

    onMounted(() => {
      document.addEventListener('keydown', handleKeydown);
      document.addEventListener('click', handleDocumentClick);
      document.addEventListener('dragover', preventDocumentDrop);
      document.addEventListener('drop', preventDocumentDrop);
    });

    onUnmounted(() => {
      document.removeEventListener('keydown', handleKeydown);
      document.removeEventListener('click', handleDocumentClick);
      document.removeEventListener('dragover', preventDocumentDrop);
      document.removeEventListener('drop', preventDocumentDrop);
      window.clearInterval(generateTimer);
      window.clearTimeout(toastTimer);
      window.clearTimeout(toastHideTimer);
      materials.value.forEach((material) => {
        if (material.local && material.url) URL.revokeObjectURL(material.url);
      });
      if (bgm.value?.url) URL.revokeObjectURL(bgm.value.url);
    });

    return {
      PAGEDATA,
      store,
      settings,
      materials,
      bgm,
      phase,
      progress,
      records,
      recordsOpen,
      payloadOpen,
      payloadText,
      urlOpen,
      dragOver,
      bgmDragOver,
      isPreviewPlaying,
      isBgmPlaying,
      bgmProgress,
      toastVisible,
      toastMessage,
      fileInput,
      bgmInput,
      previewVideo,
      bgmAudio,
      urlPopover,
      urlForm,
      sceneOptions,
      styleOptions,
      transitions,
      presets: PRESETS,
      firstVideo,
      firstImage,
      hasVisual,
      totalSeconds,
      durationFill,
      stripCounts,
      stripDuration,
      stageSub,
      footSummary,
      generateLabel,
      progressLabel,
      bgmMeta,
      countType,
      setScene,
      setPreset,
      resetParams,
      formatClock,
      formatSize,
      formatDate,
      materialMeta,
      addFiles,
      pickFiles,
      handleFileInput,
      removeMaterial,
      openUrlPopover,
      closeUrlPopover,
      handleUrlSubmit,
      pickBgm,
      handleBgmInput,
      clearBgm,
      handleBgmDrop,
      toggleBgmPlay,
      onBgmMetadata,
      onBgmTimeUpdate,
      onBgmEnded,
      handleStageDragLeave,
      handleStageDrop,
      handleStageClick,
      togglePreview,
      onPreviewMetadata,
      startGenerate,
      cancelGenerate,
      openPayload,
      copyPayload,
      clearRecords
    };
  }
}
</script>

<style scoped>
.mainimage-layout {
  height: 100vh;
  width: 100vw;
  background: #fff;
}

.workspace-layout {
  flex: 1 1 auto;
  min-height: 0;
}

.mainimage-content {
  display: flex;
  height: 100%;
  min-height: 0;
  margin: 0 !important;
  padding: 0 !important;
  overflow: hidden;
  background: #fff;
}

.video-workbench {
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
  --motion-fast: 150ms;
  --motion-base: 200ms;
  --ease-standard: cubic-bezier(0.2, 0, 0, 1);

  width: 100%;
  height: 100%;
  min-height: 0;
  overflow: hidden;
  background: var(--bg);
  color: var(--fg);
  font-family: var(--font-body);
  font-size: 14px;
  line-height: 1.5;
  -webkit-font-smoothing: antialiased;
  text-rendering: optimizeLegibility;
}

.video-workbench,
.video-workbench *,
.video-workbench *::before,
.video-workbench *::after {
  box-sizing: border-box;
}

.video-workbench h1,
.video-workbench h2,
.video-workbench h3,
.video-workbench p {
  margin: 0;
}

.video-workbench button,
.video-workbench input,
.video-workbench select {
  font: inherit;
  color: inherit;
}

.video-workbench button {
  cursor: pointer;
  background: none;
  border: 0;
  padding: 0;
}

.video-workbench :focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}

.video-workbench.is-rendering .params .panel-body,
.video-workbench.is-rendering .head-actions,
.video-workbench.is-rendering .strip {
  opacity: 0.55;
  pointer-events: none;
}

.workspace {
  display: grid;
  grid-template-columns: clamp(340px, 26vw, 430px) minmax(0, 1fr);
  gap: 0;
  width: 100%;
  height: 100%;
  min-height: 0;
  overflow: hidden;
  background: var(--bg);
}

.panel {
  min-width: 0;
  background: var(--surface);
}

.panel-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding: 15px 20px 14px;
  border-bottom: 1px solid var(--border);
}

.panel-head h1,
.panel-head h2 {
  font-family: var(--font-display);
  font-size: 15px;
  line-height: 1.3;
  font-weight: 600;
  letter-spacing: var(--tracking-display);
}

.panel-sub {
  margin-top: 3px;
  font-size: 11.5px;
  color: var(--muted);
  line-height: 1.45;
}

.params {
  display: flex;
  flex-direction: column;
  min-height: 0;
  border-right: 1px solid var(--border);
}

.params .panel-body {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  scrollbar-width: thin;
  scrollbar-color: var(--border) transparent;
}

.params .panel-body::-webkit-scrollbar {
  width: 6px;
}

.params .panel-body::-webkit-scrollbar-thumb {
  background: var(--border);
  border-radius: 3px;
}

.group {
  padding: 16px 20px 18px;
  border-bottom: 1px solid var(--border-soft);
}

.group:last-child {
  border-bottom: 0;
  padding-bottom: 22px;
}

.group-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14px;
}

.group-head h2 {
  font-family: var(--font-display);
  font-size: 11.5px;
  font-weight: 600;
  letter-spacing: 0.07em;
  color: var(--muted);
}

.group-head span {
  font-family: var(--font-mono);
  font-size: 10.5px;
  color: var(--muted);
  opacity: 0.65;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.field + .field {
  margin-top: 16px;
}

.field-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.field-label {
  font-size: 12.5px;
  font-weight: 500;
  color: var(--fg);
  line-height: 1.4;
}

.hint {
  font-size: 11.5px;
  line-height: 1.5;
  color: var(--muted);
}

.value-out {
  font-family: var(--font-mono);
  font-size: 11.5px;
  color: var(--muted);
  font-variant-numeric: tabular-nums;
}

.seg {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: 1fr;
  gap: 2px;
  padding: 2px;
  background: color-mix(in oklab, var(--bg), var(--fg) 4%);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
}

.seg button {
  height: 27px;
  overflow: hidden;
  border-radius: 6px;
  color: var(--muted);
  font-size: 12px;
  font-weight: 500;
  text-overflow: ellipsis;
  white-space: nowrap;
  transition: color var(--motion-fast), background var(--motion-fast), box-shadow var(--motion-fast);
}

.seg button:hover {
  color: var(--fg);
}

.seg button[aria-checked="true"] {
  background: var(--surface);
  color: var(--fg);
  box-shadow: 0 0 0 1px var(--border), 0 1px 2px color-mix(in oklab, var(--fg), transparent 94%);
}

.chips {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 6px;
}

.chip-opt {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 4px;
  height: 31px;
  padding: 0 9px;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: var(--surface);
  color: var(--muted);
  font-family: var(--font-mono);
  font-size: 11px;
  font-variant-numeric: tabular-nums;
  transition: border-color var(--motion-fast), color var(--motion-fast), background var(--motion-fast);
}

.chip-opt:hover {
  border-color: color-mix(in oklab, var(--border), var(--fg) 22%);
  color: var(--fg);
}

.chip-opt .ratio {
  font-size: 10px;
  opacity: 0.7;
}

.chip-opt[aria-pressed="true"] {
  color: var(--fg);
  border-color: var(--fg);
  background: color-mix(in oklab, var(--bg), var(--fg) 3%);
  box-shadow: inset 0 0 0 1px var(--fg);
}

.select-wrap {
  position: relative;
}

.select-wrap select {
  width: 100%;
  height: 34px;
  padding: 0 30px 0 10px;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: var(--surface);
  font-size: 12.5px;
  outline: none;
  cursor: pointer;
  appearance: none;
  transition: border-color var(--motion-fast);
}

.select-wrap select:hover {
  border-color: color-mix(in oklab, var(--border), var(--fg) 18%);
}

.select-wrap select:focus {
  border-color: var(--accent);
  box-shadow: 0 0 0 3px color-mix(in oklab, var(--accent), transparent 86%);
}

.select-arrow {
  position: absolute;
  right: 9px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--muted);
  pointer-events: none;
}

.text-input {
  width: 100%;
  height: 34px;
  padding: 0 10px;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: var(--surface);
  font-size: 12.5px;
  outline: none;
  transition: border-color var(--motion-fast), box-shadow var(--motion-fast);
}

.text-input:hover {
  border-color: color-mix(in oklab, var(--border), var(--fg) 18%);
}

.text-input:focus {
  border-color: var(--accent);
  box-shadow: 0 0 0 3px color-mix(in oklab, var(--accent), transparent 86%);
}

.video-workbench input[type="range"] {
  width: 100%;
  height: 18px;
  background: transparent;
  cursor: pointer;
  appearance: none;
}

.video-workbench input[type="range"]::-webkit-slider-runnable-track {
  height: 3px;
  border-radius: 2px;
  background: linear-gradient(to right, var(--fg) var(--fill, 45%), var(--border) var(--fill, 45%));
}

.video-workbench input[type="range"]::-webkit-slider-thumb {
  width: 14px;
  height: 14px;
  margin-top: -5.5px;
  border-radius: 50%;
  border: 2px solid var(--fg);
  background: var(--surface);
  box-shadow: 0 1px 3px color-mix(in oklab, var(--fg), transparent 82%);
  appearance: none;
}

.video-workbench input[type="range"]::-moz-range-track {
  height: 3px;
  border-radius: 2px;
  background: var(--border);
}

.video-workbench input[type="range"]::-moz-range-progress {
  height: 3px;
  border-radius: 2px;
  background: var(--fg);
}

.video-workbench input[type="range"]::-moz-range-thumb {
  width: 11px;
  height: 11px;
  border-radius: 50%;
  border: 2px solid var(--fg);
  background: var(--surface);
  box-shadow: 0 1px 3px color-mix(in oklab, var(--fg), transparent 82%);
}

.range-scale {
  display: flex;
  justify-content: space-between;
  font-family: var(--font-mono);
  font-size: 10px;
  color: var(--muted);
}

.switch-list {
  margin-top: 16px;
  border-top: 1px solid var(--border-soft);
}

.switch-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 14px;
  padding: 11px 0;
}

.switch-title {
  font-size: 12.5px;
  font-weight: 500;
  line-height: 1.4;
}

.switch-desc {
  margin-top: 2px;
  font-size: 11px;
  color: var(--muted);
  line-height: 1.45;
}

.switch {
  position: relative;
  flex: 0 0 auto;
  width: 34px;
  height: 20px;
  margin-top: 1px;
  border-radius: var(--radius-pill);
  background: color-mix(in oklab, var(--border), var(--fg) 10%);
  transition: background var(--motion-fast) var(--ease-standard);
}

.switch::after {
  content: "";
  position: absolute;
  top: 2px;
  left: 2px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: var(--surface);
  box-shadow: 0 1px 2px color-mix(in oklab, var(--fg), transparent 80%);
  transition: transform var(--motion-fast) var(--ease-standard);
}

.switch[aria-checked="true"] {
  background: var(--fg);
}

.switch[aria-checked="true"]::after {
  transform: translateX(14px);
}

.bgm {
  border: 1px dashed var(--border);
  border-radius: var(--radius-sm);
  background: color-mix(in oklab, var(--bg), var(--surface) 30%);
  transition: border-color var(--motion-fast), background var(--motion-fast);
}

.bgm.is-dragover {
  border-color: var(--accent);
  background: color-mix(in oklab, var(--accent), transparent 95%);
}

.bgm.is-filled {
  border-style: solid;
  background: var(--surface);
}

.bgm-empty {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 10px 10px 10px 11px;
  border-radius: var(--radius-sm);
  text-align: left;
  transition: background var(--motion-fast);
}

.bgm-empty:hover {
  background: color-mix(in oklab, var(--bg), var(--fg) 3%);
}

.bgm-icon {
  display: grid;
  place-items: center;
  flex: 0 0 auto;
  width: 30px;
  height: 30px;
  border: 1px solid var(--border);
  border-radius: 6px;
  background: var(--surface);
  color: var(--muted);
}

.bgm-copy {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 1px;
  min-width: 0;
}

.bgm-title {
  font-size: 12px;
  font-weight: 500;
  line-height: 1.35;
  color: var(--fg);
}

.bgm-desc {
  font-size: 10.5px;
  line-height: 1.4;
  color: var(--muted);
}

.bgm-upload {
  display: inline-flex;
  align-items: center;
  flex: 0 0 auto;
  height: 26px;
  padding: 0 10px;
  border: 1px solid var(--border);
  border-radius: 6px;
  background: var(--surface);
  color: var(--fg);
  font-size: 11.5px;
  font-weight: 500;
  transition: border-color var(--motion-fast);
}

.bgm-empty:hover .bgm-upload {
  border-color: color-mix(in oklab, var(--border), var(--fg) 25%);
}

.bgm-filled {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto auto;
  align-items: center;
  gap: 9px;
  padding: 9px 8px 8px 9px;
}

.bgm-play {
  display: grid;
  place-items: center;
  flex: 0 0 auto;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: var(--fg);
  color: var(--accent-on);
  transition: transform var(--motion-fast) var(--ease-standard), background var(--motion-fast);
}

.bgm-play:hover {
  transform: scale(1.05);
}

.bgm-name {
  overflow: hidden;
  color: var(--fg);
  font-size: 12px;
  font-weight: 500;
  line-height: 1.35;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.bgm-meta {
  margin-top: 1px;
  color: var(--muted);
  font-size: 10.5px;
  font-variant-numeric: tabular-nums;
}

.bgm-track {
  grid-column: 1 / -1;
  height: 2px;
  margin: 3px 2px 1px;
  overflow: hidden;
  border-radius: 1px;
  background: var(--border);
}

.bgm-track span {
  display: block;
  height: 100%;
  background: var(--fg);
  transition: width 90ms linear;
}

.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 34px;
  padding: 0 14px;
  border-radius: var(--radius-sm);
  font-size: 12.5px;
  font-weight: 500;
  white-space: nowrap;
  transition: background var(--motion-fast), border-color var(--motion-fast), color var(--motion-fast), box-shadow var(--motion-fast);
}

.btn-sm {
  height: 30px;
  padding: 0 11px;
  gap: 5px;
  font-size: 12px;
}

.btn-primary {
  background: var(--accent);
  color: var(--accent-on);
}

.btn-primary:hover {
  background: var(--accent-hover);
}

.btn-primary:active {
  background: var(--accent-active);
}

.btn-secondary {
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--fg);
}

.btn-secondary:hover {
  border-color: color-mix(in oklab, var(--border), var(--fg) 22%);
  background: color-mix(in oklab, var(--surface), var(--bg) 60%);
}

.btn-ghost {
  color: var(--muted);
}

.btn-ghost:hover {
  color: var(--fg);
  background: color-mix(in oklab, var(--bg), var(--fg) 4%);
}

.btn-on-dark {
  background: var(--accent-on);
  color: var(--fg);
}

.btn-on-dark:hover {
  background: color-mix(in oklab, var(--accent-on), var(--fg) 8%);
}

.btn-on-dark-ghost {
  border: 1px solid color-mix(in oklab, var(--accent-on), transparent 72%);
  color: var(--accent-on);
}

.btn-on-dark-ghost:hover {
  background: color-mix(in oklab, var(--accent-on), transparent 90%);
}

.btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.icon-btn {
  display: grid;
  place-items: center;
  flex: 0 0 auto;
  width: 28px;
  height: 28px;
  border-radius: var(--radius-sm);
  color: var(--muted);
  transition: color var(--motion-fast), background var(--motion-fast);
}

.icon-btn:hover {
  color: var(--fg);
  background: color-mix(in oklab, var(--bg), var(--fg) 6%);
}

.icon-btn-sm {
  width: 22px;
  height: 22px;
}

.count-badge {
  min-width: 16px;
  height: 16px;
  padding: 0 4px;
  border-radius: var(--radius-pill);
  background: var(--fg);
  color: var(--accent-on);
  font-family: var(--font-mono);
  font-size: 9.5px;
  line-height: 16px;
  text-align: center;
}

.stage-panel {
  position: relative;
  display: flex;
  flex-direction: column;
  min-height: 0;
  background: var(--bg);
}

.stage-head {
  flex-shrink: 0;
  align-items: center;
}

.stage-head-main {
  min-width: 0;
}

.stage-title-row {
  display: flex;
  align-items: center;
  gap: 9px;
}

.head-actions {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  gap: 4px;
}

.chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 20px;
  padding: 0 7px;
  border: 1px solid var(--border);
  border-radius: 5px;
  background: color-mix(in oklab, var(--bg), var(--fg) 4%);
  color: var(--muted);
  font-size: 10.5px;
  font-weight: 500;
  letter-spacing: 0.01em;
}

.chip-dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--success);
}

.stage-wrap {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 14px;
  min-height: 0;
  padding: clamp(12px, 1.4vh, 18px) 20px 0;
}

.stage-box {
  display: grid;
  flex: 1;
  place-items: center;
  min-height: 0;
  container-type: size;
}

.stage-frame {
  position: relative;
  width: min(100%, 100cqh);
  max-height: 100%;
  overflow: hidden;
  border-radius: 10px;
  background: var(--fg);
  isolation: isolate;
  box-shadow: 0 1px 2px color-mix(in oklab, var(--fg), transparent 90%);
}

.stage-box.is-dragover .stage-frame {
  box-shadow: inset 0 0 0 2px color-mix(in oklab, var(--accent-on), transparent 30%);
}

.stage-frame.is-empty::after {
  content: "";
  position: absolute;
  inset: 12px;
  z-index: 1;
  border: 1px dashed color-mix(in oklab, var(--accent-on), transparent 82%);
  border-radius: 6px;
  pointer-events: none;
}

.stage-empty {
  position: absolute;
  inset: 0;
  z-index: 2;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 28px;
  color: var(--accent-on);
  text-align: center;
}

.empty-icon {
  margin-bottom: 12px;
  color: color-mix(in oklab, var(--accent-on), transparent 32%);
}

.empty-title {
  font-size: 13.5px;
  font-weight: 500;
  letter-spacing: 0.01em;
}

.empty-sub {
  margin-top: 5px;
  color: color-mix(in oklab, var(--accent-on), transparent 42%);
  font-size: 11.5px;
}

.empty-actions {
  display: flex;
  gap: 8px;
  margin-top: 16px;
}

.empty-actions .btn {
  height: 32px;
  font-size: 12px;
}

.empty-meta {
  margin-top: 14px;
  color: color-mix(in oklab, var(--accent-on), transparent 58%);
  font-family: var(--font-mono);
  font-size: 9.5px;
  letter-spacing: 0.06em;
}

.stage-media {
  position: absolute;
  inset: 0;
  z-index: 1;
  width: 100%;
  height: 100%;
  object-fit: contain;
  background: var(--fg);
}

.stage-badge {
  position: absolute;
  top: 12px;
  left: 12px;
  z-index: 3;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 22px;
  padding: 0 8px;
  border: 1px solid color-mix(in oklab, var(--success), transparent 55%);
  border-radius: 5px;
  background: color-mix(in oklab, var(--success), transparent 82%);
  color: color-mix(in oklab, var(--success), var(--accent-on) 28%);
  font-size: 10.5px;
  font-weight: 500;
  backdrop-filter: blur(4px);
}

.play-toggle {
  position: absolute;
  top: 50%;
  left: 50%;
  z-index: 3;
  display: grid;
  place-items: center;
  width: 46px;
  height: 46px;
  border-radius: 50%;
  background: color-mix(in oklab, var(--accent-on), transparent 14%);
  color: var(--fg);
  box-shadow: 0 2px 10px color-mix(in oklab, var(--fg), transparent 65%);
  transform: translate(-50%, -50%);
  backdrop-filter: blur(6px);
  transition: opacity var(--motion-base), transform var(--motion-base);
}

.play-toggle:hover {
  transform: translate(-50%, -50%) scale(1.04);
}

.play-toggle.is-playing {
  opacity: 0;
}

.stage-frame:hover .play-toggle.is-playing {
  opacity: 1;
}

.stage-progress {
  position: absolute;
  inset: 0;
  z-index: 4;
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  padding: 20px 22px 22px;
  background: color-mix(in oklab, var(--fg), transparent 6%);
  color: var(--accent-on);
  backdrop-filter: blur(5px);
}

.progress-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.progress-stage {
  color: color-mix(in oklab, var(--accent-on), transparent 35%);
  font-family: var(--font-mono);
  font-size: 10.5px;
  letter-spacing: 0.06em;
}

.progress-pct {
  font-family: var(--font-mono);
  font-size: 34px;
  line-height: 1;
  letter-spacing: -0.02em;
  font-variant-numeric: tabular-nums;
}

.progress-pct i {
  margin-left: 2px;
  font-size: 13px;
  font-style: normal;
  opacity: 0.5;
}

.progress-track {
  height: 3px;
  margin-top: auto;
  overflow: hidden;
  border-radius: 2px;
  background: color-mix(in oklab, var(--accent-on), transparent 84%);
}

.progress-track span {
  display: block;
  height: 100%;
  background: var(--accent);
  transition: width 90ms linear;
}

.progress-note {
  margin-top: 9px;
  color: color-mix(in oklab, var(--accent-on), transparent 55%);
  font-size: 10.5px;
}

.strip-block {
  flex: 0 0 auto;
}

.strip-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 7px;
  color: var(--muted);
  font-size: 11px;
}

.strip-duration {
  font-family: var(--font-mono);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.strip-duration.is-warn {
  color: var(--danger);
}

.strip {
  display: flex;
  gap: 8px;
  overflow-x: auto;
  padding: 0 0 12px;
  overscroll-behavior-x: contain;
  scrollbar-width: thin;
  scrollbar-color: var(--border) transparent;
}

.strip::-webkit-scrollbar {
  height: 5px;
}

.strip::-webkit-scrollbar-thumb {
  border-radius: 3px;
  background: var(--border);
}

.mat {
  display: flex;
  flex: 0 0 206px;
  align-items: center;
  gap: 9px;
  min-width: 0;
  padding: 7px 7px 7px 8px;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: var(--surface);
}

.mat-thumb {
  position: relative;
  display: grid;
  place-items: center;
  flex: 0 0 auto;
  width: 50px;
  height: 38px;
  overflow: hidden;
  border-radius: 5px;
  background: color-mix(in oklab, var(--bg), var(--fg) 5%);
  color: var(--muted);
}

.mat-thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.mat-bgm {
  background: color-mix(in oklab, var(--bg), var(--surface) 40%);
}

.mat-info {
  flex: 1;
  min-width: 0;
}

.mat-name {
  overflow: hidden;
  font-size: 11.5px;
  font-weight: 500;
  line-height: 1.35;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.mat-meta {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-top: 2px;
  overflow: hidden;
  color: var(--muted);
  font-size: 10px;
  white-space: nowrap;
}

.type-dot {
  flex: 0 0 auto;
  width: 5px;
  height: 5px;
  border-radius: 50%;
}

.type-dot.video,
.mat-thumb.video {
  color: var(--accent);
}

.type-dot.image,
.mat-thumb.image {
  color: var(--muted);
}

.type-dot.audio,
.mat-thumb.audio {
  color: var(--success);
}

.type-dot.video {
  background: var(--accent);
}

.type-dot.image {
  background: var(--muted);
}

.type-dot.audio {
  background: var(--success);
}

.mat-remove {
  display: grid;
  place-items: center;
  flex: 0 0 auto;
  width: 22px;
  height: 22px;
  border-radius: 5px;
  color: var(--muted);
  opacity: 0;
  transition: opacity var(--motion-fast), color var(--motion-fast), background var(--motion-fast);
}

.mat:hover .mat-remove,
.mat-remove:focus-visible {
  opacity: 1;
}

.mat-remove:hover {
  color: var(--danger);
  background: color-mix(in oklab, var(--danger), transparent 92%);
}

.add-tile {
  display: flex;
  flex: 0 0 66px;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;
  min-height: 54px;
  border: 1px dashed var(--border);
  border-radius: var(--radius-sm);
  color: var(--muted);
  font-size: 10px;
  transition: color var(--motion-fast), border-color var(--motion-fast), background var(--motion-fast);
}

.add-tile:hover {
  border-color: color-mix(in oklab, var(--border), var(--fg) 30%);
  background: color-mix(in oklab, var(--bg), var(--fg) 2%);
  color: var(--fg);
}

.stage-foot {
  position: sticky;
  bottom: 0;
  z-index: 6;
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding: 12px 20px;
  border-top: 1px solid var(--border);
  background: var(--surface);
}

.foot-summary {
  min-width: 0;
  overflow: hidden;
  color: var(--muted);
  font-size: 11.5px;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}

.foot-actions {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  gap: 8px;
}

.popover {
  position: absolute;
  top: 66px;
  right: 16px;
  z-index: 20;
  width: 312px;
  padding: 14px;
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  background: var(--surface);
  box-shadow: var(--elev-raised);
}

.popover-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.popover-head h3 {
  font-size: 12.5px;
  font-weight: 600;
}

.popover-form {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.pop-label {
  margin-top: 4px;
  color: var(--muted);
  font-size: 11px;
}

.pop-optional {
  opacity: 0.7;
}

.popover-form .hint {
  margin-top: 2px;
}

.popover-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 10px;
}

.scrim {
  position: fixed;
  inset: 0;
  z-index: 50;
  background: color-mix(in oklab, var(--fg), transparent 62%);
  backdrop-filter: blur(1.5px);
}

.drawer {
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  z-index: 60;
  display: flex;
  flex-direction: column;
  width: min(380px, 94vw);
  border-left: 1px solid var(--border);
  background: var(--surface);
  box-shadow: -8px 0 24px color-mix(in oklab, var(--fg), transparent 92%);
  transform: translateX(102%);
  transition: transform var(--motion-base) var(--ease-standard);
}

.drawer.is-open {
  transform: translateX(0);
}

.drawer-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding: 18px 18px 14px;
  border-bottom: 1px solid var(--border);
}

.drawer-head h2 {
  font-size: 14px;
  font-weight: 600;
  letter-spacing: var(--tracking-display);
}

.drawer-body {
  flex: 1;
  overflow-y: auto;
  padding: 6px 18px 18px;
}

.drawer-foot {
  padding: 12px 18px;
  border-top: 1px solid var(--border);
}

.rec {
  padding: 13px 0;
  border-bottom: 1px solid var(--border-soft);
}

.rec:last-child {
  border-bottom: 0;
}

.rec-top {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px;
}

.rec-time {
  color: var(--fg);
  font-family: var(--font-mono);
  font-size: 11px;
  font-variant-numeric: tabular-nums;
}

.rec-size {
  color: var(--muted);
  font-family: var(--font-mono);
  font-size: 10.5px;
}

.rec-detail {
  margin-top: 4px;
  color: var(--muted);
  font-size: 11px;
  line-height: 1.5;
}

.drawer-empty {
  padding: 48px 8px;
  text-align: center;
}

.drawer-empty p:first-child {
  font-size: 12.5px;
  font-weight: 500;
}

.drawer-empty .hint {
  margin-top: 5px;
}

.modal-scrim {
  position: fixed;
  inset: 0;
  z-index: 70;
  display: grid;
  place-items: center;
  padding: 20px;
  background: color-mix(in oklab, var(--fg), transparent 58%);
}

.modal {
  position: fixed;
  top: 50%;
  left: 50%;
  z-index: 71;
  display: flex;
  flex-direction: column;
  width: min(560px, 94vw);
  max-height: 86vh;
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  background: var(--surface);
  box-shadow: 0 16px 48px color-mix(in oklab, var(--fg), transparent 82%);
  transform: translate(-50%, -50%);
}

.modal-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding: 16px 18px 13px;
  border-bottom: 1px solid var(--border);
}

.modal-head h2 {
  font-size: 13.5px;
  font-weight: 600;
}

.payload-code {
  max-height: 48vh;
  margin: 0;
  padding: 16px 18px;
  overflow: auto;
  background: var(--bg);
  color: var(--fg-2);
  font-family: var(--font-mono);
  font-size: 11.5px;
  line-height: 1.65;
  tab-size: 2;
  white-space: pre-wrap;
  word-break: break-word;
}

.modal-foot {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding: 12px 18px;
  border-top: 1px solid var(--border);
}

.toast {
  position: fixed;
  bottom: 24px;
  left: 50%;
  z-index: 90;
  max-width: min(420px, 92vw);
  padding: 9px 14px;
  border-radius: var(--radius-sm);
  background: var(--fg);
  color: var(--accent-on);
  box-shadow: 0 6px 20px color-mix(in oklab, var(--fg), transparent 82%);
  font-size: 12px;
  line-height: 1.4;
  opacity: 0;
  pointer-events: none;
  transform: translate(-50%, 8px);
  transition: opacity var(--motion-base) var(--ease-standard), transform var(--motion-base) var(--ease-standard);
}

.toast.is-visible {
  opacity: 1;
  transform: translate(-50%, 0);
}

@media (max-width: 1180px) {
  .workspace {
    grid-template-columns: clamp(320px, 30vw, 360px) minmax(0, 1fr);
  }

  .group {
    padding-left: 16px;
    padding-right: 16px;
  }

  .panel-head {
    padding-left: 16px;
    padding-right: 16px;
  }

  .stage-wrap {
    padding-left: 16px;
    padding-right: 16px;
  }

  .stage-foot {
    padding-left: 16px;
    padding-right: 16px;
  }
}

@media (max-width: 1000px) {
  .video-workbench {
    overflow-y: auto;
  }

  .workspace {
    display: flex;
    flex-direction: column;
    height: auto;
    min-height: 100%;
    padding: 12px 12px 0;
    gap: 12px;
    overflow: visible;
  }

  .panel {
    border: 1px solid var(--border);
    border-radius: var(--radius-md);
  }

  .stage-panel {
    order: 1;
    min-height: min(720px, calc(100vh - 100px));
  }

  .params {
    order: 2;
    margin-bottom: 12px;
    border-right: 1px solid var(--border);
  }

  .params .panel-body {
    overflow: visible;
  }

  .stage-box {
    min-height: min(46vh, 380px);
  }

  .stage-frame {
    width: min(100%, 440px);
  }

  .popover {
    position: fixed;
    top: auto;
    right: 12px;
    bottom: 80px;
    left: 12px;
    width: auto;
  }

  .toast {
    bottom: 86px;
  }
}

@media (max-width: 640px) {
  .workspace {
    padding: 10px 10px 0;
    gap: 10px;
  }

  .stage-head {
    align-items: flex-start;
    padding: 12px 14px;
  }

  .stage-head-main {
    min-width: 0;
  }

  .head-actions .btn-ghost {
    padding: 0 8px;
  }

  .stage-wrap {
    padding: 12px 12px 0;
  }

  .stage-empty {
    padding: 18px;
  }

  .empty-sub {
    max-width: 240px;
  }

  .empty-meta {
    display: none;
  }

  .strip-head {
    font-size: 10.5px;
  }

  .mat {
    flex-basis: 186px;
  }

  .stage-foot {
    padding: 9px 12px;
  }

  .foot-summary {
    max-width: 40%;
    font-size: 10.5px;
  }

  .foot-actions {
    gap: 6px;
  }

  .foot-actions .btn {
    height: 32px;
    padding: 0 11px;
    font-size: 12px;
  }

  .panel-head {
    padding-left: 14px;
    padding-right: 14px;
  }

  .group {
    padding-left: 14px;
    padding-right: 14px;
  }

  .popover {
    bottom: 76px;
  }
}

@media (max-width: 400px) {
  .stage-title-row .chip {
    display: none;
  }

  .foot-summary {
    display: none;
  }

  .stage-foot {
    justify-content: flex-end;
  }
}

@media (prefers-reduced-motion: reduce) {
  .video-workbench *,
  .video-workbench *::before,
  .video-workbench *::after {
    transition-duration: 1ms !important;
    animation-duration: 1ms !important;
  }
}
</style>
