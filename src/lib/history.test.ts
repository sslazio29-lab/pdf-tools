import { describe, expect, it } from 'vitest'
import { HISTORY_LIMIT, createHistory, pushHistory, redo, undo } from './history'

describe('history', () => {
  const abc = pushHistory(pushHistory(createHistory('a'), 'b'), 'c')

  it('元に戻す・やり直すで行き来できる', () => {
    const back = undo(undo(abc))
    expect(back.present).toBe('a')
    expect(redo(back).present).toBe('b')
    expect(redo(redo(back))).toEqual(abc)
  })

  it('端では何もしない', () => {
    const first = createHistory('a')
    expect(undo(first)).toBe(first)
    expect(redo(abc)).toBe(abc)
  })

  it('戻したあとに操作すると、やり直しはできなくなる', () => {
    const branched = pushHistory(undo(abc), 'd')
    expect(branched).toEqual({ past: ['a', 'b'], present: 'd', future: [] })
  })

  it('変化がなければ積まない', () => {
    expect(pushHistory(abc, 'c')).toBe(abc)
  })

  it('上限を超えたら古いものから捨てる', () => {
    let h = createHistory(0)
    for (let i = 1; i <= HISTORY_LIMIT + 5; i++) h = pushHistory(h, i)
    expect(h.past).toHaveLength(HISTORY_LIMIT)
    expect(h.past[0]).toBe(5)
  })
})
