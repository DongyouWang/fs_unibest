export type PageInstance = Page.PageInstance<AnyObject, object> & {
  $page: Page.PageInstance<AnyObject, object> & { fullPath: string }
}

export function getLastPage() {
  const pages = getCurrentPages()
  return pages[pages.length - 1] as PageInstance
}
