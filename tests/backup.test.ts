import { describe, expect, it } from 'vitest'
import {
  backupFileName,
  mergeDaily,
  mergeLesson,
  mergeMistake,
  mergeStoreState,
  parseBackup,
  summarizeBackup,
  type BackupFile,
} from '../src/lib/backup'
import { createCard } from '../src/lib/srs'

const NOW = new Date(2026, 11, 27, 10, 0).getTime()

function backup(stores: Record<string, unknown>): BackupFile {
  return {
    format: 'music-study-app-backup',
    schemaVersion: 1,
    appVersion: '0.1.0',
    exportedAt: NOW,
    stores: Object.fromEntries(
      Object.entries(stores).map(([k, v]) => [k, JSON.stringify({ state: v, version: 1 })]),
    ),
  }
}

describe('备份文件', () => {
  it('文件名带日期时间', () => {
    expect(backupFileName(new Date(2026, 11, 27, 9, 5).getTime())).toBe(
      '乐理日课备份-20261227-0905.json',
    )
    expect(backupFileName(NOW, '保险')).toBe('保险-20261227-1000.json')
  })

  it('解析时拒绝不是备份的文件', () => {
    expect(() => parseBackup('not json')).toThrow('无法解析')
    expect(() => parseBackup('{"a":1}')).toThrow('不是「乐理日课」的备份文件')
    expect(() =>
      parseBackup(
        JSON.stringify({ format: 'music-study-app-backup', schemaVersion: 99, stores: {} }),
      ),
    ).toThrow('更新版本的 App')
    expect(() =>
      parseBackup(JSON.stringify({ format: 'music-study-app-backup', schemaVersion: 1 })),
    ).toThrow('不完整')
  })

  it('预览信息统计正确', () => {
    const file = backup({
      progress: {
        lessons: {
          w1l1: { status: 'completed', bestScore: 100, attempts: 1, updatedAt: 1 },
          w1l2: { status: 'in-progress', bestScore: 0, attempts: 0, updatedAt: 1 },
        },
      },
      srs: {
        cards: {
          a: createCard({
            id: 'a',
            source: 'lesson',
            type: 'keypoint',
            ref: 'r',
            title: 't',
            payload: { q: 'q', a: 'a' },
          }),
        },
      },
      mistakes: { items: {} },
      daily: { days: { '2026-12-26': {}, '2026-12-27': {} } },
    })
    expect(summarizeBackup(file)).toMatchObject({
      lessonsDone: 1,
      cardCount: 1,
      mistakeCount: 0,
      dayCount: 2,
    })
  })
})

describe('合并规则', () => {
  it('每日记录取并集', () => {
    const merged = mergeDaily(
      {
        tasks: ['review', 'lesson'],
        minutes: 10,
        srsCount: 12,
        ear: [{ category: 'interval', level: 1, correct: 8, total: 10, at: 5 }],
        lessons: ['w1l1'],
        piano: 0,
        ocarina: 0,
        updatedAt: 1,
      },
      {
        tasks: ['ear'],
        minutes: 7,
        srsCount: 3,
        ear: [{ category: 'rhythm', level: 1, correct: 9, total: 10, at: 2 }],
        lessons: ['w1l2'],
        piano: 4,
        ocarina: 0,
        updatedAt: 9,
      },
    )
    expect(merged.tasks).toEqual(['review', 'lesson', 'ear'])
    expect(merged.lessons).toEqual(['w1l1', 'w1l2'])
    expect(merged.minutes).toBe(10)
    expect(merged.srsCount).toBe(12)
    expect(merged.piano).toBe(4)
    expect(merged.ear.map((e) => e.category)).toEqual(['rhythm', 'interval'])
    expect(merged.updatedAt).toBe(9)
  })

  it('课程进度：完成优先，分数取高', () => {
    const done = {
      status: 'completed' as const,
      completedAt: 5,
      bestScore: 80,
      attempts: 2,
      updatedAt: 5,
    }
    const doing = { status: 'in-progress' as const, bestScore: 90, attempts: 3, updatedAt: 9 }
    const merged = mergeLesson(doing, done)
    expect(merged.status).toBe('completed')
    expect(merged.completedAt).toBe(5)
    expect(merged.bestScore).toBe(90)
    expect(merged.attempts).toBe(3)
  })

  it('错题次数取大，其余取较新的', () => {
    const merged = mergeMistake(
      {
        cardId: 'a',
        source: 'quiz',
        title: 't',
        wrongCount: 4,
        consecutiveCorrect: 1,
        firstWrongAt: 1,
        lastWrongAt: 2,
        updatedAt: 2,
      },
      {
        cardId: 'a',
        source: 'quiz',
        title: 't',
        wrongCount: 2,
        consecutiveCorrect: 0,
        firstWrongAt: 1,
        lastWrongAt: 8,
        updatedAt: 8,
      },
    )
    expect(merged.wrongCount).toBe(4)
    expect(merged.consecutiveCorrect).toBe(0)
    expect(merged.updatedAt).toBe(8)
  })

  it('按表合并：设置取较新的，进行中的练习保留本机', () => {
    const localSettings = { dailyMinutes: 15, updatedAt: 10 }
    const incomingSettings = { dailyMinutes: 30, updatedAt: 3 }
    expect(mergeStoreState('settings', localSettings, incomingSettings)).toEqual(localSettings)
    expect(
      mergeStoreState('session', { active: { date: 'x' } }, { active: { date: 'y' } }),
    ).toEqual({ active: { date: 'x' } })
  })

  it('按表合并：复习卡片两边取较新的', () => {
    const base = createCard(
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
    const progressed = { ...base, step: 2, intervalDays: 7, updatedAt: NOW + 1000 }
    const merged = mergeStoreState(
      'srs',
      { cards: { a: progressed } },
      { cards: { a: base, b: { ...base, id: 'b' } } },
    ) as { cards: Record<string, typeof base> }
    expect(merged.cards.a.intervalDays).toBe(7)
    expect(merged.cards.b).toBeDefined()
  })
})
