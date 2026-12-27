// 全部学习数据的"表"。每张表是一个 zustand store，自动保存到 IndexedDB（见 lib/storage.ts）。
// 表里的每条记录都带 updatedAt，方便备份合并时"两边取较新的"。

import type { SrsCard, Grade } from '../lib/srs'
import { schedule } from '../lib/srs'
import { dateKey } from '../lib/dates'
import { createAppStore } from './createStore'
import { earStatKey, type EarStat } from '../lib/ear/generator'

export { earStatKey, type EarStat }

// ---------- 设置 ----------

export type UnlockMode = 'sequential' | 'strict' | 'free'
export type ThemeMode = 'system' | 'light' | 'dark'

export interface Settings {
  dailyMinutes: 10 | 15 | 20 | 30
  lessonsPerDay: 0 | 1 | 2
  earPerSession: 5 | 10 | 20
  srsDailyCap: 10 | 20 | 30 | 50
  unlockMode: UnlockMode
  /** 减量模式：当天至少完成 1 项即算打卡 */
  lightCheckIn: boolean
  volume: number
  muted: boolean
  a4: number
  metronomeBpm: number
  ocarinaKey: 'AC'
  theme: ThemeMode
  fontScale: number
  backupReminder: boolean
  feedbackSound: boolean
  updatedAt: number
}

export const DEFAULT_SETTINGS: Settings = {
  dailyMinutes: 15,
  lessonsPerDay: 1,
  earPerSession: 10,
  srsDailyCap: 20,
  unlockMode: 'sequential',
  lightCheckIn: true,
  volume: 0.8,
  muted: false,
  a4: 440,
  metronomeBpm: 100,
  ocarinaKey: 'AC',
  theme: 'system',
  fontScale: 1,
  backupReminder: true,
  feedbackSound: true,
  updatedAt: 0,
}

interface SettingsState extends Settings {
  setSettings: (patch: Partial<Settings>) => void
}

export const useSettings = createAppStore<SettingsState>('settings', (set) => ({
  ...DEFAULT_SETTINGS,
  setSettings: (patch) => set((s) => ({ ...s, ...patch, updatedAt: Date.now() })),
}))

// ---------- 课程进度 ----------

export interface LessonProgress {
  status: 'in-progress' | 'completed'
  completedAt?: number
  bestScore: number
  attempts: number
  handsOn?: 'done' | 'skipped'
  /** 下次从哪里继续：讲到了第几块、小测做到第几题 */
  cursor?: { block: number; quiz: number }
  updatedAt: number
}

interface ProgressState {
  lessons: Record<string, LessonProgress>
  updateLesson: (id: string, patch: Partial<LessonProgress>) => void
  resetProgress: () => void
}

export const useProgress = createAppStore<ProgressState>('progress', (set) => ({
  lessons: {},
  updateLesson: (id, patch) =>
    set((s) => {
      const prev: Partial<LessonProgress> = s.lessons[id] ?? {}
      return {
        lessons: {
          ...s.lessons,
          [id]: {
            status: 'in-progress',
            bestScore: 0,
            attempts: 0,
            ...prev,
            ...patch,
            updatedAt: Date.now(),
          },
        },
      }
    }),
  resetProgress: () => set({ lessons: {} }),
}))

// ---------- 每日记录（打卡 + 练习日志） ----------

export type TaskType = 'review' | 'lesson' | 'ear' | 'hands-on'

export interface EarSessionStat {
  category: string
  level: number
  correct: number
  total: number
  at: number
}

export interface DayRecord {
  tasks: TaskType[]
  minutes: number
  srsCount: number
  ear: EarSessionStat[]
  lessons: string[]
  piano: number
  ocarina: number
  updatedAt: number
}

const emptyDay = (): DayRecord => ({
  tasks: [],
  minutes: 0,
  srsCount: 0,
  ear: [],
  lessons: [],
  piano: 0,
  ocarina: 0,
  updatedAt: 0,
})

interface DailyState {
  days: Record<string, DayRecord>
  markTask: (date: string, task: TaskType) => void
  addMinutes: (date: string, minutes: number) => void
  addSrs: (date: string, count: number) => void
  addEar: (date: string, stat: EarSessionStat) => void
  addLesson: (date: string, lessonId: string) => void
  addInstrument: (date: string, kind: 'piano' | 'ocarina', count: number) => void
  resetDaily: () => void
}

const updateDay = (
  days: Record<string, DayRecord>,
  date: string,
  fn: (d: DayRecord) => DayRecord,
): Record<string, DayRecord> => {
  const prev = days[date] ?? emptyDay()
  return { ...days, [date]: { ...fn(prev), updatedAt: Date.now() } }
}

export const useDaily = createAppStore<DailyState>('daily', (set) => ({
  days: {},
  markTask: (date, task) =>
    set((s) => ({
      days: updateDay(s.days, date, (d) =>
        d.tasks.includes(task) ? d : { ...d, tasks: [...d.tasks, task] },
      ),
    })),
  addMinutes: (date, minutes) =>
    set((s) => ({
      days: updateDay(s.days, date, (d) => ({ ...d, minutes: d.minutes + minutes })),
    })),
  addSrs: (date, count) =>
    set((s) => ({
      days: updateDay(s.days, date, (d) => ({ ...d, srsCount: d.srsCount + count })),
    })),
  addEar: (date, stat) =>
    set((s) => ({ days: updateDay(s.days, date, (d) => ({ ...d, ear: [...d.ear, stat] })) })),
  addLesson: (date, lessonId) =>
    set((s) => ({
      days: updateDay(s.days, date, (d) =>
        d.lessons.includes(lessonId) ? d : { ...d, lessons: [...d.lessons, lessonId] },
      ),
    })),
  addInstrument: (date, kind, count) =>
    set((s) => ({ days: updateDay(s.days, date, (d) => ({ ...d, [kind]: d[kind] + count })) })),
  resetDaily: () => set({ days: {} }),
}))

