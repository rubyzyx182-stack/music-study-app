import { describe, expect, it } from 'vitest'
import { addDays, computeStreak, dateKey, lastNDays, startOfDay } from '../src/lib/dates'

describe('日期工具', () => {
  it('日期键与 0 点', () => {
    const d = new Date(2026, 11, 27, 15, 45)
    expect(dateKey(d)).toBe('2026-12-27')
    expect(startOfDay(d).getHours()).toBe(0)
    expect(dateKey(addDays(d, 1))).toBe('2026-12-28')
    expect(dateKey(addDays(new Date(2026, 11, 31), 1))).toBe('2027-01-01')
  })

  it('最近 n 天', () => {
    const days = lastNDays(3, new Date(2026, 11, 27))
    expect(days).toEqual(['2026-12-25', '2026-12-26', '2026-12-27'])
  })

  it('连续天数：今天已打卡', () => {
    const today = new Date(2026, 11, 27)
    const set = new Set(['2026-12-27', '2026-12-26', '2026-12-25', '2026-12-10'])
    const s = computeStreak(set, today)
    expect(s.current).toBe(3)
    expect(s.longest).toBe(3)
    expect(s.total).toBe(4)
    expect(s.todayDone).toBe(true)
  })

  it('连续天数：今天还没打卡不打断', () => {
    const today = new Date(2026, 11, 27)
    const set = new Set(['2026-12-26', '2026-12-25'])
    const s = computeStreak(set, today)
    expect(s.current).toBe(2)
    expect(s.todayDone).toBe(false)
  })

  it('断档后重新计算，最长连续保留', () => {
    const today = new Date(2026, 11, 27)
    const set = new Set([
      '2026-12-20',
      '2026-12-21',
      '2026-12-22',
      '2026-12-23',
      '2026-12-26',
      '2026-12-27',
    ])
    const s = computeStreak(set, today)
    expect(s.current).toBe(2)
    expect(s.longest).toBe(4)
  })

  it('昨天也没打卡则连续为 0', () => {
    const s = computeStreak(new Set(['2026-12-20']), new Date(2026, 11, 27))
    expect(s.current).toBe(0)
    expect(s.longest).toBe(1)
  })
})
