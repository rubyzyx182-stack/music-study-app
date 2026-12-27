// 把谱例数据转成 ABC 记谱文本，再交给开源库 abcjs 画成五线谱。
// ABC 用空格来断开符杠（连音线）：同一拍内的八分音符写在一起就会自动连成一组。

import type { MusicExample } from '../../content/types'
import { keySignature, parsePitch, type Pitch } from '../music-theory'
import { timeSignatureBeats } from '../rhythm'

export function durationSuffix(beats: number): string {
  switch (beats) {
    case 1:
      return ''
    case 0.5:
      return '/'
    case 0.25:
      return '//'
    case 2:
      return '2'
    case 4:
      return '4'
    case 1.5:
      return '3/2'
    case 3:
      return '3'
    case 0.75:
      return '3/4'
    default:
      throw new Error(`不支持的时值：${beats} 拍`)
  }
}

/** 音名 → ABC 的音高写法：大写 C–B 是第 4 八度，高一个八度改小写，再高加撇号；低一个八度加逗号 */
function abcLetter(p: Pitch): string {
  if (p.octave >= 5) return p.letter.toLowerCase() + "'".repeat(p.octave - 5)
  return p.letter + ','.repeat(4 - p.octave)
}

function accidentalSymbol(alteration: number): string {
  if (alteration > 0) return '^'.repeat(alteration)
  if (alteration < 0) return '_'.repeat(-alteration)
  return '='
}

/** 调号里各个字母的升降：升号调 F C G D A E B，降号调 B E A D G C F；小调按关系大调算（Em 和 G 大调一样只有一个 F#） */
function keyAlterations(key: string): Record<string, number> {
  const map: Record<string, number> = {}
  const ks = keySignature(key)
  for (const n of ks.notes) map[n] = ks.type === 'sharp' ? 1 : -1
  return map
}

/** 调名转 ABC 的 K: 写法（直接使用调名，如 C、G、F、Bb、Am；abcjs 认识小调写法） */
export function abcKey(key: string): string {
  return key
}

export function musicToABC(music: MusicExample): string {
  const time = music.time ?? '4/4'
  const key = music.key ?? 'C'
  const bpm = music.bpm ?? 100
  const { beatsPerBar } = timeSignatureBeats(time)
  const header = [
    'X:1',
    `M:${time}`,
    'L:1/4',
    `Q:1/4=${bpm}`,
    `K:${abcKey(key)}`,
    '%%stretchlast true',
  ]

  const body: string[] = []
  let pos = 0
  let prevWasLongOrRest = true
  let lastHadSpace = true
  let measureAlter: Record<string, number> = { ...keyAlterations(key) }

  for (const note of music.notes) {
    const beats = note.beats
    const atBeatStart = Math.abs(pos - Math.round(pos)) < 1e-9
    const needSpace =
      pos > 0 && (atBeatStart || prevWasLongOrRest || beats >= 1 || Boolean(note.rest))
    if (needSpace && !lastHadSpace) {
      body.push(' ')
      lastHadSpace = true
    }
    if (note.rest) {
      body.push(`z${durationSuffix(beats)}`)
    } else {
      const tokens = note.pitches.map((name) => {
        const p = parsePitch(name)
        const current = measureAlter[p.letter] ?? 0
        let sym = ''
        if (p.accidental !== current) {
          sym = accidentalSymbol(p.accidental)
          measureAlter[p.letter] = p.accidental
        }
        return `${sym}${abcLetter(p)}`
      })
      const suffix = durationSuffix(beats)
      body.push(note.pitches.length > 1 ? `[${tokens.join('')}]${suffix}` : `${tokens[0]}${suffix}`)
    }
    lastHadSpace = false
    prevWasLongOrRest = beats >= 1 || Boolean(note.rest)
    pos += beats
    if (pos >= beatsPerBar - 1e-9) {
      body.push(' | ')
      pos = 0
      lastHadSpace = true
      prevWasLongOrRest = true
      measureAlter = { ...keyAlterations(key) }
    }
  }
  // 收尾：完整小节用终止线，否则保持开放（校验器会拦住不完整的谱例）
  let text = body.join('').trimEnd()
  if (text.endsWith(' |')) text = `${text.slice(0, -2)} |]`
  const lyrics = lyricLine(music)
  return [...header, text, lyrics].filter(Boolean).join('\n')
}

/** 每个音都带小字且没有休止、和弦时，输出一行歌词（显示在音符下方） */
function lyricLine(music: MusicExample): string {
  if (!music.notes.every((n) => !n.rest && n.pitches.length === 1 && n.lyric)) return ''
  return `w: ${music.notes.map((n) => n.lyric).join(' ')}`
}
