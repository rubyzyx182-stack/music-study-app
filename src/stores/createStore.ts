// 创建"自动保存到本地"的状态仓库，并跟踪它们的加载进度。
// 页面会等所有仓库都从 IndexedDB 读出来之后再显示内容，避免闪一下空数据。

import { create, type StateCreator, type StoreApi, type UseBoundStore } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { idbStorage } from '../lib/storage'

export const STORE_NAMES = [
  'settings',
  'progress',
  'daily',
  'srs',
  'mistakes',
  'earStats',
  'meta',
  'session',
] as const
export type StoreName = (typeof STORE_NAMES)[number]

interface HydrationState {
  ready: Record<string, boolean>
  markReady: (name: string) => void
}

export const useHydration = create<HydrationState>((set) => ({
  ready: {},
  markReady: (name) => set((s) => ({ ready: { ...s.ready, [name]: true } })),
}))

export function allHydrated(): boolean {
  const ready = useHydration.getState().ready
  return STORE_NAMES.every((n) => ready[n])
}

export function useHydrated(): boolean {
  const ready = useHydration((s) => s.ready)
  return STORE_NAMES.every((n) => ready[n])
}

export const hydratedPromise = new Promise<void>((resolve) => {
  const check = () => {
    if (allHydrated()) resolve()
  }
  check()
  useHydration.subscribe(check)
})

export function createAppStore<T extends object>(
  name: StoreName,
  initializer: StateCreator<T>,
  version = 1,
): UseBoundStore<StoreApi<T>> {
  return create<T>()(
    persist(initializer, {
      name,
      version,
      storage: createJSONStorage(() => idbStorage),
      onRehydrateStorage: () => (_state, error) => {
        if (error) console.error(`读取本地数据失败（${name}）`, error)
        useHydration.getState().markReady(name)
      },
    }),
  )
}

/** 当前各仓库里的数据版本号（zustand persist 写入的 version） */
export const STORE_VERSION = 1
