// 12 孔中音 C 调（AC）陶笛标准指法数据（A4–F6，共 21 个半音）。
//
// 【数据来源】逐音对照了三份能读到完整指法的公开资料，详见同目录 sources.md：
//   1. Play Ocarina — 12 Hole Ocarina Fingering Chart (Alto C)：https://playocarina.com/fingering-chart/12-hole
//      （每个音都有一句"按住哪些孔"的文字描述；升降半音参考 STL Ocarina 手册）
//   2. Piper's Songbook — 12-Hole Ocarina Fingering Chart：https://pipersongbook.com/ocarina-fingering-chart
//      （注明与 STL、Pure Ocarinas、sound.jp 的指法表核对过；刻意不列 D#5、D#6）
//   3. GitHub 开源项目 panzi/ocarina_tabs 的 make_font.py（GLYPH_MAP）：https://github.com/panzi/ocarina_tabs
//      （SIL OFL 1.1；用 1–12 号孔的闭孔集合表示 21 个半音，这里只用来交叉核对，不复制其代码或图形）
//   布局、气息趋势、"交叉指法因笛而异"的说明来自 Pure Ocarinas（制笛师）：
//      https://pureocarinas.com/ocarina-fingering-system 、 https://pureocarinas.com/ocarina-breath-curves
//
// 【孔位】标准 12 孔 AC 陶笛 = 10 个主孔（正面 8 个 + 背面 2 个拇指孔）+ 2 个小副孔。
//   台式布局（风雅 Focalink、TNG、Songbird、STL 等）：两个副孔分别在左中指、右中指旁。
//   部分日式布局：两个副孔都在右手。如果你手里的笛子属于后者，副孔位置请以随笛附带的指法图为准。
//
// 【气息】低音轻吹、越往高音气息越强（Pure Ocarinas 的气息曲线说明）。三档分界是按这个趋势估的，
//   每支笛子不完全一样，请配合调音器微调。常规音域 A4–F6 不需要超吹。
//
// 【状态标注】verified：至少两份独立资料逐孔一致；needs-check：资料有分歧或各家笛子不同，请用实物核对。

import type { Fingering, HoleId, HoleState, OcarinaSpec } from './types'

const PLAY_OCARINA = 'https://playocarina.com/fingering-chart/12-hole'
const PIPER_SONGBOOK = 'https://pipersongbook.com/ocarina-fingering-chart'
const PANZI_TABS = 'https://github.com/panzi/ocarina_tabs (make_font.py, SIL OFL 1.1)'
const PURE_BREATH = 'https://pureocarinas.com/ocarina-breath-curves'
const PURE_SYSTEM = 'https://pureocarinas.com/ocarina-fingering-system'

const ALL_MAIN: HoleId[] = [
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
]
const ALL: HoleId[] = [...ALL_MAIN, 'L-sub', 'R-sub']

/** 按住的孔是哪些，其余全部打开 */
function holes(closed: readonly HoleId[]): Record<HoleId, HoleState> {
  const set = new Set(closed)
  return Object.fromEntries(ALL.map((h) => [h, set.has(h) ? 'closed' : 'open'])) as Record<
    HoleId,
    HoleState
  >
}

const without = (...open: HoleId[]) => ALL_MAIN.filter((h) => !open.includes(h))
const only = (...closed: HoleId[]) => closed

type Breath = Fingering['breath']

function note(
  name: Fingering['note'],
  jianpu: string,
  closed: readonly HoleId[],
  breath: Breath,
  status: Fingering['status'],
  noteText: string,
  sources: string[] = [PLAY_OCARINA, PIPER_SONGBOOK, PANZI_TABS],
): Fingering {
  return {
    note: name,
    holes: holes(closed),
    breath,
    overblow: false,
    sources,
    status,
    jianpu,
    noteText,
  }
}

