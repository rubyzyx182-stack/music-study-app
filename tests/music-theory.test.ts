import { describe, expect, it } from 'vitest'
import { Interval, Note, Scale } from 'tonal'
import {
  chordNotes,
  consonanceOf,
  describeChord,
  degreeChord,
  displayNote,
  INTERVAL_NAMES_BY_SEMITONE,
  intervalBetween,
  invertChord,
  jianpuDegree,
  keySignature,
  midiToNote,
  noteToMidi,
  relativeMajor,
  relativeMinor,
  scaleNotes,
  semitoneDistance,
  solfegeOf,
  suggestedFinger,
  transposeNote,
} from '../src/lib/music-theory'

describe('音名与 MIDI', () => {
  it('科学音高记法换算', () => {
    expect(noteToMidi('C4')).toBe(60)
    expect(noteToMidi('A4')).toBe(69)
    expect(noteToMidi('C4')).toBe(noteToMidi('B3') + 1)
    expect(midiToNote(61)).toBe('C#4')
    expect(midiToNote(61, true)).toBe('Db4')
    expect(midiToNote(60 + 12 * 5 - 1)).toBe('B8')
  })

  it('显示用符号与唱名', () => {
    expect(displayNote('F#4')).toBe('F♯4')
    expect(displayNote('Bb3')).toBe('B♭3')
    expect(solfegeOf('D5')).toBe('re')
    expect(suggestedFinger('C4')).toBe(1)
    expect(suggestedFinger('F4')).toBe(1)
    expect(suggestedFinger('B4')).toBe(4)
    expect(suggestedFinger('C#4')).toBeNull()
  })

  it('移调保留正确拼写', () => {
    expect(transposeNote('C4', 2, 4)).toBe('E4')
    expect(transposeNote('C4', 4, 7)).toBe('G4')
    expect(transposeNote('B4', 1, 1)).toBe('C5')
    expect(transposeNote('E4', 2, 3)).toBe('G4')
  })
})

describe('音程', () => {
  it('基本音程名称', () => {
    expect(intervalBetween('C4', 'C4').name).toBe('纯一度')
    expect(intervalBetween('C4', 'D4').name).toBe('大二度')
    expect(intervalBetween('B3', 'C4').name).toBe('小二度')
    expect(intervalBetween('C4', 'E4').name).toBe('大三度')
    expect(intervalBetween('C4', 'Eb4').name).toBe('小三度')
    expect(intervalBetween('C4', 'F4').name).toBe('纯四度')
    expect(intervalBetween('C4', 'G4').name).toBe('纯五度')
    expect(intervalBetween('C4', 'A4').name).toBe('大六度')
    expect(intervalBetween('E4', 'C5').name).toBe('小六度')
    expect(intervalBetween('C4', 'B4').name).toBe('大七度')
    expect(intervalBetween('C4', 'Bb4').name).toBe('小七度')
    expect(intervalBetween('C4', 'C5').name).toBe('纯八度')
    expect(semitoneDistance('C4', 'G4')).toBe(7)
  })

  it('三全音按拼写区分增四度与减五度', () => {
    expect(intervalBetween('C4', 'F#4').name).toBe('增四度')
    expect(intervalBetween('C4', 'F#4').isTritone).toBe(true)
    expect(intervalBetween('C4', 'Gb4').name).toBe('减五度')
    expect(intervalBetween('C4', 'Gb4').isTritone).toBe(true)
    expect(INTERVAL_NAMES_BY_SEMITONE[6]).toBe('三全音')
  })

  it('下行音程标明方向，低音在前', () => {
    const info = intervalBetween('G4', 'C4')
    expect(info.direction).toBe('down')
    expect(info.semitones).toBe(7)
    expect(info.simpleName).toBe('纯五度')
  })

  it('协和程度', () => {
    expect(consonanceOf(7)).toBe('完全协和')
    expect(consonanceOf(4)).toBe('不完全协和')
    expect(consonanceOf(6)).toBe('不协和')
    expect(consonanceOf(1)).toBe('不协和')
  })

  it('与 tonal 库交叉核对：半音数与度数完全一致', () => {
    const notes = [
      'C4',
      'D4',
      'E4',
      'F4',
      'F#4',
      'G4',
      'Ab4',
      'A4',
      'Bb4',
      'B4',
      'C5',
      'Eb5',
      'Gb4',
    ]
    for (const a of notes) {
      for (const b of notes) {
        const mine = intervalBetween(a, b)
        const [low, high] = noteToMidi(a) <= noteToMidi(b) ? [a, b] : [b, a]
        const theirs = Interval.distance(low, high)
        expect(mine.semitones, `${a}-${b} 半音数`).toBe(Interval.semitones(theirs) || 0)
        // 等音（如 F♯4 与 G♭4）的上下行方向各家约定不同，这里只比度数绝对值
        expect(Math.abs(mine.degree), `${a}-${b} 度数`).toBe(Math.abs(Interval.num(theirs)))
      }
    }
    expect(Note.midi('C4')).toBe(60)
  })
})

