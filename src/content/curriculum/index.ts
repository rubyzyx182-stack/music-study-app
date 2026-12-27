// 汇总全部课程。每个 weekXX.ts 导出一个 Lesson[]，这里自动收集并按周、课排序。
// 用 import.meta.glob 而不是逐个 import，是为了让各周文件可以独立编写、互不影响。

import type { Lesson } from '../types'

const modules = import.meta.glob<{ [key: string]: unknown }>('./week*.ts', { eager: true })

function collect(): Lesson[] {
  const all: Lesson[] = []
  for (const mod of Object.values(modules)) {
    for (const value of Object.values(mod)) {
      if (Array.isArray(value)) {
        for (const item of value) {
          if (item && typeof item === 'object' && 'id' in item && 'week' in item) {
            all.push(item as Lesson)
          }
        }
      }
    }
  }
  return all.sort((a, b) => a.week - b.week || a.index - b.index)
}

export const LESSONS: Lesson[] = collect()

export const LESSON_BY_ID: Record<string, Lesson> = Object.fromEntries(
  LESSONS.map((l) => [l.id, l]),
)

export const lessonsOfWeek = (week: number): Lesson[] => LESSONS.filter((l) => l.week === week)

/** 下一节课（按顺序）；全部学完返回 null */
export function nextLessonAfter(id: string): Lesson | null {
  const i = LESSONS.findIndex((l) => l.id === id)
  return i >= 0 && i + 1 < LESSONS.length ? LESSONS[i + 1] : null
}
