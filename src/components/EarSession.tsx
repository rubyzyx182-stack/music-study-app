// 练耳答题：出题 → 播放 → 作答 → 即时反馈 → 下一题。含节奏跟打（跟着节拍敲）。

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Check, Hand, X } from 'lucide-react'
import type { QuizItem } from '../content/types'
import {
  CATEGORY_BY_ID,
  CHORD_ITEMS,
  INTERVAL_ITEMS,
  type EarCategory,
} from '../content/ear/levels'
import {
  earHint,
  generateQuestion,
  makeWeights,
  QUESTION_ID,
  type EarQuestion,
} from '../lib/ear/generator'
import { audio, type PlaybackHandle } from '../lib/audio/engine'
import { buildSequence } from '../lib/audio/sequence'
import { createCard } from '../lib/srs'
import { noteToMidi } from '../lib/music-theory'
import { parseRhythm, timeSignatureBeats } from '../lib/rhythm'
import { useEarStats, useMistakes, useSrs } from '../stores'
import { Notation, PlaySoundButton } from './Notation'
import { PianoKeyboard } from './PianoKeyboard'
import { QuestionView } from './Quiz'
import { Button, Card, Chip, cx } from './ui'

export interface EarSessionResult {
  category: EarCategory
  level: number
  correct: number
  total: number
  wrong: Array<{ item: string; question: EarQuestion }>
}

interface EarSessionProps {
  category: EarCategory
  level: number
  count: number
  onDone: (result: EarSessionResult) => void
  onCancel?: (result: EarSessionResult) => void
}

export function itemLabel(category: string, item: string): string {
  if (category === 'interval') return INTERVAL_ITEMS[item]?.name ?? item
  if (category === 'chord') return CHORD_ITEMS[item]?.name ?? item
  return item
}

/** 允许的节拍偏差（秒） */
const TAP_TOLERANCE = 0.18

export function evaluateTaps(
  onsets: number[],
  taps: number[],
): { hits: number; used: boolean[]; matched: boolean[] } {
  const used = taps.map(() => false)
  const matched = onsets.map(() => false)
  let hits = 0
  onsets.forEach((o, i) => {
    let best = -1
    let bestDiff = Infinity
    taps.forEach((t, j) => {
      if (used[j]) return
      const d = Math.abs(t - o)
      if (d <= TAP_TOLERANCE && d < bestDiff) {
        best = j
        bestDiff = d
      }
    })
    if (best >= 0) {
      used[best] = true
      matched[i] = true
      hits += 1
    }
  })
  return { hits, used, matched }
}

