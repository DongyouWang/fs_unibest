# 页面、主包与分包

本项目使用 `@uni-helper/vite-plugin-uni-pages` 扫描 Vue 页面并生成 `src/pages.json`。页面路由主要分为主包页面和分包页面。

`src/pages.json` 是生成文件，只用于检查最终配置，不要手动修改。新增页面或修改包配置后，需要重新启动对应平台的开发命令。

## 主包

主包页面位于 `src/pages`：

```text
src/pages/
├─ index/index.vue                 # 单页面壳页（唯一真实路由, type:home）
├─ home/home.vue                   # 首页内容（组件，不生成路由）
├─ spot-market/spot-market.vue     # 现货内容（组件）
├─ earning/earning.vue             # 收益内容（组件）
└─ me/me.vue                       # 我的内容（组件，含接口测试）
```

这些页面会生成到 `src/pages.json` 的顶层 `pages` 数组中：

```json
{
  "pages": [
    { "path": "pages/index/index" }
  ]
}
```

主包会在小程序启动时加载，以下页面应放在主包：

- 首页和启动时立即需要的页面。
- 所有 TabBar 页面。
- 多个分包都会使用的公共页面或必要资源。

页面通过 `definePage` 配置标题等信息：

```vue
<script setup lang="ts">
definePage({
  style: {
    navigationBarTitleText: '测试',
  },
})
</script>
```

只有一个页面可以配置为首页：

```ts
definePage({
  type: 'home',
})
```

普通主包页面使用 `navigateTo`：

```ts
uni.navigateTo({
  url: '/pages/test/index',
})
```

本项目底部导航采用**单页面壳**（`src/pages/index/index.vue`），tab 内容在壳页内切换（不跳转页面），菜单配置见 `src/components/fg-tabbar/fg-tabbar.vue` 的 `TABS` 数组。

「小易」入口是 `fg-tabbar` 中间的鼓包按钮，`navigateTo` 打开聊天页。

## 分包

分包是从主包中拆出的页面和代码集合。微信小程序启动时不会立即加载所有普通分包，进入分包页面时才加载对应内容，可以减小主包体积并缩短首次启动时间。

当前项目使用 `src/subPages` 作为分包：

```text
src/subPages/
└─ chat/index.vue       # 小易聊天页
```

它生成到 `src/pages.json` 的 `subPackages`：

```json
{
  "subPackages": [
    {
      "root": "subPages",
      "pages": [
        { "path": "chat/index" }
      ]
    }
  ]
}
```

分包页面的完整路由由 `root + path` 组成：

```text
root:       subPages
path:       chat/index
完整路由:  /subPages/chat/index
```

使用 `navigateTo` 打开分包页面：

```ts
uni.navigateTo({
  url: '/subPages/chat/index',
})
```

分包页面不能配置成 TabBar 页面。需要出现在底部 TabBar 的页面必须放入 `src/pages` 主包。

## 配置一个分包

本项目需要同时维护两个源配置，页面列表仍由插件自动扫描。

首先，在项目根目录的 `vite.config.ts` 中配置需要扫描的分包目录：

```ts
UniPages({
  // 分包目录必须位于 src/pages 之外
  subPackages: ['src/subPages'],
  dts: 'src/types/uni-pages.d.ts',
})
```

然后，在项目根目录的 `pages.config.ts` 中声明生成后的分包根路径：

```ts
export default defineUniPages({
  subPackages: [
    {
      root: 'subPages',
      pages: [],
    },
  ],
})
```

`pages: []` 保持为空即可，插件会根据 `src/pages-demo` 下各页面的 `definePage` 自动填充。

## 配置多个分包

可以配置多个分包。例如增加订单分包和报表分包：

```text
src/
├─ pages/                  # 主包
├─ pages-demo/             # 示例分包
├─ pages-order/            # 订单分包
└─ pages-report/           # 报表分包
```

在 `vite.config.ts` 中加入所有扫描目录：

```ts
UniPages({
  subPackages: [
    'src/pages-demo',
    'src/pages-order',
    'src/pages-report',
  ],
  dts: 'src/types/uni-pages.d.ts',
})
```

在 `pages.config.ts` 中加入对应的分包根配置：

```ts
export default defineUniPages({
  subPackages: [
    {
      root: 'pages-demo',
      pages: [],
    },
    {
      root: 'pages-order',
      pages: [],
    },
    {
      root: 'pages-report',
      pages: [],
    },
  ],
})
```

例如创建 `src/pages-order/detail/index.vue` 后，完整路由为：

```text
/pages-order/detail/index
```

跳转代码：

```ts
uni.navigateTo({
  url: '/pages-order/detail/index?id=1001',
})
```

页面内可以正常通过 `onLoad` 获取参数：

```ts
onLoad((query) => {
  console.log(query?.id)
})
```

## 分包依赖规则

组织分包代码时遵守以下约定：

- 主包不能在启动代码中直接依赖只存在于某个分包中的模块。
- 一个分包不要直接引用另一个分包内部的页面、组件或静态文件。
- 多个包共享的组件、工具和资源放到 `src/components`、`src/utils`、`src/static` 或 `src/uni_modules` 等公共目录。
- 分包自己的私有组件和工具可以放在对应分包目录内。
- 手写相对路径时要从当前源码文件位置计算，不要只根据页面路由计算。

例如 `src/pages-demo/hooks/useEcharts.ts` 引用主包根目录下的 ECharts 文件，需要返回两级：

```ts
// src/pages-demo/hooks -> src/uni_modules
const echarts = require('../../uni_modules/lime-echart/static/echarts.min')
```

路径少返回一级会错误地查找：

```text
pages-demo/uni_modules/lime-echart/static/echarts.min.js
```

## 独立分包

微信小程序还支持独立分包。独立分包可以在不下载主包的情况下单独运行，但不能依赖主包中的组件、JS 模块和资源，配置和维护成本更高。

本项目当前使用的是普通分包，没有启用 `independent: true`。没有明确的独立入口需求时，保持普通分包即可。

## 修改后的编译流程

新增页面、增加分包或修改 `pages.config.ts`、`vite.config.ts` 后，停止旧进程并重新启动微信小程序编译：

```bash
pnpm dev:mp
```

然后在微信开发者工具中点击“编译”。如果仍加载旧配置，执行“清缓存 -> 全部清除”后重新编译。

最后检查 `src/pages.json`：

- 主包页面应出现在顶层 `pages` 中。
- 分包应出现在 `subPackages` 中。
- 分包的 `root` 和内部页面 `path` 应能组成正确的完整路由。
- TabBar 页面应同时位于主包 `pages` 和 `tabBar.list` 中。

## 常见问题

### 新增分包页面没有生成

检查分包目录是否同时加入了 `vite.config.ts` 的 `UniPages.subPackages` 和 `pages.config.ts` 的 `subPackages`，然后重新启动编译。

### 页面存在但跳转失败

检查跳转地址是否包含分包 `root`，并以 `/` 开头：

```text
/pages-demo/lime-echarts/index
```

### 分包页面能打开但组件或脚本找不到

检查是否跨分包引用资源，以及相对路径是否从当前源码文件正确返回到 `src` 根目录。公共依赖优先放入公共目录并使用稳定的别名导入；必须使用 `require` 的小程序 UMD 文件则要重点检查编译后的相对路径。

### 分包页面可以放入 TabBar 吗

不可以。微信小程序的 TabBar 页面必须位于主包。本项目使用单页面壳（`src/pages/index/index.vue`），tab 菜单配置在 `src/components/fg-tabbar/fg-tabbar.vue` 的 `TABS` 数组。
