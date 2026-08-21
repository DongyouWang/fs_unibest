# 组件目录

`src/components/` 下的组件遵循 `fg-` 前缀命名（`pages.config.ts` 中 easycom 已注册 `^fg-(.*)`，目录存在后即可在任意页面直接使用，无需 import）。

## fg-page —— 统一页面布局容器

`fg-page` 统一处理页面常见的三种布局问题：

1. **横向安全距离**：默认 `padding` 开启，内容左右留出基础留白（`--page-px`，默认 32rpx）+ 曲面屏安全区（`--safe-area-left/right`）。
2. **顶部状态栏**：`top-type="safe"` 用于自定义导航页（`navigationStyle: 'custom'`），内容避开状态栏/灵动岛。
3. **底部 home indicator + tabbar 遮挡**：`bottom-space` 在页面底部预留 `tabbar 高(50px) + 底部安全区`，避免内容被 fixed 自定义 tabbar 遮挡。

### 用法

```vue
<!-- 默认导航 + tabbar 页（我的/关于等） -->
<fg-page bottom-space>
  <!-- 页面内容 -->
</fg-page>

<!-- 自定义导航（navigationStyle: 'custom'）+ tabbar 页（首页） -->
<fg-page class="bg-white" top-type="safe" bottom-space>
  <!-- 页面内容 -->
</fg-page>

<!-- 自定义导航且自带 wd-navbar（navbar 负责顶部安全区/占位，fg-page 只做横向留白） -->
<view>
  <wd-navbar :fixed="true" :placeholder="true" :safe-area-inset-top="true" title="标题" />
  <fg-page>
    <!-- 页面内容 -->
  </fg-page>
</view>

<!-- 全幅页面：不要横向留白时 padding 置为 false，按需用 pl-safe/pr-safe 只避开曲面边缘 -->
<fg-page :padding="false" class="pl-safe pr-safe">
  <!-- 通栏内容 -->
</fg-page>
```

### Props

| prop | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `padding` | `boolean` | `true` | 是否启用横向基础留白 + 左右安全区（`px-safe`） |
| `topType` | `'none' \| 'safe' \| 'nav'` | `'none'` | 顶部处理：`safe`=顶部安全区留白（自定义导航页）；`nav`=渲染 `wd-navbar`（配合 `navTitle`/`leftArrow`） |
| `bottomSpace` | `boolean` | `false` | 是否预留底部空间（tabbar 页面用） |
| `navTitle` | `string` | `''` | `topType='nav'` 时的标题 |
| `leftArrow` | `boolean` | `false` | `topType='nav'` 时是否显示返回箭头（点击派发 `click-left` 事件） |

## 安全区工具类约定（uno.config.ts + src/style/safe-area.scss）

所有 `*-safe` 工具类的取值统一来自 `src/style/safe-area.scss` 聚合后的 CSS 变量：

- `px-safe` —— 页面横向入口：`基础留白(--page-px) + 左右安全区`。**新增页面默认用它。**
- `pl-safe` / `pr-safe` —— 仅左右安全区（通栏图片/卡片边缘避开曲面时用）。
- `pt-safe` / `pb-safe` / `py-safe` / `p-safe` —— 仅各边安全区。

CSS 变量（可在 `:root,page` 或单页 `style` 上覆盖）：

| 变量 | 说明 |
| --- | --- |
| `--page-px` | 页面横向基础留白，默认 `32rpx`。单页覆盖：`<fg-page style="--page-px: 48rpx">`（H5 端建议用 rem/px，小程序用 rpx） |
| `--tabbar-height` | tabbar 高度，默认 `50px`，与 `src/components/fg-tabbar/fg-tabbar.vue` 保持一致 |
| `--safe-area-top/right/bottom/left` | 聚合后的安全区数值，默认由 `env()` 提供，App 端由 `--app-safe-*` 注入兜底 |

### 平台矩阵

| 平台 | 左右安全区来源 | 顶部安全区来源 |
| --- | --- | --- |
| H5（iOS） | `env(safe-area-inset-*)`（`index.html` 已带 `viewport-fit=cover`） | `env()` + `--status-bar-height`(=0) |
| H5（Android） | 无安全区 → 靠 `--page-px` 基础留白 | `--status-bar-height`(=0) |
| 微信小程序 | `env()`（曲面屏无 inset 时靠 `--page-px`） | `env()` + `--status-bar-height` |
| App | `App.vue onLaunch` 用 `safeAreaInsets` 注入 `--app-safe-*` | 同上 + `--status-bar-height` |

### 注意事项

- `topType='safe'` 与 `topType='nav'`（或自带 `wd-navbar` 的页面）**二选一**，同时用会顶部双重留白。
- 不要修改 `src/style/safe-area.scss` 中 `--safe-area-bottom` 的聚合来源（切勿把 uni-app 的 `--window-top/bottom` 混入，它们是导航栏/TabBar 高度而非安全区）。
- 改造现有页面时只需替换最外层容器，内层内容与样式保持不变。
