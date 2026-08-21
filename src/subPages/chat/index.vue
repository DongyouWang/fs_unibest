<script lang="ts" setup>
import dayjs from 'dayjs'
import type { ChatMessage } from './types'
import ChatWelcome from './components/chat-welcome.vue'
import ChatMessageList from './components/chat-message-list.vue'
import ChatInputBar from './components/chat-input-bar.vue'
import ChatPlusPopup from './components/chat-plus-popup.vue'

definePage({
  style: {
    // 自定义导航栏（wd-navbar）
    navigationStyle: 'custom',
    navigationBarTitleText: '元宝',
  },
})

/** 示例提问（电力交易决策相关，点击直接发起提问） */
const exampleQuestions = [
  '今日电站收益情况',
  '预测一下各省气象',
  '中长期电力交易策略该怎么制定？',
]

let nextId = 1
const messages = ref<ChatMessage[]>([])
const loading = ref(false)
const scrollIntoViewId = ref('')

/** 尚未发送过用户消息时展示欢迎页 */
const showWelcome = computed(() => !messages.value.some(m => m.role === 'user'))

function nowTime() {
  return dayjs().format('HH:mm')
}

/** 点击示例卡片：直接发起提问（加入聊天记录；真实 AI 请求待接入） */
function useExample(text: string) {
  if (loading.value) {
    return
  }
  sendMessage(text)
}

function sendMessage(content: string) {
  const text = content.trim()
  if (!text || loading.value) {
    return
  }
  messages.value.push({ id: nextId++, role: 'user', content: text, time: nowTime() })
  scrollToBottom()
  loading.value = true
  // TODO: 接入真实 AI 接口，当前为演示回复
  setTimeout(() => {
    messages.value.push({
      id: nextId++,
      role: 'assistant',
      content: '收到你的问题啦～ 我目前是演示模式，真实 AI 能力接入中，稍后为你解答！',
      time: nowTime(),
    })
    loading.value = false
    scrollToBottom()
  }, 600)
}

/** 滚动到底：scroll-into-view 定位到页面级底部锚点（锚点在子组件外，可被 scroll-view 找到）；先清空再设值确保每次都触发 */
function scrollToBottom() {
  scrollIntoViewId.value = ''
  setTimeout(() => {
    scrollIntoViewId.value = 'chat-bottom'
  }, 50)
}

/** 滚动跟踪（供「回到顶部/回到底部」按钮显隐） */
const scrollDistance = ref(0)
const scrollHeight = ref(0)
/** 滚动超过 200px 时显示「回到顶部」 */
const showTopBtn = computed(() => scrollDistance.value > 200)
/** 未在底部时显示「回到底部」（粗估可视高度 800px，可按真机调整） */
const showBottomBtn = computed(() => scrollHeight.value - scrollDistance.value > 800)

function onScroll(e: { detail: { scrollTop?: number, scrollHeight?: number } }) {
  scrollDistance.value = e.detail.scrollTop ?? 0
  scrollHeight.value = e.detail.scrollHeight ?? 0
}

/** 回到顶部 */
function scrollToTop() {
  scrollIntoViewId.value = ''
  setTimeout(() => {
    scrollIntoViewId.value = 'chat-top'
  }, 50)
}

/** 底部「+」弹出层显隐 */
const showPlusPopup = ref(false)
/** 输入区右侧「+」：弹出底部功能面板 */
function onPlus() {
  showPlusPopup.value = true
}
/** 汉堡菜单：页面由 navigateTo 进入，先做返回 */
function goBack() {
  uni.navigateBack()
}
</script>

<template>
  <view class="chat-page h-screen flex flex-col bg-[var(--fs-bg-grey)]">
    <!-- ============ 顶部导航栏（wd-navbar） ============ -->
    <wd-navbar
      title="小易"
      :fixed="true"
      :placeholder="true"
      :safe-area-inset-top="true"
      :bordered="false"
      custom-style="background-color: #fff"
    >
      <template #left>
        <view class="flex items-center gap-5">
          <view class="i-my-icons-menu-line2 text-18px" @click="goBack" />
          <view class="i-my-icons-add text-18px" @click="onPlus" />
        </view>
      </template>
    </wd-navbar>

    <!-- ============ 主体：欢迎页 / 聊天记录列表 ============ -->
    <!-- min-h-0：允许 scroll-view 收缩到可用高度并内部滚动，避免内容把底部输入区挤出屏幕 -->
    <scroll-view
      class="min-h-0 flex-1"
      scroll-y
      :scroll-into-view="scrollIntoViewId"
      :scroll-with-animation="true"
      @scroll="onScroll"
    >
      <!-- 顶部锚点：scroll-into-view 目标 -->
      <view id="chat-top" class="h-1" />
      <ChatWelcome v-if="showWelcome" :questions="exampleQuestions" @ask="useExample" />
      <ChatMessageList v-else :messages="messages" :loading="loading" />
      <!-- 底部锚点：scroll-into-view 目标（页面级节点，在子组件外，可被 scroll-view 找到） -->
      <view id="chat-bottom" class="h-1" />
    </scroll-view>

    <!-- 回到顶部 / 回到底部 悬浮按钮（scroll-view 内部滚动，wd-backtop 页面级滚动不适用，自绘） -->
    <view class="fixed right-6 z-50 flex flex-col gap-3" style="bottom: 220rpx">
      <view
        v-if="showTopBtn"
        class="h-10 w-10 flex items-center justify-center rounded-md bg-white shadow-lg"
        @click="scrollToTop"
      >
        <view class="i-my-icons-to-top text-20px text-[var(--fs-text)]" />
      </view>
      <view
        v-if="showBottomBtn"
        class="h-10 w-10 flex items-center justify-center rounded-md bg-white shadow-lg"
        @click="scrollToBottom"
      >
        <view class="i-my-icons-to-bottom text-20px text-[var(--fs-text)]" />
      </view>
    </view>

    <!-- ============ 底部输入区 ============ -->
    <ChatInputBar :loading="loading" @send="sendMessage" @plus="onPlus" />

    <!-- ============ 底部「+」弹出层 ============ -->
    <ChatPlusPopup v-model="showPlusPopup" />
  </view>
</template>
