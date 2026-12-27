import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'
import { VitePWA } from 'vite-plugin-pwa'

type PwaOptions = NonNullable<Parameters<typeof VitePWA>[0]>

// 部署在子路径（例如 GitHub Pages 的 https://用户名.github.io/仓库名/）时，
// 构建前设置环境变量 BASE_PATH=/仓库名/；本地预览保持默认 '/'。
// Git Bash 会把以斜杠开头的环境值改写成 Windows 路径（例如 /repo/ 变成 D:/software/Git/repo/），这里只保留最后一段
const rawBase = process.env.BASE_PATH ?? '/'
const basePath = /^[A-Za-z]:\//.test(rawBase)
  ? `/${rawBase.split('/').filter(Boolean).pop()}/`
  : rawBase

const pwaOptions: PwaOptions = {
  registerType: 'prompt',
  includeAssets: ['favicon.svg', 'icons/*.png'],
  manifest: {
    name: '乐理日课',
    short_name: '乐理日课',
    description: '离线可用的乐理自学与每日练习：乐理课程、练耳、虚拟钢琴、12 孔陶笛指法。',
    lang: 'zh-CN',
    start_url: '.',
    scope: '.',
    display: 'standalone',
    theme_color: '#f8f3ec',
    background_color: '#f8f3ec',
    categories: ['education', 'music'],
    icons: [
      { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: 'icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  },
  workbox: {
    globPatterns: ['**/*.{js,css,html,svg,png,webmanifest}'],
    // abcjs 这类乐谱渲染库打包后单个文件可能超过 Workbox 默认的 2MB 上限
    maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
    cleanupOutdatedCaches: true,
  },
  devOptions: { enabled: false },
}

export default defineConfig({
  base: basePath,
  // npm 运行脚本时会自动设置 npm_package_version；其他场合退回固定值
  define: {
    __APP_VERSION__: JSON.stringify(process.env.npm_package_version ?? '0.1.0'),
  },
  plugins: [react(), VitePWA(pwaOptions)],
  build: {
    target: 'es2020',
    chunkSizeWarningLimit: 1500,
  },
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
    fileParallelism: true,
  },
})
