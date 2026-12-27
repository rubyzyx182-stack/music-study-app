// 本地存储：所有学习数据都存在浏览器自己的 IndexedDB 里，不上传任何服务器。
// 结构很简单：一张 kv 表（每个"数据表"一条记录，值是 JSON 文本），一张 snapshots 表（导入/清空前的保险快照）。

import { openDB, type DBSchema, type IDBPDatabase } from 'idb'
import type { StateStorage } from 'zustand/middleware'

export interface SnapshotRecord {
  id?: number
  name: string
  data: string
  savedAt: number
  reason: string
}

interface AppDB extends DBSchema {
  kv: { key: string; value: string }
  snapshots: {
    key: number
    value: SnapshotRecord
    indexes: { 'by-savedAt': number }
  }
}

const DB_NAME = 'music-study-app'
const DB_VERSION = 1

let dbPromise: Promise<IDBPDatabase<AppDB>> | null = null

export function getDB(): Promise<IDBPDatabase<AppDB>> {
  if (!dbPromise) {
    dbPromise = openDB<AppDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('kv')) db.createObjectStore('kv')
        if (!db.objectStoreNames.contains('snapshots')) {
          const store = db.createObjectStore('snapshots', { autoIncrement: true })
          store.createIndex('by-savedAt', 'savedAt')
        }
      },
      // 以后升级数据库版本时，允许旧的连接被关闭
      blocking() {
        dbPromise = null
      },
    })
  }
  return dbPromise
}

/** 给 zustand persist 用的存储适配器 */
export const idbStorage: StateStorage = {
  getItem: async (name) => {
    const db = await getDB()
    return (await db.get('kv', name)) ?? null
  },
  setItem: async (name, value) => {
    const db = await getDB()
    await db.put('kv', value, name)
  },
  removeItem: async (name) => {
    const db = await getDB()
    await db.delete('kv', name)
  },
}

export async function readAllKV(): Promise<Record<string, string>> {
  const db = await getDB()
  const out: Record<string, string> = {}
  const tx = db.transaction('kv')
  for await (const cursor of tx.store) out[cursor.key] = cursor.value
  return out
}

export async function writeKV(name: string, value: string): Promise<void> {
  const db = await getDB()
  await db.put('kv', value, name)
}

export async function removeKV(name: string): Promise<void> {
  const db = await getDB()
  await db.delete('kv', name)
}

export async function clearAllKV(): Promise<void> {
  const db = await getDB()
  await db.clear('kv')
}

export async function saveSnapshot(record: Omit<SnapshotRecord, 'id'>): Promise<number> {
  const db = await getDB()
  return db.add('snapshots', record)
}

export async function listSnapshots(): Promise<SnapshotRecord[]> {
  const db = await getDB()
  const all = await db.getAll('snapshots')
  return all.sort((a, b) => b.savedAt - a.savedAt)
}

/** 向浏览器申请"持久化存储"，降低数据被自动清理的风险；返回是否已持久化 */
export async function requestPersistentStorage(): Promise<boolean> {
  try {
    if (typeof navigator !== 'undefined' && navigator.storage?.persist) {
      if (await navigator.storage.persisted()) return true
      return await navigator.storage.persist()
    }
  } catch {
    // 浏览器不支持时静默跳过
  }
  return false
}