describe('音阶', () => {
  it('带正确拼写', () => {
    expect(scaleNotes('C', 'major', 4, false)).toEqual(['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4'])
    expect(scaleNotes('G', 'major', 4, false)).toEqual(['G4', 'A4', 'B4', 'C5', 'D5', 'E5', 'F#5'])
    expect(scaleNotes('F', 'major', 4, false)).toEqual(['F4', 'G4', 'A4', 'Bb4', 'C5', 'D5', 'E5'])
    expect(scaleNotes('A', 'naturalMinor', 4, false)).toEqual([
      'A4',
      'B4',
      'C5',
      'D5',
      'E5',
      'F5',
      'G5',
    ])
    expect(scaleNotes('A', 'harmonicMinor', 4, false)).toEqual([
      'A4',
      'B4',
      'C5',
      'D5',
      'E5',
      'F5',
      'G#5',
    ])
    expect(scaleNotes('A', 'melodicMinor', 4, false)).toEqual([
      'A4',
      'B4',
      'C5',
      'D5',
      'E5',
      'F#5',
      'G#5',
    ])
    expect(scaleNotes('C', 'majorPentatonic', 4, false)).toEqual(['C4', 'D4', 'E4', 'G4', 'A4'])
    expect(scaleNotes('A', 'minorPentatonic', 4, false)).toEqual(['A4', 'C5', 'D5', 'E5', 'G5'])
    expect(scaleNotes('C', 'major')).toHaveLength(8)
    expect(scaleNotes('C', 'major')[7]).toBe('C5')
  })

  it('与 tonal 库交叉核对大调与三种小调', () => {
    const tonics = ['C', 'G', 'D', 'F', 'Bb', 'A', 'E']
    for (const t of tonics) {
      const pairs: [string, Parameters<typeof scaleNotes>[1]][] = [
        [`${t} major`, 'major'],
        [`${t} minor`, 'naturalMinor'],
        [`${t} harmonic minor`, 'harmonicMinor'],
        [`${t} melodic minor`, 'melodicMinor'],
      ]
      for (const [tonalName, type] of pairs) {
        const mine = scaleNotes(t, type, 4, false).map((n) => noteToMidi(n) % 12)
        const theirsPc = Scale.get(tonalName).notes.map((n) => Note.midi(`${n}4`)! % 12)
        expect(mine, `${tonalName}`).toEqual(theirsPc)
      }
    }
  })
})

