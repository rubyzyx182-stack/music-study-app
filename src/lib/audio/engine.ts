// 音频引擎：所有声音用 Web Audio API 实时合成，不使用任何音频文件。
// 参考思路：Web Audio API 的"前瞻调度"模式（见 CREDITS.md），即提前把声音排进音频时钟，保证节拍稳定。

import { midiToFreq } from '../music-theory'

export type Voice = 'piano' | 'ocarina' | 'woodblock' | 'woodblock-accent' | 'correct' | 'wrong'

export interface ToneEvent {
  /** 从序列开始算起的秒数 */
  at: number
  midis: number[]
  /** 持续秒数 */
  duration: number
  voice: Voice
  velocity?: number
  /** 对应 SoundEvent 的下标，用来同步高亮 */
  index?: number
}

export interface PlaybackHandle {
  stop: () => void
}

type AudioContextCtor = typeof AudioContext

function getAudioContextCtor(): AudioContextCtor | null {
  if (typeof window === 'undefined') return null
  return (
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: AudioContextCtor }).webkitAudioContext ??
    null
  )
}

class AudioEngine {
  private ctx: AudioContext | null = null
  private master: GainNode | null = null
  private noiseBuffer: AudioBuffer | null = null
  private volume = 0.8
  private muted = false
  private a4 = 440
  private feedbackOn = true
  /** 正在播放的序列，用于整体停止 */
  private live = new Set<{ sources: AudioScheduledSourceNode[]; cancel: () => void }>()

  get ready(): boolean {
    return this.ctx !== null
  }

  /** 是否已被用户的点击"解锁"（浏览器规定必须先有交互才能出声） */
  get unlocked(): boolean {
    return this.ctx !== null && this.ctx.state === 'running'
  }

  /** 创建或取得音频上下文（不会自动播放） */
  ensure(): AudioContext | null {
    const ctor = getAudioContextCtor()
    if (!ctor) return null
    if (!this.ctx) {
      const ctx = new ctor()
      const compressor = ctx.createDynamicsCompressor()
      compressor.threshold.value = -14
      compressor.knee.value = 20
      compressor.ratio.value = 6
      compressor.attack.value = 0.003
      compressor.release.value = 0.2
      const master = ctx.createGain()
      master.gain.value = this.muted ? 0 : this.volume
      master.connect(compressor).connect(ctx.destination)
      this.ctx = ctx
      this.master = master
      // 两秒的白噪声，给钢琴的琴槌声和陶笛的气声用
      const len = ctx.sampleRate * 2
      const buf = ctx.createBuffer(1, len, ctx.sampleRate)
      const data = buf.getChannelData(0)
      for (let i = 0; i < len; i += 1) data[i] = Math.random() * 2 - 1
      this.noiseBuffer = buf
    }
    return this.ctx
  }

  /** 在用户第一次点击后调用，让浏览器允许出声 */
  async unlock(): Promise<void> {
    const ctx = this.ensure()
    if (!ctx) return
    if (ctx.state !== 'running') {
      try {
        await ctx.resume()
      } catch {
        // 某些浏览器在非交互场景下会拒绝，忽略即可
      }
    }
  }

  suspend(): void {
    void this.ctx?.suspend()
  }

  resume(): void {
    void this.ctx?.resume()
  }

  now(): number {
    return this.ctx?.currentTime ?? 0
  }

  setVolume(v: number): void {
    this.volume = Math.max(0, Math.min(1, v))
    this.applyGain()
  }

  setMuted(m: boolean): void {
    this.muted = m
    this.applyGain()
  }

