import type { Piece } from './types'
import { example, melody, timed } from './helpers'

// 钢琴练习短句库：按阶段递进，全部在 C 大调 / 五声音阶内，供每日"动手"任务使用。
// 旋律只用传统儿歌与公有领域乐曲（小星星、玛丽有只小羊羔、欢乐颂）以及自编短句。

export const PIECES: Piece[] = [
  // 阶段 1：单音
  { id: 'p-c', title: '找到中央 C', stage: 1, music: example(melody('C4 C4 C4 C4')) },
  { id: 'p-d', title: '弹出 re', stage: 1, music: example(melody('D4 D4 D4 D4')) },
  { id: 'p-e', title: '弹出 mi', stage: 1, music: example(melody('E4 E4 E4 E4')) },
  { id: 'p-g', title: '弹出 sol', stage: 1, music: example(melody('G4 G4 G4 G4')) },
  { id: 'p-a', title: '弹出 la', stage: 1, music: example(melody('A4 A4 A4 A4')) },
  // 阶段 2：双音
  { id: 'p-cd', title: 'do re 往返', stage: 2, music: example(melody('C4 D4 C4 D4')) },
  { id: 'p-ed', title: 'mi re 往返', stage: 2, music: example(melody('E4 D4 E4 D4')) },
  { id: 'p-ce', title: 'do mi 跳一跳', stage: 2, music: example(melody('C4 E4 C4 E4')) },
  { id: 'p-ga', title: 'sol la 往返', stage: 2, music: example(melody('G4 A4 G4 A4')) },
  { id: 'p-cg', title: 'do sol 大跳', stage: 2, music: example(melody('C4 G4 C4 G4')) },
  // 阶段 3：短句
  { id: 'p-scale-up', title: 'do re mi do', stage: 3, music: example(melody('C4 D4 E4 C4')) },
  { id: 'p-scale-down', title: 'mi re do re', stage: 3, music: example(melody('E4 D4 C4 D4')) },
  { id: 'p-up', title: '往上走 do mi sol', stage: 3, music: example(melody('C4 D4 E4 G4')) },
  { id: 'p-down', title: '往下走 sol mi do', stage: 3, music: example(melody('G4 E4 D4 C4')) },
  {
    id: 'p-twinkle-a',
    title: '小星星（前两句）',
    stage: 3,
    music: example(timed('C4 C4 G4 G4 A4 A4 G4:2')),
  },
  {
    id: 'p-twinkle-b',
    title: '小星星（三、四句）',
    stage: 3,
    music: example(timed('F4 F4 E4 E4 D4 D4 C4:2')),
  },
  // 阶段 4：四小节
  {
    id: 'p-mary',
    title: '玛丽有只小羊羔（片段）',
    stage: 4,
    music: example(timed('E4 D4 C4 D4 E4 E4 E4:2 D4 D4 D4:2 E4 G4 G4:2')),
  },
  {
    id: 'p-twinkle',
    title: '小星星（四句）',
    stage: 4,
    music: example(timed('C4 C4 G4 G4 A4 A4 G4:2 F4 F4 E4 E4 D4 D4 C4:2')),
  },
  {
    id: 'p-joy',
    title: '欢乐颂（片段）',
    stage: 4,
    music: example(timed('E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 E4:1.5 D4:0.5 D4:2')),
  },
  {
    id: 'p-penta',
    title: '五声音阶短句',
    stage: 4,
    music: example(timed('C4 D4 E4 G4 A4 G4 E4 D4 C4 D4 E4 D4 C4:2 r:2')),
  },
]

export const piecesOfStage = (stage: number): Piece[] => PIECES.filter((p) => p.stage === stage)

export function pieceNotes(piece: Piece): string[] {
  return piece.music.notes.flatMap((n) => n.pitches)
}
