// 安装帮助：怎么把乐理日课装到手机主屏幕 / 电脑桌面上，像 App 一样用。

import { useNavigate } from 'react-router'
import { ArrowLeft, Download, Monitor, Smartphone } from 'lucide-react'
import { isStandalone, useInstallPrompt } from '../app/pwa'
import { Button, Card, Emph, PageHead, Tip } from '../components/ui'

function StepList({ steps }: { steps: string[] }) {
  return (
    <ol className="steps small">
      {steps.map((s, i) => (
        <li key={i}>
          <Emph text={s} />
        </li>
      ))}
    </ol>
  )
}

export function InstallHelp() {
  const navigate = useNavigate()
  const install = useInstallPrompt()
  const standalone = isStandalone()

  return (
    <div className="page">
      <button type="button" className="btn btn--ghost btn--sm" onClick={() => navigate('/me')}>
        <ArrowLeft size={16} /> 回到我的
      </button>
      <PageHead
        title="安装到手机 / 电脑"
        lead="乐理日课是一个网页应用（PWA），不需要去应用商店，用浏览器就能「装」。"
      />

      {standalone ? (
        <div className="quiz__feedback quiz__feedback--ok">
          <b>你已经是在"已安装"的状态下打开的。</b> 以后断网也能用，数据都存在本机。
        </div>
      ) : install.canInstall ? (
        <Card className="stack center">
          <b>这个浏览器支持一键安装</b>
          <Button variant="primary" size="lg" onClick={() => void install.promptInstall()}>
            <Download size={18} /> 现在安装
          </Button>
        </Card>
      ) : null}

      <Card className="stack" style={{ gap: 8 }}>
        <b>
          <Smartphone size={18} /> 安卓手机（Chrome / Edge / 其它 Chromium 浏览器）
        </b>
        <StepList
          steps={[
            '用浏览器打开乐理日课的网址。',
            '点浏览器地址栏右边的 **菜单**（三个点 ⋮，或者"安装"小图标）。',
            '选 **"安装应用"** 或 **"添加到主屏幕"**。',
            '确认后，主屏幕上会出现「乐理日课」的图标，点开就是全屏 App 的样子。',
          ]}
        />
      </Card>

      <Card className="stack" style={{ gap: 8 }}>
        <b>
          <Monitor size={18} /> 电脑（Edge / Chrome）
        </b>
        <StepList
          steps={[
            '用 Edge 或 Chrome 打开乐理日课的网址。',
            '点地址栏右边的 **安装图标**（一个带加号的小方块），或者浏览器右上角 **… → 应用 → 将此站点作为应用安装**。',
            '安装后会出现在开始菜单和桌面上，可以像普通软件一样打开。',
          ]}
        />
      </Card>

      <Card className="stack" style={{ gap: 8 }}>
        <b>iPhone / iPad（Safari）</b>
        <StepList
          steps={[
            '用 **Safari** 打开乐理日课的网址（微信里打不开安装，请点右上角"在浏览器打开"）。',
            '点底部中间的 **分享** 按钮（方框加向上箭头）。',
            '往下找 **"添加到主屏幕"**，确认。',
          ]}
        />
      </Card>

      <Tip>
        <b>安装后：</b>第一次打开时先把「今日」页加载出来，之后断网也能用。有新版本时 App
        会温和地提醒你刷新一次。
      </Tip>
      <Tip>
        <b>微信里打不开声音或安装按钮？</b>请点右上角「…」→「在浏览器打开」，换成 Chrome、Edge
        或系统浏览器。
      </Tip>
    </div>
  )
}