  private applyGain(): void {
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.muted ? 0 : this.volume, this.ctx.currentTime, 0.02)
    }
  }

  setA4(a4: number): void {
    this.a4 = a4
  }

  freq(midi: number): number {
    return midiToFreq(midi, this.a4)
  }

  /** 安排一个音在绝对时间 at 播放，返回用到的音源节点（以便中途停止） */
  schedule(tone: ToneEvent, at?: number): AudioScheduledSourceNode[] {
    const ctx = this.ensure()
    if (!ctx || !this.master) return []
    const start = at ?? ctx.currentTime + 0.02
    const master = this.master
    const vel = tone.velocity ?? 1
    // 和弦里音越多，每个音越轻一点，避免爆音
    const level = vel / Math.sqrt(Math.max(1, tone.midis.length))
    const sources: AudioScheduledSourceNode[] = []
    switch (tone.voice) {
      case 'piano':
        tone.midis.forEach((m) =>
          sources.push(...this.piano(ctx, master, m, start, tone.duration, level)),
        )
        break
      case 'ocarina':
        tone.midis.forEach((m) =>
          sources.push(...this.ocarina(ctx, master, m, start, tone.duration, level)),
        )
        break
      case 'woodblock':
      case 'woodblock-accent':
        sources.push(
          ...this.woodblock(ctx, master, start, tone.voice === 'woodblock-accent', level),
        )
        break
      case 'correct':
        sources.push(...this.piano(ctx, master, 88, start, 0.18, 0.5))
        sources.push(...this.piano(ctx, master, 91, start + 0.1, 0.3, 0.5))
        break
      case 'wrong':
        sources.push(...this.ocarina(ctx, master, 57, start, 0.25, 0.45))
        break
    }
    return sources
  }

  /** 立刻播放一个音 */
  playNow(
    midis: number[],
    duration: number,
    voice: Voice = 'piano',
    velocity = 1,
  ): AudioScheduledSourceNode[] {
    return this.schedule({ at: 0, midis, duration, voice, velocity })
  }

  setFeedback(on: boolean): void {
    this.feedbackOn = on
  }

  /** 答题反馈音（设置里可以关掉） */
  feedback(ok: boolean): void {
    if (!this.feedbackOn || !this.ctx) return
    this.playNow([], 0, ok ? 'correct' : 'wrong')
  }

  /**
   * 播放一串按时间排好的音，并通过 onEvent 同步通知"现在轮到第几个"（用于谱子高亮）。
   * 返回的句柄可用来中途停止。
   */
  playSequence(
    events: ToneEvent[],
    opts: { onEvent?: (index: number) => void; onEnd?: () => void } = {},
  ): PlaybackHandle {
    const ctx = this.ensure()
    const entry = { sources: [] as AudioScheduledSourceNode[], cancel: () => {} }
    this.live.add(entry)
    if (!ctx || events.length === 0) {
      this.live.delete(entry)
      opts.onEnd?.()
      return { stop: () => {} }
    }
    const start = ctx.currentTime + 0.1
    const sources: AudioScheduledSourceNode[] = []
    for (const e of events) sources.push(...this.schedule(e, start + e.at))
    entry.sources = sources

    let raf = 0
    let endTimer = 0
    const last = events[events.length - 1]
    const total = last.at + last.duration
    if (opts.onEvent) {
      let next = 0
      const tick = () => {
        const elapsed = ctx.currentTime - start
        while (next < events.length && events[next].at <= elapsed + 0.03) {
          const idx = events[next].index ?? next
          opts.onEvent?.(idx)
          next += 1
        }
        if (elapsed < total) raf = requestAnimationFrame(tick)
      }
      raf = requestAnimationFrame(tick)
    }
    endTimer = window.setTimeout(
      () => {
        opts.onEnd?.()
        this.finish(entry)
      },
      (total + 0.15) * 1000,
    )

    entry.cancel = () => {
      cancelAnimationFrame(raf)
      clearTimeout(endTimer)
    }
    return {
      stop: () => {
        entry.cancel()
        const now = ctx.currentTime
        for (const s of entry.sources) {
          try {
            s.stop(now)
          } catch {
            // 已经停过的节点再 stop 会抛错，忽略
          }
        }
        this.finish(entry)
      },
    }
  }

  private finish(entry: { sources: AudioScheduledSourceNode[]; cancel: () => void }): void {
    entry.cancel()
    this.live.delete(entry)
  }

  /** 停止所有正在播放的声音 */
  stopAll(): void {
    for (const entry of [...this.live]) {
      const now = this.ctx?.currentTime ?? 0
      for (const s of entry.sources) {
        try {
          s.stop(now)
        } catch {
          // 忽略
        }
      }
      this.finish(entry)
    }
  }

  // ---------- 音色 ----------

  /** 钢琴：基频 + 若干谐波，各自以不同速度衰减；加一点琴槌噪声 */
  private piano(
    ctx: AudioContext,
    dest: AudioNode,
    midi: number,
    at: number,
    dur: number,
    level: number,
  ): AudioScheduledSourceNode[] {
    const f = this.freq(midi)
    const sources: AudioScheduledSourceNode[] = []
    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.Q.value = 0.3
    const cutoff = Math.min(Math.max(f * 8, 1500), 10000)
    filter.frequency.setValueAtTime(cutoff, at)
    filter.frequency.setTargetAtTime(Math.max(f * 2.5, 800), at, 0.4)
    filter.connect(dest)
    const partials: Array<[number, number, number, OscillatorType]> = [
      [1, 0.5, 1.5, 'sine'],
      [1, 0.22, 0.9, 'triangle'],
      [2, 0.18, 0.7, 'sine'],
      [3, 0.09, 0.45, 'sine'],
      [4.005, 0.05, 0.3, 'sine'],
      [5.01, 0.025, 0.2, 'sine'],
    ]
    const base = Math.min(level, 1)
    for (const [ratio, gain, tau, type] of partials) {
      const osc = ctx.createOscillator()
      osc.type = type
      osc.frequency.value = f * ratio
      const g = ctx.createGain()
      const peak = gain * base * (midi > 84 ? 0.7 : 1)
      g.gain.setValueAtTime(0, at)
      g.gain.linearRampToValueAtTime(peak, at + 0.005)
      g.gain.setTargetAtTime(0, at + 0.005, tau)
      // 松键：像放下制音器一样收掉延音
      if (dur > 0.05) g.gain.setTargetAtTime(0, at + dur, 0.07)
      osc.connect(g).connect(filter)
      osc.start(at)
      osc.stop(at + dur + 0.6)
      sources.push(osc)
    }
    // 琴槌敲击的短促噪声
    if (this.noiseBuffer) {
      const noise = ctx.createBufferSource()
      noise.buffer = this.noiseBuffer
      const bp = ctx.createBiquadFilter()
      bp.type = 'bandpass'
      bp.frequency.value = Math.min(f * 3, 4000)
      bp.Q.value = 0.8
      const g = ctx.createGain()
      g.gain.setValueAtTime(0.12 * base, at)
      g.gain.exponentialRampToValueAtTime(0.0001, at + 0.05)
      noise.connect(bp).connect(g).connect(dest)
      noise.start(at, Math.random())
      noise.stop(at + 0.08)
      sources.push(noise)
    }
    return sources
  }

  /** 陶笛：正弦波为主 + 少量泛音 + 延迟开始的轻微颤音 + 一点气声 */
  private ocarina(
    ctx: AudioContext,
    dest: AudioNode,
    midi: number,
    at: number,
    dur: number,
    level: number,
  ): AudioScheduledSourceNode[] {
    const f = this.freq(midi)
    const sources: AudioScheduledSourceNode[] = []
    const out = ctx.createGain()
    const peak = 0.55 * Math.min(level, 1)
    out.gain.setValueAtTime(0, at)
    out.gain.linearRampToValueAtTime(peak, at + 0.06)
    out.gain.setValueAtTime(peak, at + Math.max(0.06, dur - 0.05))
    out.gain.linearRampToValueAtTime(0, at + dur + 0.08)
    out.connect(dest)
    const partials: Array<[number, number]> = [
      [1, 1],
      [2, 0.1],
      [3, 0.04],
    ]
    const oscs: OscillatorNode[] = []
    for (const [ratio, gain] of partials) {
      const osc = ctx.createOscillator()
      osc.type = 'sine'
      osc.frequency.value = f * ratio
      const g = ctx.createGain()
      g.gain.value = gain
      osc.connect(g).connect(out)
      osc.start(at)
      osc.stop(at + dur + 0.2)
      oscs.push(osc)
      sources.push(osc)
    }
    // 颤音：5Hz 的低频振荡器微调频率，吹出 0.2 秒后才慢慢出现
    const lfo = ctx.createOscillator()
    lfo.frequency.value = 5.2
    const lfoGain = ctx.createGain()
    lfoGain.gain.setValueAtTime(0, at)
    lfoGain.gain.linearRampToValueAtTime(f * 0.006, at + 0.5)
    lfo.connect(lfoGain)
    for (const osc of oscs) lfoGain.connect(osc.frequency)
    lfo.start(at)
    lfo.stop(at + dur + 0.2)
    sources.push(lfo)
    // 气声
    if (this.noiseBuffer) {
      const noise = ctx.createBufferSource()
      noise.buffer = this.noiseBuffer
      const bp = ctx.createBiquadFilter()
      bp.type = 'bandpass'
      bp.frequency.value = f
      bp.Q.value = 12
      const g = ctx.createGain()
      g.gain.value = 0.05
      noise.connect(bp).connect(g).connect(out)
      noise.start(at, Math.random())
      noise.stop(at + dur + 0.2)
      sources.push(noise)
    }
    return sources
  }

  /** 节拍器 / 节奏音：短促的木鱼声 */
  private woodblock(
    ctx: AudioContext,
    dest: AudioNode,
    at: number,
    accent: boolean,
    level: number,
  ): AudioScheduledSourceNode[] {
    const sources: AudioScheduledSourceNode[] = []
    const osc = ctx.createOscillator()
    osc.type = 'sine'
    const f0 = accent ? 1500 : 950
    osc.frequency.setValueAtTime(f0, at)
    osc.frequency.exponentialRampToValueAtTime(f0 * 0.55, at + 0.06)
    const g = ctx.createGain()
    g.gain.setValueAtTime(0, at)
    g.gain.linearRampToValueAtTime(0.5 * Math.min(level, 1) * (accent ? 1.1 : 0.9), at + 0.002)
    g.gain.exponentialRampToValueAtTime(0.0001, at + 0.12)
    osc.connect(g).connect(dest)
    osc.start(at)
    osc.stop(at + 0.15)
    sources.push(osc)
    if (this.noiseBuffer) {
      const noise = ctx.createBufferSource()
      noise.buffer = this.noiseBuffer
      const hp = ctx.createBiquadFilter()
      hp.type = 'highpass'
      hp.frequency.value = 3500
      const ng = ctx.createGain()
      ng.gain.setValueAtTime(0.2 * Math.min(level, 1), at)
      ng.gain.exponentialRampToValueAtTime(0.0001, at + 0.02)
      noise.connect(hp).connect(ng).connect(dest)
      noise.start(at, Math.random())
      noise.stop(at + 0.04)
      sources.push(noise)
    }
    return sources
  }
}

export const audio = new AudioEngine()
