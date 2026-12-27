import { describe, expect, it } from 'vitest'
import { dateKey, addDays, startOfDay } from '../src/lib/dates'
import { INTERVALS, createCard, dueCards, mergeCards, schedule } from '../src/lib/srs'

const NOW = new Date(2026, 11, 27, 20, 30).getTime()

const base = (id: string) =>
  createCard(
    {
      id,
      source: 'lesson',
      type: 'keypoint',
      ref: `w1l1#${id}`,
      title: '测试卡片',
      payload: { q: '问题', a: '答案' },
    },
    NOW,
  )

describe('间隔复习调度', () => {
  it('新卡明天到期', () => {
    const card = createCard(
      {
        id: 'a',
        source: 'quiz',
        type: 'question',
        ref: 'r',
        title: 't',
        payload: { quiz: {}, title: 't' },
      },
      NOW,
    )
    expect(card.intervalDays).toBe(1)
    expect(card.step).toBe(0)
    expect(card.dueAt).toBe(addDays(startOfDay(NOW), 1).getTime())
    expect(card.reps).toBe(0)
  })

  it('连续答对按 1→3→7→15→30→60→120 递增并封顶', () => {
    let card = createCard(
      {
        id: 'a',
        source: 'lesson',
        type: 'keypoint',
        ref: 'r',
        title: 't',
        payload: { q: 'q', a: 'a' },
      },
      NOW,
    )
    const seen: number[] = []
    for (let i = 0; i < 9; i += 1) {
      card = schedule(card, 'good', NOW)
      seen.push(card.intervalDays)
    }
    expect(seen).toEqual([3, 7, 15, 30, 60, 120, 120, 120, 120])
    expect(INTERVALS[INTERVALS.length - 1]).toBe(120)
    expect(card.reps).toBe(9)
    expect(card.lapses).toBe(0)
  })

  it('忘了：回到 1 天并记一次失误', () => {
    let card = createCard(
      {
        id: 'a',
        source: 'lesson',
        type: 'keypoint',
        ref: 'r',
        title: 't',
        payload: { q: 'q', a: 'a' },
      },
      NOW,
    )
    card = schedule(schedule(card, 'good', NOW), 'good', NOW)
    expect(card.intervalDays).toBe(7)
    card = schedule(card, 'again', NOW)
    expect(card.intervalDays).toBe(1)
    expect(card.step).toBe(0)
    expect(card.lapses).toBe(1)
  })

  it('模糊：间隔 ×1.2，最短 1 天', () => {
    const fresh = createCard(
      {
        id: 'a',
        source: 'lesson',
        type: 'keypoint',
        ref: 'r',
        title: 't',
        payload: { q: 'q', a: 'a' },
      },
      NOW,
    )
    // 新卡 1 天 → 模糊：1 × 1.2 = 1.2，四舍五入且最短 1 天
    expect(schedule(fresh, 'hard', NOW).intervalDays).toBe(1)
    // 3 天 → 模糊：3.6 → 4 天
    expect(schedule(schedule(fresh, 'good', NOW), 'hard', NOW).intervalDays).toBe(4)
    // 7 天 → 模糊：8.4 → 8 天
    const atSeven = schedule(schedule(fresh, 'good', NOW), 'good', NOW)
    expect(atSeven.intervalDays).toBe(7)
    expect(schedule(atSeven, 'hard', NOW).intervalDays).toBe(8)
    // 模糊不改变步数
    expect(schedule(atSeven, 'hard', NOW).step).toBe(atSeven.step)
  })

  it('到期时间落在当地 0 点', () => {
    let card = createCard(
      {
        id: 'a',
        source: 'lesson',
        type: 'keypoint',
        ref: 'r',
        title: 't',
        payload: { q: 'q', a: 'a' },
      },
      NOW,
    )
    for (let i = 0; i < 4; i += 1) card = schedule(card, 'good', NOW)
    const due = new Date(card.dueAt)
    expect(due.getHours()).toBe(0)
    expect(due.getMinutes()).toBe(0)
    expect(dateKey(due)).toBe(dateKey(addDays(startOfDay(NOW), 30)))
  })

  it('取出今天到期的卡片，受每日上限约束', () => {
    const a = { ...base('a'), dueAt: NOW - 5000 }
    const b = { ...base('b'), dueAt: NOW - 1000 }
    const c = { ...base('c'), dueAt: NOW + 1000 }
    expect(dueCards([a, b, c], NOW).map((x) => x.id)).toEqual(['a', 'b'])
    expect(dueCards([a, b], NOW, 1).map((x) => x.id)).toEqual(['a'])
  })

  it('合并卡片时同 id 不覆盖', () => {
    const a = base('a')
    const progressed = schedule(a, 'good', NOW)
    const result = mergeCards({ a: progressed }, [a, base('b')])
    expect(result.added).toBe(1)
    expect(result.merged.a.intervalDays).toBe(3)
    expect(result.merged.b).toBeDefined()
  })
})
