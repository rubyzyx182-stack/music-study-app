// 备份：导出一个 JSON 文件；导入时可选"覆盖本机"或"合并"。
// 合并规则：每条记录两边取较新的（updatedAt）；每日记录取并集（任务、课程都保留）。

import { STORE_NAMES, type StoreName } from '../stores/createStore'
import type { DayRecord, LessonProgress, Mistake, EarStat } from '../stores'
import type { SrsCard } from './srs'
import type { Settings } from '../stores'
import { clearAllKV, readAllKV, saveSnapshot, writeKV } from './storage'

export const BACKUP_FORMAT = 'music-study-app-backup'
export const SCHEMA_VERSION = 1

/** zustand persist 写进 IndexedDB 的实际结构 */
export interface PersistedState<T = unknown> {
  state: T
  version: number
}

export interface BackupFile {
  format: typeof BACKUP_FORMAT
  schemaVersion: number
  appVersion: string
  exportedAt: number
  /** 每张表的原始持久化内容 */
  stores: Record<string, string>
}

export interface BackupSummary {
  exportedAt: number
  appVersion: string
  lessonsDone: number
  cardCount: number
  mistakeCount: number
  dayCount: number
}

export function parsePersisted<T>(raw: string | null | undefined): PersistedState<T> | null {
  if (!raw) return null
  try {
    const obj = JSON.parse(raw)
    if (obj && typeof obj === 'object' && 'state' in obj) return obj as PersistedState<T>
    return null
  } catch {
    return null
  }
}

/** 把当前所有数据收集成备份对象 */
export async function collectBackup(appVersion: string): Promise<BackupFile> {
  const kv = await readAllKV()
  const stores: Record<string, string> = {}
  for (const name of STORE_NAMES) if (kv[name]) stores[name] = kv[name]
  return {
    format: BACKUP_FORMAT,
    schemaVersion: SCHEMA_VERSION,
    appVersion,
    exportedAt: Date.now(),
    stores,
  }
}

export function backupFileName(exportedAt: number, prefix = '乐理日课备份'): string {
  const d = new Date(exportedAt)
  const p = (n: number) => String(n).padStart(2, '0')
  return `${prefix}-${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}.json`
}

/** 解析并检查备份文件；有问题时抛出给用户看的中文说明 */
export function parseBackup(text: string): BackupFile {
  let obj: unknown
  try {
    obj = JSON.parse(text)
  } catch {
    throw new Error('这不是一个有效的备份文件（无法解析）。')
  }
  const b = obj as Partial<BackupFile>
  if (!b || b.format !== BACKUP_FORMAT) throw new Error('这不是「乐理日课」的备份文件。')
  if (typeof b.schemaVersion !== 'number' || b.schemaVersion > SCHEMA_VERSION) {
    throw new Error('这个备份来自更新版本的 App，请先更新 App 再导入。')
  }
  if (!b.stores || typeof b.stores !== 'object') throw new Error('备份文件不完整。')
  return b as BackupFile
}

function stateOf<T>(file: BackupFile, name: StoreName, fallback: T): T {
  const parsed = parsePersisted<T>(file.stores[name])
  return parsed?.state ?? fallback
}

export function summarizeBackup(file: BackupFile): BackupSummary {
  const progress = stateOf<{ lessons: Record<string, LessonProgress> }>(file, 'progress', {
    lessons: {},
  })
  const srs = stateOf<{ cards: Record<string, SrsCard> }>(file, 'srs', { cards: {} })
  const mistakes = stateOf<{ items: Record<string, Mistake> }>(file, 'mistakes', { items: {} })
  const daily = stateOf<{ days: Record<string, DayRecord> }>(file, 'daily', { days: {} })
  return {
    exportedAt: file.exportedAt,
    appVersion: file.appVersion,
    lessonsDone: Object.values(progress.lessons).filter((l) => l.status === 'completed').length,
    cardCount: Object.keys(srs.cards).length,
    mistakeCount: Object.keys(mistakes.items).length,
    dayCount: Object.keys(daily.days).length,
  }
}

// ---------- 合并（纯函数，便于测试） ----------

type Timed = { updatedAt?: number }

function newer<T extends Timed>(local: T | undefined, incoming: T | undefined): T | undefined {
  if (local && incoming)
    return (incoming.updatedAt ?? 0) > (local.updatedAt ?? 0) ? incoming : local
  return incoming ?? local
}

function mergeBy<T extends Timed>(
  local: Record<string, T> = {},
  incoming: Record<string, T> = {},
  merge: (l: T, i: T) => T = (l, i) => newer(l, i)!,
): Record<string, T> {
  const out: Record<string, T> = { ...local }
  for (const [k, v] of Object.entries(incoming)) out[k] = out[k] ? merge(out[k], v) : v
  return out
}

const union = <T>(a: T[] = [], b: T[] = []): T[] => [...new Set([...a, ...b])]

export function mergeDaily(l: DayRecord, i: DayRecord): DayRecord {
  const ear = [...l.ear]
  for (const s of i.ear) if (!ear.some((e) => JSON.stringify(e) === JSON.stringify(s))) ear.push(s)
  const base = newer(l, i) ?? l
  return {
    ...base,
    tasks: union(l.tasks, i.tasks),
    lessons: union(l.lessons, i.lessons),
    minutes: Math.max(l.minutes, i.minutes),
    srsCount: Math.max(l.srsCount, i.srsCount),
    piano: Math.max(l.piano, i.piano),
    ocarina: Math.max(l.ocarina, i.ocarina),
    ear: ear.sort((a, b) => a.at - b.at),
  }
}

