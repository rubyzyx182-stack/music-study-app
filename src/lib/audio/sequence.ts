// 把内容里的 SoundEvent 变成按时间排好的 ToneEvent，交给音频引擎播放。

import type { SoundEvent } from '../../content/types'
import { noteToMidi } from '../music-theory'
import { parseRhythm } from '../rhythm'
import type { ToneEvent, Voice } from './engine'

export interface SequenceOptions {
  /** 每分钟四分音符数，默认 100 */
  bpm?: number
  /** 播放前先给几拍节拍器预备（节奏题用） */
  countIn?: number
  /** 旋律音里的音之间稍微断开一点，听起来更清楚 */
  detach?: boolean
}

const VOICE_OF: Record<string, Voice> = { piano: 'piano', ocarina: 'ocarina' }

export function buildSequence(events: SoundEvent[], opts: SequenceOptions = {}): ToneEvent[] {
  const spb = 60 / (opts.bpm ?? 100)
  const out: ToneEvent[] = []
  let t = 0
  if (opts.countIn) {
    // 预备拍要跟着节奏题自己的速度走
    const rhythmBpm = (events.find((e) => e.type === 'rhythm') as { bpm?: number } | undefined)?.bpm
    const countSpb = 60 / (rhythmBpm ?? opts.bpm ?? 100)
    for (let i = 0; i < opts.countIn; i += 1) {
      out.push({
        at: t,
        midis: [],
        duration: 0.1,
        voice: i === 0 ? 'woodblock-accent' : 'woodblock',
        velocity: 0.8,
      })
      t += countSpb
    }
  }
  events.forEach((ev, index) => {
    const beats = 'beats' in ev ? (ev.beats ?? 1) : 1
    switch (ev.type) {
      case 'note': {
        const dur = beats * spb * (opts.detach === false ? 1 : 0.92)
        out.push({
          at: t,
          midis: [noteToMidi(ev.pitch)],
          duration: dur,
          voice: VOICE_OF[ev.instrument ?? 'piano'],
          index,
        })
        t += beats * spb
        break
      }
      case 'chord':
        out.push({
          at: t,
          midis: ev.pitches.map(noteToMidi),
          duration: beats * spb,
          voice: 'piano',
          index,
        })
        t += beats * spb
        break
      case 'interval':
        if (ev.melodic) {
          const b = beats * spb
          out.push({
            at: t,
            midis: [noteToMidi(ev.pitches[0])],
            duration: b * 0.92,
            voice: 'piano',
            index,
          })
          out.push({
            at: t + b,
            midis: [noteToMidi(ev.pitches[1])],
            duration: b * 0.92,
            voice: 'piano',
            index,
          })
          t += b * 2
        } else {
          out.push({
            at: t,
            midis: ev.pitches.map(noteToMidi),
            duration: beats * spb,
            voice: 'piano',
            index,
          })
          t += beats * spb
        }
        break
      case 'scale': {
        const b = beats * spb
        ev.pitches.forEach((p, i) => {
          out.push({
            at: t + i * b,
            midis: [noteToMidi(p)],
            duration: b * 0.92,
            voice: VOICE_OF[ev.instrument ?? 'piano'],
            index,
          })
        })
        t += b * ev.pitches.length
        break
      }
      case 'rhythm': {
        const cells = parseRhythm(ev.pattern)
        const localSpb = 60 / (ev.bpm ?? opts.bpm ?? 100)
        for (const c of cells) {
          if (!c.rest) out.push({ at: t, midis: [], duration: 0.1, voice: 'woodblock', index })
          t += c.beats * localSpb
        }
        break
      }
      case 'rest':
        t += beats * spb
        break
    }
  })
  return out
}

/** 序列的总时长（秒） */
export function sequenceDuration(events: ToneEvent[]): number {
  if (!events.length) return 0
  const last = events[events.length - 1]
  return last.at + last.duration
}
