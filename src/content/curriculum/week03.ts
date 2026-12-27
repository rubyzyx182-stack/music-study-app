import type { Lesson, NotationNote } from '../types'
import {
  example,
  intervalBetween,
  intervalExample,
  melody,
  scaleExample,
  sound,
  timed,
} from '../helpers'

// 第 3 周 · 音程与 C 大调
// 两个音之间有多远——音程，以及第一条音阶：C 大调。
// 音程名称一律由 intervalBetween 得出或对照核对；看谱题的正确选项直接用它生成，不会和谱例对不上。
// 陶笛按 12 孔 AC 陶笛讲解（音域 A4–F6），动手任务只用 C5–C6 这一段。

/** 给带时值的简写配上小字（唱名），按顺序一一对应 */
function sung(spec: string, syllables: string): NotationNote[] {
  const words = syllables.trim().split(/\s+/)
  return timed(spec).map((n, i) => (n.rest ? n : { ...n, lyric: words[i] }))
}

// 公有领域旋律
// 《两只老虎》1 2 3 1 | 1 2 3 1 | 3 4 5 – | 3 4 5 –
const TWO_TIGERS = 'C4 D4 E4 C4 C4 D4 E4 C4 E4 F4 G4:2 E4 F4 G4:2'
// 音阶上行：前四小节停在 si 上（没回家），后四小节回到 do
const UP_TO_SI = 'C4:2 D4:2 E4:2 F4:2 G4:2 A4:2 B4:4'
const UP_TO_DO = 'C4:2 D4:2 E4:2 F4:2 G4:2 A4:2 B4:2 C5:2'

