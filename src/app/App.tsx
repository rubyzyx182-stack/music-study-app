// 应用外壳：主题、音频解锁、新版本提示、导航与路由

import { useEffect, useState, type ReactNode } from 'react'
import { HashRouter, Link, NavLink, Route, Routes, useLocation, useParams } from 'react-router'
import {
  BookOpen,
  Ear,
  Flame,
  Headphones,
  Home,
  Music,
  Piano,
  Settings,
  UserRound,
} from 'lucide-react'
import { ErrorBoundary } from '../components/ErrorBoundary'
import { useHydrated } from '../stores/createStore'
import { useSettings } from '../stores'
import { audio } from '../lib/audio/engine'
import { computeStreak } from '../lib/dates'
import { useDaily } from '../stores'
import { SWUpdate } from './pwa'
import { Today } from '../pages/Today'
import { Courses } from '../pages/Courses'
import { Lesson } from '../pages/Lesson'
import { EarTraining } from '../pages/EarTraining'
import { Instruments } from '../pages/Instruments'
import { Ocarina } from '../pages/Ocarina'
import { Review } from '../pages/Review'
import { Mistakes } from '../pages/Mistakes'
import { Me } from '../pages/Me'
import { SettingsPage } from '../pages/SettingsPage'
import { StatsPage } from '../pages/StatsPage'
import { BackupPage } from '../pages/BackupPage'
import { InstallHelp } from '../pages/InstallHelp'
import { About } from '../pages/About'
import { Session } from '../pages/Session'

function ThemeSync() {
  const theme = useSettings((s) => s.theme)
  const fontScale = useSettings((s) => s.fontScale)
  useEffect(() => {
    const root = document.documentElement
    const apply = () => {
      const dark =
        theme === 'dark' ||
        (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)
      root.dataset.theme = dark ? 'dark' : 'light'
      root.style.setProperty('--font-scale', String(fontScale))
    }
    apply()
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    mq.addEventListener('change', apply)
    return () => mq.removeEventListener('change', apply)
  }, [theme, fontScale])
  return null
}

function AudioSync() {
  const volume = useSettings((s) => s.volume)
  const muted = useSettings((s) => s.muted)
  const a4 = useSettings((s) => s.a4)
  const feedbackSound = useSettings((s) => s.feedbackSound)
  useEffect(() => {
    audio.setVolume(volume)
    audio.setMuted(muted)
    audio.setA4(a4)
    audio.setFeedback(feedbackSound)
  }, [volume, muted, a4, feedbackSound])
  useEffect(() => {
    // 浏览器规定：必须先有用户的点击或按键，才能开始播放声音
    const unlock = () => {
      void audio.unlock()
    }
    document.addEventListener('pointerdown', unlock, { passive: true })
    document.addEventListener('keydown', unlock)
    return () => {
      document.removeEventListener('pointerdown', unlock)
      document.removeEventListener('keydown', unlock)
    }
  }, [])
  return null
}

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [pathname])
  return null
}

function StreakBadge() {
  const days = useDaily((s) => s.days)
  const done = new Set(
    Object.entries(days)
      .filter(([, d]) => d.tasks.length > 0)
      .map(([k]) => k),
  )
  const streak = computeStreak(done)
  if (streak.current <= 0) return null
  return (
    <span className="streak small" aria-label={`连续打卡 ${streak.current} 天`}>
      <Flame size={18} /> {streak.current} 天
    </span>
  )
}

const NAV = [
  { to: '/', label: '今日', icon: Home, end: true },
  { to: '/courses', label: '课程', icon: BookOpen, end: false },
  { to: '/ear', label: '练耳', icon: Headphones, end: false },
  {
    to: '/instruments',
    label: '乐器',
    icon: Piano,
    end: false,
    match: ['/instruments', '/ocarina'],
  },
  { to: '/me', label: '我的', icon: UserRound, end: false },
]

const SIDE_EXTRA = [
  { to: '/review', label: '复习', icon: Ear },
  { to: '/mistakes', label: '错题本', icon: BookOpen },
  { to: '/me/stats', label: '统计', icon: Music },
  { to: '/me/settings', label: '设置', icon: Settings },
]

