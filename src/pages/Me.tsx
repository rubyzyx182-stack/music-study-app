// 我的：学习概况 + 各功能的入口。

import { Link } from 'react-router'
import { ChevronRight, Info, Save, Settings, Smartphone, TrendingUp } from 'lucide-react'
import { LESSONS } from '../content/curriculum'
import { computeStreak, formatMinutes } from '../lib/dates'
import { completedCount } from '../lib/today'
import { useDaily, useProgress } from '../stores'
import { Card, Chip, PageHead, Stat } from '../components/ui'

const MENU = [
  { to: '/me/stats', label: '练习统计', icon: TrendingUp },
  { to: '/me/backup', label: '备份与恢复', icon: Save },
  { to: '/me/install', label: '安装到手机 / 电脑', icon: Smartphone },
  { to: '/me/settings', label: '设置', icon: Settings },
  { to: '/me/about', label: '关于与开源致谢', icon: Info },
]

export function Me() {
  const days = useDaily((s) => s.days)
  const progress = useProgress((s) => s.lessons)
  const doneDays = new Set(
    Object.entries(days)
      .filter(([, d]) => d.tasks.length > 0)
      .map(([k]) => k),
  )
  const streak = computeStreak(doneDays)
  const minutes = Object.values(days).reduce((a, d) => a + d.minutes, 0)
  const lessonsDone = completedCount(progress)

  return (
    <div className="page">
      <PageHead
        title="我的"
        lead="慢慢来，比较快。"
        right={streak.current > 0 ? <Chip tone="accent">连续 {streak.current} 天</Chip> : undefined}
      />
      <Card>
        <div className="stat-grid">
          <Stat value={streak.current} label="连续打卡" />
          <Stat value={streak.total} label="累计天数" />
          <Stat value={`${lessonsDone}/${LESSONS.length}`} label="已学课程" />
          <Stat value={formatMinutes(minutes)} label="累计时长" />
        </div>
        {streak.longest > streak.current ? (
          <p className="tiny muted" style={{ marginBottom: 0 }}>
            最长连续 {streak.longest} 天
          </p>
        ) : null}
      </Card>
      <Card style={{ padding: '4px 18px' }}>
        <nav className="me-menu" aria-label="更多功能">
          {MENU.map((m) => (
            <Link key={m.to} to={m.to}>
              <m.icon size={20} />
              {m.label}
              <ChevronRight size={18} className="chev" />
            </Link>
          ))}
        </nav>
      </Card>
      <p className="tiny muted center">乐理日课 · 所有数据都只保存在你自己的设备上</p>
    </div>
  )
}
