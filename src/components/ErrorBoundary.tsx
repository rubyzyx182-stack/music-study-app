// 出错时不白屏：给出看得懂的说明和"重新加载"按钮

import { Component, type ErrorInfo, type ReactNode } from 'react'

interface Props {
  children: ReactNode
  label?: string
}

interface State {
  error: Error | null
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null }

  static getDerivedStateFromError(error: Error): State {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('界面出错', error, info.componentStack)
  }

  render(): ReactNode {
    if (!this.state.error) return this.props.children
    return (
      <div className="content" style={{ paddingTop: 40 }}>
        <div className="card center">
          <h2>这里出了点问题</h2>
          <p className="muted">
            {this.props.label ?? '页面'}遇到了一个错误。你的学习进度存在本机，不会因此丢失。
          </p>
          <pre
            className="small"
            style={{ textAlign: 'left', overflow: 'auto', color: 'var(--danger-ink)' }}
          >
            {this.state.error.message}
          </pre>
          <div className="row" style={{ justifyContent: 'center', marginTop: 12 }}>
            <button
              type="button"
              className="btn btn--ghost"
              onClick={() => this.setState({ error: null })}
            >
              再试一次
            </button>
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => window.location.reload()}
            >
              重新加载
            </button>
          </div>
        </div>
      </div>
    )
  }
}