export const week03: Lesson[] = [
  {
    id: 'w3l1',
    week: 3,
    index: 1,
    title: '音程：两个音之间有多远',
    minutes: 6,
    goal: '知道音程是两个音之间的距离，学会用"度数"给音程起名字，分清先后响的旋律音程和同时响的和声音程。',
    blocks: [
      {
        type: 'text',
        body: '前两周我们一直盯着单个音看：它有多高、有多长。可音乐里的音从来不是孤零零响的，音和音之间有"距离"——这个距离叫**音程（Interval）**。为什么要学它？因为唱歌时从一个音跳到另一个音、弹琴时手要跨多远、以后学音阶和和弦，全都是在用音程量距离。你可以把音程当成接下来的"尺子"：先把尺子认熟，后面量什么都顺手。',
      },
      { type: 'heading', body: '两种音程：先后响，还是同时响' },
      {
        type: 'text',
        body: '两个音**先后**出现，像上楼梯，叫**旋律音程（Melodic Interval）**；两个音**同时**响，像两个人一起唱，叫**和声音程（Harmonic Interval）**。距离是同一个距离，只是一个用时间分开，一个叠在一起。听一听下面两组，都是 C 到 G。',
      },
      {
        type: 'listen',
        title: '听一听：同样的两个音，先后与同时',
        items: [
          { label: '旋律音程：C → G，一前一后', sound: sound.interval('C4', 'G4', true, 1) },
          { label: '和声音程：C 和 G 同时响', sound: sound.interval('C4', 'G4', false, 2) },
        ],
      },
      {
        type: 'notation',
        title: '旋律音程 C → G：两个音一前一后',
        music: intervalExample('C4', 'G4', { time: '2/4' }),
      },
      {
        type: 'notation',
        title: '和声音程 C–G：两个音上下摞在一起，同时响',
        music: intervalExample('C4', 'G4', { melodic: false, time: '2/4', showJianpu: false }),
      },
      { type: 'heading', body: '度数：音程的"姓"' },
      {
        type: 'text',
        body: '量距离的第一步是**数音级**：从一个音数到另一个音，**头尾都算进去**，数到几就叫"几度"。C 到 D：C、D，一共两个音，是**二度**；C 到 E 是三度，C 到 F 四度，C 到 G 五度，C 到 A 六度，C 到 B 七度；C 到下一个 C 是**八度**——第 1 周说"数到第八个白键"，数的就是这个。同一个音到自己（C 到 C），则叫**一度**。',
      },
      {
        type: 'notation',
        title: '从 C 出发：数到第几个音，就是几度',
        music: example(
          melody('C4 C4 C4 D4 C4 E4 C4 F4 C4 G4 C4 A4 C4 B4 C4 C5', 1, [
            'C',
            '一度',
            'C',
            '二度',
            'C',
            '三度',
            'C',
            '四度',
            'C',
            '五度',
            'C',
            '六度',
            'C',
            '七度',
            'C',
            '八度',
          ]),
          { bpm: 90 },
        ),
      },
      {
        type: 'text',
        body: '有一个关键点：**数度数只看音名（字母），不看黑白键**。C 到 E 是三度，C 到 E♭ 也还是三度——E♭ 只是把 E 降低了一点，名字里仍然是 E，数起来位置没变；同样，C 到 F♯ 是四度。所以度数只回答"隔了几个音级"，不回答"隔了几个半音"。半音数留到下一课，它决定音程的"大小"。',
      },
      {
        type: 'keyboard',
        notes: ['C4', 'E4', 'Eb4'],
        title: 'C 到 E 和 C 到 E♭：都是三度（差的那个半音，下一课讲）',
      },
      {
        type: 'tip',
        body: '看五线谱时，度数可以直接"数格子"：一个音在线上、另一个在紧挨着的间里，是二度；两个音都在线上（或都在间里）而中间隔着一个，是三度。E–G 是从线跳到相邻的线，F–A 是从间跳到相邻的间，都是三度。',
      },
    ],
    pitfalls:
      '数度数时别忘了把起点也算进去：C 到 D 一共两个音，是二度，不是"一度"。度数只看音名，不看黑白键：C–E 和 C–E♭ 都是三度。',
    keypoints: [
      { q: '什么是音程？', a: '两个音之间的距离；它是后面学音阶、和弦时用来"量远近"的尺子。' },
      {
        q: '旋律音程与和声音程有什么区别？',
        a: '旋律音程的两个音先后出现（像上楼梯）；和声音程的两个音同时响起（像两个人一起唱）。',
      },
      {
        q: '度数怎么数？',
        a: '从一个音数到另一个音，头尾都算进去，数到几就是几度：C–D 二度、C–E 三度……C 到下一个 C 是八度；同一个音到自己是一度。',
      },
      {
        q: 'C 到 E 和 C 到 E♭ 的度数一样吗？',
        a: '一样，都是三度。度数只看音名，不看有没有升降号；半音数的差别留给"性质"去区分。',
      },
      {
        q: '在五线谱上怎样快速看出二度和三度？',
        a: '一个音在线上、另一个在紧挨着的间里，是二度；同在线上（或同在间里）而隔开一个位置，是三度。',
      },
    ],
    quiz: [
      {
        type: 'choice',
        prompt: '音程指的是什么？',
        options: ['两个音之间的距离', '一个音持续多久', '一个音有多高', '两个音的音量差别'],
        answer: 0,
        explanation: '音程（Interval）就是两个音之间的距离，是后面学音阶、和弦的"尺子"。',
      },
      {
        type: 'choice',
        prompt: '从 C 数到 A，把 C 和 A 都算进去，是几度？',
        options: ['六度', '五度', '七度', '四度'],
        answer: 0,
        explanation: 'C、D、E、F、G、A 一共六个音，所以是六度。',
      },
      {
        type: 'truefalse',
        prompt: 'C 到 E♭（降 E）不再是三度。',
        answer: false,
        explanation:
          '度数只看音名：E♭ 仍然是 E，所以 C 到 E♭ 还是三度。它只是比 C 到 E 少了一个半音，这个差别下一课讲。',
      },
      {
        type: 'read',
        music: intervalExample('F4', 'A4', { time: '2/4' }),
        ask: 'interval',
        prompt: '看谱：从 F 数到 A 是几度？（选项里只有一个度数对得上）',
        options: ['大三度', '大二度', '纯四度', '纯五度'],
        answer: 0,
        explanation:
          'F、G、A 一共三个音，是三度。它和 do–mi 一样宽（4 个半音），完整名字叫大三度——"大"是怎么来的，下一课揭晓。',
      },
      {
        type: 'listen',
        sound: sound.interval('C4', 'G4', false, 2),
        prompt: '听一听：这两个音是怎样出现的？',
        options: ['同时响起（和声音程）', '一前一后（旋律音程）'],
        answer: 0,
        explanation: '两个音叠在一起响，是和声音程；如果先 C 后 G，就是旋律音程。',
      },
    ],
    handsOn: {
      type: 'piano',
      notes: ['C4', 'D4', 'C4', 'E4', 'C4', 'G4', 'C4', 'C5'],
      label:
        '从 C4 出发，依次弹出二度（C4 D4）、三度（C4 E4）、五度（C4 G4）和八度（C4 C5），一边弹一边数"一共数到几个音"。',
    },
    vocalTip:
      '【模唱音程】放一遍 do → sol（C4 → G4），先用"啦"跟着哼一遍，再换成唱名。唱第二个音之前先在心里想好它的高度，用气息把声音"推"上去，别用嗓子去够——往上跳的时候，越放松越唱得准。',
  },
  {
    id: 'w3l2',
    week: 3,
    index: 2,
    title: '音程的性质：大、小、纯',
    minutes: 7,
    goal: '知道同样度数的音程可以不一样宽，由半音数分成大、小、纯三类，记住从 do 出发的七个音程，听得出大小三度的差别。',
    blocks: [
      {
        type: 'text',
        body: '上一课学会了数度数，可只说"三度"还不够准确。在键盘上弹一下 C–E，再弹一下 E–G：都是三度，都数了三个音级，但 C–E 明显更宽——中间有 4 个半音，E–G 只有 3 个。所以要给一个音程起完整的名字，得用两部分：**度数 + 性质**。度数是"姓"，说明隔了几个音级；性质是"名"，说明隔了几个**半音**。',
      },
      {
        type: 'keyboard',
        notes: ['C4', 'E4', 'G4'],
        title: 'C–E 和 E–G 都是三度，但 C–E 多一个半音',
      },
      {
        type: 'notation',
        title: '两个三度：C–E 宽一些，E–G 窄一些',
        music: example(melody('C4 E4 E4 G4')),
      },
      {
        type: 'listen',
        title: '听一听：宽三度与窄三度',
        items: [
          { label: 'C → E：4 个半音', sound: sound.interval('C4', 'E4', true, 1) },
          { label: 'E → G：3 个半音', sound: sound.interval('E4', 'G4', true, 1) },
        ],
      },
      {
        type: 'text',
        body: '二度、三度、六度、七度这几类音程，每一类都有**大（Major）**和**小（Minor）**两个版本，规律只有一句：**大的多一个半音，小的少一个半音**。大二度 2 个半音（C–D），小二度 1 个半音（E–F）；大三度 4 个半音，小三度 3 个半音；大六度 9 个，小六度 8 个；大七度 11 个，小七度 10 个。',
      },
      { type: 'heading', body: '纯：不分大小的音程' },
      {
        type: 'text',
        body: '一度、四度、五度、八度呢？它们通常只有一副样子，不分大小，叫**纯（Perfect）**：纯一度 0 个半音（同一个音），纯四度 5 个半音（C–F），纯五度 7 个半音（C–G），纯八度 12 个半音。为什么叫"纯"？传统上认为它们最融合、最平稳，不分"大""小"——尤其是八度和五度，两个音像一家人，几乎分不开。',
      },
      {
        type: 'table',
        headers: ['度数', '性质', '半音数', '白键上的例子'],
        rows: [
          ['一度', '纯', '0', 'C–C'],
          ['二度', '大 / 小', '2 / 1', 'C–D / E–F'],
          ['三度', '大 / 小', '4 / 3', 'C–E / E–G'],
          ['四度', '纯', '5', 'C–F'],
          ['五度', '纯', '7', 'C–G'],
          ['六度', '大 / 小', '9 / 8', 'C–A / E–C（上行）'],
          ['七度', '大 / 小', '11 / 10', 'C–B / D–C（上行）'],
          ['八度', '纯', '12', 'C–C（高一个八度）'],
        ],
      },
      { type: 'heading', body: '从 do 出发的七个音程' },
      {
        type: 'text',
        body: '把 do 到音阶每一个音的距离量一遍（音阶下一课正式学，先借用这七个音）：do–re **大二度**、do–mi **大三度**、do–fa **纯四度**、do–sol **纯五度**、do–la **大六度**、do–si **大七度**、do–do **纯八度**。注意一个好用的规律：**从 do 出发，二、三、六、七度全是"大"，四、五、八度全是"纯"**。以后判断一个音程，常常就是拿它和"从 do 出发的那个"比一比：一样宽就是大（或纯），窄一个半音就是小。',
      },
      {
        type: 'notation',
        title: '从 do 出发：一度到八度，依次量一遍',
        music: example(
          melody('C4 D4 C4 E4 C4 F4 C4 G4 C4 A4 C4 B4 C4 C5', 1, [
            'do',
            '大二度',
            'do',
            '大三度',
            'do',
            '纯四度',
            'do',
            '纯五度',
            'do',
            '大六度',
            'do',
            '大七度',
            'do',
            '纯八度',
          ]),
          { time: '2/4', bpm: 90 },
        ),
      },
      {
        type: 'text',
        body: '那"小"的音程藏在哪？换个出发点，从 E 往上量：E–F **小二度**、E–G **小三度**、E–C（上行）**小六度**、E–D（上行）**小七度**。和上面对照着看：同样是三度，E–G 比 do–mi 少了一个半音，所以叫"小"。在白键上，先记熟这几个最常见的小音程就够了：**E–F 和 B–C 是小二度；D–F、E–G、A–C 是小三度**。',
      },
      {
        type: 'listen',
        title: '听一听：大与小，只差一个半音',
        items: [
          { label: '大二度：C → D', sound: sound.interval('C4', 'D4', true, 1) },
          { label: '小二度：C → D♭', sound: sound.interval('C4', 'Db4', true, 1) },
          { label: '大三度：C → E', sound: sound.interval('C4', 'E4', true, 1) },
          { label: '小三度：C → E♭', sound: sound.interval('C4', 'Eb4', true, 1) },
        ],
      },
      {
        type: 'tip',
        body: '记一句口诀就够了："一四五八纯，二三六七有大小。"另外提醒一下："大"不是"音更高"，而是"多半音"——大三度比小三度宽一个半音，就这么简单。',
      },
    ],
    pitfalls:
      '"大""小"说的是半音数，不是音高：大三度比小三度多一个半音。四、五、八度不分大小，叫"纯"。',
    keypoints: [
      {
        q: '音程的完整名字由哪两部分组成？',
        a: '度数 + 性质。度数看数了几个音级，性质看半音数（大、小、纯等）。',
      },
      {
        q: '哪些度数分大小？哪些是纯的？',
        a: '二、三、六、七度分大和小；一、四、五、八度是纯的，不分大小。',
      },
      {
        q: '大音程和小音程差多少？',
        a: '差一个半音，大的多一个半音：大二度 2 个半音、小二度 1 个；大三度 4 个、小三度 3 个；大六度 9 个、小六度 8 个；大七度 11 个、小七度 10 个。',
      },
      {
        q: '从 do 出发的七个音程分别是什么？',
        a: 'do–re 大二度、do–mi 大三度、do–fa 纯四度、do–sol 纯五度、do–la 大六度、do–si 大七度、do–do 纯八度。',
      },
      {
        q: '白键上常见的小音程有哪些？',
        a: 'E–F、B–C 是小二度；D–F、E–G、A–C 是小三度；上行 E–C 是小六度，上行 D–C 是小七度。',
      },
    ],
    quiz: [
      {
        type: 'read',
        music: intervalExample('E4', 'G4', { time: '2/4' }),
        ask: 'interval',
        prompt: '看谱：E 到 G 是什么音程？',
        options: [
          intervalBetween('E4', 'G4').name,
          intervalBetween('C4', 'E4').name,
          intervalBetween('E4', 'F4').name,
        ],
        answer: 0,
        explanation:
          'E、F、G 三个音级，是三度；E 到 G 只有 3 个半音，比大三度少一个，所以是小三度。',
      },
      {
        type: 'read',
        music: intervalExample('C4', 'A4', { time: '2/4' }),
        ask: 'interval',
        prompt: '看谱：从 do 到 la（C 到 A）是什么音程？',
        options: [
          intervalBetween('C4', 'A4').name,
          intervalBetween('C4', 'G4').name,
          intervalBetween('C4', 'F4').name,
        ],
        answer: 0,
        explanation: 'C 到 A 数了六个音级，9 个半音，是大六度——从 do 出发的六度都是大六度。',
      },
      {
        type: 'choice',
        prompt: '下面哪一组音程都是"纯"的？',
        options: [
          '纯四度、纯五度、纯八度',
          '大二度、大三度、大六度',
          '小二度、小三度、小六度',
          '大三度、纯五度、大七度',
        ],
        answer: 0,
        explanation: '一、四、五、八度不分大小，叫"纯"；二、三、六、七度才分大和小。',
      },
      {
        type: 'truefalse',
        prompt: '大三度比小三度多一个半音。',
        answer: true,
        explanation: '对。大的多一个半音：大三度 4 个半音，小三度 3 个半音。',
      },
      {
        type: 'listen',
        sound: sound.interval('C4', 'E4', true, 1),
        prompt: '听一听：从 C 出发的这个音程，和 do–mi 一样宽。它是什么音程？',
        options: ['大三度', '小三度', '纯四度', '纯五度'],
        answer: 0,
        explanation: 'C 到 E 有 4 个半音，是大三度；如果窄一个半音（C 到 E♭），就是小三度。',
      },
    ],
    handsOn: {
      type: 'piano',
      notes: ['C4', 'D4', 'E4', 'F4', 'C4', 'E4', 'E4', 'G4'],
      label:
        '依次弹出四对音：C–D（大二度）、E–F（小二度）、C–E（大三度）、E–G（小三度），用耳朵比较宽和窄。',
    },
  },
  {
    id: 'w3l3',
    week: 3,
    index: 3,
    title: '增、减与三全音',
    minutes: 7,
    goal: '知道比"大"或"纯"多半音是增、比"小"或"纯"少半音是减，认识三全音，学会按半音数查音程名，并分清协和与不协和。',
    blocks: [
      {
        type: 'text',
        body: '上一课的"大、小、纯"已经能叫出大多数音程的名字，可键盘上一个八度有 12 个半音，总有几个距离对不上号。它们就是**增（Augmented）**和**减（Diminished）**。名字听着唬人，规则只有一句：**比"大"或"纯"多一个半音，叫"增"；比"小"或"纯"少一个半音，叫"减"。**',
      },
      {
        type: 'table',
        headers: ['原来的音程', '多一个半音 → 增', '少一个半音 → 减'],
        rows: [
          ['纯四度：C–F（5 个半音）', '增四度：C–F♯（6 个半音）', '减四度：很少用到'],
          ['纯五度：C–G（7 个半音）', '增五度：C–G♯（8 个半音）', '减五度：C–G♭（6 个半音）'],
        ],
      },
      {
        type: 'text',
        body: '二、三、六、七度也一样：大音程再多半音是增，小音程再少半音是减。不过除了下面要讲的三全音，其它的增减音程在初学阶段很少碰到，认得"增""减"这两个字的意思就够了。',
      },
      {
        type: 'notation',
        title: '增四度（C → F♯）与增五度（C → G♯）',
        music: example(melody('C4 F#4 C4 G#4'), { bpm: 90 }),
      },
      { type: 'heading', body: '三全音：正好 6 个半音' },
      {
        type: 'text',
        body: '有一个距离值得单独记住：**正好 6 个半音**，也就是半个八度。它有两个名字：从 F 到 B，数起来是四个音级，叫**增四度**；从 B 到 F，数起来是五个音级，叫**减五度**——名字不同，宽度一模一样。因为它等于三个全音，所以叫**三全音（Tritone）**。听感上它最"别扭"：不协和、站不稳，好像非要往哪边挪一下才舒服。白键上只有 F–B 和 B–F 这一对，记住这一处就行。',
      },
      {
        type: 'notation',
        title: '减五度：B → F（白键上的三全音）',
        music: intervalExample('B4', 'F5', { time: '2/4' }),
      },
      {
        type: 'listen',
        title: '听一听：三全音与纯五度',
        items: [
          { label: '增四度：F → B（三全音）', sound: sound.interval('F4', 'B4', true, 1) },
          { label: '减五度：B → F（三全音）', sound: sound.interval('B4', 'F5', true, 1) },
          { label: '对比，纯五度：C → G（稳定）', sound: sound.interval('C4', 'G4', true, 1) },
        ],
      },
      { type: 'heading', body: '半音数速查表' },
      {
        type: 'text',
        body: '到这里，一个八度以内的常用音程就认齐了。最实用的办法是**记住每个半音数对应的名字**：遇到一个音程，先数半音，再查表。同一格有时还有别的写法（比如 8 个半音也可以写成 C–G♯，叫增五度），表里列的是最常用的那一个。',
      },
      {
        type: 'table',
        headers: ['半音数', '音程', '从 C4 往上', '协和程度'],
        rows: [
          ['0', '纯一度', 'C', '完全协和'],
          ['1', '小二度', 'D♭', '不协和'],
          ['2', '大二度', 'D', '不协和'],
          ['3', '小三度', 'E♭', '不完全协和'],
          ['4', '大三度', 'E', '不完全协和'],
          ['5', '纯四度', 'F', '完全协和'],
          ['6', '三全音（增四度 / 减五度）', 'F♯ 或 G♭', '不协和'],
          ['7', '纯五度', 'G', '完全协和'],
          ['8', '小六度', 'A♭', '不完全协和'],
          ['9', '大六度', 'A', '不完全协和'],
          ['10', '小七度', 'B♭', '不协和'],
          ['11', '大七度', 'B', '不协和'],
          ['12', '纯八度', 'C（高一个八度）', '完全协和'],
        ],
      },
      {
        type: 'text',
        body: '最后一列说的是听感。听起来**融洽、平稳**的叫**协和音程**：纯一度、纯四度、纯五度、纯八度最融合，大、小三度和六度也协和，只是多了一点色彩。听起来**有摩擦、紧张**的叫**不协和音程**：大二度、小二度、大七度、小七度、三全音，以及各种增减音程。不协和不等于"难听"，它是音乐的张力来源——先紧张，再回到协和，才有"松一口气"的感觉。',
      },
      {
        type: 'tip',
        body: '数半音的小窍门：在键盘上一个键一个键地数，黑键也算。比如 C 到 G：C♯（1）、D（2）、D♯（3）、E（4）、F（5）、F♯（6）、G（7），一共 7 个半音。或者用全音凑：C–D、D–E 各 2 个，E–F 1 个，F–G 2 个，2 + 2 + 1 + 2 = 7。',
      },
    ],
    pitfalls:
      '增减音程先记三全音就够：F–B 是增四度，B–F 是减五度，都是 6 个半音。"增"是多半音，"减"是少半音，别记反。',
    keypoints: [
      {
        q: '什么是增音程、减音程？',
        a: '比"大"或"纯"多一个半音是增（如 C–F♯ 增四度、C–G♯ 增五度）；比"小"或"纯"少一个半音是减（如 C–G♭ 减五度）。',
      },
      {
        q: '什么是三全音？',
        a: '正好 6 个半音（三个全音）的距离，正好是半个八度。它有两个名字：F–B 是增四度，B–F 是减五度；听感紧张、不稳定。',
      },
      { q: '白键上哪一对音是三全音？', a: 'F–B（增四度）和 B–F（减五度），只有这一处。' },
      {
        q: '常用音程各有多少个半音？',
        a: '小二度 1、大二度 2、小三度 3、大三度 4、纯四度 5、三全音 6、纯五度 7、小六度 8、大六度 9、小七度 10、大七度 11、纯八度 12。',
      },
      {
        q: '协和音程和不协和音程怎样分？',
        a: '纯一度、纯四度、纯五度、纯八度是完全协和；大小三度、大小六度是不完全协和；大小二度、大小七度、三全音和增减音程是不协和。',
      },
    ],
    quiz: [
      {
        type: 'read',
        music: intervalExample('F4', 'B4', { time: '2/4' }),
        ask: 'interval',
        prompt: '看谱：F 到 B 是什么音程？',
        options: ['增四度（三全音）', '纯四度', '纯五度', '减四度'],
        answer: 0,
        explanation:
          'F、G、A、B 四个音级，是四度；但 F 到 B 有 6 个半音，比纯四度多一个，所以是增四度——也就是三全音。',
      },
      {
        type: 'read',
        music: intervalExample('C4', 'G#4', { time: '2/4' }),
        ask: 'interval',
        prompt: '看谱：C 到 G♯ 比纯五度多了一个半音，它叫什么？',
        options: ['增五度', '纯五度', '大六度', '减五度'],
        answer: 0,
        explanation: 'C 到 G 是纯五度，把 G 升高半音，距离多了一个半音（8 个半音），就叫增五度。',
      },
      {
        type: 'choice',
        prompt: '三全音有多少个半音？',
        options: ['6 个', '5 个', '7 个', '3 个'],
        answer: 0,
        explanation: '三全音 = 三个全音 = 6 个半音，正好是半个八度；白键上的 F–B 和 B–F 就是它。',
      },
      {
        type: 'truefalse',
        prompt: '不协和音程就是难听的音程，音乐里应该避免。',
        answer: false,
        explanation: '不协和是紧张感，不是难听。音乐需要先紧张、再回到协和，才有"松一口气"的效果。',
      },
      {
        type: 'listen',
        sound: sound.interval('B4', 'F5', true, 1),
        prompt: '听一听：这个音程听起来紧张、站不稳。它最可能是？',
        options: ['三全音（减五度）', '纯五度', '纯八度', '大三度'],
        answer: 0,
        explanation: 'B 到 F 是 6 个半音的减五度，和增四度一样宽，都是三全音，听感最"别扭"。',
      },
    ],
    handsOn: {
      type: 'piano',
      notes: ['F4', 'B4', 'C4', 'F#4', 'C4', 'Gb4', 'C4', 'G4'],
      label:
        '弹出三全音：先弹 F4 → B4（白键上的增四度），再弹 C4 → F♯4（增四度）和 C4 → G♭4（减五度）——三个都是 6 个半音；最后弹 C4 → G4（纯五度）对比一下稳定感。',
    },
  },
  {
    id: 'w3l4',
    week: 3,
    index: 4,
    title: 'C 大调音阶：全全半全全全半',
    minutes: 6,
    goal: '知道音阶是一串按固定规律排好的音，记住 C 大调音阶就是 C 到 C 的白键，能说出"全全半全全全半"并找到两处半音。',
    blocks: [
      {
        type: 'text',
        body: '有了音程这把尺子，现在可以来量"一串音"了。把一组音按高低排好，并且让相邻音之间的距离遵循固定的规律，这样的一串音叫**音阶（Scale）**。它像音乐的"字母表"：一首曲子用的音，大多从某一个音阶里挑出来。我们先学最基础的一条——**C 大调音阶（C Major Scale）**。',
      },
      {
        type: 'notation',
        title: 'C 大调音阶：从 C4 到 C5，全是白键',
        music: scaleExample('C', 'major', 4, { bpm: 100 }),
      },
      {
        type: 'text',
        body: '这条音阶你其实早就认识：从中央 C 出发只弹白键，一直弹到高一个八度的 C——do re mi fa sol la si do，七个白键再加一次 do，一共八个音。出发和结束的这个 C 最重要，叫**主音（Tonic）**：整条音阶、乃至整个调，都围着它转，一首曲子的结尾多半会落回它身上。"C 大调"这三个字的意思就是：**主音是 C 的大调音阶**。',
      },
      {
        type: 'keyboard',
        notes: ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'],
        title: 'C 大调音阶：八个白键',
      },
      { type: 'heading', body: '量一量：每一步有多大' },
      {
        type: 'text',
        body: '用上一课的尺子量相邻两个音：C–D 全音、D–E 全音、E–F **半音**、F–G 全音、G–A 全音、A–B 全音、B–C **半音**。写成口诀就是：**全 全 半 全 全 全 半**。半音只出现在两处——**mi–fa（E–F）和 si–do（B–C）**，正好就是第 1 周说的"两个白键紧挨着"的那两处；其它五步都是中间隔着一个黑键的全音。',
      },
      {
        type: 'notation',
        title: '两处半音：E–F 与 B–C（白键挨着白键）',
        music: example(timed('E4 F4 E4 F4 B4 C5 B4 C5'), { bpm: 90 }),
      },
      {
        type: 'listen',
        title: '听一听：整条音阶，和两处半音',
        items: [
          { label: 'C 大调音阶上行', sound: sound.scale('C', 'major', 4) },
          { label: '半音：E → F', sound: sound.interval('E4', 'F4', true, 1) },
          { label: '半音：B → C', sound: sound.interval('B4', 'C5', true, 1) },
          { label: '对比，全音：C → D', sound: sound.interval('C4', 'D4', true, 1) },
        ],
      },
      { type: 'heading', body: '这条口诀为什么值得背' },
      {
        type: 'text',
        body: '**全全半全全全半**是大调音阶的"配方"。它值得背下来，是因为：第一，从**任何一个音**出发，按这个配方走一遍，都能得到一个新的大调音阶——第 5 周我们会从 G 和 F 出发试试，那时就需要黑键来凑出半音了；第二，反过来，看到一条陌生的音阶，拿口诀一对，就能判断它是不是大调。现在不用想太多，先把 C 大调这一条记熟，能一边弹一边念口诀。',
      },
      {
        type: 'text',
        body: '简谱里，C 大调音阶写成 1 2 3 4 5 6 7，再加上面带点的 1（1=C）。"1=C"说的正是"主音是 C"。下面这条上去再下来，跟着唱一遍。',
      },
      {
        type: 'notation',
        title: 'C 大调音阶：上行与下行（1=C）',
        music: example(melody('C4 D4 E4 F4 G4 A4 B4 C5 C5 B4 A4 G4 F4 E4 D4 C4'), { bpm: 90 }),
      },
      {
        type: 'tip',
        body: '练音阶时别只顾手指：一边弹一边唱唱名，嘴里念"全全半全全全半"，速度放到慢，听清每一个音。至于正式的指法（哪个手指弹哪个音），第 7 周会讲，现在用一个手指点着弹也完全可以。',
      },
    ],
    pitfalls:
      '大调口诀是"全全半全全全半"，半音在第 3–4 步（E–F）和第 7–8 步（B–C），别记成开头就是半音。1=C 的意思是主音是 C。',
    keypoints: [
      {
        q: '什么是音阶？',
        a: '一串按高低排好、相邻音之间的距离遵循固定规律的音；一首曲子用的音大多从某个音阶里来。',
      },
      {
        q: 'C 大调音阶是哪些音？',
        a: 'C D E F G A B C，从 C 到高一个八度的 C，全是白键；主音是 C。',
      },
      {
        q: '什么是主音？',
        a: '音阶出发和结束的那个音，整条音阶和整个调都围着它转；"C 大调"就是说主音是 C。',
      },
      {
        q: '大调音阶的口诀是什么？半音在哪两步？',
        a: '全 全 半 全 全 全 半；半音在第 3–4 步（E–F，mi–fa）和第 7–8 步（B–C，si–do）。',
      },
      {
        q: '1=C 的简谱里，C 大调音阶怎么写？',
        a: '1 2 3 4 5 6 7，再加上面带点的 1；数字 1 就是主音 C。',
      },
    ],
    quiz: [
      {
        type: 'read',
        music: scaleExample('C', 'major', 4),
        ask: 'scale',
        prompt: '看谱：这条音阶是什么调式？',
        options: ['C 大调音阶', 'a 小调音阶', 'G 大调音阶', '半音阶'],
        answer: 0,
        explanation: '从 C 出发回到 C，全是白键，全半音排列是全全半全全全半，是 C 大调音阶。',
      },
      {
        type: 'choice',
        prompt: '大调音阶的全音、半音口诀是？',
        options: [
          '全 全 半 全 全 全 半',
          '全 半 全 全 半 全 全',
          '全 全 全 半 全 全 半',
          '半 全 全 全 全 半 全',
        ],
        answer: 0,
        explanation: '大调从主音出发是全全半全全全半，半音正好落在 mi–fa 和 si–do 之间。',
      },
      {
        type: 'choice',
        prompt: 'C 大调音阶里，哪两对相邻的音之间是半音？',
        options: ['E–F 和 B–C', 'C–D 和 E–F', 'G–A 和 B–C', 'D–E 和 F–G'],
        answer: 0,
        explanation:
          'E–F 和 B–C 之间没有黑键，是紧挨着的白键，所以是半音；其余相邻的白键之间都隔着一个黑键，是全音。',
      },
      {
        type: 'truefalse',
        prompt: 'C 大调音阶用到了 F♯ 和 B♭ 这两个黑键。',
        answer: false,
        explanation:
          'C 大调音阶全是白键，一个黑键也没有。F♯ 是 G 大调要用的，B♭ 是 F 大调要用的——第 5 周见。',
      },
      {
        type: 'listen',
        sound: sound.scale('C', 'major', 4),
        prompt: '听一听：这条音阶是什么样的？',
        options: [
          '从 do 到 do 的大调音阶，每一步不是全音就是半音',
          '每一步都是半音的半音阶',
          '只有两个音在反复',
          '从高往低走的下行音阶',
        ],
        answer: 0,
        explanation: '这是 do re mi fa sol la si do，C 大调音阶上行。',
      },
    ],
    handsOn: {
      type: 'piano',
      notes: ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'],
      label:
        '从中央 C 出发，右手依次弹出 C 大调音阶上行到 C5，一边弹一边唱 do re mi fa sol la si do，嘴里念"全全半全全全半"。',
    },
    vocalTip:
      '【音阶开嗓】用唱名慢慢唱一遍 C 大调音阶：do re mi fa sol la si do，再倒回来。每个音像一颗颗珠子，清楚但不用力；唱到高一点的 mi、fa、sol 时，想象气息往下沉（像轻轻叹气），音越高越不要使劲。男生觉得高，就低一个八度唱。',
  },
  {
    id: 'w3l5',
    week: 3,
    index: 5,
    title: '音阶的级数：每个音是第几级',
    minutes: 7,
    goal: '知道音阶里的每个音都有一个"第几级"的编号，能说出从 do 到每一级的音程，明白导音为什么总想回到 do。',
    blocks: [
      {
        type: 'text',
        body: '上一课把 C 大调音阶从头走到尾，这一课换个眼光看它：把音阶想成一段**七级台阶**，do 在最下面，上面带点的 1 在最上面再高一层。每个音站在第几级，就叫它的**级数（Scale Degree）**：do 是第 1 级，re 第 2 级，mi 第 3 级……si 第 7 级。你可能已经发现：简谱的数字 1–7 其实就是级数——这就是为什么简谱只用七个数字就够用。',
      },
      {
        type: 'table',
        headers: ['级数', '唱名', '音名（C 大调）', '简谱', '从 do 出发的音程'],
        rows: [
          ['1', 'do', 'C', '1', '出发点（纯一度）'],
          ['2', 're', 'D', '2', '大二度'],
          ['3', 'mi', 'E', '3', '大三度'],
          ['4', 'fa', 'F', '4', '纯四度'],
          ['5', 'sol', 'G', '5', '纯五度'],
          ['6', 'la', 'A', '6', '大六度'],
          ['7', 'si', 'B', '7', '大七度'],
          ['8', 'do', 'C', '上面带点的 1', '纯八度'],
        ],
      },
      {
        type: 'notation',
        title: '《两只老虎》前两句（1=C）：简谱的数字就是每个音的级数',
        music: example(sung(TWO_TIGERS, 'do re mi do do re mi do mi fa sol mi fa sol'), {
          bpm: 96,
        }),
      },
      {
        type: 'text',
        body: '每一级都有自己的"性格"。**第 1 级 do 是主音**，是家，最稳定。**第 5 级 sol 叫属音**，是仅次于 do 的稳定音，很多曲句会先停在它上面歇一口气。**第 7 级 si 叫导音**：它离 do 只有一个半音，听起来最"想"回到 do，像一只手把旋律领回家。所以一段旋律如果停在 si 上，你会有一种"还没完"的感觉；最后落回 do，才真正安定下来。',
      },
      {
        type: 'notation',
        title: '前四小节停在 si 上（像话没说完），后四小节回到 do（到家了）',
        music: example(
          sung(`${UP_TO_SI} ${UP_TO_DO}`, 'do re mi fa sol la si do re mi fa sol la si do'),
          { bpm: 90 },
        ),
      },
      {
        type: 'listen',
        title: '听一听：没回家，与回家了',
        items: [
          { label: '停在 si 上：像还没结束', sound: sound.notes('C4 D4 E4 F4 G4 A4 B4', 0.8) },
          { label: 'si 回到 do：安定下来', sound: sound.notes('C4 D4 E4 F4 G4 A4 B4 C5', 0.8) },
        ],
      },
      { type: 'heading', body: '把级数叠起来：下一周的和弦' },
      {
        type: 'text',
        body: '级数还是理解下一周内容的钥匙。把第 **1、3、5** 级——do、mi、sol——同时按下去，得到的正是下周的主角：**C 大三和弦**。同样，从 re 出发取第 2、4、6 级（re fa la），得到的是 D 小三和弦。下一周我们会把这件事讲透，这里先留个印象：和弦，就是音阶里"隔一级取一个"叠出来的。',
      },
      {
        type: 'notation',
        title: '第 1、3、5 级（do mi sol）与第 2、4、6 级（re fa la）叠起来',
        music: example(timed('C4+E4+G4:2 D4+F4+A4:2 C4+E4+G4:2 r:2'), {
          bpm: 80,
          showJianpu: false,
        }),
      },
      {
        type: 'keyboard',
        notes: ['C4', 'E4', 'G4'],
        title: '第 1、3、5 级：do mi sol，同时按下就是 C 大三和弦',
      },
      {
        type: 'ocarina',
        notes: ['C5', 'D5', 'E5', 'F5', 'G5'],
        title: '陶笛上的 C 大调音阶要高一个八度，从 C5 起吹（AC 陶笛的最低音是 A4，中央 C 吹不到）',
      },
      {
        type: 'tip',
        body: '七个级数在乐理里各有名字：第 1 级主音、第 2 级上主音、第 3 级中音、第 4 级下属音、第 5 级属音、第 6 级下中音、第 7 级导音。现在只要记住主音、属音、导音这三个就够了，其它的遇到再认，不用一次背完。',
      },
    ],
    pitfalls:
      '别把停在 sol 或 mi 上当成真正结束：这两个音听着还算稳，但只有落回主音 do 才是"到家"；而停在导音 si 上，会有明显的"还没完"的感觉。',
    keypoints: [
      {
        q: '什么是级数？',
        a: '音阶里每个音的编号：do 第 1 级、re 第 2 级……si 第 7 级，高一层 do 又是第 1 级。简谱数字 1–7 就是级数。',
      },
      {
        q: 'C 大调里，从 do 到每一级分别是什么音程？',
        a: '到 re 大二度、mi 大三度、fa 纯四度、sol 纯五度、la 大六度、si 大七度、do 纯八度。',
      },
      {
        q: '主音、属音、导音分别是第几级？',
        a: '主音 do 第 1 级，属音 sol 第 5 级，导音 si 第 7 级。',
      },
      {
        q: '为什么 si 叫导音？',
        a: '它离 do 只有一个半音，听起来最"想"回到 do，像把旋律领回家；停在 si 上会有没结束的感觉。',
      },
      { q: '把第 1、3、5 级叠起来会得到什么？', a: 'do mi sol，也就是 C 大三和弦——下一周的内容。' },
    ],
    quiz: [
      {
        type: 'read',
        music: example(sung(TWO_TIGERS, 'do re mi do do re mi do mi fa sol mi fa sol'), {
          bpm: 96,
        }),
        ask: 'note',
        prompt: '看谱：这是《两只老虎》的前两句（1=C）。第三小节开头的音是第几级？',
        options: ['第 3 级（mi）', '第 4 级（fa）', '第 2 级（re）', '第 5 级（sol）'],
        answer: 0,
        explanation: '第三小节是 3 4 5 –，开头的音是简谱里的 3，也就是第 3 级 mi。',
      },
      {
        type: 'choice',
        prompt: '导音是第几级？',
        options: ['第 7 级（si）', '第 5 级（sol）', '第 1 级（do）', '第 6 级（la）'],
        answer: 0,
        explanation: '第 7 级 si 离 do 只有半音，总想把旋律领回 do，所以叫导音。',
      },
      {
        type: 'read',
        music: intervalExample('C4', 'B4', { time: '2/4' }),
        ask: 'interval',
        prompt: '从 do 到第 7 级（si）是什么音程？',
        options: [
          intervalBetween('C4', 'B4').name,
          intervalBetween('C4', 'A4').name,
          intervalBetween('C4', 'C5').name,
        ],
        answer: 0,
        explanation:
          'C 到 B 数了七个音级，11 个半音，是大七度——离纯八度只差一个半音，所以 si 才那么想回到 do。',
      },
      {
        type: 'listen',
        sound: sound.notes('C4 D4 E4 F4 G4 A4 B4', 0.8),
        prompt: '听一听：这条旋律一路往上，最后停在了哪个音上？',
        options: ['停在 si 上，像是还没结束', '停在 do 上，有回家的感觉', '停在 sol 上，完全安定'],
        answer: 0,
        explanation: '旋律走到 si 就停了，没有回到 do，所以有"还没完"的感觉；这正是导音的特点。',
      },
      {
        type: 'truefalse',
        prompt: '在 C 大调音阶里，相邻两级之间都是半音。',
        answer: false,
        explanation: '只有 mi–fa 和 si–do 是半音，其余相邻两级之间都是全音。',
      },
    ],
    handsOn: {
      type: 'ocarina',
      notes: ['C5', 'D5', 'E5', 'F5', 'G5', 'A5', 'B5', 'C6'],
      label:
        '在陶笛上吹 C 大调音阶（1=C，从 C5 起）：do re mi fa sol la si do，每个音吹稳再换下一个；最后从 si（B5）回到 do（C6），体会"回家"的感觉。',
    },
  },
]
