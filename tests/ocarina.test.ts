// 陶笛指法数据的结构性检查：数据来自公开指法表（见 src/content/ocarina/sources.md），
// 这里确认它们在音域、孔位和顺指顺序上自洽。

import { describe, expect, it } from 'vitest'
import { OCARINA_AC } from '../src/content/ocarina/fingerings'
import { HOLE_LABELS, type HoleId } from '../src/content/ocarina/types'
import { noteToMidi } from '../src/lib/music-theory'

const f = OCARINA_AC.fingerings
const by = (n: string) => f.find((x) => x.note === n)!
const closed = (n: string) =>
  (Object.keys(by(n).holes) as HoleId[]).filter((h) => by(n).holes[h] === 'closed')

describe('12 孔 AC 陶笛指法数据', () => {
  it('覆盖 A4–F6 的全部 21 个半音，按音高排序', () => {
    const midis = f.map((x) => noteToMidi(x.note))
    expect(midis).toHaveLength(21)
    expect(midis[0]).toBe(noteToMidi('A4'))
    expect(midis[20]).toBe(noteToMidi('F6'))
    for (let i = 1; i < midis.length; i += 1) expect(midis[i] - midis[i - 1]).toBe(1)
    expect(noteToMidi(OCARINA_AC.rangeLow)).toBe(noteToMidi('A4'))
    expect(noteToMidi(OCARINA_AC.rangeHigh)).toBe(noteToMidi('F6'))
  })

  it('每个音都写全了 12 个孔，状态只有 closed / open / half', () => {
    for (const x of f) {
      expect(Object.keys(x.holes).sort()).toEqual(Object.keys(HOLE_LABELS).sort())
      for (const v of Object.values(x.holes)) expect(['closed', 'open', 'half']).toContain(v)
      expect(x.sources.length).toBeGreaterThan(0)
      expect(['verified', 'needs-check']).toContain(x.status)
    }
  })

  it('do（C5）：10 个主孔全按，两个副孔打开', () => {
    expect(closed('C5').sort()).toEqual(
      [
        'L-thumb',
        'L-index',
        'L-middle',
        'L-ring',
        'L-pinky',
        'R-thumb',
        'R-index',
        'R-middle',
        'R-ring',
        'R-pinky',
      ].sort(),
    )
  })

  it('只有最低的三个音和低音区的两个升号用到副孔', () => {
    const users = f
      .filter((x) => x.holes['L-sub'] === 'closed' || x.holes['R-sub'] === 'closed')
      .map((x) => x.note)
    expect(users).toEqual(['A4', 'Bb4', 'B4', 'C#5', 'D#5'])
    expect(by('A4').holes['L-sub']).toBe('closed')
    expect(by('A4').holes['R-sub']).toBe('closed')
    expect(by('Bb4').holes['L-sub']).toBe('closed')
    expect(by('Bb4').holes['R-sub']).toBe('open')
    expect(by('B4').holes['L-sub']).toBe('open')
    expect(by('B4').holes['R-sub']).toBe('closed')
  })

  it('C 大调音阶从 do 往上，每高一个自然音只多放开一个主孔，顺序固定', () => {
    const order: HoleId[] = [
      'R-pinky',
      'R-ring',
      'R-middle',
      'R-index',
      'L-ring',
      'L-middle',
      'L-index',
      'L-thumb',
      'R-thumb',
      'L-pinky',
    ]
    const scale = ['C5', 'D5', 'E5', 'F5', 'G5', 'A5', 'B5', 'C6', 'D6', 'E6', 'F6']
    let prev = new Set(closed('C5'))
    for (let i = 1; i < scale.length; i += 1) {
      const now = new Set(closed(scale[i]))
      const diff = [...prev].filter((h) => !now.has(h))
      expect(diff).toEqual([order[i - 1]])
      expect([...now].every((h) => prev.has(h))).toBe(true)
      prev = now
    }
    expect(prev.size).toBe(0)
  })

  it('资料有分歧的音标为需要核对，其余为已核对', () => {
    const check = f.filter((x) => x.status === 'needs-check').map((x) => x.note)
    expect(check).toEqual(['D#5', 'D#6'])
    for (const x of f) {
      if (x.status === 'needs-check') expect(x.noteText).toBeTruthy()
    }
  })

  it('气息由低到高逐渐加强，且都不需要超吹', () => {
    const rank = { light: 0, normal: 1, strong: 2 } as const
    for (let i = 1; i < f.length; i += 1)
      expect(rank[f[i].breath]).toBeGreaterThanOrEqual(rank[f[i - 1].breath])
    expect(f.every((x) => x.overblow === false)).toBe(true)
  })
})
