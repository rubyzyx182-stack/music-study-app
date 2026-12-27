import type { ChordType } from '../../lib/music-theory'
import { chordNotes, degreeChord, displayNote } from '../../lib/music-theory'
import type { Instrument, Lesson, NotationNote, SoundEvent } from '../types'
import {
  CHORD_CN,
  chord,
  chordExample,
  chordName,
  chordSymbol,
  example,
  melody,
  sound,
  timed,
} from '../helpers'

// 第 6 周 · 和弦进行与旋律
// 和弦怎样一个接一个：级数、常用进行、歌曲结构。
// 级数和弦一律由乐理库的 degreeChord（某个调第几级上是什么和弦）和 chordNotes 生成，不手写音名；
// 看谱题的正确选项直接用 chordName 生成，不会和谱例对不上。
// 和弦谱例照常显示简谱：简谱会把和弦的各个音竖着叠出来（I 级就是叠在一起的 1 3 5）。
// 自己编的旋律短句都配了唱名小字；钢琴动手任务的音都落在同一个八度窗口（C4–C5）里，中途不用切八度。

/** 把带时值的简写变成可播放的声音，可指定乐器 */
const play = (spec: string, instrument?: Instrument): SoundEvent[] =>
  timed(spec).map((n): SoundEvent =>
    n.rest
      ? { type: 'rest', beats: n.beats }
      : { type: 'note', pitch: n.pitches[0], beats: n.beats, instrument },
  )

/** 给带时值的简写配上小字（唱名），按顺序一一对应 */
const sung = (spec: string, syllables: string): NotationNote[] => {
  const words = syllables.trim().split(/\s+/)
  return timed(spec).map((n, i) => (n.rest ? n : { ...n, lyric: words[i] }))
}

/** 一段简写里的全部音名（给动手任务用） */
const pitchesOf = (spec: string): string[] =>
  timed(spec)
    .filter((n) => !n.rest)
    .map((n) => n.pitches[0])

/** 某调第 degree 级（1–7）上的三和弦的记号，如 C 大调第 2 级 → "Dm" */
const degreeSymbol = (key: string, degree: number): string => {
  const { root, type } = degreeChord(key, degree)
  return displayNote(chordSymbol(root, type))
}

/** 一个柱式和弦：某调第 degree 级上的三和弦，持续 beats 拍 */
const degreeChordNote = (key: string, degree: number, beats = 2): NotationNote => {
  const { root, type } = degreeChord(key, degree)
  return chord(chordNotes(root, type, 4).join(' '), beats)
}

/** 用级数写出的一组和弦进行 → 谱例音符（每个和弦 beats 拍，可反复几遍） */
const progression = (key: string, degrees: number[], beats = 2, repeat = 1): NotationNote[] =>
  Array.from({ length: repeat }, () => degrees.map((d) => degreeChordNote(key, d, beats))).flat()

/** 用级数写出的一组和弦进行 → 可播放的声音 */
const progressionSound = (key: string, degrees: number[], beats = 2, repeat = 1): SoundEvent[] =>
  Array.from({ length: repeat }, () => degrees)
    .flat()
    .map((d) => {
      const { root, type } = degreeChord(key, d)
      return sound.chord(root, type, 4, beats)
    })
    .flat()

/** 级数和弦的听感标签 */
const MOOD: Partial<Record<ChordType, string>> = { maj: '明亮', min: '柔和', dim: '紧张' }

// 自己编的旋律短句（1=C）。
// 主歌句：搭在 I → V → vi → IV 上，每个音都是"长 短 长—"，音区偏低
const VERSE = 'G4:1.5 G4:0.5 E4:2 D4:1.5 E4:0.5 D4:2 C4:1.5 D4:0.5 E4:2 A4:1.5 G4:0.5 F4:2'
const VERSE_SOLFEGE = 'sol sol mi re mi re do re mi la sol fa'
// 副歌句：搭在 IV → V → iii → vi 上，音区更高
const CHORUS = 'C5 C5 A4 C5 D5:2 B4 D5 E5:2 D5 B4 C5:4'
const CHORUS_SOLFEGE = 'do do la do sol mi sol la sol mi do'
// 待配和弦的旋律：四小节的第 1 拍分别落在 E、F、B、C 上 → I、IV、V、I
const HARMONY_MELODY = 'E4 G4 A4 G4 F4 A4 G4 F4 B4 B4 A4 B4 C5:4'
const HARMONY_SOLFEGE = 'mi sol la sol fa la sol fa mi mi re mi do'
// 给进行编的旋律：I → V → vi → IV | I → V → IV → I，每小节第 1 拍都是和弦音
const MELODY_OVER =
  'E4 G4 C5:2 D5 B4 G4:2 A4 C5 E5:2 C5 A4 F4:2 E4 G4 C5:2 D5 D5 B4 D5 C5 A4 G4 A4 E4 D4 C5:2'
const MELODY_OVER_SOLFEGE =
  'mi sol do sol mi sol la do mi do la fa mi sol do sol sol mi sol do la sol la mi re do'

