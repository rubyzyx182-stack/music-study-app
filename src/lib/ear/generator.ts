// 练耳出题：按类别与等级随机出题，做错过的项目权重更高（自适应）。

import type { MusicExample, SoundEvent } from '../../content/types'
import { example, rhythmExample } from '../../content/helpers'
import {
  CATEGORY_BY_ID,
  CHORD_ITEMS,
  INTERVAL_ITEMS,
  LEVEL_UNLOCK,
  RHYTHM_POOLS,
  type EarCategory,
} from '../../content/ear/levels'
import { chordNotes, midiToNote, noteToMidi } from '../music-theory'

export type Rng = () => number

export interface EarQuestion {
  /** 稳定的项目标识，如 interval/3/M3 */
  id: string
  category: EarCategory
  level: number
  item: string
  prompt: string
  sound: SoundEvent[]
  input: 'options' | 'piano' | 'tap' | 'self'
  options: string[]
  /** 选项本身是谱子的题（节奏、旋律） */
  optionMusic?: MusicExample[]
  answer: number
  bpm?: number
  time?: string
  pattern?: string
}

export const QUESTION_ID = (category: string, level: number, item: string) =>
  `${category}/${level}/${item}`

export interface EarStat {
  attempts: number
  correct: number
  updatedAt: number
}

export const earStatKey = QUESTION_ID

export function shuffle<T>(arr: T[], rng: Rng): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function pick<T>(arr: T[], rng: Rng): T {
  return arr[Math.floor(rng() * arr.length)]
}

function pickWeighted<T>(arr: T[], weight: (t: T) => number, rng: Rng): T {
  const ws = arr.map((t) => Math.max(0.01, weight(t)))
  const total = ws.reduce((s, w) => s + w, 0)
  let r = rng() * total
  for (let i = 0; i < arr.length; i += 1) {
    r -= ws[i]
    if (r <= 0) return arr[i]
  }
  return arr[arr.length - 1]
}

const randint = (lo: number, hi: number, rng: Rng) => lo + Math.floor(rng() * (hi - lo + 1))

/** 带正确答案的多选项：选项打乱后返回 answer 下标 */
function buildOptions(
  correct: string,
  others: string[],
  rng: Rng,
  max = 8,
): { options: string[]; answer: number } {
  let distractors = shuffle(
    others.filter((o) => o !== correct),
    rng,
  )
  if (distractors.length > max - 1) distractors = distractors.slice(0, max - 1)
  const options = shuffle([correct, ...distractors], rng)
  return { options, answer: options.indexOf(correct) }
}

const C_MAJOR_DEGREES = ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4']
const DEGREE_LABELS = ['do（1）', 're（2）', 'mi（3）', 'fa（4）', 'sol（5）', 'la（6）', 'si（7）']

function randomMelody(count: number, pool: string[], rng: Rng): string[] {
  const out: string[] = [pick(pool, rng)]
  while (out.length < count) {
    const last = noteToMidi(out[out.length - 1])
    const candidates = pool.filter(
      (n) => Math.abs(noteToMidi(n) - last) <= 5 && noteToMidi(n) !== last,
    )
    out.push(pick(candidates.length ? candidates : pool, rng))
  }
  return out
}

const MELODY_BEATS: Record<number, number[]> = {
  2: [2, 2],
  3: [2, 1, 1],
  4: [1, 1, 1, 1],
  5: [1, 1, 1, 0.5, 0.5],
}

function melodyExample(notes: string[]): MusicExample {
  const beats = MELODY_BEATS[notes.length] ?? notes.map(() => 4 / notes.length)
  return example(notes.map((n, i) => ({ pitches: [n], beats: beats[i] })))
}

