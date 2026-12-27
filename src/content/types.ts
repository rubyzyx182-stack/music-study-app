// 课程内容的数据格式。所有课程、谱例、题目都是数据，界面只负责把它们画出来。
// 写课程的人只需要照这里的类型填内容；校验脚本（scripts/validate-content.ts）会检查常见错误。

import type { ScaleType } from '../lib/music-theory'
import type { RhythmCell } from '../lib/rhythm'

/** 音名：科学音高记法，如 "C4"、"F#4"、"Bb3"（中央 C = C4） */
export type Note = string

/** 记谱中的一个音或和弦；rest 为 true 时表示休止符 */
export interface NotationNote {
  /** 单音写一个；和弦写多个（同时发声） */
  pitches: Note[]
  /** 时值，以四分音符为一拍：1 四分、0.5 八分、0.25 十六分、2 二分、4 全、1.5 附点四分 */
  beats: number
  rest?: boolean
  /** 音符下方的小字，如唱名 */
  lyric?: string
}

export interface MusicExample {
  /** 谱号，默认高音谱号 */
  clef?: 'treble' | 'bass'
  /** 拍号，默认 4/4 */
  time?: string
  /** 调号（五线谱上显示的升降号），默认 C */
  key?: string
  /** 简谱用的调（首调唱名），默认与 key 相同；小调写 "Am" 这类 */
  jianpuKey?: string
  /** 播放速度（每分钟四分音符数） */
  bpm?: number
  notes: NotationNote[]
  /** 只显示节奏、不显示音高（节奏谱） */
  rhythmOnly?: boolean
  /** 是否同时显示简谱，默认显示 */
  showJianpu?: boolean
}

export type Instrument = 'piano' | 'ocarina'

/** 可播放的声音事件：课程里的"听一听"、练耳题目、陶笛参考音都用它 */
export type SoundEvent =
  | { type: 'note'; pitch: Note; beats?: number; instrument?: Instrument }
  | { type: 'chord'; pitches: Note[]; beats?: number; instrument?: Instrument }
  | { type: 'interval'; pitches: [Note, Note]; melodic: boolean; beats?: number }
  | { type: 'scale'; pitches: Note[]; beats?: number; instrument?: Instrument }
  | { type: 'rhythm'; pattern: string; time?: string; bpm?: number }
  | { type: 'rest'; beats: number }

export type Block =
  | { type: 'text'; body: string }
  | { type: 'heading'; body: string }
  | { type: 'list'; items: string[]; ordered?: boolean }
  | { type: 'notation'; title?: string; music: MusicExample }
  | { type: 'table'; headers: string[]; rows: string[][] }
  | { type: 'tip'; body: string }
  | { type: 'keyboard'; notes: Note[]; title?: string }
  | { type: 'listen'; title: string; items: { label: string; sound: SoundEvent[] }[] }
  | { type: 'ocarina'; notes: Note[]; title?: string }

export interface Keypoint {
  q: string
  a: string
}

export type QuizItem =
  | { type: 'choice'; prompt: string; options: string[]; answer: number; explanation: string }
  | { type: 'truefalse'; prompt: string; answer: boolean; explanation: string }
  | {
      type: 'read'
      music: MusicExample
      ask: 'note' | 'interval' | 'chord' | 'inversion' | 'scale' | 'rhythm' | 'count'
      prompt: string
      options: string[]
      answer: number
      explanation: string
    }
  | {
      type: 'listen'
      sound: SoundEvent[]
      prompt: string
      options: string[]
      answer: number
      explanation: string
    }
  | { type: 'play'; prompt: string; notes: Note[]; explanation: string }

export type HandsOn =
  | { type: 'piano'; notes: Note[]; label: string }
  | { type: 'ocarina'; notes: Note[]; label: string }

export interface Lesson {
  /** 如 "w1l1" */
  id: string
  /** 第几周，1–8 */
  week: number
  /** 本周第几课，1–5 */
  index: number
  title: string
  /** 预计阅读加小测的分钟数 */
  minutes: number
  /** 一句话目标 */
  goal: string
  blocks: Block[]
  /** 易错点或记忆口诀 */
  pitfalls?: string
  /** 要点总结，一问一答，3–6 条；它们会自动变成复习卡 */
  keypoints: Keypoint[]
  /** 小测，3–5 题 */
  quiz: QuizItem[]
  /** 可选的动手任务 */
  handsOn?: HandsOn
  /** 声乐小贴士（纯阅读）。每周至少一课带一条 */
  vocalTip?: string
}

export interface WeekMeta {
  week: number
  theme: string
  summary: string
}

/** 一段可按阶段递进的钢琴练习短句 */
export interface Piece {
  id: string
  title: string
  /** 1 单音、2 双音、3 短句、4 四小节短句 */
  stage: 1 | 2 | 3 | 4
  music: MusicExample
}

export type { ScaleType, RhythmCell }