function RhythmTap({
  question,
  onAnswer,
}: {
  question: EarQuestion
  onAnswer: (correct: boolean) => void
}) {
  const bpm = question.bpm ?? 90
  const spb = 60 / bpm
  const bar = timeSignatureBeats(question.time ?? '4/4').beatsPerBar
  const onsets = useMemo(() => {
    let t = 0
    const out: number[] = []
    for (const c of parseRhythm(question.pattern ?? 'q')) {
      if (!c.rest) out.push(t)
      t += c.beats
    }
    return out.map((b) => b * spb)
  }, [question.pattern, spb])
  const [phase, setPhase] = useState<'ready' | 'listening' | 'tapping' | 'result'>('ready')
  const [taps, setTaps] = useState<number[]>([])
  const tapsRef = useRef<number[]>([])
  const barStart = useRef(0)
  const handle = useRef<PlaybackHandle | null>(null)
  const [result, setResult] = useState<ReturnType<typeof evaluateTaps> | null>(null)

  const stop = () => {
    handle.current?.stop()
    handle.current = null
  }

  const listen = () => {
    stop()
    setPhase('listening')
    void audio.unlock().then(() => {
      const seq = buildSequence(
        [{ type: 'rhythm', pattern: question.pattern ?? 'q', bpm, time: question.time }],
        { bpm, countIn: 4 },
      )
      handle.current = audio.playSequence(seq, {
        onEnd: () => {
          handle.current = null
          startTapping()
        },
      })
    })
  }

  const startTapping = () => {
    tapsRef.current = []
    setTaps([])
    setResult(null)
    setPhase('tapping')
    const seq = buildSequence([{ type: 'rest', beats: bar }], { bpm, countIn: 4 })
    const start = audio.now() + 0.1 + 4 * spb
    barStart.current = start
    handle.current = audio.playSequence(seq, {
      onEnd: () => {
        handle.current = null
        finish()
      },
    })
  }

  const finish = () => {
    const list = tapsRef.current
    const r = evaluateTaps(onsets, list)
    setResult(r)
    setPhase('result')
    const extras = list.length - r.hits
    const ok = r.hits / Math.max(1, onsets.length) >= 0.75 && extras <= 1
    onAnswer(ok)
  }

  const tap = useCallback(() => {
    if (phase !== 'tapping') return
    const t = audio.now() - barStart.current
    if (t < -0.3 || t > bar * spb + 0.3) return
    tapsRef.current = [...tapsRef.current, t]
    setTaps(tapsRef.current)
  }, [phase, spb, bar])

  useEffect(() => {
    if (phase !== 'tapping') return
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault()
        tap()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [phase, tap])

  useEffect(() => () => stop(), [])

  const total = bar * spb
  const [hitNow, setHitNow] = useState(false)
  const doTap = () => {
    tap()
    setHitNow(true)
    window.setTimeout(() => setHitNow(false), 90)
  }

  return (
    <div className="stack tap-zone">
      {phase === 'ready' || phase === 'listening' ? (
        <Button variant="primary" size="lg" block disabled={phase === 'listening'} onClick={listen}>
          {phase === 'ready' ? '先听一遍（四拍预备 + 节奏）' : '正在播放…'}
        </Button>
      ) : null}
      {phase === 'tapping' ? (
        <>
          <p className="center" style={{ margin: 0 }}>
            预备拍结束后，跟着节拍把这个节奏<b>敲出来</b>
          </p>
          <button
            type="button"
            className={cx('tap-btn', hitNow && 'tap-btn--hit')}
            onPointerDown={(e) => {
              e.preventDefault()
              doTap()
            }}
          >
            <Hand size={26} /> 在这里敲（电脑可按空格键）
          </button>
        </>
      ) : null}
      {phase === 'result' && result ? (
        <>
          <div className="tap-track">
            {onsets.map((o, i) => (
              <span key={i} className="tap-mark" style={{ left: `${(o / total) * 100}%` }} />
            ))}
            {taps.map((t, j) => (
              <span
                key={`t${j}`}
                className={result.used[j] ? 'tap-hit' : 'tap-miss'}
                style={{ left: `${Math.max(0, Math.min(99.5, (t / total) * 100))}%` }}
              />
            ))}
          </div>
          <p className="small muted center" style={{ margin: 0 }}>
            竖线是节奏的位置，绿点是你敲中的，红点是敲空或多敲的。
          </p>
          <p className="center" style={{ margin: 0 }}>
            敲中 {result.hits} / {onsets.length} 个
          </p>
        </>
      ) : null}
    </div>
  )
}

export function EarSession({ category, level, count, onDone, onCancel }: EarSessionProps) {
  const stats = useEarStats((s) => s.stats)
  const record = useEarStats((s) => s.record)
  const addCards = useSrs((s) => s.addCards)
  const recordWrong = useMistakes((s) => s.recordWrong)
  const [index, setIndex] = useState(0)
  const [question, setQuestion] = useState<EarQuestion | null>(() =>
    generateQuestion(category, level, Math.random, makeWeights(stats, category, level)),
  )
  const [answered, setAnswered] = useState<boolean | null>(null)
  const [choice, setChoice] = useState<number | null>(null)
  const [replays, setReplays] = useState(0)
  const [finished, setFinished] = useState<EarSessionResult | null>(null)
  const results = useRef<{
    correct: number
    wrong: Array<{ item: string; question: EarQuestion }>
  }>({ correct: 0, wrong: [] })
  const [playToken, setPlayToken] = useState(0)

  const next = useCallback(() => {
    const weights = makeWeights(stats, category, level)
    const q = generateQuestion(category, level, Math.random, weights)
    setQuestion(q)
    setAnswered(null)
    setChoice(null)
    setReplays(0)
  }, [stats, category, level])

  // 听音题进入后自动播放一次
  useEffect(() => {
    if (!question || answered !== null || question.input === 'tap' || question.input === 'self')
      return
    if (!audio.unlocked) return
    const t = window.setTimeout(() => setPlayToken((n) => n + 1), 350)
    return () => window.clearTimeout(t)
  }, [question, answered])

  const end = useCallback(
    (partial: boolean) => {
      const r: EarSessionResult = {
        category,
        level,
        correct: results.current.correct,
        total: partial ? index : count,
        wrong: results.current.wrong,
      }
      setFinished(r)
    },
    [category, level, count, index],
  )

  const answer = (correct: boolean) => {
    if (!question || answered !== null) return
    audio.feedback(correct)
    setAnswered(correct)
    if (correct) results.current.correct += 1
    else results.current.wrong = [...results.current.wrong, { item: question.item, question }]
    record(category, level, question.item, correct)
    if (!correct) {
      const card = createCard({
        id: QUESTION_ID(category, level, question.item),
        source: 'ear',
        type: 'listen',
        ref: `ear/${category}/${level}`,
        title: `${CATEGORY_BY_ID[category].name} · ${itemLabel(category, question.item)}`,
        payload: { category, level, item: question.item },
      })
      addCards([card])
      recordWrong(card)
    }
  }

  const goNext = () => {
    if (index + 1 >= count) {
      end(false)
      return
    }
    setIndex(index + 1)
    next()
  }

  const def = CATEGORY_BY_ID[category]
  const asQuizItem = useMemo<QuizItem | null>(() => {
    if (!question) return null
    if (question.input === 'options' && !question.optionMusic) {
      return {
        type: 'listen',
        sound: question.sound,
        prompt: question.prompt,
        options: question.options,
        answer: question.answer,
        explanation:
          earHint(category, question.item) || `正确答案：${question.options[question.answer]}。`,
      }
    }
    return null
  }, [question, category])

  if (finished) {
    const pct = finished.total ? Math.round((finished.correct / finished.total) * 100) : 0
    return (
      <Card className="stack center">
        <div className="result-emoji">{pct >= 80 ? '🎉' : pct >= 50 ? '👍' : '🌱'}</div>
        <h2>这一组做完了</h2>
        <div className="stat__value">
          {finished.correct} / {finished.total}
        </div>
        <p className="muted small">
          正确率 {pct}%{pct < 80 ? '，做错的会在复习里再出现，不急。' : '，很棒！'}
        </p>
        {finished.wrong.length ? (
          <div className="stack" style={{ textAlign: 'left' }}>
            <b>这一组做错的：</b>
            {finished.wrong.map((w, i) => (
              <div key={i} className="row" style={{ justifyContent: 'space-between' }}>
                <span>{itemLabel(category, w.item)}</span>
                <PlaySoundButton events={w.question.sound} label="再听一次" />
              </div>
            ))}
          </div>
        ) : null}
        <Button variant="primary" block onClick={() => onDone(finished)}>
          完成
        </Button>
      </Card>
    )
  }

  if (!question)
    return (
      <Card>
        <div className="empty">正在出题…</div>
      </Card>
    )

  const hint = earHint(category, question.item)
  const canReplay = replays < 3
  const replay = () => {
    if (!canReplay) return
    setReplays((r) => r + 1)
    setPlayToken((n) => n + 1)
  }

  return (
    <Card className="stack">
      <div className="row row--between">
        <Chip>
          {def.name} · 第 {level} 级
        </Chip>
        <span className="quiz__count">
          {index + 1} / {count}
        </span>
      </div>
      <div className="quiz__prompt">{question.prompt}</div>

      {question.input !== 'tap' && question.input !== 'piano' ? (
        <div className="row">
          <PlaySoundButton events={question.sound} label="播放" token={playToken} />
          <span className="muted small">
            {question.input === 'self' ? '想听几遍都行' : `可重听（还剩 ${3 - replays} 次）`}
          </span>
        </div>
      ) : null}

      {question.input === 'piano' ? (
        <>
          <div className="row">
            <PlaySoundButton events={question.sound} label="播放" token={playToken} />
            <span className="muted small">在下面找到并弹出这个音</span>
          </div>
          <PianoKeyboard
            compact
            autoOctave
            onNote={(midi) => answer(midi === noteToMidi(question.options[question.answer]))}
          />
        </>
      ) : null}

      {question.input === 'tap' ? <RhythmTap question={question} onAnswer={answer} /> : null}

      {question.input === 'self' ? (
        <>
          {answered !== null ? (
            <Notation music={question.optionMusic![0]} playable={false} title="刚才的短句" />
          ) : null}
          <div className="quiz__options quiz__options--row">
            {question.options.map((opt, i) => (
              <button
                key={opt}
                type="button"
                disabled={answered !== null}
                className={cx(
                  'quiz__option',
                  answered !== null && i === 0 && 'quiz__option--correct',
                )}
                onClick={() => answer(i === 0)}
              >
                {opt}
              </button>
            ))}
          </div>
        </>
      ) : null}

      {asQuizItem && question.input === 'options' ? (
        <QuestionView
          key={index}
          item={asQuizItem}
          answered={answered}
          chosen={choice}
          sound={false}
          onAnswer={(c) => {
            setChoice(c as number)
            answer(c === question.answer)
          }}
        />
      ) : null}

      {question.optionMusic && question.input === 'options' ? (
        <div className="quiz__options">
          {question.optionMusic.map((m, i) => {
            let state = ''
            if (answered !== null) {
              if (i === question.answer) state = 'quiz__option--correct'
              else if (i === choice) state = 'quiz__option--wrong'
            }
            return (
              <button
                key={i}
                type="button"
                disabled={answered !== null}
                className={cx(
                  'quiz__option',
                  state,
                  question.category === 'melody' && 'quiz__option--notation',
                )}
                style={{ padding: 8, flexDirection: 'column' }}
                onClick={() => {
                  setChoice(i)
                  answer(i === question.answer)
                }}
              >
                <span className="quiz__key">{String.fromCharCode(65 + i)}</span>
                <Notation music={m} playable={false} />
              </button>
            )
          })}
        </div>
      ) : null}

      {answered !== null ? (
        <>
          <div
            className={cx(
              'quiz__feedback',
              answered ? 'quiz__feedback--ok' : 'quiz__feedback--bad',
            )}
            role="status"
          >
            <b className="row" style={{ gap: 6 }}>
              {answered ? <Check size={18} /> : <X size={18} />}
              {answered ? '答对了' : '再听一次'}
              {question.input !== 'self' ? `：${question.options[question.answer]}` : ''}
            </b>
            {hint ||
              (question.category === 'rhythm' || question.category === 'rhythm-tap'
                ? '可以再听一遍，跟着节奏念一念"ta ta ti-ti"。'
                : '')}
          </div>
          {question.input !== 'tap' && question.input !== 'piano' && question.input !== 'self' ? (
            <Button size="sm" variant="ghost" disabled={!canReplay} onClick={replay}>
              再听一遍{canReplay ? '' : '（这次不行了）'}
            </Button>
          ) : null}
          <Button variant="primary" block onClick={goNext}>
            {index + 1 >= count ? '完成这一组' : '下一题'}
          </Button>
        </>
      ) : onCancel ? (
        <Button variant="ghost" onClick={() => end(true)}>
          先到这里
        </Button>
      ) : null}
    </Card>
  )
}
