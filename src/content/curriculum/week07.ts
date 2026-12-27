import type { Instrument, Lesson, NotationNote, SoundEvent } from '../types'
import {
  example,
  intervalBetween,
  intervalExample,
  keySignature,
  melody,
  scaleExample,
  sound,
  timed,
} from '../helpers'

// 第 7 周 · 视谱与乐器衔接
// 简谱与五线谱互认，看谱就能唱、就能弹、就能吹。
// 陶笛按 12 孔 AC 陶笛讲解：音域 A4–F6，全部按住是最低音 A4，所以 1=C 的旋律从 C5 起吹。
// 陶笛谱例用 jianpuKey 'C5'，让陶笛自己的 do 显示为不带点的 1（A4、B4 显示为低音 6、低音 7）。

/** 把带时值的简写变成可播放的声音，可指定乐器 */
const play = (spec: string, instrument?: Instrument): SoundEvent[] =>
  timed(spec).map((n): SoundEvent =>
    n.rest
      ? { type: 'rest', beats: n.beats }
      : { type: 'note', pitch: n.pitches[0], beats: n.beats, instrument },
  )

/** 给带时值的简写配上小字（唱名或指法），按顺序一一对应 */
const sung = (spec: string, syllables: string): NotationNote[] => {
  const words = syllables.trim().split(/\s+/)
  return timed(spec).map((n, i) => (n.rest ? n : { ...n, lyric: words[i] }))
}

/** 一段简写里的全部音名（给动手任务用） */
const pitchesOf = (spec: string): string[] =>
  timed(spec)
    .filter((n) => !n.rest)
    .map((n) => n.pitches[0])

// 公有领域旋律。移调时简谱数字不变，只换音名。
// 《小星星》1 1 5 5 | 6 6 5 – | 4 4 3 3 | 2 2 1 –
const TWINKLE_C = 'C4 C4 G4 G4 A4 A4 G4:2 F4 F4 E4 E4 D4 D4 C4:2'
const TWINKLE_G = 'G4 G4 D5 D5 E5 E5 D5:2 C5 C5 B4 B4 A4 A4 G4:2'
const TWINKLE_OC = 'C5 C5 G5 G5 A5 A5 G5:2 F5 F5 E5 E5 D5 D5 C5:2'
const TWINKLE_OC_FULL = `${TWINKLE_OC} G5 G5 F5 F5 E5 E5 D5:2 G5 G5 F5 F5 E5 E5 D5:2 ${TWINKLE_OC}`
// 《玛丽有只小羊羔》3 2 1 2 | 3 3 3 – | 2 2 2 – | 3 5 5 –
const MARY_C = 'E4 D4 C4 D4 E4 E4 E4:2 D4 D4 D4:2 E4 G4 G4:2'
// 《欢乐颂》3 3 4 5 | 5 4 3 2 | 1 1 2 3 | 3. 2 2 –
const ODE_C = 'E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 E4:1.5 D4:0.5 D4:2'
const ODE_OC = 'E5 E5 F5 G5 G5 F5 E5 D5 C5 C5 D5 E5 E5:1.5 D5:0.5 D5:2'
const ODE_F = 'A4 A4 Bb4 C5 C5 Bb4 A4 G4 F4 F4 G4 A4 A4:1.5 G4:0.5 G4:2'
// 自己编的 a 小调短句：从 a 出发，回到 a
const AMINOR_PHRASE = 'A4 B4 C5 D5 E5 D5 E5:2 D5 C5 B4 A4 A4:4'

/** 调号的中文写法，由乐理库算出 */
const sharpFlat = (k: string): string => {
  const s = keySignature(k)
  if (s.type === 'none') return '没有升降号'
  const mark = s.type === 'sharp' ? '♯' : '♭'
  return `${s.count} 个${s.type === 'sharp' ? '升号' : '降号'}（${s.notes.map((n) => `${n}${mark}`).join(' ')}）`
}

