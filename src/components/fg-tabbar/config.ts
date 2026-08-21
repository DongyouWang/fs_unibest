/**
 * tabbar 配置（单页面壳架构：无原生/自定义 tabbar，底部 tabbar 由壳页内的 fg-tabbar 组件渲染）
 *
 * - 菜单项（文字/图标/鼓包）在 fg-tabbar.vue 的 TABS 数组里配置
 * - 「小易」入口是 fg-tabbar 中间的鼓包按钮，点击 emit('bulge') 由壳页 navigateTo 打开聊天页
 */

/** 小易（智能体聊天）入口页面路径 */
export const bulgePagePath = 'subPages/chat/index'

/** pages.json 不配置原生 tabbar（@uni-helper/vite-plugin-uni-pages 会省略 tabBar 字段） */
export const tabBar = {}
