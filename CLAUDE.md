# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 项目概述

这是一个基于 unibest 模板的**微信小程序**应用（**仅发布微信小程序**）：uniapp + Vue3 + TypeScript + Vite5 + UnoCSS + wot-ui + z-paging，纯命令行开发，不使用 HBuilderX。请求层与 `fs_platform`（Vue3 后台管理前端）共享同一套后端接口契约。

## 常用命令

包管理器必须使用 **pnpm**（`preinstall` 强制 `only-allow pnpm`）。环境要求 node>=20。

```bash
pnpm i                        # 安装依赖
pnpm dev:mp                   # 开发微信小程序（产物在 dist/dev/mp-weixin，自动打开微信开发者工具）
pnpm dev:mp:test              # 开发（test 环境）
pnpm dev:mp:prod              # 开发（production 环境）
pnpm build:mp                 # 构建微信小程序（产物在 dist/build/mp-weixin）
pnpm build:mp:test            # 构建（test 环境）
pnpm build:mp:prod            # 构建（production 环境）
pnpm upload:mp                # 微信 CI 上传
pnpm lint                     # ESLint 检查
pnpm lint:fix                 # 自动修复
pnpm type-check               # vue-tsc 类型检查
pnpm test                     # 运行 vitest 测试
pnpm test:watch               # 测试监听模式
pnpm test src/xxx.test.ts     # 运行单个测试文件（把文件路径作为参数传入）
```

`--mode` 后缀（test/production）用于切换 `env/` 下的环境变量文件（`.env.test` / `.env.production`）。测试命令走 `scripts/run-vitest.mjs`（自带 vue 插件与 `@` 别名），不要直接用 `vitest`。

## 目录结构与约定

- `src/pages/` — 主包页面（首页/现货/收益/我的等），`src/subPages/` — 分包页面（如 `subPages/chat` 智能体聊天页）。新增页面放在各自目录。
- `src/api/` — API 函数（按模块拆分，如 `login.ts`、`tenant.ts`），类型定义放 `src/api/types/`。
- `src/http/` — 请求封装（核心是 `alova.ts`）。
- `src/store/` — Pinia store，自动持久化到 uni storage。
- `src/hooks/` — 组合式函数，会被 **自动导入**（无需手动 import）。
- `src/components/fg-tabbar/` — 单页面底部 tabbar（组件 + 配置，含凸出鼓包）；`src/pages/index/` — 单页面壳页。
- `src/layouts/` — 布局组件，`default.vue` 全局包裹页面（`vite-plugin-uni-layouts` 自动应用）。
- `src/utils/` — 通用工具函数。
- `src/uni_modules/` — 第三方组件（wot-ui 等），**不要修改**。
- `vite-plugins/`、`scripts/` — 自定义构建插件与 Node 脚本。

**别名**：`@` → `src`，`@img` → `src/static/images`。

**自动导入**（`unplugin-auto-import`）：vue API（`ref`、`computed`…）、uni-app API（`onLoad`、`uni.xxx`）以及 `src/hooks` 均自动导入，写代码时无需显式 import。

**平台**：项目已精简为仅微信小程序（MP-WEIXIN）专用，构建配置/依赖不再包含其他平台，**不要引入其他平台的分支代码**。

## 路由与页面（约定式）

路由由 `@uni-helper/vite-plugin-uni-pages` 扫描 Vue 页面并自动生成 `src/pages.json`。**`src/pages.json` 与 `src/manifest.json` 是被 gitignore 的生成文件**，`predev` 脚本（`scripts/create-base-files.js`）会兜底生成最小可运行版本。手动修改这两个文件不会生效（会被插件覆盖）。

- 页面配置写在 SFC 顶部的 `definePage` 宏里（标题、样式等）；首页标记 `type: 'home'`（全局唯一）。
- 新增/修改页面、分包或 tabbar 配置后，**必须重启 `pnpm dev:mp`**，`pages.json` 才会重新生成。
- 单页面壳页 `src/pages/index/index` 是唯一主页面，tab 内容在壳页内切换（不跳转页面）；其它独立页面用 `navigateTo`。
- 分包页面路由 = 分包 `root` + 页面 path（如 `/subPages/chat/index`），不能用 `switchTab`。

### 新增分包

需要**同时**配置两处：
1. `vite.config.ts` 的 `UniPages({ subPackages: [...] })`（扫描目录，必须位于 `src/pages` 之外）。
2. `pages.config.ts` 的 `subPackages: [{ root: 'xxx', pages: [] }]`。

