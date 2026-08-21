import type { ILoginForm } from '@/api/login'
import type { IDoubleTokenRes } from '@/api/types/login'
import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import {
  login as _login,
  logout as _logout,
  refreshToken as _refreshToken,
  wxLogin as _wxLogin,
  getWxCode,
} from '@/api/login'
import { useUserStore } from './user'

function emptyTokenInfo(): IDoubleTokenRes {
  return {
    accessToken: '',
    refreshToken: '',
    expiresTime: '',
  }
}

function toTimestamp(expiresTime: IDoubleTokenRes['expiresTime']) {
  if (!expiresTime)
    return 0

  if (typeof expiresTime === 'number')
    return expiresTime < 1_000_000_000_000 ? expiresTime * 1000 : expiresTime

  const timestamp = new Date(expiresTime).getTime()
  return Number.isNaN(timestamp) ? 0 : timestamp
}

export const useTokenStore = defineStore(
  'token',
  () => {
    const tokenInfo = ref<IDoubleTokenRes>(emptyTokenInfo())

    const accessToken = computed(() => tokenInfo.value.accessToken)
    const hasLogin = computed(() => Boolean(accessToken.value))

    function setTokenInfo(value: IDoubleTokenRes) {
      tokenInfo.value = value
    }

    function shouldRefreshAccessToken(bufferMs = 5 * 60 * 1000) {
      const expiresAt = toTimestamp(tokenInfo.value.expiresTime)
      return Boolean(accessToken.value && expiresAt && expiresAt - Date.now() <= bufferMs)
    }

    function clearSession() {
      tokenInfo.value = emptyTokenInfo()
      uni.removeStorageSync('token')
      useUserStore().clearUserInfo()
    }

    async function postLogin(value: IDoubleTokenRes) {
      setTokenInfo(value)
      await useUserStore().fetchUserInfo()
    }

    async function login(loginForm: ILoginForm) {
      const result = await _login(loginForm)
      await postLogin(result)
      uni.showToast({ title: '登录成功', icon: 'success' })
      return result
    }

    async function wxLogin() {
      const { code } = await getWxCode()
      const result = await _wxLogin({ code })
      await postLogin(result)
      uni.showToast({ title: '登录成功', icon: 'success' })
      return result
    }

    async function logout() {
      try {
        if (accessToken.value)
          await _logout()
      }
      finally {
        clearSession()
      }
    }

    async function refreshToken() {
      const currentRefreshToken = tokenInfo.value.refreshToken
      if (!currentRefreshToken)
        throw new Error('No refresh token available')

      const result = await _refreshToken(currentRefreshToken)
      setTokenInfo(result)
      return result
    }

    return {
      accessToken,
      clearSession,
      hasLogin,
      login,
      logout,
      refreshToken,
      setTokenInfo,
      shouldRefreshAccessToken,
      tokenInfo,
      wxLogin,
    }
  },
  {
    persist: true,
  },
)
