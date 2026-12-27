// 简谱：自己画的 SVG（没有成熟的开源简谱库）。数字、高低音点、减时线、增时线、附点。

import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { MusicExample } from '../content/types'
import {
  cellUnits,
  layoutJianpu,
  type JianpuCell,
  type JianpuStackEntry,
} from '../lib/notation/jianpu'

const UNIT = 30
const ROW_H = 68
/** 和弦里相邻两个音的行距 */
const STACK_GAP = 17
const LABEL_W = 52

interface JianpuProps {
  music: MusicExample
  highlightIndex?: number | null
}

function Cell({ cell, x, y, lit }: { cell: JianpuCell; x: number; y: number; lit: boolean }) {
  const cx = x + UNIT / 2
  const ink = 'var(--ink)'
  const digitColor = lit ? 'var(--primary-ink)' : ink
  const stacked = cell.stack && cell.stack.length > 1 ? cell.stack : null
  const entries: JianpuStackEntry[] = stacked ?? [
    { digit: cell.digit, accidental: cell.accidental, octaveDots: cell.octaveDots },
  ]
  const hasAcc = entries.some((e) => e.accidental)
  const digitX = hasAcc ? cx + 5 : cx
  const half = stacked ? Math.floor((entries.length - 1) / 2) * STACK_GAP : 0
  const bottom = y + half
  return (
    <g>
      {lit ? (
        <rect
          x={x + 1}
          y={y - 19 - half}
          width={UNIT - 2}
          height={30 + half * 2}
          rx={8}
          fill="var(--primary-soft)"
        />
      ) : null}
      {entries.map((e, i) => {
        const dy = stacked ? (i - (entries.length - 1) / 2) * STACK_GAP : 0
        return (
          <g key={i}>
            {e.accidental ? (
              <text
                x={x + 2}
                y={y + dy - 3}
                fontSize={stacked ? 12 : 14}
                fill={digitColor}
                textAnchor="middle"
                fontWeight={600}
              >
                {e.accidental}
              </text>
            ) : null}
            <text
              x={digitX}
              y={y + dy}
              fontSize={stacked ? 16 : 22}
              fontWeight={700}
              fill={digitColor}
              textAnchor="middle"
            >
              {e.digit}
            </text>
            {Array.from(
              { length: stacked ? Math.min(1, Math.abs(e.octaveDots)) : Math.abs(e.octaveDots) },
              (_, k) => (
                <circle
                  key={k}
                  cx={digitX}
                  cy={
                    e.octaveDots > 0
                      ? y + dy - (stacked ? 12 : 20) - k * 5
                      : y + dy + (stacked ? 6 : 8) + k * 5
                  }
                  r={2.1}
                  fill={digitColor}
                />
              ),
            )}
          </g>
        )
      })}
      {Array.from({ length: cell.underlines }, (_, i) => {
        const uy = bottom + (cell.octaveDots < 0 && !stacked ? 13 : 5) + i * 3.5
        return (
          <line
            key={`u${i}`}
            x1={digitX - 9}
            x2={digitX + 9}
            y1={uy}
            y2={uy}
            stroke={digitColor}
            strokeWidth={1.6}
            strokeLinecap="round"
          />
        )
      })}
      {Array.from({ length: cell.dashes }, (_, i) => (
        <line
          key={`d${i}`}
          x1={x + UNIT * (i + 1) + 5}
          x2={x + UNIT * (i + 2) - 5}
          y1={y - 7}
          y2={y - 7}
          stroke={digitColor}
          strokeWidth={2}
          strokeLinecap="round"
        />
      ))}
      {cell.dots ? (
        <circle cx={digitX + (cell.underlines ? 11 : 13)} cy={y - 5} r={2.3} fill={digitColor} />
      ) : null}
      {cell.lyric ? (
        <text x={cx} y={y + 25} fontSize={12} fill="var(--muted)" textAnchor="middle">
          {cell.lyric}
        </text>
      ) : null}
    </g>
  )
}

export function Jianpu({ music, highlightIndex = null }: JianpuProps) {
  const hostRef = useRef<HTMLDivElement>(null)
  const [maxUnits, setMaxUnits] = useState(16)
  useLayoutEffect(() => {
    const el = hostRef.current
    if (!el) return
    const measure = () =>
      setMaxUnits(Math.max(6, Math.floor((el.clientWidth - LABEL_W - 8) / UNIT)))
    measure()
    if (typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const layout = useMemo(() => layoutJianpu(music, maxUnits), [music, maxUnits])

  // 把所有格子按顺序编号，便于和播放高亮对应
  const flatIndex = useMemo(() => {
    const map: number[][][] = []
    let n = 0
    for (const row of layout.rows) {
      const r: number[][] = []
      for (const measure of row) {
        r.push(measure.map(() => n++))
      }
      map.push(r)
    }
    return map
  }, [layout])

  const width = useMemo(() => {
    let w = 0
    layout.rows.forEach((row, ri) => {
      let x = ri === 0 ? LABEL_W : 10
      for (const measure of row) x += measure.reduce((s, c) => s + cellUnits(c) * UNIT, 0) + 6
      w = Math.max(w, x + 6)
    })
    return Math.ceil(w)
  }, [layout])

  const height = layout.rows.length * ROW_H

  return (
    <div className="notation__jianpu" ref={hostRef} aria-label="简谱">
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        style={{ display: 'block' }}
      >
        {layout.rows.map((row, ri) => {
          const y = ri * ROW_H + 36
          let x = ri === 0 ? LABEL_W : 10
          return (
            <g key={ri}>
              {ri === 0 ? (
                <>
                  <text
                    x={LABEL_W - 14}
                    y={y - 4}
                    fontSize={14}
                    fontWeight={700}
                    textAnchor="end"
                    fill="var(--ink)"
                  >
                    {layout.keyLabel}
                  </text>
                  <text
                    x={LABEL_W - 14}
                    y={y + 13}
                    fontSize={12}
                    textAnchor="end"
                    fill="var(--ink-soft)"
                  >
                    {layout.timeLabel}
                  </text>
                </>
              ) : null}
              {row.map((measure, mi) => {
                const startX = x
                // 小节线要拉到能罩住这一小节里最高的和弦
                const half = Math.max(
                  0,
                  ...measure.map((c) => Math.floor(((c.stack?.length ?? 1) - 1) / 2) * STACK_GAP),
                )
                x += 5
                const items = measure.map((cell, ci) => {
                  const node = (
                    <Cell
                      key={ci}
                      cell={cell}
                      x={x}
                      y={y}
                      lit={flatIndex[ri][mi][ci] === highlightIndex}
                    />
                  )
                  x += cellUnits(cell) * UNIT
                  return node
                })
                x += 1
                const last = ri === layout.rows.length - 1 && mi === row.length - 1
                return (
                  <g key={mi}>
                    <line
                      x1={startX + 2}
                      x2={startX + 2}
                      y1={y - 18 - half}
                      y2={y + 14 + half}
                      stroke="var(--ink)"
                      strokeWidth={1.4}
                    />
                    {items}
                    <line
                      x1={x}
                      x2={x}
                      y1={y - 18 - half}
                      y2={y + 14 + half}
                      stroke="var(--ink)"
                      strokeWidth={1.4}
                    />
                    {last ? (
                      <line
                        x1={x + 4}
                        x2={x + 4}
                        y1={y - 18 - half}
                        y2={y + 14 + half}
                        stroke="var(--ink)"
                        strokeWidth={2.6}
                      />
                    ) : null}
                  </g>
                )
              })}
            </g>
          )
        })}
      </svg>
    </div>
  )
}
