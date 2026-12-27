// 开源致谢：每个模块参考/借用了什么。CREDITS.md 与「关于」页都从这里取内容，保持一致。

export interface Credit {
  name: string
  license: string
  url: string
  /** 用在了哪里 / 为什么选它 */
  use: string
}

export interface CreditGroup {
  title: string
  items: Credit[]
}

export const CREDITS: CreditGroup[] = [
  {
    title: '直接使用的开源库（打包进 App）',
    items: [
      {
        name: 'React 19',
        license: 'MIT',
        url: 'https://github.com/facebook/react',
        use: '界面框架',
      },
      {
        name: 'React Router 7',
        license: 'MIT',
        url: 'https://github.com/remix-run/react-router',
        use: '页面路由（HashRouter，适配静态托管的子路径）',
      },
      {
        name: 'Zustand 5',
        license: 'MIT',
        url: 'https://github.com/pmndrs/zustand',
        use: '学习数据的状态管理，配合 persist 把数据存到本机',
      },
      {
        name: 'idb 8',
        license: 'ISC',
        url: 'https://github.com/jakearchibald/idb',
        use: 'IndexedDB 的 Promise 封装（本机存储层）',
      },
      {
        name: 'abcjs 6',
        license: 'MIT',
        url: 'https://github.com/paulrosen/abcjs',
        use: '五线谱渲染，以及播放时按时间回调高亮当前音',
      },
      {
        name: 'lucide-react',
        license: 'ISC',
        url: 'https://github.com/lucide-icons/lucide',
        use: '界面图标',
      },
      {
        name: 'Vite 7 + @vitejs/plugin-react',
        license: 'MIT',
        url: 'https://github.com/vitejs/vite',
        use: '开发与构建',
      },
      {
        name: 'vite-plugin-pwa 1 + Workbox',
        license: 'MIT',
        url: 'https://github.com/vite-pwa/vite-plugin-pwa',
        use: '生成 Service Worker 和应用清单（离线可用、可安装到桌面/主屏幕）',
      },
      {
        name: 'TypeScript 5',
        license: 'Apache-2.0',
        url: 'https://github.com/microsoft/TypeScript',
        use: '类型检查',
      },
    ],
  },
  {
    title: '只在开发和测试里用的工具（不打包进 App）',
    items: [
      {
        name: 'Vitest 4 + fake-indexeddb',
        license: 'MIT / Apache-2.0',
        url: 'https://github.com/vitest-dev/vitest',
        use: '单元测试；fake-indexeddb 用来在 Node 里模拟浏览器的 IndexedDB',
      },
      {
        name: 'tonal 6',
        license: 'MIT',
        url: 'https://github.com/tonaljs/tonal',
        use: '仅用于测试：交叉核对本项目自己写的音程、音阶、和弦计算',
      },
      {
        name: 'Playwright 1.66',
        license: 'Apache-2.0',
        url: 'https://github.com/microsoft/playwright',
        use: '生成应用图标；端到端测试（离线、可安装性、主要流程截图）',
      },
      {
        name: 'ESLint 9 + typescript-eslint + eslint-plugin-react-hooks',
        license: 'MIT',
        url: 'https://github.com/typescript-eslint/typescript-eslint',
        use: '代码检查',
      },
      {
        name: 'Prettier 3',
        license: 'MIT',
        url: 'https://github.com/prettier/prettier',
        use: '代码格式化',
      },
    ],
  },
  {
    title: '比较过、最后没有采用的方案',
    items: [
      {
        name: 'VexFlow 5 / OpenSheetMusicDisplay 3',
        license: 'MIT / BSD-3-Clause',
        url: 'https://github.com/0xfe/vexflow',
        use: '五线谱渲染的备选。选了 abcjs：体积更小、自带播放时间回调，适合"点一下就响、响到哪亮到哪"',
      },
      {
        name: 'Dexie 4',
        license: 'Apache-2.0',
        url: 'https://github.com/dexie/Dexie.js',
        use: 'IndexedDB 封装的备选。需求只有两张表，选了更轻的 idb',
      },
      {
        name: 'Tone.js',
        license: 'MIT',
        url: 'https://github.com/Tonejs/Tone.js',
        use: '合成器备选。需求只是几种简单音色，用 Web Audio 自己写了很小的合成器',
      },
      {
        name: 'ts-fsrs',
        license: 'MIT',
        url: 'https://github.com/open-spaced-repetition/ts-fsrs',
        use: '间隔重复算法备选。为了规则透明、好解释，用了固定的 1/3/7/15/30/60/120 天间隔',
      },
      {
        name: 'react-calendar-heatmap',
        license: 'MIT',
        url: 'https://github.com/kevinsqi/react-calendar-heatmap',
        use: '打卡热力图备选。自己画了一个更小的',
      },
      {
        name: 'react-piano',
        license: 'MIT',
        url: 'https://github.com/kevinqhendry/react-piano',
        use: '虚拟钢琴备选。自己写了支持多指触屏和电脑键盘的版本',
      },
      {
        name: 'Radix UI',
        license: 'MIT',
        url: 'https://github.com/radix-ui/primitives',
        use: '无障碍组件库备选。界面简单，自绘即可',
      },
    ],
  },
  {
    title: '方法与资料',
    items: [
      {
        name: 'A Tale of Two Clocks（Chris Wilson, web.dev）',
        license: '文章',
        url: 'https://web.dev/articles/audio-scheduling',
        use: 'Web Audio 的"前瞻调度"思路：提前把音排进音频时钟，节拍才稳',
      },
      {
        name: 'MDN：渐进式 Web 应用（PWA）',
        license: 'CC BY-SA 2.5',
        url: 'https://developer.mozilla.org/zh-CN/docs/Web/Progressive_web_apps',
        use: '应用清单、Service Worker、安装提示的写法',
      },
      {
        name: 'Workbox：Service Worker 更新提示',
        license: 'MIT',
        url: 'https://developer.chrome.com/docs/workbox/modules/workbox-window',
        use: '有新版本时温和提醒刷新',
      },
      {
        name: 'SuperMemo 的间隔重复思想（SM-2）',
        license: '文章',
        url: 'https://supermemo.guru/wiki/SuperMemo_1.0',
        use: '"记得越牢，间隔越长"的原则；本项目用的是简化版固定间隔',
      },
      {
        name: 'Play Ocarina — 12 孔 AC 陶笛指法表',
        license: '教学站',
        url: 'https://playocarina.com/fingering-chart/12-hole',
        use: '陶笛 21 个音的指法（逐音文字描述）',
      },
      {
        name: "Piper's Songbook — 12 孔陶笛指法表",
        license: '教学站',
        url: 'https://pipersongbook.com/ocarina-fingering-chart',
        use: '陶笛指法的第二份核对资料',
      },
      {
        name: 'panzi/ocarina_tabs',
        license: 'SIL OFL 1.1',
        url: 'https://github.com/panzi/ocarina_tabs',
        use: '陶笛指法的第三份核对资料（只做核对，没有复制代码或图形）',
      },
      {
        name: 'Pure Ocarinas（制笛师 Robert Hickman）',
        license: '教学站',
        url: 'https://pureocarinas.com/ocarina-fingering-system',
        use: '陶笛孔位布局、气息曲线、"交叉指法因笛而异"的说明',
      },
    ],
  },
  {
    title: '乐曲',
    items: [
      {
        name: '小星星（Ah! vous dirai-je, maman）',
        license: '公有领域',
        url: '',
        use: '练习曲与陶笛入门小曲',
      },
      { name: '两只老虎（Frère Jacques）', license: '公有领域', url: '', use: '陶笛入门小曲' },
      {
        name: '欢乐颂（贝多芬《第九交响曲》主题）',
        license: '公有领域',
        url: '',
        use: '练习曲与陶笛入门小曲',
      },
      {
        name: '玛丽有只小羊羔（Mary Had a Little Lamb）',
        license: '公有领域',
        url: '',
        use: '钢琴练习曲',
      },
    ],
  },
]
