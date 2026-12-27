// 最近几周的打卡热力图（像 GitHub 的贡献图）

import type { DayRecord } from '../stores'
import { addDays, dateKey, startOfDay } from '../lib/dates'
import { cx } from './ui'

function levelOf(day: DayRecord | undefined): number {
  if (!day || (!day.tasks.length && day.minutes <= 0)) return 0
  if (day.minutes >= 20) return 3
  if (day.minutes >= 10) return 2
  return 1
}

export function Heatmap({ days, weeks = 4 }: { days: Record<string, DayRecord>; weeks?: number }) {
  const today = startOfDay(new Date())
  const start = addDays(today, -(weeks * 7 - 1))
  const cells: Array<{ key: string; level: number; future: boolean }> = []
  for (let i = 0; i < weeks * 7; i += 1) {
    const d = addDays(start, i)
    const key = dateKey(d)
    cells.push({ key, level: levelOf(days[key]), future: d > today })
  }
  const weekdayCN = ['日', '一', '二', '三', '四', '五', '六']
  return (
    <div className="row" style={{ alignItems: 'flex-start', gap: 8 }}>
      <div
        className="tiny muted"
        style={{ display: 'grid', gridTemplateRows: 'repeat(7, 15px)', gap: 0, paddingTop: 0 }}
      >
        {weekdayCN.map((w, i) => (
          <span key={w} style={{ height: 15, lineHeight: '12px' }}>
            {i % 2 === 0 ? w : ''}
          </span>
        ))}
      </div>
      <div className="heatmap" role="img" aria-label="最近几周的打卡情况">
        {cells.map((c) => (
          <span
            key={c.key}
            className={cx(
              'heatmap__cell',
              c.future
                ? 'heatmap__cell--future'
                : c.level
                  ? `heatmap__cell--${c.level}`
                  : undefined,
            )}
            title={`${c.key} · ${c.future ? '还没到' : days[c.key]?.minutes ? `${Math.round(days[c.key].minutes)} 分钟` : levelOf(days[c.key]) ? '打了卡' : '没练习'}`}
          />
        ))}
      </div>
    </div>
  )
}
