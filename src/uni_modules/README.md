# uni_modules 插件目录

`src/uni_modules` 是 uni-app 约定的本地插件源码目录，主要用于存放通过 DCloud 插件市场安装、以 `uni_modules` 规范发布，或者需要随项目源码一起维护的组件和插件。

它和根目录的 `node_modules`、微信小程序产物中的 `node-modules` 不是同一个目录。

## 三个目录的区别

```text
项目根目录/
├─ node_modules/                    # pnpm 安装的依赖，不提交 Git
├─ src/
│  └─ uni_modules/                  # 项目中的 uni_modules 插件源码，通常提交 Git
│     └─ lime-echart/
└─ dist/dev/mp-weixin/              # 微信小程序开发产物，不提交 Git
   ├─ node-modules/                 # npm 组件编译后的产物
   │  └─ @wot-ui/ui/
   └─ uni_modules/                  # src/uni_modules 编译后的产物
      └─ lime-echart/
```

| 目录 | 来源 | 是否是源码 | 是否手动修改 | 是否提交 Git |
| --- | --- | --- | --- | --- |
| `node_modules` | `pnpm install` 根据 `package.json` 和 `pnpm-lock.yaml` 安装 | 否，属于依赖安装结果 | 不修改 | 否 |
| `src/uni_modules` | 插件市场安装、手动导入或项目自己编写 | 是 | 可以，但升级插件时要处理冲突 | 通常是 |
| `dist/.../node-modules` | uni-app 将 npm 组件编译后生成 | 否，属于小程序产物 | 不修改 | 否 |
| `dist/.../uni_modules` | uni-app 将 `src/uni_modules` 编译后生成 | 否，属于小程序产物 | 不修改 | 否 |

注意拼写：

- `node_modules` 使用下划线，是 Node.js 包管理器的依赖目录。
- `node-modules` 使用连字符，是 uni-app 为小程序生成的 npm 组件产物目录。
- `uni_modules` 使用下划线，是 DCloud 定义的 uni-app 插件目录规范。

## node_modules 是什么

根目录 `node_modules` 由 pnpm 管理。项目执行以下命令后，依赖会被安装到这里：

```bash
pnpm install
pnpm add @wot-ui/ui
```

依赖来源记录在：

- `package.json`：声明直接依赖和允许使用的版本范围。
- `pnpm-lock.yaml`：锁定实际安装版本和完整依赖关系。
- `node_modules`：本机安装结果，可以根据前两个文件重新生成。

本项目的 Wot UI 就使用这种方式：

```json
{
  "dependencies": {
    "@wot-ui/ui": "^2.3.2"
  }
}
```

`pages.config.ts` 通过 easycom 将 `wd-*` 标签映射到 npm 包：

```ts
easycom: {
  autoscan: true,
  custom: {
    '^wd-(.*)': '@wot-ui/ui/components/wd-$1/wd-$1.vue',
  },
}
```

页面可以直接使用组件，无需在 `main.ts` 全量注册：

```vue
<template>
  <wd-button type="primary">
    确定
  </wd-button>
</template>
```

普通 TypeScript API 则从包名导入：

```ts
import { useToast } from '@wot-ui/ui'
```

不要修改 `node_modules/@wot-ui/ui` 中的文件。重新执行 `pnpm install` 或升级版本后，这些修改会丢失。需要长期修改第三方包时，应使用补丁机制、维护 fork，或者在插件确实适合本地源码管理时放入 `src/uni_modules`。

## src/uni_modules 是什么

`src/uni_modules` 中的每个一级目录通常是一个完整插件。例如当前项目：

```text
src/uni_modules/lime-echart/
├─ components/       # Vue/uvue 组件
├─ static/           # 图表脚本、HTML 等静态资源
└─ package.json      # 插件元数据、平台兼容性和依赖声明
```

插件的 `package.json` 通常包含 DCloud 相关字段：

```json
{
  "id": "lime-echart",
  "dcloudext": {
    "type": "component-vue"
  },
  "uni_modules": {
    "dependencies": [],
    "platforms": {}
  }
}
```

`uni_modules` 适合承载的不只是普通 JavaScript 包，还可以包含：

- 符合 easycom 目录规范的 Vue 组件。
- 静态资源和平台条件编译代码。
- App 原生插件、uts/uvue 代码和平台配置。
- 云函数、数据库 schema 等 DCloud 插件内容。
- 项目自己维护的本地 uni-app 插件。

当前 `lime-echart` 的组件目录符合 easycom 规范：

```text
components/l-echart/l-echart.vue
```

所以页面中可以直接写：

```vue
<l-echart ref="chartRef" />
```

访问插件内部资源时使用源码路径，例如：

```ts
const echarts = require('@/uni_modules/lime-echart/static/echarts.min')
```

相对路径也可以使用，但需要根据当前文件层级准确计算。本项目分包中的现有写法是：

```ts
const echarts = require('../../uni_modules/lime-echart/static/echarts.min')
```

## node-modules 是什么

`dist/dev/mp-weixin/node-modules` 不是安装目录，而是 uni-app 编译微信小程序时生成的目录。

Wot UI 的完整链路是：

