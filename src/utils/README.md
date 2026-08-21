# Utils 通用工具目录

`src/utils` 用于存放可在多个页面、组件或基础模块中复用的工具代码，包括路由解析、运行环境判断、系统信息、登录跳转、文件上传和函数防抖等。

工具函数通常不保存业务状态。需要跨页面保存的响应式状态应放在 `src/store`，接口定义放在 `src/api`，请求拦截和 Token 处理放在 `src/http`。

## 目录结构

```text
src/utils/
├─ index.ts              # 页面路由工具和部分工具的统一导出入口
├─ page.ts               # 获取当前页面栈顶部页面
├─ env.ts                # 根据微信小程序环境选择接口基础地址
├─ debounce.ts           # 支持取消、立即执行和 AbortSignal 的防抖函数
├─ systemInfo.ts         # 系统窗口信息和安全区域距离
├─ toLoginPage.ts        # 带防抖的登录页跳转
├─ updateManager.wx.ts   # 微信小程序版本更新管理
├─ uploadFile.ts         # 基于 Alova 请求层的图片选择与上传
└─ README.md
```

## 各模块说明

### index.ts

`index.ts` 提供与页面配置和当前路由相关的工具：

| 导出 | 作用 |
| --- | --- |
| `currRoute()` | 获取当前页面的路径和查询参数 |
| `parseUrlToObj(url)` | 将 URL 拆分为 `path` 和 `query` |
| `ensureDecodeURIComponent(url)` | 递归解码经过多次编码的 URL |
| `getAllPages(key?)` | 合并主包和分包页面，可按页面配置字段过滤 |
| `getCurrentPageI18nKey()` | 获取当前主包页面的标题文本 |
| `HOME_PAGE` | 从 `pages.json` 中计算首页路径 |
| `getEnvBaseUrl` | 从 `env.ts` 转导出 |
| `getLastPage` | 从 `page.ts` 转导出 |

这个文件会导入自动生成的 `src/pages.json`：

```ts
import { pages, subPackages } from '@/pages.json'
```

因此新增页面、修改主包或分包配置后，应重新启动开发服务，让 `vite-plugin-uni-pages` 更新 `pages.json`。

解析跳转地址示例：

```ts
import { parseUrlToObj } from '@/utils'

const result = parseUrlToObj(
  '/pages/detail/index?id=100&redirect=%2Fpages%2Findex%2Findex',
)

// {
//   path: '/pages/detail/index',
//   query: {
//     id: '100',
//     redirect: '/pages/index/index',
//   },
// }
```

获取当前路由：

```ts
import { currRoute } from '@/utils'

const { path, query } = currRoute()
```

`currRoute()` 依赖 uni-app 页面栈，应在应用已经创建页面后调用，不要在应用启动前的模块顶层调用。

### page.ts

`getLastPage()` 调用 `getCurrentPages()`，返回页面栈中的最后一个页面，也就是当前显示页面：

```ts
import { getLastPage } from '@/utils'

const currentPage = getLastPage()
console.log(currentPage?.route)
```

没有页面时可能返回 `undefined`，调用方应使用可选链或显式判断。

### env.ts

`getEnvBaseUrl()` 负责选择后台接口基础地址：

- H5、App 等平台使用 `VITE_SERVER_BASEURL`。
- 微信开发版优先使用 `VITE_SERVER_BASEURL__WEIXIN_DEVELOP`。
- 微信体验版优先使用 `VITE_SERVER_BASEURL__WEIXIN_TRIAL`。
- 微信正式版优先使用 `VITE_SERVER_BASEURL__WEIXIN_RELEASE`。
- 对应环境未配置时回退到 `VITE_SERVER_BASEURL`。

```ts
import { getEnvBaseUrl } from '@/utils/env'

const baseUrl = getEnvBaseUrl()
```

当前 `src/http/alova.ts` 使用这个函数创建请求基础地址。新增环境变量时，还需要同步更新 `src/env.d.ts` 的 `ImportMetaEnv` 类型。

### debounce.ts

`debounce()` 用于限制高频调用，默认只在停止调用一段时间后执行最后一次：

```ts
import { debounce } from '@/utils/debounce'

const search = debounce((keyword: string) => {
  console.log(keyword)
}, 300)

search('a')
search('ab')
search('abc')
```

返回函数提供三个控制方法：

```ts
search.cancel() // 取消尚未执行的调用
search.flush() // 立即执行当前等待中的调用
search.schedule() // 重新开始计时
```

需要首次调用立即执行时配置 `leading`：

```ts
const submit = debounce(doSubmit, 500, {
  edges: ['leading'],
})
```

组件销毁时可以调用 `cancel()`，或者使用 `AbortSignal` 统一取消：

```ts
const controller = new AbortController()
const handler = debounce(doSomething, 300, {
  signal: controller.signal,
})

controller.abort()
```

### systemInfo.ts

该模块导出：

- `systemInfo`：窗口及设备信息。
- `safeAreaInsets`：窗口四边到安全区域的距离。

微信小程序使用 `uni.getWindowInfo()`，其他平台使用 `uni.getSystemInfoSync()`：

```ts
import { safeAreaInsets, systemInfo } from '@/utils/systemInfo'

const statusBarHeight = systemInfo.statusBarHeight
const bottomInset = safeAreaInsets?.bottom || 0
```

这些值在模块首次导入时同步计算并缓存，适用于布局计算。不要把它当作会随窗口变化自动更新的响应式状态。

