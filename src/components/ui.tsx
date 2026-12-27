// 通用界面小部件

import { useEffect, type ButtonHTMLAttributes, type CSSProperties, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { HelpCircle, Lightbulb, X } from 'lucide-react'

export function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ')
}

export function Card({
  children,
  className,
  onClick,
  soft,
  style,
}: {
  children: ReactNode
  className?: string
  onClick?: () => void
  soft?: boolean
  style?: CSSProperties
}) {
  return (
    <div
      className={cx('card', soft && 'card--soft', onClick && 'card--clickable', className)}
      style={style}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
    >
      {children}
    </div>
  )
}

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'accent' | 'ghost' | 'danger' | 'default'
  size?: 'sm' | 'md' | 'lg'
  block?: boolean
}

export function Button({ variant = 'default', size = 'md', block, className, ...rest }: BtnProps) {
  return (
    <button
      className={cx(
        'btn',
        variant !== 'default' && `btn--${variant}`,
        size !== 'md' && `btn--${size}`,
        block && 'btn--block',
        className,
      )}
      {...rest}
    />
  )
}

export function Chip({
  children,
  tone,
  className,
}: {
  children: ReactNode
  tone?: 'active' | 'success' | 'accent' | 'danger' | 'lock'
  className?: string
}) {
  return <span className={cx('chip', tone && `chip--${tone}`, className)}>{children}</span>
}

export function Segmented<T extends string | number>({
  value,
  options,
  onChange,
  ariaLabel,
}: {
  value: T
  options: Array<{ value: T; label: string }>
  onChange: (v: T) => void
  ariaLabel?: string
}) {
  return (
    <div className="seg" role="radiogroup" aria-label={ariaLabel}>
      {options.map((o) => (
        <button
          key={String(o.value)}
          type="button"
          role="radio"
          aria-checked={o.value === value}
          className={cx('seg__btn', o.value === value && 'seg__btn--active')}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function ProgressBar({
  value,
  max = 100,
  label,
}: {
  value: number
  max?: number
  label?: string
}) {
  const pct = max > 0 ? Math.max(0, Math.min(100, (value / max) * 100)) : 0
  return (
    <div
      className="progress"
      role="progressbar"
      aria-valuenow={Math.round(value)}
      aria-valuemax={max}
      aria-label={label}
    >
      <div className="progress__fill" style={{ width: `${pct}%` }} />
    </div>
  )
}

export function ProgressRing({
  value,
  max = 100,
  size = 72,
  stroke = 7,
}: {
  value: number
  max?: number
  size?: number
  stroke?: number
}) {
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const pct = max > 0 ? Math.max(0, Math.min(1, value / max)) : 0
  return (
    <svg className="ring" width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden>
      <circle className="ring__track" cx={size / 2} cy={size / 2} r={r} strokeWidth={stroke} />
      <circle
        className="ring__fill"
        cx={size / 2}
        cy={size / 2}
        r={r}
        strokeWidth={stroke}
        strokeDasharray={c}
        strokeDashoffset={c * (1 - pct)}
      />
    </svg>
  )
}

export function PageHead({
  title,
  lead,
  right,
}: {
  title: ReactNode
  lead?: ReactNode
  right?: ReactNode
}) {
  return (
    <div className="page__head">
      <div>
        <h1>{title}</h1>
        {lead ? <p className="page__lead">{lead}</p> : null}
      </div>
      {right}
    </div>
  )
}

export function Empty({ children, icon }: { children: ReactNode; icon?: ReactNode }) {
  return (
    <div className="empty">
      {icon ?? <HelpCircle size={36} />}
      <div>{children}</div>
    </div>
  )
}

export function Switch({
  checked,
  onChange,
  label,
}: {
  checked: boolean
  onChange: (v: boolean) => void
  label: string
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      className={cx('switch', checked && 'switch--on')}
      onClick={() => onChange(!checked)}
    />
  )
}

export function Stat({ value, label }: { value: ReactNode; label: string }) {
  return (
    <div className="stat">
      <div className="stat__value">{value}</div>
      <div className="stat__label">{label}</div>
    </div>
  )
}

export function Tip({ children }: { children: ReactNode }) {
  return (
    <div className="lesson-block lesson-block--tip">
      <Lightbulb size={20} />
      <div>{children}</div>
    </div>
  )
}

export function Modal({
  open,
  title,
  children,
  onClose,
  actions,
}: {
  open: boolean
  title: ReactNode
  children?: ReactNode
  onClose: () => void
  actions?: ReactNode
}) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])
  if (!open) return null
  return createPortal(
    <div className="modal__backdrop" onClick={onClose} role="presentation">
      <div
        className="modal__panel"
        role="dialog"
        aria-modal="true"
        aria-label={typeof title === 'string' ? title : undefined}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="row row--between" style={{ marginBottom: 8 }}>
          <h2 style={{ margin: 0 }}>{title}</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="关闭">
            <X size={18} />
          </button>
        </div>
        {children}
        {actions ? (
          <div className="row" style={{ marginTop: 18, justifyContent: 'flex-end' }}>
            {actions}
          </div>
        ) : null}
      </div>
    </div>,
    document.body,
  )
}

/** 轻量的行内强调：把 **文字** 变成加粗 */
export function Emph({ text }: { text: string }) {
  const parts = text.split(/\*\*(.+?)\*\*/g)
  return (
    <>
      {parts.map((p, i) => (i % 2 === 1 ? <strong key={i}>{p}</strong> : <span key={i}>{p}</span>))}
    </>
  )
}
