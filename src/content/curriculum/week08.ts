import type { Instrument, Lesson, NotationNote, SoundEvent } from '../types'
import {
  chordExample,
  chordName,
  example,
  intervalBetween,
  intervalExample,
  rhythmExample,
  scaleExample,
  sound,
  timed,
} from '../helpers'

// 第 8 周 · 综合与结课
// 把八周的东西串起来：综合听辨、节奏综合、视唱视奏综合、知识地图、结课与维持模式。
// 陶笛按 12 孔 AC 陶笛讲解（音域 A4–F6），陶笛谱例用 jianpuKey 'C5'，让陶笛自己的 do 显示为不带点的 1。

/** 把带时值的简写变成可播放的声音，可指定乐器 */
const play = (spec: string, instrument?: Instrument): SoundEvent[] =>
  timed(spec).map((n): SoundEvent =>
    n.rest
      ? { type: 'rest', beats: n.beats }
      : { type: 'note', pitch: n.pitches[0], beats: n.beats, instrument },
  )

/** 给带时值的简写配上唱名小字，按顺序一一对应 */
const sung = (spec: string, syllables: string): NotationNote[] => {
  const words = syllables.trim().split(/\s+/)
  return timed(spec).map((n, i) => (n.rest ? n : { ...n, lyric: words[i] }))
}

/** 一段简写里的全部音名（给动手任务用） */
const pitchesOf = (spec: string): string[] =>
  timed(spec)
    .filter((n) => !n.rest)
    .map((n) => n.pitches[0])

// 公有领域旋律与自己编的短句
// 《玛丽有只小羊羔》3 2 1 2 | 3 3 3 – | 2 2 2 – | 3 5 5 –
const MARY_C = 'E4 D4 C4 D4 E4 E4 E4:2 D4 D4 D4:2 E4 G4 G4:2'
// 《欢乐颂》3 3 4 5 | 5 4 3 2 | 1 1 2 3 | 3. 2 2 – | 3 3 4 5 | 5 4 3 2 | 1 1 2 3 | 2. 1 1 –
const ODE_C = 'E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 E4:1.5 D4:0.5 D4:2'
const ODE_OC = 'E5 E5 F5 G5 G5 F5 E5 D5 C5 C5 D5 E5 E5:1.5 D5:0.5 D5:2'
const ODE_OC_FULL = `${ODE_OC} E5 E5 F5 G5 G5 F5 E5 D5 C5 C5 D5 E5 D5:1.5 C5:0.5 C5:2`
// 自己编的 G 大调短句：5 6 7 1 2 – | 1 7 6 – | 5 6 7 1 5 – | 6 7 5 –
const G_PHRASE =
  'D4:0.5 E4:0.5 F#4:0.5 G4:0.5 A4:2 G4 F#4 E4:2 D4:0.5 E4:0.5 F#4:0.5 G4:0.5 D4:2 E4 F#4 D4:2'
const G_PHRASE_OC =
  'D5:0.5 E5:0.5 F#5:0.5 G5:0.5 A5:2 G5 F#5 E5:2 D5:0.5 E5:0.5 F#5:0.5 G5:0.5 D5:2 E5 F#5 D5:2'
// 自己编的 a 小调短句：从 a 出发，回到 a
const AMINOR_PHRASE = 'A4 B4 C5 D5 E5 D5 E5:2 D5 C5 B4 A4 A4:4'
// 四小节综合节奏：四分 | 八分 | 附点 | 休止
const RHYTHM_4BAR = 'q q q q | q e e q q | qd e qd e | q e e hr'

