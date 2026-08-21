import type { ITenantResult } from './types/tenant'
import { http } from '@/http/alova'

/** 根据域名获取租户信息。 */
export function getTenantByWebsite(website: string) {
  return http.Get<ITenantResult>(
    '/system/tenant/get-by-website',
    {
      params: { website },
      meta: { authRole: 'visitor' },
    },
  )
}
