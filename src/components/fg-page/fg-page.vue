<script lang="ts" setup>
import { computed } from 'vue'

defineOptions({ name: 'FgPage' })

const props = withDefaults(defineProps<FgPageProps>(), {
  padding: true,
  topType: 'none',
  bottomSpace: false,
  navTitle: '',
  leftArrow: false,
})

const emit = defineEmits<{ (e: 'click-left'): void }>()

interface FgPageProps {
  /** 是否启用横向基础留白 + 左右安全区（px-safe），默认 true */
  padding?: boolean
  /** 顶部处理：none 不处理 / safe 顶部安全区留白（自定义导航页用）/ nav 渲染 wd-navbar */
  topType?: 'none' | 'safe' | 'nav'
  /** 是否预留底部空间（tabbar 页面用），高度 = tabbar 高 + 底部安全区 */
  bottomSpace?: boolean
  /** topType='nav' 时的标题 */
  navTitle?: string
  /** topType='nav' 时是否显示返回箭头 */
  leftArrow?: boolean
}

const rootClass = computed(() => {
  const list: string[] = []
  if (props.padding)
    list.push('px-safe')
  if (props.topType === 'safe')
    list.push('pt-safe')
  return list
})
</script>

<template>
  <view :class="rootClass">
    <wd-navbar
      v-if="topType === 'nav'"
      :fixed="true"
      :placeholder="true"
      :safe-area-inset-top="true"
      :bordered="false"
      :left-arrow="leftArrow"
      :title="navTitle"
      @click-left="emit('click-left')"
    />
    <slot />
    <view v-if="bottomSpace" class="fg-page__tabbar-space" />
  </view>
</template>

<style scoped lang="scss">
.fg-page__tabbar-space {
  height: calc(var(--tabbar-height, 50px) + var(--safe-area-bottom, 0px));
}
</style>
