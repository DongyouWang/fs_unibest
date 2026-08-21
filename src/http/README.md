# Alova 请求

项目统一使用 `src/http/alova.ts` 中的 Alova 实例。UniApp Adapter 底层分别调用 `uni.request`、`uni.uploadFile` 和 `uni.downloadFile`。

请求层与 `fs_platform` 保持下列契约：

- `code === 0` 表示业务成功，调用方直接获取 `data`。
- 通过 `Authorization: Bearer <accessToken>` 鉴权。
- 登录返回 `accessToken`、`refreshToken` 和绝对过期时间 `expiresTime`。
- accessToken 过期前 5 分钟主动刷新；401 时自动刷新并重放等待中的请求。
- GET 默认不缓存，需要缓存时由接口显式配置 `cacheFor`。

## 基本请求

```ts
import { http } from '@/http/alova'

export function getUserInfo() {
  return http.Get<UserInfo>('/system/auth/get-permission-info')
}

export function updateUser(data: UpdateUserParams) {
  return http.Put('/system/user/update', data)
}
```

请求返回 Alova `Method`，可以直接 `await`，也可以取消：

```ts
const method = http.Get<UserInfo>('/system/user/get', {
  params: { id: 1 },
})

const pendingRequest = method.send()
method.abort()
await pendingRequest
```

需要自行提示错误时：

```ts
http.Get('/system/user/get', {
  meta: { hideErrorToast: true },
})
```

## 上传和下载

```ts
import { download, upload } from '@/http/alova'

const uploadMethod = upload<UploadResult>('/infra/file/upload', {
  filePath,
  formData: { directory: 'avatar' },
})
uploadMethod.onUpload(({ loaded, total }) => {
  console.log(loaded / total)
})

const downloadMethod = download('/system/user/export-excel', {
  params: { status: 0 },
})
downloadMethod.onDownload(({ loaded, total }) => {
  console.log(loaded / total)
})
```
