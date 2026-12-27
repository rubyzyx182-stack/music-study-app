// 今日：打开就知道今天做什么，一键开始。

import { useMemo } from 'react'
import { useNavigate } from 'react-router'
import { BookOpen, Check, ChevronRight, Ear, Flame, Hand, Headphones, Play } from 'lucide-react'
import { LESSON_BY_ID, LESSONS } from '../content/curriculum'
import { buildTodayPlan, earCategoryName, type TodayPlan } from '../lib/today'
import { formatDateCN } from '../lib/dates'
import { useNow } from '../lib/useNow'
import {
  useDaily,
  useEarStats,
  useProgress,
  useSession,
  useSettings,
  useSrs,
  useMeta,
  type TaskType,
} from '../stores'
import { isStandalone, useInstallPrompt } from '../app/pwa'
import { Heatmap } from '../components/Heatmap'
import { Button, Card, Chip, ProgressRing, cx } from '../components/ui'

function greeting(): string {
  const h = new Date().getHours()
  if (h < 6) return '夜深了'
  if (h < 11) return '早上好'
  if (h < 14) return '中午好'
  if (h < 18) return '下午好'
  return '晚上好'
}

const TASK_META: Array<{
  id: TaskType
  title: (p: TodayPlan) => string
  meta: (p: TodayPlan) => string
  icon: typeof Ear
}> = [
  {
    id: 'review',
    title: (p) => (p.dueCount ? `复习 ${Math.min(p.dueCount, 99)} 张卡片` : '今天没有到期复习'),
    meta: () => '忘了的会更早再来，记得的间隔越来越长',
    icon: Ear,
  },
  {
    id: 'lesson',
    title: (p) => {
      if (p.lessonIds.length) {
        const l = LESSON_BY_ID[p.lessonIds[0]]
        return l ? `第 ${l.week} 周 · ${l.title}` : '今日新课'
      }
      return p.consolidationId ? '巩固模式：抽一课做小测' : '新课已全部学完'
    },
    meta: (p) => {
      const l = p.lessonIds[0] ? LESSON_BY_ID[p.lessonIds[0]] : null
      return l
        ? `${l.minutes} 分钟左右 · ${l.goal}`
        : p.consolidationId
          ? '把学过的课再测一遍，温故知新'
          : '之后靠复习、练耳和乐器练习巩固'
    },
    icon: BookOpen,
  },
  {
    id: 'ear',
    title: (p) => `练耳 · ${earCategoryName(p.ear.category)} 第 ${p.ear.level} 级`,
    meta: () => '做错的会在复习里再出现',
    icon: Headphones,
  },
  {
    id: 'hands-on',
    title: (p) => (p.handsOn ? `动手 · ${p.handsOn.label}` : '动手练习'),
    meta: (p) =>
      p.handsOn?.type === 'ocarina'
        ? '照着指法用陶笛吹，自己判断做到了没有'
        : '在 App 里的钢琴上弹出来',
    icon: Hand,
  },
]