/** 生成一道题 */
export function generateQuestion(
  category: EarCategory,
  level: number,
  rng: Rng = Math.random,
  weight: (item: string) => number = () => 1,
): EarQuestion {
  const def = CATEGORY_BY_ID[category]
  if (!def) throw new Error(`未知的练耳类别：${category}`)
  const lv = def.levels[level - 1]
  if (!lv) throw new Error(`${category} 没有第 ${level} 级`)

  switch (category) {
    case 'pitch': {
      const [lo, hi] = lv.gap ?? [3, 7]
      const gap = randint(lo, Math.max(lo, hi), rng)
      const higher = rng() < 0.5
      const root = randint(60, 74 - (higher ? gap : 0), rng)
      const second = root + (higher ? gap : -gap)
      const item = `差${gap}个半音`
      const options = ['第二个更高', '第二个更低']
      return {
        id: QUESTION_ID(category, level, item),
        category,
        level,
        item,
        prompt: '听一听：第二个音比第一个音高还是低？',
        sound: [
          { type: 'note', pitch: midiToNote(root), beats: 1 },
          { type: 'note', pitch: midiToNote(second), beats: 1.5 },
        ],
        input: 'options',
        options,
        answer: higher ? 0 : 1,
      }
    }
    case 'note': {
      const pool = lv.notes ?? C_MAJOR_DEGREES
      const target = pickWeighted(pool, weight, rng)
      return {
        id: QUESTION_ID(category, level, target),
        category,
        level,
        item: target,
        prompt: '听一听：在钢琴上弹出你听到的音',
        sound: [{ type: 'note', pitch: target, beats: 1.6 }],
        input: 'piano',
        options: pool,
        answer: pool.indexOf(target),
      }
    }
    case 'interval': {
      const items = lv.items ?? ['P8', 'P5', 'P4']
      const key = pickWeighted(items, weight, rng)
      const item = INTERVAL_ITEMS[key]
      const harmonic = Boolean(lv.harmonic) && rng() < 0.5
      const ascending = rng() < 0.5
      const lower = randint(55, 79 - item.semitones, rng)
      const low = midiToNote(lower)
      const high = midiToNote(lower + item.semitones)
      const { options, answer } = buildOptions(
        item.name,
        items.map((k) => INTERVAL_ITEMS[k].name),
        rng,
        6,
      )
      return {
        id: QUESTION_ID(category, level, key),
        category,
        level,
        item: key,
        prompt: harmonic ? '同时响起的两个音，是什么音程？' : '先后弹出的两个音，是什么音程？',
        sound: harmonic
          ? [{ type: 'interval', pitches: [low, high], melodic: false, beats: 2 }]
          : ascending
            ? [{ type: 'interval', pitches: [low, high], melodic: true, beats: 1.2 }]
            : [{ type: 'interval', pitches: [high, low], melodic: true, beats: 1.2 }],
        input: 'options',
        options,
        answer,
      }
    }
    case 'chord': {
      const items = lv.items ?? ['maj', 'min']
      const key = pickWeighted(items, weight, rng)
      const item = CHORD_ITEMS[key]
      const octave = item.type.endsWith('7') ? 3 : 4
      const rootLetter = pick(['C', 'D', 'E', 'F', 'G', 'A', 'B'], rng)
      const pitches = chordNotes(rootLetter, item.type, octave, item.inversion ?? 0)
      const { options, answer } = buildOptions(
        item.name,
        items.map((k) => CHORD_ITEMS[k].name),
        rng,
        6,
      )
      return {
        id: QUESTION_ID(category, level, key),
        category,
        level,
        item: key,
        prompt: '听一听：这是什么和弦？',
        sound: [{ type: 'chord', pitches, beats: 2.2 }],
        input: 'options',
        options,
        answer,
      }
    }
    case 'rhythm':
    case 'rhythm-tap': {
      const pool = RHYTHM_POOLS[lv.pool ?? '']
      if (!pool) throw new Error(`找不到节奏题库：${lv.pool}`)
      const pattern = pickWeighted(pool.patterns, weight, rng)
      const others = shuffle(
        pool.patterns.filter((p) => p !== pattern),
        rng,
      ).slice(0, 3)
      const all = category === 'rhythm' ? shuffle([pattern, ...others], rng) : [pattern]
      return {
        id: QUESTION_ID(category, level, pattern),
        category,
        level,
        item: pattern,
        prompt:
          category === 'rhythm'
            ? '先听预备拍，再听一小节节奏：你听到的是哪一个？'
            : '先听预备拍和节奏，然后跟着节拍敲出来',
        sound: [{ type: 'rhythm', pattern, bpm: pool.bpm, time: pool.time }],
        input: category === 'rhythm' ? 'options' : 'tap',
        options: all,
        optionMusic: all.map((p) => rhythmExample(p, pool.time, pool.bpm)),
        answer: all.indexOf(pattern),
        bpm: pool.bpm,
        time: pool.time,
        pattern,
      }
    }
    case 'melody': {
      const count = level + 1
      const notes = randomMelody(count, C_MAJOR_DEGREES.slice(0, level >= 2 ? 7 : 5), rng)
      const variants: string[][] = [notes]
      while (variants.length < 3) {
        const v = [...notes]
        const i = randint(0, notes.length - 1, rng)
        const alts = C_MAJOR_DEGREES.filter((n) => n !== notes[i])
        v[i] = pick(alts, rng)
        if (!variants.some((x) => x.join(' ') === v.join(' '))) variants.push(v)
      }
      const order = shuffle([0, 1, 2], rng)
      const ordered = order.map((i) => variants[i])
      const beats = count <= 2 ? 2 : 1
      return {
        id: QUESTION_ID(category, level, `${count}个音`),
        category,
        level,
        item: `${count}个音`,
        prompt: `听一段${count}个音的短旋律，选出你听到的谱子`,
        sound: [{ type: 'scale', pitches: notes, beats: beats === 2 ? 1.2 : 0.9 }],
        input: 'options',
        options: ['A', 'B', 'C'],
        optionMusic: ordered.map((ns) => melodyExample(ns)),
        answer: order.indexOf(0),
      }
    }
    case 'degree': {
      const degreeCount = level === 1 ? 5 : 7
      const indices = degreeCount === 5 ? [0, 1, 2, 4, 5] : [0, 1, 2, 3, 4, 5, 6]
      const idx = pickWeighted(indices, (i) => weight(DEGREE_LABELS[i]), rng)
      const target = C_MAJOR_DEGREES[idx]
      const { options, answer } = buildOptions(
        DEGREE_LABELS[idx],
        indices.map((i) => DEGREE_LABELS[i]),
        rng,
      )
      return {
        id: QUESTION_ID(category, level, DEGREE_LABELS[idx]),
        category,
        level,
        item: DEGREE_LABELS[idx],
        prompt: '先听 do，再听第二个音：它是 C 大调的第几级？',
        sound: [
          { type: 'note', pitch: 'C4', beats: 1 },
          { type: 'note', pitch: target, beats: 1.6 },
        ],
        input: 'options',
        options,
        answer,
      }
    }
    case 'sing': {
      const count = level === 1 ? randint(2, 3, rng) : randint(4, 5, rng)
      const notes = randomMelody(count, C_MAJOR_DEGREES.slice(0, 5), rng)
      return {
        id: QUESTION_ID(category, level, `${count}个音`),
        category,
        level,
        item: `${count}个音`,
        prompt: '听这段短句，跟着唱出来（唱名或"啦"都行），然后诚实地给自己打个分',
        sound: [{ type: 'scale', pitches: notes, beats: 0.9 }],
        input: 'self',
        options: ['唱对了', '再练练'],
        optionMusic: [melodyExample(notes)],
        answer: 0,
        pattern: undefined,
      }
    }
  }
}

