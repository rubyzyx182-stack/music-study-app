// 间隔复习（简化版间隔重复）。
// 规则：新卡按 1 → 3 → 7 → 15 → 30 → 60 → 120 天的间隔出现；
//      "忘了 / 答错" 回到 1 天；"模糊" 不升不降，间隔 × 1.2（最短 1 天）。
// 到期时间一律落在当地 0 点，这样"1 天"就是"明天"。

import { startOfDay, addDays } from './dates'

export const INTERVALS = [1, 3, 7, 15, 30, 60, 120] as const

export type CardSource = 'lesson' | 'quiz' | 'ear' | 'ocarina' | 'hands-on'
export type CardType = 'keypoint' | 'question' | 'listen'
export type Grade = 'again' | 'hard' | 'good'

export const GRADE_LABEL: Record<Grade, string> = { again: '忘了', hard: '模糊', good: '记得' }

export interface KeypointPayload {
  q: string
  a: string
}

/** 题目卡：保存题目的完整快照，内容以后改动也不影响已排期的复习 */
export interface QuestionPayload {
  quiz: unknown
  title: string
}

export interface ListenPayload {
  category: string
  level: number
  item: string
}

export type CardPayload = KeypointPayload | QuestionPayload | ListenPayload

export interface SrsCard {
  id: string
  source: CardSource
  type: CardType
  /** 来源定位，如 "w1l1#k2" */
  ref: string
  title: string
  intervalDays: number
  step: number
  dueAt: number
  reps: number
  lapses: number
  addedAt: number
  updatedAt: number
  payload: CardPayload
}

export interface NewCardInput {
  id: string
  source: CardSource
  type: CardType
  ref: string
  title: string
  payload: CardPayload
}

/** 新建一张卡：明天到期 */
export function createCard(input: NewCardInput, now = Date.now()): SrsCard {
  return {
    ...input,
    intervalDays: INTERVALS[0],
    step: 0,
    dueAt: addDays(startOfDay(now), INTERVALS[0]).getTime(),
    reps: 0,
    lapses: 0,
    addedAt: now,
    updatedAt: now,
  }
}

export function schedule(card: SrsCard, grade: Grade, now = Date.now()): SrsCard {
  const next: SrsCard = { ...card, reps: card.reps + 1, updatedAt: now }
  if (grade === 'again') {
    next.step = 0
    next.intervalDays = INTERVALS[0]
    next.lapses = card.lapses + 1
  } else if (grade === 'good') {
    next.step = Math.min(card.step + 1, INTERVALS.length - 1)
    next.intervalDays = INTERVALS[next.step]
  } else {
    next.intervalDays = Math.max(1, Math.round(card.intervalDays * 1.2))
  }
  next.dueAt = addDays(startOfDay(now), next.intervalDays).getTime()
  return next
}

/** 今天到期（含过期）的卡片，按最久到期排前，受每日上限约束 */
export function dueCards(cards: SrsCard[], now = Date.now(), limit = Infinity): SrsCard[] {
  return cards
    .filter((c) => c.dueAt <= now)
    .sort((a, b) => a.dueAt - b.dueAt || a.addedAt - b.addedAt)
    .slice(0, limit)
}

/** 把一批卡片并入已有卡片表：同 id 不覆盖（不重置已经排期的复习） */
export function mergeCards(
  existing: Record<string, SrsCard>,
  incoming: SrsCard[],
): { merged: Record<string, SrsCard>; added: number } {
  const merged = { ...existing }
  let added = 0
  for (const card of incoming) {
    if (!merged[card.id]) {
      merged[card.id] = card
      added += 1
    }
  }
  return { merged, added }
}
