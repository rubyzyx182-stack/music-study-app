// 关于：版本、隐私说明、开源致谢、陶笛指法的资料出处。

import { useNavigate } from 'react-router'
import { ArrowLeft } from 'lucide-react'
import { Card, PageHead, Tip } from '../components/ui'
import { CREDITS } from '../content/credits'

export function About() {
  const navigate = useNavigate()
  return (
    <div className="page">
      <button type="button" className="btn btn--ghost btn--sm" onClick={() => navigate('/me')}>
        <ArrowLeft size={16} /> 回到我的
      </button>
      <PageHead title="关于" lead={`乐理日课 · 版本 ${__APP_VERSION__}`} />

      <Card>
        <p className="small" style={{ marginTop: 0 }}>
          一个给自己用的乐理自学小 App：8 周课程、间隔复习、练耳、虚拟钢琴和 12
          孔陶笛指法。可以安装到手机和电脑，断网也能用。
        </p>
        <p className="small" style={{ marginBottom: 0 }}>
          <b>隐私：</b>
          没有账号、没有服务器、没有统计代码。所有学习数据只保存在你这台设备的浏览器里，换设备时请用「备份与恢复」。
        </p>
      </Card>

      <Card>
        <b>怎么用</b>
        <ul className="lesson-list small">
          <li>每天打开「今日」，点一下开始。四件事：复习、新课、练耳、动手。</li>
          <li>
            学过的要点会自动进入复习计划：1 → 3 → 7 → 15 → 30 → 60 → 120 天，忘了的会更快再来。
          </li>
          <li>做错的题进错题本，连续答对 2 次自动移出。</li>
          <li>想单独练什么，去「练耳」「乐器」「陶笛指法」。</li>
        </ul>
      </Card>

      <Card>
        <b>搭建方式</b>
        <p className="small muted">
          按一份自己审核过的搭建提示词开发（保存在 Obsidian
          笔记里）。原则是：尽量借用成熟的开源资源，每个模块都写清参考依据。
        </p>
      </Card>

      {CREDITS.map((g) => (
        <Card key={g.title} style={{ padding: 0 }}>
          <div style={{ padding: '14px 16px 6px' }}>
            <b>{g.title}</b>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table className="credits-table">
              <thead>
                <tr>
                  <th>名称</th>
                  <th>许可</th>
                  <th>用在哪里</th>
                </tr>
              </thead>
              <tbody>
                {g.items.map((it) => (
                  <tr key={it.name}>
                    <td>
                      {it.url ? (
                        <a href={it.url} target="_blank" rel="noreferrer noopener">
                          {it.name}
                        </a>
                      ) : (
                        it.name
                      )}
                    </td>
                    <td>{it.license}</td>
                    <td>{it.use}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      ))}

      <Tip>
        <b>陶笛指法：</b>21 个音逐个对照了三份公开指法表（见上面的"方法与资料"）。升
        re（D♯5）和高音升 re（D♯6）各家笛子不一样，请用你手里的笛子和调音器核对。
      </Tip>

      <p className="tiny muted center">
        感谢这些开源项目和资料的作者。本 App 的代码可以自由使用（MIT）。
      </p>
    </div>
  )
}
