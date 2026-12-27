// 每日流程：复习 → 新课（含小测）→ 练耳 → 动手 → 结算。中途退出会保留进度。

import { useMemo } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { ArrowLeft, PartyPopper } from 'lucide-react'
import { LESSON_BY_ID } from '../content/curriculum'
import { dueCards } from '../lib/srs'
import { buildTodayPlan } from '../lib/today'
import { useNow } from '../lib/useNow'
import { useDaily, useEarStats, useProgress, useSession, useSettings, useSrs } from '../stores'
import { ReviewRunner } from '../components/ReviewRunner'
import { EarSession } from '../components/EarSession'
import { HandsOn } from '../components/HandsOn'
import { Lesson } from './Lesson'
import { Button, Card, cx } from '../components/ui'

const STEP_NAMES = { review: '复习', lesson: '课程', ear: '练耳', 'hands-on': '动手' } as const

export function Session() {
  const navigate = useNavigate()
  const location = useLocation()
  const settings = useSettings()
  const progress = useProgress((s) => s.lessons)
  const days = useDaily((s) => s.days)
  const cards = useSrs((s) => s.cards)
  const earStats = useEarStats((s) => s.stats)
  const active = useSession((s) => s.active)
  const setActive = useSession((s) => s.setActive)
  const setIndex = useSession((s) => s.setIndex)
  const markTask = useDaily((s) => s.markTask)
  const addMinutes = useDaily((s) => s.addMinutes)
  const addSrs = useDaily((s) => s.addSrs)
  const addEar = useDaily((s) => s.addEar)
  const addInstrument = useDaily((s) => s.addInstrument)
  const now = useNow()

  const plan = useMemo(
    () => buildTodayPlan({ cards, progress, days, settings, earStats }),
    [cards, progress, days, settings, earStats],
  )

  // 只做某一项（从「今日」的任务卡进来）
  const only = (location.state as { only?: string } | null)?.only
  const soloHandsOn = only === 'hands-on'

  if (soloHandsOn) {
    return (
      <div className="page">
        <div className="row row--between">
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => navigate('/')}>
            <ArrowLeft size={16} /> 回到今日
          </button>
        </div>
        {plan.handsOn ? (
          <HandsOn
            task={
              plan.handsOn.type === 'piano'
                ? { type: 'piano', notes: plan.handsOn.notes, label: plan.handsOn.label }
                : { type: 'ocarina', notes: plan.handsOn.notes, label: plan.handsOn.label }
            }
            onSkip={() => navigate('/')}
            onDone={() => {
              markTask(plan.date, 'hands-on')
              addInstrument(plan.date, plan.handsOn!.type, plan.handsOn!.notes.length)
              addMinutes(plan.date, 3)
              navigate('/')
            }}
          />
        ) : (
          <Card>今天没有动手任务。</Card>
        )}
      </div>
    )
  }

  if (!active || active.date !== plan.date) {
    return (
      <div className="page">
        <Card className="center stack">
          <h2>今天还没有开始</h2>
          <p className="muted small">回到「今日」，点"开始今日练习"。</p>
          <Button variant="primary" onClick={() => navigate('/')}>
            回到今日
          </Button>
        </Card>
      </div>
    )
  }

  const step = active.steps[active.index]
  const due = dueCards(Object.values(cards), now, settings.srsDailyCap)
  const exit = () => navigate('/')

  const next = (minutes: number) => {
    if (minutes > 0) addMinutes(plan.date, minutes)
    // 最后一步做完后让 index 越过末尾，停在结算页；离开结算页时再清掉 active
    setIndex(active.index + 1)
  }

  const stepsBar = (
    <div className="row" style={{ gap: 8 }}>
      <button type="button" className="icon-btn" onClick={exit} aria-label="退出，进度会保留">
        <ArrowLeft size={18} />
      </button>
      <div className="session-steps" style={{ flex: 1 }} aria-label="今日流程进度">
        {active.steps.map((_s, i) => (
          <span
            key={i}
            className={cx(i < active.index && 'done', i === active.index && 'current')}
          />
        ))}
      </div>
      <span className="small muted nowrap">
        {STEP_NAMES[step?.kind ?? 'review']} {active.index + 1}/{active.steps.length}
      </span>
    </div>
  )

  if (!step) {
    // 全部完成
    const lessonsToday = Object.values(active.steps)
      .filter((s) => s.kind === 'lesson')
      .map((s) => (s.kind === 'lesson' ? LESSON_BY_ID[s.lessonId] : undefined))
      .filter(Boolean)
    return (
      <div className="page">
        <Card className="stack center">
          <PartyPopper size={48} className="muted" />
          <h2>今天的练习完成啦</h2>
          {lessonsToday.length ? (
            <div className="small muted">
              今天学了：
              {lessonsToday.map((l, i) => (
                <span key={i}>
                  {i > 0 ? '、' : ''}
                  {l?.title}
                </span>
              ))}
            </div>
          ) : null}
          <p className="muted small">
            连续打卡 {plan.streak.current} 天{plan.streak.current === 1 ? '，今天是个好的开始' : ''}
            。明天见！
          </p>
          <Button
            variant="primary"
            block
            onClick={() => {
              setActive(null)
              navigate('/')
            }}
          >
            回到今日
          </Button>
        </Card>
      </div>
    )
  }

  return (
    <div className="page">
      {stepsBar}
      {step.kind === 'review' ? (
        <ReviewRunner
          cards={due}
          onDone={(summary) => {
            markTask(plan.date, 'review')
            addSrs(plan.date, summary.reviewed)
            next(Math.round(summary.minutes))
          }}
          onCancel={(summary) => {
            if (summary.reviewed) {
              markTask(plan.date, 'review')
              addSrs(plan.date, summary.reviewed)
            }
            next(Math.round(summary.minutes))
          }}
        />
      ) : null}
      {step.kind === 'lesson' ? (
        <Lesson
          lessonId={step.lessonId}
          onFinished={() => {
            markTask(plan.date, 'lesson')
            next(0)
          }}
        />
      ) : null}
      {step.kind === 'ear' ? (
        <EarSession
          category={step.category as never}
          level={step.level}
          count={settings.earPerSession}
          onDone={(r) => {
            addEar(plan.date, {
              category: r.category,
              level: r.level,
              correct: r.correct,
              total: r.total,
              at: Date.now(),
            })
            markTask(plan.date, 'ear')
            next(Math.max(1, Math.round(r.total * 0.4)))
          }}
          onCancel={(r) => {
            addEar(plan.date, {
              category: r.category,
              level: r.level,
              correct: r.correct,
              total: r.total,
              at: Date.now(),
            })
            next(Math.max(1, Math.round(r.total * 0.4)))
          }}
        />
      ) : null}
      {step.kind === 'hands-on' ? (
        plan.handsOn ? (
          <HandsOn
            task={
              plan.handsOn.type === 'piano'
                ? { type: 'piano', notes: plan.handsOn.notes, label: plan.handsOn.label }
                : { type: 'ocarina', notes: plan.handsOn.notes, label: plan.handsOn.label }
            }
            onSkip={() => next(1)}
            onDone={() => {
              markTask(plan.date, 'hands-on')
              addInstrument(plan.date, plan.handsOn!.type, plan.handsOn!.notes.length)
              if (plan.handsOn?.lessonId) {
                // 课程里的动手任务标记为完成
                useProgress.getState().updateLesson(plan.handsOn.lessonId, { handsOn: 'done' })
              }
              next(4)
            }}
          />
        ) : (
          <Card>今天没有动手任务。</Card>
        )
      ) : null}
    </div>
  )
}
