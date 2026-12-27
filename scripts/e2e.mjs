// 端到端测试：用本机的 Microsoft Edge 真实打开构建产物，走一遍主要流程、截图，
// 并检查：离线可用、符合"可安装"标准、图标与清单正常、控制台没有报错。
//
// 用法：npm run build && npm run e2e            （完整）
//       npm run e2e -- --quick                  （只截图，用来看界面）
//       E2E_BASE=/仓库名 npm run e2e             （测试部署在子路径下的构建）
// 截图保存在 e2e-artifacts/ 目录。

import { chromium } from 'playwright'
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dist = path.join(root, 'dist')
const outDir = path.join(root, 'e2e-artifacts')
fs.rmSync(outDir, { recursive: true, force: true })
fs.mkdirSync(outDir, { recursive: true })

const quick = process.argv.includes('--quick')
let BASE = process.env.E2E_BASE ?? ''
if (/^[A-Za-z]:\//.test(BASE)) BASE = `/${BASE.split('/').filter(Boolean).pop()}` // Git Bash 的路径改写
const errors = []
const results = []
const check = (name, ok, detail = '') => {
  results.push({ name, ok })
  console.log(`${ok ? '  通过' : '  失败'}  ${name}${detail ? ` — ${detail}` : ''}`)
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.webmanifest': 'application/manifest+json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.wasm': 'application/wasm',
}

/** 一个极简的静态服务器（带 SPA 回退），只用于测试 */
function serve() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      let urlPath = decodeURIComponent(new URL(req.url, 'http://localhost').pathname)
      if (BASE && urlPath.startsWith(BASE)) urlPath = urlPath.slice(BASE.length) || '/'
      let file = path.join(dist, urlPath)
      if (!file.startsWith(dist)) {
        res.writeHead(403).end()
        return
      }
      if (!fs.existsSync(file) || fs.statSync(file).isDirectory())
        file = path.join(dist, 'index.html')
      res.writeHead(200, {
        'Content-Type': MIME[path.extname(file)] ?? 'application/octet-stream',
        'Cache-Control': 'no-cache',
      })
      fs.createReadStream(file).pipe(res)
    })
    server.listen(0, '127.0.0.1', () => resolve(server))
  })
}

const midiOf = (note) => {
  const m = /^([A-G])(#|b)?(-?\d)$/.exec(note.trim())
  if (!m) throw new Error(`bad note ${note}`)
  const base = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]]
  return (Number(m[3]) + 1) * 12 + base + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0)
}

const server = await serve()
const port = server.address().port
const base = `http://127.0.0.1:${port}${BASE}`
console.log(`测试地址：${base}`)

const browser = await chromium.launch({ channel: 'msedge', headless: true })

async function newPage(viewport, opts = {}) {
  const context = await browser.newContext({
    viewport,
    deviceScaleFactor: 2,
    acceptDownloads: true,
    ...opts,
  })
  const page = await context.newPage()
  page.on('pageerror', (e) => errors.push(`页面异常：${e.message}`))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(`控制台报错：${m.text()}`)
  })
  return { context, page }
}

const go = async (page, hash, name, fullPage = false) => {
  await page.goto(`${base}/#${hash}`)
  await page.waitForSelector('.page', { timeout: 15000 })
  await page.waitForTimeout(600)
  if (name) await page.screenshot({ path: path.join(outDir, `${name}.png`), fullPage })
}

const clickText = (page, text) => page.getByRole('button', { name: text }).first().click()

