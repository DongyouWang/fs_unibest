<script setup lang="ts">
import type { ChatMessage } from '../types'

defineOptions({ name: 'ChatMessageList' })

defineProps<{ messages: ChatMessage[], loading: boolean }>()

function copyMessage(msg: ChatMessage) {
  uni.setClipboardData({
    data: msg.content,
    success: () => {
      uni.showToast({ title: '已复制', icon: 'none' })
    },
  })
}
</script>

<template>
  <view class="px-4 py-4">
    <view
      v-for="msg in messages"
      :key="msg.id"
      class="mb-4 flex flex-col"
      :class="msg.role === 'user' ? 'items-end' : 'items-start'"
    >
      <view
        class="max-w-[70%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-sm"
        :class="msg.role === 'user' ? 'rounded-tr-sm bg-primary text-white' : 'rounded-tl-sm bg-white text-[var(--fs-text)]'"
      >
        <text>{{ msg.content }}</text>
      </view>
      <view class="mt-1 flex items-center gap-1.5">
        <view class="h-5 w-5 flex items-center justify-center rounded-full bg-gray-100" @click="copyMessage(msg)">
          <view class="i-carbon-copy text-12px text-gray-400" />
        </view>
        <text class="text-10px text-[var(--fs-text-grey)]">{{ msg.time }}</text>
      </view>
    </view>
    <view v-if="loading" class="flex justify-start">
      <view class="max-w-[70%] rounded-2xl rounded-tl-sm bg-white px-4 py-2.5 text-sm text-[var(--fs-text-grey)] shadow-sm">
        <text>小易正在输入…</text>
      </view>
    </view>
    <view class="h-4" />
  </view>
</template>
