import type { Instrument, Lesson, MusicExample, NotationNote, SoundEvent } from '../types'
import { example, keySignature, scaleExample, sound, timed, type ExampleOptions } from '../helpers'

// 第 5 周 · 调式与调号
// 换一个"家"：G 大调、F 大调、小调、五声音阶和五度圈。
// 音阶一律由 scaleExample / sound.scale 生成，调号的数量和升降的音由 keySignature 算出，不手写。
// 小调谱例的五线谱调号写关系大调（a 小调：key 'C' + jianpuKey 'Am'），和第 7、8 周一致：
// 五线谱和 keySignature 都按大调查表，直接写 'Am' 会查错。
// 陶笛按 12 孔 AC 陶笛讲解（音域 A4–F6），动手任务只用 C5–C6 这一段。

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

/** 调号的中文写法，由乐理库算出 */
const sigOf = (key: string): string => {
  const s = keySignature(key)
  if (s.type === 'none') return '没有升降号'
  const mark = s.type === 'sharp' ? '♯' : '♭'
  return `${s.count} 个${s.type === 'sharp' ? '升号' : '降号'}（${s.notes.map((n) => `${n}${mark}`).join(' ')}）`
}

/** 五声音阶的看谱题：只取五个音（不带高八度的主音），最后一个音拖成两拍，正好是 3/4 拍的两小节 */
function pentaLine(
  tonic: string,
  type: 'majorPentatonic' | 'minorPentatonic',
  opts: ExampleOptions = {},
): MusicExample {
  const five = scaleExample(tonic, type, 4, { time: '3/4' }).notes.slice(0, 5)
  const last = five[4]
  return example([...five.slice(0, 4), { ...last, beats: 2 }], { time: '3/4', ...opts })
}

// 自己编的短句：同一个"形状"，一次住在 G 大调，一次住在 F 大调。
// 每一小节：主和弦的分解 → 级进 → 属七和弦的分解 → si 回到 do。
// G 大调：sol mi do – | re mi fa – | sol fa re si | do———
const G_PHRASE = 'D5 B4 G4:2 A4 B4 C5:2 D5 C5 A4 F#4 G4:4'
const G_SOLFEGE = 'sol mi do re mi fa sol fa re si do'
// F 大调：形状相同，家搬到 F（高一个八度给陶笛用）
const F_PHRASE = 'C5 A4 F4:2 G4 A4 Bb4:2 C5 Bb4 G4 E4 F4:4'
const F_PHRASE_OC = 'C6 A5 F5:2 G5 A5 Bb5:2 C6 Bb5 G5 E5 F5:4'
// 五声音阶短句：只用 do re mi sol la（高一个八度给陶笛用）
const PENTA_PHRASE =
  'E4:0.5 G4:0.5 A4:0.5 G4:0.5 E4:2 D4:0.5 E4:0.5 D4:0.5 C4:0.5 D4:2 G4:0.5 A4:0.5 G4:0.5 E4:0.5 G4:2 D4:0.5 E4:0.5 D4 C4:2'
const PENTA_PHRASE_OC =
  'E5:0.5 G5:0.5 A5:0.5 G5:0.5 E5:2 D5:0.5 E5:0.5 D5:0.5 C5:0.5 D5:2 G5:0.5 A5:0.5 G5:0.5 E5:0.5 G5:2 D5:0.5 E5:0.5 D5 C5:2'

