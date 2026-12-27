// 乐器：App 内的虚拟钢琴——自由弹，或者跟着分阶段的练习曲在键盘上弹出来。

import { useEffect, useMemo, useState } from 'react'
import { Check, Music, Pause, Timer } from 'lucide-react'
import { PIECES, pieceNotes } from '../content/pieces'
import type { Note } from '../content/types'
import { noteToMidi } from '../lib/music-theory'
import { audio } from '../lib/audio/engine'
import { todayKey, useDaily, useSettings } from '../stores'
import { Notation } from '../components/Notation'
import { PianoKeyboard, type PianoLabels } from '../components/PianoKeyboard'
import { Button, Card, Chip, PageHead, Segmented, Tip, cx } from '../components/ui'

type LabelMode = 'name' | 'solfege' | 'jianpu' | 'finger'
const LABELS: Record<LabelMode, PianoLabels> = {
  name: { name: true },
  solfege: { solfege: true },
  jianpu: { jianpu: true },
  finger: { name: true, finger: true },
}
const STAGE_NAMES = ['1 · 单音', '2 · 双音', '3 · 短句', '4 · 四小节']

function useNarrow(): boolean {
  const [narrow, setNarrow] = useState(() => window.matchMedia('(max-width: 760px)').matches)
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 760px)')
    const on = () => setNarrow(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return narrow
}

/** 跟着谱子把音按顺序弹出来（弹错从头来） */
function PiecePractice({ notes, onDone }: { notes: Note[]; onDone: () => void }) {
  const seq = useMemo(() => notes.map(noteToMidi), [notes])
  const [hit, setHit] = useState(0)
  const [done, setDone] = useState(false)
  // 只高亮接下来要弹的键，键盘窗口会跟着进度自动挪到该看的八度
  const targets = useMemo(() => new Set(seq.slice(hit)), [seq, hit])
  return (
    <Card className="stack">
      <div className="row row--between">
        <b>在下面的键盘上按顺序弹</b>
        <Chip>{done ? '完成' : `${hit} / ${seq.length}`}</Chip>
      </div>
      <PianoKeyboard
        compact
        autoOctave
        target={targets}
        onNote={(midi) => {
          if (done) return
          if (midi === seq[hit]) {
            const n = hit + 1
            setHit(n)
            if (n >= seq.length) {
              setDone(true)
              onDone()
            }
          } else {
            setHit(0)
          }
        }}
      />
      {done ? (
        <div className="quiz__feedback quiz__feedback--ok">
          <b className="row" style={{ gap: 6 }}>
            <Check size={18} /> 弹对了，很好听！
          </b>
        </div>
      ) : (
        <p className="tiny muted center" style={{ margin: 0 }}>
          亮色的是接下来要弹的键。电脑上也可以用键盘：A S D F G H J K 是白键，W E T Y U 是黑键。
        </p>
      )}
    </Card>
  )
}

/** 节拍器：每 4 拍一个重音，用"前瞻调度"保证节拍稳 */
function Metronome() {
  const bpm = useSettings((s) => s.metronomeBpm)
  const setSettings = useSettings((s) => s.setSettings)
  const [on, setOn] = useState(false)
  useEffect(() => {
    if (!on) return
    void audio.unlock()
    let beat = 0
    let next = audio.now() + 0.12
    const timer = window.setInterval(() => {
      const horizon = audio.now() + 0.2
      while (next < horizon) {
        audio.schedule(
          {
            at: 0,
            midis: [],
            duration: 0.05,
            voice: beat % 4 === 0 ? 'woodblock-accent' : 'woodblock',
            velocity: 0.75,
          },
          next,
        )
        beat += 1
        next += 60 / bpm
      }
    }, 50)
    return () => window.clearInterval(timer)
  }, [on, bpm])
  return (
    <Card className="stack" style={{ gap: 10 }}>
      <div className="row row--between">
        <b>
          <Timer size={18} /> 节拍器
        </b>
        <Button
          size="sm"
          variant={on ? 'accent' : 'default'}
          onClick={() => setOn(!on)}
          aria-pressed={on}
        >
          {on ? <Pause size={15} /> : <Music size={15} />} {on ? '停止' : '开始'}
        </Button>
      </div>
      <div className="row" style={{ gap: 12 }}>
        <input
          type="range"
          min={50}
          max={180}
          step={2}
          value={bpm}
          onChange={(e) => setSettings({ metronomeBpm: Number(e.target.value) })}
          aria-label="节拍器速度"
          style={{ flex: 1 }}
        />
        <span className="nowrap" style={{ minWidth: 64, textAlign: 'right' }}>
          <b>{bpm}</b> BPM
        </span>
      </div>
    </Card>
  )
}

export function Instruments() {
  const narrow = useNarrow()
  const [labelMode, setLabelMode] = useState<LabelMode>('name')
  const [stage, setStage] = useState<1 | 2 | 3 | 4>(1)
  const [pieceId, setPieceId] = useState<string | null>(null)
  const addInstrument = useDaily((s) => s.addInstrument)
  const addMinutes = useDaily((s) => s.addMinutes)
  const markTask = useDaily((s) => s.markTask)

  const pieces = PIECES.filter((p) => p.stage === stage)
  const piece = PIECES.find((p) => p.id === pieceId) ?? null
  const notes = piece ? pieceNotes(piece) : []

  const record = (kind: 'piano' | 'ocarina', count: number) => {
    const key = todayKey()
    addInstrument(key, kind, count)
    addMinutes(key, 3)
    markTask(key, 'hands-on')
  }

  return (
    <div className="page">
      <PageHead title="虚拟钢琴" lead="想弹就弹。也可以挑一首练习曲，看谱把它弹出来。" />

      <Card className="stack" style={{ gap: 10 }}>
        <div className="row row--between">
          <b>自由弹</b>
          <Segmented
            value={labelMode}
            onChange={setLabelMode}
            ariaLabel="键盘上显示什么"
            options={[
              { value: 'name', label: '音名' },
              { value: 'solfege', label: '唱名' },
              { value: 'jianpu', label: '简谱' },
              { value: 'finger', label: '指法' },
            ]}
          />
        </div>
        <PianoKeyboard compact={narrow} lo="C3" hi="C6" labels={LABELS[labelMode]} />
        <Tip>手机上点一下琴键就会响，可以滑着弹。弹不出声？先点一下屏幕任意位置。</Tip>
      </Card>

      <Metronome />

      <Card className="stack" style={{ gap: 10 }}>
        <b>练习曲</b>
        <Segmented
          value={stage}
          onChange={(v) => {
            setStage(v)
            setPieceId(null)
          }}
          ariaLabel="练习阶段"
          options={STAGE_NAMES.map((label, i) => ({ value: (i + 1) as 1 | 2 | 3 | 4, label }))}
        />
        <div className="row" style={{ flexWrap: 'wrap' }}>
          {pieces.map((p) => (
            <button
              key={p.id}
              type="button"
              className={cx('chip', p.id === pieceId && 'chip--active')}
              onClick={() => setPieceId(p.id === pieceId ? null : p.id)}
            >
              <Music size={13} /> {p.title}
            </button>
          ))}
        </div>
        {piece ? (
          <div className="stack">
            <Notation music={piece.music} title={piece.title} />
            <PiecePractice notes={notes} onDone={() => record('piano', notes.length)} />
          </div>
        ) : (
          <p className="small muted" style={{ margin: 0 }}>
            选一首，先点谱子上的播放听一遍，再自己弹。
          </p>
        )}
      </Card>
    </div>
  )
}
