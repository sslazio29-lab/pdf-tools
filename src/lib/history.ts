/** 「元に戻す」「やり直す」のための履歴。 */
export type History<T> = {
  /** 古い順。末尾が直前の状態 */
  past: T[]
  present: T
  /** 先頭が次に「やり直す」状態 */
  future: T[]
}

/** 元に戻せる回数の上限。 */
export const HISTORY_LIMIT = 100

export function createHistory<T>(present: T): History<T> {
  return { past: [], present, future: [] }
}

/** 新しい状態を積む。変化がなければ何もしない。やり直し用の状態は捨てる。 */
export function pushHistory<T>(history: History<T>, next: T): History<T> {
  if (next === history.present) return history
  return {
    past: [...history.past, history.present].slice(-HISTORY_LIMIT),
    present: next,
    future: [],
  }
}

export function undo<T>(history: History<T>): History<T> {
  if (history.past.length === 0) return history
  return {
    past: history.past.slice(0, -1),
    present: history.past[history.past.length - 1],
    future: [history.present, ...history.future],
  }
}

export function redo<T>(history: History<T>): History<T> {
  if (history.future.length === 0) return history
  return {
    past: [...history.past, history.present],
    present: history.future[0],
    future: history.future.slice(1),
  }
}