分包之间、分包与主包之间不要跨包引用私有模块/组件；共享代码放 `src/components`、`src/utils`、`src/static`、`src/uni_modules` 等公共目录。

## HTTP 请求层（与 fs_platform 的契约）

统一使用 `src/http/alova.ts` 导出的 `http` 实例（底层走 `uni.request/uploadFile/downloadFile`）。与后端保持以下契约：

- **`code === 0` 表示业务成功**，`responded` 拦截器会直接返回 `responseData.data`；否则抛出 `HttpError`（类型见 `src/http/types.ts`）并弹出统一错误 toast。
- 鉴权通过 `Authorization: Bearer <accessToken>`；登录接口返回 `accessToken`、`refreshToken` 和绝对过期时间 `expiresTime`。
- token 过期前 5 分钟主动刷新；返回 401 时自动用 refreshToken 刷新并重放等待队列中的请求。这整套逻辑在 `src/http/alova.ts` 的 `createServerTokenAuthentication` 中，改请求层时不要破坏。
- GET 默认不缓存（`cacheFor: { GET: 0 }`），需要缓存在接口上显式配置。

### 新增 API 的写法

```ts
import { http } from '@/http/alova'

export function getUserInfo() {
  return http.Get<IUserInfoRes>('/system/auth/get-permission-info')
}
```

- 鉴权角色通过 `meta.authRole` 控制：`'visitor'`（免登录，如验证码）、`'login'`（登录接口）、`'refreshToken'`（刷新接口）；不写则默认需要登录。
- 不想让拦截器弹统一错误 toast 时加 `meta: { hideErrorToast: true }`，自行处理错误。
- 上传/下载用导出的 `upload()` / `download()` 辅助函数（`src/http/alova.ts` 底部）。

## TabBar

底部导航采用**单页面壳**方案（`src/pages/index/index.vue`），tab 内容在壳页内用 `v-show`/`v-if` 切换，不跳转页面 → 彻底零闪烁：
- tabbar 组件 `src/components/fg-tabbar/fg-tabbar.vue`（壳页内固定一份），中间鼓包按钮「小易」`navigateTo` 打开聊天页。
- 4 个 tab 内容组件在 `src/pages/home`、`src/pages/spot-market`、`src/pages/earning`、`src/pages/me` 目录下，已在 `vite.config.ts` 的 `UniPages.exclude` 排除、不生成路由。
- 聊天入口路径在 `src/components/fg-tabbar/config.ts`。

## 环境变量

环境变量目录是 **`env/`**（不是根目录 `.env`），通过 `vite.config.ts` 的 `envDir` 指定，按 mode 加载（`.env` / `.env.test` / `.env.production` 等）。常用变量见 `src/env.d.ts` 的 `ImportMetaEnv` 声明。

微信小程序按 `envVersion`（develop/trial/release）切换 baseURL，见 `src/utils/env.ts` 的 `getEnvBaseUrl()`。新增环境变量时同步更新 `src/env.d.ts` 的声明。

## 状态管理

Pinia + `pinia-plugin-persistedstate`，持久化存储走 `uni.setStorageSync`（见 `src/store/index.ts`，注意它调用了 `setActivePinia` 提前激活）。

- `src/store/token.ts` — 登录态与 token 生命周期（login/logout/refreshToken/shouldRefreshAccessToken），配合请求层自动刷新。
- `src/store/user.ts` — 用户信息。

登录拦截在 `src/router/interceptor.ts`（`uni.addInterceptor` 拦截 navigateTo/reLaunch/redirectTo/switchTab），`src/router/permission.ts` 是 Vue Router 的对应拦截。

## 测试

Vitest + jsdom，入口 `scripts/run-vitest.mjs`。测试环境通过 `src/test-setup.ts` 全局 mock `uni` 对象（`showToast`、`request`、storage 等），每个用例前重置 Pinia。测试中不注册持久化插件，只验证 store 逻辑。`src/uni_modules/**` 被排除在测试范围外。

## 提交规范

- 使用 Husky + lint-staged + commitlint（Conventional Commits）。提交信息格式如 `feat: xxx`、`fix: xxx`。
- 发布新包/版本走 changeset（`pnpm upload:changeset`）。

## 文档

各目录下有大量补充说明文档，遇到不确定的约定先读对应 README / `.md` 文件（如 `src/http/README.md`、`src/pages/README.md`、`src/router/README.md`、`src/components/README.md`）。`.cursor/rules/*.mdc` 中也包含代码规范（API 写法、Vue SFC 块顺序等），与本文件一致。