```text
package.json
  -> pnpm install
  -> node_modules/@wot-ui/ui
  -> uni-app 编译
  -> dist/dev/mp-weixin/node-modules/@wot-ui/ui
  -> 页面 usingComponents 引用
```

以测试页的 `wd-button` 为例，编译后页面配置类似：

```json
{
  "usingComponents": {
    "wd-button": "../../node-modules/@wot-ui/ui/components/wd-button/wd-button"
  }
}
```

对应目录中会生成微信组件所需的文件：

```text
wd-button.js
wd-button.json
wd-button.wxml
wd-button.wxss
```

这些文件由编译器维护。删除整个 `dist` 后重新编译即可恢复，不要直接在产物中修复代码。

Lime EChart 的编译链路则是：

```text
src/uni_modules/lime-echart
  -> uni-app 编译
  -> dist/dev/mp-weixin/uni_modules/lime-echart
```

因此，小程序产物中出现 `node-modules` 还是 `uni_modules`，取决于组件源码来自 npm 依赖还是 `src/uni_modules`。

## 应该选择哪种安装方式

### 优先使用 npm/pnpm

满足以下条件时，优先安装到 `node_modules`：

- 插件官方提供并维护 npm 包。
- 官方明确支持 uni-app CLI/Vite 项目。
- 希望依靠 `package.json` 和锁文件统一团队版本。
- 希望使用 `pnpm update`、依赖审计和自动化构建。

Wot UI v2 属于这种情况，本项目应继续使用：

```bash
pnpm add @wot-ui/ui
```

不要再复制一份 Wot UI 到 `src/uni_modules`，否则会形成两个版本来源，容易出现组件解析、类型声明和升级不一致。

### 使用 src/uni_modules

满足以下条件时使用 `src/uni_modules`：

- 插件只通过 DCloud 插件市场或源码目录发布。
- 插件依赖 `uni_modules` 固定路径、原生资源、uts 或平台专用文件。
- 插件需要作为项目源码提交，安装后不依赖 npm 下载。
- 需要在项目内长期维护一个本地插件或定制版本。

当前 Lime EChart 属于这种方式。

安装插件前应先查看官方说明。同一个插件同时提供 npm 和 uni_modules 两种安装方式时，只选一种，不要混用。

## 版本管理和升级

### npm 依赖

查看当前版本：

```bash
pnpm list @wot-ui/ui
```

更新依赖：

```bash
pnpm update @wot-ui/ui
```

更新后提交 `package.json` 和 `pnpm-lock.yaml`，不提交 `node_modules` 和 `dist`。

### uni_modules 插件

通过插件市场或插件作者提供的方式更新。因为文件属于项目源码，升级前应：

1. 确认本地是否修改过插件源码。
2. 阅读插件更新日志和平台兼容要求。
3. 对比升级前后的文件差异。
4. 重新测试微信小程序、H5 或 App 等目标平台。

如果业务必须修改第三方 `uni_modules` 插件，建议记录修改原因和上游版本，避免下一次升级直接覆盖。

## 微信小程序注意事项

### 过滤无依赖文件

微信开发者工具的“过滤无依赖文件”可能把 easycom 生成的 npm 组件误判为无依赖文件，导致：

```text
node-modules/@wot-ui/ui/... 已被代码依赖分析忽略
```

本项目已在 `manifest.config.ts` 中关闭：

```ts
'mp-weixin': {
  setting: {
    ignoreDevUnusedFiles: false,
  },
}
```

微信开发者工具的“详情 -> 本地设置 -> 过滤无依赖文件”也需要保持未勾选。

### 不要把 node-modules 加入分包配置

`node-modules` 和 `uni_modules` 都是编译器根据依赖关系生成的公共产物。页面分包只配置业务页面目录，不要把这两个产物目录手动声明为分包。

### 排查组件找不到

按以下顺序检查：

1. npm 包是否出现在 `package.json`、`pnpm-lock.yaml` 和根目录 `node_modules`。
2. easycom 映射中的包名和组件路径是否与实际安装结构一致。
3. `src/uni_modules` 插件的组件目录是否符合 `components/组件名/组件名.vue` 规范。
4. 当前微信开发者工具打开的是否为 `dist/dev/mp-weixin`，而不是项目根目录或旧的 `dist/build/mp-weixin`。
5. 编译产物中对应的 `.js/.json/.wxml/.wxss` 是否存在。
6. 是否关闭了“过滤无依赖文件”，并清理缓存后重新编译。

## 本项目的选择

| 插件 | 安装方式 | 源位置 | 小程序产物位置 |
| --- | --- | --- | --- |
| Wot UI v2 | pnpm | `node_modules/@wot-ui/ui` | `dist/dev/mp-weixin/node-modules/@wot-ui/ui` |
| Lime EChart | uni_modules | `src/uni_modules/lime-echart` | `dist/dev/mp-weixin/uni_modules/lime-echart` |

结论：日常业务不要直接操作 `dist` 中的 `node-modules`。npm 依赖通过 pnpm 管理，本地 uni-app 插件通过 `src/uni_modules` 管理，两者最终都由 uni-app 编译成目标平台可以运行的代码。
