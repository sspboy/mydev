# MyApp 设计系统规范（Master）

> 本文件是项目 UI 的唯一事实来源（Single Source of Truth）。
> 任何页面开发前必须先读取本文件，禁止临时发明相近色、间距或组件样式。
> 页面级差异写入 `design-system/pages/<page>.md`，只记录与本文不同的规则。

## 0. 技术栈约束（硬性）
- Vue 3 + `<script setup>` + TypeScript
- 组件库：Ant Design Vue 4.x（复杂组件必须用现成组件，禁止手写）
- 样式：Tailwind CSS v4，禁止内联 style、禁止 `!important`、禁止任意值（如 `w-[137px]`）
- 分工：AntDV 负责表格/表单/弹窗/日期选择；Tailwind 负责布局、间距、文字、响应式
- 禁止新增第三方 UI 依赖

## 1. 设计基调
- 风格：极简主义 + 轻玻璃拟态（企业级 SaaS 后台）
- 关键词：克制、清晰、信息密度适中、可扫描
- 反模式（禁止）：糖果色、卡通圆角、双行大标题、无意义渐变、过度阴影

## 2. 颜色（Token 化，必须引用）
| Token | 值 | 用途 |
|---|---|---|
| --color-primary | #1677FF | 主操作、链接、选中态 |
| --color-primary-hover | #4096FF | hover |
| --color-success | #52C41A | 成功、正常状态 |
| --color-warning | #FAAD14 | 警告、待处理 |
| --color-error | #FF4D4F | 错误、危险操作 |
| --color-text | #1F1F1F | 主文本 |
| --color-text-secondary | #6B7280 | 次要文本、说明 |
| --color-border | #E5E7EB | 分割线、边框 |
| --color-bg | #F5F7FA | 页面底色 |
| --color-surface | #FFFFFF | 卡片/面板底色 |

规则：所有颜色必须来自上表；状态色仅用于状态语义，不得作装饰。

## 3. 字体
- 字体族：`-apple-system, "PingFang SC", "Microsoft YaHei", sans-serif`
- 字号阶梯（px）：12 / 14 / 16 / 20 / 24
- 字重：400（正文）/ 500（标签、表头）/ 600（标题）
- 行高：1.5（正文）/ 1.2（标题）
- 数字：表格金额列使用 `font-variant-numeric: tabular-nums`

## 4. 间距与布局
- 基准网格：4px。仅允许 4 / 8 / 12 / 16 / 24 / 32 / 48
- 页面内边距：`p-6`（移动端 `p-4`）
- 卡片间距：`gap-6`；卡片内边距：`p-6`
- 圆角：卡片 `rounded-xl`（12px），按钮/输入框 `rounded-lg`（8px），标签 `rounded-md`
- 阴影：仅用 `shadow-sm`；hover 态 `shadow-md`，禁止自定义阴影值
- 主容器：`max-w-[1440px] mx-auto`，禁止大屏无限拉伸

## 5. 组件规范
### 表格（a-table）
- 行高 48px；表头背景 `--color-bg`，字重 500
- 操作列固定右侧，文字按钮不超过 3 个，超出收入"更多"下拉
- 必须实现：loading 骨架、empty 空态（含引导文案）、error 重试态
- 分页置于底部右侧，默认 pageSize 20

### 筛选区
- 顶部独立卡片，字段间距 `gap-4`，超过 4 个字段折叠为"展开更多"
- 移动端（<768px）折叠为抽屉

### 表单
- 标签置于输入框上方（vertical），宽度 100%
- 校验错误就近提示，禁止仅用 message 弹窗
- 提交按钮右对齐，loading 时禁用

### 状态标签（a-tag）
- 仅用第 2 节语义色，禁止自定义色值

## 6. 响应式断点
- 375px：单列，筛选折叠，表格横向滚动或转卡片列表
- 768px：侧边栏收起为图标模式
- 1280px+：完整三栏布局

## 7. 交互与动效
- 过渡时长 200ms，缓动 `ease-out`
- 仅对 hover / 展开 / 弹窗做动效，禁止入场动画堆叠
- 所有可点击元素必须有 hover 与 active 反馈

## 8. 完成标准（Definition of Done）
- [ ] `npm run lint` 通过
- [ ] 375 / 768 / 1280 三档无错位、无横向滚动
- [ ] loading / empty / error 三态齐全
- [ ] 无硬编码色值、无任意值类名