<script setup lang="ts">
defineOptions({ name: 'FgTabbar' })

const props = defineProps<{ current: number }>()
const emit = defineEmits<{
  (e: 'select', index: number): void
  (e: 'bulge'): void
}>()

/**
 * 单页面底部 tabbar：在壳页面（src/pages/index/index.vue）内静态固定渲染一份，
 * 不参与任何页面切换过渡 → 彻底零闪烁。
 * 5 槽布局：首页 | 现货 | [鼓包] | 收益 | 我的。
 * - 普通 tab 点击 emit('select', tabIndex)，壳页只改 currentTab（v-show/v-if 切内容，不跳转页面）
 * - 中间鼓包（type: 'bulge'）是「小易」聊天入口，emit('bulge') 由壳页 navigateTo 打开聊天页，不占 currentTab
 * 图标为 unocss class，需在 uno.config.ts safelist 中注册（已含）。
 */
/** tabbar 菜单项：type 区分普通 tab 与鼓包（判别联合，保证模板里类型收窄） */
type TabItem
  = | { type: 'tab', text: string, icon: string, tabIndex: number }
    | { type: 'bulge' }

const TABS: TabItem[] = [
  { type: 'tab', text: '首页', icon: 'i-carbon-home', tabIndex: 0 },
  { type: 'tab', text: '现货', icon: 'i-my-icons-spot-market', tabIndex: 1 },
  { type: 'bulge' },
  { type: 'tab', text: '收益', icon: 'i-my-icons-earnings-statistics', tabIndex: 2 },
  { type: 'tab', text: '我的', icon: 'i-carbon-user', tabIndex: 3 },
]

function onClick(index: number) {
  if (index !== props.current) {
    emit('select', index)
  }
}

function onBulge() {
  emit('bulge')
}
</script>

<template>
  <view class="fg-tabbar">
    <view class="fg-tabbar__inner">
      <template v-for="(item, index) in TABS" :key="index">
        <!-- 中间鼓包：向上凸起的圆形渐变按钮（小易聊天入口） -->
        <view
          v-if="item.type === 'bulge'"
          class="fg-tabbar__item fg-tabbar__item--bulge"
          @click="onBulge"
        >
          <view class="fg-tabbar__bulge" hover-class="fg-tabbar__bulge--hover">
            <view class="fg-tabbar__bulge-icon i-my-icons-ai-spark" />
          </view>
        </view>
        <!-- 普通 tab -->
        <view
          v-else
          class="fg-tabbar__item" :class="{ 'fg-tabbar__item--active': item.tabIndex === current }"
          hover-class="fg-tabbar__item--hover"
          @click="onClick(item.tabIndex)"
        >
          <view class="fg-tabbar__icon" :class="item.icon" />
          <text class="fg-tabbar__label">{{ item.text }}</text>
        </view>
      </template>
    </view>
  </view>
</template>

<style scoped lang="scss">
.fg-tabbar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 1000;
  box-sizing: border-box;
  background-color: #ffffff;
  border-top: 1px solid #eee;
  padding-bottom: constant(safe-area-inset-bottom);
  padding-bottom: env(safe-area-inset-bottom);
}

.fg-tabbar__inner {
  display: flex;
  height: 50px;
}

.fg-tabbar__item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #666666;
}

.fg-tabbar__item--active {
  color: #0957de;
}

.fg-tabbar__item--hover {
  opacity: 0.8;
}

.fg-tabbar__icon {
  font-size: 20px;
  line-height: 1;
}

.fg-tabbar__label {
  margin-top: 4rpx;
  font-size: 12px;
  line-height: 1;
}

/* 中间鼓包：向上凸起的圆形渐变按钮（白色 AI spark 图标） */
.fg-tabbar__item--bulge {
  position: relative;
  overflow: visible;
}

.fg-tabbar__bulge {
  position: absolute;
  top: -24px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  justify-content: center;
  width: 116rpx;
  height: 116rpx;
  border-radius: 50%;
  box-sizing: border-box;
  background: linear-gradient(135deg, #4f8ef7 0%, #0957de 100%);
  box-shadow:
    0 8px 20px rgba(9, 87, 222, 0.35),
    inset 0 2px 6px rgba(255, 255, 255, 0.35),
    inset 0 -2px 6px rgba(0, 0, 0, 0.08);
  z-index: 2;
}

/* 按压反馈：保持居中位移的同时缩小 */
.fg-tabbar__bulge--hover {
  transform: translateX(-50%) scale(0.94);
}

.fg-tabbar__bulge-icon {
  font-size: 48rpx;
  line-height: 1;
  color: #ffffff;
}
</style>