describe('和弦', () => {
  it('按三度叠置生成', () => {
    expect(chordNotes('C', 'maj')).toEqual(['C4', 'E4', 'G4'])
    expect(chordNotes('D', 'min')).toEqual(['D4', 'F4', 'A4'])
    expect(chordNotes('B', 'dim')).toEqual(['B4', 'D5', 'F5'])
    expect(chordNotes('C', 'aug')).toEqual(['C4', 'E4', 'G#4'])
    expect(chordNotes('G', 'dom7')).toEqual(['G4', 'B4', 'D5', 'F5'])
    expect(chordNotes('C', 'maj7')).toEqual(['C4', 'E4', 'G4', 'B4'])
    expect(chordNotes('D', 'min7')).toEqual(['D4', 'F4', 'A4', 'C5'])
  })

  it('转位', () => {
    expect(invertChord(['C4', 'E4', 'G4'], 1)).toEqual(['E4', 'G4', 'C5'])
    expect(invertChord(['C4', 'E4', 'G4'], 2)).toEqual(['G4', 'C5', 'E5'])
    expect(chordNotes('C', 'maj', 4, 1)).toEqual(['E4', 'G4', 'C5'])
  })

  it('识别和弦与转位', () => {
    expect(describeChord(['C4', 'E4', 'G4'])).toMatchObject({
      root: 'C',
      type: 'maj',
      inversion: 0,
    })
    expect(describeChord(['E4', 'G4', 'C5'])).toMatchObject({
      root: 'C',
      type: 'maj',
      inversion: 1,
    })
    expect(describeChord(['G4', 'C5', 'E5'])).toMatchObject({
      root: 'C',
      type: 'maj',
      inversion: 2,
    })
    expect(describeChord(['C4', 'Eb4', 'G4'])).toMatchObject({ type: 'min' })
    expect(describeChord(['C4', 'Eb4', 'Gb4'])).toMatchObject({ type: 'dim' })
    expect(describeChord(['C4', 'E4', 'G#4'])).toMatchObject({ type: 'aug' })
    expect(describeChord(['C4', 'E4', 'G4', 'Bb4'])).toMatchObject({ type: 'dom7' })
    expect(describeChord(['C4', 'D4', 'E4'])).toBeNull()
  })

  it('级数和弦', () => {
    expect(degreeChord('C', 1)).toEqual({ root: 'C', type: 'maj', numeral: 'I' })
    expect(degreeChord('C', 5)).toEqual({ root: 'G', type: 'maj', numeral: 'V' })
    expect(degreeChord('C', 7)).toEqual({ root: 'B', type: 'dim', numeral: 'vii°' })
    expect(degreeChord('G', 4)).toEqual({ root: 'C', type: 'maj', numeral: 'IV' })
  })
})

describe('调号与五度圈', () => {
  it('升降号数量', () => {
    expect(keySignature('C')).toEqual({ type: 'none', count: 0, notes: [] })
    expect(keySignature('G')).toEqual({ type: 'sharp', count: 1, notes: ['F'] })
    expect(keySignature('D')).toEqual({ type: 'sharp', count: 2, notes: ['F', 'C'] })
    expect(keySignature('F')).toEqual({ type: 'flat', count: 1, notes: ['B'] })
    expect(keySignature('Bb')).toEqual({ type: 'flat', count: 2, notes: ['B', 'E'] })
  })

  it('关系大小调', () => {
    expect(relativeMinor('C')).toBe('Am')
    expect(relativeMinor('G')).toBe('Em')
    expect(relativeMajor('Am')).toBe('C')
    expect(relativeMajor('Dm')).toBe('F')
  })
})

describe('简谱级数', () => {
  it('首调级数、八度与升降', () => {
    expect(jianpuDegree('C4', 'C')).toEqual({ degree: 1, accidental: 0, octaveOffset: 0 })
    expect(jianpuDegree('D4', 'C')).toEqual({ degree: 2, accidental: 0, octaveOffset: 0 })
    expect(jianpuDegree('B4', 'C')).toEqual({ degree: 7, accidental: 0, octaveOffset: 0 })
    expect(jianpuDegree('C5', 'C')).toEqual({ degree: 1, accidental: 0, octaveOffset: 1 })
    expect(jianpuDegree('B3', 'C')).toEqual({ degree: 7, accidental: 0, octaveOffset: -1 })
    expect(jianpuDegree('F#4', 'C')).toEqual({ degree: 4, accidental: 1, octaveOffset: 0 })
    expect(jianpuDegree('Bb4', 'C')).toEqual({ degree: 7, accidental: -1, octaveOffset: 0 })
    expect(jianpuDegree('Bb4', 'F')).toEqual({ degree: 4, accidental: 0, octaveOffset: 0 })
    expect(jianpuDegree('D5', 'G')).toEqual({ degree: 5, accidental: 0, octaveOffset: 0 })
    // 小调默认主音在第 4 八度：A4 是 1，G♯5 是同八度的 7，G♯4 是低八度的 7
    expect(jianpuDegree('G#5', 'Am')).toEqual({ degree: 7, accidental: 1, octaveOffset: 0 })
    expect(jianpuDegree('G#4', 'Am')).toEqual({ degree: 7, accidental: 1, octaveOffset: -1 })
    expect(jianpuDegree('G5', 'Am')).toEqual({ degree: 7, accidental: 0, octaveOffset: 0 })
    expect(jianpuDegree('G#4', 'A3m')).toEqual({ degree: 7, accidental: 1, octaveOffset: 0 })
  })
})
