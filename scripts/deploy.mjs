// 一条命令发布到 GitHub Pages：
//   检查环境 → 登录 GitHub → 第一次建仓库 → 推送代码 → 打开 Pages → 等服务器构建完 → 打印网址。
// 用法：npm run deploy          （给第一次用的人看的详细说明在 DEPLOY.md）
//
// 需要：Git；GitHub 官方命令行工具 gh（脚本检测不到时会告诉用户怎么装）。

import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import readline from 'node:readline/promises'
import { stdin as input, stdout as output } from 'node:process'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'))

// Windows 的命令行窗口默认不是 UTF-8，中文会乱码，先切换代码页
if (process.platform === 'win32')
  spawnSync('chcp.com', ['65001'], { stdio: 'ignore', shell: false })

const rl = readline.createInterface({ input, output })
const log = (msg = '') => console.log(msg)
const fail = (msg, code = 1) => {
  console.error(`\n× ${msg}\n`)
  rl.close()
  process.exit(code)
}

/** 运行一条命令。inherit=true 时把输出直接打到屏幕上（用于需要交互的命令） */
function run(cmd, args, { inherit = false, allowFail = false } = {}) {
  const r = spawnSync(cmd, args, {
    cwd: root,
    encoding: 'utf8',
    stdio: inherit ? 'inherit' : ['ignore', 'pipe', 'pipe'],
    windowsHide: true,
  })
  if (r.error) fail(`找不到命令 "${cmd}"。${r.error.message}`)
  if (r.status !== 0 && !allowFail) {
    fail(
      `这条命令没有成功：${cmd} ${args.join(' ')}\n\n${(r.stderr || r.stdout || '').toString().trim()}`,
    )
  }
  return r
}
const out = (r) => (r.stdout || '').toString().trim()
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function main() {
  log('乐理日课 · 发布到 GitHub Pages')
  log('──────────────────────────────')

  // ---------- Git ----------
  if (run('git', ['--version'], { allowFail: true }).status !== 0) {
    fail(
      '没有检测到 Git。请先安装 Git（https://git-scm.com/download/win，一路"下一步"），再重新运行。',
    )
  }
  if (run('git', ['rev-parse', '--is-inside-work-tree'], { allowFail: true }).status !== 0) {
    log('\n第一次发布：先把这个文件夹变成一个 Git 仓库（相当于给项目建一个版本档案）……')
    run('git', ['init'], { inherit: true })
    run('git', ['branch', '-M', 'main'], { allowFail: true })
  }
  const dirty = out(run('git', ['status', '--porcelain']))
  if (dirty) {
    log('\n检测到一些改动还没有"提交"（相当于还没存档）。')
    const commit = /^y/i.test(await rl.question('要先把它们全部提交吗？(y/N) '))
    if (!commit) fail('好的，没有发布。先确认改动没问题，再来运行一次即可。', 0)
    const msg = (await rl.question('给这次改动起个名字（直接回车用"更新"）：')) || '更新'
    run('git', ['add', '-A'])
    run('git', ['commit', '-m', msg], { inherit: true })
  }
  if (!out(run('git', ['log', '-1', '--format=%h'], { allowFail: true }))) {
    run('git', ['add', '-A'])
    run('git', ['commit', '-m', '第一个版本'], { inherit: true })
  }
  if (!out(run('git', ['config', 'user.name'], { allowFail: true }))) {
    const name = await rl.question('第一次用 Git，请输入你的名字（只写在提交记录里）：')
    if (!name.trim()) fail('没有名字没办法提交。请重新运行并输入一个名字。')
    run('git', ['config', 'user.name', name.trim()])
  }
  if (!out(run('git', ['config', 'user.email'], { allowFail: true }))) {
    const email = await rl.question('请输入邮箱（可以和 GitHub 注册邮箱一样）：')
    if (!email.trim().includes('@')) fail('邮箱格式不对。请重新运行。')
    run('git', ['config', 'user.email', email.trim()])
  }

  // ---------- GitHub 命令行 ----------
  if (run('gh', ['--version'], { allowFail: true }).status !== 0) {
    log(`
没有检测到 GitHub 命令行工具（gh）。请先安装，再重新运行 npm run deploy：

  方法一（推荐）：点开始菜单，输入 cmd 回车，在窗口里运行：
      winget install --id GitHub.cli
      装完以后把窗口关掉重开一次。

  方法二：打开 https://cli.github.com 下载安装包，双击安装。

  不想装 gh 也可以手动发布，步骤见 DEPLOY.md 最后的常见问题。
`)
    fail('请先安装 gh。', 1)
  }
  if (run('gh', ['auth', 'status'], { allowFail: true }).status !== 0) {
    log('\n还没有登录 GitHub。接下来窗口里会出现一个代码，并自动打开浏览器，照着做就好。')
    run('gh', ['auth', 'login', '--web', '--git-protocol', 'https'], { inherit: true })
    if (run('gh', ['auth', 'status'], { allowFail: true }).status !== 0)
      fail('登录没有成功。请重新运行 npm run deploy 再试一次。')
  }

  // ---------- 仓库与推送 ----------
  const hasRemote = out(run('git', ['remote', 'get-url', 'origin'], { allowFail: true }))
  if (!hasRemote) {
    const name =
      (await rl.question(
        `\n要在 GitHub 上建一个公开仓库，名字叫什么？（直接回车用 ${pkg.name}）`,
      )) || pkg.name
    if (!/^[A-Za-z0-9._-]+$/.test(name)) fail('仓库名只能用英文字母、数字、点、横线、下划线。')
    log(`\n正在创建仓库 ${name} …`)
    run('git', ['branch', '-M', 'main'], { allowFail: true })
    run(
      'gh',
      [
        'repo',
        'create',
        name,
        '--public',
        '--source',
        '.',
        '--remote',
        'origin',
        '--description',
        pkg.description,
      ],
      {
        inherit: true,
      },
    )
  }
  const nowBranch = out(run('git', ['rev-parse', '--abbrev-ref', 'HEAD']))
  if (nowBranch !== 'main') {
    log(
      `\n注意：当前分支叫 "${nowBranch}"，自动发布只在 main 分支上触发。建议运行：git branch -M main，然后重新运行 npm run deploy`,
    )
  }
  log('\n正在上传代码……')
  run('git', ['push', '-u', 'origin', 'HEAD'], { inherit: true })

  const info = JSON.parse(out(run('gh', ['repo', 'view', '--json', 'nameWithOwner,url'])))
  const [owner, repo] = info.nameWithOwner.split('/')

  // 打开 Pages（工作流里也会自动开，这里先开好更稳；已经开过就会报"已存在"，忽略即可）
  run(
    'gh',
    ['api', '-X', 'POST', `repos/${info.nameWithOwner}/pages`, '-f', 'build_type=workflow'],
    { allowFail: true },
  )

  // ---------- 等服务器构建 ----------
  log('\n代码已上传。GitHub 正在测试、打包并发布（第一次大约 2–4 分钟），请稍候……')
  let runId = null
  for (let i = 0; i < 8 && !runId; i += 1) {
    await sleep(8000)
    const list = out(
      run(
        'gh',
        [
          'run',
          'list',
          '--repo',
          info.nameWithOwner,
          '--workflow',
          'deploy.yml',
          '--branch',
          'main',
          '--limit',
          '1',
          '--json',
          'databaseId,status,conclusion,url',
        ],
        {
          allowFail: true,
        },
      ),
    )
    try {
      const first = JSON.parse(list)[0]
      if (first) runId = first
    } catch {
      /* 还没出现，继续等 */
    }
  }
  if (!runId) {
    log(`\n没有查到自动发布的进度。可以自己打开这个页面看看：${info.url}/actions`)
  } else {
    process.stdout.write('  ')
    for (let i = 0; i < 60; i += 1) {
      await sleep(10000)
      process.stdout.write('.')
      const one = out(
        run(
          'gh',
          [
            'run',
            'view',
            String(runId.databaseId),
            '--repo',
            info.nameWithOwner,
            '--json',
            'status,conclusion,url',
          ],
          { allowFail: true },
        ),
      )
      try {
        const s = JSON.parse(one)
        if (s.status === 'completed') {
          runId = s
          break
        }
      } catch {
        /* 继续 */
      }
    }
    log('')
    if (!runId.conclusion) {
      log(`\n等得有点久，构建可能还在进行。进度看这里：${runId.url}`)
    } else if (runId.conclusion !== 'success') {
      log(`\n服务器那边没有发布成功。点开看原因（通常是测试没通过）：${runId.url}`)
      log('把错误信息发给帮你的人，或者自己运行 npm test 看看。')
      fail('发布没有完成。', 1)
    }
  }

  // ---------- 网址 ----------
  const site = out(
    run('gh', ['api', `repos/${info.nameWithOwner}/pages`, '--jq', '.html_url'], {
      allowFail: true,
    }),
  )
  const url =
    site ||
    (repo.toLowerCase() === `${owner.toLowerCase()}.github.io`
      ? `https://${owner.toLowerCase()}.github.io/`
      : `https://${owner.toLowerCase()}.github.io/${repo}/`)
  log(`
✔ 发布成功！

   网址：${url}

   接下来：
   · 安卓手机：用 Chrome 打开网址 → 右上角三个点 → "安装应用"或"添加到主屏幕"
   · 电脑：用 Edge 或 Chrome 打开网址 → 点地址栏右边的安装图标
   · 以后更新：改完后在这个文件夹里再运行一次 npm run deploy

   （刚发布完如果打开是 404 或空白，等一两分钟再刷新）
`)
  rl.close()
}

main().catch((err) => fail(`出了点问题：${err && err.message ? err.message : err}`))