// ---------- 统计与解锁 ----------

/** 某一级的累计做题数与正确数 */
export function levelStats(
  stats: Record<string, EarStat>,
  category: string,
  level: number,
): { attempts: number; correct: number } {
  let attempts = 0
  let correct = 0
  for (const [k, v] of Object.entries(stats)) {
    if (k.startsWith(`${category}/${level}/`)) {
      attempts += v.attempts
      correct += v.correct
    }
  }
  return { attempts, correct }
}

/** 某个类别的累计 */
export function categoryStats(
  stats: Record<string, EarStat>,
  category: string,
): { attempts: number; correct: number } {
  let attempts = 0
  let correct = 0
  for (const [k, v] of Object.entries(stats)) {
    if (k.startsWith(`${category}/`)) {
      attempts += v.attempts
      correct += v.correct
    }
  }
  return { attempts, correct }
}

/** 上一级累计 ≥ 20 题且正确率 ≥ 80% 才解锁下一级 */
export function levelUnlocked(
  stats: Record<string, EarStat>,
  category: string,
  level: number,
): boolean {
  if (level <= 1) return true
  const prev = levelStats(stats, category, level - 1)
  return (
    prev.attempts >= LEVEL_UNLOCK.attempts &&
    prev.attempts > 0 &&
    prev.correct / prev.attempts >= LEVEL_UNLOCK.accuracy
  )
}

