// 陶笛入门小曲与小贴士（旋律只用公有领域曲目）

import type { MusicExample } from '../types'
import { example, timed } from '../helpers'

export interface OcarinaTune {
  id: string
  title: string
  music: MusicExample
  hint: string
}

// 12 孔 AC 陶笛的常见音域约 A4–F6，所以小曲从 C5 开始写。
export const OCARINA_TUNES: OcarinaTune[] = [
  {
    id: 't-twinkle',
    title: '小星星',
    music: example(timed('C5 C5 G5 G5 A5 A5 G5:2 F5 F5 E5 E5 D5 D5 C5:2'), { bpm: 88 }),
    hint: '先把每个音的长音吹稳，再合起来。第二行往下走时气息要更轻一点，不然音会偏高。',
  },
  {
    id: 't-tiger',
    title: '两只老虎',
    music: example(timed('C5 D5 E5 C5 C5 D5 E5 C5 E5 F5 G5:2 E5 F5 G5:2'), { bpm: 96 }),
    hint: '四句里有两句完全一样，先练会第一句，第二句就是重复。',
  },
  {
    id: 't-joy',
    title: '欢乐颂（片段）',
    music: example(timed('E5 E5 F5 G5 G5 F5 E5 D5 C5 C5 D5 E5 E5:1.5 D5:0.5 D5:2'), { bpm: 92 }),
    hint: '注意附点：倒数第二个音只拖半拍就接下去。',
  },
]

export const OCARINA_TIPS: Array<{ title: string; body: string }> = [
  {
    title: '气息',
    body: '低音轻吹、高音稍强，但都不要猛。气太急音会偏高，还带"嘶嘶"声；气太缓音会偏低、发虚。',
  },
  { title: '口型', body: '吹嘴轻轻含住，嘴唇放松，不要咬。每个音都用同样的口型，只换指法。' },
  {
    title: '长音',
    body: '每天先吹几个长音：每个音持续 4 拍，尽量让音高从头到尾不变。这是最重要的基本功。',
  },
  {
    title: '吐音',
    body: '每个音开头用舌尖轻轻点一下，像说"吐"。连着吹同一个月音时一定要吐音，否则两个音会连成一个。',
  },
  { title: '按孔', body: '指腹按孔，不要用指尖。先全部按住吹最低音，确认不漏气，再逐个打开。' },
]
