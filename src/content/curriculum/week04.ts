import type { Lesson } from '../types'
import { chordExample, chordName, example, sound, timed } from '../helpers'

// 第 4 周 · 和弦入门
// 三个音叠在一起：三和弦、七和弦，以及怎样听出它们。
// 和弦音一律由 chordNotes 生成（chordExample / sound.chord）；看谱题的正确选项直接用 chordName 生成，不会和谱例对不上。
// 和弦谱例不显示简谱：简谱一格只能写一个音，会把和弦写成"最低的那个音"，容易误会。

export const week04: Lesson[] = [
  {
    id: 'w4l1',
    week: 4,
    index: 1,
    title: '三和弦：三个音叠起来',
    minutes: 6,
    goal: '知道和弦是三个或更多个音同时发声，三和弦由根音、三音、五音按三度叠成，会在键盘上找出 C、F、G 三个大三和弦。',
    blocks: [
      {
        type: 'text',
        body: '到现在为止，我们听的要么是一个音，要么是两个音——音程。这一周开始，把更多的音放到一起：**三个或更多个音同时响起来，就是和弦（Chord）**。其实你早就听过和弦：钢琴左手"轰"地按下去的一片声音、吉他扫一下弦、合唱里几个声部同时唱，都是和弦。如果说音程是"距离"，那和弦就是"颜色"：一首歌是明快还是忧伤，很大一部分由它用的和弦决定。',
      },
      { type: 'heading', body: '先认一个：C、E、G' },
      {
        type: 'notation',
        title: 'C、E、G 三个音一起响：这就是一个和弦',
        music: chordExample('C', 'maj', 4, 0, { time: '2/4', bpm: 80, showJianpu: false }),
      },
      {
        type: 'listen',
        title: '听一听：先拆开，再合上',
        items: [
          { label: '一个一个听：C → E → G', sound: sound.notes('C4 E4 G4', 1) },
          { label: '同时按下：这就是和弦', sound: sound.chordPitches('C4 E4 G4', 2) },
        ],
      },
      {
        type: 'text',
        body: '这三个音各有名字，名字是按**从根音往上数第几个音**来的：最下面出发的 **C 叫根音（Root）**；往上数到第 3 个音，**E 叫三音（Third）**；再数到第 5 个音，**G 叫五音（Fifth）**。由根音、三音、五音这样三个音组成的和弦，叫**三和弦（Triad）**。和弦的名字跟着根音走：根音是 C，它就叫"C 某某和弦"——C E G 这一个，叫 C 大三和弦，"大"是什么意思，下一课马上讲。',
      },
      {
        type: 'keyboard',
        notes: ['C4', 'E4', 'G4'],
        title: '根音 C、三音 E、五音 G：三个白键，中间各隔开一个白键',
      },
      {
        type: 'text',
        body: '在键盘上找这三个音有个简单的办法：从 C 出发，**隔一个白键取一个**——C、（跳过 D）E、（跳过 F）G。换句话说，三个音是**一个三度摞一个三度叠上去**的：C 到 E 是三度，E 到 G 也是三度。这种搭法叫**三度叠置**，几乎所有常见和弦都是这么搭出来的。用上一周的级数来说，它取的正是音阶的第 1、3、5 级。',
      },
      {
        type: 'notation',
        title: '把同样的搭法搬到 F 和 G 上：F A C、G B D（每个和弦两拍）',
        music: example(timed('C4+E4+G4:2 F4+A4+C5:2 G4+B4+D5:2 C4+E4+G4:2'), {
          bpm: 80,
          showJianpu: false,
        }),
      },
      {
        type: 'text',
        body: '这套"隔一个取一个"的搭法可以搬到任何音上。从 F 出发：F、（跳过 G）A、（跳过 B）C，得到 F A C；从 G 出发：G、（跳过 A）B、（跳过 C）D，得到 G B D。C、F、G 这三个和弦全是白键，是钢琴上最好按的三个和弦，也是无数歌曲的骨架——怎样把它们连起来用，第 6 周会专门讲。',
      },
      {
        type: 'listen',
        title: '听一听：白键上的三个和弦',
        items: [
          { label: 'C 和弦：C E G', sound: sound.chord('C', 'maj', 4) },
          { label: 'F 和弦：F A C', sound: sound.chord('F', 'maj', 4) },
          { label: 'G 和弦：G B D', sound: sound.chord('G', 'maj', 4) },
        ],
      },
      { type: 'heading', body: '和弦在谱子上怎么写' },
      {
        type: 'text',
        body: '五线谱上，和弦的几个音**上下摞着写在同一个位置**，像一座小塔，一起响。流行歌谱则用更省事的**和弦记号（Chord Symbol）**：一个字母表示根音，后面的小标记表示和弦的种类。比如 **C** 表示 C 大三和弦，**F** 表示 F 大三和弦，**G7** 表示 G 属七和弦（本周后面会讲）。流行歌谱的歌词上方常标着 C、Am、F、G 这些字母——它们不是音名，而是"这里该按哪个和弦"。',
      },
      {
        type: 'tip',
        body: '和弦还可以"拆开弹"：把三个音一个接一个弹出，而不是同时按下，叫**琶音（Arpeggio）**。很多钢琴曲的左手伴奏、吉他的分解和弦都是琶音——听起来像旋律，骨子里是和弦。',
      },
    ],
    pitfalls:
      '三和弦的三个音不是随便挑的：从根音往上，每隔一个音取一个（三度叠置）。C E G 是和弦，C D E 不是。',
    keypoints: [
      { q: '什么是和弦？', a: '三个或更多个音同时发声；它决定音乐的"颜色"。' },
      {
        q: '三和弦由哪三个音组成？',
        a: '根音、三音、五音——从根音往上数第 3 个和第 5 个音，也就是两个三度叠起来（三度叠置）。',
      },
      {
        q: 'C 大三和弦的三个音是什么？在键盘上怎么找？',
        a: 'C E G；从 C 出发，隔一个白键取一个白键。',
      },
      {
        q: '和弦记号 C、F、G 各表示什么？',
        a: '以这个字母为根音的大三和弦：C 是 C E G，F 是 F A C，G 是 G B D。',
      },
      { q: '什么是琶音？', a: '把和弦的音一个接一个先后弹出，而不是同时按下。' },
    ],
    quiz: [
      {
        type: 'read',
        music: chordExample('G', 'maj', 4, 0, { time: '2/4', showJianpu: false }),
        ask: 'chord',
        prompt: '看谱：这三个音组成什么和弦？',
        options: [chordName('G', 'maj'), chordName('C', 'maj'), chordName('F', 'maj')],
        answer: 0,
        explanation: '三个音是 G、B、D，最下面的根音是 G，所以是 G 大三和弦。',
      },
      {
        type: 'choice',
        prompt: '三和弦的三个音分别叫什么？',
        options: ['根音、三音、五音', '低音、中音、高音', '主音、属音、导音', 'do、re、mi'],
        answer: 0,
        explanation:
          '名字是按从根音往上数第几个音来的：根音、第 3 个音（三音）、第 5 个音（五音）。',
      },
      {
        type: 'choice',
        prompt: 'C 大三和弦由哪三个音组成？',
        options: ['C E G', 'C D E', 'C F A', 'D F A'],
        answer: 0,
        explanation: '从 C 出发隔一个白键取一个：C、E、G。C D E 是挨着的三个音，不是三度叠置。',
      },
      {
        type: 'listen',
        sound: sound.notes('C4 E4 G4', 0.8),
        prompt: '听一听：这三个音先后出现。如果把它们同时按下，是哪个和弦？',
        options: ['C 大三和弦', 'F 大三和弦', 'G 大三和弦'],
        answer: 0,
        explanation:
          '依次听到的是 C、E、G；这三个音同时响就是 C 大三和弦，这种"拆开弹"的听法正是琶音。',
      },
      {
        type: 'play',
        prompt: '在键盘上依次弹出 C 大三和弦的三个音：C4、E4、G4。',
        notes: ['C4', 'E4', 'G4'],
        explanation: '三个音都弹出后，试着三个音一起按下去——那就是 C 大三和弦。',
      },
    ],
    handsOn: {
      type: 'piano',
      notes: ['C4', 'E4', 'G4', 'F4', 'A4', 'C5'],
      label:
        '依次弹出 C 大三和弦（C4 E4 G4）和 F 大三和弦（F4 A4 C5）的三个音；每个和弦弹完后，试着三个音一起按下去听听。',
    },
  },
  {
    id: 'w4l2',
    week: 4,
    index: 2,
    title: '大三和弦与小三和弦',
    minutes: 7,
    goal: '知道大三和弦是"大三度 + 小三度"、小三和弦是"小三度 + 大三度"，决定大小的是三音，听得出"亮"与"柔"的差别。',
    blocks: [
      {
        type: 'text',
        body: '上一课的三个和弦 C、F、G 有个共同点：听起来都**明亮、开朗**。但和弦不都是这个味道。同样在白键上"隔一个取一个"，从 D 出发得到 **D F A**，听起来却柔和得多，还带一点忧伤。搭法一模一样，味道为什么不同？原因只有一个：**中间那个音——三音——变了。**',
      },
      {
        type: 'notation',
        title: '同样搭法的两个和弦：C E G 与 D F A',
        music: example(timed('C4+E4+G4:2 D4+F4+A4:2'), { bpm: 80, showJianpu: false }),
      },
      {
        type: 'listen',
        title: '听一听：明亮与柔和',
        items: [
          { label: 'C E G：明亮', sound: sound.chordPitches('C4 E4 G4') },
          { label: 'D F A：柔和', sound: sound.chordPitches('D4 F4 A4') },
        ],
      },
      {
        type: 'text',
        body: '为了看清到底是哪里变了，把两个和弦放到**同一个根音**上比：在 C 上叠出 C E G，叫**大三和弦**；把中间的 E 降低半音，换成 E♭，得到 C E♭ G，叫**小三和弦**。两个和弦只差**中间这一个音**，根音和五音完全相同——所以，决定一个和弦"大"还是"小"的，是**三音**。',
      },
      {
        type: 'notation',
        title: '同一个根音 C：大三和弦（中间是 E）与小三和弦（中间是 E♭）',
        music: example(timed('C4+E4+G4:2 C4+Eb4+G4:2'), { bpm: 80, showJianpu: false }),
      },
      {
        type: 'listen',
        title: '听一听：只动一个音',
        items: [
          { label: '大三和弦：C E G', sound: sound.chordPitches('C4 E4 G4') },
          { label: '小三和弦：C E♭ G', sound: sound.chordPitches('C4 Eb4 G4') },
        ],
      },
      {
        type: 'keyboard',
        notes: ['C4', 'Eb4', 'E4', 'G4'],
        title: 'C 和 G 不动，中间是 E（大）还是 E♭（小）',
      },
      {
        type: 'text',
        body: '用第 3 周的尺子量一量，就更清楚了。**大三和弦**是下面一个**大三度**（C–E，4 个半音）加上面一个**小三度**（E–G，3 个半音）；**小三和弦**正好反过来：下面是**小三度**（C–E♭，3 个半音），上面是**大三度**（E♭–G，4 个半音）。所以记住一句话就够了：**下面那个三度是大，和弦就是大；是小，和弦就是小。**',
      },
      {
        type: 'table',
        headers: ['', '大三和弦', '小三和弦'],
        rows: [
          ['三个音', 'C E G', 'C E♭ G'],
          ['下面的三度（根音到三音）', '大三度（4 个半音）', '小三度（3 个半音）'],
          ['上面的三度（三音到五音）', '小三度（3 个半音）', '大三度（4 个半音）'],
          ['听感', '明亮、开朗，像晴天', '柔和、忧伤，像阴天'],
          ['和弦记号', 'C', 'Cm（m 表示 minor，小）'],
        ],
      },
      {
        type: 'text',
        body: '白键上现成的小三和弦有三个：从 D、E、A 出发各"隔一个取一个"——**D F A（Dm）、E G B（Em）、A C E（Am）**。加上 C、F、G 三个大三和弦，白键上七个"隔一个取一个"的组合就只剩 B 那一组还没认（下一课讲它）。弹一弹，用耳朵确认一下：Am 是不是比 C 柔一些？',
      },
      {
        type: 'notation',
        title: '白键上的三个小三和弦：D F A、E G B、A C E',
        music: example(timed('D4+F4+A4:2 E4+G4+B4:2 A4+C5+E5:2 D4+F4+A4:2'), {
          bpm: 80,
          showJianpu: false,
        }),
      },
      {
        type: 'listen',
        title: '听一听：Am 与 C',
        items: [
          { label: 'Am：A C E', sound: sound.chord('A', 'min', 4) },
          { label: '对比，C：C E G', sound: sound.chord('C', 'maj', 4) },
        ],
      },
      {
        type: 'ocarina',
        notes: ['C5', 'E5', 'G5'],
        title:
          '陶笛一次只能吹一个音，那就把和弦"拆开"吹：C 大三和弦的三个音 C5 E5 G5（小三和弦 D F A 同理）',
      },
      {
        type: 'tip',
        body: '大、小和弦的情绪不是死规矩：大三和弦也能用在伤感的歌里，小三和弦也能写出很有力量的曲子。"亮"和"柔"只是入门时的把手，先抓住它；听多了你会发现，在不同的曲子里它们还有更细的味道。',
      },
    ],
    pitfalls:
      '大小看的是下面那个三度（根音到三音）：大三度是大三和弦，小三度是小三和弦。别去看上面那个三度，它正好相反。',
    keypoints: [
      {
        q: '大三和弦和小三和弦的结构有什么不同？',
        a: '大三和弦 = 大三度 + 小三度；小三和弦 = 小三度 + 大三度。决定大小的是下面那个三度，也就是根音到三音的距离。',
      },
      {
        q: '在同一个根音上，大三和弦与小三和弦相差哪个音？',
        a: '只差三音：C 大三和弦是 C E G，C 小三和弦是 C E♭ G。',
      },
      {
        q: '大三和弦、小三和弦各是什么听感？',
        a: '大三和弦明亮、开朗；小三和弦柔和、略带忧伤。',
      },
      {
        q: '和弦记号 C 与 Cm 有什么区别？',
        a: 'C 是 C 大三和弦（C E G），Cm 是 C 小三和弦（C E♭ G）；m 表示 minor（小）。',
      },
      { q: '白键上有哪三个小三和弦？', a: 'D F A（Dm）、E G B（Em）、A C E（Am）。' },
    ],
    quiz: [
      {
        type: 'read',
        music: chordExample('C', 'min', 4, 0, { time: '2/4', showJianpu: false }),
        ask: 'chord',
        prompt: '看谱：这三个音组成什么和弦？',
        options: [chordName('C', 'min'), chordName('C', 'maj'), chordName('F', 'maj')],
        answer: 0,
        explanation:
          '三个音是 C、E♭、G：根音到三音是小三度，所以是 C 小三和弦。中间那个带降号的音，就是大小和弦的分水岭。',
      },
      {
        type: 'read',
        music: chordExample('A', 'min', 4, 0, { time: '2/4', showJianpu: false }),
        ask: 'chord',
        prompt: '看谱：这三个音全是白键，组成什么和弦？',
        options: [chordName('A', 'min'), chordName('A', 'maj'), chordName('C', 'maj')],
        answer: 0,
        explanation:
          '三个音是 A、C、E：A 到 C 是小三度，C 到 E 是大三度，所以是 A 小三和弦（Am）。',
      },
      {
        type: 'choice',
        prompt: '一个小三和弦，下面（根音到三音）和上面（三音到五音）各是什么三度？',
        options: ['小三度 + 大三度', '大三度 + 小三度', '大三度 + 大三度', '小三度 + 小三度'],
        answer: 0,
        explanation: '小三和弦是下面小三度、上面大三度；下面大三度、上面小三度的，是大三和弦。',
      },
      {
        type: 'listen',
        sound: sound.chord('C', 'min', 4),
        prompt: '听一听：这个和弦是明亮还是柔和？',
        options: ['柔和，是小三和弦', '明亮，是大三和弦'],
        answer: 0,
        explanation: '这是 C E♭ G，中间的三音降低了半音，听起来柔和，是小三和弦。',
      },
      {
        type: 'truefalse',
        prompt: '决定一个三和弦是大还是小的，是它的五音。',
        answer: false,
        explanation: '决定大小的是三音：大三和弦和小三和弦的根音、五音相同，只有中间的三音差半音。',
      },
    ],
    handsOn: {
      type: 'ocarina',
      notes: ['C5', 'E5', 'G5', 'D5', 'F5', 'A5'],
      label:
        '用陶笛把两个和弦"拆开"吹：先吹 C 大三和弦的三个音 C5 E5 G5（明亮），再吹 D 小三和弦的三个音 D5 F5 A5（柔和），体会味道的变化。',
    },
    vocalTip:
      '【唱出"亮"与"柔"】先唱 do mi sol（大三和弦的三个音），再把中间的音降低半音唱一遍——这个音的唱名可以记成"me"。不用纠结唱名对不对，重点是听中间那个音往下"沉"了一点点，整个味道就变了。声音放轻，像叹气一样唱。',
  },
  {
    id: 'w4l3',
    week: 4,
    index: 3,
    title: '减三和弦与增三和弦',
    minutes: 6,
    goal: '认识减三和弦（两个小三度）和增三和弦（两个大三度），凑齐四种三和弦，听出减的紧张与增的漂浮。',
    blocks: [
      {
        type: 'text',
        body: '三和弦是两个三度叠起来的，而三度只有两种：大三度、小三度。两个三度排队，一共只有四种搭配：**大 + 小**是大三和弦，**小 + 大**是小三和弦；还剩两种——**小 + 小**和**大 + 大**。它们就是今天要认识的**减三和弦（Diminished）**和**增三和弦（Augmented）**。它们没有大小三和弦那么常见，但个性鲜明，认出来很有成就感。',
      },
      {
        type: 'notation',
        title: '减三和弦：B D F（全是白键）',
        music: chordExample('B', 'dim', 4, 0, { time: '2/4', bpm: 80, showJianpu: false }),
      },
      {
        type: 'text',
        body: '先看**减三和弦**。白键上还剩最后一组"隔一个取一个"没认：从 B 出发，B、（跳过 C）D、（跳过 E）F，得到 **B D F**。量一量：B 到 D 是小三度，D 到 F 又是小三度——两个小三度叠在一起，就是减三和弦。和弦记号写作 **Bdim** 或 **B°**。它的味道很特别：**紧张、不安**，像动画片里坏人要出场、或者事情不对劲时的配乐；它"站不稳"，好像总要往别处去。',
      },
      {
        type: 'notation',
        title: '增三和弦：C E G♯',
        music: chordExample('C', 'aug', 4, 0, { time: '2/4', bpm: 80, showJianpu: false }),
      },
      {
        type: 'text',
        body: '再看**增三和弦**：**大 + 大**。从 C 出发，C、E，再把五音 G 升高半音变成 **G♯**，得到 **C E G♯**：C 到 E 是大三度，E 到 G♯ 又是大三度。和弦记号写作 **Caug** 或 **C+**。它的味道是**漂浮、恍惚**，像失重了一样，不知道会落到哪里。增三和弦很少当主角，多用来做过渡，或者制造奇幻的气氛。',
      },
      {
        type: 'listen',
        title: '听一听：同一个根音 C 上的四种三和弦',
        items: [
          { label: '大三和弦：C E G（明亮）', sound: sound.chord('C', 'maj', 4) },
          { label: '小三和弦：C E♭ G（柔和）', sound: sound.chord('C', 'min', 4) },
          { label: '减三和弦：C E♭ G♭（紧张）', sound: sound.chord('C', 'dim', 4) },
          { label: '增三和弦：C E G♯（漂浮）', sound: sound.chord('C', 'aug', 4) },
        ],
      },
      {
        type: 'table',
        headers: ['三和弦', '结构', '例子', '听感', '记号'],
        rows: [
          ['大三和弦', '大三度 + 小三度', 'C E G', '明亮、开朗', 'C'],
          ['小三和弦', '小三度 + 大三度', 'C E♭ G', '柔和、忧伤', 'Cm'],
          [
            '减三和弦',
            '小三度 + 小三度',
            'B D F、C E♭ G♭',
            '紧张、不安',
            'Cdim、Bdim（或 C°、B°）',
          ],
          ['增三和弦', '大三度 + 大三度', 'C E G♯', '漂浮、恍惚', 'Caug（或 C+）'],
        ],
      },
      {
        type: 'keyboard',
        notes: ['C4', 'Eb4', 'Gb4', 'E4', 'G#4'],
        title: 'C 减三和弦（C E♭ G♭）与 C 增三和弦（C E G♯）：五音低了半音，或高了半音',
      },
      {
        type: 'notation',
        title: '同一个根音 C：大三 → 减三 → 增三 → 大三',
        music: example(timed('C4+E4+G4:2 C4+Eb4+Gb4:2 C4+E4+G#4:2 C4+E4+G4:2'), {
          bpm: 80,
          showJianpu: false,
        }),
      },
      {
        type: 'text',
        body: '"减"和"增"这两个名字是怎么来的？看看**根音到五音**的距离就明白了：大三和弦、小三和弦的根音到五音都是**纯五度**（7 个半音）；减三和弦的根音到五音少了一个半音，是**减五度**（6 个半音）；增三和弦的根音到五音多了一个半音，是**增五度**（8 个半音）。五音被"减"了，就叫减三和弦；被"增"了，就叫增三和弦——正好和上一周学的增减音程对上了。',
      },
      {
        type: 'text',
        body: '增三和弦还有一个有意思的性质：相邻两个音之间都是 4 个半音，把最高的音再往上 4 个半音，又回到根音的高度——三个音谁也不比谁更像"根"。这就是它听起来"漂浮"的原因：没有哪个音是落脚点。',
      },
      {
        type: 'tip',
        body: '减三和弦和增三和弦，现在只要"认识"就够了：看到能叫出名字，听到能感觉出"紧张"或"漂浮"。等以后学和弦进行，你会见到减三和弦怎样把音乐"推"向下一个和弦。',
      },
    ],
    pitfalls:
      '减三和弦 = 小 + 小，增三和弦 = 大 + 大，别记反：两个小三度挤在一起，五音被"减"低了，所以叫减。',
    keypoints: [
      {
        q: '三和弦一共几种？',
        a: '四种，由两个三度的搭配决定：大 + 小是大三和弦，小 + 大是小三和弦，小 + 小是减三和弦，大 + 大是增三和弦。',
      },
      {
        q: '减三和弦的结构和例子？',
        a: '两个小三度叠成，如 B D F、C E♭ G♭；记号 dim 或 °；听感紧张、不安。',
      },
      {
        q: '增三和弦的结构和例子？',
        a: '两个大三度叠成，如 C E G♯；记号 aug 或 +；听感漂浮、恍惚。',
      },
      {
        q: '"减"和"增"的名字从哪来？',
        a: '从根音到五音的距离：大三、小三和弦都是纯五度（7 个半音），减三和弦的根音到五音只有 6 个半音（减五度），增三和弦有 8 个半音（增五度）。',
      },
      {
        q: '增三和弦为什么听起来"漂浮"？',
        a: '相邻两个音之间都是 4 个半音，最高音再往上 4 个半音又回到根音的高度，没有哪个音像"根"，所以没有落脚点。',
      },
    ],
    quiz: [
      {
        type: 'read',
        music: chordExample('B', 'dim', 4, 0, { time: '2/4', showJianpu: false }),
        ask: 'chord',
        prompt: '看谱：这三个全是白键的音组成什么和弦？',
        options: [chordName('B', 'dim'), chordName('B', 'min'), chordName('C', 'maj')],
        answer: 0,
        explanation:
          '三个音是 B、D、F：B 到 D 是小三度，D 到 F 也是小三度，小 + 小，所以是 B 减三和弦。',
      },
      {
        type: 'read',
        music: chordExample('C', 'aug', 4, 0, { time: '2/4', showJianpu: false }),
        ask: 'chord',
        prompt: '看谱：C、E 和一个带升号的 G♯，组成什么和弦？',
        options: [chordName('C', 'aug'), chordName('C', 'maj'), chordName('C', 'min')],
        answer: 0,
        explanation: 'C 到 E 是大三度，E 到 G♯ 又是大三度，大 + 大，是 C 增三和弦。',
      },
      {
        type: 'choice',
        prompt: '减三和弦由哪两个三度叠成？',
        options: ['小三度 + 小三度', '大三度 + 小三度', '大三度 + 大三度', '小三度 + 大三度'],
        answer: 0,
        explanation:
          '减三和弦是两个小三度叠成的；小三度 + 大三度是小三和弦，大三度 + 大三度是增三和弦。',
      },
      {
        type: 'listen',
        sound: sound.chord('C', 'dim', 4),
        prompt: '听一听：这个和弦给人什么感觉？',
        options: ['紧张、不安，像是站不稳', '明亮、开朗', '柔和、忧伤', '平稳，没有特别感觉'],
        answer: 0,
        explanation: '这是 C 减三和弦（C E♭ G♭），两个小三度挤在一起，听起来紧张、不安。',
      },
      {
        type: 'truefalse',
        prompt: '增三和弦相邻两个音之间都是 4 个半音，所以它听起来没有明显的根音。',
        answer: true,
        explanation:
          '对。增三和弦 = 大三度 + 大三度，相邻的音都隔 4 个半音，最高音再往上 4 个半音又回到根音，所以没有哪个音像"根"。',
      },
    ],
    handsOn: {
      type: 'piano',
      notes: ['C4', 'Eb4', 'Gb4', 'C4', 'E4', 'G#4'],
      label: '依次弹出减三和弦 C E♭ G♭ 和增三和弦 C E G♯ 的三个音，对比"紧张"与"漂浮"两种味道。',
    },
  },
  {
    id: 'w4l4',
    week: 4,
    index: 4,
    title: '七和弦：再叠一个三度',
    minutes: 7,
    goal: '知道七和弦是在三和弦上再叠一个三度（四个音），认识属七、大七、小七三种常用七和弦及它们的听感。',
    blocks: [
      {
        type: 'text',
        body: '三和弦是两个三度叠起来的。那再往上叠一个三度呢？就得到四个音的和弦，叫**七和弦（Seventh Chord）**。为什么叫"七"不叫"四"？因为第四个音距离根音是**七度**——和弦的命名一直看着根音。第四个音也就顺理成章叫**七音（Seventh）**。',
      },
      {
        type: 'notation',
        title: 'C 属七和弦：C E G B♭（四个音）',
        music: chordExample('C', 'dom7', 4, 0, { time: '2/4', bpm: 80, showJianpu: false }),
      },
      {
        type: 'listen',
        title: '听一听：三和弦再添一个音',
        items: [
          { label: '先听三和弦：C E G', sound: sound.chordPitches('C4 E4 G4', 2) },
          { label: '再加上 B♭：C E G B♭', sound: sound.chordPitches('C4 E4 G4 Bb4', 2) },
        ],
      },
      {
        type: 'text',
        body: '上面这个是**属七和弦（Dominant 7th）**，最常见的七和弦。它的结构是**大三和弦 + 小三度**：C E G，再往上叠一个小三度到 B♭。听感上，它比大三和弦多了一点**紧张、没说完的感觉**，好像话讲到一半，非要接下一句不可。流行歌里的 **G7**、**C7**，记号就是一个数字 7。',
      },
      {
        type: 'notation',
        title: 'C 大七和弦：C E G B',
        music: chordExample('C', 'maj7', 4, 0, { time: '2/4', bpm: 80, showJianpu: false }),
      },
      {
        type: 'text',
        body: '如果在大三和弦上叠的是**大三度**，得到 **C E G B**，叫**大七和弦（Major 7th）**，记号 **Cmaj7**。它的根音到七音是大七度（11 个半音）。听感**明亮又梦幻**，带一点慵懒的"高级感"，抒情歌和爵士乐里很爱用它。',
      },
      {
        type: 'notation',
        title: 'C 小七和弦：C E♭ G B♭',
        music: chordExample('C', 'min7', 4, 0, { time: '2/4', bpm: 80, showJianpu: false }),
      },
      {
        type: 'text',
        body: '把小三和弦再叠一个小三度，得到 **C E♭ G B♭**，叫**小七和弦（Minor 7th）**，记号 **Cm7**。听感比小三和弦更**松弛、慵懒**，是流行歌里最常见的柔和和弦之一。',
      },
      {
        type: 'table',
        headers: ['七和弦', '下面的三和弦', '最上面叠的三度', '四个音', '听感', '记号'],
        rows: [
          ['属七和弦', '大三和弦', '小三度', 'C E G B♭', '明亮中带着紧张', 'C7'],
          ['大七和弦', '大三和弦', '大三度', 'C E G B', '明亮、梦幻', 'Cmaj7'],
          ['小七和弦', '小三和弦', '小三度', 'C E♭ G B♭', '柔和、慵懒', 'Cm7'],
        ],
      },
      {
        type: 'listen',
        title: '听一听：同一个根音 C 上的三种七和弦',
        items: [
          { label: '属七和弦 C7：C E G B♭', sound: sound.chord('C', 'dom7', 4) },
          { label: '大七和弦 Cmaj7：C E G B', sound: sound.chord('C', 'maj7', 4) },
          { label: '小七和弦 Cm7：C E♭ G B♭', sound: sound.chord('C', 'min7', 4) },
        ],
      },
      {
        type: 'keyboard',
        notes: ['C4', 'E4', 'G4', 'Bb4', 'B4'],
        title: 'C7 用到 B♭，Cmaj7 用到 B——只差这一个音',
      },
      {
        type: 'notation',
        title: 'C7 → Cmaj7 → Cm7 → C7（每个和弦两拍）',
        music: example(timed('C4+E4+G4+Bb4:2 C4+E4+G4+B4:2 C4+Eb4+G4+Bb4:2 C4+E4+G4+Bb4:2'), {
          bpm: 80,
          showJianpu: false,
        }),
      },
      {
        type: 'text',
        body: '白键上也能按出七和弦：还是"隔一个取一个"，只是取四个音。从 G 出发得到 G B D F，就是 **G7**；从 C 出发得到 C E G B，是 **Cmaj7**；从 D 出发得到 D F A C，是 **Dm7**。它们在流行歌里出现得非常多。',
      },
      {
        type: 'tip',
        body: '七和弦在流行歌谱里到处都是：Fmaj7、G7、Am7、Cmaj7……现在看到这些记号，你已经能说出它们的四个音了。不用急着把每一种都听出来，先记住 C7 的"紧张"和 Cmaj7 的"梦幻"这两种味道，其余的慢慢来。',
      },
    ],
    pitfalls:
      '七和弦是四个音，不是七个音；"七"来自根音到第四个音（七音）的七度。属七是"大三和弦 + 小三度"，大七是"大三和弦 + 大三度"，别混。',
    keypoints: [
      {
        q: '什么是七和弦？为什么叫"七"？',
        a: '在三和弦上再叠一个三度，共四个音；第四个音（七音）距离根音七度，所以叫七和弦。',
      },
      {
        q: '属七和弦的结构、四个音和记号？',
        a: '大三和弦 + 小三度，C 属七和弦是 C E G B♭，记号 C7；明亮中带着紧张。',
      },
      {
        q: '大七和弦的结构、四个音和记号？',
        a: '大三和弦 + 大三度，C 大七和弦是 C E G B，记号 Cmaj7；明亮、梦幻。',
      },
      {
        q: '小七和弦的结构、四个音和记号？',
        a: '小三和弦 + 小三度，C 小七和弦是 C E♭ G B♭，记号 Cm7；柔和、松弛。',
      },
      {
        q: 'C7 和 Cmaj7 差在哪个音？',
        a: '只差七音：C7 的七音是 B♭，Cmaj7 的七音是 B，相差半音。',
      },
    ],
    quiz: [
      {
        type: 'read',
        music: chordExample('C', 'dom7', 4, 0, { time: '2/4', showJianpu: false }),
        ask: 'chord',
        prompt: '看谱：这四个音组成什么和弦？',
        options: [chordName('C', 'dom7'), chordName('C', 'maj7'), chordName('C', 'maj')],
        answer: 0,
        explanation: '四个音是 C、E、G、B♭：C 大三和弦上面再叠一个小三度，是 C 属七和弦（C7）。',
      },
      {
        type: 'read',
        music: chordExample('G', 'dom7', 4, 0, { time: '2/4', showJianpu: false }),
        ask: 'chord',
        prompt: '看谱：这四个全是白键的音组成什么和弦？',
        options: [chordName('G', 'dom7'), chordName('G', 'maj'), chordName('G', 'maj7')],
        answer: 0,
        explanation: '四个音是 G、B、D、F：G 大三和弦上面再叠一个小三度，是 G 属七和弦（G7）。',
      },
      {
        type: 'listen',
        sound: sound.chord('C', 'maj7', 4),
        prompt: '听一听：和 C7 相比，这个和弦最上面的音高了一点，听感更明亮、梦幻。它最可能是？',
        options: ['Cmaj7（大七和弦）', 'C7（属七和弦）', 'C（大三和弦）'],
        answer: 0,
        explanation: '这是 C E G B：大三和弦上叠的是大三度，七音是 B，所以是 C 大七和弦。',
      },
      {
        type: 'choice',
        prompt: '七和弦有几个音？"七"指的是什么？',
        options: [
          '四个音；第四个音距离根音七度',
          '七个音；一共七个音',
          '三个音；第五个音距离根音七度',
          '四个音；一共七个半音',
        ],
        answer: 0,
        explanation: '七和弦是四个音的和弦，"七"来自第四个音（七音）距离根音七度。',
      },
      {
        type: 'truefalse',
        prompt: '属七和弦是在大三和弦上再叠一个大三度。',
        answer: false,
        explanation: '属七和弦是大三和弦 + 小三度；大三和弦 + 大三度得到的是大七和弦。',
      },
    ],
    handsOn: {
      type: 'piano',
      notes: ['C4', 'E4', 'G4', 'Bb4', 'C4', 'E4', 'G4', 'B4'],
      label:
        '依次弹出 C7 的四个音（C4 E4 G4 B♭4），再把 B♭4 换成 B4 弹出 Cmaj7，听听"紧张"与"梦幻"的差别。',
    },
  },
  {
    id: 'w4l5',
    week: 4,
    index: 5,
    title: '换个顺序还是它：转位与听辨',
    minutes: 8,
    goal: '知道三和弦的三个音换个上下位置（转位）还是同一个和弦，会看最低的音判断原位与转位，掌握听和弦的三步法。',
    blocks: [
      {
        type: 'text',
        body: '这一课做两件事，正好一个用眼睛、一个用耳朵。先用眼睛看：和弦的三个音如果**换个上下顺序**，还是同一个和弦吗？再用耳朵听：听到一个和弦，怎样一步一步叫出它的名字？',
      },
      {
        type: 'notation',
        title: '原位：根音 C 在最低处（C E G）',
        music: chordExample('C', 'maj', 4, 0, { time: '2/4', bpm: 80, showJianpu: false }),
      },
      {
        type: 'notation',
        title: '第一转位：把 C 挪到最上面，三音 E 在最低处（E G C）',
        music: chordExample('C', 'maj', 4, 1, { time: '2/4', bpm: 80, showJianpu: false }),
      },
      {
        type: 'notation',
        title: '第二转位：再把 E 挪上去，五音 G 在最低处（G C E）',
        music: chordExample('C', 'maj', 4, 2, { time: '2/4', bpm: 80, showJianpu: false }),
      },
      {
        type: 'listen',
        title: '听一听：三种位置的 C 大三和弦',
        items: [
          { label: '原位：C E G', sound: sound.chordPitches('C4 E4 G4') },
          { label: '第一转位：E G C', sound: sound.chordPitches('E4 G4 C5') },
          { label: '第二转位：G C E', sound: sound.chordPitches('G4 C5 E5') },
        ],
      },
      {
        type: 'text',
        body: '答案是：**还是同一个和弦**。三个音一个没多、一个没少，明亮的色彩也没变，只是"站姿"不同。这种把根音（或三音）挪高一层的做法叫**转位（Inversion）**。判断方法只看**最低的那个音是谁**：最低是**根音**，叫**原位**；最低是**三音**，叫**第一转位**；最低是**五音**，叫**第二转位**。听起来，原位最"稳"，转位稍带一点晃动；但大与小一听就能听出来，不受转位影响。',
      },
      {
        type: 'keyboard',
        notes: ['C4', 'E4', 'G4', 'C5'],
        title:
          '三种位置用到的音：C E G（原位）· E G C5（第一转位）· G C5 E5（第二转位；E5 要用键盘旁的箭头切到高一个八度才看得到）',
      },
      { type: 'heading', body: '听和弦的三步' },
      {
        type: 'list',
        ordered: true,
        items: [
          '**先听亮还是柔**：明亮开朗的是大三和弦，柔和忧伤的是小三和弦。',
          '**再听稳不稳**：如果既不亮也不柔，而是紧张不安或漂浮恍惚，那就是减三和弦或增三和弦。',
          '**最后听厚不厚**：三个音是三和弦；听起来更厚、更有"味道"，多了一个音的，是七和弦。',
        ],
      },
      {
        type: 'text',
        body: '为什么先听亮柔，而不是先找根音？因为转位随时可能出现，**最低的音不一定是根音**，一上来就找根音很容易判断错。先抓住最可靠的特征——色彩——再听稳定性，最后听厚度，一步一个脚印，比一上来就猜名字靠谱得多。',
      },
      {
        type: 'listen',
        title: '混在一起听：先分类，再说味道',
        items: [
          { label: '第 1 个', sound: sound.chord('F', 'maj', 4) },
          { label: '第 2 个', sound: sound.chord('A', 'min', 4) },
          { label: '第 3 个', sound: sound.chord('C', 'dom7', 4) },
          { label: '第 4 个', sound: sound.chord('B', 'dim', 4) },
        ],
      },
      {
        type: 'table',
        headers: ['听到什么感觉', '和弦', '记号', '结构'],
        rows: [
          ['明亮、开朗', '大三和弦', 'C', '大三度 + 小三度'],
          ['柔和、忧伤', '小三和弦', 'Cm', '小三度 + 大三度'],
          ['紧张、不安', '减三和弦', 'Cdim', '小三度 + 小三度'],
          ['漂浮、恍惚', '增三和弦', 'Caug', '大三度 + 大三度'],
          ['明亮中带紧张，更厚', '属七和弦', 'C7', '大三和弦 + 小三度'],
          ['明亮、梦幻，更厚', '大七和弦', 'Cmaj7', '大三和弦 + 大三度'],
          ['柔和、慵懒，更厚', '小七和弦', 'Cm7', '小三和弦 + 小三度'],
        ],
      },
      {
        type: 'text',
        body: '刚才那四个：第 1 个明亮（F 大三和弦），第 2 个柔和（A 小三和弦），第 3 个更厚、带一点紧张（C 属七和弦），第 4 个紧张不安（B 减三和弦）——你都听出来了吗？没全对也很正常。练习的小窍门是：听完一个和弦，试着把它的音**拆开哼出来**，先哼最低的，再往上找第二个、第三个。每天比三组，听上一周，你的耳朵就会自己"认得"这几种味道。App 里"练耳"的和弦听辨，就是照这个顺序设计的：先分大小，再加减、增，再加七和弦，最后加转位。',
      },
      {
        type: 'tip',
        body: '记住：和弦是谁，由**三个（或四个）音是哪些**决定，和它们的上下顺序无关——就像一家人不管谁站在最前面都是一家人。这也是为什么同一个和弦在钢琴上有好几种按法，弹琴的人会挑最顺手的那一种。',
      },
    ],
    pitfalls:
      '听和弦别只盯着最低的那个音——它可能是三音或五音（转位）。先听色彩（亮、柔、紧张、漂浮），再听厚度，最后才去找根音。',
    keypoints: [
      {
        q: '什么是转位？',
        a: '把和弦里的音换一下上下位置（通常把根音挪高一个八度），三个音不变、色彩不变，还是同一个和弦。',
      },
      {
        q: '怎样判断原位、第一转位、第二转位？',
        a: '看最低的音是谁：根音在最低是原位，三音在最低是第一转位，五音在最低是第二转位。',
      },
      {
        q: 'C 大三和弦的三种位置各是哪些音（从低到高）？',
        a: '原位 C E G；第一转位 E G C；第二转位 G C E。',
      },
      {
        q: '听和弦的三步是什么？',
        a: '先听亮还是柔（大/小），再听稳不稳（减/增），最后听厚不厚（三和弦还是七和弦）。',
      },
      {
        q: '为什么听和弦不要先找根音？',
        a: '因为转位时最低的音不一定是根音，先找根音容易错；色彩不受转位影响，更可靠。',
      },
    ],
    quiz: [
      {
        type: 'read',
        music: chordExample('C', 'maj', 4, 1, { time: '2/4', showJianpu: false }),
        ask: 'inversion',
        prompt: '看谱：还是 C E G 三个音，但最低的音是 E。这是 C 大三和弦的哪种位置？',
        options: ['第一转位（三音在最低）', '原位（根音在最低）', '第二转位（五音在最低）'],
        answer: 0,
        explanation:
          '三个音还是 C、E、G，只是 C 被挪到了最上面；最低的音是三音 E，所以是第一转位。',
      },
      {
        type: 'read',
        music: chordExample('F', 'maj', 4, 2, { time: '2/4', showJianpu: false }),
        ask: 'inversion',
        prompt: '看谱：这三个音是 F 大三和弦的音（F A C），最低的音是 C。这是哪种位置？',
        options: ['第二转位（五音在最低）', '原位（根音在最低）', '第一转位（三音在最低）'],
        answer: 0,
        explanation: 'F 大三和弦的三个音是 F、A、C；现在五音 C 在最低处，所以是第二转位。',
      },
      {
        type: 'listen',
        sound: sound.chord('C', 'dom7', 4),
        prompt: '听一听：这是三和弦还是七和弦？注意听它的"厚度"。',
        options: ['七和弦（四个音，更厚）', '三和弦（三个音）'],
        answer: 0,
        explanation: '这是 C7（C E G B♭），四个音，比三和弦更厚，还带着一点紧张。',
      },
      {
        type: 'choice',
        prompt: '听到一个和弦：明亮开朗，但比三和弦更厚，还带一点紧张。最可能是？',
        options: ['属七和弦', '减三和弦', '小三和弦', '增三和弦'],
        answer: 0,
        explanation:
          '明亮 → 大三和弦打底；更厚 → 多了一个音；带点紧张 → 叠的是小三度。合起来就是属七和弦。',
      },
      {
        type: 'truefalse',
        prompt: 'E G C（E 在最低）和 C E G 是两个不同的和弦。',
        answer: false,
        explanation: '三个音完全相同，只是位置不同，都是 C 大三和弦；E 在最低的那个叫第一转位。',
      },
    ],
    handsOn: {
      type: 'piano',
      notes: ['C4', 'E4', 'G4', 'E4', 'G4', 'C5'],
      label:
        '依次弹出 C 大三和弦的原位（C4 E4 G4）和第一转位（E4 G4 C5），听听色彩一样亮、稳定感略有不同。',
    },
    vocalTip:
      '【唱"和弦琶音"】把 do mi sol do（C4 E4 G4 C5）像爬楼梯一样唱上去，再 sol mi do 走下来，每一级都轻轻唱，别用力。唱熟了，听到一个和弦时，你就能在心里把它的三个音"拆"出来。',
  },
]
