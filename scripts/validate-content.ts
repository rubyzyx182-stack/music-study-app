import type { Lesson, NotationNote, SoundEvent } from '../src/content/types'
import {
  CHORD_CN,
  chordSymbol,
  describeChord,
  intervalBetween,
  INTERVAL_NAMES_BY_SEMITONE,
  noteToMidi,
  SCALE_CN,
  scaleNotes,
  type ScaleType,
} from '../src/lib/music-theory'
import { splitIntoMeasures, timeSignatureBeats } from '../src/lib/rhythm'
import { isNote, toRhythmPattern } from '../src/content/helpers'

export interface ValidationResult {
  errors: string[]
  warnings: string[]
}

const ALLOWED_BEATS = new Set([4, 3, 2, 1.5, 1, 0.75, 0.5, 0.25])
const SCALE_TYPES: ScaleType[] = [
  'major',
  'naturalMinor',
  'harmonicMinor',
  'melodicMinor',
  'majorPentatonic',
  'minorPentatonic',
  'blues',
]
const INVERSION_TEXT: Record<number, string[]> = {
  0: ['原位'],
  1: ['第一转位', '一转'],
  2: ['第二转位', '二转'],
  3: ['第三转位', '三转'],
}

const context = (lesson: Lesson, where: string) => `${lesson.id}（${lesson.title}）· ${where}`

