// Vue Router 路由拦截（主要服务于 H5 端；微信小程序端走 src/router/interceptor.ts）
// 单页面壳架构下 tab 切换在壳页内完成，此处不再需要 tabbarStore 同步
export const permission = {
  install(router) {
    router.beforeEach((to, from, next) => {
      next()
    })
  },
}
