import { useState } from 'react'

/** 页面这次显示时的时间戳。渲染过程中不能直接调用 Date.now()（React 的纯函数规则），所以用 state 初始化器取一次；页面重新打开时会刷新。 */
export function useNow(): number {
  return useState(() => Date.now())[0]
}
