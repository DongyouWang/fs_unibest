import type { UniappConfig } from '@alova/adapter-uniapp'

export type AuthRole = 'login' | 'logout' | 'refreshToken' | 'visitor'

export interface RequestMeta {
  authRole?: AuthRole
  hideErrorToast?: boolean
  /** 仅供鉴权队列在刷新失败时中止本轮请求。 */
  authenticationFailed?: boolean
  /** 防止同一请求在刷新后仍返回 401 时循环刷新。 */
  authenticationRefreshAttempted?: boolean
}

/** 上传、下载等请求辅助方法共用的配置。 */
export type HttpRequestOptions = Partial<UniappConfig> & {
  headers?: Record<string, any>
  meta?: RequestMeta
  params?: Record<string, any> | string
}

export interface HttpError<T = any> {
  type: 'business' | 'auth' | 'http' | 'network'
  code?: number
  statusCode?: number
  message: string
  data?: T
  raw?: unknown
}

export interface IResponse<T = any> {
  code: number
  data: T
  message?: string
  msg?: string
  [key: string]: any
}

export interface PageParams {
  pageNo: number
  pageSize: number
  [key: string]: any
}

export interface PageResult<T> {
  list: T[]
  total: number
}
