<script setup lang="ts">
defineOptions({ name: 'ChatWelcome' })

defineProps<{ questions: string[] }>()
const emit = defineEmits<{ (e: 'ask', text: string): void }>()
</script>

<template>
  <view class="px-6 pb-10 pt-10">
    <!-- 智能体头像：渐变光环旋转 + 内圈虚化 + 图标投影（参考网页版 ai-chat-welcome.vue） -->
    <view class="flex justify-center">
      <view class="ai-welcome__avatar-wrapper relative h-20 w-20 inline-flex items-center justify-center rounded-full">
        <view class="ai-welcome__avatar-ring absolute inset-0 rounded-full" />
        <view class="ai-welcome__avatar-inner absolute inset-2 rounded-full" />
        <view class="ai-welcome__avatar-icon i-my-icons-ai-spark relative z-[1] text-36px" />
      </view>
    </view>
    <!-- 大标题 -->
    <view class="mt-8 text-center text-2xl text-[var(--fs-text)] font-bold">
      Hi~ 我是小易
    </view>
    <!-- 描述正文 -->
    <view class="mt-3 text-center text-sm text-[var(--fs-text)] leading-relaxed">
      你身边的电力交易智能助手，尽管问～
    </view>
    <!-- 浅灰色虚线分割线 -->
    <view class="mt-6 border-t border-[var(--fs-border)] border-dashed" />
    <!-- 灰色小标题 -->
    <view class="mt-6 text-xs text-[var(--fs-text-grey)]">
      常用快捷提问
    </view>
    <!-- 示例提问气泡卡片 -->
    <view class="mt-4">
      <view
        v-for="q in questions"
        :key="q"
        class="mb-3 rounded-2xl bg-white px-3 py-2 text-sm text-[var(--fs-text)] shadow-sm"
        @click="emit('ask', q)"
      >
        {{ q }}
      </view>
    </view>
    <!-- 下方留白：空白区域一直延伸到输入框上方，不放任何其他元素 -->
  </view>
</template>

<style lang="scss">
/* AI 智能体头像：渐变光环旋转 + 内圈虚化 + 图标投影 */
@keyframes ai-avatar-spin {
  to {
    transform: rotate(360deg);
  }
}

.ai-welcome__avatar-ring {
  background-image: linear-gradient(rgb(186, 66, 255) 35%, rgb(0, 225, 255));
  box-shadow:
    0 -5px 20px 0 rgb(186, 66, 255),
    0 5px 20px 0 rgb(0, 225, 255);
  filter: blur(1px);
  animation: ai-avatar-spin 1.7s linear infinite;
}

.ai-welcome__avatar-inner {
  background-color: #fff;
  filter: blur(10px);
}

.ai-welcome__avatar-icon {
  color: #5d86ed;
  filter: drop-shadow(0 2px 8px rgba(9, 87, 222, 0.4));
}
</style>
