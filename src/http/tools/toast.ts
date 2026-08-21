export const HTTP_ERROR_TOAST_EVENT = 'http:error-toast'

/** 交由页面布局中的 Wot UI Toast 显示请求错误。 */
export function showHttpErrorToast(message: string) {
  uni.$emit(HTTP_ERROR_TOAST_EVENT, message)
}