function isActive(pathname: string, to: string, end: boolean, match?: string[]): boolean {
  if (match?.some((m) => pathname === m || pathname.startsWith(`${m}/`))) return true
  return end ? pathname === to : pathname === to || pathname.startsWith(`${to}/`)
}

function Shell({ children }: { children: ReactNode }) {
  const { pathname } = useLocation()
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Link to="/" className="sidebar__brand">
          <img src="./icons/icon-192.png" alt="" />
          乐理日课
        </Link>
        {NAV.map((n) => (
          <NavLink
            key={n.to}
            to={n.to}
            className={
              isActive(pathname, n.to, n.end, n.match)
                ? 'sidebar__item sidebar__item--active'
                : 'sidebar__item'
            }
          >
            <n.icon size={20} />
            {n.label}
          </NavLink>
        ))}
        <div className="sidebar__spacer" />
        {SIDE_EXTRA.map((n) => (
          <NavLink
            key={n.to}
            to={n.to}
            className={({ isActive: a }) =>
              a ? 'sidebar__item sidebar__item--active' : 'sidebar__item'
            }
          >
            <n.icon size={18} />
            {n.label}
          </NavLink>
        ))}
      </aside>
      <div className="main">
        <header className="topbar">
          <Link to="/" className="topbar__title">
            <img
              src="./icons/icon-192.png"
              alt=""
              style={{ width: 26, height: 26, borderRadius: 7 }}
            />
            乐理日课
          </Link>
          <StreakBadge />
        </header>
        <div className="content">{children}</div>
        <nav className="tabbar" aria-label="主导航">
          {NAV.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              className={
                isActive(pathname, n.to, n.end, n.match)
                  ? 'tabbar__item tabbar__item--active'
                  : 'tabbar__item'
              }
            >
              <n.icon size={22} />
              {n.label}
            </NavLink>
          ))}
        </nav>
      </div>
    </div>
  )
}

function Splash() {
  return (
    <div className="content" style={{ paddingTop: 60, textAlign: 'center' }}>
      <img
        src="./icons/icon-192.png"
        alt=""
        style={{ width: 64, height: 64, borderRadius: 18, marginBottom: 12 }}
      />
      <div style={{ fontWeight: 700 }}>正在打开乐理日课…</div>
      <div className="muted small">正在读取你在本机的学习进度</div>
    </div>
  )
}

/** 路由里的课程页：换一课时按 id 重新挂载，让阅读进度、小测状态都从头开始 */
function LessonRoute() {
  const { id } = useParams()
  return <Lesson key={id} lessonId={id} />
}

function Gate({ children }: { children: ReactNode }) {
  const hydrated = useHydrated()
  const [timeoutHit, setTimeoutHit] = useState(false)
  useEffect(() => {
    const t = window.setTimeout(() => setTimeoutHit(true), 6000)
    return () => window.clearTimeout(t)
  }, [])
  if (!hydrated && !timeoutHit) return <Splash />
  return <>{children}</>
}

export default function App() {
  return (
    <ErrorBoundary label="应用">
      <HashRouter>
        <ScrollToTop />
        <Gate>
          <ThemeSync />
          <AudioSync />
          <SWUpdate />
          <Shell>
            <ErrorBoundary label="这个页面">
              <Routes>
                <Route path="/" element={<Today />} />
                <Route path="/courses" element={<Courses />} />
                <Route path="/lesson/:id" element={<LessonRoute />} />
                <Route path="/ear" element={<EarTraining />} />
                <Route path="/ear/session" element={<EarTraining session />} />
                <Route path="/instruments" element={<Instruments />} />
                <Route path="/ocarina" element={<Ocarina />} />
                <Route path="/review" element={<Review />} />
                <Route path="/mistakes" element={<Mistakes />} />
                <Route path="/session" element={<Session />} />
                <Route path="/me" element={<Me />} />
                <Route path="/me/settings" element={<SettingsPage />} />
                <Route path="/me/stats" element={<StatsPage />} />
                <Route path="/me/backup" element={<BackupPage />} />
                <Route path="/me/install" element={<InstallHelp />} />
                <Route path="/me/about" element={<About />} />
                <Route path="*" element={<Today />} />
              </Routes>
            </ErrorBoundary>
          </Shell>
        </Gate>
      </HashRouter>
    </ErrorBoundary>
  )
}