/** 做完一组小测（一律选第一个选项；点键题按谱子点键） */
async function doQuiz(page, maxSteps = 60) {
  for (let i = 0; i < maxSteps; i += 1) {
    const next = page.getByRole('button', { name: /下一题|完成|重练错题/ }).first()
    if (await next.isVisible().catch(() => false)) {
      await next.click()
      await page.waitForTimeout(300)
      if (!(await page.locator('.quiz').count())) return
      continue
    }
    if (!(await page.locator('.quiz').count())) return
    const piano = page.locator('.quiz [data-midi]')
    if (await piano.count()) {
      const notesText = await page.locator('.quiz b').first().innerText()
      for (const n of notesText
        .split('→')
        .map((s) => s.trim())
        .filter(Boolean)) {
        const midi = midiOf(n)
        const key = page.locator(`.quiz [data-midi="${midi}"]`)
        if (!(await key.count())) {
          const up = page.getByRole('button', { name: '升高八度' })
          const down = page.getByRole('button', { name: '降低八度' })
          const low = Number(await piano.first().getAttribute('data-midi'))
          await (midi > low + 12 ? up : down).click()
          await page.waitForTimeout(100)
        }
        await page.locator(`.quiz [data-midi="${midi}"]`).first().click()
        await page.waitForTimeout(120)
      }
      await page.waitForTimeout(200)
      continue
    }
    const opt = page.locator('.quiz__option:not([disabled])').first()
    if (await opt.count()) {
      await opt.click()
      await page.waitForTimeout(200)
      continue
    }
    await page.waitForTimeout(200)
  }
}

