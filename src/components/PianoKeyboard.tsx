// 虚拟钢琴（App 内的软键盘）：鼠标、触屏（支持多指同时按、滑奏）、电脑键盘都能弹。

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { Note } from '../content/types'
import { audio } from '../lib/audio/engine'
import {
  displayNote,
  isBlackKey,
  jianpuDigitOf,
  midiToNote,
  noteToMidi,
  solfegeOf,
  suggestedFinger,
} from '../lib/music-theory'
import { cx } from './ui'

export interface PianoLabels {
  name?: boolean
  solfege?: boolean
  jianpu?: boolean
  finger?: boolean
}

interface PianoKeyboardProps {
  lo?: Note
  hi?: Note
  /** 手机等窄屏：只显示一个八度，可用箭头切换 */
  compact?: boolean
  /** 播放谱例时高亮的音 */
  highlight?: Set<number>
  /** 任务里要弹的目标音 */
  target?: Set<number>
  labels?: PianoLabels
  onNote?: (midi: number, name: string) => void
  onRelease?: (midi: number) => void
  /** 是否启用电脑键盘映射 */
  computerKeys?: boolean
  autoOctave?: boolean
}

const KEY_MAP: Record<string, number> = {
  a: 0,
  w: 1,
  s: 2,
  e: 3,
  d: 4,
  f: 5,
  t: 6,
  g: 7,
  y: 8,
  h: 9,
  u: 10,
  j: 11,
  k: 12,
  o: 13,
  l: 14,
  p: 15,
  ';': 16,
}

const DEFAULT_LABELS: PianoLabels = { name: true, solfege: true }

function isTypingTarget(e: Event): boolean {
  const t = e.target as HTMLElement | null
  if (!t) return false
  const tag = t.tagName
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || t.isContentEditable
}