export function Today() {
  const settings = useSettings()
  const progress = useProgress((s) => s.lessons)
  const days = useDaily((s) => s.days)
  const cards = useSrs((s) => s.cards)
  const earStats = useEarStats((s) => s.stats)
  const lastBackupAt = useMeta((s) => s.lastBackupAt)
  const active = useSession((s) => s.active)
  const setActive = useSession((s) => s.setActive)
  const navigate = useNavigate()
  const install = useInstallPrompt()
  const now = useNow()

  const plan = useMemo(
    () => buildTodayPlan({ cards, progress, days, settings, earStats }),
    [cards, progress, days, settings, earStats],
  )
  // 没有到期复习时，"复习"不算今天的必做项：进度按 3 项算
  const taskIds: TaskType[] = plan.dueCount
    ? ['review', 'lesson', 'ear', 'hands-on']
    : ['lesson', 'ear', 'hands-on']
  const totalTasks = taskIds.length
  const doneCount = taskIds.filter((id) => plan.tasks[id]).length
  const allDone = doneCount === totalTasks
  const hasActive = active && active.date === plan.date

  const start = () => {
    if (hasActive) {
      navigate('/session')
      return
    }
    if (allDone) {
      navigate('/ear')
      return
    }
    const steps = []
    if (plan.dueCount && !plan.tasks.review) steps.push({ kind: 'review' as const })
    if (!plan.tasks.lesson) {
      for (const id of plan.lessonIds) steps.push({ kind: 'lesson' as const, lessonId: id })
      if (!plan.lessonIds.length && plan.consolidationId)
        steps.push({ kind: 'lesson' as const, lessonId: plan.consolidationId })
    }
    if (!plan.tasks.ear)
      steps.push({ kind: 'ear' as const, category: plan.ear.category, level: plan.ear.level })
    if (!plan.tasks['hands-on']) steps.push({ kind: 'hands-on' as const })
    setActive({ date: plan.date, steps, index: 0, startedAt: Date.now() })
    navigate('/session')
  }

  const goTask = (id: TaskType) => {
    if (id === 'review') navigate('/review')
    else if (id === 'lesson')
      navigate(
        plan.lessonIds[0] ? `/lesson/${plan.lessonIds[0]}` : `/lesson/${plan.consolidationId}`,
      )
    else if (id === 'ear')
      navigate('/ear/session', { state: { category: plan.ear.category, level: plan.ear.level } })
    else navigate('/session', { state: { only: 'hands-on' } })
  }

  const totalMinutes = settings.dailyMinutes
  const needBackup =
    settings.backupReminder &&
    lastBackupAt > 0 &&
    now - lastBackupAt > 7 * 86400000 &&
    Object.keys(days).length >= 3
  const estimated = Math.round(
    Math.min(
      totalMinutes,
      3 + plan.dueCount * 0.4 + (plan.lessonIds.length ? 5 : 0) + settings.earPerSession * 0.5 + 4,
    ),
  )

  return (
    <div className="page">
      <div className="page__head">
        <div>
          <h1>{greeting()}</h1>
          <p className="page__lead">{formatDateCN()}</p>
        </div>
        {plan.streak.current > 0 ? (
          <Chip tone="accent">
            <Flame size={14} /> 连续 {plan.streak.current} 天
          </Chip>
        ) : null}
      </div>

      <Card className="today-hero">
        <div className="today-hero__ring">
          <ProgressRing value={doneCount} max={totalTasks} size={84} stroke={8} />
          <div className="today-hero__pct">
            {doneCount}/{totalTasks}
          </div>
        </div>
        <div style={{ flex: 1 }}>
          <b style={{ fontSize: '1.1rem' }}>
            {allDone
              ? '今天的任务全部完成啦'
              : hasActive
                ? '接着上次的进度继续'
                : doneCount === 0
                  ? '今天从哪开始？'
                  : '继续加油，还差一点'}
          </b>
          <p className="muted small" style={{ margin: '2px 0 10px' }}>
            {allDone
              ? '可以自由练耳、弹弹琴，或者早点休息。'
              : `今天大约需要 ${estimated} 分钟（目标 ${totalMinutes} 分钟）`}
          </p>
          <Button variant="primary" size="lg" onClick={start}>
            <Play size={18} /> {hasActive ? '继续今日练习' : allDone ? '自由练习' : '开始今日练习'}
          </Button>
        </div>
      </Card>

      {install.canInstall && !isStandalone() ? (
        <div className="install-banner">
          <div style={{ flex: 1 }} className="small">
            把乐理日课
            <b>安装到{window.matchMedia('(pointer: coarse)').matches ? '主屏幕' : '桌面'}</b>
            ，以后像 App 一样打开，断网也能用。
          </div>
          <Button size="sm" variant="primary" onClick={() => void install.promptInstall()}>
            安装
          </Button>
        </div>
      ) : null}

      {needBackup ? (
        <Card soft className="row row--between">
          <span className="small">
            已经 {Math.floor((now - lastBackupAt) / 86400000)} 天没备份了，花 1 分钟导出一份吧。
          </span>
          <Button size="sm" onClick={() => navigate('/me/backup')}>
            去备份
          </Button>
        </Card>
      ) : null}

      <div className="stack">
        {TASK_META.map((t) => {
          const done = plan.tasks[t.id]
          const empty = t.id === 'review' && !plan.dueCount
          return (
            <button
              key={t.id}
              type="button"
              className={cx('card task-card', done && 'task-card--done')}
              disabled={done || empty}
              onClick={() => goTask(t.id)}
            >
              <span className="task-card__icon">
                {done ? <Check size={22} /> : <t.icon size={22} />}
              </span>
              <span className="task-card__body">
                <span className="task-card__title">
                  {t.title(plan)}
                  {done ? <Chip tone="success">完成</Chip> : null}
                </span>
                <span className="task-card__meta" style={{ display: 'block' }}>
                  {t.meta(plan)}
                </span>
              </span>
              {!done && !empty ? <ChevronRight size={18} className="muted" /> : null}
            </button>
          )
        })}
      </div>

      <Card>
        <div className="row row--between" style={{ marginBottom: 8 }}>
          <b>最近 4 周</b>
          <span className="small muted">今天 {plan.minutesToday} 分钟</span>
        </div>
        <Heatmap days={days} weeks={4} />
      </Card>

      <div className="row">
        <button type="button" className="chip" onClick={() => navigate('/ear')}>
          自由练耳
        </button>
        <button type="button" className="chip" onClick={() => navigate('/instruments')}>
          虚拟钢琴
        </button>
        <button type="button" className="chip" onClick={() => navigate('/ocarina')}>
          陶笛指法
        </button>
        <button type="button" className="chip" onClick={() => navigate('/mistakes')}>
          错题本
        </button>
      </div>
      <p className="tiny muted center">
        课程进度：{plan.completedLessons} / {LESSONS.length} 课 · 累计学习 {plan.streak.total} 天
      </p>
    </div>
  )
}
