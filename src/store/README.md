# Store 状态管理

`src/store` 用于管理需要跨页面、跨组件共享的应用状态。项目使用 Pinia，并通过 `pinia-plugin-persistedstate` 按需将状态保存到各平台的本地存储。

## 目录结构

```text
src/store/
├─ index.ts    # 创建并注册 Pinia、配置持久化、统一导出 Store
├─ token.ts    # Access Token、Refresh Token 和登录状态
├─ user.ts     # 当前用户资料
└─ README.md
```

当前 Store 在 `src/main.ts` 中注册：

```ts
import store from './store'

app.use(store)
```

`src/store/index.ts` 还调用了 `setActivePinia(store)`，因此请求层等非 Vue 组件代码也可以调用 `useTokenStore()`。

## 持久化原理

持久化链路如下：

```text
Pinia 响应式状态
  -> pinia-plugin-persistedstate
  -> uni.setStorageSync / uni.getStorageSync
  -> 当前平台的本地存储
```

全局配置位于 `src/store/index.ts`：

```ts
store.use(
  createPersistedState({
    storage: {
      getItem: uni.getStorageSync,
      setItem: uni.setStorageSync,
    },
  }),
)
```

每个 Store 需要显式配置 `persist` 才会持久化：

```ts
defineStore('settings', () => {
  // state 和 actions
}, {
  persist: true,
})
```

没有配置 `persist` 的 Store 只存在于内存中，重新启动应用或重新加载页面后会恢复初始值。

### 微信小程序是否有 localStorage

微信小程序没有浏览器的 `window.localStorage`，它提供自己的 Storage API：

```ts
wx.setStorageSync(key, value)
wx.getStorageSync(key)
wx.removeStorageSync(key)
```

uni-app 将不同平台统一为：

```ts
uni.setStorageSync(key, value)
uni.getStorageSync(key)
uni.removeStorageSync(key)
```

同一套 Store 代码在不同平台使用对应的本地实现：

| 平台 | 存储实现 |
| --- | --- |
| 微信小程序 | 微信小程序本地 Storage |
| H5 | 浏览器本地存储 |
| App | App 本地持久化存储 |

小程序关闭后缓存通常仍存在，但用户清理小程序数据、微信缓存或卸载相关数据后可能丢失，因此不能把本地缓存当作永久数据源。

## 什么时候应该新增 Store

适合放入 Store：

- 多个页面或组件都需要访问的状态。
- 登录信息、用户资料、权限、主题、语言等全局状态。
- 页面切换后仍需保留的业务状态。
- 需要统一更新入口的复杂状态。

不建议放入 Store：

- 只在单个组件内部使用的表单状态。
- 可以直接通过 props 或 emits 传递的局部状态。
- 大量可以重新请求的临时接口数据。
- 密码、支付密钥等敏感信息。

## 新增 Store 模块

下面以新增应用设置 `settings` 为例。

### 1. 创建 Store 文件

创建 `src/store/settings.ts`：

```ts
import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

export type ThemeMode = 'light' | 'dark'

export const useSettingsStore = defineStore(
  'settings',
  () => {
    const theme = ref<ThemeMode>('light')
    const fontSize = ref(16)

    const isDark = computed(() => theme.value === 'dark')

    function setTheme(value: ThemeMode) {
      theme.value = value
    }

    function setFontSize(value: number) {
      fontSize.value = value
    }

    function reset() {
      theme.value = 'light'
      fontSize.value = 16
      uni.removeStorageSync('settings')
    }

    return {
      fontSize,
      isDark,
      reset,
      setFontSize,
      setTheme,
      theme,
    }
  },
  {
    persist: true,
  },
)
```

`defineStore` 的第一个参数 `settings` 是 Store ID，也是默认持久化缓存键。每个 Store ID 必须唯一。

### 2. 统一导出

在 `src/store/index.ts` 中增加：

```ts
export * from './settings'
```

统一导出不是 Pinia 的硬性要求，但本项目使用这种方式集中管理 Store 模块。