export function mergeLesson(l: LessonProgress, i: LessonProgress): LessonProgress {
  const base = newer(l, i) ?? l
  const other = base === l ? i : l
  if (l.status === 'completed' || i.status === 'completed') {
    return {
      ...base,
      status: 'completed',
      completedAt: l.completedAt ?? i.completedAt,
      bestScore: Math.max(l.bestScore, i.bestScore),
      attempts: Math.max(l.attempts, i.attempts),
      handsOn: base.handsOn ?? other.handsOn,
    }
  }
  return {
    ...base,
    bestScore: Math.max(l.bestScore, i.bestScore),
    attempts: Math.max(l.attempts, i.attempts),
  }
}

export function mergeMistake(l: Mistake, i: Mistake): Mistake {
  return { ...(newer(l, i) ?? l), wrongCount: Math.max(l.wrongCount, i.wrongCount) }
}

export function mergeEarStat(l: EarStat, i: EarStat): EarStat {
  return newer(l, i) ?? l
}

/** 合并一张表；返回合并后的 state */
export function mergeStoreState(
  name: StoreName,
  localState: unknown,
  incomingState: unknown,
): unknown {
  const l = (localState ?? {}) as Record<string, unknown>
  const i = (incomingState ?? {}) as Record<string, unknown>
  switch (name) {
    case 'settings':
      return newer(l as unknown as Settings, i as unknown as Settings)
    case 'progress':
      return {
        lessons: mergeBy(
          l.lessons as Record<string, LessonProgress>,
          i.lessons as Record<string, LessonProgress>,
          mergeLesson,
        ),
      }
    case 'daily':
      return {
        days: mergeBy(
          l.days as Record<string, DayRecord>,
          i.days as Record<string, DayRecord>,
          mergeDaily,
        ),
      }
    case 'srs':
      return {
        cards: mergeBy(l.cards as Record<string, SrsCard>, i.cards as Record<string, SrsCard>),
      }
    case 'mistakes':
      return {
        items: mergeBy(
          l.items as Record<string, Mistake>,
          i.items as Record<string, Mistake>,
          mergeMistake,
        ),
      }
    case 'earStats':
      return {
        stats: mergeBy(
          l.stats as Record<string, EarStat>,
          i.stats as Record<string, EarStat>,
          mergeEarStat,
        ),
      }
    case 'meta': {
      const lm = l as { installedAt?: number; lastBackupAt?: number; ocarinaNoticeSeen?: boolean }
      const im = i as typeof lm
      return {
        installedAt: Math.min(lm.installedAt ?? Infinity, im.installedAt ?? Infinity),
        lastBackupAt: Math.max(lm.lastBackupAt ?? 0, im.lastBackupAt ?? 0),
        ocarinaNoticeSeen: Boolean(lm.ocarinaNoticeSeen || im.ocarinaNoticeSeen),
      }
    }
    case 'session':
      // 进行中的练习不合并，保留本机的
      return l
    default:
      return l
  }
}

// ---------- 写入 ----------

function serialize(state: unknown): string {
  return JSON.stringify({ state, version: 1 })
}

/**
 * 把备份写入本机。
 * 1. 先自动把当前数据存一份保险（快照 + 可下载的文件）；
 * 2. replace：整体覆盖；merge：逐条合并；
 * 3. 写完后刷新页面让所有仓库重新读取。
 */
export async function applyBackup(
  file: BackupFile,
  mode: 'replace' | 'merge',
  appVersion: string,
  download: (name: string, text: string) => void,
): Promise<void> {
  const safety = await collectBackup(appVersion)
  await saveSnapshot({
    name: 'pre-import',
    data: JSON.stringify(safety),
    savedAt: Date.now(),
    reason: '导入备份前自动保存',
  })
  download(backupFileName(Date.now(), '乐理日课-导入前自动备份'), JSON.stringify(safety, null, 2))

  const kv = await readAllKV()
  if (mode === 'replace') {
    await clearAllKV()
    for (const name of STORE_NAMES) {
      if (file.stores[name]) await writeKV(name, file.stores[name])
    }
    return
  }
  for (const name of STORE_NAMES) {
    if (name === 'session') continue
    const incoming = parsePersisted(file.stores[name])
    if (!incoming) continue
    const local = parsePersisted(kv[name])
    const merged = mergeStoreState(name, local?.state, incoming.state)
    await writeKV(name, serialize(merged))
  }
}

/** 清空前也先留一份保险 */
export async function exportAndSnapshot(
  appVersion: string,
  reason: string,
  download: (name: string, text: string) => void,
): Promise<BackupFile> {
  const data = await collectBackup(appVersion)
  await saveSnapshot({ name: 'pre-clear', data: JSON.stringify(data), savedAt: Date.now(), reason })
  download(backupFileName(Date.now(), '乐理日课-清空前自动备份'), JSON.stringify(data, null, 2))
  return data
}

/** 在浏览器里下载一个文本文件 */
export function downloadText(name: string, text: string): void {
  const blob = new Blob([text], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = name
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
