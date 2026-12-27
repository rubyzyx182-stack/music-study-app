// 每日"动手"任务：在虚拟钢琴上弹出指定的音（自动判定），或照着指法用陶笛吹（自评）。

import { useMemo, useState } from 'react'
import { Check } from 'lucide-react'
import type { HandsOn as HandsOnTask, Note } from '../content/types'
import { noteToMidi } from '../lib/music-theory'
import { example } from '../content/helpers'
import { Notation } from './Notation'
import { PianoKeyboard } from './PianoKeyboard'
import { OcarinaDiagram, HoleLegend } from './OcarinaDiagram'
import { OCARINA_AC } from '../content/ocarina/fingerings'
import { Button, Card, cx } from './ui'

interface HandsOnProps {
  task: HandsOnTask
  onDone: () => void
  onSkip?: () => void
}

function PianoTask({ notes, label, onDone }: { notes: Note[]; label: string; onDone: () => void }) {
  const [hit, setHit] = useState(0)
  const [done, setDone] = useState(false)
  // 只高亮接下来还要弹的键；这样琴键窗口会跟着进度自动挪到该看的八度
  const target = useMemo(() => new Set(notes.slice(hit).map(noteToMidi)), [notes, hit])
  return (
    <Card className="stack">
      <div className="row row--between">
        <b>{label}</b>
        <span className="chip">
          已弹出 {hit} / {notes.length}
        </span>
      </div>
      {notes.length <= 8 ? (
        <Notation
          music={example(
            notes.map((n) => ({ pitches: [n], beats: 1 })),
            { bpm: 90 },
          )}
          title="照着这个弹"
        />
      ) : null}
      <PianoKeyboard
        compact
        autoOctave
        target={target}
        onNote={(midi) => {
          if (midi === noteToMidi(notes[hit])) {
            const next = hit + 1
            setHit(next)
            if (next >= notes.length) setDone(true)
          } else {
            setHit(0)
          }
        }}
      />
      {done ? (
        <div className="quiz__feedback quiz__feedback--ok">
          <b className="row" style={{ gap: 6 }}>
            <Check size={18} /> 全部命中！
          </b>
          <Button variant="primary" block onClick={onDone} style={{ marginTop: 8 }}>
            完成
          </Button>
        </div>
      ) : null}
      <p className="tiny muted center" style={{ margin: 0 }}>
        按顺序弹出上面的音。弹错会从头开始，不急。
      </p>
    </Card>
  )
}

function OcarinaTask({
  notes,
  label,
  onDone,
  onSkip,
}: {
  notes: Note[]
  label: string
  onDone: () => void
  onSkip?: () => void
}) {
  const data = OCARINA_AC.fingerings
  const [index, setIndex] = useState(0)
  const [finished, setFinished] = useState(false)
  if (!data.length) {
    return (
      <Card className="stack">
        <b>{label}</b>
        <p className="muted small" style={{ margin: 0 }}>
          陶笛指法数据还在核对中，暂时没法显示指法图。你可以先按自己的指法表把这几个音吹一遍：
          {notes.join('、')}
        </p>
        <div className="row">
          <Button variant="primary" onClick={onDone}>
            我做到了
          </Button>
          {onSkip ? <Button onClick={onSkip}>稍后再练</Button> : null}
        </div>
      </Card>
    )
  }
  const current = data.find((f) => f.note === notes[index])
  return (
    <Card className="stack">
      <b>{label}</b>
      {finished ? (
        <div className="quiz__feedback quiz__feedback--ok">
          <b className="row" style={{ gap: 6 }}>
            <Check size={18} /> 吹完了，做得好！
          </b>
          <Button variant="primary" block onClick={onDone} style={{ marginTop: 8 }}>
            完成
          </Button>
        </div>
      ) : (
        <>
          <div className="row small muted">
            要吹的音：
            {notes.map((n, i) => (
              <span
                key={i}
                className={cx('chip', i === index && 'chip--active', i < index && 'chip--success')}
              >
                {n.replace('#', '♯').replace('b', '♭')}
              </span>
            ))}
          </div>
          <OcarinaDiagram holes={current?.holes ?? ({} as never)} />
          <HoleLegend />
          <p className="small muted center" style={{ margin: 0 }}>
            {current ? (
              <>
                气息：
                {current.breath === 'light'
                  ? '轻吹'
                  : current.breath === 'strong'
                    ? '重吹'
                    : '正常'}
                {current.overblow ? '，需要超吹' : ''}
                {current.status === 'needs-check' ? '。这条指法还需要你用实物核对一下。' : ''}
                {current.noteText ? ` ${current.noteText}` : ''}
              </>
            ) : (
              '这个音不在指法表里，请先跳过。'
            )}
          </p>
          <div className="row">
            <Button
              variant="primary"
              onClick={() => (index + 1 >= notes.length ? setFinished(true) : setIndex(index + 1))}
            >
              {index + 1 >= notes.length ? '最后一个音，吹完了' : '吹好了，下一个音'}
            </Button>
            {onSkip ? <Button onClick={onSkip}>稍后再练</Button> : null}
          </div>
        </>
      )}
    </Card>
  )
}

export function HandsOn({ task, onDone, onSkip }: HandsOnProps) {
  if (task.type === 'piano')
    return <PianoTask notes={task.notes} label={task.label} onDone={onDone} />
  return <OcarinaTask notes={task.notes} label={task.label} onDone={onDone} onSkip={onSkip} />
}
