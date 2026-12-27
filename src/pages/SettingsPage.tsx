// 设置：学习计划、声音、显示、数据。

import { useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { ArrowLeft, Trash2 } from 'lucide-react'
import { downloadText, exportAndSnapshot } from '../lib/backup'
import { resetAllLearningData, useSettings, type UnlockMode } from '../stores'
import { Button, Card, Modal, PageHead, Segmented, Switch } from '../components/ui'

function Row({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <div className="setting">
      <div style={{ flex: 1, minWidth: 0 }}>
        <div className="setting__label">{label}</div>
        {hint ? <div className="setting__hint">{hint}</div> : null}
      </div>
      {children}
    </div>
  )
}

export function SettingsPage() {
  const s = useSettings()
  const set = useSettings((st) => st.setSettings)
  const navigate = useNavigate()
  const [confirmClear, setConfirmClear] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const clearAll = async () => {
    setBusy(true)
    setError('')
    try {
      await exportAndSnapshot(__APP_VERSION__, '清空前自动备份', downloadText)
      resetAllLearningData()
      setConfirmClear(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : '出了点问题，请再试一次。')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="page">
      <button type="button" className="btn btn--ghost btn--sm" onClick={() => navigate('/me')}>
        <ArrowLeft size={16} /> 回到我的
      </button>
      <PageHead title="设置" lead="随时可以改，改了马上生效。" />

      <Card>
        <b>学习计划</b>
        <Row label="每天目标时长" hint="只是个目标，用来估算今天的任务量">
          <Segmented
            value={s.dailyMinutes}
            onChange={(v) => set({ dailyMinutes: v })}
            ariaLabel="每天目标时长"
            options={[
              { value: 10 as const, label: '10 分' },
              { value: 15 as const, label: '15 分' },
              { value: 20 as const, label: '20 分' },
              { value: 30 as const, label: '30 分' },
            ]}
          />
        </Row>
        <Row label="每天新课" hint="状态不好就选「只复习」">
          <Segmented
            value={s.lessonsPerDay}
            onChange={(v) => set({ lessonsPerDay: v })}
            ariaLabel="每天新课"
            options={[
              { value: 0 as const, label: '只复习' },
              { value: 1 as const, label: '1 课' },
              { value: 2 as const, label: '2 课' },
            ]}
          />
        </Row>
        <Row label="每次练耳题数">
          <Segmented
            value={s.earPerSession}
            onChange={(v) => set({ earPerSession: v })}
            ariaLabel="每次练耳题数"
            options={[
              { value: 5 as const, label: '5 题' },
              { value: 10 as const, label: '10 题' },
              { value: 20 as const, label: '20 题' },
            ]}
          />
        </Row>
        <Row label="每天复习上限" hint="到期的卡片再多，一天也最多过这么多张">
          <Segmented
            value={s.srsDailyCap}
            onChange={(v) => set({ srsDailyCap: v })}
            ariaLabel="每天复习上限"
            options={[
              { value: 10 as const, label: '10' },
              { value: 20 as const, label: '20' },
              { value: 30 as const, label: '30' },
              { value: 50 as const, label: '50' },
            ]}
          />
        </Row>
        <Row label="课程解锁方式">
          <Segmented<UnlockMode>
            value={s.unlockMode}
            onChange={(v) => set({ unlockMode: v })}
            ariaLabel="课程解锁方式"
            options={[
              { value: 'sequential', label: '学完就解锁' },
              { value: 'strict', label: '80 分才解锁' },
              { value: 'free', label: '全部开放' },
            ]}
          />
        </Row>
        <Row label="减量模式" hint="开着：当天完成任意 1 项就算打卡；关掉：要完成 3 项才算">
          <Switch
            checked={s.lightCheckIn}
            onChange={(v) => set({ lightCheckIn: v })}
            label="减量模式"
          />
        </Row>
      </Card>

      <Card>
        <b>声音</b>
        <Row label="音量">
          <input
            type="range"
            min={0}
            max={100}
            step={5}
            value={Math.round(s.volume * 100)}
            onChange={(e) => set({ volume: Number(e.target.value) / 100 })}
            aria-label="音量"
          />
        </Row>
        <Row label="静音" hint="完全不出声（练习弹琴时也能用眼睛看高亮）">
          <Switch checked={s.muted} onChange={(v) => set({ muted: v })} label="静音" />
        </Row>
        <Row label="答题提示音" hint="答对、答错时的「叮」一声">
          <Switch
            checked={s.feedbackSound}
            onChange={(v) => set({ feedbackSound: v })}
            label="答题提示音"
          />
        </Row>
        <Row label="标准音 A4" hint="和调音器或乐器对不上时可以微调">
          <Segmented
            value={s.a4}
            onChange={(v) => set({ a4: v })}
            ariaLabel="标准音"
            options={[
              { value: 438, label: '438' },
              { value: 440, label: '440' },
              { value: 442, label: '442' },
            ]}
          />
        </Row>
      </Card>

      <Card>
        <b>显示</b>
        <Row label="主题">
          <Segmented
            value={s.theme}
            onChange={(v) => set({ theme: v })}
            ariaLabel="主题"
            options={[
              { value: 'system' as const, label: '跟随系统' },
              { value: 'light' as const, label: '浅色' },
              { value: 'dark' as const, label: '深色' },
            ]}
          />
        </Row>
        <Row label="字号">
          <Segmented
            value={s.fontScale}
            onChange={(v) => set({ fontScale: v })}
            ariaLabel="字号"
            options={[
              { value: 0.9, label: '小' },
              { value: 1, label: '标准' },
              { value: 1.15, label: '大' },
            ]}
          />
        </Row>
        <Row label="备份提醒" hint="超过一周没备份时，在「今日」提醒一下">
          <Switch
            checked={s.backupReminder}
            onChange={(v) => set({ backupReminder: v })}
            label="备份提醒"
          />
        </Row>
      </Card>

      <Card className="stack">
        <b>数据</b>
        <p className="small muted" style={{ margin: 0 }}>
          所有学习记录都只存在这台设备的浏览器里。换设备或清理浏览器数据前，请先到「备份与恢复」导出一份。
        </p>
        <Button onClick={() => navigate('/me/backup')}>去备份</Button>
        <Button variant="danger" onClick={() => setConfirmClear(true)}>
          <Trash2 size={16} /> 清空全部学习数据
        </Button>
        {error ? <div className="quiz__feedback quiz__feedback--bad">{error}</div> : null}
      </Card>

      <Modal
        open={confirmClear}
        title="确定要清空吗？"
        onClose={() => (busy ? undefined : setConfirmClear(false))}
        actions={
          <>
            <Button onClick={() => setConfirmClear(false)} disabled={busy}>
              取消
            </Button>
            <Button variant="danger" onClick={() => void clearAll()} disabled={busy}>
              {busy ? '处理中…' : '先备份，再清空'}
            </Button>
          </>
        }
      >
        <p className="small">
          课程进度、复习卡片、错题本、练耳记录、每日打卡都会被清空，设置会保留。
        </p>
        <p className="small muted">
          清空前会自动导出一份备份文件（请在浏览器里保存好），并在本机留一份快照，需要时可以恢复。
        </p>
      </Modal>
    </div>
  )
}
