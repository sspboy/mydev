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
