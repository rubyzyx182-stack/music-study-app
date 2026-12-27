// 练耳：自由练习的入口（按类别、等级），以及一次练习（/ear/session）。

import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import {
  ArrowLeft,
  AudioLines,
  ChevronDown,
  Drum,
  Hand,
  Hash,
  Layers,
  Lock,
  Mic,
  MoveHorizontal,
  Music,
  PartyPopper,
  Repeat,
  Waves,
  type LucideIcon,
} from 'lucide-react'
import { EAR_CATEGORIES, LEVEL_UNLOCK, type EarCategory } from '../content/ear/levels'
import {
  categoryStats,
  categoryUnlocked,
  levelStats,
  levelUnlocked,
  percent,
} from '../lib/ear/generator'
import { todayKey, useDaily, useEarStats, useSettings } from '../stores'
import { EarSession, type EarSessionResult } from '../components/EarSession'
import { Button, Card, Chip, PageHead, Tip, cx } from '../components/ui'

const CAT_ICON: Record<EarCategory, LucideIcon> = {
  pitch: Waves,
  note: Music,
  interval: MoveHorizontal,
  chord: Layers,
  rhythm: Drum,
  'rhythm-tap': Hand,
  melody: AudioLines,
  degree: Hash,
  sing: Mic,
}

/** 一次练耳（从练耳页选好类别和等级后进入） */
function EarSessionView() {
  const location = useLocation()
  const navigate = useNavigate()
  const settings = useSettings()
  const markTask = useDaily((s) => s.markTask)
  const addEar = useDaily((s) => s.addEar)
  const addMinutes = useDaily((s) => s.addMinutes)
  const state = location.state as { category?: EarCategory; level?: number } | null
  const [result, setResult] = useState<EarSessionResult | null>(null)
  const [round, setRound] = useState(0)

  const record = (r: EarSessionResult) => {
    const key = todayKey()
    addEar(key, {
      category: r.category,
      level: r.level,
      correct: r.correct,
      total: r.total,
      at: Date.now(),
    })
    markTask(key, 'ear')
    addMinutes(key, Math.max(1, Math.round(r.total * 0.4)))
  }

  if (!state?.category || !state.level) {
    return (
      <div className="page">
        <Card className="center stack">
          <h2>先选一个练习</h2>
          <p className="muted small">回到练耳页，挑一个类别和等级。</p>
          <Button variant="primary" onClick={() => navigate('/ear')}>
            回到练耳
          </Button>
        </Card>
      </div>
    )
  }

  const def = EAR_CATEGORIES.find((c) => c.id === state.category)
  const lv = def?.levels.find((l) => l.level === state.level)

  if (result) {
    const acc = percent(result.correct, result.total)
    return (
      <div className="page">
        <Card className="stack center">
          <div className="result-emoji">{acc >= 80 ? '🎉' : acc >= 60 ? '👍' : '🌱'}</div>
          <h2>这一组做完了</h2>
          <div className="stat__value">
            {result.correct} / {result.total}
          </div>
          <p className="muted small">
            {acc >= 80
              ? '耳朵很灵。'
              : acc >= 60
                ? '不错，做错的会在复习里再出现。'
                : '没关系，做错的会在复习里再出现，多听几遍就熟了。'}
          </p>
          <Button
            variant="primary"
            block
            onClick={() => {
              setResult(null)
              setRound((r) => r + 1)
            }}
          >
            <Repeat size={16} /> 再来一组
          </Button>
          <Button block variant="ghost" onClick={() => navigate('/ear')}>
            回到练耳
          </Button>
        </Card>
      </div>
    )
  }

  return (
    <div className="page">
      <div className="row row--between">
        <button type="button" className="btn btn--ghost btn--sm" onClick={() => navigate('/ear')}>
          <ArrowLeft size={16} /> 换一个练习
        </button>
        <Chip>
          {def?.name} · 第 {state.level} 级 {lv ? `· ${lv.title}` : ''}
        </Chip>
      </div>
      <EarSession
        key={`${state.category}-${state.level}-${round}`}
        category={state.category}
        level={state.level}
        count={settings.earPerSession}
        onDone={(r) => {
          record(r)
          setResult(r)
        }}
        onCancel={(r) => {
          record(r)
          navigate('/ear')
        }}
      />
    </div>
  )
}

