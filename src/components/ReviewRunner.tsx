// 复习：把今天到期的卡片过一遍。要点卡自评"忘了 / 模糊 / 记得"，题目卡自动判对错。
// "忘了 / 答错"的卡片会在本次复习末尾再出现一次。

import { useEffect, useMemo, useRef, useState } from 'react'
import { Eye, RotateCcw } from 'lucide-react'
import type { QuizItem } from '../content/types'
import { GRADE_LABEL, type Grade, type SrsCard } from '../lib/srs'
import { useMistakes, useSrs } from '../stores'
import { earHint, questionForItem } from '../lib/ear/generator'
import { QuestionView } from './Quiz'
import { Button, Card, Chip } from './ui'

export const SOURCE_LABEL: Record<SrsCard['source'], string> = {
  lesson: '课程要点',
  quiz: '小测错题',
  ear: '练耳',
  ocarina: '陶笛指法',
  'hands-on': '动手任务',
}

export interface ReviewSummary {
  reviewed: number
  again: number
  minutes: number
}

interface ReviewRunnerProps {
  cards: SrsCard[]
  onDone: (summary: ReviewSummary) => void
  onCancel?: (summary: ReviewSummary) => void
}

/** 练耳卡转成一道听音题 */
function listenAsQuiz(card: SrsCard): QuizItem | null {
  if (card.type !== 'listen') return null
  const p = card.payload as { category: string; level: number; item: string }
  const q = questionForItem(p.category as never, p.level, p.item)
  return {
    type: 'listen',
    sound: q.sound,
    prompt: q.prompt,
    options: q.options,
    answer: q.answer,
    explanation: earHint(p.category, p.item) || `正确答案：${q.options[q.answer]}。`,
  }
}

function KeypointCard({ card, onGrade }: { card: SrsCard; onGrade: (g: Grade) => void }) {
  const [shown, setShown] = useState(false)
  const p = card.payload as { q: string; a: string }
  useEffect(() => {
    if (!shown) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === '1') onGrade('again')
      if (e.key === '2') onGrade('hard')
      if (e.key === '3') onGrade('good')
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [shown, onGrade])
  useEffect(() => {
    if (shown) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault()
        setShown(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [shown])
  return (
    <Card className="flashcard">
      <div className="flashcard__source">{SOURCE_LABEL[card.source]}</div>
      <div className="flashcard__q">{p.q}</div>
      {shown ? (
        <>
          <div className="flashcard__a">{p.a}</div>
          <div className="row" style={{ justifyContent: 'center' }}>
            <Button variant="danger" onClick={() => onGrade('again')}>
              忘了 <span className="tiny">1</span>
            </Button>
            <Button onClick={() => onGrade('hard')}>
              模糊 <span className="tiny">2</span>
            </Button>
            <Button variant="primary" onClick={() => onGrade('good')}>
              记得 <span className="tiny">3</span>
            </Button>
          </div>
        </>
      ) : (
        <Button variant="primary" block onClick={() => setShown(true)}>
          <Eye size={18} /> 显示答案
        </Button>
      )}
    </Card>
  )
}

export function ReviewRunner({ cards, onDone, onCancel }: ReviewRunnerProps) {
  const [queue, setQueue] = useState<SrsCard[]>(cards)
  const [pos, setPos] = useState(0)
  const [choice, setChoice] = useState<number | boolean | null>(null)
  const requeued = useRef(new Set<string>())
  const stats = useRef({ reviewed: 0, again: 0 })
  const [startedAt] = useState(() => Date.now())
  const gradeCard = useSrs((s) => s.gradeCard)
  const recordWrong = useMistakes((s) => s.recordWrong)
  const recordCorrect = useMistakes((s) => s.recordCorrect)

  const card = queue[pos]
  const listen = useMemo(() => (card?.type === 'listen' ? listenAsQuiz(card) : null), [card?.id]) // eslint-disable-line react-hooks/exhaustive-deps

  const summary = (): ReviewSummary => ({
    reviewed: stats.current.reviewed,
    again: stats.current.again,
    minutes: Math.max(0.1, (Date.now() - startedAt) / 60000),
  })

  const advance = (nextQueue: SrsCard[]) => {
    if (pos + 1 < nextQueue.length) {
      setQueue(nextQueue)
      setPos(pos + 1)
      setChoice(null)
    } else {
      onDone(summary())
    }
  }

  const grade = (g: Grade) => {
    if (!card) return
    gradeCard(card.id, g)
    stats.current.reviewed += 1
    if (g === 'again') {
      recordWrong(card)
      stats.current.again += 1
    } else {
      recordCorrect(card.id)
    }
    let nextQueue = queue
    if (
      g === 'again' &&
      !requeued.current.has(card.id) &&
      stats.current.reviewed < queue.length + 30
    ) {
      requeued.current.add(card.id)
      nextQueue = [...queue, card]
    }
    advance(nextQueue)
  }

  const quizItem =
    card?.type === 'question'
      ? ((card.payload as { quiz: QuizItem }).quiz ?? null)
      : (listen ?? null)
  const answered =
    choice === null || !quizItem || quizItem.type === 'play' ? null : choice === quizItem.answer

  if (!card) return null

  return (
    <div className="stack">
      <div className="row row--between">
        <Chip>
          第 {pos + 1} / {queue.length} 张
        </Chip>
        {onCancel ? (
          <Button size="sm" variant="ghost" onClick={() => onCancel(summary())}>
            先到这里
          </Button>
        ) : null}
      </div>
      {card.type === 'keypoint' ? (
        <KeypointCard key={card.id + pos} card={card} onGrade={grade} />
      ) : quizItem ? (
        <Card className="stack" key={card.id + pos}>
          <div className="flashcard__source">{SOURCE_LABEL[card.source]}</div>
          <QuestionView
            item={quizItem}
            answered={answered}
            chosen={choice}
            onAnswer={(c) => setChoice(c)}
          />
          {answered !== null ? (
            answered ? (
              <Button variant="primary" block onClick={() => grade('good')}>
                记住了，下一张
              </Button>
            ) : (
              <Button variant="danger" block onClick={() => grade('again')}>
                <RotateCcw size={16} /> 没记住，稍后再来
              </Button>
            )
          ) : null}
        </Card>
      ) : (
        <Card>
          <div className="flashcard__source">{SOURCE_LABEL[card.source]}</div>
          <p>{card.title}</p>
          <Button onClick={() => grade('good')}>跳过</Button>
        </Card>
      )}
      <p className="tiny muted center">
        答"忘了"或答错的卡片，会在这次复习的末尾再出现一次。{GRADE_LABEL.hard}不升不降。
      </p>
    </div>
  )
}
