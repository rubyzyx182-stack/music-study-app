// 备份与恢复：导出 JSON 文件；导入时可选"覆盖本机"或"合并"；本机还有导入/清空前的保险快照。

import { useEffect, useState, type ChangeEvent } from 'react'
import { useNavigate } from 'react-router'
import { ArrowLeft, Download, RotateCcw, Upload } from 'lucide-react'
import {
  applyBackup,
  backupFileName,
  collectBackup,
  downloadText,
  parseBackup,
  summarizeBackup,
  type BackupFile,
} from '../lib/backup'
import { listSnapshots, saveSnapshot, type SnapshotRecord } from '../lib/storage'
import { useMeta } from '../stores'
import { Button, Card, Modal, PageHead, Tip } from '../components/ui'

const when = (t: number) => {
  const d = new Date(t)
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`
}

export function BackupPage() {
  const navigate = useNavigate()
  const lastBackupAt = useMeta((s) => s.lastBackupAt)
  const setMeta = useMeta((s) => s.setMeta)
  const [snapshots, setSnapshots] = useState<SnapshotRecord[]>([])
  const [pending, setPending] = useState<BackupFile | null>(null)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const refresh = () => {
    void listSnapshots().then(setSnapshots)
  }
  useEffect(refresh, [])

  const run = async (fn: () => Promise<void>) => {
    setBusy(true)
    setError('')
    setMessage('')
    try {
      await fn()
    } catch (err) {
      setError(err instanceof Error ? err.message : '出了点问题，请再试一次。')
    } finally {
      setBusy(false)
    }
  }

  const doExport = () =>
    run(async () => {
      const file = await collectBackup(__APP_VERSION__)
      downloadText(backupFileName(file.exportedAt), JSON.stringify(file, null, 2))
      await saveSnapshot({
        name: 'export',
        data: JSON.stringify(file),
        savedAt: Date.now(),
        reason: '手动导出',
      })
      setMeta({ lastBackupAt: Date.now() })
      setMessage('备份文件已导出，请在浏览器的下载记录里找到它，妥善保存。本机也留了一份快照。')
      refresh()
    })

  const onFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    e.target.value = ''
    if (!f) return
    setError('')
    try {
      const file = parseBackup(await f.text())
      setPending(file)
    } catch (err) {
      setError(err instanceof Error ? err.message : '读取失败。')
    }
  }

  const apply = (mode: 'replace' | 'merge') =>
    run(async () => {
      if (!pending) return
      // applyBackup 会先自动保存一份本机快照并下载"导入前"备份
      await applyBackup(pending, mode, __APP_VERSION__, downloadText)
      window.location.reload()
    })

  const restoreSnapshot = (snap: SnapshotRecord) =>
    run(async () => {
      const file = parseBackup(snap.data)
      await applyBackup(file, 'replace', __APP_VERSION__, downloadText)
      window.location.reload()
    })

  const summary = pending ? summarizeBackup(pending) : null

  return (
    <div className="page">
      <button type="button" className="btn btn--ghost btn--sm" onClick={() => navigate('/me')}>
        <ArrowLeft size={16} /> 回到我的
      </button>
      <PageHead
        title="备份与恢复"
        lead={lastBackupAt ? `上次备份：${when(lastBackupAt)}` : '还没有备份过。建议每周导出一次。'}
      />

      <Tip>
        <b>什么时候需要备份：</b>
        换手机、换电脑、重装系统、清理浏览器数据之前。平时数据都只存在这台设备的浏览器里。
      </Tip>

      <Card className="stack">
        <b>导出备份</b>
        <p className="small muted" style={{ margin: 0 }}>
          会下载一个「乐理日课备份-日期.json」文件。把它存到网盘、电脑或微信收藏里都可以。
        </p>
        <Button variant="primary" block onClick={() => void doExport()} disabled={busy}>
          <Download size={18} /> 导出备份
        </Button>
      </Card>

      <Card className="stack">
        <b>导入备份</b>
        <p className="small muted" style={{ margin: 0 }}>
          选一个之前导出的 .json 文件。导入前会自动把现在的数据另存一份。
        </p>
        <label className="btn btn--block" style={{ cursor: 'pointer', textAlign: 'center' }}>
          <Upload size={18} /> 选择备份文件
          <input
            type="file"
            accept=".json,application/json"
            onChange={(e) => void onFile(e)}
            style={{ display: 'none' }}
          />
        </label>
      </Card>

      {message ? <div className="quiz__feedback quiz__feedback--ok">{message}</div> : null}
      {error ? <div className="quiz__feedback quiz__feedback--bad">{error}</div> : null}

      <Modal
        open={Boolean(pending)}
        title="要用哪种方式导入？"
        onClose={() => (busy ? undefined : setPending(null))}
        actions={
          <>
            <Button onClick={() => setPending(null)} disabled={busy}>
              取消
            </Button>
            <Button onClick={() => apply('merge')} disabled={busy}>
              合并
            </Button>
            <Button variant="primary" onClick={() => apply('replace')} disabled={busy}>
              覆盖本机
            </Button>
          </>
        }
      >
        {summary ? (
          <div className="small stack">
            <div>
              备份时间：{when(summary.exportedAt)}（版本 {summary.appVersion}）
            </div>
            <div>
              已学课程 {summary.lessonsDone} 课 · 复习卡片 {summary.cardCount} 张 · 错题{' '}
              {summary.mistakeCount} 题 · 打卡 {summary.dayCount} 天
            </div>
            <ul className="lesson-list" style={{ margin: 0 }}>
              <li>
                <b>合并：</b>两边的记录都保留，同一条取较新的那个。适合手机和电脑各学了一部分。
              </li>
              <li>
                <b>覆盖本机：</b>用备份里的内容替换这台设备上的全部学习数据。适合换了新设备。
              </li>
            </ul>
          </div>
        ) : null}
      </Modal>

      <Card className="stack" style={{ gap: 10 }}>
        <b>本机快照</b>
        <p className="small muted" style={{ margin: 0 }}>
          导出、导入、清空之前，App 会自动在这里留一份。清除浏览器数据后快照也会消失。
        </p>
        {snapshots.length === 0 ? <div className="small muted">还没有快照。</div> : null}
        {snapshots.map((s) => (
          <div key={s.id ?? s.savedAt} className="row row--between" style={{ gap: 10 }}>
            <div>
              <div className="small">
                <b>{when(s.savedAt)}</b> · {s.reason}
              </div>
            </div>
            <Button size="sm" onClick={() => void restoreSnapshot(s)} disabled={busy}>
              <RotateCcw size={14} /> 恢复
            </Button>
          </div>
        ))}
      </Card>
    </div>
  )
}
