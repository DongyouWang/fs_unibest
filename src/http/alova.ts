import type { uniappRequestAdapter } from '@alova/adapter-uniapp'
import type { Method } from 'alova'
import type { HttpError, HttpRequestOptions, IResponse, RequestMeta } from './types'
import AdapterUniapp from '@alova/adapter-uniapp'
import { createAlova } from 'alova'
import { createServerTokenAuthentication } from 'alova/client'
import VueHook from 'alova/vue'
import { useTokenStore } from '@/store/token'
import { getEnvBaseUrl } from '@/utils/env'
import { toLoginPage } from '@/utils/toLoginPage'
import { createHttpError, getResponseMessage, HttpErrorType, ResultEnum, ShowMessage } from './tools/enum'
import { showHttpErrorToast } from './tools/toast'

declare module 'alova' {
  interface AlovaCustomTypes {
    meta: RequestMeta
  }
}

type UniResponse = UniNamespace.RequestSuccessCallbackResult
  | UniNamespace.UploadFileSuccessCallbackResult
  | UniNamespace.DownloadSuccessData

let proactiveRefreshPromise: Promise<unknown> | null = null
let authenticationFailureHandled = false
let authenticationWaitingList: Array<{ method: Method, resolve: () => void }> = []

function getRequestBaseUrl() {
  // 仅微信小程序：按 envVersion（develop/trial/release）切换 baseURL
  return getEnvBaseUrl()
}

function parseResponseData(data: unknown) {
  if (typeof data !== 'string')
    return data

  try {
    return JSON.parse(data)
  }
  catch {
    return data
  }
}

function getResponseStatus(response: UniResponse) {
  return 'statusCode' in response ? response.statusCode : 0
}

function getResponseBody(response: UniResponse) {
  return 'data' in response ? parseResponseData(response.data) : undefined
}

function showError(error: HttpError, method: Method) {
  if (method.meta?.hideErrorToast)
    return

  showHttpErrorToast(error.message)
}

function handleAuthenticationFailure() {
  useTokenStore().clearSession()

  if (authenticationFailureHandled)
    return

  authenticationFailureHandled = true
  showHttpErrorToast('登录已过期，请重新登录')
  toLoginPage({ mode: 'reLaunch' })
  setTimeout(() => {
    authenticationFailureHandled = false
  }, 1000)
}

async function refreshAccessToken() {
  if (!proactiveRefreshPromise) {
    proactiveRefreshPromise = useTokenStore().refreshToken().finally(() => {
      proactiveRefreshPromise = null
    })
  }
  return proactiveRefreshPromise
}

const authentication = createServerTokenAuthentication<
  typeof VueHook,
  typeof uniappRequestAdapter
>({
  visitorMeta: { authRole: 'visitor' },
  assignToken: (method) => {
    const token = useTokenStore().accessToken
    method.config.headers = {
      Accept: 'application/json, text/plain, */*',
      ...method.config.headers,
    }
    if (method.meta?.authRole === 'refreshToken' || !token)
      delete method.config.headers.Authorization
    else
      method.config.headers.Authorization = `Bearer ${token}`
  },
  refreshTokenOnSuccess: {
    metaMatches: { authRole: 'refreshToken' },
    isExpired: (response, method) => {
      const body = getResponseBody(response) as Partial<IResponse> | undefined
      const isUnauthorized = getResponseStatus(response) === 401 || body?.code === ResultEnum.Unauthorized
      return isUnauthorized && !method.meta?.authenticationRefreshAttempted
    },
    handler: async (_response, method) => {
      try {
        await refreshAccessToken()
        method.meta = { ...method.meta, authenticationRefreshAttempted: true }
        authenticationWaitingList.forEach(({ method: waitingMethod }) => {
          waitingMethod.meta = { ...waitingMethod.meta, authenticationRefreshAttempted: true }
        })
      }
      catch {
        method.meta = { ...method.meta, authenticationFailed: true }
        authenticationWaitingList.forEach(({ method: waitingMethod }) => {
          waitingMethod.meta = { ...waitingMethod.meta, authenticationFailed: true }
        })
        handleAuthenticationFailure()
      }
    },
  },
})

authenticationWaitingList = authentication.waitingList

export const http = createAlova({
  baseURL: getRequestBaseUrl(),
  ...AdapterUniapp(),
  statesHook: VueHook,
  timeout: 60_000,
  cacheFor: { GET: 0 },
  shareRequest: true,
  beforeRequest: authentication.onAuthRequired(async (method) => {
    if (method.meta?.authenticationFailed) {
      delete method.meta.authenticationFailed
      delete method.meta.authenticationRefreshAttempted
      throw createHttpError({
        type: HttpErrorType.Auth,
        message: '登录已过期，请重新登录',
      })
    }

    const tokenStore = useTokenStore()
    const authRole = method.meta?.authRole
    const requiresAuth = !['login', 'refreshToken', 'visitor'].includes(authRole || '')

    if (requiresAuth && tokenStore.shouldRefreshAccessToken()) {
      try {
        await refreshAccessToken()
        method.config.headers.Authorization = `Bearer ${tokenStore.accessToken}`
      }
      catch (error) {
        handleAuthenticationFailure()
        throw error
      }
    }
  }),
  responded: authentication.onResponseRefreshToken({
    onSuccess(response, method) {
      const statusCode = getResponseStatus(response)
      const requestType = method.config.requestType

      if (requestType === 'download') {
        if (statusCode >= 200 && statusCode < 300)
          return response
      }

      const responseData = getResponseBody(response) as Partial<IResponse> | undefined
      if (statusCode >= 200 && statusCode < 300 && responseData?.code === ResultEnum.Success0) {
        if (method.meta)
          delete method.meta.authenticationRefreshAttempted
        return responseData.data
      }

      const isAuthError = statusCode === 401 || responseData?.code === ResultEnum.Unauthorized
      const error = createHttpError({
        type: isAuthError ? HttpErrorType.Auth : statusCode >= 200 && statusCode < 300 ? HttpErrorType.Business : HttpErrorType.Http,
        code: responseData?.code,
        statusCode,
        message: getResponseMessage(responseData, isAuthError ? '登录已过期，请重新登录' : ShowMessage(statusCode)),
        data: responseData?.data,
        raw: response,
      })

      if (isAuthError) {
        if (method.meta)
          delete method.meta.authenticationRefreshAttempted
        handleAuthenticationFailure()
      }
      else {
        showError(error, method)
      }
      throw error
    },
    onError(error, method) {
      const httpError = createHttpError({
        type: HttpErrorType.Network,
        message: '网络错误，换个网络试试',
        raw: error,
      })
      showError(httpError, method)
      throw httpError
    },
  }),
})

export interface UploadRequestOptions extends Omit<HttpRequestOptions, 'requestType'> {
  filePath: string
  formData?: Record<string, unknown>
  name?: string
}

export function upload<T>(url: string, options: UploadRequestOptions) {
  const { filePath, formData = {}, name = 'file', ...config } = options
  return http.Post<T>(url, {
    ...formData,
    filePath,
    name,
  }, {
    ...config,
    requestType: 'upload',
  })
}

export function download(url: string, options: Omit<HttpRequestOptions, 'requestType'> = {}) {
  return http.Get<UniNamespace.DownloadSuccessData>(url, {
    ...options,
    requestType: 'download',
  })
}