export const todayKey = () => dateKey(new Date())

// ---------- 间隔复习卡片 ----------

interface SrsState {
  cards: Record<string, SrsCard>
  /** 返回新增的张数 */
  addCards: (cards: SrsCard[]) => number
  gradeCard: (id: string, grade: Grade, now?: number) => void
  removeCard: (id: string) => void
  resetCards: () => void
}

export const useSrs = createAppStore<SrsState>('srs', (set, get) => ({
  cards: {},
  addCards: (cards) => {
    const existing = get().cards
    const additions: Record<string, SrsCard> = {}
    for (const c of cards) if (!existing[c.id]) additions[c.id] = c
    if (Object.keys(additions).length) set((s) => ({ cards: { ...s.cards, ...additions } }))
    return Object.keys(additions).length
  },
  gradeCard: (id, grade, now = Date.now()) =>
    set((s) => {
      const card = s.cards[id]
      if (!card) return s
      return { cards: { ...s.cards, [id]: schedule(card, grade, now) } }
    }),
  removeCard: (id) =>
    set((s) => {
      const { [id]: _removed, ...rest } = s.cards
      void _removed
      return { cards: rest }
    }),
  resetCards: () => set({ cards: {} }),
}))

// ---------- 错题本 ----------

export interface Mistake {
  cardId: string
  source: SrsCard['source']
  title: string
  wrongCount: number
  consecutiveCorrect: number
  firstWrongAt: number
  lastWrongAt: number
  updatedAt: number
}

interface MistakeState {
  items: Record<string, Mistake>
  recordWrong: (card: SrsCard) => void
  recordCorrect: (cardId: string) => void
  remove: (cardId: string) => void
  resetMistakes: () => void
}

/** 连续答对这么多次后，自动从错题本移出 */
export const MASTERED_STREAK = 2

export const useMistakes = createAppStore<MistakeState>('mistakes', (set) => ({
  items: {},
  recordWrong: (card) =>
    set((s) => {
      const prev = s.items[card.id]
      const now = Date.now()
      return {
        items: {
          ...s.items,
          [card.id]: {
            cardId: card.id,
            source: card.source,
            title: card.title,
            wrongCount: (prev?.wrongCount ?? 0) + 1,
            consecutiveCorrect: 0,
            firstWrongAt: prev?.firstWrongAt ?? now,
            lastWrongAt: now,
            updatedAt: now,
          },
        },
      }
    }),
  recordCorrect: (cardId) =>
    set((s) => {
      const prev = s.items[cardId]
      if (!prev) return s
      const streak = prev.consecutiveCorrect + 1
      if (streak >= MASTERED_STREAK) {
        const { [cardId]: _removed, ...rest } = s.items
        void _removed
        return { items: rest }
      }
      return {
        items: {
          ...s.items,
          [cardId]: { ...prev, consecutiveCorrect: streak, updatedAt: Date.now() },
        },
      }
    }),
  remove: (cardId) =>
    set((s) => {
      const { [cardId]: _removed, ...rest } = s.items
      void _removed
      return { items: rest }
    }),
  resetMistakes: () => set({ items: {} }),
}))

// ---------- 练耳统计 ----------

interface EarStatsState {
  /** 键：类别/等级/项目 */
  stats: Record<string, EarStat>
  record: (category: string, level: number, item: string, correct: boolean) => void
  resetEarStats: () => void
}

export const useEarStats = createAppStore<EarStatsState>('earStats', (set) => ({
  stats: {},
  record: (category, level, item, correct) =>
    set((s) => {
      const key = earStatKey(category, level, item)
      const prev = s.stats[key] ?? { attempts: 0, correct: 0, updatedAt: 0 }
      return {
        stats: {
          ...s.stats,
          [key]: {
            attempts: prev.attempts + 1,
            correct: prev.correct + (correct ? 1 : 0),
            updatedAt: Date.now(),
          },
        },
      }
    }),
  resetEarStats: () => set({ stats: {} }),
}))

// ---------- 元信息 ----------

interface MetaState {
  installedAt: number
  lastBackupAt: number
  ocarinaNoticeSeen: boolean
  setMeta: (patch: Partial<Omit<MetaState, 'setMeta'>>) => void
}

export const useMeta = createAppStore<MetaState>('meta', (set) => ({
  installedAt: Date.now(),
  lastBackupAt: 0,
  ocarinaNoticeSeen: false,
  setMeta: (patch) => set(patch),
}))

// ---------- 进行中的每日练习（中途退出后从这里继续） ----------

export type SessionStep =
  | { kind: 'review' }
  | { kind: 'lesson'; lessonId: string }
  | { kind: 'ear'; category: string; level: number }
  | { kind: 'hands-on'; lessonId?: string; source?: 'lesson' | 'piece' }

export interface ActiveSession {
  date: string
  steps: SessionStep[]
  index: number
  startedAt: number
}

interface SessionState {
  active: ActiveSession | null
  setActive: (active: ActiveSession | null) => void
  setIndex: (index: number) => void
}

export const useSession = createAppStore<SessionState>('session', (set) => ({
  active: null,
  setActive: (active) => set({ active }),
  setIndex: (index) => set((s) => (s.active ? { active: { ...s.active, index } } : s)),
}))

/** 清空全部学习数据（设置保留） */
export function resetAllLearningData(): void {
  useProgress.getState().resetProgress()
  useDaily.getState().resetDaily()
  useSrs.getState().resetCards()
  useMistakes.getState().resetMistakes()
  useEarStats.getState().resetEarStats()
  useSession.getState().setActive(null)
}
