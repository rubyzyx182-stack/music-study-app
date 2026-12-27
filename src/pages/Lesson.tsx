// 上课：读讲解 → 做小测 → 动手任务。可嵌入每日流程，也可以单独打开。

import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { ArrowLeft, ArrowRight, Lock, Sparkles } from 'lucide-react'
import { LESSON_BY_ID } from '../content/curriculum'
import { createCard, type SrsCard } from '../lib/srs'
import { requestPersistentStorage } from '../lib/storage'
import { lessonState } from '../lib/today'
import { todayKey, useDaily, useMistakes, useProgress, useSettings, useSrs } from '../stores'
import { Quiz, type QuizResult } from '../components/Quiz'
import { LessonBlocks } from '../components/LessonBlocks'
import { HandsOn } from '../components/HandsOn'
import { Button, Card, Chip, Tip } from '../components/ui'

interface LessonProps {
  /** 嵌入每日流程时传入课程 id，并在结束后回调而不是跳转 */
  lessonId?: string
  onFinished?: () => void
}

export function Lesson({ lessonId: propId, onFinished }: LessonProps) {
  const { id: paramId } = useParams()
  const id = propId ?? paramId
  const lesson = id ? LESSON_BY_ID[id] : undefined
  const navigate = useNavigate()
  const settings = useSettings()
  const progress = useProgress((s) => s.lessons)
  const updateLesson = useProgress((s) => s.updateLesson)
  const addCards = useSrs((s) => s.addCards)
  const recordWrong = useMistakes((s) => s.recordWrong)
  const markTask = useDaily((s) => s.markTask)
  const addLesson = useDaily((s) => s.addLesson)
  const addMinutes = useDaily((s) => s.addMinutes)
  const record = id ? progress[id] : undefined
  const state = id ? lessonState(id, progress, settings.unlockMode) : 'locked'
  // 上次做到一半的小测，从这里继续
  const [phase, setPhase] = useState<'read' | 'quiz' | 'result' | 'hands-on' | 'done'>(() =>
    record?.cursor?.quiz ? 'quiz' : 'read',
  )
  const [score, setScore] = useState<QuizResult | null>(null)
  const [startedAt] = useState(() => Date.now())

  useEffect(() => {
    if (phase === 'read' && id) updateLesson(id, { cursor: { block: 0, quiz: 0 } })
  }, [phase, id, updateLesson])

  const onComplete = useCallback(
    (result: QuizResult) => {
      if (!lesson) return
      setScore(result)
      setPhase('result')
      const pct = result.total ? Math.round((result.correct / result.total) * 100) : 0
      updateLesson(lesson.id, {
        status: 'completed',
        completedAt: Date.now(),
        bestScore: Math.max(record?.bestScore ?? 0, pct),
        attempts: (record?.attempts ?? 0) + 1,
        cursor: { block: 0, quiz: 0 },
      })
      const today = new Date()
      const key = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
      markTask(key, 'lesson')
      addLesson(key, lesson.id)
      addMinutes(key, Math.max(1, Math.round((Date.now() - startedAt) / 60000)))
      // 要点变复习卡；错题也进复习
      const cards: SrsCard[] = lesson.keypoints.map((k, i) =>
        createCard({
          id: `${lesson.id}#k${i + 1}`,
          source: 'lesson',
          type: 'keypoint',
          ref: `${lesson.id} 要点 ${i + 1}`,
          title: `${lesson.title} · 要点 ${i + 1}`,
          payload: { q: k.q, a: k.a },
        }),
      )
      for (const item of result.wrong) {
        const idx = lesson.quiz.indexOf(item)
        const card = createCard({
          id: `${lesson.id}#q${idx + 1}`,
          source: 'quiz',
          type: 'question',
          ref: `${lesson.id} 小测第 ${idx + 1} 题`,
          title: `${lesson.title} · 小测第 ${idx + 1} 题`,
          payload: { quiz: item, title: `${lesson.title} · 第 ${idx + 1} 题` },
        })
        cards.push(card)
        recordWrong(card)
      }
      addCards(cards)
      void requestPersistentStorage()
    },
    [
      lesson,
      record,
      updateLesson,
      markTask,
      addLesson,
      addMinutes,
      startedAt,
      addCards,
      recordWrong,
    ],
  )

  if (!lesson) {
    return (
      <div className="page">
        <Card className="center">
          <h2>找不到这节课</h2>
          <Button variant="primary" onClick={() => navigate('/courses')}>
            回到课程列表
          </Button>
        </Card>
      </div>
    )
  }

  if (state === 'locked') {
    return (
      <div className="page">
        <Card className="center stack">
          <Lock size={36} className="muted" />
          <h2>这节课还没解锁</h2>
          <p className="muted small">
            {settings.unlockMode === 'strict'
              ? '先把上一课的小测做到 80 分以上，这一课就会解锁。'
              : '先把上一课学完，这一课就会解锁。如果想提前看看，可以在设置里把解锁方式改成"自由"。'}
          </p>
          <Button variant="primary" onClick={() => navigate('/courses')}>
            回到课程列表
          </Button>
        </Card>
      </div>
    )
  }

  const isExtra = Boolean(onFinished)
  const back = () => (isExtra ? navigate('/session') : navigate('/courses'))

  if (phase === 'read') {
    return (
      <div className="page">
        <div className="row row--between">
          <button type="button" className="btn btn--ghost btn--sm" onClick={back}>
            <ArrowLeft size={16} /> {isExtra ? '回到今日练习' : '课程列表'}
          </button>
          <Chip>
            第 {lesson.week} 周 · 约 {lesson.minutes} 分钟
          </Chip>
        </div>
        <div>
          <h1>{lesson.title}</h1>
          <div className="lesson-goal">
            <b>本课目标：</b>
            {lesson.goal}
          </div>
        </div>
        <LessonBlocks blocks={lesson.blocks} />
        {lesson.pitfalls ? (
          <Tip>
            <b>易错点：</b>
            {lesson.pitfalls}
          </Tip>
        ) : null}
        {lesson.vocalTip ? <div className="vocal-tip">{lesson.vocalTip}</div> : null}
        <Card>
          <b>要点总结</b>
          <div className="keypoint-list" style={{ marginTop: 8 }}>
            {lesson.keypoints.map((k, i) => (
              <div key={i} className="keypoint">
                <b>{k.q}</b>
                {k.a}
              </div>
            ))}
          </div>
          <p className="tiny muted" style={{ marginBottom: 0, marginTop: 8 }}>
            这些要点会自动进入复习计划。
          </p>
        </Card>
        <Button variant="primary" size="lg" block onClick={() => setPhase('quiz')}>
          读懂了，做小测 <ArrowRight size={18} />
        </Button>
      </div>
    )
  }

  if (phase === 'quiz') {
    return (
      <div className="page">
        <div className="row row--between">
          <button type="button" className="btn btn--ghost btn--sm" onClick={back}>
            <ArrowLeft size={16} /> 先退出
          </button>
          <Chip>{lesson.title}</Chip>
        </div>
        <Quiz
          items={lesson.quiz}
          mode="lesson"
          title="本课小测"
          startIndex={record?.cursor?.quiz ?? 0}
          onProgress={(i) => updateLesson(lesson.id, { cursor: { block: 0, quiz: i } })}
          onCancel={back}
          onComplete={onComplete}
        />
      </div>
    )
  }

  if (phase === 'result' && score) {
    const pct = score.total ? Math.round((score.correct / score.total) * 100) : 0
    const nextLesson = (() => {
      const all = Object.values(LESSON_BY_ID).sort((a, b) => a.week - b.week || a.index - b.index)
      const i = all.findIndex((l) => l.id === lesson.id)
      return i >= 0 ? all[i + 1] : undefined
    })()
    return (
      <div className="page">
        <Card className="stack center">
          <div className="result-emoji">{pct >= 80 ? '🎉' : pct >= 60 ? '👍' : '🌱'}</div>
          <h2>小测完成</h2>
          <div className="stat__value">
            {score.correct} / {score.total}
          </div>
          <p className="muted small">
            {pct >= 80
              ? '掌握得很好。'
              : pct >= 60
                ? '不错，错过的题会在复习里再出现。'
                : '没关系，要点卡片和错题都会在复习里再来一遍。'}
          </p>
          {record?.handsOn !== 'done' && lesson.handsOn ? (
            <Button variant="primary" block onClick={() => setPhase('hands-on')}>
              做一下动手任务
            </Button>
          ) : null}
          <div className="row" style={{ justifyContent: 'center' }}>
            {lesson.handsOn && record?.handsOn !== 'done' ? (
              <Button onClick={() => setPhase('done')}>跳过动手任务</Button>
            ) : null}
            {!isExtra && nextLesson ? (
              <Button
                variant={lesson.handsOn && record?.handsOn !== 'done' ? 'ghost' : 'primary'}
                onClick={() => navigate(`/lesson/${nextLesson.id}`)}
              >
                下一课：{nextLesson.title}
              </Button>
            ) : null}
          </div>
          <Button
            variant="ghost"
            onClick={() => (isExtra ? setPhase('done') : navigate('/courses'))}
          >
            {isExtra ? '完成，回到今日练习' : '回到课程列表'}
          </Button>
        </Card>
      </div>
    )
  }

  if (phase === 'hands-on' && lesson.handsOn) {
    return (
      <div className="page">
        <div className="row row--between">
          <Chip>{lesson.title} · 动手任务</Chip>
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => setPhase('done')}>
            稍后再练
          </button>
        </div>
        <HandsOn
          task={lesson.handsOn}
          onSkip={() => setPhase('done')}
          onDone={() => {
            updateLesson(lesson.id, { handsOn: 'done' })
            markTask(todayKey(), 'hands-on')
            setPhase('done')
          }}
        />
      </div>
    )
  }

  // 完成
  const finish = () => {
    if (onFinished) onFinished()
    else navigate('/courses')
  }
  return (
    <div className="page">
      <Card className="stack center">
        <Sparkles size={36} className="muted" />
        <h2>{lesson.handsOn && record?.handsOn !== 'done' ? '这一课学完了' : '这一课全部完成'}</h2>
        {lesson.handsOn ? (
          <p className="muted small">动手任务可以随时在「今日」或「乐器」里补做。</p>
        ) : null}
        <Button variant="primary" block onClick={finish}>
          {isExtra ? '回到今日练习' : '回到课程列表'}
        </Button>
      </Card>
    </div>
  )
}
