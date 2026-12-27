// 陶笛：12 孔中音 C 调的指法表（查指法、听参考音）、入门小曲和吹奏贴士。
// 指法数据来自公开指法表，来源见 src/content/ocarina/sources.md。

import { useState } from 'react'
import { ArrowLeft, Volume2, X } from 'lucide-react'
import { OCARINA_AC, OCARINA_NATURAL, fingeringOf } from '../content/ocarina/fingerings'
import { OCARINA_TIPS, OCARINA_TUNES } from '../content/ocarina/tunes'
import { noteToMidi } from '../lib/music-theory'
import { audio } from '../lib/audio/engine'
import { todayKey, useDaily, useMeta } from '../stores'
import { HandsOn } from '../components/HandsOn'
import { HoleLegend, OcarinaDiagram } from '../components/OcarinaDiagram'
import { Notation } from '../components/Notation'
import { Button, Card, Chip, PageHead, Tip, cx } from '../components/ui'

const pretty = (n: string) => n.replace('#', '♯').replace('b', '♭')
const BREATH: Record<string, string> = { light: '轻吹', normal: '正常', strong: '重吹' }

const GROUPS = [
  { title: '低音区（要用到副孔）', notes: ['A4', 'Bb4', 'B4'] },
  {
    title: '中音区（最常用）',
    notes: ['C5', 'C#5', 'D5', 'D#5', 'E5', 'F5', 'F#5', 'G5', 'G#5', 'A5', 'Bb5', 'B5'],
  },
  { title: '高音区（气息要加强）', notes: ['C6', 'C#6', 'D6', 'D#6', 'E6', 'F6'] },
]

export function Ocarina() {
  const [selected, setSelected] = useState('C5')
  const [tuneId, setTuneId] = useState<string | null>(null)
  const noticeSeen = useMeta((s) => s.ocarinaNoticeSeen)
  const setMeta = useMeta((s) => s.setMeta)
  const addInstrument = useDaily((s) => s.addInstrument)
  const addMinutes = useDaily((s) => s.addMinutes)
  const markTask = useDaily((s) => s.markTask)

  const current = fingeringOf(selected) ?? OCARINA_AC.fingerings[3]
  const tune = OCARINA_TUNES.find((t) => t.id === tuneId) ?? null
  const tuneNotes = tune ? tune.music.notes.flatMap((n) => n.pitches) : []

  if (tune) {
    return (
      <div className="page">
        <div className="row row--between">
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => setTuneId(null)}>
            <ArrowLeft size={16} /> 回到陶笛
          </button>
          <Chip>{tune.title}</Chip>
        </div>
        <HandsOn
          task={{ type: 'ocarina', notes: tuneNotes, label: `${tune.title} · 一个音一个音来` }}
          onSkip={() => setTuneId(null)}
          onDone={() => {
            const key = todayKey()
            addInstrument(key, 'ocarina', tuneNotes.length)
            addMinutes(key, 3)
            markTask(key, 'hands-on')
            setTuneId(null)
          }}
        />
      </div>
    )
  }

  return (
    <div className="page">
      <PageHead
        title="陶笛指法"
        lead={`${OCARINA_AC.name} · 音域 ${pretty(OCARINA_AC.rangeLow)}–${pretty(OCARINA_AC.rangeHigh)}`}
        right={<Chip>12 孔</Chip>}
      />

      {!noticeSeen ? (
        <Card soft className="stack" style={{ gap: 8 }}>
          <div className="row row--between">
            <b>先说两句</b>
            <button
              type="button"
              className="icon-btn"
              onClick={() => setMeta({ ocarinaNoticeSeen: true })}
              aria-label="关闭提示"
            >
              <X size={16} />
            </button>
          </div>
          <div className="small">
            这里的指法来自三份公开的 12 孔 AC 陶笛指法表（可在「关于」里看到出处）。其中{' '}
            <b>升 re（D♯5）和高音升 re（D♯6）</b>{' '}
            各家笛子不一样，图上标了"需核对"，请你对着自己笛子附带的指法图、用调音器试一下。
            <br />
            如果你的笛子两个小副孔都在右手（部分日式笛子），低音区的按法思路一样，只是换右手按副孔。
          </div>
          <Button size="sm" variant="primary" onClick={() => setMeta({ ocarinaNoticeSeen: true })}>
            知道了
          </Button>
        </Card>
      ) : null}

      <Card className="stack" style={{ gap: 8 }}>
        <b>先学会这 11 个音</b>
        <div className="row" style={{ flexWrap: 'wrap' }}>
          {OCARINA_NATURAL.map((n) => (
            <button
              key={n}
              type="button"
              className={cx('chip', n === selected && 'chip--active')}
              onClick={() => setSelected(n)}
            >
              {pretty(n)}
            </button>
          ))}
        </div>
        <p className="small muted" style={{ margin: 0 }}>
          从 do 开始，每高一个音只多放开一个孔，顺序是：右小指 → 右无名指 → 右中指 → 右食指 →
          左无名指 → 左中指 → 左食指 → 左拇指 → 右拇指 → 左小指。
        </p>
      </Card>

      <Card className="stack">
        <div className="row row--between">
          <b>
            {pretty(current.note)} <span className="muted small">简谱 {current.jianpu}</span>
          </b>
          <Chip tone={current.status === 'verified' ? 'success' : 'accent'}>
            {current.status === 'verified' ? '已核对' : '需你核对'}
          </Chip>
        </div>
        <OcarinaDiagram holes={current.holes} />
        <HoleLegend />
        <div className="small">
          气息：<b>{BREATH[current.breath]}</b>（每支笛子略有不同，以调音器为准）
        </div>
        {current.noteText ? (
          <p className="small muted" style={{ margin: 0 }}>
            {current.noteText}
          </p>
        ) : null}
        <Button onClick={() => audio.playNow([noteToMidi(current.note)], 1.2, 'ocarina')}>
          <Volume2 size={16} /> 听参考音
        </Button>
      </Card>

      <Card className="stack" style={{ gap: 10 }}>
        <b>全部音</b>
        {GROUPS.map((g) => (
          <div key={g.title} className="stack" style={{ gap: 6 }}>
            <div className="small muted">{g.title}</div>
            <div className="ocarina-note-grid">
              {g.notes.map((n) => {
                const f = fingeringOf(n)
                return (
                  <button
                    key={n}
                    type="button"
                    className={cx('ocarina-note', n === selected && 'ocarina-note--active')}
                    onClick={() => setSelected(n)}
                  >
                    {pretty(n)}
                    <small>{f?.jianpu}</small>
                  </button>
                )
              })}
            </div>
          </div>
        ))}
      </Card>

      <Card className="stack" style={{ gap: 10 }}>
        <b>入门小曲</b>
        {OCARINA_TUNES.map((t) => (
          <div key={t.id} className="stack" style={{ gap: 6 }}>
            <Notation music={t.music} title={t.title} instrument="ocarina" />
            <p className="small muted" style={{ margin: 0 }}>
              {t.hint}
            </p>
            <Button size="sm" onClick={() => setTuneId(t.id)}>
              看着指法一个音一个音练
            </Button>
          </div>
        ))}
      </Card>

      <Card className="stack" style={{ gap: 10 }}>
        <b>吹奏小贴士</b>
        {OCARINA_TIPS.map((t) => (
          <Tip key={t.title}>
            <b>{t.title}：</b>
            {t.body}
          </Tip>
        ))}
      </Card>
    </div>
  )
}
