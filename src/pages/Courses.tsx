// 课程：8 周主线，按周分组。学过的、正在学的、还没解锁的一目了然。

import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { Check, ChevronDown, Lock, Play } from 'lucide-react'
import { LESSONS, lessonsOfWeek } from '../content/curriculum'
import { WEEKS } from '../content/curriculum/weeks'
import { completedCount, lessonState } from '../lib/today'
import { useProgress, useSettings } from '../stores'
import { Button, Chip, PageHead, ProgressBar, cx } from '../components/ui'

function weekOfCurrent(lessons: Record<string, { status: string }>): number {
  const current = LESSONS.find((l) => lessons[l.id]?.status !== 'completed')
  return current?.week ?? WEEKS[WEEKS.length - 1].week
}

export function Courses() {
  const progress = useProgress((s) => s.lessons)
  const settings = useSettings()
  const navigate = useNavigate()
  const [open, setOpen] = useState<Set<number>>(() => new Set([weekOfCurrent(progress)]))

  const done = completedCount(progress)
  const toggle = (w: number) =>
    setOpen((prev) => {
      const next = new Set(prev)
      if (next.has(w)) next.delete(w)
      else next.add(w)
      return next
    })

  return (
    <div className="page">
      <PageHead
        title="课程"
        lead="8 周，每周 5 课。每天一课，第 6 天复习，第 7 天自由练习。"
        right={
          <Chip tone="accent">
            {done} / {LESSONS.length} 课
          </Chip>
        }
      />
      <ProgressBar value={done} max={LESSONS.length} label="课程总进度" />

      {done === 0 ? (
        <div className="card card--soft small">
          <b>怎么学：</b>每天在「今日」点一下就能开始。读一遍讲解 → 做小测 → 动手弹一弹，大约 15
          分钟。学过的要点会自动进入复习计划。
        </div>
      ) : null}

      <div className="stack">
        {WEEKS.map((w) => {
          const lessons = lessonsOfWeek(w.week)
          const weekDone = lessons.filter((l) => progress[l.id]?.status === 'completed').length
          const expanded = open.has(w.week)
          return (
            <div key={w.week} className="week">
              <button
                type="button"
                className="week__head"
                onClick={() => toggle(w.week)}
                aria-expanded={expanded}
              >
                <div style={{ flex: 1 }}>
                  <div className="week__title">
                    第 {w.week} 周 · {w.theme}
                    <span className="badge" style={{ marginLeft: 8 }}>
                      {weekDone}/{lessons.length || 5}
                    </span>
                  </div>
                  <div className="week__sub">{w.summary}</div>
                </div>
                <ChevronDown
                  size={20}
                  style={{
                    transform: expanded ? 'rotate(180deg)' : undefined,
                    transition: 'transform .2s',
                  }}
                />
              </button>
              {expanded ? (
                <div className="week__body">
                  {lessons.length === 0 ? (
                    <div className="small muted" style={{ padding: '12px 16px' }}>
                      这一周的内容还在整理中。
                    </div>
                  ) : (
                    lessons.map((l) => {
                      const st = lessonState(l.id, progress, settings.unlockMode)
                      const rec = progress[l.id]
                      const isDone = st === 'completed'
                      return (
                        <Link
                          key={l.id}
                          to={`/lesson/${l.id}`}
                          className={cx('lesson-row', st === 'locked' && 'lesson-row--locked')}
                        >
                          <span
                            className={cx(
                              'lesson-row__idx',
                              isDone && 'lesson-row__idx--done',
                              !isDone && st !== 'locked' && 'lesson-row__idx--current',
                            )}
                          >
                            {isDone ? (
                              <Check size={16} />
                            ) : st === 'locked' ? (
                              <Lock size={14} />
                            ) : (
                              l.index
                            )}
                          </span>
                          <span className="lesson-row__title">
                            {l.title}
                            <small>
                              约 {l.minutes} 分钟 · {l.goal}
                              {rec?.handsOn === 'done' ? ' · 动手任务已完成' : ''}
                            </small>
                          </span>
                          {isDone ? (
                            <Chip tone="success">
                              {rec?.bestScore ? `${rec.bestScore} 分` : '已完成'}
                            </Chip>
                          ) : st === 'locked' ? (
                            <Chip tone="lock">未解锁</Chip>
                          ) : st === 'in-progress' ? (
                            <Chip tone="accent">继续</Chip>
                          ) : (
                            <span className="muted">
                              <Play size={16} />
                            </span>
                          )}
                        </Link>
                      )
                    })
                  )}
                </div>
              ) : null}
            </div>
          )
        })}
      </div>

      <div className="card card--soft small">
        <b>解锁方式：</b>
        {settings.unlockMode === 'sequential'
          ? '学完上一课就解锁下一课。'
          : settings.unlockMode === 'strict'
            ? '上一课小测达到 80 分才解锁下一课。'
            : '所有课都可以直接打开。'}
        <div style={{ marginTop: 8 }}>
          <Button size="sm" onClick={() => navigate('/me/settings')}>
            在设置里修改
          </Button>
        </div>
      </div>
    </div>
  )
}
