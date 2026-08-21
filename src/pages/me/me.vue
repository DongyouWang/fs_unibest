<script setup lang="ts">
import { getTenantByWebsite } from '@/api/tenant'

defineOptions({ name: 'MeContent' })

/** 接口测试：根据域名获取租户信息，展示返回的 id / name 与请求结果 */
const website = ref('localhost:5666')
const tenantLoading = ref(false)
// 请求状态：idle 未请求 / success 成功 / fail 失败
const tenantStatus = ref<'idle' | 'success' | 'fail'>('idle')
const tenantId = ref<number | null>(null)
const tenantName = ref('')
const tenantError = ref('')

async function getTenant() {
  const domain = website.value.trim()
  if (!domain) {
    tenantError.value = '请先输入域名'
    tenantStatus.value = 'fail'
    return
  }
  tenantLoading.value = true
  tenantStatus.value = 'idle'
  try {
    const res = await getTenantByWebsite(domain)
    tenantId.value = res?.id ?? null
    tenantName.value = res?.name ?? ''
    tenantStatus.value = 'success'
  }
  catch (e) {
    tenantError.value = (e as { message?: string })?.message ?? String(e)
    tenantStatus.value = 'fail'
  }
  finally {
    tenantLoading.value = false
  }
}
</script>

<template>
  <view class="py-6">
    <!-- 接口测试：根据域名获取租户信息 -->
    <view class="mt-8 rounded-xl bg-white p-4">
      <view class="text-base font-medium">
        接口测试：根据域名获取租户信息
      </view>
      <input
        v-model="website"
        class="mt-3 h-10 rounded-lg bg-gray-100 px-4 text-sm"
        type="text"
        placeholder="请输入域名，如 example.com"
        placeholder-class="text-gray-400"
      >
      <wd-button size="small" block class="mt-3" :loading="tenantLoading" @click="getTenant">
        获取租户信息
      </wd-button>

      <!-- 请求结果 -->
      <view class="mt-3 rounded-lg bg-gray-50 p-3">
        <text class="text-xs">
          响应数据：
        </text>
        <view class="mt-1 text-xs text-gray-600">
          id：{{ tenantId ?? '--' }}
        </view>
        <view class="text-xs text-gray-600">
          name：{{ tenantName || '--' }}
        </view>
      </view>
    </view>
  </view>
</template>
