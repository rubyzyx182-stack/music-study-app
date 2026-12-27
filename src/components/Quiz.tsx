// 小测：单选题、判断题、看谱题、听音题、点键题。即时判对错并显示解析。

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowRight, Check, X } from 'lucide-react'
import type { QuizItem } from '../content/types'
import { noteToMidi } from '../lib/music-theory'
import { Notation, PlaySoundButton } from './Notation'
import { PianoKeyboard } from './PianoKeyboard'
import { Button, Card, cx } from './ui'
import { audio } from '../lib/audio/engine'

export interface QuizResult {
  correct: number
  total: number
  wrong: QuizItem[]
}

interface QuizProps {
  items: QuizItem[]
  /** lesson：做错的题在本课末尾再来一遍；review：只过一遍 */
  mode?: 'lesson' | 'review'
  title?: string
  onComplete: (result: QuizResult) => void
  /** 每答一题就回调一次（用于记录错题、安排复习） */
  onAnswer?: (item: QuizItem, correct: boolean) => void
  onProgress?: (index: number) => void
  startIndex?: number
  onCancel?: () => void
}

export function quizPrompt(item: QuizItem): string {
  switch (item.type) {
    case 'choice':
    case 'truefalse':
    case 'play':
      return item.prompt
    case 'read':
      return item.prompt
    case 'listen':
      return item.prompt
  }
}

/** 判断一道题答对了没有（点键题由界面直接回调） */
export function isCorrectAnswer(item: QuizItem, choice: number | boolean): boolean {
  switch (item.type) {
    case 'choice':
    case 'read':
    case 'listen':
      return choice === item.answer
    case 'truefalse':
      return choice === item.answer
    case 'play':
      return true
  }
}

export function correctLabel(item: QuizItem): string {
  switch (item.type) {
    case 'choice':
    case 'read':
    case 'listen':
      return item.options[item.answer] ?? ''
    case 'truefalse':
      return item.answer ? '正确' : '错误'
    case 'play':
      return item.notes.join(' ')
  }
}

interface QuestionViewProps {
  item: QuizItem
  answered: boolean | null
  onAnswer: (choice: number | boolean) => void
  children?: ReactNode
  /** 用户选的是哪个选项（用来标出选错的那个） */
  chosen?: number | boolean | null
  /** 选择后是否播放答对 / 答错的提示音（默认开） */
  sound?: boolean
}