export function highestUnlockedLevel(stats: Record<string, EarStat>, category: string): number {
  const def = CATEGORY_BY_ID[category]
  let best = 1
  for (const lv of def.levels)
    if (levelUnlocked(stats, category, lv.level)) best = Math.max(best, lv.level)
  return best
}

/** 进阶类别：音程听到第 3 级解锁 */
export function categoryUnlocked(stats: Record<string, EarStat>, category: string): boolean {
  const def = CATEGORY_BY_ID[category]
  if (!def?.advanced) return true
  return levelUnlocked(stats, 'interval', 3)
}

/** 自适应权重：做错多的项目更常出现 */
export function makeWeights(
  stats: Record<string, EarStat>,
  category: string,
  level: number,
): (item: string) => number {
  return (item: string) => {
    const s = stats[earStatKey(category, level, item)]
    if (!s || s.attempts === 0) return 1
    const acc = s.correct / s.attempts
    return 1 + 3 * (1 - acc) * Math.min(1, s.attempts / 8)
  }
}

export const percent = (correct: number, attempts: number): number =>
  attempts ? Math.round((correct / attempts) * 100) : 0

/** 为某个已排期的练耳项目重新出一道题（复习时用）：最多尝试 60 次，退回到该等级任意一题 */
export function questionForItem(
  category: EarCategory,
  level: number,
  item: string,
  rng: Rng = Math.random,
): EarQuestion {
  for (let i = 0; i < 60; i += 1) {
    const q = generateQuestion(category, level, rng)
    if (q.item === item) return q
  }
  return generateQuestion(category, level, rng)
}

/** 听感提示：答错时给一句"下次怎么听" */
export const EAR_HINTS: Record<string, string> = {
  // 音程
  'interval/m2': '小二度是最窄的音程，像钢琴上紧挨着的两个键，有种"擦边"的紧张感。',
  'interval/M2': '大二度就是音阶里相邻的两级（do–re），很顺、很平常。',
  'interval/m3': '小三度比大三度暗一点，像 la–do，带一点忧伤。',
  'interval/M3': '大三度明亮开朗，像 do–mi，是《欢乐颂》开头的距离。',
  'interval/P4': '纯四度空而稳，像 do–fa，有点"悬着"的感觉。',
  'interval/TT': '三全音最"不稳定"，听着有点怪、想让它解决。',
  'interval/P5': '纯五度开阔又稳定，像 do–sol，想想《小星星》里 do 到 sol 的跳跃。',
  'interval/m6': '小六度比大六度小半音，有点温柔的反转感。',
  'interval/M6': '大六度很开阔、开朗，像 do–la，第一个音往上"跳了一大步"。',
  'interval/m7': '小七度很宽但有点"没到家"，像 sol 往下到 fa。',
  'interval/M7': '大七度非常紧，差半音就到八度了，有点刺耳。',
  'interval/P8': '纯八度就像同一个音高了一层，非常融合，几乎分不出是两个音。',
  // 和弦
  'chord/maj': '大三和弦明亮、稳定，像晴天。',
  'chord/min': '小三和弦柔和、带点忧伤，像阴天。',
  'chord/dim': '减三和弦紧张不安，像悬疑片。',
  'chord/aug': '增三和弦漂浮、神秘，像踩在云端。',
  'chord/dom7': '属七和弦有股往前推的劲，听起来"想回家"。',
  'chord/maj7': '大七和弦梦幻、透亮，常见于爵士。',
  'chord/min7': '小七和弦放松、慵懒，有点慵懒的律动感。',
  'chord/maj-1st': '第一转位：最低的音是三音，听起来比原位更"轻"一点。',
  'chord/maj-2nd': '第二转位：最低的音是五音，有种悬浮感。',
  'chord/min-1st': '第一转位：最低的音是三音，听起来比原位更"轻"一点。',
  'chord/min-2nd': '第二转位：最低的音是五音，有种悬浮感。',
}

export function earHint(category: string, item: string): string {
  return EAR_HINTS[`${category}/${item}`] ?? ''
}