export const week06: Lesson[] = [
  {
    id: 'w6l1',
    week: 6,
    index: 1,
    title: '级数：给和弦编号',
    minutes: 7,
    goal: '知道在音阶每一级上都能"隔一级取一个"叠出一个三和弦，会用罗马数字 I–vii° 给它们编号，并知道这套编号在任何一个大调里都通用。',
    blocks: [
      {
        type: 'text',
        body: '第 3 周末尾提过一句：把音阶的第 1、3、5 级叠起来，就是 C 大三和弦。这一课把这件事做完整——**在音阶的每一级上都这样叠一个三和弦**，再给它们编上号。为什么要编号？因为学会了它，"先用哪个和弦、再接哪个和弦"就可以说成"I 接 IV 接 V"，换到任何调都通用。这正是这一周后面几课的基础。',
      },
      {
        type: 'notation',
        title: 'C 大调每一级上的三和弦（每个两拍）：I、ii、iii、IV、V、vi、vii°，最后回到 I',
        music: example(progression('C', [1, 2, 3, 4, 5, 6, 7, 1]), { bpm: 80 }),
      },
      {
        type: 'text',
        body: '这七个和弦你其实在第 4 周全见过：D F A 就是 Dm，A C E 就是 Am，B D F 就是 Bdim。现在只是多了一个"编号"，写成**罗马数字**。写法有讲究：**大写**（I、IV、V）表示大三和弦，**小写**（ii、iii、vi）表示小三和弦，右上角加一个小圈（vii°）表示减三和弦。数一数：三个大、三个小、一个减。',
      },
      {
        type: 'table',
        headers: ['级数', '性质', 'C 大调', 'G 大调', 'F 大调'],
        rows: [1, 2, 3, 4, 5, 6, 7].map((d) => {
          const c = degreeChord('C', d)
          return [
            c.numeral,
            CHORD_CN[c.type],
            degreeSymbol('C', d),
            degreeSymbol('G', d),
            degreeSymbol('F', d),
          ]
        }),
      },
      { type: 'heading', body: '换一个调，编号不变' },
      {
        type: 'text',
        body: '这张表最厉害的地方是：**换成任何一个大调，规律一模一样**——第 1、4、5 级永远是大三和弦，第 2、3、6 级永远是小三和弦，第 7 级永远是减三和弦。因为大调音阶的全半音结构在每个调里都相同，隔一级叠出来的三度顺序自然也一样。于是在 G 大调里，I 是 G（G B D），IV 是 C，V 是 D，vi 是 Em；在 F 大调里，I 是 F，IV 是 B♭，V 是 C。看到一个和弦，先问"它是这个调的第几级"，比死记它的名字有用得多。',
      },
      {
        type: 'notation',
        title: 'G 大调的 I、IV、V、vi：G、C、D、Em——还是"三个亮的大和弦，加一个柔的"',
        music: example(progression('G', [1, 4, 5, 6]), { key: 'G', bpm: 80 }),
      },
      {
        type: 'listen',
        title: '听一听：C 大调的七个级数和弦，亮和柔交替着来',
        items: [1, 2, 3, 4, 5, 6, 7].map((d) => {
          const { root, type, numeral } = degreeChord('C', d)
          return {
            label: `${numeral}：${displayNote(chordSymbol(root, type))}（${MOOD[type] ?? ''}）`,
            sound: sound.chord(root, type, 4),
          }
        }),
      },
      {
        type: 'text',
        body: '七个和弦里，流行歌最离不开的是 **I、IV、V 和 vi** 这四个：I 是家，IV、V 负责把音乐带出去再送回来，vi 在中间调剂（各自的任务下一课讲）。vii° 紧张、站不稳，很少单独使用，常常让 V 替它干活。',
      },
      {
        type: 'tip',
        body: '怎样快速找到某一级的和弦？从当前调的主音出发，唱到那一级的唱名，再"隔一级取一个"取三个音。C 大调全是白键最好找：vi 级从 la 出发，就是 A C E。换到 G 大调，就从 G 大调的音阶里取——vi 级是 E G B，也就是 Em。',
      },
    ],
    pitfalls:
      '罗马数字的大小写有讲究：大写 I、IV、V 是大三和弦，小写 ii、iii、vi 是小三和弦，vii° 是减三和弦。每个大调都是"三个大、三个小、一个减"。',
    keypoints: [
      {
        q: '怎样在音阶的每一级上叠出三和弦？',
        a: '从那一级出发，隔一级取一个（像第 1、3、5 级那样）取三个音；在 C 大调里全是白键。',
      },
      {
        q: 'C 大调的七个级数和弦分别是什么？',
        a: 'I 是 C、ii 是 Dm、iii 是 Em、IV 是 F、V 是 G、vi 是 Am、vii° 是 Bdim。',
      },
      {
        q: '罗马数字的大小写表示什么？',
        a: '大写是大三和弦（I、IV、V），小写是小三和弦（ii、iii、vi），右上角加 ° 是减三和弦（vii°）。',
      },
      {
        q: '换到别的大调，各级和弦的性质会变吗？',
        a: '不会。每个大调都是第 1、4、5 级大三和弦，第 2、3、6 级小三和弦，第 7 级减三和弦；只是具体的音名随调变化。',
      },
      {
        q: 'G 大调里 I、IV、V、vi 是哪几个和弦？',
        a: 'I 是 G（G B D），IV 是 C，V 是 D，vi 是 Em。',
      },
    ],
    quiz: [
      {
        type: 'read',
        music: chordExample('E', 'min', 4, 0, { time: '2/4' }),
        ask: 'chord',
        prompt: '看谱：三个音是 E、G、B。在 C 大调里它是哪一级和弦？',
        options: ['iii：E 小三和弦', 'vi：A 小三和弦', 'ii：D 小三和弦', 'vii°：B 减三和弦'],
        answer: 0,
        explanation: 'E G B 是 E 小三和弦，根音 E 是 C 大调的第 3 级，所以是 iii。',
      },
      {
        type: 'read',
        music: chordExample('D', 'maj', 4, 0, { time: '2/4', key: 'G', jianpuKey: 'G' }),
        ask: 'chord',
        prompt: '看谱：D F♯ A。在 G 大调里它是哪一级和弦？',
        options: ['V：D 大三和弦', 'I：G 大三和弦', 'IV：C 大三和弦', 'ii：A 小三和弦'],
        answer: 0,
        explanation: 'D 是 G 大调的第 5 级（属音），D F♯ A 是 D 大三和弦，所以是 V。',
      },
      {
        type: 'choice',
        prompt: '每个大调里，哪些级数上的和弦是小三和弦？',
        options: ['ii、iii、vi', 'I、IV、V', '只有 vii°', 'I、ii、V'],
        answer: 0,
        explanation: '每个大调都是"三个大、三个小、一个减"：I、IV、V 大，ii、iii、vi 小，vii° 减。',
      },
      {
        type: 'listen',
        sound: sound.chord('A', 'min', 4),
        prompt: '听一听：这个和弦柔和、偏暗。在 C 大调里，它可能是哪一级上的和弦？',
        options: [
          'ii、iii 或 vi（它们都是小三和弦）',
          'I、IV 或 V（它们都是大三和弦）',
          '只能是 vii°（减三和弦）',
          '不可能是 C 大调里的和弦',
        ],
        answer: 0,
        explanation:
          '柔和说明是小三和弦，C 大调里的小三和弦在 ii、iii、vi 上；这个是 Am，也就是 vi。',
      },
      {
        type: 'truefalse',
        prompt: '换到别的大调以后，第 2、3、6 级上的和弦就变成大三和弦了。',
        answer: false,
        explanation:
          '每个大调的级数和弦性质都一样：第 2、3、6 级永远是小三和弦，只有具体的音名随调变化。',
      },
    ],
    handsOn: {
      type: 'piano',
      notes: ['C4', 'E4', 'G4', 'D4', 'F4', 'A4', 'E4', 'G4', 'B4'],
      label:
        '把 C 大调的 I、ii、iii 三个和弦分别拆开弹出：C E G、D F A、E G B，听 I 的明亮和 ii、iii 的柔和。',
    },
  },
  {
    id: 'w6l2',
    week: 6,
    index: 2,
    title: '和弦的三种功能与"回家的路"',
    minutes: 7,
    goal: '知道 I、IV、V 分别代表主、下属、属三种功能，理解 V → I 为什么听起来像回家，会听辨 I–IV–V–I 和 V7 → I。',
    blocks: [
      {
        type: 'text',
        body: '上一课给和弦编了号。这一课来回答一个更实际的问题：这么多和弦，哪个先用、哪个后用，听起来才顺？答案藏在每个和弦的"性格"里——它们各自管着一件事，叫**功能（Function）**。先记最重要的三个：**I、IV、V**。',
      },
      {
        type: 'notation',
        title: 'I → IV → V → I（每个和弦一小节）：离家、走远、到门口、回家',
        music: example(progression('C', [1, 4, 5, 1], 4), { bpm: 80 }),
      },
      {
        type: 'listen',
        title: '听一听：I → IV → V → I',
        items: [{ label: '四个和弦，每个一小节', sound: progressionSound('C', [1, 4, 5, 1], 4) }],
      },
      {
        type: 'list',
        items: [
          '**主功能（I）**：家。最稳定、最安稳，曲子常从它出发，结尾一定要回到它身上。',
          '**下属功能（IV）**：出门走走。它建在第 4 级上（第 4 级在主音往下一个纯五度的位置，所以叫"下属"），听起来平稳，却有一股"离开家、往前走"的劲，常把音乐从 I 带出去。',
          '**属功能（V）**：到家门口。它建在第 5 级（属音）上，和弦里带着导音，站不太稳，最想回到 I。',
        ],
      },
      { type: 'heading', body: 'V → I：最经典的"回家"' },
      {
        type: 'text',
        body: '七个和弦里，**V → I** 是最经典的一步，几乎每首歌的结尾都有它。原因就在 V 和弦里的**导音**：C 大调的 V 是 G B D，中间的 B 是 si，离 do 只有半音，第 3 周说过它最想回到 do。V 走到 I（C E G）时，B 顺理成章地上行半音到 C，G 两个和弦里都有、原地不动——听众就会觉得"到家了"。这种从不稳定的和弦走到稳定和弦的过程，叫**解决（Resolution）**；用来收尾的那几个和弦，叫**终止（Cadence）**。',
      },
      {
        type: 'notation',
        title: 'V → I：B（si）上行半音到 C（do），G（sol）不动',
        music: example(progression('C', [5, 1], 4), { bpm: 80 }),
      },
      {
        type: 'listen',
        title: '听一听：停在 V 上，与回到 I',
        items: [
          {
            label: '停在 V 上：像话没说完',
            sound: [...progressionSound('C', [1, 4], 2), ...progressionSound('C', [5], 4)],
          },
          {
            label: '接着回到 I：到家了',
            sound: [...progressionSound('C', [1, 4, 5], 2), ...progressionSound('C', [1], 4)],
          },
        ],
      },
      { type: 'heading', body: '属七和弦：更想回家' },
      {
        type: 'text',
        body: '第 4 周的属七和弦，其实就是 V 级的"加强版"：C 大调里 V 是 G（G B D），V7 就是 **G7（G B D F）**。多出来的 F 是个不稳定的音，它下行到 E；再加上 B 上行到 C，两股劲一起把和弦推向 I。所以 **V7 → I** 比 V → I 还要"想回家"，是流行歌、儿歌里最常见的结尾之一。歌谱上看到 G7 后面跟着 C，就是这个道理。',
      },
      {
        type: 'notation',
        title: 'V7 → I：G7（G B D F）→ C（C E G）',
        music: example(
          [chord(chordNotes('G', 'dom7', 4).join(' '), 4), degreeChordNote('C', 1, 4)],
          { bpm: 80 },
        ),
      },
      {
        type: 'listen',
        title: '听一听：V → I 与 V7 → I，哪个更想回家？',
        items: [
          { label: 'V → I：G → C', sound: progressionSound('C', [5, 1]) },
          {
            label: 'V7 → I：G7 → C',
            sound: [...sound.chord('G', 'dom7', 4, 2), ...sound.chord('C', 'maj', 4, 2)],
          },
        ],
      },
      {
        type: 'tip',
        body: '其它几个和弦也各有归属：ii（D F A）和 IV（F A C）有两个共同音，常替 IV 干"出门走走"的活；vii°（B D F）和 V（G B D）有两个共同音，常替 V 干"送回家"的活；vi 和 iii 比较柔，常在 I 前后做调剂。现在只要把 I、IV、V 三个的功能记牢，下一课就能看懂常用的和弦进行了。',
      },
    ],
    pitfalls:
      '功能别记反：建在第 5 级上的 V 是"属"，建在第 4 级上的 IV 是"下属"。V 里含导音，所以最想回到 I。',
    keypoints: [
      {
        q: 'I、IV、V 各是什么功能？',
        a: 'I 是主功能（家，最稳定），IV 是下属功能（出门走走，把音乐带离主和弦），V 是属功能（到家门口，最想回到 I）。',
      },
      {
        q: '为什么 V → I 听起来像回家？',
        a: 'V 和弦里有导音（C 大调里是 B），它上行半音到主音 C，G 则两个和弦共用；从不稳定走向稳定，叫解决。',
      },
      {
        q: 'V7 和 V 有什么区别？',
        a: 'V7（如 G7 = G B D F）比 V 多一个七音 F，F 下行到 E，和 B 上行到 C 一起把和弦推向 I，更想回家。',
      },
      {
        q: 'C 大调里 I、IV、V、V7 分别是哪些和弦？',
        a: 'I 是 C（C E G），IV 是 F（F A C），V 是 G（G B D），V7 是 G7（G B D F）。',
      },
      {
        q: 'ii 和 vii° 常常替代谁？',
        a: 'ii 和 IV 有两个共同音，常替 IV；vii° 和 V 有两个共同音，常替 V。',
      },
    ],
    quiz: [
      {
        type: 'read',
        music: example(progression('C', [1, 4, 5, 1]), { bpm: 80 }),
        ask: 'note',
        prompt: '看谱：这四个和弦从左到右是哪一组进行？',
        options: ['I → IV → V → I', 'I → V → vi → IV', 'ii → V → I → IV', 'I → vi → IV → V'],
        answer: 0,
        explanation:
          '四个和弦是 C、F、G、C，在 C 大调里分别是第 1、4、5、1 级，也就是 I → IV → V → I。',
      },
      {
        type: 'read',
        music: chordExample('C', 'dom7', 4, 0, { time: '2/4' }),
        ask: 'chord',
        prompt: '看谱：F 大调的 V 级是 C，这是它的"加强版"。它是什么和弦？',
        options: [
          `${chordName('C', 'dom7')}（${chordSymbol('C', 'dom7')}）`,
          chordName('F', 'maj'),
          chordName('C', 'maj7'),
        ],
        answer: 0,
        explanation: 'C E G B♭ 是 C 属七和弦（C7）；在 F 大调里它是 V7，后面接 F（I）就是"回家"。',
      },
      {
        type: 'choice',
        prompt: '在 C 大调里，"属功能"的和弦是哪一个？它建在第几级上？',
        options: [
          'G（G B D），第 5 级',
          'F（F A C），第 4 级',
          'C（C E G），第 1 级',
          'Am（A C E），第 6 级',
        ],
        answer: 0,
        explanation:
          '属功能和弦建在属音（第 5 级 sol）上，C 大调里就是 G；它里面有导音 B，最想回到 I。',
      },
      {
        type: 'listen',
        sound: [...progressionSound('C', [1, 4], 2), ...progressionSound('C', [5], 4)],
        prompt: '听一听：这段进行 I → IV → V 之后就停住了。给你什么感觉？',
        options: [
          '没回家，像话没说完，还想再听一个和弦',
          '完全安定，可以结束了',
          '从头到尾是同一个和弦',
        ],
        answer: 0,
        explanation: 'V 里有导音，停在这里会有明显的"还没完"的感觉；再接一个 I，才真正安定。',
      },
      {
        type: 'truefalse',
        prompt: 'V → I 时，V 和弦里的导音会下行半音回到主音。',
        answer: false,
        explanation:
          '导音 si 在主音 do 的下面半音，所以它是上行半音到 do；下行的是 V7 里的七音（fa → mi）。',
      },
    ],
    handsOn: {
      type: 'ocarina',
      notes: ['G5', 'A5', 'B5', 'C6'],
      label:
        '用陶笛吹 sol la si do（G5 A5 B5 C6）：从属音出发走到主音，最后 si → do 的半音，就是"回家"的那一步。',
    },
  },
  {
    id: 'w6l3',
    week: 6,
    index: 3,
    title: '三组走遍流行歌的和弦进行',
    minutes: 8,
    goal: '认识三组最常用的和弦进行：I–V–vi–IV、I–vi–IV–V 和 ii–V–I，能听出它们，并能在琴上或陶笛上走一遍。',
    blocks: [
      {
        type: 'text',
        body: '有了级数和功能，现在可以把和弦"连成话"了。一串按顺序排列、一个接一个响的和弦，叫**和弦进行（Chord Progression）**。流行歌的和弦进行看着五花八门，其实翻来覆去就那几组。这一课学三组最有名的——学会它们，你会发现一大半歌曲都"眼熟"。',
      },
      { type: 'heading', body: '第一组：I → V → vi → IV' },
      {
        type: 'notation',
        title: 'I → V → vi → IV：C → G → Am → F（每个和弦两拍，走两遍）',
        music: example(progression('C', [1, 5, 6, 4], 2, 2), { bpm: 80 }),
      },
      {
        type: 'text',
        body: '澳大利亚有一个喜剧乐队，把几十首流行歌串成一首《四和弦之歌》，从头到尾只反复这一组和弦——因为它实在是太常用了。它的性格：开头两个都是明亮的大三和弦，到 vi 忽然一柔，像叹了口气，再落到 IV 上，留一个"还想再来一遍"的口子，于是自然地回到开头。',
      },
      {
        type: 'listen',
        title: '听一听：I → V → vi → IV（每个和弦一小节）',
        items: [{ label: 'C → G → Am → F', sound: progressionSound('C', [1, 5, 6, 4], 4) }],
      },
      { type: 'heading', body: '第二组：I → vi → IV → V（"1645"）' },
      {
        type: 'notation',
        title: 'I → vi → IV → V：C → Am → F → G（每个和弦两拍，走两遍）',
        music: example(progression('C', [1, 6, 4, 5], 2, 2), { bpm: 80 }),
      },
      {
        type: 'text',
        body: '同样四个和弦，换一个开头：先柔（vi）后亮（IV、V），最后停在 V 上，带着"还没到家"的劲，所以特别适合在段落之间来回循环。它是上世纪五十年代大量老歌爱用的进行，华语流行歌里也随处可见。人们常把它简写成 **1645**——1 级、6 级、4 级、5 级。',
      },
      {
        type: 'listen',
        title: '听一听：I → vi → IV → V（每个和弦一小节）',
        items: [{ label: 'C → Am → F → G', sound: progressionSound('C', [1, 6, 4, 5], 4) }],
      },
      { type: 'heading', body: '第三组：ii → V → I（"二五一"）' },
      {
        type: 'notation',
        title: 'ii → V7 → I：Dm → G7 → C',
        music: example(
          [
            ...progression('C', [2], 2),
            chord(chordNotes('G', 'dom7', 4).join(' '), 2),
            degreeChordNote('C', 1, 4),
          ],
          { bpm: 80 },
        ),
      },
      {
        type: 'text',
        body: '这组只有三个和弦，却是爵士乐里最核心的进行，乐手口中的 **"二五一"**。它的妙处在于每一步都顺：ii 和 IV 是一家（下属功能），先把音乐带离 I；接着根音从 D 往上一个纯四度到 G，再到 C——每一步都是"根音往上数纯四度"，正好是五度圈上相邻两个调之间的距离，听起来特别顺理成章。',
      },
      {
        type: 'listen',
        title: '听一听：ii → V7 → I',
        items: [
          {
            label: 'Dm → G7 → C',
            sound: [
              ...sound.chord('D', 'min', 4, 2),
              ...sound.chord('G', 'dom7', 4, 2),
              ...sound.chord('C', 'maj', 4, 4),
            ],
          },
        ],
      },
      {
        type: 'ocarina',
        notes: ['C5', 'G5', 'A5', 'F5'],
        title: '陶笛一次只能吹一个音，那就吹"根音连线"：I → V → vi → IV 就是 C5 G5 A5 F5',
      },
      {
        type: 'tip',
        body: '分辨这几组进行的小窍门：先听第 2 个和弦。I → V → vi → IV 的第 2 个是亮的大三和弦（V），I → vi → IV → V 的第 2 个是柔的小三和弦（vi）；ii → V → I 一开头就是柔的小三和弦。练的时候，钢琴上每个和弦弹四拍，一组进行循环五遍，直到不用想。',
      },
    ],
    pitfalls:
      '三组进行别记混：I → V → vi → IV（《四和弦之歌》）、I → vi → IV → V（1645，最后停在 V 上）、ii → V → I（二五一）。听不准时先听第 2 个和弦是大还是小。',
    keypoints: [
      {
        q: '什么是和弦进行？',
        a: '一串按顺序排列、一个接一个响的和弦；歌曲的和弦背景就是由它循环构成的。',
      },
      {
        q: 'I–V–vi–IV 在 C 大调里是哪四个和弦？为什么有名？',
        a: 'C → G → Am → F；无数流行歌都用它循环，《四和弦之歌》就是靠它把几十首歌串起来的。',
      },
      {
        q: 'I–vi–IV–V（1645）在 C 大调里是哪四个和弦？',
        a: 'C → Am → F → G；先柔后亮，最后停在 V 上，常在段落之间循环，是老歌和华语流行歌里都常见的进行。',
      },
      {
        q: 'ii–V–I（二五一）在 C 大调里是哪三个和弦？',
        a: 'Dm → G7 → C；爵士乐最核心的进行，根音每一步往上数纯四度，听起来特别顺。',
      },
      {
        q: '听不准是哪一组进行时，先听什么？',
        a: '先听第 2 个和弦：是大三和弦（V）就是 I → V → vi → IV；是小三和弦（vi）就是 I → vi → IV → V。',
      },
    ],
    quiz: [
      {
        type: 'listen',
        sound: progressionSound('C', [1, 6, 4, 5], 2),
        prompt: '听一听：这组和弦进行是哪一组？',
        options: [
          'I → vi → IV → V（C → Am → F → G）',
          'I → V → vi → IV（C → G → Am → F）',
          'ii → V7 → I（Dm → G7 → C）',
          'I → IV → V → I（C → F → G → C）',
        ],
        answer: 0,
        explanation: '第 2 个和弦是柔和的小三和弦（Am），最后停在大三和弦 G 上——这是 1645。',
      },
      {
        type: 'listen',
        sound: [
          ...sound.chord('D', 'min', 4, 2),
          ...sound.chord('G', 'dom7', 4, 2),
          ...sound.chord('C', 'maj', 4, 4),
        ],
        prompt: '听一听：这组进行从一个小三和弦出发，最后"回家"了。它是哪一组？',
        options: [
          'ii → V7 → I（Dm → G7 → C）',
          'I → V → vi → IV（C → G → Am → F）',
          'I → IV → V → I（C → F → G → C）',
          'I → vi → IV → V（C → Am → F → G）',
        ],
        answer: 0,
        explanation: '开头是柔的 Dm（ii），中间是带七音的 G7，最后落在 C 上：这就是"二五一"。',
      },
      {
        type: 'read',
        music: chordExample('D', 'min', 4, 0, { time: '2/4' }),
        ask: 'chord',
        prompt: '看谱：D F A 是 C 大调的 ii 级和弦，"二五一"的开头。它是什么和弦？',
        options: [chordName('D', 'min'), chordName('D', 'maj'), chordName('F', 'maj')],
        answer: 0,
        explanation:
          'D 到 F 是小三度，F 到 A 是大三度，所以是 D 小三和弦（Dm）；ii 级在大调里永远是小三和弦。',
      },
      {
        type: 'choice',
        prompt: '《四和弦之歌》从头到尾反复的是哪一组进行？',
        options: ['I → V → vi → IV', 'I → vi → IV → V', 'ii → V → I', 'I → iii → IV → V'],
        answer: 0,
        explanation: '《四和弦之歌》用的是 I → V → vi → IV，在 C 大调里就是 C → G → Am → F。',
      },
      {
        type: 'truefalse',
        prompt: 'ii → V → I 里，ii 级是小三和弦，V 级是大三和弦（加上七音就是属七和弦）。',
        answer: true,
        explanation:
          '对。每个大调里 ii 都是小三和弦（C 大调里是 Dm），V 是大三和弦（G），加上七音就是 G7。',
      },
    ],
    handsOn: {
      type: 'ocarina',
      notes: ['C5', 'G5', 'A5', 'F5', 'C5', 'G5', 'A5', 'F5'],
      label:
        '用陶笛吹 I → V → vi → IV 的"根音连线"：C G A F，反复两遍（陶笛一次只能吹一个音，吹根音就是在"走和弦"）。',
    },
    vocalTip:
      '【跟着和弦哼根音】放一遍 I → V → vi → IV，用"咚"把每个和弦的根音哼出来（C、G、A、F），哼准一个再换下一个。根音是和弦的"底"，能哼准它，以后听歌时就容易听出和弦的走向。声音放低放轻，像敲鼓一样一下一下的。',
  },
  {
    id: 'w6l4',
    week: 6,
    index: 4,
    title: '歌曲结构：主歌、副歌和桥段',
    minutes: 7,
    goal: '知道流行歌通常由前奏、主歌、副歌、桥段、尾奏组成，懂得乐句以 4 小节、8 小节为单位，会听出一首歌的段落。',
    blocks: [
      {
        type: 'text',
        body: '和弦进行像一句话里反复出现的"语法"，但一首歌不是把一组和弦循环到底就完了——它有段落、有起伏，像一篇文章分章节。这一课学流行歌最常见的结构，以后听歌时你就能听出"这里到副歌了"。',
      },
      {
        type: 'table',
        headers: ['段落', '它干什么', '听感'],
        rows: [
          [
            '前奏（Intro）',
            '歌还没开口，先把调、速度和情绪交代清楚',
            '常用后面旋律的片段，或几个和弦',
          ],
          ['主歌（Verse）', '讲故事，歌词每一段都不一样', '音区较低、比较平静，伴奏简单'],
          ['副歌（Chorus）', '全曲最抓人的那几句，歌词每遍都一样', '音区更高、更有力量，伴奏最满'],
          [
            '桥段（Bridge）',
            '唱了几遍主歌和副歌之后换口气',
            '和前面明显不同，常换一组和弦或换个调',
          ],
          ['尾奏（Outro）', '收尾', '常回到前奏的材料，慢慢平静或干脆结束'],
        ],
      },
      {
        type: 'text',
        body: '最常见的顺序是：**前奏 → 主歌 → 副歌 → 主歌 → 副歌 → 桥段 → 副歌 → 尾奏**。如果给段落起字母名字——主歌是 A，副歌是 B，桥段是 C——整首歌就是 A B A B C B。桥段不是必需的，短的民谣、儿歌常常只有主歌，或者主歌加副歌。',
      },
      { type: 'heading', body: '音乐是一句一句来的：4 小节和 8 小节' },
      {
        type: 'text',
        body: '段落由"句子"组成。一首歌里最小的完整句子叫**乐句（Phrase）**，流行歌里通常是 **4 小节**或 **8 小节**，和一组和弦进行的循环长度正好一致；一个主歌往往就是四个乐句、16 小节。听歌时试着数"1 2 3 4 | 1 2 3 4……"，每 4 小节有一个"逗号"，每 8 小节一个"句号"——那正是和弦循环了一圈的地方。',
      },
      {
        type: 'notation',
        title: '一段 8 小节的和弦循环：I → V → vi → IV，每个和弦一小节，走两遍',
        music: example(progression('C', [1, 5, 6, 4], 4, 2), { bpm: 80 }),
      },
      {
        type: 'listen',
        title: '听一听：8 小节的循环，每 4 小节回到 I',
        items: [{ label: 'C G Am F | C G Am F', sound: progressionSound('C', [1, 5, 6, 4], 4, 2) }],
      },
      { type: 'heading', body: '段落不同，和弦也可以不同' },
      {
        type: 'text',
        body: '很多歌的主歌和副歌用同一组进行，靠旋律变高、伴奏变满来"升级"；也有很多歌给副歌换一组进行，或者把同一组进行**换个开头**——比如主歌从 I 开始，副歌却从 IV 开始，一开口就有"升起来了"的感觉。下面是我自己编的两句：主歌句搭在 I → V → vi → IV 上，平稳、以级进为主；副歌句搭在 IV → V → iii → vi 上（这个 4 5 3 6 的顺序在华语流行歌里非常常见），音区更高、一上来就落在高音上。桥段则常常换一个以前没出现过的和弦，甚至把整首歌升高半音，让耳朵一亮，再接最后一遍副歌。',
      },
      {
        type: 'notation',
        title: '主歌句（搭在 I → V → vi → IV 上）：每个音都是"长 短 长—"，音区偏低，像在讲故事',
        music: example(sung(VERSE, VERSE_SOLFEGE), { bpm: 96 }),
      },
      {
        type: 'notation',
        title: '副歌句（搭在 IV → V → iii → vi 上）：音区更高，一开口就落在高音 do 上',
        music: example(sung(CHORUS, CHORUS_SOLFEGE), { bpm: 96 }),
      },
      {
        type: 'listen',
        title: '听一听：主歌句与副歌句',
        items: [
          { label: '主歌句：平稳', sound: play(VERSE) },
          { label: '副歌句：更高、更亮', sound: play(CHORUS) },
          {
            label: '连起来听：主歌 → 副歌',
            sound: [...play(VERSE), { type: 'rest', beats: 2 }, ...play(CHORUS)],
          },
        ],
      },
      {
        type: 'list',
        items: [
          '先找**副歌**：反复出现、歌词一样、最想跟着唱的那段。',
          '再数它循环几小节（通常 4 或 8），听听它是哪一组进行。',
          '留意哪里"变了"：音区升高、伴奏变满、换了和弦——多半就是换段落了。',
          '桥段最容易被忽略：它只出现一次，唱完会接最后一遍副歌。',
        ],
      },
      {
        type: 'tip',
        body: '小练习：挑一首你喜欢的歌，拿张纸，听到一段就记一个字母：A（主歌）、B（副歌）、C（桥段）。听完你会发现，整首歌的"形状"一眼就看清了，而且十有八九是 A B A B C B。',
      },
    ],
    pitfalls:
      '主歌讲故事、每遍歌词不同；副歌最抓人、每遍歌词相同；桥段只出现一次，之后接最后一遍副歌。别把前奏、间奏当成主歌。',
    keypoints: [
      {
        q: '流行歌常见的段落有哪些？',
        a: '前奏、主歌、副歌、桥段、尾奏；主歌讲故事、歌词每遍不同，副歌最抓人、歌词每遍相同，桥段在几遍副歌之后换口气。',
      },
      {
        q: '最常见的歌曲结构顺序是？',
        a: '前奏 → 主歌 → 副歌 → 主歌 → 副歌 → 桥段 → 副歌 → 尾奏；用字母写是 A B A B C B。',
      },
      {
        q: '什么是乐句？流行歌里通常多长？',
        a: '歌曲里最小的完整"句子"，通常 4 小节或 8 小节，和一组和弦进行的循环长度一致。',
      },
      {
        q: '副歌和主歌在和弦上可以怎样不同？',
        a: '可以用同一组进行、靠旋律变高来升级；也可以换一组进行，或把同一组进行换个开头（比如从 IV 开始）。',
      },
      {
        q: '怎样听出一首歌的结构？',
        a: '先找反复出现、歌词相同的副歌，再数它的循环有几小节、是哪组进行；留意哪里音区和伴奏变了，那里就是换段落。',
      },
    ],
    quiz: [
      {
        type: 'choice',
        prompt: '一首歌里，"歌词每遍都一样、最抓人、音区最高"的段落是？',
        options: ['副歌', '主歌', '前奏', '桥段'],
        answer: 0,
        explanation:
          '副歌是全曲最抓人的段落，歌词每遍都一样，音区通常也最高；主歌的歌词每段都不同。',
      },
      {
        type: 'choice',
        prompt: '下面哪个是最常见的流行歌结构？',
        options: [
          '前奏 → 主歌 → 副歌 → 主歌 → 副歌 → 桥段 → 副歌 → 尾奏',
          '前奏 → 桥段 → 主歌 → 副歌 → 尾奏 → 主歌',
          '副歌 → 副歌 → 主歌 → 尾奏',
          '主歌 → 尾奏 → 副歌 → 前奏',
        ],
        answer: 0,
        explanation:
          '最常见的顺序是主歌、副歌来回两遍之后，用桥段换口气，再接最后一遍副歌收尾，也就是 A B A B C B。',
      },
      {
        type: 'listen',
        sound: [...play(VERSE), { type: 'rest', beats: 2 }, ...play(CHORUS)],
        prompt: '听一听：先后两段旋律，第二段和第一段比，哪里变了？',
        options: [
          '第二段更高、更明亮，像从主歌到了副歌',
          '第二段更低、更平静',
          '两段完全一样',
          '第二段换成了小调',
        ],
        answer: 0,
        explanation:
          '第二段一开始就落在高音 do 上，整体音区更高，这正是副歌常见的"升级"方式；两段用的都还是 C 大调的音。',
      },
      {
        type: 'read',
        music: example(progression('C', [1, 5, 6, 4], 4, 2), { bpm: 80 }),
        ask: 'count',
        prompt: '看谱：8 小节里，每个和弦占一小节。I → V → vi → IV 这组进行循环了几遍？',
        options: ['2 遍（每 4 小节一遍）', '1 遍', '4 遍', '8 遍'],
        answer: 0,
        explanation: 'C、G、Am、F 各占一小节，4 小节走完一遍；8 小节里正好走了两遍。',
      },
      {
        type: 'truefalse',
        prompt: '每首歌都必须有桥段。',
        answer: false,
        explanation: '桥段不是必需的；短的民谣、儿歌常常只有主歌，或者主歌加副歌。',
      },
    ],
    handsOn: {
      type: 'piano',
      notes: pitchesOf(VERSE),
      label:
        '弹出主歌句（12 个音，每个都是"长 短 长—"的节奏）：sol sol mi | re mi re | do re mi | la sol fa，它是搭在 I → V → vi → IV 上的。',
    },
    vocalTip:
      '【主歌轻、副歌放】唱主歌时像说话，声音轻而近；到副歌先深吸一口气，让气息多给一点，音量自然放开——是"放"，不是喊。副歌的第一个音像叹气一样送出来，高音反而会更稳。',
  },
  {
    id: 'w6l5',
    week: 6,
    index: 5,
    title: '旋律与和弦：怎样长在一起',
    minutes: 8,
    goal: '知道旋律音分和弦音与和弦外音，强拍多落在和弦音上；会看强拍上的音给简单旋律挑和弦，也会给一组进行编一条旋律。',
    blocks: [
      {
        type: 'text',
        body: '这一周一直在讲和弦，可歌里最让人记住的，是**旋律**——人声唱的那条线。旋律和和弦是什么关系？简单说：**和弦是地面，旋律是在上面走路的脚步**。脚步可以落在任何地方，但每次落地（尤其是重拍）时，脚下最好有一块踏实的地——也就是**和弦里的音**。这一课学两件最实用的事：给旋律配和弦，和给和弦编旋律。',
      },
      { type: 'heading', body: '和弦音与和弦外音' },
      {
        type: 'notation',
        title: '前四个是 C 和弦的和弦音（C、E、G 和高八度的 C），后四个 D、F、A、B 不在 C 和弦里',
        music: example(melody('C4 E4 G4 C5 D4 F4 A4 B4'), { bpm: 90 }),
      },
      {
        type: 'text',
        body: '一小节里响着 C 和弦时，旋律如果唱的是 **C、E、G**，就叫**和弦音（Chord Tone）**：它们和和弦融在一起，听着稳、贴。唱别的音（D、F、A、B）就是**和弦外音**：带一点飘忽、想动的感觉，通常很快走到旁边的和弦音上，像路过的脚步。最常见的两种：**经过音**——从 C 走到 E，中间路过 D（C–D–E）；**辅助音**——出去一步再回来（G–A–G）。它们一般放在弱拍上，让旋律更顺、更有味道。',
      },
      {
        type: 'listen',
        title: '听一听：踩在和弦音上，与路过的音',
        items: [
          {
            label: 'C 和弦配 C–E–G：每一脚都踩在和弦音上',
            sound: [...sound.chordPitches('C4 E4 G4', 2), ...sound.notes('C5 E5 G5', 1)],
          },
          {
            label: '同一小节，旋律 C–D–E：中间的 D 是经过音',
            sound: [...sound.chordPitches('C4 E4 G4', 2), ...sound.notes('C5 D5 E5', 1)],
          },
          {
            label: 'G–A–G：A 是辅助音，出去一步又回来',
            sound: [...sound.chordPitches('C4 E4 G4', 2), ...sound.notes('G4 A4 G4', 1)],
          },
        ],
      },
      { type: 'heading', body: '给旋律配和弦：看强拍' },
      {
        type: 'text',
        body: '想给一段旋律配和弦，办法是：**每一小节先看第 1 拍（强拍）上的音——哪个和弦里有它，就可以考虑哪个和弦**。可选的先从 I、IV、V（再加上 vi）里挑：C 大调里它们是 C（C E G）、F（F A C）、G（G B D）、Am（A C E）。注意有的音同时属于几个和弦：C 在 C 和 F 里都有，E 在 C 和 Am 里都有，G 在 C 和 G 里都有——这时看看小节里别的音偏向哪边，或者两个都试，用耳朵决定。',
      },
      {
        type: 'notation',
        title: '练一练：四小节的第 1 拍分别落在 E、F、B、C 上',
        music: example(sung(HARMONY_MELODY, HARMONY_SOLFEGE), { bpm: 90 }),
      },
      {
        type: 'notation',
        title: '可以配上 I → IV → V → I（C → F → G → C）：强拍上的音都在当前和弦里',
        music: example(progression('C', [1, 4, 5, 1], 4), { bpm: 80 }),
      },
      {
        type: 'text',
        body: '再看那几个不在和弦里的音：第一小节的 la（A）夹在两个 sol 之间，是辅助音；第二小节的 sol（G）从 la 走向 fa，是经过音。它们都在弱拍、一走而过，所以不影响配和弦。',
      },
      { type: 'heading', body: '给和弦编旋律' },
      {
        type: 'text',
        body: '反过来，手里有了和弦进行，怎样编一条旋律？三步：**① 每个和弦的第 1 拍放一个和弦音**（I 上用 C、E、G，V 上用 G、B、D……）；**② 和弦之间用级进连起来**，偶尔跳一下（像 do 到 sol）会更精神；**③ 结尾落回主音 do**（或者属音 sol、中音 mi），让旋律"到家"。还有一个最管用的小窍门：**重复**。编出一个两小节的小片段，换几个音再来一遍，听起来就像"一首歌"了。',
      },
      {
        type: 'notation',
        title:
          '给进行 I → V → vi → IV | I → V → IV → I 编的旋律：每小节一个和弦，第 1 拍都是和弦音；后四小节重复了开头的素材，最后回到 do',
        music: example(sung(MELODY_OVER, MELODY_OVER_SOLFEGE), { bpm: 96 }),
      },
      {
        type: 'listen',
        title: '听一听：旋律，和它下面的和弦',
        items: [
          { label: '只听旋律', sound: play(MELODY_OVER) },
          { label: '只听和弦', sound: progressionSound('C', [1, 5, 6, 4, 1, 5, 4, 1], 4) },
        ],
      },
      {
        type: 'tip',
        body: '配和弦没有唯一答案：同一段旋律，配不同的和弦味道完全不同，这正是编曲的乐趣。刚开始别追求"正确"，先用 I、IV、V 三个试，哪个顺耳用哪个。App 里的钢琴可以几个键一起按：左手按住和弦，右手弹旋律，试一试本课的两条例子。',
      },
    ],
    pitfalls:
      '强拍上的旋律音最好是当前和弦的和弦音；和弦外音（经过音、辅助音）放在弱拍，并很快回到和弦音。配和弦先看每小节第 1 拍，从 I、IV、V（加 vi）里选。',
    keypoints: [
      {
        q: '什么是和弦音、和弦外音？',
        a: '当前和弦里的音叫和弦音，和和弦融在一起、听着稳；不在和弦里的音叫和弦外音，通常在弱拍出现，很快走到相邻的和弦音。',
      },
      {
        q: '经过音和辅助音是什么？',
        a: '经过音：从一个和弦音级进到另一个和弦音，中间路过的音（C–D–E）；辅助音：离开和弦音一步又回到原处（G–A–G）。',
      },
      {
        q: '给旋律配和弦的基本办法是什么？',
        a: '看每小节强拍（第 1 拍）上的音，在 I、IV、V、vi 里挑含有这个音的和弦；一个音可能属于几个和弦，结合小节里别的音和耳朵来选。',
      },
      {
        q: '给和弦进行编旋律的三步是什么？',
        a: '每个和弦的第 1 拍放一个和弦音；和弦之间用级进连接，偶尔小跳；结尾落回主音 do（或 sol、mi）。',
      },
      {
        q: '为什么编旋律要"重复"？',
        a: '重复让人记得住：编出一个两小节的小片段，换几个音再来一遍，旋律就有了"句子"的感觉。',
      },
    ],
    quiz: [
      {
        type: 'read',
        music: example(sung(HARMONY_MELODY, HARMONY_SOLFEGE), { bpm: 90 }),
        ask: 'note',
        prompt: '看谱：第一小节第 1 拍是 E（mi）。这一小节最适合配哪个和弦？',
        options: [
          'C（I 级：C E G，里面有 E）',
          'G（V 级：G B D）',
          'Dm（ii 级：D F A）',
          'Bdim（vii°：B D F）',
        ],
        answer: 0,
        explanation:
          '强拍上的 E 和弱拍上的 G 都是 C 和弦里的音（中间的 A 是辅助音），所以配 C 最贴。',
      },
      {
        type: 'read',
        music: example(sung(HARMONY_MELODY, HARMONY_SOLFEGE), { bpm: 90 }),
        ask: 'note',
        prompt: '看谱：第三小节第 1 拍是 B（mi）。这一小节最适合配哪个和弦？',
        options: [
          'G（V 级：G B D，里面有 B）',
          'C（I 级：C E G）',
          'F（IV 级：F A C）',
          'Am（vi 级：A C E）',
        ],
        answer: 0,
        explanation:
          'B 不在 C、F、Am 里，只在 G 和弦（G B D）里；这一小节的 B、B、A、B 配 G 正合适。',
      },
      {
        type: 'listen',
        sound: [...sound.chordPitches('C4 E4 G4', 2), ...sound.notes('C5 D5 E5', 1)],
        prompt: '听一听：C 和弦之后，旋律 C → D → E，中间的 D 是什么音？',
        options: [
          '经过音：从 C 走向 E 时路过的和弦外音',
          '和弦音',
          '辅助音：出去一步又回到原来的音',
          '导音',
        ],
        answer: 0,
        explanation: 'D 不在 C 和弦里，夹在两个和弦音 C 和 E 之间一走而过，这叫经过音。',
      },
      {
        type: 'truefalse',
        prompt: '给旋律配和弦时，只需要看每小节第 1 拍上的音，后面几拍完全不用管。',
        answer: false,
        explanation:
          '第 1 拍（强拍）最重要，但也要看小节里别的音偏向哪个和弦，最后用耳朵决定；配法不是唯一的。',
      },
      {
        type: 'choice',
        prompt: '给一组和弦进行编旋律时，每个和弦的第 1 拍最好放什么音？',
        options: [
          '这个和弦里的音（和弦音）',
          '离和弦最远的音',
          '随便一个黑键',
          '不管什么和弦都放主音 do',
        ],
        answer: 0,
        explanation: '强拍落在和弦音上，旋律和和弦才贴；弱拍再用经过音、辅助音把它们连起来。',
      },
    ],
    handsOn: {
      type: 'piano',
      notes: pitchesOf(HARMONY_MELODY),
      label:
        '弹出这条待配和弦的旋律（13 个音）：它的四小节分别配 I、IV、V、I，强拍落在 E、F、B、C 上。弹熟后试着左手按住 C、F、G 这些和弦，右手再弹一遍。',
    },
    vocalTip:
      '【唱自己编的旋律】放一组 I → IV → V → I 的和弦（或者在心里想着它），只用 C 大调的音随手哼，强拍上尽量哼和弦里的音。哼不出来就先用"啦"。不用怕不好听——即兴唱出来的那一句，往往就是下一句的灵感。声音放松，像说话一样。',
  },
]