/** 一道题的界面（不含"下一题"按钮） */
export function QuestionView({
  item,
  answered,
  onAnswer,
  children,
  chosen = null,
  sound = true,
}: QuestionViewProps) {
  const [playToken, setPlayToken] = useState(0)
  const [progress, setProgress] = useState(0)

  // 听音题：进入后自动播放一次（音频已经解锁时）
  useEffect(() => {
    if (item.type !== 'listen' || answered !== null) return
    if (!audio.unlocked) return
    const t = window.setTimeout(() => setPlayToken((n) => n + 1), 350)
    return () => window.clearTimeout(t)
  }, [item, answered])

  const choose = (i: number | boolean) => {
    if (answered !== null) return
    if (sound && item.type !== 'play') audio.feedback(isCorrectAnswer(item, i))
    onAnswer(i)
  }

  useEffect(() => {
    if (answered !== null || item.type === 'play') return
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA') return
      const n = Number(e.key)
      const max = item.type === 'truefalse' ? 2 : item.options.length
      if (n >= 1 && n <= max) {
        e.preventDefault()
        if (item.type === 'truefalse') choose(n === 1)
        else choose(n - 1)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [item, answered]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="quiz">
      <div className="quiz__prompt">{quizPrompt(item)}</div>

      {item.type === 'read' ? <Notation music={item.music} playable={false} /> : null}

      {item.type === 'listen' ? (
        <div className="row">
          <PlaySoundButton events={item.sound} label="播放" token={playToken} />
          <span className="muted small">可以反复听</span>
        </div>
      ) : null}

      {item.type === 'play' ? (
        <>
          <div className="row small muted">
            按顺序弹出：<b style={{ color: 'var(--accent-ink)' }}>{item.notes.join(' → ')}</b>
            <span className="spacer" />
            已弹出 {progress} / {item.notes.length}
          </div>
          <PianoKeyboard
            compact
            autoOctave
            target={new Set(item.notes.slice(progress).map(noteToMidi))}
            onNote={(midi) => {
              const expected = noteToMidi(item.notes[progress])
              if (midi === expected) {
                const next = progress + 1
                setProgress(next)
                if (next >= item.notes.length) onAnswer(true)
              } else {
                setProgress(0)
                onAnswer(false)
              }
            }}
          />
        </>
      ) : null}

      {item.type === 'truefalse' ? (
        <div className="quiz__options quiz__options--row">
          {['正确', '错误'].map((label, i) => {
            const value = i === 0
            const state =
              answered === null
                ? ''
                : value === item.answer
                  ? 'quiz__option--correct'
                  : value === answered
                    ? 'quiz__option--wrong'
                    : ''
            return (
              <button
                key={label}
                type="button"
                disabled={answered !== null}
                className={cx('quiz__option', state)}
                onClick={() => choose(value)}
              >
                {state === 'quiz__option--correct' ? (
                  <Check size={18} />
                ) : state === 'quiz__option--wrong' ? (
                  <X size={18} />
                ) : null}
                <span className="quiz__key">{i + 1}</span>
                {label}
              </button>
            )
          })}
        </div>
      ) : null}

      {item.type === 'choice' || item.type === 'read' || item.type === 'listen' ? (
        <div
          className={cx(
            'quiz__options',
            item.options.length <= 2 && item.type !== 'read' && 'quiz__options--row',
          )}
        >
          {item.options.map((opt, i) => {
            let state = ''
            if (answered !== null) {
              if (i === item.answer) state = 'quiz__option--correct'
              else if (i === chosen) state = 'quiz__option--wrong'
            }
            return (
              <button
                key={i}
                type="button"
                disabled={answered !== null}
                className={cx('quiz__option', state)}
                onClick={() => choose(i)}
              >
                {state === 'quiz__option--correct' ? (
                  <Check size={18} />
                ) : state === 'quiz__option--wrong' ? (
                  <X size={18} />
                ) : (
                  <span className="quiz__key">{i + 1}</span>
                )}
                {opt}
              </button>
            )
          })}
        </div>
      ) : null}

      {answered !== null ? (
        <div
          className={cx('quiz__feedback', answered ? 'quiz__feedback--ok' : 'quiz__feedback--bad')}
          role="status"
        >
          <b>{answered ? '答对了' : '再想想'}</b>
          {!answered && item.type !== 'play' && item.type !== 'truefalse' ? (
            <>正确答案：{correctLabel(item)}。 </>
          ) : null}
          {item.explanation}
        </div>
      ) : null}
      {children}
    </div>
  )
}

export function Quiz({
  items,
  mode = 'lesson',
  title,
  onComplete,
  onAnswer,
  onProgress,
  startIndex = 0,
  onCancel,
}: QuizProps) {
  const [index, setIndex] = useState(startIndex)
  const [answered, setAnswered] = useState<boolean | null>(null)
  const [choice, setChoice] = useState<number | boolean | null>(null)
  const [retries, setRetries] = useState<QuizItem[]>([])
  const [inRetry, setInRetry] = useState(false)
  const [retryIndex, setRetryIndex] = useState(0)
  const correctRef = useRef(0)
  const wrongRef = useRef<QuizItem[]>([])

  const queue = inRetry ? retries : items
  const pos = inRetry ? retryIndex : index
  const item = queue[pos]

  const finish = useCallback(() => {
    onComplete({
      correct: correctRef.current,
      total: items.length - startIndex,
      wrong: wrongRef.current,
    })
  }, [items, onComplete, startIndex])

  const answer = (c: number | boolean) => {
    if (answered !== null || !item) return
    const ok = isCorrectAnswer(item, c)
    setChoice(c)
    setAnswered(ok)
    if (inRetry) return
    if (ok) correctRef.current += 1
    else {
      wrongRef.current = [...wrongRef.current, item]
      if (mode === 'lesson') setRetries((r) => [...r, item])
    }
    onAnswer?.(item, ok)
  }

  const next = () => {
    if (!item) return
    if (pos + 1 < queue.length) {
      if (inRetry) setRetryIndex(pos + 1)
      else {
        setIndex(pos + 1)
        onProgress?.(pos + 1)
      }
      setAnswered(null)
      setChoice(null)
      return
    }
    if (!inRetry && retries.length) {
      setInRetry(true)
      setRetryIndex(0)
      setAnswered(null)
      setChoice(null)
      return
    }
    finish()
  }

  useEffect(() => {
    if (!item) finish()
  }, [item, finish])

  if (!item) return null

  return (
    <Card className="stack">
      <div className="row row--between">
        {title ? <span className="small muted">{title}</span> : <span />}
        <span className="quiz__count">
          {inRetry ? '错题重练 ' : ''}
          {pos + 1} / {queue.length}
        </span>
      </div>
      {inRetry && pos === 0 ? (
        <p className="small muted" style={{ margin: 0 }}>
          刚才做错的题，再来一遍（不计分）。
        </p>
      ) : null}
      {/* 按题号重新挂载：换一道题时，点键进度、八度位置这些内部状态要从头来 */}
      <QuestionView
        key={inRetry ? `r${retryIndex}` : String(index)}
        item={item}
        answered={answered}
        chosen={choice}
        onAnswer={answer}
      />
      {answered !== null ? (
        <Button variant="primary" block onClick={next}>
          {pos + 1 < queue.length ? '下一题' : !inRetry && retries.length ? '重练错题' : '完成'}
          <ArrowRight size={18} />
        </Button>
      ) : onCancel ? (
        <Button variant="ghost" onClick={onCancel}>
          先退出，下次从这里继续
        </Button>
      ) : null}
    </Card>
  )
}
