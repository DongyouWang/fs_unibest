<script setup lang="ts">
import HomeContent from '@/pages/home/home.vue'
import SpotMarketContent from '@/pages/spot-market/spot-market.vue'
import EarningContent from '@/pages/earning/earning.vue'
import MeContent from '@/pages/me/me.vue'
import { bulgePagePath } from '@/components/fg-tabbar/config'

defineOptions({ name: 'Index' })
definePage({
  // 使用 type: "home" 属性设置首页（全局唯一），其他页面不需要设置，默认为 page
  type: 'home',
  style: {
    // 'custom' 表示开启自定义导航栏，默认 'default'
    navigationStyle: 'custom',
    navigationBarTitleText: '首页',
  },
})

/**
 * 单页面壳页面：4 个 tab 的内容拆到各自目录（src/pages/home|spot-market|earning|me 下的同名组件，
 * 已在 vite.config.ts 的 UniPages.exclude 中排除，不会生成路由）。
 * - 懒挂载：visited 标记首次访问，v-if 首次挂载 + v-show 保持，首次只渲染首页
 * - 切换不跳转页面、无页面过渡 → 彻底零闪烁；fg-tabbar 固定一份
 * - 中间鼓包（小易）emit('bulge')，navigateTo 打开聊天页
 */
const currentTab = ref(0)
// visited 标记各 tab 是否首次挂载过；首页默认已挂载
const visited = ref([true, false, false, false])
function onSelectTab(index: number) {
  if (index !== currentTab.value) {
    visited.value[index] = true
    currentTab.value = index
  }
}
function goChat() {
  uni.navigateTo({ url: `/${bulgePagePath}` })
}
</script>

<template>
  <view class="shell">
    <fg-page class="bg-white" top-type="safe" bottom-space>
      <!-- 首页 -->
      <view v-if="visited[0]" v-show="currentTab === 0">
        <HomeContent />
      </view>
      <!-- 现货 -->
      <view v-if="visited[1]" v-show="currentTab === 1">
        <SpotMarketContent />
      </view>
      <!-- 收益 -->
      <view v-if="visited[2]" v-show="currentTab === 2">
        <EarningContent />
      </view>
      <!-- 我的 -->
      <view v-if="visited[3]" v-show="currentTab === 3">
        <MeContent />
      </view>
    </fg-page>

    <fg-tabbar :current="currentTab" @select="onSelectTab" @bulge="goChat" />
  </view>
</template>
