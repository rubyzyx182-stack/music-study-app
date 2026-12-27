// 复习：今天到期的卡片。也可以提前复习，或者只练错题本里的内容。

import { useMemo, useState } from 'react'
import { CalendarClock, CheckCircle2, RotateCcw } from 'lucide-react'
import { startOfDay, addDays } from '../lib/dates'
import { dueCards, type SrsCard } from '../lib/srs'
import { useNow } from '../lib/useNow'
import { todayKey, useDaily, useSettings, useSrs } from '../stores'
import { ReviewRunner, SOURCE_LABEL, type ReviewSummary } from '../components/ReviewRunner'
import { Button, Card, Empty, PageHead, Stat } from '../components/ui'

type Mode =
  | { kind: 'idle' }
  | { kind: 'run'; cards: SrsCard[]; practice: boolean }
  | { kind: 'done'; summary: ReviewSummary; practice: boolean }

export function Review({
  cardsOnly,
  title = '复习',
}: { cardsOnly?: SrsCard[]; title?: string } = {}) {
  const settings = useSettings()
  const cards = useSrs((s) => s.cards)
  const markTask = useDaily((s) => s.markTask)
  const addSrs = useDaily((s) => s.addSrs)
  const addMinutes = useDaily((s) => s.addMinutes)
  const [mode, setMode] = useState<Mode>({ kind: 'idle' })

  const all = useMemo(() => Object.values(cards), [cards])
  const now = useNow()
  const tomorrow = addDays(startOfDay(now), 1).getTime()
  const due = useMemo(
    () => (cardsOnly ? cardsOnly : dueCards(all, now, settings.srsDailyCap)),
    [all, cardsOnly, settings.srsDailyCap, now],
  )
  const upcoming = all.filter(
    (c) => c.dueAt >= tomorrow && c.dueAt < addDays(startOfDay(now), 8).getTime(),
  ).length
  const bySource = all.reduce<Record<string, number>>(
    (acc, c) => ((acc[c.source] = (acc[c.source] ?? 0) + 1), acc),
    {},
  )

  const finish = (summary: ReviewSummary, practice: boolean) => {
    const key = todayKey()
    addSrs(key, summary.reviewed)
    addMinutes(key, Math.max(1, Math.round(summary.minutes)))
    if (!practice) markTask(key, 'review')
    setMode({ kind: 'done', summary, practice })
  }

  if (mode.kind === 'run') {
    return (
      <div className="page">
        <ReviewRunner
          cards={mode.cards}
          onDone={(s) => finish(s, mode.practice)}
          onCancel={(s) => finish(s, mode.practice)}
        />
      </div>
    )
  }

  if (mode.kind === 'done') {
    const s = mode.summary
    return (
      <div className="page">
        <Card className="stack center">
          <CheckCircle2 size={44} className="muted" />
          <h2>复习完成</h2>
          <div className="stat-grid" style={{ width: '100%' }}>
            <Stat value={s.reviewed} label="过了几张" />
            <Stat value={s.again} label="需要再来" />
            <Stat value={Math.max(1, Math.round(s.minutes))} label="大约分钟" />
          </div>
          <p className="muted small">
            {s.again ? '说"忘了"的卡片会在明天再出现，别担心。' : '都记得，明天见。'}
          </p>
          <Button variant="primary" block onClick={() => setMode({ kind: 'idle' })}>
            好
          </Button>
        </Card>
      </div>
    )
  }

  const pool = cardsOnly ? all.filter((c) => cardsOnly.some((x) => x.id === c.id)) : all
  const notDue = pool.filter((c) => !due.some((d) => d.id === c.id))

  return (
    <div className="page">
      <PageHead
        title={title}
        lead={cardsOnly ? '把这里的卡片再过一遍。' : '记得的间隔越拉越长，忘了的会很快再来。'}
      />
      {all.length === 0 ? (
        <Card>
          <Empty>学完第一课以后，课程要点会自动变成复习卡片出现在这里。</Empty>
        </Card>
      ) : (
        <>
          <Card className="stack">
            <div className="stat-grid">
              <Stat value={due.length} label="今天到期" />
              <Stat value={upcoming} label="未来 7 天" />
              <Stat value={all.length} label="卡片总数" />
            </div>
            {due.length ? (
              <Button
                variant="primary"
                size="lg"
                block
                onClick={() => setMode({ kind: 'run', cards: due, practice: false })}
              >
                <RotateCcw size={18} /> 开始复习 · {due.length} 张
              </Button>
            ) : (
              <div className="card card--soft small">
                <CalendarClock size={16} /> 今天没有到期的卡片。可以休息，也可以提前复习。
              </div>
            )}
            {notDue.length ? (
              <Button
                block
                onClick={() => setMode({ kind: 'run', cards: notDue.slice(0, 10), practice: true })}
              >
                提前复习 10 张（可选）
              </Button>
            ) : null}
          </Card>

          {!cardsOnly ? (
            <Card>
              <b>卡片从哪来</b>
              <div className="stack small" style={{ marginTop: 8, gap: 6 }}>
                {(Object.keys(SOURCE_LABEL) as SrsCard['source'][]).map((k) =>
                  bySource[k] ? (
                    <div key={k} className="row row--between">
                      <span>{SOURCE_LABEL[k]}</span>
                      <span className="muted">{bySource[k]} 张</span>
                    </div>
                  ) : null,
                )}
                {!Object.keys(bySource).length ? <span className="muted">还没有卡片。</span> : null}
              </div>
            </Card>
          ) : null}
        </>
      )}
    </div>
  )
}
