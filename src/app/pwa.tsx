// PWA 相关：新版本提示、安装到桌面 / 主屏幕

import { useEffect, useState } from 'react'
import { useRegisterSW } from 'virtual:pwa-register/react'
import { Button } from '../components/ui'

/** 有新版本时弹一条温和的提示，用户确认后刷新 */
export function SWUpdate() {
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(_url, registration) {
      // 每小时看一次有没有新版本
      if (registration) window.setInterval(() => void registration.update(), 60 * 60 * 1000)
    },
    onRegisterError(err) {
      console.warn('离线缓存注册失败', err)
    },
  })
  // 点过"稍后再说"就先收起；下次再出现新版本时重新弹出
  const [dismissed, setDismissed] = useState(false)
  const [seenRefresh, setSeenRefresh] = useState(needRefresh)
  if (seenRefresh !== needRefresh) {
    setSeenRefresh(needRefresh)
    if (needRefresh) setDismissed(false)
  }
  const close = () => {
    setDismissed(true)
    setNeedRefresh(false)
  }
  if (!needRefresh || dismissed) return null
  return (
    <div className="toast" role="alertdialog" aria-label="有新版本">
      <div style={{ marginBottom: 8 }}>乐理日课有新版本啦，刷新一下就能用上。</div>
      <div className="row" style={{ justifyContent: 'center' }}>
        <Button size="sm" onClick={() => void updateServiceWorker(true)}>
          立即刷新
        </Button>
        <Button size="sm" variant="ghost" onClick={close}>
          稍后再说
        </Button>
      </div>
    </div>
  )
}

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

/** 是否已经以 App 形式（独立窗口）运行 */
export function isStandalone(): boolean {
  if (typeof window === 'undefined') return false
  const nav = navigator as Navigator & { standalone?: boolean }
  return window.matchMedia('(display-mode: standalone)').matches || nav.standalone === true
}

/** 浏览器允许安装时的安装提示 */
export function useInstallPrompt() {
  const [evt, setEvt] = useState<BeforeInstallPromptEvent | null>(null)
  const [installed, setInstalled] = useState(() => isStandalone())
  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault()
      setEvt(e as BeforeInstallPromptEvent)
    }
    const onInstalled = () => {
      setEvt(null)
      setInstalled(true)
    }
    window.addEventListener('beforeinstallprompt', onPrompt)
    window.addEventListener('appinstalled', onInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt)
      window.removeEventListener('appinstalled', onInstalled)
    }
  }, [])
  const promptInstall = async (): Promise<void> => {
    if (!evt) return
    await evt.prompt()
    const choice = await evt.userChoice
    if (choice.outcome === 'accepted') setEvt(null)
  }
  return { canInstall: Boolean(evt) && !installed, installed, promptInstall }
}
