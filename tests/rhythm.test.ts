import { describe, expect, it } from 'vitest'
import {
  parseRhythm,
  parseRhythmMeasures,
  rhythmBeats,
  rhythmReading,
  splitIntoMeasures,
  timeSignatureBeats,
} from '../src/lib/rhythm'

describe('节奏记号解析', () => {
  it('基本记号与拍数', () => {
    const cells = parseRhythm('q e e q q')
    expect(cells).toHaveLength(5)
    expect(rhythmBeats(cells)).toBe(4)
    expect(parseRhythm('qd e')).toEqual([
      { beats: 1.5, rest: false },
      { beats: 0.5, rest: false },
    ])
    expect(parseRhythm('q er')).toEqual([
      { beats: 1, rest: false },
      { beats: 0.5, rest: true },
    ])
    expect(rhythmBeats(parseRhythm('w'))).toBe(4)
    expect(rhythmBeats(parseRhythm('hd'))).toBe(3)
    expect(rhythmBeats(parseRhythm('e s s'))).toBe(1)
  })

  it('无法识别的记号会报错', () => {
    expect(() => parseRhythm('q x')).toThrow()
  })

  it('中文读法', () => {
    expect(rhythmReading('q e e')).toBe('四分音符 八分音符 八分音符')
    expect(rhythmReading('qdr')).toBe('附点四分休止符')
  })
})

describe('小节切分', () => {
  it('拍号换算', () => {
    expect(timeSignatureBeats('4/4').beatsPerBar).toBe(4)
    expect(timeSignatureBeats('3/4').beatsPerBar).toBe(3)
    expect(timeSignatureBeats('2/4').beatsPerBar).toBe(2)
    expect(timeSignatureBeats('6/8').beatsPerBar).toBe(3)
  })

  it('按小节切分', () => {
    const measures = parseRhythmMeasures('q e e q q | q q h', '4/4')
    expect(measures).toHaveLength(2)
    expect(measures[0]).toHaveLength(5)
    expect(measures[1].map((c) => c.beats)).toEqual([1, 1, 2])
  })

  it('不完整或跨小节会报错', () => {
    expect(() => parseRhythmMeasures('q q q', '4/4')).toThrow()
    expect(() => parseRhythmMeasures('q q q h', '4/4')).toThrow()
    expect(() => parseRhythmMeasures('q q q q q', '4/4')).toThrow()
  })

  it('三拍子与休止符', () => {
    const measures = parseRhythmMeasures('q q q | q er e q', '3/4')
    expect(measures).toHaveLength(2)
    expect(measures[1][1].rest).toBe(true)
  })

  it('splitIntoMeasures 返回小节数组', () => {
    const bars = splitIntoMeasures(parseRhythm('e e q q q'), 4)
    expect(bars).toHaveLength(1)
    expect(bars[0]).toHaveLength(5)
  })
})
