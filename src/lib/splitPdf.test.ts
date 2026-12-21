import { describe, expect, it } from 'vitest'
import { extractPages, parsePageRange, splitIntoChunks, splitIntoPages } from './splitPdf'
import { makeBrokenPdf, makePdf, pageWidths } from './testHelpers'

describe('parsePageRange', () => {
  it.each([
    ['1-3,5', [1, 2, 3, 5]],
    [' 2 , 4 - 5 ', [2, 4, 5]],
    ['3-1', [1, 2, 3]],
    ['5,1,1-2', [1, 2, 5]],
    ['0,9-12,99', [9, 10]],
    ['', []],
    ['1,,2,', [1, 2]],
  ])('「%s」を解釈する', (input, expected) => {
    expect(parsePageRange(input, 10)).toEqual(expected)
  })

  it.each(['abc', '1-', '-3', '1-2-3', '1.5'])('不正な「%s」はエラーにする', (input) => {
    expect(() => parsePageRange(input, 10)).toThrow('正しいページ指定ではありません')
  })
})

describe('extractPages', () => {
  it('指定したページだけを取り出す', async () => {
    const file = await makePdf('a.pdf', 5)
    expect(await pageWidths(await extractPages(file, [2, 5]))).toEqual([102, 105])
  })

  it('範囲外のページは除外する', async () => {
    const file = await makePdf('a.pdf', 2)
    expect(await pageWidths(await extractPages(file, [0, 2, 3]))).toEqual([102])
  })

  it('有効なページがなければエラーにする', async () => {
    const file = await makePdf('a.pdf', 2)
    await expect(extractPages(file, [])).rejects.toThrow('選択されていません')
    await expect(extractPages(file, [9])).rejects.toThrow('有効なページが選択されていません')
  })

  it('壊れたPDFはファイル名付きのエラーにする', async () => {
    await expect(extractPages(makeBrokenPdf('壊れ.pdf'), [1])).rejects.toThrow('「壊れ.pdf」')
  })
})

describe('splitIntoPages', () => {
  it('1ページずつのPDFに分ける', async () => {
    const files = await splitIntoPages(await makePdf('資料.PDF', 3))
    expect(files.map((f) => f.name)).toEqual(['資料_p1.pdf', '資料_p2.pdf', '資料_p3.pdf'])
    const widths = await Promise.all(files.map((f) => pageWidths(f.bytes)))
    expect(widths).toEqual([[101], [102], [103]])
  })
})

describe('splitIntoChunks', () => {
  it('端数は最後のファイルに入る', async () => {
    const files = await splitIntoChunks(await makePdf('a.pdf', 5), 2)
    expect(files.map((f) => f.name)).toEqual(['a_1.pdf', 'a_2.pdf', 'a_3.pdf'])
    const widths = await Promise.all(files.map((f) => pageWidths(f.bytes)))
    expect(widths).toEqual([[101, 102], [103, 104], [105]])
  })

  it('総ページ数より大きい指定なら1ファイルになる', async () => {
    const files = await splitIntoChunks(await makePdf('a.pdf', 2), 10)
    expect(files).toHaveLength(1)
    expect(await pageWidths(files[0].bytes)).toEqual([101, 102])
  })

  it.each([0, -1, 1.5, NaN])('不正なページ数 %s はエラーにする', async (size) => {
    const file = await makePdf('a.pdf', 2)
    await expect(splitIntoChunks(file, size)).rejects.toThrow('1以上の整数')
  })
})
