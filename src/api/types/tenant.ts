/** 租户信息。 */
export interface ITenantResult {
  id: number
  name: string
  packageId: number
  contactName: string
  contactMobile: string
  accountCount: number
  expireTime: string
  websites?: string[]
  status: number
  createTime: string
}
