// 把课程里的"积木"（文字、谱例、听一听、表格、提示……）画出来。

import { useState, type ReactNode } from 'react'
import type { Block, Note } from '../content/types'
import { noteToMidi } from '../lib/music-theory'
import { Notation, PlaySoundButton } from './Notation'
import { PianoKeyboard } from './PianoKeyboard'
import { OcarinaDiagram, HoleLegend } from './OcarinaDiagram'
import { OCARINA_AC } from '../content/ocarina/fingerings'
import { Emph, Tip } from './ui'

/** 渲染课文里的一块内容 */
export function BlockView({
  block,
  onHighlight,
}: {
  block: Block
  onHighlight: (pitches: Note[] | null) => void
}): ReactNode {
  switch (block.type) {
    case 'text':
      return (
        <div className="lesson-block">
          <p>
            <Emph text={block.body} />
          </p>
        </div>
      )
    case 'heading':
      return (
        <div className="lesson-block lesson-block--heading">
          <h2>{block.body}</h2>
        </div>
      )
    case 'list':
      return block.ordered ? (
        <ol className="lesson-list lesson-block">
          {block.items.map((it, i) => (
            <li key={i}>
              <Emph text={it} />
            </li>
          ))}
        </ol>
      ) : (
        <ul className="lesson-list lesson-block">
          {block.items.map((it, i) => (
            <li key={i}>
              <Emph text={it} />
            </li>
          ))}
        </ul>
      )
    case 'tip':
      return (
        <Tip>
          <Emph text={block.body} />
        </Tip>
      )
    case 'notation':
      return <Notation music={block.music} title={block.title} onHighlightPitches={onHighlight} />
    case 'table':
      return (
        <div className="lesson-block" style={{ overflowX: 'auto' }}>
          <table className="lesson-table">
            <thead>
              <tr>
                {block.headers.map((h, i) => (
                  <th key={i}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((r, i) => (
                <tr key={i}>
                  {r.map((c, j) => (
                    <td key={j}>{c}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )
    case 'listen':
      return (
        <div className="lesson-block">
          {block.title ? <p style={{ fontWeight: 600, marginBottom: 6 }}>{block.title}</p> : null}
          <div className="listen">
            {block.items.map((it, i) => (
              <div key={i} className="listen__item">
                <PlaySoundButton events={it.sound} label={it.label} />
                <span className="listen__label">{it.label}</span>
              </div>
            ))}
          </div>
        </div>
      )
    case 'keyboard':
      return (
        <div className="lesson-block stack" style={{ gap: 6 }}>
          {block.title ? <p style={{ fontWeight: 600, margin: 0 }}>{block.title}</p> : null}
          <PianoKeyboard
            compact
            highlight={new Set(block.notes.map(noteToMidi))}
            computerKeys={false}
          />
        </div>
      )
    case 'ocarina': {
      const data = OCARINA_AC.fingerings
      if (!data.length) {
        return (
          <div className="lesson-block">
            <Tip>
              陶笛指法数据还在核对中，暂时显示不了指法图。这几个音是：{block.notes.join('、')}。
            </Tip>
          </div>
        )
      }
      return (
        <div className="lesson-block stack" style={{ gap: 6 }}>
          {block.title ? <p style={{ fontWeight: 600, margin: 0 }}>{block.title}</p> : null}
          <div className="row" style={{ gap: 12, justifyContent: 'center' }}>
            {block.notes.map((n) => {
              const f = data.find((x) => x.note === n)
              return (
                <div key={n} className="center" style={{ minWidth: 150 }}>
                  <div className="chip chip--active" style={{ marginBottom: 4 }}>
                    {n.replace('#', '♯').replace('b', '♭')}
                  </div>
                  {f ? (
                    <OcarinaDiagram holes={f.holes} width={150} />
                  ) : (
                    <div className="small muted">不在指法表里</div>
                  )}
                </div>
              )
            })}
          </div>
          <HoleLegend />
        </div>
      )
    }
    default:
      return null
  }
}

/** 课文 + 播放谱例时高亮钢琴上对应的键 */
export function LessonBlocks({ blocks }: { blocks: Block[] }) {
  const [hl, setHl] = useState<Set<number> | null>(null)
  return (
    <div className="stack">
      {blocks.map((b, i) => (
        <BlockView
          key={i}
          block={b}
          onHighlight={(p) => setHl(p ? new Set(p.map(noteToMidi)) : null)}
        />
      ))}
      {hl ? (
        <div className="card card--soft">
          <PianoKeyboard compact highlight={hl} computerKeys={false} />
        </div>
      ) : null}
    </div>
  )
}
