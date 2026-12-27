// 日期工具：全部使用设备本地时区；"一天"以本地 0 点为界。

export const DAY_MS = 24 * 60 * 60 * 1000

export function startOfDay(d: Date | number = new Date()): Date {
  const x = new Date(d)
  x.setHours(0, 0, 0, 0)
  return x
}

export function addDays(d: Date | number, days: number): Date {
  const x = new Date(d)
  x.setDate(x.getDate() + days)
  return x
}

/** 本地日期键，如 2026-12-27 */
export function dateKey(d: Date | number = new Date()): string {
  const x = new Date(d)
  const m = String(x.getMonth() + 1).padStart(2, '0')
  const day = String(x.getDate()).padStart(2, '0')
  return `${x.getFullYear()}-${m}-${day}`
}

export function fromDateKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d)
}

/** 最近 n 天（含今天）的日期键，按时间从早到晚 */
export function lastNDays(n: number, today: Date | number = new Date()): string[] {
  const start = startOfDay(today)
  return Array.from({ length: n }, (_, i) => dateKey(addDays(start, i - (n - 1))))
}

export interface StreakInfo {
  current: number
  longest: number
  total: number
  /** 今天是否已打卡 */
  todayDone: boolean
}

/** 根据已打卡的日期集合计算连续天数。今天没打卡不打断连续（昨天算）。 */
export function computeStreak(
  doneDays: Set<string>,
  today: Date | number = new Date(),
): StreakInfo {
  const todayKey = dateKey(today)
  const todayDone = doneDays.has(todayKey)
  let current = 0
  let cursor = startOfDay(today)
  if (!todayDone) cursor = addDays(cursor, -1)
  while (doneDays.has(dateKey(cursor))) {
    current += 1
    cursor = addDays(cursor, -1)
  }
  // 最长连续：日期排序后一次遍历
  let longest = 0
  let run = 0
  let previous: string | null = null
  for (const key of [...doneDays].sort()) {
    run = previous && dateKey(addDays(fromDateKey(previous), 1)) === key ? run + 1 : 1
    longest = Math.max(longest, run)
    previous = key
  }
  return { current, longest, total: doneDays.size, todayDone }
}

export function formatMinutes(minutes: number): string {
  if (minutes < 1) return '不到 1 分钟'
  return `${Math.round(minutes)} 分钟`
}

export function formatDateCN(d: Date | number = new Date()): string {
  const x = new Date(d)
  const week = ['日', '一', '二', '三', '四', '五', '六'][x.getDay()]
  return `${x.getMonth() + 1} 月 ${x.getDate()} 日 · 周${week}`
}