function CategoryCard({ cat }: { cat: (typeof EAR_CATEGORIES)[number] }) {
  const navigate = useNavigate()
  const stats = useEarStats((s) => s.stats)
  const [open, setOpen] = useState(false)
  const Icon = CAT_ICON[cat.id]
  const overall = categoryStats(stats, cat.id)
  const unlocked = categoryUnlocked(stats, cat.id)
  const intervalPrev = levelStats(stats, 'interval', 2)

  return (
    <Card style={{ padding: 0 }} className={cx(!unlocked && 'ear-level--locked')}>
      <button
        type="button"
        className="ear-cat"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
      >
        <span className="ear-cat__icon">
          <Icon size={22} />
        </span>
        <span style={{ flex: 1 }}>
          <b>{cat.name}</b>
          <span className="small muted"> · {cat.short}</span>
          <div className="small muted">{cat.desc}</div>
        </span>
        {unlocked ? (
          overall.attempts ? (
            <Chip tone={percent(overall.correct, overall.attempts) >= 80 ? 'success' : 'accent'}>
              {percent(overall.correct, overall.attempts)}%
            </Chip>
          ) : null
        ) : (
          <Chip tone="lock">进阶</Chip>
        )}
        <ChevronDown
          size={18}
          style={{ transform: open ? 'rotate(180deg)' : undefined, transition: 'transform .2s' }}
        />
      </button>
      {open ? (
        <div className="stack" style={{ padding: '0 12px 12px' }}>
          {!unlocked ? (
            <Tip>
              这是进阶内容。把「音程听辨」第 2 级做到 <b>{LEVEL_UNLOCK.attempts} 题、正确率 80%</b>{' '}
              以上就会解锁（目前 {intervalPrev.attempts} 题、正确率{' '}
              {percent(intervalPrev.correct, intervalPrev.attempts)}%）。
            </Tip>
          ) : null}
          {cat.levels.map((lv) => {
            const ok = unlocked && levelUnlocked(stats, cat.id, lv.level)
            const s = levelStats(stats, cat.id, lv.level)
            const prev = levelStats(stats, cat.id, lv.level - 1)
            return (
              <button
                key={lv.level}
                type="button"
                className={cx('ear-level', !ok && 'ear-level--locked')}
                disabled={!ok}
                onClick={() =>
                  navigate('/ear/session', { state: { category: cat.id, level: lv.level } })
                }
              >
                <span style={{ flex: 1 }}>
                  <b>
                    第 {lv.level} 级 · {lv.title}
                  </b>
                  <div className="small muted">{lv.desc}</div>
                </span>
                <span className="ear-level__acc">
                  {ok ? (
                    s.attempts ? (
                      `正确率 ${percent(s.correct, s.attempts)}% · ${s.attempts} 题`
                    ) : (
                      '还没练过'
                    )
                  ) : (
                    <>
                      <Lock size={13} /> {prev.attempts}/{LEVEL_UNLOCK.attempts} 题
                    </>
                  )}
                </span>
              </button>
            )
          })}
        </div>
      ) : null}
    </Card>
  )
}

export function EarTraining({ session = false }: { session?: boolean }) {
  if (session) return <EarSessionView />
  return (
    <div className="page">
      <PageHead title="练耳" lead="每天几分钟，耳朵会慢慢变得可靠。" />
      <Tip>
        <b>小建议：</b>戴上耳机，先听清再选，不用抢时间。答错了没关系，做错的题会在复习里再出现。
      </Tip>
      <div className="stack">
        {EAR_CATEGORIES.map((c) => (
          <CategoryCard key={c.id} cat={c} />
        ))}
      </div>
      <Card className="center" style={{ padding: 12 }}>
        <PartyPopper size={20} className="muted" />
        <p className="small muted" style={{ margin: '4px 0 0' }}>
          每一级累计 {LEVEL_UNLOCK.attempts} 题且正确率 {Math.round(LEVEL_UNLOCK.accuracy * 100)}
          %，就解锁下一级。
        </p>
      </Card>
    </div>
  )
}