export const OCARINA_AC: OcarinaSpec = {
  key: 'AC',
  name: '12 孔中音 C 调陶笛',
  rangeLow: 'A4',
  rangeHigh: 'F6',
  fingerings: [
    note(
      'A4',
      '低音 6',
      ALL,
      'light',
      'verified',
      '最低音。10 个主孔全按，两个副孔也按住（两手中指各向前滑一点，一个指肚盖两个孔）。要很轻地吹，气一急音就偏高。',
    ),
    note(
      'Bb4',
      '低音 ♭7',
      [...ALL_MAIN, 'L-sub'],
      'light',
      'verified',
      '10 个主孔全按，只按左副孔。轻吹。',
    ),
    note(
      'B4',
      '低音 7',
      [...ALL_MAIN, 'R-sub'],
      'light',
      'verified',
      '10 个主孔全按，只按右副孔。轻吹。',
    ),
    note(
      'C5',
      '1',
      ALL_MAIN,
      'light',
      'verified',
      '本调的 do：10 个主孔全按，两个副孔空着。很多教材把它记成低八度的 C4，实际发音是 C5。',
      [PLAY_OCARINA, PIPER_SONGBOOK, PANZI_TABS, PURE_SYSTEM],
    ),
    note(
      'C#5',
      '♯1',
      [...without('R-pinky'), 'R-sub'],
      'light',
      'verified',
      '放开右手小指，按住右副孔。有的笛子右小指孔是分裂孔，也可以只按半个。',
    ),
    note('D5', '2', without('R-pinky'), 'light', 'verified', '放开右手小指。'),
    note(
      'D#5',
      '♯2（♭3）',
      [...without('R-ring', 'R-pinky'), 'R-sub'],
      'light',
      'needs-check',
      '各家笛子差别最大的音之一。这里写的是 STL 体系的指法：放开右无名指和右小指，按住右副孔。另有一种不用副孔的交叉指法（按右食指和右无名指，放右中指和右小指）。请对照随笛附带的指法图，并用调音器试出最准的那种。',
    ),
    note('E5', '3', without('R-ring', 'R-pinky'), 'normal', 'verified', '放开右手无名指和小指。'),
    note(
      'F5',
      '4',
      without('R-middle', 'R-ring', 'R-pinky'),
      'normal',
      'verified',
      '放开右手中指、无名指和小指。',
    ),
    note(
      'F#5',
      '♯4',
      without('R-index', 'R-middle', 'R-pinky'),
      'normal',
      'verified',
      '交叉指法：右手食指、中指、小指打开，无名指按住。交叉指法的音准因笛而异，必要时微调气息。',
    ),
    note(
      'G5',
      '5',
      without('R-index', 'R-middle', 'R-ring', 'R-pinky'),
      'normal',
      'verified',
      '右手正面四个孔全部打开。',
    ),
    note(
      'G#5',
      '♯5',
      without('L-ring', 'R-index', 'R-middle', 'R-pinky'),
      'normal',
      'verified',
      '交叉指法：在 sol 的基础上放开左手无名指，把右手无名指按回去。',
    ),
    note(
      'A5',
      '6',
      without('R-index', 'R-middle', 'R-ring', 'R-pinky', 'L-ring'),
      'normal',
      'verified',
      '右手正面全开，再放开左手无名指。左手小指一直按着，用来托住笛身。',
    ),
    note(
      'Bb5',
      '♭7',
      only('L-thumb', 'L-index', 'L-pinky', 'R-thumb', 'R-ring'),
      'normal',
      'verified',
      '交叉指法：在 la 的基础上把右手中指也放开，右手无名指按回去。',
    ),
    note(
      'B5',
      '7',
      only('L-thumb', 'L-index', 'L-pinky', 'R-thumb'),
      'normal',
      'verified',
      '只按住左手拇指、食指、小指和右手拇指。',
    ),
    note(
      'C6',
      '高音 1',
      only('L-pinky', 'L-thumb', 'R-thumb'),
      'normal',
      'verified',
      '放开左手食指，只留左手小指和背面两个拇指孔。高音 do。',
    ),
    note(
      'C#6',
      '高音 ♯1',
      only('L-pinky', 'R-ring', 'R-thumb'),
      'normal',
      'verified',
      '交叉指法：放开左手拇指，按住右手无名指。从这里开始气息要明显加强。',
    ),
    note(
      'D6',
      '高音 2',
      only('L-pinky', 'R-thumb'),
      'strong',
      'verified',
      '只按左手小指和右手拇指。可以用右手拇指内侧的关节托住笛身。',
    ),
    note(
      'D#6',
      '高音 ♯2',
      only('L-pinky', 'R-ring'),
      'strong',
      'needs-check',
      '各家笛子差别较大。这里写的是 STL 体系的指法：只按左手小指和右手无名指。有的笛子要用别的拇指组合才准，请对照随笛指法图并用调音器核对。',
    ),
    note(
      'E6',
      '高音 3',
      only('L-pinky'),
      'strong',
      'verified',
      '只按左手小指。需要强而稳的气息。极少数意式体系的笛子，这个音和下面的高音 fa 指法顺序相反。',
    ),
    note(
      'F6',
      '高音 4',
      [],
      'strong',
      'verified',
      '最高音：所有孔全部打开，靠嘴唇含住吹嘴、双手托稳笛身。气息要最强，略微低头会让音色更干净。',
    ),
  ],
}

/** 排好序的简谱常用音（C 大调自然音，用于入门练习） */
export const OCARINA_NATURAL: Fingering['note'][] = [
  'C5',
  'D5',
  'E5',
  'F5',
  'G5',
  'A5',
  'B5',
  'C6',
  'D6',
  'E6',
  'F6',
]

export const fingeringOf = (n: string): Fingering | undefined =>
  OCARINA_AC.fingerings.find((f) => f.note === n)

export { PLAY_OCARINA, PIPER_SONGBOOK, PANZI_TABS, PURE_BREATH, PURE_SYSTEM }
