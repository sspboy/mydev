# 项目说明

## 项目定位

- `mydev` 是“抖小二”电商运营管理后台，面向抖音店铺的商品、素材和日常运营管理。
- 前端采用 Vue 3、Vite 7、Vue Router、Vuex 和 Ant Design Vue。
- 项目主要使用 JavaScript；路由使用 TypeScript，页面组件主要使用 Vue 单文件组件。

## 常用命令

```sh
npm install
npm run dev       # 开发服务器，默认端口 8080
npm run build     # 生产构建
npm run preview   # 预览生产构建
```

- 包管理器使用 npm，依赖版本以 `package-lock.json` 为准。
- Vite 7 要求 Node.js `20.19+` 或 `22.12+`。
- 项目当前没有自动化测试命令。

## 核心目录

- `src/main.js`：应用入口，注册路由、Vuex、Ant Design、懒加载和全局指令。
- `src/App.vue`：根组件、中文语言配置和全局样式。
- `src/rute/index.ts`：路由定义，页面采用懒加载；`rute` 是现有目录名。
- `src/views/`：管理后台、抖店工具、素材、图片与视频处理等页面。
- `src/components/`：页面业务组件，重点包括商品编辑、批量修改和素材管理。
- `src/assets/JS_Model/public_model.js`：接口地址、请求封装、权限跳转和菜单数据处理。
- `src/staore/`：Vuex 状态管理；`staore` 是现有目录名。
- `vite.config.js`：路径别名、开发服务器和 `/api` 代理配置。
- `design-system/myapp/MASTER.md`：UI 唯一事实来源，颜色、字号、间距和组件规范以此为准。
- `src/assets/douyinshop/`：商品、批量修改、图片处理等页面级业务辅助模块。
- `src/components/layout/`：`menu_left.vue`（左侧菜单）和 `menu_head.vue`（顶部栏）。
- `.codex/skills/vue/`：新建视图技能，`scripts/create-view.mjs` 可基于模板生成页面。
- `dist/`：构建产物，已忽略，不要手改。

## 业务入口

- `/`：登录页，登录成功后进入 `/introduction`。
- `/introduction`：登录后的主布局，组合顶部栏、动态左侧菜单和内容区。
- 左侧菜单由 `/api/admin/user/message` 返回的数据动态生成，保存于 Vuex。
- 主要模块包括商品管理、素材中心、批量任务、定时任务、图片处理、视频处理、组织权限和后台管理。
- 前端接口统一使用相对路径 `api/...`；开发时由 Vite 将 `/api` 代理到后端。

## 开发约定

- 使用 `@` 引用 `src`，使用 `@components` 引用 `src/components`。
- 页面路由统一放在 `src/rute/index.ts`，并设置 `meta.title`。
- 业务接口优先统一维护在 `src/assets/JS_Model/public_model.js`，不要在页面中重复定义接口前缀。
- 页面以 Ant Design Vue 为主要 UI 组件库，全局基础字号为 12px。
- 权限异常会跳转到 `/pleaselogin`、`/403`、`/404` 或 `/500`，修改鉴权逻辑时需同步检查路由和状态管理。
- 保留现有目录命名及引用，不要仅因拼写问题重命名 `rute`、`staore` 等目录。
- 新增文本文件使用 UTF-8 编码；新增 Markdown 使用 LF 换行。
- 现有源码存在 LF 与 CRLF 混用，编辑时应保持原文件换行风格，不要进行无关的全仓库格式化。

## 当前注意事项

- 直接使用 Node.js 18 运行 Vite 7 会报版本不兼容，开发前需切换 Node.js 版本。
- 若 `node_modules` 不完整，先按锁文件重新安装依赖。
- `/home` 对应的 `HomeView.vue` 使用了 `defineComponent` 但未导入，访问该页面前应修复。
- 开发代理目标因网络环境而异，切换环境时检查 `vite.config.js` 中 `/api` 的 `target`。

## 页面样式约定
- 颜色必须来自设计系统design-system\myapp\MASTER.md，不允许临时发明相近色。

## 路由与页面组织

- 路由统一在 `src/rute/index.ts` 注册，使用 `createWebHistory`；除 403/404/500/登录提示页外，页面组件均懒加载。
- 新增页面需同时处理：在 `src/views/` 对应业务目录建页面、在路由表添加记录并设置 `meta.title`、确认后端菜单/权限数据是否需要新增入口。左侧菜单由接口返回，不在前端硬编码。
- 现有 `name` 与 `path` 命名并不统一（如 `/douyinproductlist`、`/creatTask`）；新增路由沿用所在模块风格，不要为统一命名批量重命名。
- 业务页面通常自行组合布局：模板内引入 `menu_left` 和 `menu_head`，并传入 `PAGEDATA.menudata`；不要假设 `/introduction` 会统一嵌套所有页面。
- 鉴权异常跳转由接口响应触发：`/pleaselogin`、`/403`、`/404`、`/500`。修改请求封装时同步检查 `PublicModel` 与 `tool.js` 的响应拦截器。

## 主要路由速查