export function validateMusic(
  music: {
    notes: NotationNote[]
    time?: string
    key?: string
    jianpuKey?: string
    bpm?: number
  },
  report: string[],
  where: string,
): void {
  const time = music.time ?? '4/4'
  try {
    timeSignatureBeats(time)
  } catch {
    report.push(`${where}：拍号 "${time}" 无法识别`)
    return
  }
  if (music.bpm !== undefined && (music.bpm < 30 || music.bpm > 240)) {
    report.push(`${where}：bpm ${music.bpm} 超出 30–240`)
  }
  if (!music.notes.length) {
    report.push(`${where}：谱例没有音符`)
    return
  }
  let total = 0
  music.notes.forEach((n, i) => {
    if (!ALLOWED_BEATS.has(n.beats)) {
      report.push(`${where}：第 ${i + 1} 个音的时值 ${n.beats} 拍不是常用时值`)
    }
    total += n.beats
    if (n.rest) {
      if (n.pitches.length) report.push(`${where}：第 ${i + 1} 个是休止符，不应带音名`)
    } else if (!n.pitches.length) {
      report.push(`${where}：第 ${i + 1} 个音没有音名`)
    }
    n.pitches.forEach((p) => {
      if (!isNote(p)) report.push(`${where}：音名 "${p}" 无法识别`)
    })
  })
  try {
    splitIntoMeasures(
      music.notes.map((n) => ({ beats: n.beats, rest: Boolean(n.rest) })),
      timeSignatureBeats(time).beatsPerBar,
    )
  } catch (e) {
    report.push(`${where}：小节不完整（${(e as Error).message}）`)
  }
  void total
  for (const k of [music.key, music.jianpuKey]) {
    if (k !== undefined && !/^([A-G][#b]?)(\d)?(m)?$/.test(k)) {
      report.push(`${where}：调名 "${k}" 无法识别`)
    }
  }
}

export function validateSound(events: SoundEvent[], report: string[], where: string): void {
  events.forEach((ev, i) => {
    const w = `${where} · 第 ${i + 1} 个声音`
    switch (ev.type) {
      case 'note':
        if (!isNote(ev.pitch)) report.push(`${w}：音名 "${ev.pitch}" 无法识别`)
        break
      case 'chord':
      case 'scale':
        ev.pitches.forEach((p) => {
          if (!isNote(p)) report.push(`${w}：音名 "${p}" 无法识别`)
        })
        if (!ev.pitches.length) report.push(`${w}：没有音`)
        break
      case 'interval':
        if (!isNote(ev.pitches[0]) || !isNote(ev.pitches[1]))
          report.push(`${w}：音程的音名无法识别`)
        break
      case 'rhythm':
        try {
          toRhythmPattern(
            (ev.pattern.match(/\S+/g) ?? []).map((t) => ({
              pitches: [],
              beats: t.endsWith('r') ? beatsOf(t.slice(0, -1)) : beatsOf(t),
              rest: t.endsWith('r'),
            })),
          )
        } catch {
          report.push(`${w}：节奏记号 "${ev.pattern}" 无法识别`)
        }
        break
      case 'rest':
        break
    }
  })
}

const BEATS: Record<string, number> = {
  w: 4,
  h: 2,
  q: 1,
  e: 0.5,
  s: 0.25,
  hd: 3,
  qd: 1.5,
  ed: 0.75,
}
function beatsOf(token: string): number {
  const b = BEATS[token]
  if (b === undefined) throw new Error(token)
  return b
}

function checkOptions(options: string[], answer: number, report: string[], where: string): void {
  if (options.length < 2) report.push(`${where}：选项少于 2 个`)
  if (answer < 0 || answer >= options.length) report.push(`${where}：answer ${answer} 超出选项范围`)
  if (new Set(options).size !== options.length) report.push(`${where}：选项有重复`)
  options.forEach((o) => {
    if (!o.trim()) report.push(`${where}：有空选项`)
  })
}

/** 收集谱例里所有的音（按出现顺序） */
function pitchesOf(notes: NotationNote[]): string[] {
  return notes.flatMap((n) => n.pitches)
}

function checkIntervalQuiz(
  music: { notes: NotationNote[] },
  options: string[],
  answer: number,
  report: string[],
  where: string,
): void {
  const notes = music.notes.filter((n) => !n.rest)
  let low = ''
  let high = ''
  if (notes.length === 1 && notes[0].pitches.length === 2) {
    ;[low, high] = notes[0].pitches
  } else if (notes.length === 2) {
    ;[low, high] = [notes[0].pitches[0], notes[1].pitches[0]]
  } else {
    report.push(`${where}：音程题的谱例应当是两个音（先后或同时）`)
    return
  }
  const info = intervalBetween(low, high)
  const chosen = options[answer] ?? ''
  const acceptable = [info.name, info.simpleName, INTERVAL_NAMES_BY_SEMITONE[info.semitones]]
  if (info.isTritone) acceptable.push('增四度', '减五度')
  if (!acceptable.some((a) => chosen.includes(a))) {
    report.push(`${where}：正确答案应包含"${info.name}"，现在写的是"${chosen}"`)
  }
}

function checkChordQuiz(
  music: { notes: NotationNote[] },
  options: string[],
  answer: number,
  report: string[],
  where: string,
): void {
  const desc = describeChord(pitchesOf(music.notes))
  if (!desc) {
    report.push(`${where}：谱例里的音不是一个能识别的和弦（${pitchesOf(music.notes).join(' ')}）`)
    return
  }
  const chosen = options[answer] ?? ''
  const ok =
    chosen.includes(CHORD_CN[desc.type]) ||
    chosen.trim() === chordSymbol(desc.root, desc.type) ||
    chosen.trim() === `${desc.root}${CHORD_CN[desc.type]}`
  if (!ok) {
    report.push(`${where}：谱例是 ${desc.root}${CHORD_CN[desc.type]}，正确答案写的是"${chosen}"`)
  }
}

function checkInversionQuiz(
  music: { notes: NotationNote[] },
  options: string[],
  answer: number,
  report: string[],
  where: string,
): void {
  const desc = describeChord(pitchesOf(music.notes))
  if (!desc) {
    report.push(`${where}：谱例里的音不是一个能识别的和弦`)
    return
  }
  const chosen = options[answer] ?? ''
  if (!INVERSION_TEXT[desc.inversion].some((t) => chosen.includes(t))) {
    report.push(`${where}：谱例是${INVERSION_TEXT[desc.inversion][0]}，正确答案写的是"${chosen}"`)
  }
}

function checkScaleQuiz(
  music: { notes: NotationNote[] },
  options: string[],
  answer: number,
  report: string[],
  where: string,
): void {
  const seq = music.notes.filter((n) => !n.rest && n.pitches.length === 1).map((n) => n.pitches[0])
  if (seq.length < 5) {
    report.push(`${where}：音阶题的谱例至少要有 5 个音`)
    return
  }
  const first = seq[0]
  const octave = Number(first.match(/\d+$/)?.[0] ?? 4)
  const tonic = first.replace(/\d+$/, '')
  let matched: ScaleType | null = null
  for (const type of SCALE_TYPES) {
    const expected = scaleNotes(
      tonic,
      type,
      octave,
      seq.length > 5 && !SCALE_TYPES.slice(4).includes(type),
    )
    if (expected.join(' ') === seq.join(' ') || expected.slice(0, -1).join(' ') === seq.join(' ')) {
      matched = type
      break
    }
  }
  if (!matched) {
    report.push(`${where}：谱例不匹配任何标准音阶（${seq.join(' ')}）`)
    return
  }
  const chosen = options[answer] ?? ''
  const isMinorKind = matched !== 'major' && matched !== 'majorPentatonic'
  const ok =
    chosen.includes(SCALE_CN[matched]) ||
    (matched === 'major' && chosen.includes('大调')) ||
    (isMinorKind && matched !== 'blues' && matched !== 'chromatic' && chosen.includes('小调'))
  if (!ok) report.push(`${where}：谱例是 ${tonic} ${SCALE_CN[matched]}，正确答案写的是"${chosen}"`)
}

/** 校验全部课程；返回错误与提醒 */
export function validateContent(lessons: Lesson[]): ValidationResult {
  const errors: string[] = []
  const warnings: string[] = []
  const ids = new Set<string>()

  for (const lesson of lessons) {
    const at = (where: string) => context(lesson, where)
    if (ids.has(lesson.id)) errors.push(`${lesson.id}：id 重复`)
    ids.add(lesson.id)
    if (!/^w[1-8]l[1-5]$/.test(lesson.id)) errors.push(`${lesson.id}：id 应形如 w1l1`)
    else if (lesson.id !== `w${lesson.week}l${lesson.index}`) {
      errors.push(`${lesson.id}：id 与 week/index 不一致`)
    }
    if (lesson.week < 1 || lesson.week > 8) errors.push(`${lesson.id}：week 应为 1–8`)
    if (lesson.index < 1 || lesson.index > 5) errors.push(`${lesson.id}：index 应为 1–5`)
    if (!lesson.title.trim()) errors.push(`${lesson.id}：缺少标题`)
    if (!lesson.goal.trim()) errors.push(`${lesson.id}：缺少目标`)
    if (!(lesson.minutes >= 3 && lesson.minutes <= 10))
      errors.push(`${lesson.id}：minutes 应在 3–10 之间`)
    if (lesson.blocks.length < 2) errors.push(`${lesson.id}：讲解内容太少（至少 2 块）`)
    if (lesson.blocks.length > 16)
      warnings.push(`${lesson.id}：讲解内容偏多（${lesson.blocks.length} 块），可能超过 8 分钟`)

    lesson.blocks.forEach((b, i) => {
      const w = at(`第 ${i + 1} 块（${b.type}）`)
      switch (b.type) {
        case 'text':
        case 'heading':
          if (!b.body.trim()) errors.push(`${w}：内容为空`)
          break
        case 'list':
          if (!b.items.length || b.items.some((s) => !s.trim()))
            errors.push(`${w}：列表为空或有空项`)
          break
        case 'tip':
          if (!b.body.trim()) errors.push(`${w}：提示为空`)
          break
        case 'table':
          if (!b.headers.length) errors.push(`${w}：表格没有表头`)
          b.rows.forEach((r, j) => {
            if (r.length !== b.headers.length)
              errors.push(`${w}：第 ${j + 1} 行有 ${r.length} 列，表头有 ${b.headers.length} 列`)
          })
          break
        case 'notation':
          validateMusic(b.music, errors, w)
          break
        case 'keyboard':
        case 'ocarina':
          if (!b.notes.length) errors.push(`${w}：没有指定音`)
          b.notes.forEach((n) => {
            if (!isNote(n)) errors.push(`${w}：音名 "${n}" 无法识别`)
          })
          break
        case 'listen':
          if (!b.items.length) errors.push(`${w}：没有可听项`)
          b.items.forEach((it, j) => {
            if (!it.label.trim()) errors.push(`${w}：第 ${j + 1} 项没有标签`)
            validateSound(it.sound, errors, `${w} · "${it.label}"`)
          })
          break
      }
    })

    if (lesson.keypoints.length < 3 || lesson.keypoints.length > 6) {
      errors.push(`${lesson.id}：要点总结应为 3–6 条，现在是 ${lesson.keypoints.length} 条`)
    }
    lesson.keypoints.forEach((k, i) => {
      if (!k.q.trim() || !k.a.trim()) errors.push(`${lesson.id}：第 ${i + 1} 条要点缺少问题或答案`)
    })
    if (new Set(lesson.keypoints.map((k) => k.q)).size !== lesson.keypoints.length) {
      errors.push(`${lesson.id}：要点总结有重复的问题`)
    }

    if (lesson.quiz.length < 3 || lesson.quiz.length > 5) {
      errors.push(`${lesson.id}：小测应为 3–5 题，现在是 ${lesson.quiz.length} 题`)
    }
    let hasListenOrRead = false
    lesson.quiz.forEach((q, i) => {
      const w = at(`第 ${i + 1} 题（${q.type}）`)
      if (q.type !== 'play' && !q.explanation.trim()) errors.push(`${w}：缺少解析`)
      switch (q.type) {
        case 'choice':
          if (!q.prompt.trim()) errors.push(`${w}：缺少题干`)
          checkOptions(q.options, q.answer, errors, w)
          break
        case 'truefalse':
          if (!q.prompt.trim()) errors.push(`${w}：缺少题干`)
          break
        case 'read':
          hasListenOrRead = true
          if (!q.prompt.trim()) errors.push(`${w}：缺少题干`)
          checkOptions(q.options, q.answer, errors, w)
          validateMusic(q.music, errors, w)
          if (q.ask === 'interval') checkIntervalQuiz(q.music, q.options, q.answer, errors, w)
          if (q.ask === 'chord') checkChordQuiz(q.music, q.options, q.answer, errors, w)
          if (q.ask === 'inversion') checkInversionQuiz(q.music, q.options, q.answer, errors, w)
          if (q.ask === 'scale') checkScaleQuiz(q.music, q.options, q.answer, errors, w)
          break
        case 'listen':
          hasListenOrRead = true
          if (!q.prompt.trim()) errors.push(`${w}：缺少题干`)
          checkOptions(q.options, q.answer, errors, w)
          validateSound(q.sound, errors, w)
          break
        case 'play':
          if (!q.prompt.trim()) errors.push(`${w}：缺少题干`)
          if (!q.notes.length) errors.push(`${w}：没有指定要弹的音`)
          q.notes.forEach((n) => {
            if (!isNote(n)) errors.push(`${w}：音名 "${n}" 无法识别`)
          })
          break
      }
    })
    if (!hasListenOrRead) errors.push(`${lesson.id}：小测至少要有 1 道听音题或看谱题`)

    if (lesson.handsOn) {
      if (!lesson.handsOn.notes.length) errors.push(`${lesson.id}：动手任务没有指定音`)
      lesson.handsOn.notes.forEach((n) => {
        if (!isNote(n)) errors.push(`${lesson.id}：动手任务的音名 "${n}" 无法识别`)
        else if (
          lesson.handsOn?.type === 'ocarina' &&
          (noteToMidi(n) < noteToMidi('A4') || noteToMidi(n) > noteToMidi('F6'))
        ) {
          warnings.push(`${lesson.id}：动手任务的 ${n} 超出 12 孔 AC 陶笛的常见音域 A4–F6`)
        }
      })
    }
  }

  // 完整性：8 周 × 5 课
  for (let w = 1; w <= 8; w += 1) {
    for (let l = 1; l <= 5; l += 1) {
      if (!ids.has(`w${w}l${l}`)) warnings.push(`缺少课程 w${w}l${l}`)
    }
    if (!lessons.some((x) => x.week === w && x.vocalTip?.trim()))
      warnings.push(`第 ${w} 周还没有声乐小贴士`)
  }

  return { errors, warnings }
}
