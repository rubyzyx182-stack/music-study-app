// 调号：大调直接查表，小调按关系大调；五线谱里调号自带的升降号不用再写成临时记号。

import { describe, expect, it } from 'vitest'
import { keySignature } from '../src/lib/music-theory'
import { musicToABC } from '../src/lib/notation/abc'
import { example, melody } from '../src/content/helpers'

describe('调号', () => {
  it('大调', () => {
    expect(keySignature('C')).toEqual({ type: 'none', count: 0, notes: [] })
    expect(keySignature('G')).toEqual({ type: 'sharp', count: 1, notes: ['F'] })
    expect(keySignature('F')).toEqual({ type: 'flat', count: 1, notes: ['B'] })
  })

  it('小调按关系大调算：a 小调没有升降号，e 小调一个升号', () => {
    expect(keySignature('Am')).toEqual(keySignature('C'))
    expect(keySignature('Em')).toEqual(keySignature('G'))
    expect(keySignature('Dm')).toEqual(keySignature('F'))
    expect(keySignature('Bm')).toEqual(keySignature('D'))
  })

  it('带八度数字的调名也可以，不认识的调名会报错', () => {
    expect(keySignature('G4')).toEqual(keySignature('G'))
    expect(keySignature('A3m')).toEqual(keySignature('Am'))
    expect(() => keySignature('H')).toThrow()
  })
})

describe('五线谱上的调号与临时记号', () => {
  it('调号里已经有的升号，音符前不再重复写', () => {
    const abc = musicToABC(example(melody('E4 F#4 G4 E4'), { key: 'Em' }))
    expect(abc).toContain('K:Em')
    expect(abc).not.toContain('^')
  })

  it('把调号里的升号还原时，要写出还原号', () => {
    const abc = musicToABC(example(melody('E4 F4 G4 E4'), { key: 'Em' }))
    expect(abc).toContain('=F')
  })

  it('大调也一样', () => {
    expect(musicToABC(example(melody('G4 F#4 G4 A4'), { key: 'G' }))).not.toContain('^')
    expect(musicToABC(example(melody('F4 Bb4 A4 F4'), { key: 'F' }))).not.toContain('_')
  })
})
