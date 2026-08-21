import path from 'node:path'
import process from 'node:process'
import vue from '@vitejs/plugin-vue'
import { startVitest } from 'vitest/node'

const args = process.argv.slice(2)
const watch = args.includes('--watch')
const filters = args.filter(arg => arg !== '--watch')

const context = await startVitest('test', filters, {
  config: false,
  root: process.cwd(),
  run: !watch,
  watch,
  environment: 'jsdom',
  globals: true,
  setupFiles: ['src/test-setup.ts'],
  include: ['src/**/*.{test,spec}.{ts,tsx}'],
  exclude: ['node_modules', 'src/uni_modules/**'],
  isolate: false,
}, {
  plugins: [vue()],
  resolve: {
    alias: {
      '@': path.resolve(process.cwd(), 'src'),
      '@img': path.resolve(process.cwd(), 'src/static/images'),
    },
  },
})

if (!context) {
  process.exitCode = 1
}
else if (!watch) {
  const hasFailedSuite = context.state.getFiles().some(file => file.result?.state === 'fail')
  await context.close()
  if (hasFailedSuite)
    process.exitCode = 1
}
