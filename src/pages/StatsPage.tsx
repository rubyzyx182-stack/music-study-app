// 练习统计：打卡、时长、课程、复习、练耳、乐器。

import { EAR_CATEGORIES } from '../content/ear/levels'
import { LESSONS } from '../content/curriculum'
import {
  addDays,
  computeStreak,
  formatMinutes,
  fromDateKey,
  lastNDays,
  startOfDay,
} from '../lib/dates'
import { categoryStats, percent } from '../lib/ear/generator'
import { dueCards } from '../lib/srs'
import { useNow } from '../lib/useNow'
import { useDaily, useEarStats, useProgress, useSrs } from '../stores'
import { Heatmap } from '../components/Heatmap'
import { Card, PageHead, ProgressBar, Stat } from '../components/ui'

const WEEKDAY = ['日', '一', '二', '三', '四', '五', '六']

export function StatsPage() {
  const days = useDaily((s) => s.days)
  const cards = useSrs((s) => s.cards)
  const progress = useProgress((s) => s.lessons)
  const ear = useEarStats((s) => s.stats)

  const doneDays = new Set(
    Object.entries(days)
      .filter(([, d]) => d.tasks.length > 0)
      .map(([k]) => k),
  )
  const streak = computeStreak(doneDays)
  const totalMinutes = Object.values(days).reduce((a, d) => a + d.minutes, 0)
  const allCards = Object.values(cards)
  const now = useNow()
  const dueToday = dueCards(allCards, now, 99999).length
  const dueWeek = allCards.filter(
    (c) =>
      c.dueAt >= addDays(startOfDay(now), 1).getTime() &&
      c.dueAt < addDays(startOfDay(now), 8).getTime(),
  ).length
  const lessonsDone = Object.values(progress).filter((l) => l.status === 'completed').length
  const earValues = Object.values(ear)
  const earAttempts = earValues.reduce((a, s) => a + s.attempts, 0)
  const earCorrect = earValues.reduce((a, s) => a + s.correct, 0)
  const piano = Object.values(days).reduce((a, d) => a + d.piano, 0)
  const ocarina = Object.values(days).reduce((a, d) => a + d.ocarina, 0)

  const week = lastNDays(7).map((k) => ({
    key: k,
    label: k === lastNDays(1)[0] ? '今天' : `周${WEEKDAY[fromDateKey(k).getDay()]}`,
    minutes: days[k]?.minutes ?? 0,
  }))
  const maxMinutes = Math.max(10, ...week.map((d) => d.minutes))
  const earRows = EAR_CATEGORIES.map((c) => ({ name: c.name, ...categoryStats(ear, c.id) })).filter(
    (r) => r.attempts > 0,
  )

  return (
    <div className="page">
      <PageHead title="练习统计" lead="数字只是参考，重要的是每天都碰一下。" />

      <Card>
        <div className="stat-grid">
          <Stat value={streak.current} label="连续打卡" />
          <Stat value={streak.longest} label="最长连续" />
          <Stat value={streak.total} label="累计天数" />
          <Stat value={formatMinutes(totalMinutes)} label="累计时长" />
          <Stat value={`${lessonsDone}/${LESSONS.length}`} label="课程" />
          <Stat value={allCards.length} label="复习卡片" />
          <Stat
            value={earAttempts ? `${percent(earCorrect, earAttempts)}%` : '—'}
            label="练耳正确率"
          />
          <Stat value={`${piano + ocarina}`} label="乐器练习次数" />
        </div>
      </Card>

      <Card>
        <b>最近 16 周</b>
        <div style={{ overflowX: 'auto' }}>
          <Heatmap days={days} weeks={16} />
        </div>
      </Card>

      <Card className="stack" style={{ gap: 8 }}>
        <b>最近 7 天的时长</b>
        {week.map((d) => (
          <div key={d.key} className="bar-row">
            <span className="bar-row__label">{d.label}</span>
            <ProgressBar
              value={d.minutes}
              max={maxMinutes}
              label={`${d.label} ${d.minutes} 分钟`}
            />
            <span className="small muted">{d.minutes} 分</span>
          </div>
        ))}
        <p className="tiny muted" style={{ margin: 0 }}>
          钢琴 {piano} 次 · 陶笛 {ocarina} 次
        </p>
      </Card>

      <Card className="stack" style={{ gap: 8 }}>
        <b>复习</b>
        <div className="small">
          今天到期 <b>{dueToday}</b> 张 · 未来 7 天还有 <b>{dueWeek}</b> 张
        </div>
      </Card>

      <Card className="stack" style={{ gap: 8 }}>
        <b>练耳各类别正确率</b>
        {earRows.length === 0 ? (
          <p className="small muted" style={{ margin: 0 }}>
            还没开始练耳。
          </p>
        ) : null}
        {earRows.map((r) => (
          <div key={r.name} className="bar-row">
            <span className="bar-row__label">{r.name}</span>
            <ProgressBar
              value={percent(r.correct, r.attempts)}
              max={100}
              label={`${r.name} 正确率`}
            />
            <span className="small muted">{percent(r.correct, r.attempts)}%</span>
          </div>
        ))}
      </Card>
    </div>
  )
}
