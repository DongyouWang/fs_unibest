import type { Preset } from 'unocss'
import { FileSystemIconLoader } from '@iconify/utils/lib/loader/node-loaders'

// https://www.npmjs.com/package/@uni-helper/unocss-preset-uni
import { presetUni } from '@uni-helper/unocss-preset-uni'
// @see https://unocss.dev/presets/legacy-compat
import { presetLegacyCompat } from '@unocss/preset-legacy-compat'
import {
  defineConfig,
  presetIcons,
  transformerDirectives,
  transformerVariantGroup,
} from 'unocss'

export default defineConfig({
  presets: [
    presetUni({
      attributify: false,
    }),
    presetIcons({
      scale: 1.2,
      warn: true,
      extraProperties: {
        'display': 'inline-block',
        'vertical-align': 'middle',
      },
      collections: {
        // 注册本地 SVG 图标集合, 从本地文件系统加载图标
        // 在 './src/static/my-icons' 目录下的所有 svg 文件将被注册为图标，
        // my-icons 是图标集合名称，使用 `i-my-icons-图标名` 调用
        'my-icons': FileSystemIconLoader(
          './src/static/my-icons',
          // 可选的，你可以提供一个 transform 回调来更改每个图标
          (svg) => {
            let svgStr = svg

            // 如果 SVG 文件未定义 `fill` 属性，则默认填充 `currentColor`, 这样图标颜色会继承文本颜色，方便在不同场景下适配
            svgStr = svgStr.includes('fill="')
              ? svgStr
              : svgStr.replace(/^<svg /, '<svg fill="currentColor" ')

            // 如果 svg 有 width, 和 height 属性，将这些属性改为 1em，否则无法显示图标
            svgStr = svgStr
              .replace(/(<svg.*?width=)"(.*?)"/, '$1"1em"')
              .replace(/(<svg.*?height=)"(.*?)"/, '$1"1em"')

            return svgStr
          },
        ),
      },
    }),
    // TODO: check 是否会有别的影响
    // 处理低端安卓机的样式问题
    // 将颜色函数 (rgb()和hsl()) 从空格分隔转换为逗号分隔，更好的兼容性app端，example：
    // `rgb(255 0 0)` -> `rgb(255, 0, 0)`
    // `rgba(255 0 0 / 0.5)` -> `rgba(255, 0, 0, 0.5)`
    presetLegacyCompat({
      commaStyleColorFunction: true,
      legacyColorSpace: true, // by QQ4群-量子蔷薇
      // @菲鸽 unocss 配置中，建议在 presetLegacyCompat 中添加 legacyColorSpace: true，以去除生成的颜色样式中的 in oklch 关键字，现在发现有些渐变色生成不符合预期
    }) as Preset,
  ],
  transformers: [
    // 启用指令功能：主要用于支持 @apply、@screen 和 theme() 等 CSS 指令
    transformerDirectives(),
    // 启用 () 分组功能
    // 支持css class组合，eg: `<div class="hover:(bg-gray-400 font-medium) font-(light mono)">测试 unocss</div>`
    transformerVariantGroup(),
  ],
  shortcuts: [
    {
      // 常用布局类：类名 = 一组 uno 工具类的别名，模板里直接用
      'center': 'flex justify-center items-center', // 水平垂直居中
      'flex-center': 'flex items-center justify-center', // 水平垂直居中
      'flex-col-center': 'flex flex-col items-center justify-center', // 纵向主轴、水平垂直居中
      'flex-between': 'flex items-center justify-between', // 两端对齐 + 垂直居中
      'flex-around': 'flex items-center justify-around', // 等距分布 + 垂直居中
      'flex-end': 'flex items-center justify-end', // 尾部对齐 + 垂直居中
    },
  ],
  // 动态图标需要在这里配置，或者写在vue页面中注释掉
  safelist: [
    'i-carbon-copy',
    'i-carbon-home',
    'i-carbon-chart-line',
    'i-carbon-flash',
    'i-carbon-document',
    'i-carbon-windy',
    'i-carbon-microphone',
    'i-carbon-add',
    'i-carbon-send',
    'i-carbon-user',
    'i-carbon-menu',
    // 自定义图标（src/static/my-icons/）
    'i-my-icons-spot-market',
    'i-my-icons-earnings-statistics',
    'i-my-icons-ai-spark',
    'i-my-icons-voice-wave',
    'i-my-icons-keyboard',
    'i-my-icons-add',
    'i-my-icons-add-circle',
    'i-my-icons-menu-line2',
    'i-my-icons-to-top',
    'i-my-icons-to-bottom',
    'i-carbon-image',
    'i-carbon-camera',
    'i-carbon-document-add',
  ],
  rules: [
    // 安全区工具类：取值统一来自 src/style/safe-area.scss 聚合后的 --safe-area-* 变量
    // （env() + --status-bar-height + App 端 JS 注入的 --app-safe-*）
    // 四边安全区（无基础留白，供全幅容器/特殊场景）
    [
      'p-safe',
      {
        padding:
          'var(--safe-area-top) var(--safe-area-right) var(--safe-area-bottom) var(--safe-area-left)',
      },
    ],
    ['pt-safe', { 'padding-top': 'var(--safe-area-top)' }],
    ['pb-safe', { 'padding-bottom': 'var(--safe-area-bottom)' }],
    ['py-safe', {
      'padding-top': 'var(--safe-area-top)',
      'padding-bottom': 'var(--safe-area-bottom)',
    }],
    // 左右安全区（仅安全区，无基础留白）
    ['pl-safe', { 'padding-left': 'var(--safe-area-left)' }],
    ['pr-safe', { 'padding-right': 'var(--safe-area-right)' }],
    // 页面横向：基础留白(--page-px，默认 32rpx) + 左右安全区，等价旧 px-4 但多了曲面屏安全区
    ['px-safe', {
      'padding-left': 'calc(var(--safe-area-left) + var(--page-px, 1rem))',
      'padding-right': 'calc(var(--safe-area-right) + var(--page-px, 1rem))',
    }],
  ],
  theme: {
    colors: {
      /** 主题色，用法如: text-primary */
      primary: 'var(--wot-color-theme,#0957DE)',
    },
    fontSize: {
      /** 提供更小号的字体，用法如：text-2xs */
      '2xs': ['20rpx', '28rpx'],
      '3xs': ['18rpx', '26rpx'],
    },
  },
  // windows 系统会报错：[plugin:unocss:transformers:pre] Cannot overwrite a zero-length range - use append Left or prependRight instead.
  // 去掉下面的就正常了
  // content: {
  //   /**
  //    * 解决小程序报错 `./app.wxss(78:2814): unexpected unexpected at pos 5198`
  //    * 为什么同时使用include和exclude？虽然看起来多余，但同时配置两者是一种常见的 `防御性编程` 做法。
  //      1. 结构变化保障 : 如果未来项目结构发生变化，某些排除目录可能被移动到包含路径下，exclude配置可以确保它们仍被排除
  //      2. 明确性 : 明确列出要排除的目录使配置意图更加清晰
  //      3. 性能优化 : 避免处理不必要的文件，提高构建性能
  //      4. 防止冲突 : 排除第三方库和构建输出目录，避免潜在的CSS冲突
  //    */
  //   pipeline: {
  //     exclude: [
  //       'node_modules/**/*',
  //       'public/**/*',
  //       'dist/**/*',
  //     ],
  //     include: [
  //       './src/**/*',
  //     ],
  //   },
  // },
})
