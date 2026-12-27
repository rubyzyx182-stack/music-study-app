// 乐理计算：音名 ↔ MIDI、音程、音阶、和弦、调号、简谱级数。
// 课程与练耳内容里出现的音程 / 和弦 / 音阶名称，都应由这里的函数得出或校验，避免手写出错。
// 约定：音名用科学音高记法，中央 C = C4，MIDI 60；升号写成 #，降号写成 b，例如 F#4、Bb3。

export const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'] as const
export type Letter = (typeof LETTERS)[number]
export type Accidental = -2 | -1 | 0 | 1 | 2

export interface Pitch {
  letter: Letter
  accidental: Accidental
  octave: number
}

const LETTER_PC: Record<Letter, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }
const PC_TO_NATURAL: Record<number, Letter> = {
  0: 'C',
  2: 'D',
  4: 'E',
  5: 'F',
  7: 'G',
  9: 'A',
  11: 'B',
}
const PC_TO_SHARP: Record<number, Letter> = { 1: 'C', 3: 'D', 6: 'F', 8: 'G', 10: 'A' }
const PC_TO_FLAT: Record<number, Letter> = { 1: 'D', 3: 'E', 6: 'G', 8: 'A', 10: 'B' }

export function parsePitch(name: string): Pitch {
  const m = /^([A-Ga-g])([#b♯♭]*)(-?\d)$/.exec(name.trim())
  if (!m) throw new Error(`无法识别的音名：${name}`)
  const letter = m[1].toUpperCase() as Letter
  let accidental = 0
  for (const ch of m[2] ?? '') {
    if (ch === '#' || ch === '♯') accidental += 1
    else if (ch === 'b' || ch === '♭') accidental -= 1
  }
  if (accidental < -2 || accidental > 2) throw new Error(`变音记号超出范围：${name}`)
  return { letter, accidental: accidental as Accidental, octave: Number(m[3]) }
}

export const pitchToMidi = (p: Pitch): number =>
  (p.octave + 1) * 12 + LETTER_PC[p.letter] + p.accidental
export const noteToMidi = (name: string): number => pitchToMidi(parsePitch(name))

export function midiToPitch(midi: number, preferFlat = false): Pitch {
  const octave = Math.floor(midi / 12) - 1
  const pc = ((midi % 12) + 12) % 12
  if (pc in PC_TO_NATURAL) return { letter: PC_TO_NATURAL[pc], accidental: 0, octave }
  if (preferFlat) return { letter: PC_TO_FLAT[pc], accidental: -1, octave }
  return { letter: PC_TO_SHARP[pc], accidental: 1, octave }
}

export function pitchToName(p: Pitch): string {
  const acc =
    p.accidental > 0 ? '#'.repeat(p.accidental) : p.accidental < 0 ? 'b'.repeat(-p.accidental) : ''
  return `${p.letter}${acc}${p.octave}`
}

export const midiToNote = (midi: number, preferFlat = false): string =>
  pitchToName(midiToPitch(midi, preferFlat))

/** 把 "F#4" 显示成 "F♯4"，"Bb3" 显示成 "B♭3" */
export function displayNote(name: string): string {
  return name.replace('#', '♯').replace('b', '♭')
}

export const SOLFEGE: Record<Letter, string> = {
  C: 'do',
  D: 're',
  E: 'mi',
  F: 'fa',
  G: 'sol',
  A: 'la',
  B: 'si',
}

/** 固定调唱名：C 永远是 do */
export function solfegeOf(name: string): string {
  return SOLFEGE[parsePitch(name).letter]
}

/** 简谱数字（1=C 的固定唱名法），白键返回 1–7，黑键返回 null */
export function jianpuDigitOf(name: string): number | null {
  const i = LETTERS.indexOf(parsePitch(name).letter)
  return i >= 0 ? i + 1 : null
}

export const midiToFreq = (midi: number, a4 = 440): number => a4 * Math.pow(2, (midi - 69) / 12)

/** 按纯律的"度数 + 半音数"移动一个带拼写的音 */
export function transposePitch(p: Pitch, letterSteps: number, semitones: number): Pitch {
  const from = LETTERS.indexOf(p.letter)
  const total = from + letterSteps
  const octaveShift = Math.floor(total / 7)
  const toLetter = LETTERS[((total % 7) + 7) % 7]
  const naturalTarget = (p.octave + octaveShift + 1) * 12 + LETTER_PC[toLetter]
  const accidental = pitchToMidi(p) + semitones - naturalTarget
  return { letter: toLetter, accidental: accidental as Accidental, octave: p.octave + octaveShift }
}

export const transposeNote = (name: string, letterSteps: number, semitones: number): string =>
  pitchToName(transposePitch(parsePitch(name), letterSteps, semitones))

// ---------- 音程 ----------

type SimpleSpec =
  { kind: 'perfect'; size: number } | { kind: 'major'; major: number; minor: number }
const SIMPLE: Record<number, SimpleSpec> = {
  1: { kind: 'perfect', size: 0 },
  2: { kind: 'major', major: 2, minor: 1 },
  3: { kind: 'major', major: 4, minor: 3 },
  4: { kind: 'perfect', size: 5 },
  5: { kind: 'perfect', size: 7 },
  6: { kind: 'major', major: 9, minor: 8 },
  7: { kind: 'major', major: 11, minor: 10 },
  8: { kind: 'perfect', size: 12 },
}
const DEGREE_CN = [
  '一度',
  '二度',
  '三度',
  '四度',
  '五度',
  '六度',
  '七度',
  '八度',
  '九度',
  '十度',
  '十一度',
  '十二度',
  '十三度',
  '十四度',
  '十五度',
]

function qualityCN(spec: SimpleSpec, semis: number): string {
  if (spec.kind === 'perfect') {
    const d = semis - spec.size
    return d === 0 ? '纯' : d === 1 ? '增' : d === 2 ? '倍增' : d === -1 ? '减' : '倍减'
  }
  if (semis === spec.major) return '大'
  if (semis === spec.minor) return '小'
  if (semis > spec.major) return semis - spec.major === 1 ? '增' : '倍增'
  return spec.minor - semis === 1 ? '减' : '倍减'
}

export const INTERVAL_NAMES_BY_SEMITONE = [
  '纯一度',
  '小二度',
  '大二度',
  '小三度',
  '大三度',
  '纯四度',
  '三全音',
  '纯五度',
  '小六度',
  '大六度',
  '小七度',
  '大七度',
  '纯八度',
] as const

export interface IntervalInfo {
  degree: number
  semitones: number
  /** 完整名称，如"纯五度""增四度" */
  name: string
  /** 不带八数的名称，如"纯五度" */
  simpleName: string
  isTritone: boolean
  direction: 'up' | 'down'
}

/** 两个带拼写音之间的音程。低音在前；若 to 低于 from，direction 为 down。 */
export function intervalBetween(from: string, to: string): IntervalInfo {
  const a = parsePitch(from)
  const b = parsePitch(to)
  const diatonic = (p: Pitch) => p.octave * 7 + LETTERS.indexOf(p.letter)
  // 按音名的"字母位置"排高低（同位置再看实际音高），这样等音（如 F♯ 与 G♭）也能得到合理的度数
  const [low, high] =
    diatonic(a) < diatonic(b) || (diatonic(a) === diatonic(b) && pitchToMidi(a) <= pitchToMidi(b))
      ? [a, b]
      : [b, a]
  const steps = diatonic(high) - diatonic(low)
  const degree = steps + 1
  const semitones = pitchToMidi(high) - pitchToMidi(low) || 0
  const simpleDegree = (steps % 7) + 1
  const simpleSemis = ((semitones % 12) + 12) % 12
  const quality = qualityCN(SIMPLE[simpleDegree], simpleSemis)
  const simpleName = `${quality}${DEGREE_CN[simpleDegree - 1]}`
  return {
    degree,
    semitones,
    name: `${quality}${DEGREE_CN[degree - 1]}`,
    simpleName,
    isTritone: simpleSemis === 6,
    direction: pitchToMidi(b) < pitchToMidi(a) ? 'down' : 'up',
  }
}

export const semitoneDistance = (a: string, b: string): number =>
  Math.abs(noteToMidi(b) - noteToMidi(a))

export function consonanceOf(semitones: number): '完全协和' | '不完全协和' | '不协和' {
  const s = ((semitones % 12) + 12) % 12
  if ([0, 7, 5].includes(s)) return '完全协和'
  if ([3, 4, 8, 9].includes(s)) return '不完全协和'
  return '不协和'
}

// ---------- 音阶 ----------

export type ScaleType =
  | 'major'
  | 'naturalMinor'
  | 'harmonicMinor'
  | 'melodicMinor'
  | 'majorPentatonic'
  | 'minorPentatonic'
  | 'blues'
  | 'chromatic'

const SCALE_PATTERNS: Record<ScaleType, { semis: number[]; letters: number[] }> = {
  major: { semis: [0, 2, 4, 5, 7, 9, 11], letters: [0, 1, 2, 3, 4, 5, 6] },
  naturalMinor: { semis: [0, 2, 3, 5, 7, 8, 10], letters: [0, 1, 2, 3, 4, 5, 6] },
  harmonicMinor: { semis: [0, 2, 3, 5, 7, 8, 11], letters: [0, 1, 2, 3, 4, 5, 6] },
  melodicMinor: { semis: [0, 2, 3, 5, 7, 9, 11], letters: [0, 1, 2, 3, 4, 5, 6] },
  majorPentatonic: { semis: [0, 2, 4, 7, 9], letters: [0, 1, 2, 4, 5] },
  minorPentatonic: { semis: [0, 3, 5, 7, 10], letters: [0, 2, 3, 4, 6] },
  blues: { semis: [0, 3, 5, 6, 7, 10], letters: [0, 2, 3, 3, 4, 6] },
  chromatic: {
    semis: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
    letters: [0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6],
  },
}

export const SCALE_CN: Record<ScaleType, string> = {
  major: '大调音阶',
  naturalMinor: '自然小调音阶',
  harmonicMinor: '和声小调音阶',
  melodicMinor: '旋律小调音阶',
  majorPentatonic: '大调五声音阶',
  minorPentatonic: '小调五声音阶',
  blues: '布鲁斯音阶',
  chromatic: '半音阶',
}

/** 生成带正确拼写（升降号）的音阶。tonic 可写 "C" 或 "C4"；withOctave 为 true 时在末尾补上高八度主音。 */
export function scaleNotes(
  tonic: string,
  type: ScaleType,
  octave = 4,
  withOctave = true,
): string[] {
  const root = /\d$/.test(tonic) ? parsePitch(tonic) : { ...parsePitch(`${tonic}4`), octave }
  const pattern = SCALE_PATTERNS[type]
  const notes = pattern.semis.map((s, i) =>
    pitchToName(transposePitch(root, pattern.letters[i], s)),
  )
  if (withOctave) notes.push(pitchToName(transposePitch(root, 7, 12)))
  return notes
}

/** 大调音阶的全音 / 半音结构，用于讲解 */
export const MAJOR_SCALE_STEPS = ['全', '全', '半', '全', '全', '全', '半'] as const

// ---------- 和弦 ----------

export type ChordType =
  'maj' | 'min' | 'dim' | 'aug' | 'dom7' | 'maj7' | 'min7' | 'm7b5' | 'dim7' | 'mMaj7'

const CHORD_INTERVALS: Record<ChordType, number[]> = {
  maj: [0, 4, 7],
  min: [0, 3, 7],
  dim: [0, 3, 6],
  aug: [0, 4, 8],
  dom7: [0, 4, 7, 10],
  maj7: [0, 4, 7, 11],
  min7: [0, 3, 7, 10],
  m7b5: [0, 3, 6, 10],
  dim7: [0, 3, 6, 9],
  mMaj7: [0, 3, 7, 11],
}

export const CHORD_CN: Record<ChordType, string> = {
  maj: '大三和弦',
  min: '小三和弦',
  dim: '减三和弦',
  aug: '增三和弦',
  dom7: '属七和弦',
  maj7: '大七和弦',
  min7: '小七和弦',
  m7b5: '半减七和弦',
  dim7: '减七和弦',
  mMaj7: '小大七和弦',
}

export const CHORD_SYMBOL: Record<ChordType, string> = {
  maj: '',
  min: 'm',
  dim: 'dim',
  aug: 'aug',
  dom7: '7',
  maj7: 'maj7',
  min7: 'm7',
  m7b5: 'm7♭5',
  dim7: 'dim7',
  mMaj7: 'm(maj7)',
}

/** 按三度叠置生成和弦音（带正确拼写）；inversion 为转位次数 */
export function chordNotes(root: string, type: ChordType, octave = 4, inversion = 0): string[] {
  const rootPitch = /\d$/.test(root) ? parsePitch(root) : { ...parsePitch(`${root}4`), octave }
  const intervals = CHORD_INTERVALS[type]
  const notes = intervals.map((s, i) => pitchToName(transposePitch(rootPitch, i * 2, s)))
  return invertChord(notes, inversion)
}

/** 转位：把最低的 n 个音移高八度 */
export function invertChord(notes: string[], inversion: number): string[] {
  const result = [...notes]
  for (let i = 0; i < inversion; i += 1) {
    const lowest = result.shift()
    if (!lowest) break
    const p = parsePitch(lowest)
    result.push(pitchToName({ ...p, octave: p.octave + 1 }))
  }
  return result
}

export const chordName = (root: string, type: ChordType): string => `${root}${CHORD_CN[type]}`
export const chordSymbol = (root: string, type: ChordType): string => `${root}${CHORD_SYMBOL[type]}`

export interface ChordDescription {
  root: string
  type: ChordType
  inversion: number
  name: string
}

/** 识别一组音是什么和弦（含转位）；识别不了返回 null */
export function describeChord(notes: string[]): ChordDescription | null {
  if (notes.length < 3) return null
  const sorted = [...notes].sort((a, b) => noteToMidi(a) - noteToMidi(b))
  const size = sorted.length
  for (const type of Object.keys(CHORD_INTERVALS) as ChordType[]) {
    const intervals = CHORD_INTERVALS[type]
    if (intervals.length !== size) continue
    // 第 k 转位时，原位根音在已排序数组里的下标是 (size - k) % size
    for (let inversion = 0; inversion < size; inversion += 1) {
      const rootIndex = (size - inversion) % size
      const ordered = Array.from({ length: size }, (_, j) => {
        const idx = (rootIndex + j) % size
        const n = sorted[idx]
        return idx < rootIndex ? transposeNote(n, 7, 12) : n
      })
      const ok = ordered.every((n, i) => noteToMidi(n) - noteToMidi(ordered[0]) === intervals[i])
      if (ok) {
        const rootName = ordered[0].replace(/\d+$/, '')
        return { root: rootName, type, inversion, name: chordName(rootName, type) }
      }
    }
  }
  return null
}

/** 大调里第 degree 级（1–7）上的三和弦 */
const DEGREE_QUALITIES: ChordType[] = ['maj', 'min', 'min', 'maj', 'maj', 'min', 'dim']
export const DEGREE_NUMERALS = ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°'] as const
export const DEGREE_FUNCTION_CN: Record<number, string> = {
  1: '主功能',
  4: '下属功能',
  5: '属功能',
}

export function degreeChord(
  key: string,
  degree: number,
): { root: string; type: ChordType; numeral: string } {
  const notes = scaleNotes(key, 'major', 4, false)
  const root = notes[degree - 1]
  const type = DEGREE_QUALITIES[degree - 1]
  return { root: root.replace(/\d+$/, ''), type, numeral: DEGREE_NUMERALS[degree - 1] }
}

// ---------- 调号与五度圈 ----------

export const SHARP_ORDER = ['F', 'C', 'G', 'D', 'A', 'E', 'B'] as const
export const FLAT_ORDER = ['B', 'E', 'A', 'D', 'G', 'C', 'F'] as const

const MAJOR_KEY_SIGNATURE: Record<string, number> = {
  C: 0,
  G: 1,
  D: 2,
  A: 3,
  E: 4,
  B: 5,
  'F#': 6,
  'C#': 7,
  F: -1,
  Bb: -2,
  Eb: -3,
  Ab: -4,
  Db: -5,
  Gb: -6,
  Cb: -7,
}

export interface KeySignature {
  type: 'sharp' | 'flat' | 'none'
  count: number
  /** 需要升降的音名 */
  notes: string[]
}

/** 调号的升降号。大调直接查表；小调（结尾带 m，如 Am、Em）按它的关系大调算，a 小调和 C 大调一样没有升降号 */
export function keySignature(key: string): KeySignature {
  const m = /^([A-G][#b]?)(?:\d)?(m)?$/.exec(key.trim())
  const major = m ? (m[2] ? relativeMajor(m[1] + 'm') : m[1]) : ''
  const n = MAJOR_KEY_SIGNATURE[major]
  if (n === undefined) throw new Error(`不支持的调：${key}`)
  if (n === 0) return { type: 'none', count: 0, notes: [] }
  if (n > 0) return { type: 'sharp', count: n, notes: SHARP_ORDER.slice(0, n) }
  return { type: 'flat', count: -n, notes: FLAT_ORDER.slice(0, -n) }
}

export const CIRCLE_OF_FIFTHS = [
  'C',
  'G',
  'D',
  'A',
  'E',
  'B',
  'F#',
  'Db',
  'Ab',
  'Eb',
  'Bb',
  'F',
] as const
export const CIRCLE_OF_FIFTHS_MINOR = [
  'Am',
  'Em',
  'Bm',
  'F#m',
  'C#m',
  'G#m',
  'D#m',
  'Bbm',
  'Fm',
  'Cm',
  'Gm',
  'Dm',
] as const

export function relativeMinor(key: string): string {
  const i = CIRCLE_OF_FIFTHS.indexOf(key as (typeof CIRCLE_OF_FIFTHS)[number])
  return i >= 0 ? CIRCLE_OF_FIFTHS_MINOR[i] : ''
}
export function relativeMajor(minorKey: string): string {
  const i = CIRCLE_OF_FIFTHS_MINOR.indexOf(minorKey as (typeof CIRCLE_OF_FIFTHS_MINOR)[number])
  return i >= 0 ? CIRCLE_OF_FIFTHS[i] : ''
}

// ---------- 简谱（首调） ----------

export interface JianpuDegree {
  degree: number
  /** 相对调内自然音的升降：-1 降号，0 无，+1 升号 */
  accidental: number
  /** 相对调主音所在八度的偏移，用于画高音点 / 低音点 */
  octaveOffset: number
}

/** 求一个音在某个调里的简谱级数。key 可写 "C"、"G"、"F" 或小调 "Am"；可带八度，如 "A3m"，默认主音在第 4 八度 */
export function jianpuDegree(note: string, key: string): JianpuDegree {
  const m = /^([A-G][#b]?)(\d)?(m)?$/.exec(key.trim())
  if (!m) throw new Error(`无法识别的调：${key}`)
  const isMinor = Boolean(m[3])
  const tonic = parsePitch(`${m[1]}${m[2] ?? '4'}`)
  const n = parsePitch(note)
  const steps =
    n.octave * 7 + LETTERS.indexOf(n.letter) - (tonic.octave * 7 + LETTERS.indexOf(tonic.letter))
  const degree = ((steps % 7) + 7) % 7
  const octaveOffset = Math.floor(steps / 7)
  const pattern = isMinor ? SCALE_PATTERNS.naturalMinor.semis : SCALE_PATTERNS.major.semis
  const diff = (((noteToMidi(note) - noteToMidi(pitchToName(tonic))) % 12) + 12) % 12
  let accidental = (diff - pattern[degree] + 12) % 12
  if (accidental > 6) accidental -= 12
  return { degree: degree + 1, accidental, octaveOffset }
}

// ---------- 钢琴键盘辅助 ----------

export function isBlackKey(name: string): boolean {
  return parsePitch(name).accidental !== 0
}

/** 右手 C 大调音阶的简易建议指法（仅白键；黑键无建议） */
export function suggestedFinger(name: string): number | null {
  const p = parsePitch(name)
  if (p.accidental !== 0) return null
  const fingers: Record<Letter, number> = { C: 1, D: 2, E: 3, F: 1, G: 2, A: 3, B: 4 }
  return fingers[p.letter]
}