export function PianoKeyboard({
  lo = 'C4',
  hi = 'C6',
  compact = false,
  highlight,
  target,
  labels = DEFAULT_LABELS,
  onNote,
  onRelease,
  computerKeys = true,
  autoOctave = false,
}: PianoKeyboardProps) {
  const loMidi = noteToMidi(lo)
  const hiMidi = noteToMidi(hi)
  // 触屏设备（手机、平板）不提示电脑键盘的用法
  const [touchScreen] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches,
  )
  const [octaveShift, setOctaveShift] = useState(0)
  const [viewLow, setViewLow] = useState<number | null>(null)
  const [pressed, setPressed] = useState<Set<number>>(() => new Set())
  /** 当前按着的音：逻辑上以这份为准，pressed 只用来画高亮 */
  const pressedRef = useRef(new Set<number>())
  const pointers = useRef(new Map<number, number>())
  const sources = useRef(new Map<number, AudioScheduledSourceNode[]>())
  const heldKeys = useRef(new Map<string, number>())
  const onNoteRef = useRef(onNote)
  const onReleaseRef = useRef(onRelease)
  useEffect(() => {
    onNoteRef.current = onNote
    onReleaseRef.current = onRelease
  })

  // 可见范围
  // 有目标音时（动手任务、点键题），自动把可见范围挪到目标音最多的那个八度；
  // 用户用箭头或 Z / X 手动换过八度后，以手动为准
  const targetKey = target ? [...target].sort((a, b) => a - b).join(',') : ''
  const autoLow = useMemo(() => {
    if (!autoOctave || !compact || !targetKey) return null
    const set = targetKey.split(',').map(Number)
    let bestLow = loMidi
    let bestCount = -1
    for (let low = loMidi; low <= hiMidi - 12; low += 12) {
      const n = set.filter((mm) => mm >= low && mm <= low + 12).length
      if (n > bestCount) {
        bestCount = n
        bestLow = low
      }
    }
    return bestLow
  }, [autoOctave, compact, targetKey, loMidi, hiMidi])
  const range = useMemo(() => {
    if (compact) {
      const want = viewLow ?? (autoLow ?? loMidi) + octaveShift * 12
      const lowMidi = Math.max(loMidi, Math.min(hiMidi - 12, want))
      return { low: lowMidi, high: Math.min(hiMidi, lowMidi + 12) }
    }
    return { low: loMidi, high: hiMidi }
  }, [compact, loMidi, hiMidi, octaveShift, viewLow, autoLow])

  const keys = useMemo(() => {
    const list: Array<{ midi: number; black: boolean; whiteIndex: number }> = []
    let whiteIndex = 0
    for (let m = range.low; m <= range.high; m += 1) {
      const black = isBlackKey(midiToNote(m))
      list.push({ midi: m, black, whiteIndex })
      if (!black) whiteIndex += 1
    }
    return { list, whiteCount: whiteIndex }
  }, [range])

  const press = useCallback((midi: number) => {
    if (pressedRef.current.has(midi)) return
    pressedRef.current.add(midi)
    setPressed(new Set(pressedRef.current))
    sources.current.set(midi, audio.playNow([midi], 3))
    onNoteRef.current?.(midi, midiToNote(midi))
  }, [])

  const release = useCallback((midi: number) => {
    if (!pressedRef.current.has(midi)) return
    pressedRef.current.delete(midi)
    setPressed(new Set(pressedRef.current))
    const srcs = sources.current.get(midi) ?? []
    const now = audio.now()
    for (const s of srcs) {
      try {
        s.stop(now + 0.05)
      } catch {
        // 已停止
      }
    }
    sources.current.delete(midi)
    onReleaseRef.current?.(midi)
  }, [])

  useEffect(() => {
    if (!computerKeys) return
    const base = range.low
    const down = (e: KeyboardEvent) => {
      if (isTypingTarget(e) || e.metaKey || e.ctrlKey || e.altKey) return
      const k = e.key.toLowerCase()
      if (compact || autoOctave) {
        if (k === 'z') return setOctaveShift((s) => Math.max(-2, s - 1))
        if (k === 'x') return setOctaveShift((s) => Math.min(2, s + 1))
      }
      if (e.repeat) return
      const off = KEY_MAP[k]
      if (off === undefined) return
      const midi = base + off
      if (midi > range.high) return
      e.preventDefault()
      void audio.unlock()
      heldKeys.current.set(k, midi)
      press(midi)
    }
    const up = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase()
      const midi = heldKeys.current.get(k)
      if (midi !== undefined) {
        heldKeys.current.delete(k)
        release(midi)
      }
    }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
    }
  }, [computerKeys, range.low, range.high, compact, autoOctave, press, release])

  // 失去焦点时放开所有键
  useEffect(() => {
    const releaseAll = () => {
      for (const m of [...pressedRef.current]) release(m)
      pointers.current.clear()
    }
    window.addEventListener('blur', releaseAll)
    return () => window.removeEventListener('blur', releaseAll)
  }, [release])

  const midiAt = (x: number, y: number): number | null => {
    const el = document.elementFromPoint(x, y)
    const key = el?.closest?.('[data-midi]') as HTMLElement | null
    return key ? Number(key.dataset.midi) : null
  }

  const whiteW = 100 / keys.whiteCount
  const blackW = whiteW * 0.62

  const renderLabels = (midi: number, black: boolean) => {
    const name = midiToNote(midi)
    const digit = jianpuDigitOf(name)
    return (
      <span className="piano__labels">
        {labels.name ? (
          <span className="piano__label">{displayNote(name).replace(/\d/, '')}</span>
        ) : null}
        {!black && labels.solfege ? (
          <span className="piano__label piano__label--sol">{solfegeOf(name)}</span>
        ) : null}
        {!black && labels.jianpu && digit ? (
          <span className="piano__label piano__label--num">{digit}</span>
        ) : null}
        {!black && labels.finger ? (
          <span className="piano__label">{suggestedFinger(name) ?? ''}</span>
        ) : null}
      </span>
    )
  }

  return (
    <div className="piano-wrap">
      {compact ? (
        <div className="piano__octave">
          <button
            type="button"
            className="icon-btn"
            aria-label="降低八度"
            disabled={range.low <= loMidi}
            onClick={() => setViewLow(Math.max(loMidi, range.low - 12))}
          >
            <ChevronLeft size={18} />
          </button>
          <span className="small muted">
            {touchScreen
              ? '点一下琴键就会响，两侧箭头换八度'
              : '电脑上可用 A–K 键弹奏，Z / X 切换八度'}
          </span>
          <button
            type="button"
            className="icon-btn"
            aria-label="升高八度"
            disabled={range.high >= hiMidi}
            onClick={() => setViewLow(Math.min(hiMidi - 12, range.low + 12))}
          >
            <ChevronRight size={18} />
          </button>
        </div>
      ) : null}
      <div
        className={cx('piano', compact && 'piano--sm')}
        role="application"
        aria-label="虚拟钢琴"
        onPointerDown={(e) => {
          e.preventDefault()
          void audio.unlock()
          const m = midiAt(e.clientX, e.clientY)
          if (m !== null) {
            pointers.current.set(e.pointerId, m)
            press(m)
          }
        }}
        onPointerMove={(e) => {
          const prev = pointers.current.get(e.pointerId)
          if (prev === undefined) return
          const m = midiAt(e.clientX, e.clientY)
          if (m !== prev) {
            release(prev)
            if (m !== null) {
              pointers.current.set(e.pointerId, m)
              press(m)
            } else pointers.current.delete(e.pointerId)
          }
        }}
        onPointerUp={(e) => {
          const prev = pointers.current.get(e.pointerId)
          if (prev !== undefined) release(prev)
          pointers.current.delete(e.pointerId)
        }}
        onPointerCancel={(e) => {
          const prev = pointers.current.get(e.pointerId)
          if (prev !== undefined) release(prev)
          pointers.current.delete(e.pointerId)
        }}
      >
        {keys.list
          .filter((k) => !k.black)
          .map((k) => (
            <div
              key={k.midi}
              data-midi={k.midi}
              className={cx(
                'piano__key piano__key--white',
                pressed.has(k.midi) && 'piano__key--active',
                highlight?.has(k.midi) && 'piano__key--hl',
                target?.has(k.midi) && 'piano__key--target',
              )}
            >
              {renderLabels(k.midi, false)}
            </div>
          ))}
        {keys.list
          .filter((k) => k.black)
          .map((k) => (
            <div
              key={k.midi}
              data-midi={k.midi}
              className={cx(
                'piano__key piano__key--black',
                pressed.has(k.midi) && 'piano__key--active',
                highlight?.has(k.midi) && 'piano__key--hl',
                target?.has(k.midi) && 'piano__key--target',
              )}
              style={{
                left: `calc(${k.whiteIndex * whiteW}% - ${blackW / 2}%)`,
                width: `${blackW}%`,
              }}
            >
              {renderLabels(k.midi, true)}
            </div>
          ))}
      </div>
    </div>
  )
}