export const week05: Lesson[] = [
  {
    id: 'w5l1',
    week: 5,
    index: 1,
    title: 'G 大调：一个升号的家',
    minutes: 7,
    goal: '知道把大调的配方从 G 出发走一遍会得到 G 大调音阶，只有 F 要升高半音；认识一个升号的调号，会读 1=G 的简谱。',
    blocks: [
      {
        type: 'text',
        body: '第 3 周说过，**全全半全全全半**是大调的"配方"，从任何一个音出发都能搭出一条大调音阶。这一周我们就真的搬一次家：把 do 从 C 挪到别的音上，看看新家长什么样。第一站是 G——它离 C 最近，只多了**一个黑键**。别紧张，配方没变，只是有一个音要"改一改名字"。',
      },
      { type: 'heading', body: '从 G 出发，按配方走一遍' },
      {
        type: 'text',
        body: '出发点是 G。前两步 G–A、A–B 都是全音，第三步 B–C 是半音，正好和配方对上；C–D、D–E 又是两个全音。走到第六步卡住了：配方要 E 往上走一个**全音**，可 E 上面紧挨着的白键是 F，只有半音；而且 F–G 是全音，配方却要半音。办法很简单：**把 F 升高半音，换成 F♯**。这样 E–F♯ 是全音、F♯–G 是半音，两处都对上了。',
      },
      {
        type: 'notation',
        title: '从 G 出发搭出来的音阶：只有 F 要升高半音（谱子里临时写了升号）',
        music: scaleExample('G', 'major', 4, { bpm: 100 }),
      },
      {
        type: 'listen',
        title: '听一听：G 大调音阶，和它的两处半音',
        items: [
          { label: 'G 大调音阶上行', sound: sound.scale('G', 'major', 4) },
          {
            label: '半音：B → C（mi–fa，白键挨着白键）',
            sound: sound.interval('B4', 'C5', true, 1),
          },
          {
            label: '半音：F♯ → G（si–do，黑键到白键）',
            sound: sound.interval('F#5', 'G5', true, 1),
          },
          { label: '对比，全音：G → A（do–re）', sound: sound.interval('G4', 'A4', true, 1) },
        ],
      },
      { type: 'heading', body: '调号：把升号写在开头' },
      {
        type: 'text',
        body: '每个 F 都单独写一个升号太麻烦。既然整首曲子里所有的 F 都要升，干脆**在谱号后面先写一个升号**，意思是"这一行所有的 F 都弹成 F♯"。这就是**调号（Key Signature）**：G 大调的调号是**一个升号（F♯）**。在高音谱表上，它写在第五线——回忆一下"鹅给爸端饭"，第五线正是 F。以后看到调号只有一个升号的谱子，它多半就是 G 大调。',
      },
      {
        type: 'notation',
        title: 'G 大调音阶：调号一个升号（F♯），简谱写 1=G',
        music: scaleExample('G', 'major', 4, { key: 'G', bpm: 100 }),
      },
      { type: 'heading', body: '1=G：简谱里的新家' },
      {
        type: 'text',
        body: '简谱这边更省事：数字一个不改，只把左上角的 1=C 换成 **1=G**，意思是"数字 1 唱在 G 的高度上"。于是 1 2 3 4 5 6 7 就是 G A B C D E F♯。第 3 周的级数也原样搬了过来：**G 是主音（do），D 是属音（sol），F♯ 是导音（si）**——导音离主音只有半音，照样最想回家。听下面这条短句，最后正是 si 回到 do。',
      },
      {
        type: 'notation',
        title: '一条 G 大调短句：最后 si（F♯）回到 do（G）',
        music: example(sung(G_PHRASE, G_SOLFEGE), { key: 'G', jianpuKey: 'G', bpm: 90 }),
      },
      {
        type: 'keyboard',
        notes: ['G4', 'A4', 'B4', 'C5', 'D4', 'E4', 'F#4'],
        title: 'G 大调用到的七个音（C4 到 C5 这一组）：白键 C D E G A B，加一个黑键 F♯',
      },
      {
        type: 'tip',
        body: '记一个小规律：新家需要升高的那个音，正好是它的第 7 级（si，导音）。另外，调号里的升号管一整行，谱子中间的 F 不用再写升号；只有哪个 F 想弹回不带升号的，才会临时加一个还原号。',
      },
    ],
    pitfalls:
      'G 大调要升的是 F（第 7 级 si），不是别的音；调号写在谱号后面，管这一整行所有的 F。简谱里 1=G 的意思是"数字 1 唱在 G 上"。',
    keypoints: [
      {
        q: 'G 大调音阶是哪些音？哪个音要升？',
        a: 'G A B C D E F♯ G；只有 F 要升高半音（F♯），它是 G 大调的第 7 级，也就是导音。',
      },
      {
        q: 'G 大调的调号是什么？升号写在哪？',
        a: '一个升号（F♯），写在谱号后面；在高音谱表上它落在第五线，也就是 F 的位置。',
      },
      {
        q: 'G 大调里哪两处是半音？',
        a: 'B–C（第 3–4 级，mi–fa）和 F♯–G（第 7–8 级，si–do）；其余相邻的音之间都是全音。',
      },
      {
        q: '简谱写 1=G 是什么意思？',
        a: '数字 1 唱在 G 的高度上，1 2 3 4 5 6 7 对应 G A B C D E F♯；数字本身不变，只是整体搬了家。',
      },
      {
        q: 'G 大调的主音、属音、导音分别是什么？',
        a: '主音 G（do）、属音 D（sol）、导音 F♯（si）。',
      },
    ],
    quiz: [
      {
        type: 'read',
        music: scaleExample('G', 'major', 4, { key: 'G' }),
        ask: 'scale',
        prompt: '看谱：调号是一个升号，音阶从 G 出发回到 G。这是什么音阶？',
        options: ['G 大调音阶', 'C 大调音阶', 'F 大调音阶', 'a 小调音阶'],
        answer: 0,
        explanation: '从 G 出发、按"全全半全全全半"回到 G，只有一个 F♯，是 G 大调音阶。',
      },
      {
        type: 'choice',
        prompt: '从 G 出发搭大调音阶，需要把哪个音升高半音？',
        options: ['F（变成 F♯）', 'B（变成 B♯）', 'C（变成 C♯）', 'E（变成 E♯）'],
        answer: 0,
        explanation: '只有把 F 升高半音，E–F♯ 才是全音、F♯–G 才是半音，配方才对得上。',
      },
      {
        type: 'read',
        music: example(sung(G_PHRASE, G_SOLFEGE), { key: 'G', jianpuKey: 'G' }),
        ask: 'note',
        prompt: '看谱：调号告诉我们所有的 F 都是 F♯。这个 F♯ 在 1=G 的简谱里是数字几、第几级？',
        options: ['7，第 7 级（si）', '5，第 5 级（sol）', '2，第 2 级（re）', '4，第 4 级（fa）'],
        answer: 0,
        explanation:
          '1=G 时，1 2 3 4 5 6 7 是 G A B C D E F♯，F♯ 对应数字 7，也就是导音 si；短句最后它回到了 1（G）。',
      },
      {
        type: 'listen',
        sound: sound.interval('F#5', 'G5', true, 1),
        prompt: '听一听：G 大调的 si 到 do（F♯ → G），这两个音之间是？',
        options: ['半音', '全音', '大三度'],
        answer: 0,
        explanation: 'F♯ 到 G 只差一个半音，所以 F♯ 才是 G 大调的导音，最想回到 G。',
      },
      {
        type: 'truefalse',
        prompt: '调号里的升号只管它旁边那一个音，同一行后面的 F 还要再写一遍升号。',
        answer: false,
        explanation:
          '调号写在谱号后面，管这一整行所有的 F；只有想弹回不带升号的 F 时，才临时写还原号。',
      },
    ],
    handsOn: {
      type: 'piano',
      notes: ['C5', 'D5', 'E5', 'F#5', 'G5', 'F#5', 'E5', 'D5'],
      label:
        '弹出 G 大调音阶的上面一半：C5 D5 E5 F♯5 G5（fa sol la si do），再回到 D5。注意那个黑键 F♯，它到 G5 只差半音。',
    },
  },
  {
    id: 'w5l2',
    week: 5,
    index: 2,
    title: 'F 大调：一个降号的家',
    minutes: 7,
    goal: '知道从 F 出发按配方走一遍会得到 F 大调音阶，只有 B 要降低半音；认识一个降号的调号，会读 1=F 的简谱。',
    blocks: [
      {
        type: 'text',
        body: '上一课把家搬到了 G，这次换个方向：搬到 **F**。从 C 往下数一个纯五度就是 F（往上看，它在 C 上方一个纯四度的位置）。这次要动的不是"升"，而是"降"。',
      },
      { type: 'heading', body: '从 F 出发，按配方走一遍' },
      {
        type: 'text',
        body: '出发点是 F。F–G、G–A 是两个全音，没问题。第三步配方要半音，可 A 往上的白键是 B，隔着一个全音。办法是**把 B 降低半音，换成 B♭**：A–B♭ 正好是半音。接着 B♭–C、C–D、D–E 都是全音，最后 E–F 本来就是白键紧挨着的半音，收尾刚好。于是 F 大调也只用一个黑键：**B♭**。',
      },
      {
        type: 'notation',
        title: '从 F 出发搭出来的音阶：只有 B 要降低半音（谱子里临时写了降号）',
        music: scaleExample('F', 'major', 4, { bpm: 100 }),
      },
      {
        type: 'listen',
        title: '听一听：F 大调音阶，和它的两处半音',
        items: [
          { label: 'F 大调音阶上行', sound: sound.scale('F', 'major', 4) },
          {
            label: '半音：A → B♭（mi–fa，白键到黑键）',
            sound: sound.interval('A4', 'Bb4', true, 1),
          },
          {
            label: '半音：E → F（si–do，白键挨着白键）',
            sound: sound.interval('E5', 'F5', true, 1),
          },
          { label: '对比，全音：F → G（do–re）', sound: sound.interval('F4', 'G4', true, 1) },
        ],
      },
      { type: 'heading', body: '调号：一个降号' },
      {
        type: 'text',
        body: '同样的道理，整首曲子的 B 都要降，就在谱号后面写**一个降号（B♭）**，这就是 F 大调的调号。在高音谱表上，它写在第三间——B 的位置。再把前两课连起来看：G 大调升高的 F♯ 是它的 si，F 大调降低的 B♭ 是它的 fa。**新加的升号总落在 si 上，新加的降号总落在 fa 上**——记住这句话，到了五度圈那一课会省很多力气。',
      },
      {
        type: 'notation',
        title: 'F 大调音阶：调号一个降号（B♭），简谱写 1=F',
        music: scaleExample('F', 'major', 4, { key: 'F', bpm: 100 }),
      },
      { type: 'heading', body: '1=F：数字不变，音换了' },
      {
        type: 'text',
        body: '简谱左上角写 **1=F**，1 2 3 4 5 6 7 就是 F G A B♭ C D E。F 大调里**F 是主音（do），C 是属音（sol），E 是导音（si）**——导音 E 是白键，它到 F 的半音正是那对"白键紧挨着"的半音之一。下面这条短句，形状和上一课 G 大调那条一模一样，只是把家搬到了 F；最后同样是 si 回到 do。',
      },
      {
        type: 'notation',
        title: '一条 F 大调短句：和上一课是同一个形状，只是换了家',
        music: example(sung(F_PHRASE, G_SOLFEGE), { key: 'F', jianpuKey: 'F', bpm: 90 }),
      },
      {
        type: 'keyboard',
        notes: ['F4', 'G4', 'A4', 'Bb4', 'C4', 'D4', 'E4'],
        title: 'F 大调用到的七个音（C4 到 C5 这一组）：白键 C D E F G A，加一个黑键 B♭',
      },
      {
        type: 'tip',
        body: '为什么叫 B♭ 而不叫 A♯？它们是同一个键（第 1 周讲过的等音），但一条音阶里每一级都得有自己的名字：F 大调的七个音是 F G A B C D E，七个字母各出现一次。如果写成 A♯，就有两个 A、没有 B 了。所以升号调用升号、降号调用降号，不是随便选的。',
      },
    ],
    pitfalls:
      'F 大调要降的是 B（第 4 级 fa），别和 G 大调升 F 记混。口诀：G 大调"升 F"，F 大调"降 B"。',
    keypoints: [
      {
        q: 'F 大调音阶是哪些音？哪个音要降？',
        a: 'F G A B♭ C D E F；只有 B 要降低半音（B♭），它是 F 大调的第 4 级（fa）。',
      },
      {
        q: 'F 大调的调号是什么？降号写在哪？',
        a: '一个降号（B♭），写在谱号后面；在高音谱表上它落在第三间，也就是 B 的位置。',
      },
      {
        q: 'F 大调里哪两处是半音？',
        a: 'A–B♭（第 3–4 级，mi–fa）和 E–F（第 7–8 级，si–do）。',
      },
      {
        q: '简谱写 1=F 是什么意思？',
        a: '数字 1 唱在 F 的高度上，1 2 3 4 5 6 7 对应 F G A B♭ C D E。',
      },
      {
        q: '新加的升号、降号分别落在新调的第几级上？',
        a: '升号落在第 7 级（si）上，如 G 大调的 F♯；降号落在第 4 级（fa）上，如 F 大调的 B♭。',
      },
    ],
    quiz: [
      {
        type: 'read',
        music: scaleExample('F', 'major', 4, { key: 'F' }),
        ask: 'scale',
        prompt: '看谱：调号是一个降号，音阶从 F 出发回到 F。这是什么音阶？',
        options: ['F 大调音阶', 'C 大调音阶', 'G 大调音阶', 'd 小调音阶'],
        answer: 0,
        explanation: '从 F 出发、按"全全半全全全半"回到 F，只有一个 B♭，是 F 大调音阶。',
      },
      {
        type: 'choice',
        prompt: '从 F 出发搭大调音阶，需要把哪个音降低半音？',
        options: ['B（变成 B♭）', 'E（变成 E♭）', 'A（变成 A♭）', 'C（变成 C♭）'],
        answer: 0,
        explanation:
          '把 B 降低半音，A–B♭ 才是配方要求的半音，后面的全音和最后的 E–F 半音也都对上了。',
      },
      {
        type: 'read',
        music: example(sung(F_PHRASE, G_SOLFEGE), { key: 'F', jianpuKey: 'F' }),
        ask: 'note',
        prompt: '看谱：这条 1=F 的短句里，哪个音是导音（si）？',
        options: [
          'E（第 7 级，短句倒数第二个音）',
          'B♭（第 4 级）',
          'C（第 5 级）',
          'F（第 1 级）',
        ],
        answer: 0,
        explanation:
          '1=F 时 1 2 3 4 5 6 7 是 F G A B♭ C D E，si 就是 E；它到 F 是半音，所以最后一步特别像"回家"。',
      },
      {
        type: 'listen',
        sound: [...play(G_PHRASE), { type: 'rest', beats: 2 }, ...play(F_PHRASE)],
        prompt: '听一听：先后两条短句，第二条和第一条是什么关系？',
        options: [
          '形状一样，只是整体换了高低（换了调）',
          '完全不同的两条旋律',
          '第二条是第一条倒过来（从高往低）',
          '第二条比第一条多了一倍的音',
        ],
        answer: 0,
        explanation:
          '两条短句的级数完全相同（sol mi do | re mi fa | sol fa re si | do），只是第一条住在 G 大调、第二条住在 F 大调。',
      },
      {
        type: 'truefalse',
        prompt: 'F 大调的导音是 E，它到主音 F 之间是半音。',
        answer: true,
        explanation: 'E–F 是白键紧挨着的半音，所以 E 作为 si（第 7 级）最想回到 F。',
      },
    ],
    handsOn: {
      type: 'ocarina',
      notes: pitchesOf(F_PHRASE_OC),
      label:
        '用陶笛吹这条 F 大调短句（比钢琴高一个八度）：sol mi do – | re mi fa – | sol fa re si | do———，注意 B♭ 的指法，最后 si 回到 do。',
    },
    vocalTip:
      '【同一个形状，换个高度唱】先跟着琴用"啦"哼 G 大调那条短句，再用同样的感觉哼 F 大调这条。手指在琴上找音，嘴跟着轻声唱——唱名一个没变，只是高度换了。觉得低或高不舒服，就自己降一个八度或升一个八度，别硬够。',
  },
  {
    id: 'w5l3',
    week: 5,
    index: 3,
    title: '小调：让 la 来当家',
    minutes: 7,
    goal: '知道从大调的第 6 级（la）出发、用同一组音就得到关系小调；认识自然小调与和声小调，听得出小调比大调柔和、偏暗。',
    blocks: [
      {
        type: 'text',
        body: '到现在为止我们搬了两次家，但都是大调。这一课换个口味：**小调（Minor）**。最省事的小调，一个新音都不用学——用的就是你最熟悉的那些白键，只是"当家"的音换了一个。',
      },
      {
        type: 'notation',
        title: 'a 小调（自然小调）：还是那七个白键，但从 A 出发、回到 A',
        music: scaleExample('A', 'naturalMinor', 4, { bpm: 100 }),
      },
      {
        type: 'text',
        body: '从 A 出发只弹白键，到高一个八度的 A，就是 **a 小调音阶**。量一量每一步：全 半 全 全 半 全 全。和大调的"全全半全全全半"相比，后面几步都不一样，所以它听起来**柔和、偏暗**，带一点忧伤——正是第 4 周里小三和弦的那种"柔"。可以这样记：大调像晴天，小调像阴天。',
      },
      {
        type: 'listen',
        title: '听一听：晴天与阴天',
        items: [
          { label: 'C 大调音阶：明亮、开阔', sound: sound.scale('C', 'major', 4) },
          { label: 'a 自然小调音阶：柔和、偏暗', sound: sound.scale('A', 'naturalMinor', 4) },
        ],
      },
      { type: 'heading', body: '关系小调：大调的第 6 级' },
      {
        type: 'text',
        body: '注意到了吗？a 小调和 C 大调用的是**完全相同的一组音**，一个升号、降号都没有，区别只在谁是主音：C 大调以 C 为家，a 小调以 A 为家。而 A 正好是 C 大调的第 **6** 级（la）。这样"共用一组音、主音不同"的一对调，叫**关系大小调（Relative Keys）**：a 小调是 C 大调的**关系小调**，C 大调是 a 小调的关系大调。找关系小调有个简单的办法：**从大调的主音往下数三个半音**（往下一个小三度）。C 往下三个半音是 A，G 往下是 E，F 往下是 D——所以 G 大调的关系小调是 e 小调，F 大调的是 d 小调。',
      },
      {
        type: 'table',
        headers: ['大调', '调号', '关系小调', '关系小调的音阶'],
        rows: [
          ['C 大调', sigOf('C'), 'a 小调', 'A B C D E F G'],
          ['G 大调', sigOf('G'), 'e 小调', 'E F♯ G A B C D'],
          ['F 大调', sigOf('F'), 'd 小调', 'D E F G A B♭ C'],
        ],
      },
      {
        type: 'text',
        body: '所以关系大小调的**调号也是共用的**：a 小调没有升降号，e 小调一个升号，d 小调一个降号。光看调号只知道"这一家"，到底是 C 大调还是 a 小调，要看曲子最后落在哪里——落在 C 上是 C 大调，落在 A 上就是 a 小调。简谱这边，本课程的简谱把小调的主音也记作 1，所以 a 小调标成"1=A（小调）"，A 唱 1、B 唱 2……不少简谱书则仍然写 1=C、把 A 当作 6（la）。两种写法说的都是同一个调，看到时别慌。',
      },
      { type: 'heading', body: '和声小调：给小调一个真正的导音' },
      {
        type: 'text',
        body: '自然小调有一个小遗憾：第 7 级到主音之间是**全音**（a 小调里 G–A），没有大调里 si–do 那种"半个音也要扑回家"的劲。所以很多时候，人们会把小调的**第 7 级升高半音**——a 小调里把 G 升成 G♯。这样就得到了**和声小调**。"和声"指的是和弦：配上和弦、尤其是 V 级接回主和弦时，这个升高的第 7 级让"回家"的推力强得多（第 6 周会讲到）。它的副作用是第 6 级到第 7 级之间空出了三个半音，带一点"异域"的色彩，一听就能认出来。',
      },
      {
        type: 'notation',
        title: 'a 和声小调音阶：第 7 级 G 升高半音，简谱写作 ♯7',
        music: scaleExample('A', 'harmonicMinor', 4, { bpm: 100 }),
      },
      {
        type: 'listen',
        title: '听一听：自然小调与和声小调，比较最后一步',
        items: [
          { label: 'a 自然小调：第 7 级到主音是全音', sound: sound.scale('A', 'naturalMinor', 4) },
          {
            label: 'a 和声小调：G♯ 到 A 是半音，更想回家',
            sound: sound.scale('A', 'harmonicMinor', 4),
          },
        ],
      },
      {
        type: 'tip',
        body: '还有一种**旋律小调**：上行时把第 6、7 级都升高半音，下行时再恢复成自然小调的样子，主要是为了让旋律唱起来更顺。现在知道有这个名字就够了，本课程遇到的小调音阶都是自然小调和和声小调。另外留意写法：大调常用大写字母（C、G、F 大调），小调常用小写字母（a、e、d 小调），或者字母后加 m（Am、Em、Dm）。',
      },
    ],
    pitfalls:
      '关系大小调共用一组音和同一个调号，区别只在主音：大调以 do 为家，小调以 la（大调的第 6 级）为家。和声小调只把第 7 级升高半音，别把第 6 级也升了。',
    keypoints: [
      {
        q: 'a 自然小调音阶是哪些音？每一步的全半音是怎样的？',
        a: 'A B C D E F G A；全 半 全 全 半 全 全，和 C 大调用的是同一组音，只是从 A 出发。',
      },
      {
        q: '什么是关系大小调？怎样找大调的关系小调？',
        a: '共用同一组音、主音不同的一对调；从大调主音往下三个半音（一个小三度，也就是大调的第 6 级）就是关系小调的主音。C–a、G–e、F–d。',
      },
      {
        q: '关系大小调的调号一样吗？怎样区分？',
        a: '一样：a 小调没有升降号、e 小调一个升号、d 小调一个降号。要看曲子最后落在哪个音上：落在 C 上是 C 大调，落在 A 上是 a 小调。',
      },
      {
        q: '什么是和声小调？',
        a: '把自然小调的第 7 级升高半音，如 a 小调的 G 升成 G♯；这样第 7 级到主音变成半音，"回家"更有推力。',
      },
      {
        q: '大调和小调的听感有什么不同？',
        a: '大调明亮、开阔，像晴天；小调柔和、偏暗，略带忧伤，像阴天。',
      },
    ],
    quiz: [
      {
        type: 'read',
        music: scaleExample('A', 'naturalMinor', 4),
        ask: 'scale',
        prompt: '看谱：音阶从 A 出发回到 A，全是白键。这是什么音阶？',
        options: ['a 自然小调音阶', 'C 大调音阶', 'A 大调音阶', 'a 和声小调音阶'],
        answer: 0,
        explanation:
          '出发点和终点都是 A，第 7 个音是没有升高的 G，所以是 a 自然小调；同样的音从 C 出发才是 C 大调。',
      },
      {
        type: 'read',
        music: scaleExample('A', 'harmonicMinor', 4),
        ask: 'scale',
        prompt: '看谱：还是从 A 出发，但第 7 个音带了升号。这是什么音阶？',
        options: ['a 和声小调音阶', 'a 自然小调音阶', 'A 大调音阶', 'C 大调音阶'],
        answer: 0,
        explanation: '和 a 自然小调只差一个音：第 7 级 G 升成了 G♯，这就是和声小调的标志。',
      },
      {
        type: 'choice',
        prompt: 'G 大调的关系小调是哪个调？',
        options: [
          'e 小调（调号同样是一个升号）',
          'a 小调（没有升降号）',
          'd 小调（一个降号）',
          'b 小调（两个升号）',
        ],
        answer: 0,
        explanation:
          '从 G 往下三个半音是 E，所以 G 大调的关系小调是 e 小调，它们共用一组音和一个升号的调号。',
      },
      {
        type: 'listen',
        sound: sound.scale('A', 'naturalMinor', 4),
        prompt: '听一听：这条音阶是什么样的？',
        options: [
          '小调音阶：柔和、偏暗，从 la 出发回到 la',
          '大调音阶：明亮、开阔',
          '半音阶：每一步都是半音',
          '只有两个音在反复',
        ],
        answer: 0,
        explanation:
          '全 半 全 全 半 全 全的结构让它比大调柔一些；用的是和 C 大调一样的白键，但从 A 出发、回到 A。',
      },
      {
        type: 'truefalse',
        prompt: 'a 小调和 C 大调用的是同一组音，所以调号也一样，都没有升降号。',
        answer: true,
        explanation:
          '它们是关系大小调，共用一组音和一个调号；区别只在主音——a 小调以 A 为家，C 大调以 C 为家。',
      },
    ],
    handsOn: {
      type: 'piano',
      notes: ['C5', 'D5', 'E5', 'F5', 'G5', 'A5', 'G#5', 'A5'],
      label:
        '从 C5 弹到 A5（C5 D5 E5 F5 G5 A5，全是白键），最后落在 la 上——这就是 a 小调的"家"；接着弹出 G♯5 → A5，听听和声小调的 si 回到 la。',
    },
    vocalTip:
      '【唱唱阴天】先用"啦"跟着琴唱一遍 a 小调音阶，再唱一遍 C 大调音阶，体会"阴天"和"晴天"的区别。小调不等于悲伤，唱的时候放松、像叹气一样，让声音稳稳地落在最后那个音上。',
  },
  {
    id: 'w5l4',
    week: 5,
    index: 4,
    title: '五声音阶：五个音，怎么搭都好听',
    minutes: 7,
    goal: '知道五声音阶是从大调里挑出 1 2 3 5 6 五个音、没有半音；认识大调五声与小调五声，并试着只用这五个音随手编旋律。',
    blocks: [
      {
        type: 'text',
        body: '大调音阶有七个音，但你可能没注意到：很多我们最熟的民歌、儿歌，其实只用了其中**五个**。把第 4 级（fa）和第 7 级（si）拿掉，只留 **do re mi sol la（1 2 3 5 6）**，就是**五声音阶（Pentatonic Scale）**——"五声"就是五个音。它是世界上流传最广的音阶之一，中国传统音乐、世界各地的民歌里到处是它。',
      },
      {
        type: 'notation',
        title: 'C 大调五声音阶：do re mi sol la，再往上到一个高八度的 do',
        music: scaleExample('C', 'majorPentatonic', 4, { time: '3/4', bpm: 100 }),
      },
      {
        type: 'text',
        body: '少了 fa 和 si，音阶里就**一个半音也没有了**：C–D、D–E、G–A 是全音，E–G、A–C 是小三度。任意两个音之间至少隔着一个全音，没有半音那种"挤"在一起的感觉，所以这五个音无论怎么组合都显得和谐。这也是它最适合拿来**即兴（随手编）**的原因：在琴上只用这五个音乱弹，很难弹出刺耳的段落。',
      },
      {
        type: 'listen',
        title: '听一听：七个音与五个音',
        items: [
          { label: 'C 大调音阶：七个音', sound: sound.scale('C', 'major', 4) },
          {
            label: 'C 五声音阶：五个音，少了 fa 和 si',
            sound: sound.scale('C', 'majorPentatonic', 4),
          },
        ],
      },
      { type: 'heading', body: '小调五声音阶：从 la 出发' },
      {
        type: 'text',
        body: '同样这五个音，换一个出发点就是另一种味道：从 **la（A）** 出发排列，得到 **la do re mi sol**（A C D E G），叫**小调五声音阶**。它和刚才的大调五声音阶用的是同一组音，只是"当家"的音从 do 换成了 la——和上一课关系大小调的道理一模一样。大调五声明朗、开阔，小调五声则柔一些、更婉转。下面的简谱仍按 1=C 标，所以显示成 6 1 2 3 5，后面的音都高了一层、带着高音点。',
      },
      {
        type: 'notation',
        title: 'a 小调五声音阶：la do re mi sol（还是那五个音，从 la 出发）',
        music: scaleExample('A', 'minorPentatonic', 4, { time: '3/4', jianpuKey: 'C', bpm: 100 }),
      },
      { type: 'heading', body: '用五个音编一段旋律' },
      {
        type: 'notation',
        title: '自己编的五声短句：只用了 do re mi sol la，最后回到 do',
        music: example(
          sung(PENTA_PHRASE, 'mi sol la sol mi re mi re do re sol la sol mi sol re mi re do'),
          {
            bpm: 96,
          },
        ),
      },
      {
        type: 'listen',
        title: '听一听：这条五声短句',
        items: [
          { label: '钢琴', sound: play(PENTA_PHRASE) },
          { label: '陶笛：高一个八度', sound: play(PENTA_PHRASE_OC, 'ocarina') },
        ],
      },
      {
        type: 'keyboard',
        notes: ['C#4', 'D#4', 'F#4', 'G#4', 'A#4'],
        title: '顺便说个好玩的事：五个黑键本身就是一组五声音阶——只用黑键乱弹，也一样好听',
      },
      {
        type: 'tip',
        body: '中国传统音乐很早就给这五个音起了名字：**宫、商、角、徵、羽**，分别对应 do、re、mi、sol、la。你在民歌里听到"很有中国味"的旋律，多半就是用了这五个音（有时再加上 fa 或 si 做点缀）。',
      },
      {
        type: 'tip',
        body: '试一试即兴：打开 App 里的钢琴，只用 C4 到 A4 之间的 C、D、E、G、A 这五个白键，节奏随意，弹错了也不难听。先弹两三个音停一停，再"回答"它两三个音——一小段属于自己的旋律就出来了。',
      },
    ],
    pitfalls:
      '五声音阶是 1 2 3 5 6，去掉了 4（fa）和 7（si），不是随便五个音。小调五声是同样五个音从 la 出发：6 1 2 3 5。',
    keypoints: [
      {
        q: '五声音阶是哪五个音？',
        a: '大调五声音阶是 1 2 3 5 6（do re mi sol la），去掉了 fa 和 si；在 C 调里就是 C D E G A。',
      },
      {
        q: '五声音阶为什么听起来特别和谐？',
        a: '它里面没有半音，任意两个音之间至少隔一个全音，所以怎么组合都不刺耳，很适合即兴。',
      },
      {
        q: '小调五声音阶是什么？',
        a: '同样五个音从 la 出发：6 1 2 3 5（la do re mi sol）；a 小调五声就是 A C D E G。',
      },
      {
        q: '五个黑键是什么音阶？',
        a: 'F♯ G♯ A♯ C♯ D♯，正好是一组五声音阶（升 F 大调的五声音阶）。',
      },
      {
        q: '宫、商、角、徵、羽对应哪些唱名？',
        a: '宫 do、商 re、角 mi、徵 sol、羽 la，是中国传统音乐对五声音阶五个音的称呼。',
      },
    ],
    quiz: [
      {
        type: 'read',
        music: pentaLine('C', 'majorPentatonic'),
        ask: 'scale',
        prompt: '看谱：这条音阶只有五个音。它是什么音阶？',
        options: ['C 大调五声音阶', 'C 大调音阶', 'a 小调五声音阶', '半音阶'],
        answer: 0,
        explanation: 'C D E G A，是 C 大调音阶去掉 fa 和 si 之后的五个音，叫 C 大调五声音阶。',
      },
      {
        type: 'read',
        music: pentaLine('A', 'minorPentatonic', { jianpuKey: 'C' }),
        ask: 'scale',
        prompt: '看谱：还是这五个音，但从 A 出发（简谱里是 6）。它是什么音阶？',
        options: ['a 小调五声音阶', 'C 大调五声音阶', 'a 自然小调音阶', 'C 大调音阶'],
        answer: 0,
        explanation:
          'A C D E G 是同样五个音从 la 出发，所以叫 a 小调五声音阶；简谱写成 6 1 2 3 5。',
      },
      {
        type: 'choice',
        prompt: '五声音阶去掉了大调音阶里的哪两个音？',
        options: [
          'fa 和 si（第 4 级和第 7 级）',
          're 和 la（第 2 级和第 6 级）',
          'mi 和 sol（第 3 级和第 5 级）',
          'do 和 re（第 1 级和第 2 级）',
        ],
        answer: 0,
        explanation: '五声音阶只留 1 2 3 5 6，去掉的正是 fa 和 si 这两个会造成半音的音。',
      },
      {
        type: 'listen',
        sound: sound.scale('C', 'majorPentatonic', 4),
        prompt: '听一听：这条音阶一共有几个音？',
        options: ['5 个', '7 个', '8 个', '12 个'],
        answer: 0,
        explanation: '只有 do re mi sol la 五个音，没有 fa 和 si，是五声音阶。',
      },
      {
        type: 'truefalse',
        prompt: '五声音阶里没有任何半音，所以只用这五个音随手弹，很难弹出刺耳的组合。',
        answer: true,
        explanation:
          '对。任意两个音之间至少隔一个全音，所以五声音阶特别适合即兴，也是它流传这么广的原因。',
      },
    ],
    handsOn: {
      type: 'ocarina',
      notes: ['C5', 'D5', 'E5', 'G5', 'A5', 'C6'],
      label:
        '在陶笛上吹 C 大调五声音阶：do re mi sol la do（C5 到 C6），吹熟后只用这五个音随手吹一小段，体会"怎么吹都不难听"。',
    },
  },
  {
    id: 'w5l5',
    week: 5,
    index: 5,
    title: '五度圈：把所有的调排成一个圈',
    minutes: 8,
    goal: '知道五度圈是把各个调按"往上数纯五度"排成一圈，沿圈每走一步多一个升号或少一个降号；记住升号和降号的出场顺序，会用调号认调。',
    blocks: [
      {
        type: 'text',
        body: '这一周我们搬了三次家：C → G → F。有没有发现，G 和 F 正好一个在 C 的右边、一个在 C 的另一边？把所有的调都这样排起来，就是这一课的主角——**五度圈（Circle of Fifths）**。它是一张"调的地图"：每个大调都在圈上，走一步就多一个升号或少一个降号。',
      },
      { type: 'heading', body: '沿着纯五度往前走' },
      {
        type: 'text',
        body: '从 C 出发，往上数一个**纯五度**是 G；再从 G 往上纯五度是 D；再往上是 A、E、B、F♯。每走一步，新的调就比前一个调**多一个升号**：C 没有，G 一个，D 两个，A 三个，E 四个，B 五个，F♯ 六个。反过来，从 C 往**下**数纯五度（也就是往上数纯四度）是 F，再往下是 B♭、E♭、A♭……每走一步**多一个降号**：F 一个，B♭ 两个，E♭ 三个，A♭ 四个。走到底，两边在 F♯（也就是 G♭）这里碰头——同一个音的两个名字（等音），圈就闭合了。',
      },
      {
        type: 'table',
        headers: ['调', '调号', '关系小调'],
        rows: [
          ['C 大调', sigOf('C'), 'a 小调'],
          ['→ G 大调', sigOf('G'), 'e 小调'],
          ['→ D 大调', sigOf('D'), 'b 小调'],
          ['→ A 大调', sigOf('A'), 'f♯ 小调'],
          ['→ E 大调', sigOf('E'), 'c♯ 小调'],
          ['F 大调（C 的另一边）', sigOf('F'), 'd 小调'],
          ['→ B♭ 大调', sigOf('Bb'), 'g 小调'],
          ['→ E♭ 大调', sigOf('Eb'), 'c 小调'],
        ],
      },
      { type: 'heading', body: '升号和降号的出场顺序' },
      {
        type: 'text',
        body: '升号不是乱加的，每多一个，都按固定顺序出现：**F、C、G、D、A、E、B**。降号也有顺序，正好是倒过来的：**B、E、A、D、G、C、F**。为什么？回忆上一周的小规律——新加的升号总落在**新调的 si** 上。从 C 搬到 G，要升的是 F；再从 G 搬到 D，要升的是 C；再到 A，要升 G……每次要升的音都比前一个高纯五度，所以顺序正好沿着五度圈。降号也一样，只是每次落在**新调的 fa** 上：F 大调降 B，B♭ 大调降 E，E♭ 大调降 A……',
      },
      {
        type: 'notation',
        title: 'D 大调音阶：两个升号（F♯、C♯），按出场顺序写在调号里',
        music: scaleExample('D', 'major', 4, { key: 'D', bpm: 100 }),
      },
      {
        type: 'listen',
        title: '听一听：C → G → D，每多一个升号，只变一个音',
        items: [
          { label: 'C 大调：没有升号', sound: sound.scale('C', 'major', 4) },
          { label: 'G 大调：F 变成 F♯', sound: sound.scale('G', 'major', 4) },
          { label: 'D 大调：再加上 C♯', sound: sound.scale('D', 'major', 4) },
        ],
      },
      { type: 'heading', body: '用调号认调的小窍门' },
      {
        type: 'list',
        items: [
          '升号调：**最后一个升号就是 si**，主音在它上面半音。比如两个升号（F♯、C♯），最后一个是 C♯，往上半音是 D——D 大调。',
          '降号调：**倒数第二个降号就是主音**。比如三个降号（B♭、E♭、A♭），倒数第二个是 E♭——E♭ 大调。只有一个降号时没有"倒数第二个"，记住它就是 F 大调。',
          '大调认出来了，关系小调就在它往下三个半音处（大调的第 6 级）。',
        ],
      },
      {
        type: 'text',
        body: '为什么要认识五度圈？第一，它替你记住每个调需要哪几个升降号，不用死背；第二，它告诉你哪些调离得近：C、G、F 互相只差一个音，是钢琴上最好弹的三个调，离 C 越远黑键越多。下周学和弦进行时，"根音往上数纯四度"的走向，走的也正是五度圈的方向。',
      },
      {
        type: 'keyboard',
        notes: ['C4', 'G4', 'D4', 'A4', 'E4', 'B4', 'F#4'],
        title:
          '五度圈的前几步：C → G → D → A → E → B → F♯（轮流往上数纯五度、往下数纯四度，就能一直待在这一个八度里）',
      },
      {
        type: 'tip',
        body: '不用一次记住整个圈。先记 C 的左右邻居：右边 G（一个升号），左边 F（一个降号）；再往外一格是 D（两个升号）和 B♭（两个降号）。一天认一格，一个星期就能绕过小半个圈。',
      },
    ],
    pitfalls:
      '升号顺序 F C G D A E B，降号顺序正好倒过来 B E A D G C F，别背反。升号调找最后一个升号、往上半音是主音；降号调找倒数第二个降号（只有一个降号时是 F 大调）。',
    keypoints: [
      {
        q: '什么是五度圈？',
        a: '把各个大调按"往上数纯五度"排成一个圈：C G D A E B F♯……；反方向（往下数纯五度）是 F B♭ E♭ A♭……',
      },
      {
        q: '沿五度圈走，调号怎样变化？',
        a: '每往上走一步多一个升号（C 0、G 1、D 2、A 3……），反方向每走一步多一个降号（F 1、B♭ 2、E♭ 3……）；两边在 F♯ = G♭ 处闭合。',
      },
      {
        q: '升号和降号的出场顺序是什么？',
        a: '升号：F C G D A E B；降号：B E A D G C F，正好倒过来。',
      },
      {
        q: '看到调号，怎样快速认出大调？',
        a: '升号调：最后一个升号是 si，往上半音就是主音；降号调：倒数第二个降号是主音（只有一个降号时是 F 大调）。',
      },
      {
        q: 'D 大调、A 大调各有几个升号？',
        a: 'D 大调两个（F♯、C♯）；A 大调三个（F♯、C♯、G♯）。',
      },
    ],
    quiz: [
      {
        type: 'read',
        music: scaleExample('D', 'major', 4, { key: 'D' }),
        ask: 'scale',
        prompt: '看谱：调号有两个升号（F♯、C♯），音阶从 D 出发回到 D。这是什么音阶？',
        options: ['D 大调音阶', 'G 大调音阶', 'C 大调音阶', 'b 小调音阶'],
        answer: 0,
        explanation:
          '最后一个升号是 C♯，往上半音是 D，所以两个升号是 D 大调；音阶也确实从 D 出发回到 D。',
      },
      {
        type: 'choice',
        prompt: '升号出现在调号里的先后顺序是？',
        options: [
          'F、C、G、D、A、E、B',
          'B、E、A、D、G、C、F',
          'C、D、E、F、G、A、B',
          'G、D、A、E、B、F、C',
        ],
        answer: 0,
        explanation:
          '每多一个升号，要升的音都比前一个高纯五度，所以是 F C G D A E B；降号正好倒过来。',
      },
      {
        type: 'choice',
        prompt: '调号里有三个升号（F♯、C♯、G♯），这是哪个大调？',
        options: ['A 大调（最后一个升号 G♯ 往上半音是 A）', 'E 大调', 'D 大调', 'G 大调'],
        answer: 0,
        explanation: '升号调看最后一个升号：G♯ 是 si，往上半音就是主音 A，所以是 A 大调。',
      },
      {
        type: 'listen',
        sound: sound.notes('C4 G4 D5', 1),
        prompt: '听一听：C → G → D，相邻两个音之间的距离是一样的。它是哪个音程？',
        options: ['纯五度', '纯四度', '大三度', '纯八度'],
        answer: 0,
        explanation:
          'C 到 G、G 到 D 都是往上数五个音级、7 个半音的纯五度，这正是五度圈上每一步的距离。',
      },
      {
        type: 'truefalse',
        prompt: '五度圈上相邻的两个调只差一个音：C 大调和 G 大调之间，只有 F 和 F♯ 不同。',
        answer: true,
        explanation:
          '从 C 往上纯五度到 G，只多了一个升号 F♯，其余六个音完全相同；离得越近的调，共同的音越多。',
      },
    ],
    handsOn: {
      type: 'piano',
      notes: ['C4', 'G4', 'D4', 'A4', 'E4', 'B4', 'F#4'],
      label:
        '按五度圈的顺序弹出各调的主音：C → G → D → A → E → B → F♯（轮流往上数纯五度、往下数纯四度，手就不用来回跑）。',
    },
  },
]
