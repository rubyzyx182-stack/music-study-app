// 五线谱：把谱例交给 abcjs 画成 SVG；播放时高亮当前音。
// abcjs 体积较大，所以只在真正出现谱例时才动态加载。

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type abcjsTypes from 'abcjs'
import type { MusicExample } from '../content/types'
import { musicToABC } from '../lib/notation/abc'
import { timeSignatureBeats } from '../lib/rhythm'

let abcjsPromise: Promise<typeof abcjsTypes> | null = null

export function loadAbcjs(): Promise<typeof abcjsTypes> {
  if (!abcjsPromise) {
    abcjsPromise = import('abcjs').then(
      (mod) =>
        (mod.default ?? (mod as unknown as { default: typeof abcjsTypes })) as typeof abcjsTypes,
    )
  }
  return abcjsPromise
}

function makeResponsive(svg: SVGSVGElement): void {
  const w = parseFloat(svg.getAttribute('width') ?? '') || svg.viewBox.baseVal.width
  const h = parseFloat(svg.getAttribute('height') ?? '') || svg.viewBox.baseVal.height
  if (!svg.getAttribute('viewBox')) svg.setAttribute('viewBox', `0 0 ${w} ${h}`)
  svg.removeAttribute('width')
  svg.removeAttribute('height')
  svg.style.maxWidth = `${Math.ceil(w)}px`
}

interface StaffProps {
  music: MusicExample
  /** 正在播放的音符下标 */
  highlightIndex?: number | null
}

export function Staff({ music, highlightIndex = null }: StaffProps) {
  const hostRef = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(0)
  const [ready, setReady] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const elementsRef = useRef<HTMLElement[][]>([])
  const litRef = useRef<SVGElement[]>([])

  const abc = useMemo(() => musicToABC(music), [music])
  const measureCount = useMemo(() => {
    const { beatsPerBar } = timeSignatureBeats(music.time ?? '4/4')
    const total = music.notes.reduce((s, n) => s + n.beats, 0)
    return Math.max(1, Math.round(total / beatsPerBar))
  }, [music])

  useLayoutEffect(() => {
    const el = hostRef.current
    if (!el) return
    const measure = () => setWidth(Math.max(280, Math.floor(el.clientWidth)))
    measure()
    if (typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    const host = hostRef.current
    if (!host || !width) return
    let cancelled = false
    setReady(false)
    void (async () => {
      try {
        const abcjs = await loadAbcjs()
        if (cancelled || !host.isConnected) return
        host.innerHTML = ''
        const preferred = width >= 640 ? 4 : width >= 440 ? 3 : 2
        const tune = abcjs.renderAbc(host, abc, {
          staffwidth: width,
          add_classes: true,
          paddingtop: 2,
          paddingbottom: 0,
          paddingleft: 0,
          paddingright: 0,
          scale: 1,
          wrap: {
            preferredMeasuresPerLine: Math.min(preferred, measureCount),
            minSpacing: 1.4,
            maxSpacing: 2.4,
            lastLineLimit: 0.5,
          },
          format: { stretchlast: true },
        })
        const svg = host.querySelector('svg')
        if (svg) makeResponsive(svg)
        const timing = new abcjs.TimingCallbacks(tune[0], { qpm: music.bpm ?? 100 })
        elementsRef.current = timing.noteTimings
          .filter((t) => t.type === 'event')
          .map((t) => (t.elements ?? []).flat())
        setError(null)
        setReady(true)
      } catch (e) {
        console.error('五线谱渲染失败', e)
        setError((e as Error).message || '五线谱渲染失败')
      }
    })()
    return () => {
      cancelled = true
    }
  }, [abc, width, measureCount, music.bpm])

  // 高亮当前音（原来的颜色记在 origRef 里，取消高亮时还原）
  const origRef = useRef(new Map<SVGElement, { fill: string; stroke: string }>())
  useEffect(() => {
    for (const el of litRef.current) {
      const orig = origRef.current.get(el)
      if (orig) {
        el.style.fill = orig.fill
        el.style.stroke = orig.stroke
      }
    }
    litRef.current = []
    origRef.current.clear()
    if (highlightIndex == null || !ready) return
    const els = elementsRef.current[highlightIndex]
    if (!els) return
    const color =
      getComputedStyle(document.documentElement).getPropertyValue('--primary-strong').trim() ||
      '#5f80a3'
    const lit: SVGElement[] = []
    for (const el of els) {
      if (!(el instanceof SVGElement)) continue
      origRef.current.set(el, { fill: el.style.fill, stroke: el.style.stroke })
      // 这里改的是 abcjs 画出来的 DOM 节点的样式（用来高亮），不是 React 管理的数据
      // eslint-disable-next-line react-hooks/immutability
      el.style.fill = color
      el.style.stroke = color
      lit.push(el)
    }
    litRef.current = lit
  }, [highlightIndex, ready, width])

  // 注意：abcjs 会直接往 hostRef 里写 DOM，所以这个 div 里不能放 React 渲染的子元素，否则 React 卸载时会报 removeChild 错误。
  return (
    <div className="notation__staff-wrap">
      <div className="notation__staff" ref={hostRef} aria-label="五线谱" />
      {!ready && !error ? <div className="notation__placeholder">正在画谱子…</div> : null}
      {error ? <div className="notation__placeholder">五线谱暂时画不出来：{error}</div> : null}
    </div>
  )
}