export const week07: Lesson[] = [
  {
    id: 'w7l1',
    week: 7,
    index: 1,
    title: '一条旋律，两种谱',
    minutes: 6,
    goal: '知道简谱和五线谱只是同一批音的两种写法，能在两种谱之间找到同一个音、认出同一条旋律。',
    blocks: [
      {
        type: 'text',
        body: '前面六周，五线谱（Staff）和简谱（Numbered Notation）我们都见过，只是大多分开看。这一课把它们并排放在一起，你会发现：它们说的是同一件事，就像"你好"和"hello"，换个写法，意思没变。学会在两种谱之间互认，以后不管拿到哪种谱，心里都不慌。',
      },
      {
        type: 'notation',
        title: '《小星星》开头 · 1=C：上面是五线谱，下面是简谱',
        music: example(timed(TWINKLE_C), { bpm: 90 }),
      },
      {
        type: 'text',
        body: '对照着看：五线谱上位置越高的音，简谱里代表的音也越高。简谱写的是 1 1 5 5 | 6 6 5 –，五线谱上就是 C C G G | A A G。简谱只要记住三个零件：**数字**——1 到 7 就是唱名 do re mi fa sol la si；**高低音点**——数字上面一个点就高一个八度，下面一个点就低一个八度，不带点是中间那一层；**横线**——数字后面的横线叫增时线，一条多唱一拍，数字下面的横线叫减时线，一条把时值减半。',
      },
      {
        type: 'notation',
        title: '同一个 1 的三层：高音点、不带点、低音点',
        music: example(timed('C5 C5 C4 C4 C3:4')),
      },
      { type: 'heading', body: '五线谱这边：先找中央 C' },
      {
        type: 'text',
        body: '五线谱的五条线从下往上数，线和间交替，每一层是一个白键。高音谱表里，紧贴五线谱下方的那一小横线叫下加一线，它就是中央 C4——正是 1=C 时简谱里那个不带点的 1。从它往上像爬楼梯：第一线是 E（mi），第一间是 F（fa），第二线是 G（sol）……记五条线，可以从下往上念它们的唱名：mi、sol、si、re、fa；四个间则是 fa、la、do、mi。',
      },
      {
        type: 'keyboard',
        title: '中央 C 与五条线上的音：C4 · E4 G4 B4 D5 F5（四个间是 F4 A4 C5 E5）',
        notes: ['C4', 'E4', 'G4', 'B4', 'D5', 'F5'],
      },
      { type: 'heading', body: '调号：数字 1 等于谁' },
      {
        type: 'text',
        body: '简谱左上角一定写着类似 1=C 或 1=G 的字样，这是简谱的调号（Key Signature）：它规定数字 1 对应哪个音。1=C 时，1 2 3 是 C D E；换成 1=G，同样的 1 2 3 就变成 G A B——数字一个没改，音整体搬了家。五线谱的调号写在每行谱的开头，用升降号表示。所以一句话：**简谱记的是"第几个音"，五线谱记的是"哪个音"**。',
      },
      {
        type: 'notation',
        title: '《小星星》开头 · 1=G：数字没变，五线谱上每个音都换了位置',
        music: example(timed(TWINKLE_G), { key: 'G', jianpuKey: 'G', bpm: 90 }),
      },
      {
        type: 'listen',
        title: '听一听：同一条旋律，搬到不同的调',
        items: [
          { label: '1=C', sound: play(TWINKLE_C) },
          { label: '1=G：整体升高纯五度', sound: play(TWINKLE_G) },
        ],
      },
      {
        type: 'ocarina',
        title:
          '顺便在陶笛上找一找：AC 陶笛的 1 用 C5（高一个八度），比它低的 A4、B4 记作低音 6、低音 7',
        notes: ['C5', 'G5', 'A5'],
      },
      {
        type: 'tip',
        body: '还有两样东西两边也是一一对应：简谱里的 0 是休止符（Rest），表示不出声但拍子照数，五线谱用专门的休止符号；简谱数字后面的附点和五线谱音符后面的附点意思相同，都是把时值延长一半。另外，简谱用的是首调唱名法（Movable Do），1 永远跟着调走；五线谱既可以用固定唱名法（Fixed Do，C 永远唱 do）读，也可以按首调读。在 C 大调里两种唱法结果完全一样，所以从 C 大调开始最省心。',
      },
    ],
    pitfalls:
      '数字 1 不一定是 C——先看简谱左上角的调号。1=G 时数字 1 就是 G，调号没看清，后面整条旋律都会唱错。',
    keypoints: [
      {
        q: '简谱的 1 由什么决定？',
        a: '由左上角的调号决定：1=C 表示数字 1 是 C，1=G 表示数字 1 是 G。数字不变，调一换，音就整体搬家。',
      },
      {
        q: '简谱里数字上下的点、上下的横线各表示什么？',
        a: '上面一个点高八度，下面一个点低八度；数字后面的横线是增时线，一条多一拍；数字下面的横线是减时线，一条减半。',
      },
      {
        q: '高音谱表的五条线和四个间分别是什么音？',
        a: '线从下往上是 E G B D F（mi sol si re fa），间从下往上是 F A C E（fa la do mi）；下加一线是中央 C4。',
      },
      { q: '简谱里的 0 表示什么？', a: '休止符：不出声，但拍子照数，时值和数字一样算。' },
      {
        q: '简谱和五线谱最根本的区别是什么？',
        a: '简谱记"第几个音"（首调级数），五线谱记"哪个音"（固定位置）；同一个调里，两种谱可以逐音对照。',
      },
    ],
    quiz: [
      {
        type: 'read',
        music: example(timed(TWINKLE_C)),
        ask: 'note',
        prompt: '看谱：这首 1=C 的《小星星》里，简谱数字 6 对应的音名是什么？',
        options: ['A4', 'G4', 'F4', 'E4'],
        answer: 0,
        explanation:
          '1=C 时 1 2 3 4 5 6 7 就是 C D E F G A B，所以 6 是 A；这首旋律里的 6 在 A4（第二小节前两个音）。',
      },
      {
        type: 'choice',
        prompt: '简谱左上角写着 1=G，意思是什么？',
        options: [
          '数字 1 唱 G 的高度，整首曲子以 G 为 do',
          '整首曲子只能弹 G 这一个音',
          '节拍是 G 拍',
          '数字 7 唱 G 的高度',
        ],
        answer: 0,
        explanation:
          '1=G 是调号：数字 1 对应 G，其余数字依次往下排（2 是 A、3 是 B……）。简谱记的是"第几个音"。',
      },
      {
        type: 'listen',
        sound: sound.notes('G4 F4 E4 D4 C4', 0.8),
        prompt: '听一听：这条旋律是往上走还是往下走？',
        options: ['往下走（级进下行）', '往上走（级进上行）'],
        answer: 0,
        explanation:
          '五个音一个比一个低，像下楼梯：G F E D C。五线谱上位置越来越低，简谱里数字越来越小。',
      },
      {
        type: 'read',
        music: example(timed(TWINKLE_G), { key: 'G', jianpuKey: 'G' }),
        ask: 'note',
        prompt: '看谱：这首《小星星》是 1=G。简谱里的数字 3 对应哪个音名？',
        options: ['B4', 'G4', 'D5', 'E5'],
        answer: 0,
        explanation:
          '1=G 时，1 2 3 是 G A B，所以 3 是 B；这首旋律里的 3 在 B4（第三小节后两个音）。',
      },
      {
        type: 'truefalse',
        prompt: '五线谱和简谱是两套不同的音，所以要各学一遍。',
        answer: false,
        explanation:
          '它们是同一批音的两种写法。会认其中一种，再弄清调号，就能在另一种里找到同一个音。',
      },
    ],
    handsOn: {
      type: 'ocarina',
      notes: pitchesOf(TWINKLE_OC),
      label: '在陶笛上吹《小星星》前四小节（1=C，从 C5 起）：1 1 5 5 | 6 6 5 – | 4 4 3 3 | 2 2 1 –',
    },
  },
  {
    id: 'w7l2',
    week: 7,
    index: 2,
    title: '看谱就能唱',
    minutes: 7,
    goal: '掌握一套"先看再唱"的视唱步骤，能把 C 大调的简单旋律用唱名唱出来。',
    blocks: [
      {
        type: 'text',
        body: '视唱（Sight-singing）就是拿到一张没见过的谱，直接唱出来。它像朗读：先认字，再读句子。字认得再多，不张嘴读，也成不了朗读——所以这一课的重点不在"知道"，而在"张嘴"。唱得好不好听不要紧，重要的是眼睛、耳朵和嘴能配合起来。',
      },
      { type: 'heading', body: '音名和唱名，是同一批音的两个名字' },
      {
        type: 'text',
        body: '音名（Note Names）C D E F G A B 是音的"大名"，写在纸上永远不变；唱名（Solfège Syllables）do re mi fa sol la si 是唱出来的"小名"。在 C 大调里，C 就是 do，D 就是 re，一一对应。下面这条音阶，音符下面的小字就是唱名，点播放跟着哼一遍。',
      },
      {
        type: 'notation',
        title: 'C 大调音阶：音名与唱名一一对应',
        music: example(
          melody('C4 D4 E4 F4 G4 A4 B4 C5', 1, ['do', 're', 'mi', 'fa', 'sol', 'la', 'si', 'do']),
          {
            bpm: 100,
          },
        ),
      },
      { type: 'heading', body: '视唱四步' },
      {
        type: 'list',
        ordered: true,
        items: [
          '看调号和拍号：几个升降号？每小节几拍？心里先定好速度。',
          '找第一个音：在琴上按一下，或者在心里想一下 do 的高度。',
          '默唱：不出声，眼睛沿着谱子"走"一遍，看旋律是往上、往下，还是跳得很远。',
          '慢慢唱出来：用手打拍子，唱错了不停，接着往下唱。',
        ],
      },
      {
        type: 'text',
        body: '读谱快的人不是算得快，而是看得"形状"：相邻两个音之间叫级进（Step），像走楼梯，一格一格；隔开一个或更多音叫跳进（Leap），像跨大步，要提前知道跨多远。下面的《玛丽有只小羊羔》，前三小节几乎全是级进，第四小节忽然从 mi 跨到 sol，就是一个大步。先看谱在心里走一遍，再点播放对照。',
      },
      {
        type: 'notation',
        title: '《玛丽有只小羊羔》开头 · 唱名标在音符下方',
        music: example(sung(MARY_C, 'mi re do re mi mi mi re re re mi sol sol'), { bpm: 96 }),
      },
      {
        type: 'listen',
        title: '听一听：走楼梯与跨大步',
        items: [
          {
            label: '级进：do re mi fa sol（一格一格上）',
            sound: sound.notes('C4 D4 E4 F4 G4', 0.8),
          },
          { label: '跳进：do mi sol do（一个个大步）', sound: sound.notes('C4 E4 G4 C5', 0.8) },
        ],
      },
      {
        type: 'text',
        body: '第三步的默唱（Inner Hearing，内心听觉）是视唱里最值钱的一步：眼睛看着谱，心里已经"听见"了旋律。练法很简单——先盯着谱子在心里唱一遍，再点播放对一下，最后轻声唱出来。对得上，说明你的眼睛已经开始"听得见"了；对不上，就找出是哪几个音，单独再看一遍。下面这条练习短句，按这个顺序试三次。',
      },
      {
        type: 'notation',
        title: '练习短句（1=C）：先默唱，再播放对答案',
        music: example(
          sung(
            'C4 D4:0.5 E4:0.5 F4 G4 E4:0.5 F4:0.5 G4 E4 C4 D4:0.5 E4:0.5 F4:0.5 E4:0.5 D4 G4 E4:0.5 D4:0.5 C4:3',
            'do re mi fa sol mi fa sol mi do re mi fa mi re sol mi re do',
          ),
          { bpm: 90 },
        ),
      },
      {
        type: 'ocarina',
        title:
          '唱熟了就吹：同一条旋律在陶笛上高一个八度（AC 陶笛最低音是 A4，所以 1=C 从 C5 起吹）',
        notes: ['C5', 'D5', 'E5', 'F5', 'G5'],
      },
      {
        type: 'tip',
        body: '唱名只是工具，不是考试。一开始唱慢一点、音不准都没关系——重要的是眼睛看谱、嘴里出声、手在打拍，三件事同时发生。每天挑 4 小节没见过的谱视唱一遍，两周后你会发现读谱的速度完全不一样了。',
      },
    ],
    pitfalls:
      '唱名不是"看到数字 1 就唱 do"这么简单——先确认调号：1=G 时数字 1 要唱在 G 的高度上。调号没看清，后面全错。',
    keypoints: [
      {
        q: '音名和唱名有什么区别？',
        a: '音名 C D E F G A B 是音的固定名字，写在纸上不变；唱名 do re mi fa sol la si 是唱出来用的名字。C 大调里 C 就是 do。',
      },
      {
        q: '视唱的四个步骤是什么？',
        a: '看调号和拍号 → 找第一个音 → 默唱一遍 → 跟着拍子慢慢唱，唱错不停。',
      },
      {
        q: '什么是级进？什么是跳进？',
        a: '级进（Step）是相邻两个音之间走，像上楼梯，比如 do re mi；跳进（Leap）是隔着音走，像跨大步，比如 do 到 mi、do 到 sol。',
      },
      {
        q: '什么是默唱（内心听觉）？',
        a: '不出声，眼睛看着谱在心里"听见"旋律。先默唱、再听示范对照，是练视唱最有效的方法之一。',
      },
      {
        q: '视唱时唱错了怎么办？',
        a: '不停下来，接着往下唱，保持拍子稳定；唱完一遍再回头找出错的地方单独练。',
      },
    ],
    quiz: [
      {
        type: 'read',
        music: example(timed('E4 D4 C4 D4 E4 E4 E4:2')),
        ask: 'note',
        prompt:
          '看谱：这是《玛丽有只小羊羔》的开头（1=C）。第一小节第二个音（简谱里的 2）的唱名是什么？',
        options: ['re', 'do', 'mi', 'sol'],
        answer: 0,
        explanation: '1=C 时 2 是 D，唱名是 re。第一小节是 mi re do re，第二个音正是 re。',
      },
      {
        type: 'listen',
        sound: sound.notes('C4 E4 G4 C5', 0.8),
        prompt: '听一听：这四个音是级进（走楼梯）还是跳进（跨大步）？',
        options: ['跳进（跨大步）', '级进（走楼梯）'],
        answer: 0,
        explanation:
          'C 到 E、E 到 G 都隔了一个音（三度），G 到 do 更是跨了四度，都是大步，所以是跳进。',
      },
      {
        type: 'choice',
        prompt: '视唱的四个步骤，正确的顺序是？',
        options: [
          '看调号拍号 → 找第一个音 → 默唱 → 跟拍慢唱',
          '先唱出来 → 再看调号 → 再打拍子',
          '找第一个音 → 直接唱完 → 最后看拍号',
          '打拍子 → 唱完 → 默唱 → 看调号',
        ],
        answer: 0,
        explanation: '先弄清调与拍，再定第一个音的高度，心里走一遍，最后才出声。',
      },
      {
        type: 'truefalse',
        prompt: '在 C 大调里，音名 C 和唱名 do 指的是同一个音。',
        answer: true,
        explanation: '对。C 大调以 C 为 do，固定唱名法和首调唱名法在 C 大调里结果完全一样。',
      },
      {
        type: 'read',
        music: intervalExample('C4', 'G4', { time: '2/4' }),
        ask: 'interval',
        prompt: '视唱时最常遇到的大步之一：do 到 sol 是什么音程？',
        options: [
          intervalBetween('C4', 'G4').name,
          intervalBetween('C4', 'F4').name,
          intervalBetween('C4', 'E4').name,
        ],
        answer: 0,
        explanation: 'C 到 G 数了五个音级（C D E F G），共 7 个半音，是纯五度。',
      },
    ],
    handsOn: {
      type: 'ocarina',
      notes: pitchesOf('E5 D5 C5 D5 E5 E5 E5:2 D5 D5 D5:2 E5 G5 G5:2'),
      label:
        '在陶笛上吹《玛丽有只小羊羔》前四小节（1=C，从 C5 起）：mi re do re | mi mi mi – | re re re – | mi sol sol –',
    },
    vocalTip:
      '【打嘟练气息】打嘟（Lip Trill）就是嘴唇放松，吹气让嘴唇"嘟嘟嘟"地颤动。先用打嘟哼一遍 C 大调音阶，再换成唱名唱一遍。打嘟时气息是匀的，换成唱名后也保持那种"气流推着声音走"的感觉，音会稳很多。',
  },
  {
    id: 'w7l3',
    week: 7,
    index: 3,
    title: '这是什么调',
    minutes: 7,
    goal: '能从调号和结尾音判断一首曲子是什么调、大调还是小调，并理解移调就是把所有音整体搬家。',
    blocks: [
      {
        type: 'text',
        body: '拿到一张谱，除了认音和节奏，还要回答一个问题：它是"什么调"（Key）。调像一首曲子的家——所有音都围着家里最重要的一个音转，这个音叫主音（Tonic）。曲子开头常从它出发，结尾也多半回到它身上。知道调，你才知道哪些音是主角、升降号是怎么回事，也才能把曲子搬到适合自己嗓音或乐器的高度上。',
      },
      { type: 'heading', body: '第一步：看调号' },
      {
        type: 'text',
        body: '五线谱开头的升降号叫调号（Key Signature），它直接告诉你调的范围。没有升降号是 C 大调（或 a 小调），一个升号是 G 大调（或 e 小调），一个降号是 F 大调（或 d 小调）。为什么每个调号都对应两个调？因为关系大小调（Relative Keys）共用同一组音——第 5 周讲过，这里复习一下。',
      },
      {
        type: 'table',
        headers: ['调号', '大调', '关系小调'],
        rows: [
          [sharpFlat('C'), 'C 大调', 'a 小调'],
          [sharpFlat('G'), 'G 大调', 'e 小调'],
          [sharpFlat('D'), 'D 大调', 'b 小调'],
          [sharpFlat('F'), 'F 大调', 'd 小调'],
          [sharpFlat('Bb'), 'B♭ 大调', 'g 小调'],
        ],
      },
      { type: 'heading', body: '第二步：分清大调还是小调' },
      {
        type: 'text',
        body: '同一个调号下的两个调，怎么分？看结尾。多数曲子的最后一个音落在主音上：落在 C 上是 C 大调，落在 A 上就是 a 小调。再看整体感觉：大调通常明亮、开阔，小调通常柔和、带一点暗色。下面这条短句，用的全是 C 大调音阶里的音，但它从 a 出发、最后回到 a，所以是 a 小调。顺便说一下简谱：很多简谱书不单独标小调，仍然写 1=C，靠旋律围绕 6（la）、结尾落在 6 上来认出 a 小调；本 App 的简谱则把小调单独标成 Am，以主音 a 为 1。两种写法说的是同一个调。',
      },
      {
        type: 'notation',
        title: '一条 a 小调短句：从 a 出发，回到 a（简谱以 a 为 1）',
        music: example(timed(AMINOR_PHRASE), { key: 'C', jianpuKey: 'Am', bpm: 90 }),
      },
      {
        type: 'listen',
        title: '听一听：同一组音，两个家',
        items: [
          { label: 'C 大调音阶：出发和回家都是 do', sound: sound.scale('C', 'major', 4) },
          {
            label: 'a 自然小调音阶：出发和回家都是 la',
            sound: sound.scale('A', 'naturalMinor', 3),
          },
        ],
      },
      { type: 'heading', body: '移调：整首曲子搬家' },
      {
        type: 'text',
        body: '移调（Transposition）就是把一首曲子的所有音一起升高或降低同样的距离，搬到另一个调里。音和音之间的距离不变，所以听起来"还是那首曲子"，只是更高或更低。为什么要移调？因为每个人的嗓子高度不同，每件乐器的音域（Range）也不同——原唱太高唱不上去，就整体降一点；陶笛最低只到 A4，太低的旋律就整体高一个八度。',
      },
      {
        type: 'notation',
        title: '《欢乐颂》开头 · 1=C（原来的家）',
        music: example(timed(ODE_C), { bpm: 100 }),
      },
      {
        type: 'notation',
        title: '《欢乐颂》开头 · 1=F：整体升高纯四度，旋律里出现了 B♭',
        music: example(timed(ODE_F), { key: 'F', jianpuKey: 'F', bpm: 100 }),
      },
      {
        type: 'listen',
        title: '听一听：搬家前后',
        items: [
          { label: '1=C', sound: play(ODE_C) },
          { label: '1=F：整体升高纯四度', sound: play(ODE_F) },
        ],
      },
    ],
    pitfalls:
      '先看调号，再看结尾——大调还是小调，结尾音说了算。别只凭调号下结论：一个升号既可能是 G 大调，也可能是 e 小调。',
    keypoints: [
      {
        q: '怎样从调号判断大调？',
        a: '没有升降号是 C 大调，1 个升号是 G 大调，2 个升号是 D 大调，1 个降号是 F 大调，2 个降号是 B♭ 大调。',
      },
      {
        q: '同一个调号下的大调和小调是什么关系？',
        a: '它们是关系大小调，共用同一组音。例如 C 大调和 a 小调都没有升降号；小调的主音是大调的第 6 级音。',
      },
      {
        q: '怎么分清一首曲子是大调还是小调？',
        a: '看结尾落在哪个音上：落在大调主音上是大调，落在关系小调主音上是小调；大调通常明亮，小调通常柔和偏暗。',
      },
      {
        q: '什么是移调？',
        a: '把一首曲子的所有音整体升高或降低同样的音程，搬到另一个调。音之间的距离不变，听起来还是同一条旋律。',
      },
      {
        q: '简谱移调要改什么？',
        a: '只改左上角的调号（例如把 1=C 改成 1=F），数字一个不动；五线谱移调则要重写每个音和调号。',
      },
    ],
    quiz: [
      {
        type: 'read',
        music: scaleExample('A', 'naturalMinor', 4),
        ask: 'scale',
        prompt: '看谱：这条音阶是什么调式？',
        options: ['a 自然小调音阶', 'C 大调音阶', 'A 大调音阶', 'a 和声小调音阶'],
        answer: 0,
        explanation:
          '从 a 出发又回到 a，第 7 个音是没有升高的 G，所以是 a 自然小调。同样是这组音，从 C 出发才是 C 大调。',
      },
      {
        type: 'listen',
        sound: sound.notes('E5 D5 C5 B4 A4', 0.8),
        prompt: '听一听：这段旋律逐步下行，最后停在一个音上。它是在为哪个调"回家"？',
        options: [
          'a 小调（停在 a 上）',
          'C 大调（停在 do 上）',
          'G 大调（停在 sol 上）',
          'F 大调（停在 fa 上）',
        ],
        answer: 0,
        explanation:
          '最后落在 A 上，而且整段都在 C 大调 / a 小调这组音里，以 A 为家，就是 a 小调。',
      },
      {
        type: 'choice',
        prompt: '五线谱调号只有一个升号（F♯）。没有别的信息时，这首曲子可能是？',
        options: ['G 大调或 e 小调', 'C 大调或 a 小调', 'F 大调或 d 小调', 'D 大调或 b 小调'],
        answer: 0,
        explanation:
          '一个升号是 G 大调的调号；G 大调的关系小调是 e 小调，两者共用同一组音。要分清是哪个，再看结尾音。',
      },
      {
        type: 'truefalse',
        prompt: '把《欢乐颂》从 1=C 改成 1=F，简谱里的数字要全部改写。',
        answer: false,
        explanation: '移调时简谱数字一个不变，只改左上角的调号；需要重写每个音的是五线谱。',
      },
      {
        type: 'read',
        music: example(timed(TWINKLE_G), { key: 'G', jianpuKey: 'G' }),
        ask: 'note',
        prompt: '看谱：这首《小星星》是 1=G。第三个音（简谱里的 5）的音名是什么？',
        options: ['D5', 'G4', 'E5', 'B4'],
        answer: 0,
        explanation: '1=G 时 5 是 D；这首旋律里的 5 在 D5（第一小节后两个音）。',
      },
    ],
    handsOn: {
      type: 'piano',
      notes: pitchesOf(ODE_F),
      label:
        '把《欢乐颂》开头搬到 F 大调（1=F）：在琴上找出 3 3 4 5 | 5 4 3 2 | 1 1 2 3 | 3. 2 2 –，注意那个 B♭',
    },
  },
  {
    id: 'w7l4',
    week: 7,
    index: 4,
    title: '看谱就能弹、就能吹',
    minutes: 8,
    goal: '按"先看再弹"的步骤，把一条 C 大调短句在钢琴上弹出来、在陶笛上吹出来。',
    blocks: [
      {
        type: 'text',
        body: '视奏（Sight-playing）是看到一张新谱，直接在乐器上奏出来。它比视唱多了手指这一关，但思路一样：眼睛先看明白，手再动。今天用《欢乐颂》的前四小节，在钢琴和陶笛上各走一遍完整流程。',
      },
      { type: 'heading', body: '动手之前 30 秒：用眼睛先走一遍' },
      {
        type: 'list',
        ordered: true,
        items: [
          '看调号、拍号：没有升降号，C 大调；4/4 拍，每小节 4 拍。',
          '找最高音和最低音：决定手（或气息）要走的范围。这条最低 C4、最高 G4。',
          '看节奏：前两小节全是四分音符，第四小节有一个附点四分加一个八分。',
          '定一个慢速度：慢到能一边看谱一边动手。',
        ],
      },
      {
        type: 'text',
        body: '钢琴这边，右手五个手指自然弯曲，分别放在 C4 D4 E4 F4 G4 上，这就是最常用的 C 位置。指法（Fingering）编号从拇指算起：拇指 1、食指 2、中指 3、无名指 4、小指 5。手腕放平、放松，和前臂大致齐平，手指用指尖触键。',
      },
      {
        type: 'keyboard',
        title: '右手 C 位置：拇指到小指（1–5 指）放在 C4 D4 E4 F4 G4 上',
        notes: ['C4', 'D4', 'E4', 'F4', 'G4'],
      },
      {
        type: 'text',
        body: '手指就位后，眼睛看谱，把每个音对到手指上。前两小节一拍一个音；第三小节从中央 C 出发往上走；第四小节是附点四分加八分，第一个音多停半拍。弹错不要停，拍子继续走，第二遍再修。',
      },
      {
        type: 'notation',
        title: '《欢乐颂》前四小节 · 钢琴从中央 C4 起（1=C）',
        music: example(sung(ODE_C, 'mi mi fa sol sol fa mi re do do re mi mi re re'), { bpm: 80 }),
      },
      { type: 'heading', body: '陶笛：同一个 do，高一个八度' },
      {
        type: 'text',
        body: 'AC 陶笛的音域（Range）是 A4 到 F6，中央 C4 吹不到，所以 1=C 的旋律在陶笛上从 C5 起吹——比钢琴高一个八度，数字和节奏都不变。陶笛谱习惯把陶笛自己的 do 记作不带点的 1，比它低的 A、B 写成低音 6、低音 7，下面的谱子就是这样标的。吹之前记住三件事：用指腹把孔按严，不要用指尖；音高主要靠气息控制——低音轻而缓，高音稍快稍急，气息太急音会偏高，太缓会偏低；每个音开头用舌头轻轻发一个"tu"，这叫吐音（Tonguing），能让音头干净清楚。',
      },
      {
        type: 'notation',
        title: '《欢乐颂》前四小节 · 陶笛从 C5 起（简谱以 C5 为 1）',
        music: example(sung(ODE_OC, 'mi mi fa sol sol fa mi re do do re mi mi re re'), {
          jianpuKey: 'C5',
          bpm: 80,
        }),
      },
      {
        type: 'ocarina',
        title: '这条旋律用到的五个音：C5 D5 E5 F5 G5（按图按孔，先每个吹一遍长音）',
        notes: ['C5', 'D5', 'E5', 'F5', 'G5'],
      },
      {
        type: 'notation',
        title:
          '换一条没见过的短句试试：钢琴从 C4 起，陶笛高一个八度从 C5 起（1 2 3 5 – | 3 2 3 1 –）',
        music: example(timed('C4:0.5 D4:0.5 E4:1 G4:2 E4:0.5 D4:0.5 E4:1 C4:2'), { bpm: 80 }),
      },
      {
        type: 'tip',
        body: '每天视奏一条没见过的新谱，比把同一条弹二十遍更锻炼读谱。新谱不用长，4 到 8 小节就够；速度慢没关系，关键是眼睛不离谱、手不停。',
      },
    ],
    pitfalls:
      '视奏最怕"停下来想"。速度先放慢一倍，让脑子跑在手前面；弹错了不停、不回头，第二遍再修。',
    keypoints: [
      {
        q: '视奏前先用眼睛看哪几样？',
        a: '调号、拍号、最高音和最低音、有没有难的节奏，然后定一个慢速度。',
      },
      {
        q: '右手 C 位置怎么放？',
        a: '拇指到小指（1–5 指）依次放在 C4、D4、E4、F4、G4 上，手腕放平放松。',
      },
      {
        q: '钢琴指法编号是怎样的？',
        a: '拇指 1、食指 2、中指 3、无名指 4、小指 5，两只手都一样。',
      },
      {
        q: 'AC 陶笛的音域有多宽？1=C 从哪里起吹？',
        a: 'A4 到 F6。中央 C4 吹不到，所以 1=C 的旋律从 C5 起吹，比钢琴高一个八度。',
      },
      {
        q: '陶笛吹奏时怎样让音准、音头干净？',
        a: '指腹按严每个孔；低音轻缓、高音稍急，用气息控制高低；每个音开头用舌头轻发"tu"（吐音）。',
      },
    ],
    quiz: [
      {
        type: 'read',
        music: example(timed(ODE_C)),
        ask: 'note',
        prompt: '看谱：第二小节的第一个音（简谱里的 5）是哪个音？',
        options: ['G4', 'E4', 'D4', 'C5'],
        answer: 0,
        explanation: '1=C 时 5 是 G；这条旋律第二小节开头的 5 落在 G4。',
      },
      {
        type: 'listen',
        sound: play(ODE_C),
        prompt: '听一听：第四小节的节奏型是什么？',
        options: ['附点四分 + 八分 + 二分', '四个四分音符', '两个二分音符', '八分 八分 四分 四分'],
        answer: 0,
        explanation: '第四小节是 3. 2 2 –：第一个音一拍半，第二个音半拍，最后一个音两拍。',
      },
      {
        type: 'choice',
        prompt: '右手放在 C 位置时，无名指（4 指）放在哪个音上？',
        options: ['F4', 'C4', 'E4', 'G4'],
        answer: 0,
        explanation: 'C 位置从拇指起依次是 C D E F G，4 指落在第四个音 F4 上。',
      },
      {
        type: 'truefalse',
        prompt: 'AC 陶笛的最低音是中央 C，所以 1=C 的旋律可以直接从中央 C 起吹。',
        answer: false,
        explanation:
          'AC 陶笛的最低音是 A4，中央 C4 吹不到；1=C 的旋律在陶笛上从 C5 起吹，高一个八度。',
      },
      {
        type: 'read',
        music: intervalExample('E4', 'G4', { time: '2/4' }),
        ask: 'interval',
        prompt: '第一小节里 mi（E4）到 sol（G4）是多少？',
        options: [
          intervalBetween('E4', 'G4').name,
          intervalBetween('C4', 'E4').name,
          intervalBetween('E4', 'F4').name,
        ],
        answer: 0,
        explanation: 'E 到 G 数了三个音级（E F G），共 3 个半音，是小三度。',
      },
    ],
    handsOn: {
      type: 'piano',
      notes: pitchesOf(ODE_C),
      label:
        '视奏《欢乐颂》前四小节（右手，从 C 位置开始）：3 3 4 5 | 5 4 3 2 | 1 1 2 3 | 3. 2 2 –',
    },
  },
  {
    id: 'w7l5',
    week: 7,
    index: 5,
    title: '每天怎么练',
    minutes: 6,
    goal: '拿到一份每天 15–20 分钟、钢琴和陶笛都适用的练习计划，知道每一步练什么、练到什么程度算过关。',
    blocks: [
      {
        type: 'text',
        body: '到这一课，读谱、节奏、听辨、两件乐器你都摸过一遍了。接下来最需要的不是更多知识，而是一份能天天照着做的练习计划。好消息是：它不需要很长，15 到 20 分钟就够，关键是每次都有相同的结构——手指、气息和耳朵都喜欢规律。',
      },
      { type: 'heading', body: '每次练习的四个步骤' },
      {
        type: 'list',
        ordered: true,
        items: [
          '热身（约 3 分钟）：陶笛吹长音，钢琴弹音阶，把手指和气息叫醒。',
          '新内容（5–8 分钟）：视奏 4 到 8 小节没见过的谱，慢速。',
          '复习（约 5 分钟）：把学过的短曲连起来弹顺、吹顺。',
          '自由玩（3–5 分钟）：凭耳朵找一段自己喜欢的旋律，或者做几道听辨。',
        ],
      },
      { type: 'heading', body: '陶笛热身：从最低音开始吹长音' },
      {
        type: 'text',
        body: '长音（Long Tones）是陶笛最重要的热身：每个音吹满 4 拍，听它从开始到结束是不是一样稳。从最低音 A4（全部按住）开始，一个音一个音往上，气息随着音高慢慢加急。吹完一个音，留意尾音有没有往下掉——掉了，多半是收尾时气息松了。',
      },
      {
        type: 'ocarina',
        title: '长音练习：从 A4 开始，依次吹 A4、B4、C5、D5，每个音吹满 4 拍',
        notes: ['A4', 'B4', 'C5', 'D5'],
      },
      { type: 'heading', body: '钢琴热身：C 大调音阶' },
      {
        type: 'text',
        body: '右手上行 C 大调音阶的指法是 1 2 3 1 2 3 4 5：弹完 E（3 指）后，拇指从手掌下面穿过去放到 F 上，再用 2、3、4、5 指弹完 G A B C；左手上行则是 5 4 3 2 1 3 2 1。慢练，每个音都清楚，比快练有用得多。',
      },
      {
        type: 'notation',
        title: 'C 大调音阶（音符下方的小字是建议指法：1指 = 拇指）',
        music: example(
          melody('C4 D4 E4 F4 G4 A4 B4 C5', 1, [
            '1指',
            '2指',
            '3指',
            '1指',
            '2指',
            '3指',
            '4指',
            '5指',
          ]),
          { bpm: 80 },
        ),
      },
      {
        type: 'text',
        body: '新内容和复习各有标准。新内容的标准是"慢速一遍不断"，不是"弹得漂亮"；复习的标准是"连续三遍不出错"，错了一处就从头数。总在同一处出错？把那一小节单独拿出来，放慢到能连对三遍，再接回整曲——这比每次从头弹到尾有效十倍。',
      },
      {
        type: 'table',
        headers: ['常见问题', '多半是因为', '试试这样'],
        rows: [
          ['陶笛音吹不准', '气息太急或太缓，或者孔没按严', '先吹长音听音高，再检查每个孔是否按严'],
          ['节奏越弹越快', '没有打拍子', '开节拍器，速度先减半'],
          ['总在同一处出错', '那一小节单独练得太少', '只练那一小节，连对三遍再接回去'],
          ['陶笛有"嘶嘶"的气声', '气息太猛', '放松一点，像轻轻吹一碗热汤'],
          ['弹琴手酸', '手腕或肩膀太紧张', '放下手甩一甩，手腕放平再来'],
        ],
      },
      {
        type: 'notation',
        title: '本周挑战：《小星星》全曲（陶笛 1=C 从 C5 起；钢琴可低一个八度从 C4 起）',
        music: example(timed(TWINKLE_OC_FULL), { jianpuKey: 'C5', bpm: 80 }),
      },
      {
        type: 'tip',
        body: 'App 里每周前五天学新课，第 6 天综合复习，第 7 天自由练习。学新课的日子每天练 15 分钟，按四步走；第 6 天只做复习和听辨；第 7 天把这一周视奏过的短曲串起来吹一遍、弹一遍。练完在日历上打个卡——哪天实在没时间，只吹 3 分钟长音也算，保住习惯比保住时长重要。',
      },
    ],
    pitfalls:
      '别用"弹了几遍"当进度，用"连对几遍"当进度：一遍正确的一小节，胜过十遍磕磕绊绊的整曲。',
    keypoints: [
      {
        q: '一次 15–20 分钟的练习分哪四步？',
        a: '热身（长音或音阶）→ 新内容（视奏 4–8 小节）→ 复习（学过的短曲）→ 自由玩（找旋律或听辨）。',
      },
      {
        q: '陶笛的长音练习怎么做？',
        a: '从最低音 A4 开始，每个音吹满 4 拍，听声音从头到尾是否平稳；气息随音高升高逐渐加急。',
      },
      {
        q: '右手 C 大调音阶的指法是什么？',
        a: '上行 1 2 3 1 2 3 4 5：弹完 E 后拇指从手掌下穿到 F，再用 2 3 4 5 指弹完。',
      },
      {
        q: '新内容和复习各自怎样算过关？',
        a: '新内容：慢速一遍不断；复习：连续三遍不出错，错一处就重新数。',
      },
      { q: '总在同一处出错怎么办？', a: '单独练那一小节，放慢到能连对三遍，再接回整曲。' },
    ],
    quiz: [
      {
        type: 'choice',
        prompt: '练习时总在同一小节出错，最有效的办法是？',
        options: [
          '只练那一小节，放慢到能连对三遍，再接回整曲',
          '每次都从头弹到尾',
          '换一首更难的曲子',
          '弹快一点混过去',
        ],
        answer: 0,
        explanation:
          '把难点单独拿出来慢练、连对三遍，再放回整曲，是最高效的练法；反复从头弹只会把错误也重复一遍。',
      },
      {
        type: 'listen',
        sound: sound.rhythm('q e e q q q q h'),
        prompt: '听节奏：第一小节的读法是？',
        options: [
          '四分 八分 八分 四分 四分',
          '四个四分音符',
          '附点四分 八分 四分 四分',
          '两个二分音符',
        ],
        answer: 0,
        explanation: '第一小节是四分、八分、八分、四分、四分，共四拍；第二小节是四分、四分、二分。',
      },
      {
        type: 'truefalse',
        prompt: '陶笛音吹不准，多半和气息有关：气息太急音会偏高，太缓音会偏低。',
        answer: true,
        explanation: '对。陶笛的音高对气息很敏感，吹不准先检查气息，再检查孔是否按严。',
      },
      {
        type: 'read',
        music: example(timed(TWINKLE_OC), { jianpuKey: 'C5' }),
        ask: 'note',
        prompt: '看谱：第三个音（简谱里的 5）在陶笛上是哪个音？',
        options: ['G5', 'C5', 'A5', 'G4'],
        answer: 0,
        explanation: '陶笛上 1=C 从 C5 起吹，5 就是 G5；谱子里第一小节后两个音正是它。',
      },
      {
        type: 'choice',
        prompt: '右手上行弹 C 大调音阶，正确的指法顺序是？',
        options: ['1 2 3 1 2 3 4 5', '1 2 3 4 5 1 2 3', '5 4 3 2 1 3 2 1', '1 2 3 4 5 4 3 2'],
        answer: 0,
        explanation:
          '弹完 E（3 指）后拇指从手掌下穿到 F，再用 2 3 4 5 指弹完 G A B C；5 4 3 2 1 3 2 1 是左手上行的指法。',
      },
    ],
    handsOn: {
      type: 'ocarina',
      notes: pitchesOf(TWINKLE_OC_FULL),
      label: '本周挑战：在陶笛上吹《小星星》全曲（1=C，从 C5 起）',
    },
    vocalTip:
      '【跟着长音练音准】用陶笛或 App 里的琴吹一个长音，先用"呜"跟着哼，听自己的声音是不是和它贴在一起；贴住了再换成唱名。每天两三个音，音准会慢慢长在身体里。',
  },
]