### 3. 在组件中使用

```vue
<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { useSettingsStore } from '@/store'

const settingsStore = useSettingsStore()
const { fontSize, isDark, theme } = storeToRefs(settingsStore)

function enableDarkMode() {
  settingsStore.setTheme('dark')
}
</script>
```

读取 Store 的响应式 state/getter 时使用 `storeToRefs`，避免直接解构后丢失响应性。Action 可以直接从 Store 实例调用。

### 4. 在普通 TypeScript 文件中使用

因为项目已经在 `src/store/index.ts` 调用 `setActivePinia(store)`，可以在请求层、路由工具等普通模块中使用：

```ts
import { useSettingsStore } from '@/store'

const settingsStore = useSettingsStore()
console.log(settingsStore.theme)
```

不要在 Store 模块顶层立刻调用另一个 Store，否则容易产生循环依赖。优先在 action、getter 或函数内部调用。

## 不需要持久化的 Store

如果状态只需在当前应用运行期间共享，不添加 `persist`：

```ts
export const useSearchStore = defineStore('search', () => {
  const keyword = ref('')

  return { keyword }
})
```

退出或重新加载应用后，`keyword` 会恢复为空字符串。

## 选择性持久化

不是所有状态都适合写入本地缓存。需要只保存部分字段时，使用插件的 `paths` 配置：

```ts
export const useSettingsStore = defineStore(
  'settings',
  () => {
    const theme = ref('light')
    const temporaryDialogVisible = ref(false)

    return { temporaryDialogVisible, theme }
  },
  {
    persist: {
      paths: ['theme'],
    },
  },
)
```

这样 `theme` 会恢复，临时弹窗状态不会写入缓存。

当前项目使用的 `pinia-plugin-persistedstate` 版本为 3.2.1。调整持久化高级配置时，以该版本支持的选项为准。

## 清理持久化状态

只修改内存状态通常会触发插件同步写入，但退出登录、恢复默认设置等场景建议同时明确清理缓存键：

```ts
function clearSettings() {
  theme.value = 'light'
  uni.removeStorageSync('settings')
}
```

当前项目使用的缓存键包括：

| Store | Store ID / 缓存键 | 内容 |
| --- | --- | --- |
| Token | `token` | Access Token、Refresh Token、过期时间 |
| User | `user` | 当前用户资料 |

退出登录时，`token.ts` 会清理 `token`，并调用 `user.ts` 清理 `user`。

## 异步请求与 Store

Store action 可以调用 `src/api` 中的接口：

```ts
async function fetchProfile() {
  const result = await getUserInfo()
  userInfo.value = result
  return result
}
```

建议保持职责清晰：

- `src/api` 负责定义请求。
- `src/http` 负责 Token、拦截、刷新和错误处理。
- `src/store` 负责保存状态并提供业务 action。
- 页面负责触发 action 和展示结果。

## 测试

单元测试中应为每个用例创建新的 Pinia，避免状态串扰：

```ts
import { createPinia, setActivePinia } from 'pinia'
import { beforeEach } from 'vitest'

beforeEach(() => {
  setActivePinia(createPinia())
})
```

当前 `src/test-setup.ts` 不注册持久化插件，Store 单元测试只验证状态与 action。需要测试持久化行为时，应单独注册插件，并 mock：

```ts
uni.getStorageSync
uni.setStorageSync
uni.removeStorageSync
```

## 注意事项

- Store ID 必须唯一，并与需要清理的缓存键保持一致。
- 不要直接修改 Pinia 内部属性；通过 state 或 action 更新状态。
- 响应式 state/getter 在组件中解构时使用 `storeToRefs`。
- 不要把密码、支付密钥等高敏感信息写入本地存储。
- Token 即使持久化，服务端仍必须支持过期、撤销和退出登录失效。
- 持久化数据结构变化时要考虑旧缓存兼容；必要时更换缓存键或增加迁移逻辑。
- 大对象和高频变化的临时数据不适合持久化，避免频繁同步写入 Storage。
