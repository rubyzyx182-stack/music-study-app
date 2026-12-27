import { describe, expect, it } from 'vitest'
import { LESSONS } from '../src/content/curriculum'
import { validateContent } from '../scripts/validate-content'
import { example, timed, toRhythmPattern } from '../src/content/helpers'

describe('课程内容校验', () => {
  const result = validateContent(LESSONS)

  it('没有错误', () => {
    if (result.errors.length) console.error(result.errors.join('\n'))
    expect(result.errors).toEqual([])
  })

  it('8 周共 40 节课齐全（内容尚未写完时可用 CONTENT_ALLOW_PARTIAL=1 跳过）', () => {
    if (process.env.CONTENT_ALLOW_PARTIAL) return
    if (result.warnings.length) console.warn(result.warnings.join('\n'))
    expect(LESSONS).toHaveLength(40)
    expect(result.warnings).toEqual([])
  })

  it('每课 id 唯一且顺序正确', () => {
    const ids = LESSONS.map((l) => l.id)
    expect(new Set(ids).size).toBe(ids.length)
    const sorted = [...LESSONS]
      .sort((a, b) => a.week - b.week || a.index - b.index)
      .map((l) => l.id)
    expect(ids).toEqual(sorted)
  })
})

describe('内容积木', () => {
  it('带时值的简写能解析和弦与休止', () => {
    const notes = timed('C4+E4+G4:2 r:0.5 D4:0.5 F4')
    expect(notes[0].pitches).toEqual(['C4', 'E4', 'G4'])
    expect(notes[0].beats).toBe(2)
    expect(notes[1].rest).toBe(true)
    expect(notes[2].beats).toBe(0.5)
    expect(notes[3].beats).toBe(1)
  })

  it('记谱音符能转回节奏记号', () => {
    expect(toRhythmPattern(example(timed('C4:1.5 C4:0.5 r:1 C4:1')).notes)).toBe('qd e qr q')
  })

  it('校验器能发现错误的音程答案', () => {
    const lesson = {
      id: 'w9l1',
      week: 9,
      index: 1,
      title: '测试',
      minutes: 5,
      goal: '测试',
      blocks: [
        { type: 'text' as const, body: 'a' },
        { type: 'text' as const, body: 'b' },
      ],
      keypoints: [
        { q: '1', a: '1' },
        { q: '2', a: '2' },
        { q: '3', a: '3' },
      ],
      quiz: [
        {
          type: 'read' as const,
          music: example(timed('C4 G4')),
          ask: 'interval' as const,
          prompt: '这是什么音程？',
          options: ['纯五度', '纯四度'],
          answer: 1,
          explanation: '测试',
        },
      ],
    }
    const r = validateContent([lesson as unknown as (typeof LESSONS)[number]])
    expect(r.errors.some((e) => e.includes('纯五度'))).toBe(true)
  })
})
