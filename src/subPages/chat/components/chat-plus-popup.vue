<script setup lang="ts">
defineOptions({ name: 'ChatPlusPopup' })

const props = defineProps<{ modelValue: boolean }>()
const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
}>()

function close() {
  emit('update:modelValue', false)
}
/** 点击功能选项（图片/拍摄/文件）：关弹层 + 占位提示 */
function onPickOption(type: 'image' | 'camera' | 'file') {
  close()
  const names = { image: '图片', camera: '拍摄', file: '文件' }
  // TODO: 接入真实的图片/拍摄/文件选择
  uni.showToast({ title: `${names[type]}功能开发中`, icon: 'none' })
}
</script>

<template>
  <!-- custom-style 把面板底色(含底部安全区)设为 --fs-popup-bg,与内容统一 -->
  <wd-popup
    :model-value="modelValue"
    position="bottom"
    round
    safe-area-inset-bottom
    custom-style="background-color: var(--fs-popup-bg)"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <view class="bg-[var(--fs-popup-bg)] px-4 pb-2 pt-6">
      <!-- 功能选项区：3 个纯白按钮，从左到右固定尺寸，图标在上、文字在下 -->
      <view class="flex gap-3">
        <view class="flex-col-center h-20 w-20 rounded-xl bg-white" @click="onPickOption('image')">
          <view class="i-carbon-image text-28px text-black" />
          <text class="mt-2 text-xs text-black">图片</text>
        </view>
        <view class="flex-col-center h-20 w-20 rounded-xl bg-white" @click="onPickOption('camera')">
          <view class="i-carbon-camera text-28px text-black" />
          <text class="mt-2 text-xs text-black">拍摄</text>
        </view>
        <view class="flex-col-center h-20 w-20 rounded-xl bg-white" @click="onPickOption('file')">
          <view class="i-carbon-document-add text-28px text-black" />
          <text class="mt-2 text-xs text-black">文件</text>
        </view>
      </view>
      <!-- 分割空隙：无分割线 -->
      <view class="h-4" />
      <!-- 取消按钮：独占整行，大热区，无背景继承弹层底色 -->
      <view class="flex items-center justify-center py-5" @click="close">
        <text class="text-base text-black">取消</text>
      </view>
    </view>
  </wd-popup>
</template>
