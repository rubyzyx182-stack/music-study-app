// 课程解锁规则与"今日计划"的计算。

import { LESSONS } from '../content/curriculum'
import { PIECES, pieceNotes } from '../content/pieces'
import { CATEGORY_BY_ID } from '../content/ear/levels'
import { highestUnlockedLevel } from '../lib/ear/generator'
import { computeStreak, dateKey, type StreakInfo } from '../lib/dates'
import { dueCards, type SrsCard } from '../lib/srs'
import type { EarStat } from '../lib/ear/generator'
import type { DayRecord, LessonProgress, Settings, TaskType, UnlockMode } from '../stores'

export type LessonState = 'completed' | 'in-progress' | 'available' | 'locked'

/** 一节课的状态。sequential：上一课完成即可；strict：上一课小测 ≥ 80%；free：全部可看 */
export function lessonState(
  id: string,
  lessons: Record<string, LessonProgress>,
  mode: UnlockMode,
): LessonState {
  const p = lessons[id]
  if (p?.status === 'completed') return 'completed'
  const idx = LESSONS.findIndex((l) => l.id === id)
  if (idx < 0) return 'locked'
  if (mode === 'free' || idx === 0) return p ? 'in-progress' : 'available'
  const prev = lessons[LESSONS[idx - 1].id]
  const ok = prev?.status === 'completed' && (mode === 'sequential' || prev.bestScore >= 80)
  if (!ok) return 'locked'
  return p ? 'in-progress' : 'available'
}

/** 接下来要学的新课（尚未完成的、按顺序最靠前的几节） */
export function nextLessons(
  lessons: Record<string, LessonProgress>,
  mode: UnlockMode,
  count: number,
): string[] {
  const out: string[] = []
  for (const l of LESSONS) {
    if (out.length >= count) break
    const st = lessonState(l.id, lessons, mode)
    if (st === 'available' || st === 'in-progress') out.push(l.id)
  }
  return out
}

export function completedCount(lessons: Record<string, LessonProgress>): number {
  return Object.values(lessons).filter((l) => l.status === 'completed').length
}

function hashString(s: string): number {
  let h = 2166136261
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return Math.abs(h)
}

export const ALL_TASKS: TaskType[] = ['review', 'lesson', 'ear', 'hands-on']

export interface TodayPlan {
  date: string
  dueCount: number
  lessonIds: string[]
  consolidationId: string | null
  ear: { category: string; level: number }
  handsOn: {
    lessonId?: string
    pieceId?: string
    type: 'piano' | 'ocarina'
    notes: string[]
    label: string
  } | null
  tasks: Record<TaskType, boolean>
  streak: StreakInfo
  minutesToday: number
  completedLessons: number
  hasReviewToday: boolean
  hasHandsOnToday: boolean
}

const BASIC_EAR = ['pitch', 'note', 'interval', 'chord', 'rhythm']

function pickEar(
  stats: Record<string, EarStat>,
  date: string,
): { category: string; level: number } {
  // 优先练最近正确率最低的类别；都没练过就按日期轮换
  let worst: { category: string; acc: number } | null = null
  for (const c of BASIC_EAR) {
    let attempts = 0
    let correct = 0
    for (const [k, v] of Object.entries(stats)) {
      if (k.startsWith(`${c}/`)) {
        attempts += v.attempts
        correct += v.correct
      }
    }
    if (attempts >= 5) {
      const acc = correct / attempts
      if (!worst || acc < worst.acc) worst = { category: c, acc }
    }
  }
  const category =
    worst && worst.acc < 0.9 ? worst.category : BASIC_EAR[hashString(date) % BASIC_EAR.length]
  return { category, level: highestUnlockedLevel(stats, category) }
}

function pickPiece(completed: number, date: string): (typeof PIECES)[number] {
  const stage = completed < 5 ? 1 : completed < 15 ? 2 : completed < 28 ? 3 : 4
  const list = PIECES.filter((p) => p.stage === stage)
  return list[hashString(`piece-${date}`) % list.length]
}

export function buildTodayPlan(input: {
  cards: Record<string, SrsCard>
  progress: Record<string, LessonProgress>
  days: Record<string, DayRecord>
  settings: Settings
  earStats: Record<string, EarStat>
  now?: Date
}): TodayPlan {
  const now = input.now ?? new Date()
  const date = dateKey(now)
  const { settings, progress, days } = input
  const today = days[date]
  const due = dueCards(Object.values(input.cards), now.getTime(), settings.srsDailyCap)
  const completed = completedCount(progress)

  const lessonIds = nextLessons(progress, settings.unlockMode, Math.max(1, settings.lessonsPerDay))
  const consolidationId =
    lessonIds.length === 0 && LESSONS.length > 0
      ? LESSONS[hashString(`consolidate-${date}`) % LESSONS.length].id
      : null

  const tasks: Record<TaskType, boolean> = {
    review: today?.tasks.includes('review') ?? false,
    lesson:
      (today?.lessons.length ?? 0) >= Math.max(1, settings.lessonsPerDay) ||
      (today?.tasks.includes('lesson') ?? false),
    ear: today?.tasks.includes('ear') ?? false,
    'hands-on': today?.tasks.includes('hands-on') ?? false,
  }
  // 全部课程学完后的"巩固模式"：做过综合复习也算完成今天的课程任务
  if (
    lessonIds.length === 0 &&
    tasks.lesson === false &&
    (today?.tasks.includes('lesson') ?? false)
  )
    tasks.lesson = true

  // 动手任务：优先用今天课程里的；否则从练习曲库里挑一条
  let handsOn: TodayPlan['handsOn'] = null
  for (const id of lessonIds) {
    const lesson = LESSONS.find((l) => l.id === id)
    if (lesson?.handsOn) {
      handsOn = {
        lessonId: id,
        type: lesson.handsOn.type,
        notes: lesson.handsOn.notes,
        label: lesson.handsOn.label,
      }
      break
    }
  }
  if (!handsOn) {
    const piece = pickPiece(completed, date)
    handsOn = { pieceId: piece.id, type: 'piano', notes: pieceNotes(piece), label: piece.title }
  }

  const doneDays = new Set(
    Object.entries(days)
      .filter(([, d]) => (settings.lightCheckIn ? d.tasks.length >= 1 : d.tasks.length >= 3))
      .map(([k]) => k),
  )

  return {
    date,
    dueCount: due.length,
    lessonIds,
    consolidationId,
    ear: pickEar(input.earStats, date),
    handsOn,
    tasks,
    streak: computeStreak(doneDays, now),
    minutesToday: Math.round(today?.minutes ?? 0),
    completedLessons: completed,
    hasReviewToday: today?.tasks.includes('review') ?? false,
    hasHandsOnToday: today?.tasks.includes('hands-on') ?? false,
  }
}

/** 某个类别的中文名 */
export function earCategoryName(id: string): string {
  return CATEGORY_BY_ID[id]?.name ?? id
}
