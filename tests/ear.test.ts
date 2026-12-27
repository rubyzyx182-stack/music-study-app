import { describe, expect, it } from 'vitest'
import { EAR_CATEGORIES, RHYTHM_POOLS } from '../src/content/ear/levels'
import {
  categoryStats,
  categoryUnlocked,
  generateQuestion,
  levelStats,
  levelUnlocked,
  makeWeights,
  shuffle,
  type Rng,
} from '../src/lib/ear/generator'
import { validateSound } from '../scripts/validate-content'
import { splitIntoMeasures, parseRhythm, timeSignatureBeats } from '../src/lib/rhythm'
import { toRhythmPattern } from '../src/content/helpers'

/** 可复现的伪随机数 */
function seeded(seed: number): Rng {
  let s = seed
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296
    return s / 4294967296
  }
}

describe('练耳出题', () => {
  for (const cat of EAR_CATEGORIES) {
    for (const lv of cat.levels) {
      it(`${cat.name} 第 ${lv.level} 级：题目合法`, () => {
        const rng = seeded(42 + lv.level)
        for (let i = 0; i < 30; i += 1) {
          const q = generateQuestion(cat.id, lv.level, rng)
          const errors: string[] = []
          validateSound(q.sound, errors, q.id)
          expect(errors, errors.join('\n')).toEqual([])
          expect(q.options.length).toBeGreaterThanOrEqual(
            q.input === 'self' || q.input === 'piano' || q.input === 'tap' ? 1 : 2,
          )
          expect(new Set(q.options).size).toBe(q.options.length)
          expect(q.answer).toBeGreaterThanOrEqual(0)
          expect(q.answer).toBeLessThan(q.options.length)
          expect(q.id).toBe(`${cat.id}/${lv.level}/${q.item}`)
          if (q.optionMusic) {
            expect(q.optionMusic).toHaveLength(q.input === 'self' ? 1 : q.options.length)
            for (const m of q.optionMusic) {
              expect(() =>
                splitIntoMeasures(
                  parseRhythm(toRhythmPattern(m.notes)),
                  timeSignatureBeats(m.time ?? '4/4').beatsPerBar,
                ),
              ).not.toThrow()
            }
          }
          if (q.pattern) {
            const cells = parseRhythm(q.pattern)
            expect(cells.reduce((s, c) => s + c.beats, 0)).toBeCloseTo(
              timeSignatureBeats(q.time!).beatsPerBar,
            )
          }
          if (cat.id === 'interval' || cat.id === 'chord') {
            expect(q.options[q.answer]).toBeTruthy()
            expect(q.options.length).toBeLessThanOrEqual(6)
          }
        }
      })
    }
  }

  it('音程题：和声音程两个音同时，旋律音程先后', () => {
    const rng = seeded(7)
    let sawHarmonic = false
    let sawMelodic = false
    for (let i = 0; i < 60; i += 1) {
      const q = generateQuestion('interval', 3, rng)
      if (q.sound[0].type === 'interval') {
        sawHarmonic = !q.sound[0].melodic || sawHarmonic
        sawMelodic = q.sound[0].melodic || sawMelodic
      }
    }
    expect(sawHarmonic).toBe(true)
    expect(sawMelodic).toBe(true)
  })

  it('节奏听辨：四个选项各不相同，正确选项与题目节奏一致', () => {
    const rng = seeded(3)
    for (let i = 0; i < 20; i += 1) {
      const q = generateQuestion('rhythm', 1, rng)
      expect(q.options).toHaveLength(4)
      expect(q.options[q.answer]).toBe(q.pattern)
    }
  })

  it('旋律听写：三个选项的谱子互不相同，正确选项就是播放的音', () => {
    const rng = seeded(11)
    for (let i = 0; i < 20; i += 1) {
      const q = generateQuestion('melody', 3, rng)
      const correct = q.optionMusic![q.answer].notes.map((n) => n.pitches[0])
      expect(correct).toEqual((q.sound[0] as { pitches: string[] }).pitches)
      const sigs = q.optionMusic!.map((m) => m.notes.map((n) => n.pitches.join('+')).join(' '))
      expect(new Set(sigs).size).toBe(3)
    }
  })
})

describe('自适应与解锁', () => {
  const stats = {
    'interval/1/M3': { attempts: 10, correct: 8, updatedAt: 1 },
    'interval/1/P5': { attempts: 10, correct: 10, updatedAt: 1 },
    'interval/1/P8': { attempts: 10, correct: 9, updatedAt: 1 },
  }

  it('做错多的项目权重更高', () => {
    const w = makeWeights(stats, 'interval', 1)
    expect(w('M3')).toBeGreaterThan(w('P5'))
    expect(w('P5')).toBe(1)
    expect(w('m3')).toBe(1)
  })

  it('统计按等级与类别汇总', () => {
    expect(levelStats(stats, 'interval', 1)).toEqual({ attempts: 30, correct: 27 })
    expect(levelStats(stats, 'interval', 2)).toEqual({ attempts: 0, correct: 0 })
    expect(categoryStats(stats, 'interval')).toEqual({ attempts: 30, correct: 27 })
  })

  it('上一级 20 题且 80% 正确才解锁下一级', () => {
    expect(levelUnlocked(stats, 'interval', 1)).toBe(true)
    expect(levelUnlocked(stats, 'interval', 2)).toBe(true)
    expect(levelUnlocked(stats, 'interval', 3)).toBe(false)
    const weak = { 'interval/1/M3': { attempts: 25, correct: 18, updatedAt: 1 } }
    expect(levelUnlocked(weak, 'interval', 2)).toBe(false)
  })

  it('进阶类别要等音程听到第 3 级', () => {
    expect(categoryUnlocked(stats, 'interval')).toBe(true)
    expect(categoryUnlocked(stats, 'melody')).toBe(false)
    expect(categoryUnlocked(stats, 'melody')).toBe(false)
  })

  it('节奏题库里每个节奏型都刚好填满一小节', () => {
    for (const [key, pool] of Object.entries(RHYTHM_POOLS)) {
      const bar = timeSignatureBeats(pool.time).beatsPerBar
      expect(pool.patterns.length, `${key} 题库数量`).toBeGreaterThanOrEqual(4)
      for (const p of pool.patterns) {
        expect(
          parseRhythm(p).reduce((s, c) => s + c.beats, 0),
          `${key}: ${p}`,
        ).toBeCloseTo(bar)
      }
    }
  })

  it('打乱不改变元素', () => {
    const a = [1, 2, 3, 4, 5]
    expect(shuffle(a, seeded(1)).sort()).toEqual(a)
  })
})
