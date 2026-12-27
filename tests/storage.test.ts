// 在 Node 里用 fake-indexeddb 模拟浏览器的 IndexedDB，验证"本地存储 → 备份 → 导入"整条链路。
import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import { allHydrated, hydratedPromise } from '../src/stores/createStore'
import {
  useDaily,
  useMistakes,
  useProgress,
  useSettings,
  useSrs,
  MASTERED_STREAK,
} from '../src/stores'
import { clearAllKV, readAllKV } from '../src/lib/storage'
import {
  applyBackup,
  collectBackup,
  parsePersisted,
  summarizeBackup,
  type BackupFile,
} from '../src/lib/backup'
import { createCard } from '../src/lib/srs'

const wait = (ms = 30) => new Promise((r) => setTimeout(r, ms))

const downloads: { name: string; text: string }[] = []
const fakeDownload = (name: string, text: string) => downloads.push({ name, text })

describe('本地存储与备份', () => {
  beforeEach(async () => {
    downloads.length = 0
    await hydratedPromise
    await clearAllKV()
    useProgress.getState().resetProgress()
    useDaily.getState().resetDaily()
    useSrs.getState().resetCards()
    useSettings.getState().setSettings({ dailyMinutes: 15 })
    await wait()
  })

  it('所有仓库加载完成后 allHydrated 为真', async () => {
    await hydratedPromise
    expect(allHydrated()).toBe(true)
  })

  it('数据写入后能从 IndexedDB 读回并进入备份', async () => {
    useProgress.getState().updateLesson('w1l1', { status: 'completed', bestScore: 90, attempts: 1 })
    useDaily.getState().markTask('2026-12-27', 'lesson')
    useDaily.getState().addMinutes('2026-12-27', 6)
    await wait()
    const kv = await readAllKV()
    const progress = parsePersisted<{ lessons: Record<string, { bestScore: number }> }>(kv.progress)
    expect(progress?.state.lessons.w1l1.bestScore).toBe(90)
    const backup = await collectBackup('0.1.0')
    expect(summarizeBackup(backup).lessonsDone).toBe(1)
  })

  it('错题连续答对两次后自动移出', () => {
    const card = createCard({
      id: 'q1',
      source: 'quiz',
      type: 'question',
      ref: 'r',
      title: 't',
      payload: { quiz: {}, title: 't' },
    })
    useMistakes.getState().recordWrong(card)
    expect(Object.keys(useMistakes.getState().items)).toHaveLength(1)
    for (let i = 0; i < MASTERED_STREAK; i += 1) useMistakes.getState().recordCorrect('q1')
    expect(Object.keys(useMistakes.getState().items)).toHaveLength(0)
  })

  it('覆盖导入：备份内容完整替换本机', async () => {
    useProgress.getState().updateLesson('w1l1', { status: 'in-progress' })
    await wait()
    const incoming: BackupFile = {
      format: 'music-study-app-backup',
      schemaVersion: 1,
      appVersion: '0.1.0',
      exportedAt: Date.now(),
      stores: {
        progress: JSON.stringify({
          state: {
            lessons: { w2l1: { status: 'completed', bestScore: 100, attempts: 1, updatedAt: 1 } },
          },
          version: 1,
        }),
        settings: JSON.stringify({ state: { dailyMinutes: 30, updatedAt: 50 }, version: 1 }),
      },
    }
    await applyBackup(incoming, 'replace', '0.1.0', fakeDownload)
    const kv = await readAllKV()
    const progress = parsePersisted<{ lessons: Record<string, unknown> }>(kv.progress)
    expect(Object.keys(progress!.state.lessons)).toEqual(['w2l1'])
    // 导入前自动留了一份保险备份供下载
    expect(downloads).toHaveLength(1)
    expect(downloads[0].name).toContain('导入前自动备份')
  })

  it('合并导入：两边的进度都保留', async () => {
    useProgress.getState().updateLesson('w1l1', { status: 'completed', bestScore: 80, attempts: 1 })
    await wait()
    const incoming: BackupFile = {
      format: 'music-study-app-backup',
      schemaVersion: 1,
      appVersion: '0.1.0',
      exportedAt: Date.now(),
      stores: {
        progress: JSON.stringify({
          state: {
            lessons: {
              w1l1: {
                status: 'in-progress',
                bestScore: 100,
                attempts: 2,
                updatedAt: Date.now() + 10,
              },
              w1l2: { status: 'completed', bestScore: 70, attempts: 1, updatedAt: Date.now() + 10 },
            },
          },
          version: 1,
        }),
      },
    }
    await applyBackup(incoming, 'merge', '0.1.0', fakeDownload)
    const kv = await readAllKV()
    const lessons = parsePersisted<{
      lessons: Record<string, { status: string; bestScore: number }>
    }>(kv.progress)!.state.lessons
    expect(lessons.w1l1.status).toBe('completed')
    expect(lessons.w1l1.bestScore).toBe(100)
    expect(lessons.w1l2.status).toBe('completed')
  })
})
