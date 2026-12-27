// 生成 PWA 需要的 PNG 图标：用 Playwright 驱动本机的 Edge，把 SVG 画成指定位数的图片。
// 用法：node scripts/make-icons.mjs
import { chromium } from 'playwright'
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const outDir = path.join(root, 'public', 'icons')

// 双八分音符图形（温柔风：雾蓝底、奶油色音符）
const NOTE_PATH = 'M40 14v24.5a7.5 7.5 0 1 1-3-6V22l-13 3v17.5a7.5 7.5 0 1 1-3-6V20z'

function iconSvg({ size, maskable = false, rounded = true }) {
  const scale = maskable ? 6.2 : 8
  const offset = maskable ? 58 : 0
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 512 512">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#b4cad4"/>
      <stop offset="1" stop-color="#8fa8b8"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.3" cy="0.25" r="0.9">
      <stop offset="0" stop-color="#ffffff" stop-opacity="0.28"/>
      <stop offset="1" stop-color="#ffffff" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="512" height="512" rx="${rounded ? 116 : 0}" fill="url(#bg)"/>
  <rect width="512" height="512" rx="${rounded ? 116 : 0}" fill="url(#glow)"/>
  <g transform="translate(${offset} ${offset + 6}) scale(${scale})" fill="#fff8ee">
    <path d="${NOTE_PATH}"/>
  </g>
</svg>`
}

async function render(svg, file, size) {
  const browser = await chromium.launch({ channel: 'msedge', headless: true })
  try {
    const page = await browser.newPage({
      viewport: { width: size, height: size },
      deviceScaleFactor: 1,
    })
    await page.setContent(
      `<!doctype html><html><body style="margin:0;background:transparent">${svg}</body></html>`,
    )
    await page.screenshot({ path: file, omitBackground: true })
  } finally {
    await browser.close()
  }
}

await mkdir(outDir, { recursive: true })
await writeFile(
  path.join(root, 'public', 'favicon.svg'),
  iconSvg({ size: 64, rounded: true }),
  'utf8',
)
await render(iconSvg({ size: 192 }), path.join(outDir, 'icon-192.png'), 192)
await render(iconSvg({ size: 512 }), path.join(outDir, 'icon-512.png'), 512)
await render(
  iconSvg({ size: 512, maskable: true, rounded: false }),
  path.join(outDir, 'maskable-512.png'),
  512,
)
console.log(
  '图标已生成：public/icons/icon-192.png、icon-512.png、maskable-512.png，public/favicon.svg',
)
