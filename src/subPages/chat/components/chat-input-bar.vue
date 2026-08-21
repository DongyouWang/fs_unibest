<script setup lang="ts">
defineOptions({ name: 'ChatInputBar' })

const props = defineProps<{ loading: boolean }>()
const emit = defineEmits<{
  (e: 'send', text: string): void
  (e: 'plus'): void
}>()

/** 输入文字 */
const text = ref('')
/** 输入模式：true = 语音输入，false = 文字输入 */
const isVoiceMode = ref(false)
/** 语音输入：是否正在按住录音（占位交互，真实录音待接入） */
const isRecording = ref(false)

function onMic() {
  isVoiceMode.value = !isVoiceMode.value
}
function onRecordStart() {
  isRecording.value = true
}
function onRecordEnd() {
  if (!isRecording.value) {
    return
  }
  isRecording.value = false
  uni.showToast({ title: '语音发送（演示）', icon: 'none' })
}
function onSend() {
  if (props.loading) {
    return
  }
  const t = text.value.trim()
  if (!t) {
    return
  }
  emit('send', t)
  text.value = ''
}
function onPlus() {
  emit('plus')
}
</script>

<template>
  <view class="shrink-0 px-4 pt-3 pb-safe">
    <view class="flex items-center">
      <!-- 左侧：独立圆形空心黑色边框按钮，点击切换文字输入 ↔ 语音输入 -->
      <view
        class="center shrink-0 border-[2px] border-black rounded-full border-solid p-1"
        @click="onMic"
      >
        <view
          class="text-18px text-black"
          :class="isVoiceMode ? 'i-my-icons-keyboard' : 'i-my-icons-voice-wave'"
        />
      </view>
      <!-- 中间：文字输入模式 → 白色圆角输入框 -->
      <view
        v-if="!isVoiceMode"
        class="mx-3 h-10 flex flex-1 items-center rounded-lg bg-white px-3 shadow-sm"
      >
        <input
          v-model="text"
          class="w-full text-sm"
          type="text"
          confirm-type="send"
          placeholder="可按住 换文字"
          placeholder-class="text-[var(--fs-text-placeholder)]"
          :adjust-position="true"
          :cursor-spacing="20"
          @confirm="onSend"
        >
      </view>
      <!-- 中间：语音输入模式 → 按住说话按钮（微信式按住交互） -->
      <view
        v-else
        class="mx-3 h-10 flex flex-1 items-center justify-center border border-black rounded-lg border-solid"
        :class="{ 'opacity-70': isRecording }"
        @touchstart="onRecordStart"
        @touchend="onRecordEnd"
        @touchcancel="onRecordEnd"
      >
        <text class="text-sm text-[var(--fs-text)]">{{ isRecording ? '松开 结束' : '按住说话' }}</text>
      </view>
      <!-- 右侧：独立圆形空心黑色边框按钮（加号），与输入框并排 -->
      <view
        class="center shrink-0 border-[2px] border-black rounded-full border-solid p-1"
        @click="onPlus"
      >
        <view class="i-my-icons-add text-18px text-black" />
      </view>
    </view>
    <!-- 免责提示 -->
    <view class="mt-2 pb-1 text-center text-10px text-[var(--fs-text-grey)]">
      内容由 AI 生成，仅供参考
    </view>
  </view>
</template>