try {
  // ---------------- 手机 ----------------
  console.log('\n[手机 360×740]')
  const mobile = await newPage({ width: 360, height: 740 }, { isMobile: true, hasTouch: true })
  const m = mobile.page
  const routes = [
    ['', 'm-today'],
    ['/courses', 'm-courses'],
    ['/ear', 'm-ear'],
    ['/instruments', 'm-instruments'],
    ['/ocarina', 'm-ocarina'],
    ['/review', 'm-review'],
    ['/mistakes', 'm-mistakes'],
    ['/me', 'm-me'],
    ['/me/stats', 'm-stats'],
    ['/me/backup', 'm-backup'],
    ['/me/install', 'm-install'],
    ['/me/about', 'm-about'],
  ]
  for (const [hash, name] of routes) await go(m, hash, name)
  check('手机：各页面都能打开', (await m.locator('h1').count()) > 0)

  // 上课：读 → 小测 → 结果
  await go(m, '/lesson/w1l1', 'm-lesson', true)
  await clickText(m, /读懂了，做小测/)
  await m.waitForSelector('.quiz', { timeout: 5000 })
  await m.screenshot({ path: path.join(outDir, 'm-quiz.png') })
  await doQuiz(m)
  await m.waitForTimeout(400)
  await m.screenshot({ path: path.join(outDir, 'm-lesson-result.png') })
  const resultText = await m.locator('body').innerText()
  check('手机：完成第一课的小测并看到结果', /小测完成|这一课/.test(resultText))

  // 今日：课程任务应已标记完成
  await go(m, '', null)
  check('手机：今日页把"课程"标为完成', (await m.locator('.task-card--done').count()) >= 1)
  await m.screenshot({ path: path.join(outDir, 'm-today-after.png'), fullPage: true })

  // 复习：提前复习一张
  await go(m, '/review', null)
  const early = m.getByRole('button', { name: /提前复习/ })
  if (await early.count()) {
    await early.first().click()
    for (let i = 0; i < 30; i += 1) {
      const show = m.getByRole('button', { name: /显示答案/ })
      const opt = m.locator('.quiz__option:not([disabled])').first()
      if (await show.count()) await show.first().click()
      else if (await opt.count()) await opt.click()
      else break
      await m.waitForTimeout(150)
      const good = m.getByRole('button', { name: /记得|记住了|没记住/ })
      if (await good.count()) await good.first().click()
      await m.waitForTimeout(250)
      if (await m.getByRole('heading', { name: '复习完成' }).count()) break
    }
    check(
      '手机：提前复习能走完',
      Boolean(await m.getByRole('heading', { name: '复习完成' }).count()),
    )
    await m.screenshot({ path: path.join(outDir, 'm-review-done.png') })
  }

  // 练耳：音高比较第一级
  await go(m, '/ear', null)
  await m.locator('.ear-cat').first().click()
  await m.locator('.ear-level:not([disabled])').first().click()
  await m.waitForTimeout(900)
  for (let i = 0; i < 60; i += 1) {
    const done = m.getByRole('heading', { name: '这一组做完了' })
    if (await done.count()) break
    const opt = m.locator('.quiz__option:not([disabled])').first()
    if (await opt.count()) await opt.click()
    const next = m.getByRole('button', { name: /下一题|完成这一组/ })
    if (await next.count()) await next.first().click()
    await m.waitForTimeout(400)
  }
  check(
    '手机：练耳一组能做完',
    Boolean(await m.getByRole('heading', { name: '这一组做完了' }).count()),
  )
  await m.screenshot({ path: path.join(outDir, 'm-ear-done.png') })

  // 深色模式
  await go(m, '/me/settings', null)
  await m.getByRole('radio', { name: '深色' }).click()
  check(
    '手机：切换深色主题',
    (await m.evaluate(() => document.documentElement.dataset.theme)) === 'dark',
  )
  await go(m, '', 'm-dark-today')
  await go(m, '/lesson/w1l2', 'm-dark-lesson', true)
  await go(m, '/me/settings', null)
  await m.getByRole('radio', { name: '浅色' }).click()
  await m.getByRole('radio', { name: '跟随系统' }).click()

  // 备份导出
  await go(m, '/me/backup', null)
  const [download] = await Promise.all([
    m.waitForEvent('download', { timeout: 8000 }),
    clickText(m, /导出备份/),
  ])
  const backupText = fs.readFileSync(await download.path(), 'utf8')
  const backup = JSON.parse(backupText)
  check(
    '手机：导出备份得到合法的备份文件',
    backup.format === 'music-study-app-backup' && download.suggestedFilename().endsWith('.json'),
    download.suggestedFilename(),
  )

  // 陶笛：选一个音，听到参考音的按钮存在
  await go(m, '/ocarina', null)
  await m.locator('.ocarina-note').nth(5).click()
  check('手机：陶笛指法表能切换音', (await m.locator('.ocarina-note--active').count()) === 1)
  await m.screenshot({ path: path.join(outDir, 'm-ocarina-selected.png'), fullPage: true })

  await mobile.context.close()

  // ---------------- 电脑 ----------------
  console.log('\n[电脑 1280×800]')
  // 用"持久化"的浏览器配置目录：Playwright 默认的临时上下文算作隐身模式，浏览器会以"in-incognito"为由拒绝安装
  const profileDir = path.join(outDir, 'profile')
  const dctx = await chromium.launchPersistentContext(profileDir, {
    channel: 'msedge',
    headless: true,
    viewport: { width: 1280, height: 800 },
    deviceScaleFactor: 2,
    acceptDownloads: true,
  })
  const d = dctx.pages()[0] ?? (await dctx.newPage())
  d.on('pageerror', (e) => errors.push(`页面异常：${e.message}`))
  d.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`控制台报错：${msg.text()}`)
  })
  await go(d, '', 'd-today')
  await go(d, '/courses', 'd-courses')
  await go(d, '/lesson/w1l1', 'd-lesson', true)
  await go(d, '/ear', 'd-ear')
  await d.locator('.ear-cat').nth(2).click()
  await d.screenshot({ path: path.join(outDir, 'd-ear-open.png'), fullPage: true })
  await go(d, '/instruments', 'd-instruments', true)
  await go(d, '/ocarina', 'd-ocarina', true)
  await go(d, '/me/about', 'd-about', true)
  check(
    '电脑：页面宽度没有出现横向滚动条',
    await d.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1),
  )
  check('电脑：侧边栏可见', await d.locator('.sidebar').isVisible())

  if (!quick) {
    // 安装清单与图标
    const manifest = await d.evaluate(async () => {
      const link = document.querySelector('link[rel="manifest"]')
      const res = await fetch(link.href)
      return { href: link.href, data: await res.json() }
    })
    const iconsOk = await d.evaluate(async (icons) => {
      const out = []
      for (const i of icons) {
        const res = await fetch(new URL(i.src, location.href).href)
        out.push({ size: i.sizes, type: res.headers.get('content-type'), ok: res.ok })
      }
      return out
    }, manifest.data.icons)
    const sizes = manifest.data.icons.map((i) => i.sizes)
    check(
      '清单包含 192 与 512 图标',
      sizes.includes('192x192') && sizes.includes('512x512'),
      sizes.join(', '),
    )
    check(
      '图标文件都能取到且是 PNG',
      iconsOk.every((i) => i.ok && i.type === 'image/png'),
      JSON.stringify(iconsOk),
    )
    check(
      '清单有名称、主题色、独立显示模式',
      Boolean(manifest.data.name) &&
        Boolean(manifest.data.theme_color) &&
        manifest.data.display === 'standalone',
    )

    // 离线：回到「今日」，等 Service Worker 接管后断网重载
    await go(d, '', null)
    await d.evaluate(() => navigator.serviceWorker.ready)
    const controlled = async () => d.evaluate(() => Boolean(navigator.serviceWorker.controller))
    if (!(await controlled())) {
      await d.reload()
      await d.waitForSelector('.page')
    }
    try {
      await d.waitForFunction(() => Boolean(navigator.serviceWorker.controller), null, {
        timeout: 10000,
      })
    } catch {
      /* 下面会报告 */
    }
    check('Service Worker 已接管页面', await controlled())
    await d.context().setOffline(true)
    await d.reload({ waitUntil: 'domcontentloaded' })
    await d.waitForSelector('.page', { timeout: 15000 })
    await d.waitForTimeout(800)
    const offlineOk =
      (await d.locator('h1').count()) > 0 &&
      (await d.locator('.piano__key, .task-card').count()) > 0
    check('断网后重新打开仍能使用', offlineOk)
    await d.screenshot({ path: path.join(outDir, 'd-offline.png') })
    await go(d, '/instruments', 'd-offline-instruments', true)
    await d.context().setOffline(false)

    // 可安装性（Chrome 的安装标准）
    const cdp = await d.context().newCDPSession(d)
    await cdp.send('Page.enable')
    await d.waitForTimeout(1500)
    const { installabilityErrors } = await cdp.send('Page.getInstallabilityErrors')
    check(
      '符合浏览器"可安装"标准',
      installabilityErrors.length === 0,
      installabilityErrors.map((e) => e.errorId || e.message).join('; '),
    )
    // 清单里的 start_url / scope 必须是相对路径，这样部署在子路径（GitHub Pages）下也能装对
    const startUrl = new URL(manifest.data.start_url, `${base}/`).href
    check(
      '清单的 start_url / scope 是相对路径（适配子路径部署）',
      manifest.data.start_url === '.' &&
        manifest.data.scope === '.' &&
        startUrl.startsWith(`${base}/`),
      `${manifest.data.start_url} → ${startUrl}`,
    )
    await dctx.close()
  }
} catch (err) {
  errors.push(
    `测试脚本中断：${err && err.stack ? err.stack.split('\n').slice(0, 3).join(' | ') : err}`,
  )
} finally {
  await browser.close()
  server.close()
}

const realErrors = [...new Set(errors)].filter(
  (e) => !/favicon|ERR_INTERNET_DISCONNECTED|Failed to load resource|net::ERR_FAILED/i.test(e),
)
console.log('\n[控制台]')
check(
  '运行过程中没有页面异常或控制台报错',
  realErrors.length === 0,
  realErrors.slice(0, 5).join(' ‖ '),
)

const failed = results.filter((r) => !r.ok)
console.log(
  `\n结果：${results.length - failed.length}/${results.length} 项通过${quick ? '（快速模式）' : ''}`,
)
if (failed.length) {
  console.log('未通过：' + failed.map((f) => f.name).join('；'))
  process.exitCode = 1
}
