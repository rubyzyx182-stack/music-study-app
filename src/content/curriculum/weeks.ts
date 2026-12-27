import type { WeekMeta } from '../types'

// 8 周主线的主题。每周 5 节新课；第 6 天综合复习（系统自动组卷），第 7 天自由练习。
export const WEEKS: WeekMeta[] = [
  { week: 1, theme: '音与记谱', summary: '认识声音、键盘、音名与唱名，学会看简谱的基本写法。' },
  { week: 2, theme: '节奏与五线谱入门', summary: '拍子、休止符、常见节奏型，以及五线谱的线与间。' },
  { week: 3, theme: '音程与 C 大调', summary: '两个音之间有多远——音程，以及第一条音阶：C 大调。' },
  { week: 4, theme: '和弦入门', summary: '三个音叠在一起：三和弦、七和弦，以及怎样听出它们。' },
  { week: 5, theme: '调式与调号', summary: '换一个"家"：G 大调、F 大调、小调、五声音阶和五度圈。' },
  { week: 6, theme: '和弦进行与旋律', summary: '和弦怎样一个接一个：级数、常用进行、歌曲结构。' },
  { week: 7, theme: '视谱与乐器衔接', summary: '简谱与五线谱互认，看谱就能唱、就能弹、就能吹。' },
  { week: 8, theme: '综合与结课', summary: '把八周的东西串起来，结课小测，然后进入维持模式。' },
]

export const TOTAL_LESSONS = 40
export const LESSONS_PER_WEEK = 5
