// 简谱里的和弦：几个音同时响时，数字要竖着叠起来写，而不是只写最低的那个音。

import { describe, expect, it } from 'vitest'
import { noteToCell } from '../src/lib/notation/jianpu'

describe('简谱和弦', () => {
  it('和弦的各个音从低到高竖着排', () => {
    const c = noteToCell({ pitches: ['C4', 'E4', 'G4'], beats: 1 }, 'C')
    expect(c.digit).toBe('1')
    expect(c.stack?.map((s) => s.digit)).toEqual(['1', '3', '5'])
  })

  it('顺序打乱的和弦会先排好再写', () => {
    const c = noteToCell({ pitches: ['A4', 'F4', 'D4'], beats: 2 }, 'C')
    expect(c.stack?.map((s) => s.digit)).toEqual(['2', '4', '6'])
    expect(c.digit).toBe('2')
  })

  it('带升降号的和弦音各自带记号', () => {
    const c = noteToCell({ pitches: ['D4', 'F#4', 'A4'], beats: 1 }, 'C')
    expect(c.stack?.map((s) => s.accidental)).toEqual(['', '♯', ''])
  })

  it('单音没有 stack 字段', () => {
    const c = noteToCell({ pitches: ['D4'], beats: 1 }, 'C')
    expect(c.stack).toBeUndefined()
    expect(c.digit).toBe('2')
  })
})
