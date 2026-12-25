import { describe, expect, it } from 'vitest'
import { createPages, movePages, removePages, rotatePages } from './workbench'

const pages = createPages('a', 5)
const ids = (...indexes: number[]) => new Set(indexes.map((i) => `a:${i}`))
const order = (list: typeof pages) => list.map((p) => p.srcIndex)

describe('movePages', () => {
  it.each([
    ['先頭へ', [3], 0, [3, 0, 1, 2, 4]],
    ['末尾へ', [1], 5, [0, 2, 3, 4, 1]],
    ['右隣と入れ替え', [1], 3, [0, 2, 1, 3, 4]],
    ['左隣と入れ替え', [2], 1, [0, 2, 1, 3, 4]],
    ['離れた複数ページをまとめて', [0, 3], 2, [1, 0, 3, 2, 4]],
    ['範囲外の位置は端に丸める', [0], 99, [1, 2, 3, 4, 0]],
  ])('%s移動する', (_, moving, gap, expected) => {
    expect(order(movePages(pages, ids(...moving), gap))).toEqual(expected)
  })

  it('並びが変わらなければ同じ配列を返す', () => {
    expect(movePages(pages, ids(2), 2)).toBe(pages)
    expect(movePages(pages, ids(2), 3)).toBe(pages)
    expect(movePages(pages, new Set(), 0)).toBe(pages)
  })

  it('元の配列を変更しない', () => {
    movePages(pages, ids(4), 0)
    expect(order(pages)).toEqual([0, 1, 2, 3, 4])
  })
})

describe('rotatePages', () => {
  it('対象だけを回転し、0〜270に収める', () => {
    const left = rotatePages(pages, ids(1), -90)
    expect(left.map((p) => p.rotation)).toEqual([0, 270, 0, 0, 0])
    expect(rotatePages(left, ids(0, 1), 90).map((p) => p.rotation)).toEqual([90, 0, 0, 0, 0])
  })

  it('対象がない・1周する場合は同じ配列を返す', () => {
    expect(rotatePages(pages, new Set(['x']), 90)).toBe(pages)
    expect(rotatePages(pages, ids(1), 360)).toBe(pages)
  })
})

describe('removePages', () => {
  it('対象だけを取り除く', () => {
    expect(order(removePages(pages, ids(0, 2)))).toEqual([1, 3, 4])
  })

  it('対象がなければ同じ配列を返す', () => {
    expect(removePages(pages, new Set(['x']))).toBe(pages)
  })
})
