import fs from 'node:fs'
import path from 'node:path'
import process from 'node:process'

const iconDirectory = path.resolve(
  process.cwd(),
  'node_modules/@wot-ui/ui/components/wd-icon',
)
const indexStylesheetPath = path.join(iconDirectory, 'index.scss')
const iconfontStylesheetPath = path.join(iconDirectory, 'iconfont.scss')
const fontPath = path.join(iconDirectory, 'iconfont.ttf')

let localIconStylesheet: string | undefined

function getLocalIconStylesheet() {
  if (localIconStylesheet)
    return localIconStylesheet

  const indexSource = fs.readFileSync(indexStylesheetPath, 'utf8')
    .replace('@use \'./iconfont.scss\' as *;', '')
  const iconfontSource = fs.readFileSync(iconfontStylesheetPath, 'utf8')
  const glyphStart = iconfontSource.indexOf('.wd-icon-expand:before')
  if (glyphStart < 0)
    throw new Error('无法识别 Wot UI iconfont.scss 的结构')

  const fontBase64 = fs.readFileSync(fontPath).toString('base64')
  localIconStylesheet = `${indexSource}

@font-face {
  font-family: 'wd-icons';
  src: url('data:font/truetype;base64,${fontBase64}') format('truetype');
  font-weight: normal;
  font-style: normal;
}

${iconfontSource.slice(glyphStart)}`
  return localIconStylesheet
}

/** 仅转换 Wot UI 的 wd-icon 样式，避免小程序加载远程字体。 */
export function localWotUiFontPlugin() {
  return {
    name: 'local-wot-ui-font',
    enforce: 'pre' as const,
    transform(source: string, id: string) {
      if (id.includes('?'))
        return null

      const normalizedId = id.replaceAll('\\', '/')
      if (!normalizedId.endsWith('/@wot-ui/ui/components/wd-icon/wd-icon.vue'))
        return null

      const styleImport = '@use \'./index.scss\';'
      if (!source.includes(styleImport))
        throw new Error('无法识别 Wot UI wd-icon.vue 的样式入口')

      return {
        code: source.replace(styleImport, getLocalIconStylesheet()),
        map: null,
      }
    },
  }
}