- 登录/首页：`/`、`/home`、`/introduction`
- 商品：`/douyinproductlist`、`/productupload`、`/sizetemplate`、`/feighttemplate`、`/inefficient`、`/login`（抖店授权）
- 素材：`/materiallist`、`/materialupload`、`/recyclebin`
- 批量与定时任务：`/creatTask`、`/operationlog`、`/editlog`、`/listinganddelisting`、`/clearNullSales`、`/clearNullTraffic`
- 图片与视频：`/removewatermark`、`/mainimage`、`/Whitebackgroundimage`、`/Sizeoptimization`、`/video`
- 诊断优化：`/quality`、`/lowcostdetection`、`/bugworddetection`
- 组织与后台：`/department`、`/team`、`/role`、`/brandinfo`、`/user`、`/menu`、`/fun`、`/version`、`/douyinorder`、`/shopinfo`
- 错误页：`/403`、`/500`、`/pleaselogin`，以及 `/:catchAll(.*)` 兜底 404

## 接口与请求

- 接口地址集中在 `src/assets/JS_Model/public_model.js` 的 `A_Patch`：`LoginAPI`、`AdminAPI`、`BasicsAPI`、`AppSrtoreAPI`。
- 地址统一使用相对路径 `api/...`；开发代理会把 `/api` 转发到后端并去掉该前缀，不要在页面写死后端域名。
- 页面中存在两种调用方式：直接 `axios.post/get`（存量页面常见）和 `TOOL` / `PublicModel.axios_post` 包装。新增接口优先沿用所在模块的现有写法，并把 URL 补进 `A_Patch`，不要在页面重复拼接前缀。
- `PublicModel.Verifypermiss` 依据响应字符串 `NOT Login power`、`Not admin`、`Not Root`、`Not Sub` 做前端跳转；`src/assets/JS_Model/tool.js` 的 axios 拦截器处理 `sub_code === 'NOT_Login_Power'` 等抖音授权错误。
- 商品、批量修改、图片处理等可复用逻辑放在 `src/assets/douyinshop/`，不要把大段业务逻辑堆在页面组件里。

## 状态管理

- `src/staore/index.js` 注册 `menu`（菜单与表格状态）和 `member`（用户信息）两个命名空间模块。
- 页面通过 `useStore()` 访问，调用形式为 `store.state.menu...`、`store.dispatch('menu/list')`；模块内均设置了 `namespaced: true`。
- `menu_state.js` 提供列表查询、详情、增删改的通用模式，可作为后台管理页参考；但其中部分字段是存量问题，改动前先确认。
- `vuex-persistedstate` 已安装但未在 store 中启用。需要持久化时先评估登录态和菜单加载流程，不要只加插件就上线。

## 页面实现约定

- 存量页面普遍使用 Options API：`export default defineComponent({ ... setup() { ... } })`，弹窗/子组件用 `defineAsyncComponent` 懒加载；仓库目前没有 `<script setup>`。改动时跟随当前文件的写法，不要顺手整体迁移。
- UI 以 Ant Design Vue 4 为主（`a-table`、`a-form`、`a-modal` 等）。项目虽已安装 Arco 和 Tailwind，但不要为单个页面再引入新的第三方 UI 库。
- 全局基础字号为 12px，`App.vue` 已统一覆盖 AntDV 字号；优先复用 `font_size_12`、`font_size_14`、`font_size_16` 等现有类。
- 颜色、间距、圆角、表格和表单规范以 `design-system/myapp/MASTER.md` 为准。MASTER 中的 `<script setup>` + TypeScript 是目标规范，与存量 JS/Options API 冲突时，颜色和组件规范优先，代码写法跟随当前文件。
- 已全局注册 `v-expose` 曝光指令和 `vue3-lazyload`；图片列表优先使用懒加载，不要重复实现曝光逻辑。

## 已知问题与风险

- `src/views/HomeView.vue` 使用了 `defineComponent` 但未从 `vue` 导入，访问 `/home` 会报错。
- `src/staore/modules/menu_state.js` 的 `bacth_del` mutation 写入 `state.menu_message`，但当前 state 没有该字段。
- `vite.config.js` 的代理 `target` 按网络环境手工切换，改动前确认当前环境，不要把某个内网地址当作固定默认值提交。
- 项目没有 ESLint 配置文件和 `lint` 脚本（尽管 `design-system/myapp/MASTER.md` 提到 `npm run lint`），不要声称已通过 lint。
- `dist/` 是构建产物且已被忽略，不要手改；`node_modules/` 不完整时按 `package-lock.json` 重新安装。

## 修改前检查清单

1. 先用 `rg` 定位路由、页面、接口封装和同类页面，确认现有写法。
2. 新增页面或路由时补 `meta.title`，并确认菜单入口来自后端权限数据而非前端硬编码。
3. 改动请求逻辑时检查未登录、无权限跳转，以及 `tool.js` 中的响应拦截器。
4. 完成前运行 `npm run build`；项目没有自动化测试，构建通过是最低验证。
5. 只改动与本任务相关的文件；不要全仓库格式化，不要重命名 `rute`、`staore`，不要顺手修复无关问题。
