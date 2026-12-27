// 错题本：做错的题自动收进来，连续答对 2 次后自动移出。

import { useState } from 'react'
import { CheckCircle2, RotateCcw, Trash2 } from 'lucide-react'
import { MASTERED_STREAK, useMistakes, useSrs } from '../stores'
import { SOURCE_LABEL } from '../components/ReviewRunner'
import { Button, Card, Chip, Empty, PageHead } from '../components/ui'
import { Review } from './Review'

export function Mistakes() {
  const items = useMistakes((s) => s.items)
  const remove = useMistakes((s) => s.remove)
  const cards = useSrs((s) => s.cards)
  const [practicing, setPracticing] = useState(false)

  const list = Object.values(items).sort((a, b) => b.lastWrongAt - a.lastWrongAt)
  const cardsOf = list.map((m) => cards[m.cardId]).filter(Boolean)

  if (practicing) {
    return <Review cardsOnly={cardsOf} title="错题本 · 练一练" />
  }

  return (
    <div className="page">
      <PageHead
        title="错题本"
        lead={`连续答对 ${MASTERED_STREAK} 次，题目就会自动从这里移出。`}
        right={list.length ? <Chip tone="accent">{list.length} 题</Chip> : null}
      />
      {list.length === 0 ? (
        <Card>
          <Empty icon={<CheckCircle2 size={36} />}>
            <b>错题本是空的。</b>
            <div className="small muted">小测、复习和练耳里做错的题会自动收进来。</div>
          </Empty>
        </Card>
      ) : (
        <>
          <Button variant="primary" size="lg" block onClick={() => setPracticing(true)}>
            <RotateCcw size={18} /> 把这些题再过一遍
          </Button>
          <div className="stack">
            {list.map((m) => (
              <Card key={m.cardId} className="row row--between" style={{ gap: 10 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600 }}>{m.title}</div>
                  <div className="small muted">
                    {SOURCE_LABEL[m.source]} · 错过 {m.wrongCount} 次 · 已连续答对{' '}
                    {m.consecutiveCorrect}/{MASTERED_STREAK}
                  </div>
                </div>
                <div className="row" style={{ gap: 8 }}>
                  {m.consecutiveCorrect > 0 ? <Chip tone="success">有进步</Chip> : null}
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => remove(m.cardId)}
                    aria-label="移出错题本"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </Card>
            ))}
          </div>
          <p className="tiny muted center">图标按钮：把这题移出错题本（复习卡片本身不会删除）。</p>
        </>
      )}
    </div>
  )
}