### toLoginPage.ts

`toLoginPage()` 对登录跳转增加了 500ms 防抖，避免多个并发 401 响应重复打开登录页：

```ts
import { toLoginPage } from '@/utils/toLoginPage'

toLoginPage({
  mode: 'reLaunch',
  queryString: '?redirect=%2Fpages%2Findex%2Findex',
})
```

支持的跳转模式：

- `navigateTo`：默认值，保留当前页面栈。
- `reLaunch`：关闭所有页面并打开登录页，适合登录失效。

当前登录路径是占位配置：

```ts
const LOGIN_PAGE = '/pages/login/index'
```

项目尚未创建该登录页面。启用真实登录流程前，必须创建对应页面或将常量修改为项目实际登录路由，否则 Token 失效时会跳转失败。

### updateManager.wx.ts

该模块只用于微信小程序，封装 `wx.getUpdateManager()`：

```ts
import setupUpdateManager from '@/utils/updateManager.wx'

onLaunch(() => {
  setupUpdateManager()
})
```

检测到新版本已经下载完成后，会询问用户是否重启并调用 `applyUpdate()`。`.wx.ts` 后缀表示微信平台专用实现，不应在 H5 或 App 公共执行路径中直接调用。

### uploadFile.ts

该模块基于 `src/http/alova.ts` 中的 `upload()`，提供图片选择、上传状态、进度和取消能力。

选择图片后上传：

```ts
import { useUpload } from '@/utils/uploadFile'

interface UploadResult {
  url: string
}

const {
  abort,
  data,
  error,
  loading,
  progress,
  run,
} = useUpload<UploadResult>('/file/upload', {}, {
  maxSize: 5,
  sourceType: ['album'],
  onSuccess(result) {
    console.log(result)
  },
})
```

模板中调用：

```vue
<wd-button :loading="loading" @click="run">
  上传图片 {{ progress }}%
</wd-button>
```

上传已经获得的临时文件路径：

```ts
import { useFileUpload } from '@/utils/uploadFile'

const uploadTask = useFileUpload('/file/upload', tempFilePath, {
  category: 'avatar',
})

uploadTask.run()
uploadTask.abort()
```

微信小程序使用 `uni.chooseMedia()`，其他平台使用 `uni.chooseImage()`。取消操作最终调用 Alova Method 的 `abort()`。

注意：项目还有一个 `src/hooks/useUpload.ts`，它与本文件的 `useUpload()` 不是同一个实现。为了避免导入错误，上传工具目前应使用完整路径：

```ts
import { useUpload } from '@/utils/uploadFile'
```

## 导入约定

`index.ts` 已导出的工具，可以从目录入口导入：

```ts
import { HOME_PAGE, getLastPage, parseUrlToObj } from '@/utils'
```

未在 `index.ts` 导出的独立模块使用明确路径：

```ts
import { debounce } from '@/utils/debounce'
import { safeAreaInsets } from '@/utils/systemInfo'
import { toLoginPage } from '@/utils/toLoginPage'
import { useUpload } from '@/utils/uploadFile'
```

不要在同一项目中混用大量深层导入和入口导入来访问同一个函数，保持调用方式一致便于后续重构。

## 新增工具

新增通用工具时按以下步骤处理。

1. 在 `src/utils` 创建语义明确的文件，例如 `formatDate.ts`。
2. 使用具名导出并补充准确的参数和返回值类型。
3. 纯函数不要依赖页面、Store 或 `uni` 全局对象，便于复用和测试。
4. 只有项目广泛使用的稳定 API 才从 `index.ts` 统一导出。
5. 平台专用逻辑使用 uni-app 条件编译，或使用 `.wx.ts` 等平台文件。
6. 为解析、转换、计算等纯逻辑添加相邻单元测试。

示例：

```ts
// src/utils/formatMoney.ts
export function formatMoney(value: number) {
  return value.toFixed(2)
}
```

统一导出：

```ts
// src/utils/index.ts
export { formatMoney } from './formatMoney'
```

使用：

```ts
import { formatMoney } from '@/utils'
```

## 职责边界

适合放在 `src/utils`：

- 无业务状态的格式化、解析和计算函数。
- 多个模块共用的平台 API 小型封装。
- 路由、环境和系统信息等基础能力。

不适合放在 `src/utils`：

- 后端接口定义，应放在 `src/api`。
- 请求拦截、Token 刷新，应放在 `src/http`。
- 跨页面响应式状态，应放在 `src/store`。
- Vue 生命周期和组合式状态封装，优先放在 `src/hooks`。
- 仅供单个业务模块使用的函数，优先放在对应业务目录旁边。

## 测试与注意事项

- 纯函数测试文件命名为 `*.test.ts` 或 `*.spec.ts`，放在对应工具旁边。
- 测试依赖 `uni`、`wx`、页面栈或环境变量的工具时，需要在测试中 mock 相应 API。
- 不要在工具模块顶层执行网络请求、路由跳转或修改 Store。
- 使用 `decodeURIComponent` 时应考虑非法编码输入；当前 `ensureDecodeURIComponent()` 假定传入值是合法编码字符串。
- `parseUrlToObj()` 是项目当前的轻量 URL 解析器，不适合处理同名多值参数等复杂 URL 场景。
- 新增环境工具时注意微信开发版、体验版和正式版可能使用不同后台地址。
- 修改完成后运行 `pnpm type-check --composite false` 和相关测试。