export const week08: Lesson[] = [
  {
    id: 'w8l1',
    week: 8,
    index: 1,
    title: '综合听辨',
    minutes: 7,
    goal: '把音程、和弦、节奏三类听辨放在一起，先判断听到的是哪一类，再用对应的方法说出名字。',
    blocks: [
      {
        type: 'text',
        body: '练耳（Ear Training）练到现在，你已经会单独听音程、听和弦、听节奏。可现实里它们不会分开出现：一段音乐中，既有两个音之间的距离，也有和弦的色彩，还有节奏的脉动。今天的综合听辨只比以前多做一件事——先分类。听到一段声音，先花一秒问自己：这是几个音？有没有音高？分好类，再套用对应的方法。',
      },
      {
        type: 'table',
        headers: ['你听到的', '它多半是', '下一步'],
        rows: [
          ['两个音，先后或同时，能数出"两个"', '音程', '听距离：挤不挤、亮不亮、空不空'],
          [
            '三个或更多音融在一起，有一种整体"色彩"',
            '和弦',
            '先听亮（大）还是柔（小），再听稳不稳',
          ],
          ['没有明显音高，只有长短和空拍', '节奏', '跟着数拍子，找长音和休止'],
        ],
      },
      { type: 'heading', body: '音程：听"距离感"' },
      {
        type: 'text',
        body: '音程（Interval）是两个音之间的距离。听音程不看音有多高，只听两个音隔多远：小二度像挤在一起，有点"硌"；大三度明亮、开阔；纯五度空旷、稳定，像两个音各自站得很开。下面三组都从 C4 出发，只有距离不同。',
      },
      {
        type: 'listen',
        title: '听一听：同一个出发点，三种距离',
        items: [
          { label: `${intervalBetween('C4', 'Db4').name}：挤`, sound: sound.interval('C4', 'Db4') },
          { label: `${intervalBetween('C4', 'E4').name}：亮`, sound: sound.interval('C4', 'E4') },
          { label: `${intervalBetween('C4', 'G4').name}：空`, sound: sound.interval('C4', 'G4') },
        ],
      },
      { type: 'heading', body: '和弦：听"色彩"' },
      {
        type: 'text',
        body: '和弦（Chord）是三个或更多音同时发声。听和弦先分亮与柔：大三和弦明亮，像晴天；小三和弦柔和，像阴天。再听稳不稳：减三和弦有点紧张、站不住，好像要往别处去。最后听有几个音：属七和弦比三和弦多一个音，带着一股"要回家"的劲。',
      },
      {
        type: 'listen',
        title: '听一听：同一个根音 C，三种色彩',
        items: [
          { label: '大三和弦：亮', sound: sound.chord('C', 'maj', 4) },
          { label: '小三和弦：柔', sound: sound.chord('C', 'min', 4) },
          { label: '减三和弦：紧张', sound: sound.chord('C', 'dim', 4) },
        ],
      },
      { type: 'heading', body: '节奏：听"长短和空拍"' },
      {
        type: 'text',
        body: '节奏（Rhythm）没有音高，只看长短。方法是跟着数拍子：先找到速度，再听哪个音长、哪里空了一拍。常见的几个零件——两个八分是一拍里均匀的两半；附点四分加八分是"长—短"两拍；休止是该响的地方没响。下面这条四小节节奏把它们都用上了。',
      },
      {
        type: 'notation',
        title: '一条 4 小节节奏：四分、八分、附点、休止都用上了',
        music: rhythmExample(RHYTHM_4BAR, '4/4', 90),
      },
      {
        type: 'listen',
        title: '混在一起听：三段声音，先分类，再说名字',
        items: [
          { label: '第一段', sound: sound.interval('F4', 'A4') },
          { label: '第二段', sound: sound.chord('F', 'maj', 4) },
          { label: '第三段', sound: sound.rhythm('q e e q h hr') },
        ],
      },
      {
        type: 'tip',
        body: '刚才的三段：第一段是音程（F 到 A，大三度），第二段是和弦（F 大三和弦），第三段是节奏（四分 八分 八分 四分 | 二分 休止两拍）。听辨每天 5 分钟，比一周一次听一小时有效得多——耳朵和肌肉一样，靠的是重复。等车、走路的时候，随便哼两个音问问自己"这是几度"，也是练习。',
      },
    ],
    pitfalls:
      '综合听辨最容易犯的错是"跳过分类"：一上来就猜名字。先花一秒问自己"这是几个音？有没有音高？"，分好类再判断，正确率会高很多。',
    keypoints: [
      {
        q: '综合听辨的第一步是什么？',
        a: '先分类：能数出两个音是音程，三个以上融在一起是和弦，只有长短没有音高是节奏。',
      },
      { q: '听音程主要听什么？', a: '听两个音之间的距离感：小二度挤，大三度亮，纯五度空旷稳定。' },
      {
        q: '听和弦分哪三步？',
        a: '先听亮（大三和弦）还是柔（小三和弦），再听稳不稳（减三和弦紧张），最后听有没有第四个音（七和弦）。',
      },
      {
        q: '听节奏的方法是什么？',
        a: '跟着数拍子，先找速度，再听哪个音长、哪里有休止；两个八分是一拍的两半，附点四分加八分是"长—短"。',
      },
    ],
    quiz: [
      {
        type: 'listen',
        sound: sound.interval('C4', 'E4'),
        prompt: '听一听：两个音先后出现，这是什么音程？',
        options: [
          intervalBetween('C4', 'E4').name,
          intervalBetween('C4', 'Eb4').name,
          intervalBetween('C4', 'G4').name,
        ],
        answer: 0,
        explanation:
          'C 到 E 隔了两个全音（4 个半音），是大三度，听感明亮开阔；小三度只有 3 个半音，纯五度有 7 个。',
      },
      {
        type: 'listen',
        sound: sound.chord('C', 'min', 4),
        prompt: '听一听：这个和弦是"亮"还是"柔"？',
        options: ['小三和弦（柔）', '大三和弦（亮）', '减三和弦（紧张）', '属七和弦'],
        answer: 0,
        explanation: '根音 C 上先叠了一个小三度（C 到 E♭），再叠一个大三度，是小三和弦，听感柔和。',
      },
      {
        type: 'listen',
        sound: sound.rhythm('qd e q q q qr hr'),
        prompt: '听节奏：第二小节哪里空了？',
        options: ['第 2 拍（一个四分休止）', '第 1 拍', '第 3、4 拍都空', '没有休止'],
        answer: 0,
        explanation:
          '第二小节是"四分、四分休止、二分"：第 1 拍响，第 2 拍空，第 3、4 拍是一个长音。',
      },
      {
        type: 'read',
        music: chordExample('F', 'maj', 4, 0, { time: '2/4' }),
        ask: 'chord',
        prompt: '看谱：这三个音组成什么和弦？',
        options: [chordName('F', 'maj'), chordName('F', 'min'), chordName('F', 'dim')],
        answer: 0,
        explanation: 'F 到 A 是大三度，A 到 C 是小三度：根音上叠大三度、再叠小三度，是大三和弦。',
      },
      {
        type: 'read',
        music: intervalExample('G4', 'C5', { time: '2/4' }),
        ask: 'interval',
        prompt: '看谱：G4 到 C5 是什么音程？',
        options: [
          intervalBetween('G4', 'C5').name,
          intervalBetween('G4', 'D5').name,
          intervalBetween('G4', 'B4').name,
        ],
        answer: 0,
        explanation: 'G 到 C 数了四个音级（G A B C），5 个半音，是纯四度。',
      },
    ],
  },
  {
    id: 'w8l2',
    week: 8,
    index: 2,
    title: '节奏积木串起来',
    minutes: 7,
    goal: '能认出并拍出包含四分、八分、附点和休止的四小节节奏，能按"数拍子 → 找长音 → 找空拍"读一条新节奏。',
    blocks: [
      {
        type: 'text',
        body: '节奏（Rhythm）学到现在，零件其实不多：四分、八分、附点、休止。难的不是零件，而是把它们串起来还不乱。这一课用"积木"的办法：一拍的积木、两拍的积木、空拍积木，先分清楚，再拼成四小节。',
      },
      { type: 'heading', body: '一拍的积木' },
      {
        type: 'text',
        body: '以四分音符为一拍，一拍里只有两种常见情况：一个四分音符（念"1"），或者两个八分音符（念"1 又"，平均的两半）。念"又"的时候手在拍点中间，不出声，只在心里数。下面第一小节全是四分，第二小节全是八分，后两小节把两种混着用。',
      },
      {
        type: 'notation',
        title: '一拍的两种积木：四分，与两个八分',
        music: rhythmExample('q q q q | e e e e e e e e | q e e q q | e e e e q q', '4/4', 90),
      },
      {
        type: 'text',
        body: '两拍的积木有三种：两个四分（"1 2"）、一个二分（"1 –"）、附点四分加八分（"1 2-又"，听上去是"长—短"）。附点四分占一拍半，后面那个八分落在第二拍的"又"上，所以听起来有一股往前推的劲。',
      },
      {
        type: 'notation',
        title: '两拍的三种积木：两个四分、二分、附点四分 + 八分',
        music: rhythmExample('q q h | q q q q | qd e qd e | h q q', '4/4', 90),
      },
      {
        type: 'text',
        body: '空拍也是积木。休止符（Rest）是"该响的地方没响"，它和音符一样占拍子：四分休止空一拍，八分休止空半拍。读节奏时休止的位置心里照数、嘴上不出声——很多人一遇到休止就抢拍，就是因为心里没数。下面第一小节空第 2 拍，第二小节空第 4 拍。',
      },
      {
        type: 'notation',
        title: '休止的位置：第一小节空第 2 拍，第二小节空第 4 拍',
        music: rhythmExample('q qr q q | q e e q qr', '4/4', 90),
      },
      { type: 'heading', body: '拼起来：一条四小节节奏' },
      {
        type: 'text',
        body: '读法：先看拍号，然后一小节一小节地数——遇到八分念"又"，遇到附点念"长—短"，遇到休止心里数、嘴不出声。先点播放听一遍，再跟着拍手，最后自己念出来。换拍号也不怕：4/4 拍的强弱规律是强、弱、次强、弱；3/4 拍是强、弱、弱，像华尔兹的"蓬—恰—恰"，积木不变，只是每小节少了一拍。最后记住一个公式：**旋律 = 节奏 + 音高**。同一条节奏换上不同的音就是不同的旋律；任何旋律剥掉音高，剩下的都是一条节奏。',
      },
      {
        type: 'notation',
        title: '四小节综合节奏：四分 | 八分 | 附点 | 长音',
        music: rhythmExample(RHYTHM_4BAR, '4/4', 90),
      },
      {
        type: 'notation',
        title: '换成 3/4 拍：每小节三拍，强 弱 弱',
        music: rhythmExample('q q q | q e e q | qd e q | hd', '3/4', 90),
      },
      {
        type: 'tip',
        body: '速度（Tempo）用每分钟拍数（BPM）表示。同一条节奏，每分钟 60 拍和每分钟 120 拍是同一条节奏，只是快慢不同——各音的长短比例不变。练习时先用慢速数稳，再逐步加快，是最可靠的办法。',
      },
    ],
    pitfalls:
      '读节奏别靠"感觉"：一小节一小节地数，八分念"又"，休止心里数嘴不出声。数得出来，才拍得稳。',
    keypoints: [
      {
        q: '一拍之内常见的两种节奏积木是什么？',
        a: '一个四分音符（念 1），或两个八分音符（念 1 又，平均两半）。',
      },
      {
        q: '两拍的积木有哪三种？',
        a: '两个四分音符（1 2）、一个二分音符（1 –）、附点四分加八分（1 2-又，"长—短"）。',
      },
      {
        q: '休止符在读节奏时怎么处理？',
        a: '和音符一样占拍子：四分休止空一拍，八分休止空半拍；心里照数，嘴上不出声。',
      },
      { q: '4/4 和 3/4 拍的强弱规律分别是什么？', a: '4/4：强 弱 次强 弱；3/4：强 弱 弱。' },
      { q: '速度（BPM）改变会改变节奏型吗？', a: '不会。速度只决定快慢，各音的长短比例不变。' },
    ],
    quiz: [
      {
        type: 'read',
        music: rhythmExample('qd e q q | q qr q q'),
        ask: 'rhythm',
        prompt: '看谱：第一小节的节奏型是？',
        options: [
          '附点四分 八分 四分 四分',
          '四个四分音符',
          '八分 八分 四分 四分 四分',
          '四分 四分休止 四分 四分',
        ],
        answer: 0,
        explanation: '第一小节是附点四分（一拍半）、八分（半拍）、两个四分：念"1 2-又 3 4"。',
      },
      {
        type: 'listen',
        sound: sound.rhythm('e e q e e q q q h'),
        prompt: '听节奏：第二小节的长音（二分音符）从第几拍开始？',
        options: ['第 3 拍', '第 1 拍', '第 2 拍', '第 4 拍'],
        answer: 0,
        explanation: '第二小节是"四分、四分、二分"：前两拍各一个短音，第 3 拍起是一个两拍的长音。',
      },
      {
        type: 'choice',
        prompt: '4/4 拍每小节四拍的基本强弱规律是？',
        options: ['强 弱 次强 弱', '强 弱 弱', '强 强 强 强', '弱 强 弱 强'],
        answer: 0,
        explanation: '4/4 拍是强、弱、次强、弱；"强 弱 弱"是 3/4 拍的规律。',
      },
      {
        type: 'truefalse',
        prompt: '同一条节奏从每分钟 60 拍加快到 120 拍，就变成了另一条节奏。',
        answer: false,
        explanation: '速度只决定快慢，不改变各音的长短比例，节奏型没变。',
      },
      {
        type: 'read',
        music: rhythmExample('q e e q qr | q q h'),
        ask: 'rhythm',
        prompt: '看谱：第一小节的休止在第几拍？',
        options: ['第 4 拍', '第 1 拍', '第 2 拍', '第 3 拍'],
        answer: 0,
        explanation: '第一小节是四分、八分、八分、四分、四分休止，休止正好落在第 4 拍。',
      },
    ],
  },
  {
    id: 'w8l3',
    week: 8,
    index: 3,
    title: '从唱到奏',
    minutes: 8,
    goal: '拿到一条新旋律，能按"看谱 → 唱出来 → 在乐器上奏出来"的顺序完整走一遍，并知道每一步该检查什么。',
    blocks: [
      {
        type: 'text',
        body: '视唱（Sight-singing）是看谱就唱，视奏（Sight-playing）是看谱就奏。它们是同一套读谱能力的两个出口：眼睛看懂了，嘴能唱出来，手才能奏出来。今天把两种合在一起练：每条旋律先唱，再搬到钢琴和陶笛上。',
      },
      { type: 'heading', body: '完整流程：五步' },
      {
        type: 'list',
        ordered: true,
        items: [
          '看调号、拍号：确定调，知道每小节几拍。',
          '找第一个音、最高音和最低音：知道自己要走多远。',
          '默唱一遍，同时用手打拍子。',
          '慢速唱出来，唱错不停。',
          '搬到乐器上：同样的数字、同样的节奏，慢速走一遍。',
        ],
      },
      {
        type: 'text',
        body: '练习一是《玛丽有只小羊羔》的开头，几乎全是级进，适合热身。先看谱在心里唱一遍，再点播放对照，然后用唱名唱出来，最后上乐器——钢琴从 C4 起，陶笛从 C5 起（AC 陶笛最低只到 A4，中央 C 吹不到）。',
      },
      {
        type: 'notation',
        title: '练习一 · 《玛丽有只小羊羔》开头（1=C，钢琴从 C4 起）',
        music: example(sung(MARY_C, 'mi re do re mi mi mi re re re mi sol sol'), { bpm: 96 }),
      },
      {
        type: 'ocarina',
        title: '练习一在陶笛上：高一个八度，用到 C5 D5 E5 G5',
        notes: ['C5', 'D5', 'E5', 'G5'],
      },
      { type: 'heading', body: '练习二：G 大调，从低音 sol 出发' },
      {
        type: 'text',
        body: '调号一个升号，G 大调。这条短句从 1 下面的低音 5（sol）出发，一路级进上到 2，再绕回 5——简谱里开头的 5 6 7 下面都带着低音点。五线谱上你会看到 F♯：它是 G 大调的第 7 个音。唱的时候注意：G 大调里 1 是 G，所以 do 的高度和 C 大调不一样了。',
      },
      {
        type: 'notation',
        title: '练习二 · G 大调短句（钢琴 D4–A4）',
        music: example(sung(G_PHRASE, 'sol la si do re do si la sol la si do sol la si sol'), {
          key: 'G',
          jianpuKey: 'G',
          bpm: 90,
        }),
      },
      {
        type: 'listen',
        title: '听一听：练习二在两件乐器上',
        items: [
          { label: '钢琴：D4–A4', sound: play(G_PHRASE, 'piano') },
          { label: '陶笛：高一个八度，D5–A5', sound: play(G_PHRASE_OC, 'ocarina') },
        ],
      },
      {
        type: 'text',
        body: '练习三是 a 小调——音和 C 大调完全一样，但从 a 出发、回到 a。本 App 的简谱以 a 为 1，唱的时候把它当作 do 就行，体会一下"同一组音，换了个家"的感觉。唱熟了再上乐器，你会发现手指是在"跟着耳朵找音"，而不是在背编号：唱的时候耳朵已经知道下一个音比现在高多少，手指要做的只是把这个距离找出来。这也是为什么学乐器的人都要练视唱——耳朵在前，手在后。',
      },
      {
        type: 'notation',
        title: '练习三 · a 小调短句（A4–E5，钢琴和陶笛音域都够）',
        music: example(sung(AMINOR_PHRASE, 'do re mi fa sol mi sol fa mi re do do'), {
          key: 'C',
          jianpuKey: 'Am',
          bpm: 90,
        }),
      },
      {
        type: 'tip',
        body: '每天挑一条没见过的 4 小节旋律，先唱后奏。难度只要比"完全舒服"高一点点就够了：太简单没进步，太难会挫败。',
      },
    ],
    pitfalls:
      '先唱后奏，别跳过唱：唱是把谱"读进耳朵"，奏只是把耳朵里的音找出来。跳过唱直接上手，手指就只能靠背。',
    keypoints: [
      {
        q: '视唱视奏综合的完整流程是什么？',
        a: '看调号拍号 → 找第一个音、最高音和最低音 → 默唱并打拍 → 慢速唱出来 → 搬到乐器上慢速奏出来。',
      },
      { q: 'G 大调音阶里哪个音要升？', a: '第 7 个音 F 要升半音，写成 F♯；五线谱调号是一个升号。' },
      {
        q: 'a 小调和 C 大调是什么关系？',
        a: '关系大小调，共用同一组音；a 小调从 a 出发、回到 a，色彩比 C 大调柔一些。',
      },
      {
        q: '为什么学乐器要先练视唱？',
        a: '唱熟了，耳朵先知道下一个音高多少、远多少，手指就能跟着耳朵去找音，而不是死背指法编号。',
      },
    ],
    quiz: [
      {
        type: 'read',
        music: example(timed(G_PHRASE), { key: 'G', jianpuKey: 'G' }),
        ask: 'note',
        prompt: '看谱：这条 G 大调短句里，带升号的 F♯ 一共出现了几次？',
        options: ['4 次', '2 次', '1 次', '3 次'],
        answer: 0,
        explanation: '四个小节各出现一次 F♯（第 3、7、11、15 个音），共 4 次。',
      },
      {
        type: 'listen',
        sound: sound.notes('A4 B4 C5 D5 E5', 0.7),
        prompt: '听一听：这五个音从 a 出发往上，以 a 为家。它们是哪个调的音阶片段？',
        options: ['a 自然小调', 'C 大调', 'G 大调', 'F 大调'],
        answer: 0,
        explanation:
          'A B C D E 是 a 自然小调的前五个音；这组音在 C 大调里是从第 6 级开始的，但出发点是 a，所以听作 a 小调。',
      },
      {
        type: 'read',
        music: scaleExample('G', 'major', 4, { key: 'G' }),
        ask: 'scale',
        prompt: '看谱：这条音阶是什么调？',
        options: ['G 大调音阶', 'C 大调音阶', 'D 大调音阶', 'G 和声小调音阶'],
        answer: 0,
        explanation: '从 G 出发回到 G，带一个 F♯，全半音排列是全全半全全全半，是 G 大调音阶。',
      },
      {
        type: 'choice',
        prompt: '视唱视奏的完整流程，哪个顺序对？',
        options: [
          '看调号拍号 → 找第一个音和最高最低音 → 默唱打拍 → 慢速唱 → 搬到乐器',
          '直接上乐器 → 弹错了再看谱 → 最后才唱',
          '先唱名字 → 再看调号 → 再找音域 → 最后打拍子',
          '默唱 → 看谱 → 弹奏 → 看调号',
        ],
        answer: 0,
        explanation: '眼睛先看明白，嘴再唱出来，手最后才动：先读进耳朵，再交给手指。',
      },
      {
        type: 'truefalse',
        prompt: '视奏时弹错了一个音，应该立刻停下来，从出错的地方反复重来。',
        answer: false,
        explanation: '第一遍要慢速完整走完，错了不停，保持拍子；第二遍再回头修出错的小节。',
      },
    ],
    handsOn: {
      type: 'piano',
      notes: pitchesOf(MARY_C),
      label:
        '先唱后弹：《玛丽有只小羊羔》前四小节（1=C，右手 C 位置）：mi re do re | mi mi mi – | re re re – | mi sol sol –',
    },
    vocalTip:
      '【哼鸣找位置】哼鸣（Humming）就是闭着嘴哼"嗯"。先哼一遍旋律，感觉鼻梁和额头有轻微的震动，再张开嘴用唱名唱——声音会自然落在同一个位置上，不挤不喊。',
  },
  {
    id: 'w8l4',
    week: 8,
    index: 4,
    title: '八周知识地图',
    minutes: 7,
    goal: '把八周学过的知识点连成一张图：音 → 记谱与节奏 → 音程 → 音阶与调 → 和弦 → 进行 → 用起来。',
    blocks: [
      {
        type: 'text',
        body: '八周的内容看起来很多，其实是一层一层往上搭的：先有单个的音，再有两个音之间的距离，然后是一串音（音阶），再是叠在一起的音（和弦），最后是把它们组织起来（进行、旋律）。这一课从底层往上走一遍，把每个知识点放回它该在的位置。以后忘了什么，你就知道该回到哪一层去找——知识是有依赖的：音程不清楚，和弦就听不明白；音阶不熟，调号就记不住。',
      },
      { type: 'heading', body: '第一、二层：音与记谱' },
      {
        type: 'text',
        body: '一切从一个音开始。音有四个属性：高低、长短、强弱、音色，高低由振动快慢决定。把一个八度平均分成 12 份，每一份是一个半音（Semitone），这就是十二平均律（Equal Temperament）——钢琴上 7 个白键加 5 个黑键，正好 12 个半音。音名 C D E F G A B 循环使用，唱名 do re mi fa sol la si 跟着调走。写下来就是谱：五线谱用位置记音高，简谱用数字记级数，调号决定数字 1 是谁；时值用音符的形状（简谱用增时线、减时线、附点）表示，拍号规定每小节几拍，休止符表示不出声但照数。',
      },
      {
        type: 'keyboard',
        title: '一个八度 = 12 个半音 = 7 个白键 + 5 个黑键（从 C4 到 C5）',
        notes: ['C4', 'C#4', 'D4', 'D#4', 'E4', 'F4', 'F#4', 'G4', 'G#4', 'A4', 'A#4', 'B4', 'C5'],
      },
      { type: 'heading', body: '第三、四层：音程、音阶与调' },
      {
        type: 'text',
        body: '两个音之间隔多远，叫音程（Interval）。名字由两部分组成：度数（数了几个音级）和性质（大、小、纯、增、减，看半音数）——度数管"名字"，半音数管"大小"。听感上：纯八度、纯五度最融合；大小三度、大小六度协和，但带着色彩；二度、七度和三全音不协和。',
      },
      {
        type: 'notation',
        title: '纯五度 C4–G4：数五个音级，7 个半音',
        music: intervalExample('C4', 'G4', { time: '2/4', melodic: false }),
      },
      {
        type: 'text',
        body: '一串按规则排好的音叫音阶（Scale）。大调的口诀是全全半全全全半；从大调第 6 级出发得到关系小调（自然小调），把小调第 7 级升高半音就是和声小调。换一个出发点就换了一个调（Key），调号记录这个调需要哪些升降号；沿五度圈（Circle of Fifths）每走一步，调号就多一个升号或少一个降号。五声音阶只取大调的 1 2 3 5 6，很多民歌都用它。',
      },
      {
        type: 'notation',
        title: 'G 大调音阶：调号一个升号（F♯），全全半全全全半',
        music: scaleExample('G', 'major', 4, { key: 'G', bpm: 100 }),
      },
      { type: 'heading', body: '第五、六层：和弦与进行' },
      {
        type: 'text',
        body: '三个音按三度叠起来是三和弦（Triad）：根音上叠大三度、再叠小三度是大三和弦；反过来是小三和弦；两个小三度叠起来是减三和弦。再加一个三度就是七和弦，属七和弦最常见。和弦按级数排成进行（Progression），最经典的是 I–IV–V–I；级数还分三种功能：主功能（I）、下属功能（IV）、属功能（V）。旋律就是在这些和弦之上唱出来的那条线。最上面一层，是把这一切用起来的三种能力：听辨、视唱、视奏——它们不是新知识，而是把知识变成反应。',
      },
      {
        type: 'notation',
        title: 'C 大调 I–IV–V–I：C → F → G → C（每个和弦两拍）',
        music: example(timed('C4+E4+G4:2 F4+A4+C5:2 G4+B4+D5:2 C4+E4+G4:2'), { bpm: 80 }),
      },
      {
        type: 'table',
        headers: ['周', '主题', '一句话回顾'],
        rows: [
          ['第 1 周', '音与记谱', '音的四个属性；键盘、音名与唱名；简谱的基本写法'],
          ['第 2 周', '节奏与五线谱入门', '拍子、休止符、常见节奏型；五线谱的线与间'],
          ['第 3 周', '音程与 C 大调', '两个音之间的距离；第一条音阶'],
          ['第 4 周', '和弦入门', '三和弦、七和弦，以及怎样听出它们'],
          ['第 5 周', '调式与调号', 'G 大调、F 大调、小调、五声音阶、五度圈'],
          ['第 6 周', '和弦进行与旋律', '级数、常用进行、歌曲结构'],
          ['第 7 周', '视谱与乐器衔接', '两种谱互认；看谱就能唱、弹、吹；练习计划'],
          ['第 8 周', '综合与结课', '听辨、节奏、视唱视奏综合；知识地图；维持模式'],
        ],
      },
    ],
    pitfalls:
      '知识是一层搭一层的：音程不清楚，和弦就听不明白；音阶不熟，调号就记不住。哪一层松了，回去补那一层，别硬背上面一层的结论。',
    keypoints: [
      {
        q: '八周的知识可以分成哪几层？',
        a: '音 → 记谱与节奏 → 音程 → 音阶与调 → 和弦 → 和弦进行与旋律 → 听辨、视唱、视奏。',
      },
      {
        q: '一个八度里有几个半音？',
        a: '12 个半音：十二平均律把八度平均分成 12 份，钢琴上是 7 个白键加 5 个黑键。',
      },
      {
        q: '音程的名字由什么决定？',
        a: '度数（数了几个音级）加性质（大、小、纯、增、减，由半音数决定）。',
      },
      {
        q: '大调音阶的全半音口诀是什么？关系小调从哪里出发？',
        a: '全全半全全全半；关系小调从大调的第 6 级出发，和声小调再把第 7 级升高半音。',
      },
      {
        q: 'C 大调里 I–IV–V 是哪三个和弦？各是什么功能？',
        a: 'C、F、G 三个大三和弦；I 是主功能，IV 是下属功能，V 是属功能。',
      },
    ],
    quiz: [
      {
        type: 'choice',
        prompt: '大调音阶的全音、半音排列是？',
        options: [
          '全 全 半 全 全 全 半',
          '全 半 全 全 半 全 全',
          '全 全 全 半 全 全 半',
          '半 全 全 半 全 全 全',
        ],
        answer: 0,
        explanation: '大调从主音出发是全全半全全全半，最后那个半音正好落在第 7 级和主音之间。',
      },
      {
        type: 'read',
        music: chordExample('A', 'min', 4, 0, { time: '2/4' }),
        ask: 'chord',
        prompt: '看谱：这三个音组成什么和弦？',
        options: [chordName('A', 'min'), chordName('A', 'maj'), chordName('A', 'dim')],
        answer: 0,
        explanation:
          'A 到 C 是小三度，C 到 E 是大三度：根音上叠小三度、再叠大三度，是小三和弦。它也是 C 大调的第 6 级和弦（vi）。',
      },
      {
        type: 'listen',
        sound: sound.interval('C4', 'A4'),
        prompt: '听一听：这是什么音程？',
        options: [
          intervalBetween('C4', 'A4').name,
          intervalBetween('C4', 'G4').name,
          intervalBetween('C4', 'E4').name,
        ],
        answer: 0,
        explanation: 'C 到 A 数了六个音级（C D E F G A），9 个半音，是大六度。',
      },
      {
        type: 'truefalse',
        prompt: 'a 小调（自然小调）和 C 大调用的是同一组音，只是主音不同。',
        answer: true,
        explanation: '对。它们是关系大小调，都没有升降号；C 大调从 C 出发，a 小调从 A 出发。',
      },
      {
        type: 'read',
        music: scaleExample('F', 'major', 4, { key: 'F' }),
        ask: 'scale',
        prompt: '看谱：这条音阶是什么调？',
        options: ['F 大调音阶', 'C 大调音阶', 'f 自然小调音阶', 'G 大调音阶'],
        answer: 0,
        explanation:
          '从 F 出发回到 F，带一个 B♭（F 大调的第 4 个音），全半音排列是全全半全全全半。',
      },
    ],
    handsOn: {
      type: 'piano',
      notes: ['C4', 'E4', 'G4', 'F4', 'A4', 'C5', 'G4', 'B4', 'D5', 'C4', 'E4', 'G4'],
      label: '在琴上弹出 C 大调的 I–IV–V–I：C → F → G → C（每个和弦的三个音一起按，各两拍）',
    },
  },
  {
    id: 'w8l5',
    week: 8,
    index: 5,
    title: '结课与下一步',
    minutes: 7,
    goal: '完成结业自测，知道之后如何进入"维持模式"：每天由 App 自动安排复习、练耳、钢琴和陶笛练习。',
    blocks: [
      {
        type: 'text',
        body: '恭喜你走到这里。八周，四十节课，从"音为什么有高低"一路学到"看谱就能唱、能弹、能吹"。最后一课做两件事：给自己做一次结业自测，然后看看接下来怎么走。',
      },
      { type: 'heading', body: '结业自测清单' },
      {
        type: 'list',
        items: [
          '我能说出音的四个属性，并在键盘上找到任何一个音名。',
          '我能在五线谱和简谱之间找到同一个音、认出同一条旋律。',
          '我能拍出带八分、附点和休止的四小节节奏。',
          '我能听辨大小三度、纯五度等常见音程，分辨大小三和弦。',
          '我能写出 C、G、F 大调音阶，知道它们的关系小调。',
          '我能弹出 C 大调的 I–IV–V–I 进行，听出属七和弦。',
          '我能视唱一条 C 大调短句，并在钢琴上视奏四小节。',
          '我能在陶笛上吹出一首短歌，气息稳、音头干净。',
        ],
      },
      { type: 'heading', body: '毕业曲：《欢乐颂》全曲' },
      {
        type: 'text',
        body: '用这首曲子把所有东西串起来：先看谱默唱，再用唱名唱出来，然后在钢琴（从中央 C4 起）或陶笛（从 C5 起）上奏出来。注意第四小节和第八小节的附点节奏——第一个音一拍半，第二个音半拍，是整首曲子最需要放慢的地方。',
      },
      {
        type: 'notation',
        title: '《欢乐颂》全曲 · 陶笛从 C5 起（钢琴可低一个八度）',
        music: example(timed(ODE_OC_FULL), { jianpuKey: 'C5', bpm: 90 }),
      },
      {
        type: 'listen',
        title: '听一听：毕业曲在两件乐器上',
        items: [
          { label: '钢琴：从中央 C4 起', sound: play(ODE_C, 'piano') },
          { label: '陶笛：高一个八度，从 C5 起', sound: play(ODE_OC_FULL, 'ocarina') },
        ],
      },
      { type: 'heading', body: '之后是什么：维持模式' },
      {
        type: 'list',
        items: [
          '复习：今天到期的要点卡、错题和听辨卡。',
          '练耳：音程、和弦、节奏的听辨，量不大，但天天有。',
          '钢琴：短句视奏和已经学过的曲子。',
          '陶笛：指法、长音和短曲。',
        ],
      },
      { type: 'heading', body: '复习卡是怎么排的' },
      {
        type: 'text',
        body: '课程学完后，App 会进入维持模式（Maintenance Mode）：不再有新课，每天从上面四类练习里自动排好当天的内容，你不需要再想"今天练什么"，打开就能开始。其中复习卡是这样运作的：每节课的要点总结会自动变成复习卡，一张新卡第一次在明天出现，之后每答一次"记得"，间隔就拉长一级。答"忘了"，它明天再来一次；答"模糊"，间隔只稍微拉长一点。所以越熟的卡越少出现，你的时间会自动留给还不熟的东西。',
      },
      {
        type: 'table',
        headers: ['连续答"记得"的次数', '下一次出现的间隔'],
        rows: [
          ['第 1 次', '3 天后'],
          ['第 2 次', '7 天后'],
          ['第 3 次', '15 天后'],
          ['第 4 次', '30 天后'],
          ['第 5 次', '60 天后'],
          ['第 6 次及以上', '120 天后'],
        ],
      },
      {
        type: 'tip',
        body: '维持模式能保住你的水平；想继续往上走，可以挑一个方向：给歌曲配和弦（从 I、IV、V 开始），用五声音阶即兴（Improvisation），沿五度圈认识更多的调，或者完整啃下一首曲子。每天 10 分钟，比周末两小时更有用——你需要做的，只是打开它。',
      },
    ],
    pitfalls:
      '结课不是终点。学过的东西如果不复习，几周后就会开始模糊——维持模式每天只要十来分钟，它的作用就是让这一幕不发生。',
    keypoints: [
      {
        q: '课程学完后 App 会进入什么模式？',
        a: '维持模式：不再有新课，每天从复习、练耳、钢琴、陶笛四类练习里自动安排当天的内容。',
      },
      {
        q: '复习卡的间隔是怎样递增的？',
        a: '1 天、3 天、7 天、15 天、30 天、60 天、120 天；每答一次"记得"升一级，答"忘了"回到明天。',
      },
      {
        q: '结业的最低标准可以怎么衡量？',
        a: '自测清单八条里能做到六条以上：认音与记谱、拍节奏、听音程与和弦、写音阶、弹进行、视唱视奏、陶笛吹短歌。',
      },
      {
        q: '接下来可以往哪些方向继续？',
        a: '给歌曲配和弦（从 I、IV、V 开始）、用五声音阶即兴、沿五度圈认识更多调、完整啃下一首曲子。',
      },
    ],
    quiz: [
      {
        type: 'listen',
        sound: sound.interval('C4', 'F4'),
        prompt: '听一听：这是什么音程？',
        options: [
          intervalBetween('C4', 'F4').name,
          intervalBetween('C4', 'G4').name,
          intervalBetween('C4', 'E4').name,
        ],
        answer: 0,
        explanation: 'C 到 F 数了四个音级，5 个半音，是纯四度。',
      },
      {
        type: 'read',
        music: chordExample('C', 'maj', 4, 1, { time: '2/4' }),
        ask: 'inversion',
        prompt: '看谱：这个 C 大三和弦是原位还是转位？',
        options: ['第一转位（最低的音是 E）', '原位（最低的音是 C）', '第二转位（最低的音是 G）'],
        answer: 0,
        explanation: '三个音还是 C E G，但最低的音是 E——和弦的三音在下面，所以是第一转位。',
      },
      {
        type: 'read',
        music: scaleExample('A', 'harmonicMinor', 4),
        ask: 'scale',
        prompt: '看谱：这条音阶是什么调式？',
        options: ['a 和声小调音阶', 'a 自然小调音阶', 'A 大调音阶', 'C 大调音阶'],
        answer: 0,
        explanation: '从 a 出发回到 a，第 7 个音升高了半音（G♯），这是和声小调的标志。',
      },
      {
        type: 'listen',
        sound: sound.rhythm('q e e q q h q q'),
        prompt: '听节奏：第一小节的读法是？',
        options: [
          '四分 八分 八分 四分 四分',
          '四个四分音符',
          '附点四分 八分 四分 四分',
          '二分 四分 四分 四分',
        ],
        answer: 0,
        explanation: '第一小节是四分、八分、八分、四分、四分，共四拍；第二小节是二分加两个四分。',
      },
      {
        type: 'choice',
        prompt: '进入维持模式后，一张复习卡如果你连续答"记得"，它出现的间隔会怎样变化？',
        options: [
          '越来越长：3 → 7 → 15 → 30 → 60 → 120 天',
          '每天都出现',
          '越来越短',
          '立刻消失，不再出现',
        ],
        answer: 0,
        explanation:
          '复习卡按 1、3、7、15、30、60、120 天的间隔出现，答"记得"就升一级；答"忘了"回到明天。',
      },
    ],
    handsOn: {
      type: 'ocarina',
      notes: pitchesOf(ODE_OC_FULL),
      label: '毕业曲：在陶笛上吹《欢乐颂》全曲（1=C，从 C5 起）',
    },
    vocalTip:
      '【收尾放松】每次唱完，用哼鸣从高到低滑下来，再做一个深呼吸，让嗓子回到放松的状态。嗓子不累，才能天天唱。',
  },
]
