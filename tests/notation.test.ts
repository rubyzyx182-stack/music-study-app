import { describe, expect, it } from 'vitest'
import { musicToABC } from '../src/lib/notation/abc'
import { cellUnits, layoutJianpu, noteToCell } from '../src/lib/notation/jianpu'
import { chord, example, melody, rhythmExample, timed } from '../src/content/helpers'
import { buildSequence, sequenceDuration } from '../src/lib/audio/sequence'

describe('五线谱（ABC）生成', () => {
  it('四分音符序列与终止线', () => {
    const abc = musicToABC(example(melody('C4 D4 E4 F4')))
    expect(abc).toContain('M:4/4')
    expect(abc).toContain('K:C')
    expect(abc.split('\n').at(-1)).toBe('C D E F |]')
  })

  it('同一拍内的八分音符写在了一起（会连成符杠）', () => {
    expect(
      musicToABC(example(timed('C4:1 D4:0.5 E4:0.5 F4:2')))
        .split('\n')
        .at(-1),
    ).toBe('C D/E/ F2 |]')
  })

  it('多小节与休止符', () => {
    expect(
      musicToABC(example(timed('C4 D4 E4 F4 r:1 C4:0.5 r:0.5 G4 A4'), { time: '4/4' }))
        .split('\n')
        .at(-1),
    ).toBe('C D E F | z C/ z/ G A |]')
  })

  it('和弦与临时升降号', () => {
    const chords = musicToABC(example([chord('C4 E4 G4', 2), chord('C4 E4 G4', 2)]))
    expect(chords.split('\n').at(-1)).toBe('[CEG]2 [CEG]2 |]')
    const sharp = musicToABC(example(timed('C4 F#4 F#4 G4')))
    expect(sharp.split('\n').at(-1)).toBe('C ^F F G |]')
  })

  it('调号与八度写法', () => {
    const g = musicToABC(example(melody('G4 A4 B4 C5 D5 E5 F#5 G5'), { key: 'G', time: '4/4' }))
    expect(g).toContain('K:G')
    expect(g.split('\n').at(-1)).toBe('G A B c | d e f g |]')
    expect(
      musicToABC(example(melody('C3 C4 C5 C6')))
        .split('\n')
        .at(-1),
    ).toBe("C, C c c' |]")
  })

  it('三拍子', () => {
    expect(
      musicToABC(example(melody('E4 E4 E4'), { time: '3/4' }))
        .split('\n')
        .at(-1),
    ).toBe('E E E |]')
  })
})

describe('简谱排版', () => {
  it('单音格子', () => {
    expect(noteToCell({ pitches: ['D4'], beats: 1 }, 'C')).toMatchObject({
      digit: '2',
      octaveDots: 0,
      underlines: 0,
      dashes: 0,
    })
    expect(noteToCell({ pitches: ['C5'], beats: 0.5 }, 'C')).toMatchObject({
      digit: '1',
      octaveDots: 1,
      underlines: 1,
    })
    expect(noteToCell({ pitches: ['B3'], beats: 2 }, 'C')).toMatchObject({
      digit: '7',
      octaveDots: -1,
      dashes: 1,
    })
    expect(noteToCell({ pitches: ['F#4'], beats: 1.5 }, 'C')).toMatchObject({
      digit: '4',
      accidental: '♯',
      dots: 1,
    })
    expect(noteToCell({ pitches: [], beats: 1, rest: true }, 'C')).toMatchObject({
      digit: '0',
      kind: 'rest',
    })
    // G 大调里 F# 是 7，不用写升号
    expect(noteToCell({ pitches: ['F#5'], beats: 1 }, 'G')).toMatchObject({
      digit: '7',
      accidental: '',
    })
  })

  it('按小节切分并折行', () => {
    const music = example(timed('C4 D4 E4 F4 G4 A4 B4 C5'), { time: '4/4' })
    const layout = layoutJianpu(music, 16)
    expect(layout.rows).toHaveLength(1)
    expect(layout.rows[0]).toHaveLength(2)
    expect(layout.keyLabel).toBe('1=C')
    const narrow = layoutJianpu(music, 4)
    expect(narrow.rows).toHaveLength(2)
  })

  it('宽度单位', () => {
    expect(cellUnits(noteToCell({ pitches: ['C4'], beats: 1 }, 'C'))).toBe(1)
    expect(cellUnits(noteToCell({ pitches: ['C4'], beats: 2 }, 'C'))).toBe(2)
    expect(cellUnits(noteToCell({ pitches: ['C4'], beats: 4 }, 'C'))).toBe(4)
  })
})

describe('播放序列', () => {
  it('依次的音按拍数排开', () => {
    const seq = buildSequence(
      [
        { type: 'note', pitch: 'C4', beats: 1 },
        { type: 'note', pitch: 'D4', beats: 0.5 },
      ],
      { bpm: 60 },
    )
    expect(seq).toHaveLength(2)
    expect(seq[1].at).toBeCloseTo(1)
    expect(sequenceDuration(seq)).toBeCloseTo(1.46)
  })

  it('和声音程同时发声，旋律音程先后', () => {
    const harmonic = buildSequence(
      [{ type: 'interval', pitches: ['C4', 'E4'], melodic: false, beats: 1 }],
      { bpm: 60 },
    )
    expect(harmonic).toHaveLength(1)
    expect(harmonic[0].midis).toEqual([60, 64])
    const melodic = buildSequence(
      [{ type: 'interval', pitches: ['C4', 'E4'], melodic: true, beats: 1 }],
      { bpm: 60 },
    )
    expect(melodic.map((e) => e.at)).toEqual([0, 1])
  })

  it('节奏型用木鱼声，预备拍在最前', () => {
    const seq = buildSequence([{ type: 'rhythm', pattern: 'q e e', bpm: 60 }], { countIn: 2 })
    expect(seq).toHaveLength(5)
    expect(seq[0].voice).toBe('woodblock-accent')
    expect(seq[2].at).toBeCloseTo(2)
    expect(seq[3].at).toBeCloseTo(3)
  })

  it('谱例转播放', () => {
    const seq = buildSequence([{ type: 'rhythm', pattern: 'q q h', bpm: 120 }])
    expect(seq).toHaveLength(3)
    const r = rhythmExample('q e e q | q q h')
    expect(r.notes.filter((n) => !n.rest)).toHaveLength(7)
  })
})
