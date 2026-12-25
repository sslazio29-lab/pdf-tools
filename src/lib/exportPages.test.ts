import { PDFDocument, PDFName } from 'pdf-lib'
import { describe, expect, it } from 'vitest'
import { exportChunks, exportPages } from './exportPages'
import {
  makeBrokenPdf,
  makePdf,
  makePdfWithOutlineAndForm,
  pageAngles,
  pageWidths,
} from './testHelpers'
import { createPages, rotatePages } from './workbench'

async function setup() {
  const files = new Map([
    ['a', await makePdf('a.pdf', 3, { start: 101 })],
    ['b', await makePdf('b.pdf', 2, { start: 201, rotation: 270 })],
  ])
  const [a1, a2, a3] = createPages('a', 3)
  const [b1, b2] = createPages('b', 2)
  return { files, a1, a2, a3, b1, b2 }
}

describe('exportPages', () => {
  it('複数のPDFのページを、混ざった並び順のまま出力する', async () => {
    const { files, a1, a3, b1, b2 } = await setup()
    const out = await exportPages(files, [b2, a3, b1, a1])
    expect(await pageWidths(out)).toEqual([202, 103, 201, 101])
  })

  it('追加の回転を元の回転に加算する', async () => {
    const { files, a1, a2, b1, b2 } = await setup()
    const pages = rotatePages([a1, b1, a2, b2], new Set([b1.id, a2.id]), 90)
    expect(await pageAngles(await exportPages(files, pages))).toEqual([0, 0, 90, 270])
  })

  it('同じファイルを2回追加しても出力できる', async () => {
    const file = await makePdf('a.pdf', 2)
    const files = new Map([['x', file], ['y', file]])
    const out = await exportPages(files, [...createPages('x', 2), ...createPages('y', 2)])
    expect(await pageWidths(out)).toEqual([101, 102, 101, 102])
  })

  it('使っていないPDFが壊れていても影響しない', async () => {
    const { files, a1 } = await setup()
    files.set('c', makeBrokenPdf('壊れ.pdf'))
    expect(await pageWidths(await exportPages(files, [a1]))).toEqual([101])
  })

  it('不正な入力はエラーにする', async () => {
    const { files, a1 } = await setup()
    files.set('c', makeBrokenPdf('壊れ.pdf'))
    await expect(exportPages(files, [])).rejects.toThrow('出力するページがありません')
    await expect(exportPages(files, createPages('c', 1))).rejects.toThrow('「壊れ.pdf」')
    await expect(exportPages(files, createPages('z', 1))).rejects.toThrow('見つかりません')
    await expect(exportPages(files, [{ ...a1, srcIndex: 3 }])).rejects.toThrow(
      'ページの指定が不正です',
    )
  })

  // 既知の不具合: copyPages はページしか写さない。
  // it.fails は「現状は失敗する」ことを検証する。直ったら通常の it に変えること。
  it.fails('【既知の不具合】しおりを保持する', async () => {
    const files = new Map([['a', await makePdfWithOutlineAndForm('a.pdf')]])
    const doc = await PDFDocument.load(await exportPages(files, createPages('a', 1)))
    expect(doc.catalog.get(PDFName.of('Outlines'))).toBeDefined()
  })

  it.fails('【既知の不具合】入力フォームを保持する', async () => {
    const files = new Map([['a', await makePdfWithOutlineAndForm('a.pdf')]])
    const doc = await PDFDocument.load(await exportPages(files, createPages('a', 1)))
    expect(doc.getForm().getFields()).toHaveLength(1)
  })
})

describe('exportChunks', () => {
  it('並び順のまま区切り、端数は最後に入る', async () => {
    const { files, a1, a2, a3, b1, b2 } = await setup()
    const out = await exportChunks(files, [b1, a1, a2, b2, a3], 2, '資料')
    expect(out.map((f) => f.name)).toEqual(['資料_1.pdf', '資料_2.pdf', '資料_3.pdf'])
    expect(await Promise.all(out.map((f) => pageWidths(f.bytes)))).toEqual([
      [201, 101],
      [102, 202],
      [103],
    ])
  })

  it('総ページ数より大きい指定なら1ファイルになる', async () => {
    const { files, a1, b1 } = await setup()
    const out = await exportChunks(files, [b1, a1], 10, '資料')
    expect(out).toHaveLength(1)
    expect(await pageWidths(out[0].bytes)).toEqual([201, 101])
  })

  it('1ページずつに分ける', async () => {
    const { files, a1, b1 } = await setup()
    const out = await exportChunks(files, [b1, a1], 1, '資料')
    expect(out.map((f) => f.name)).toEqual(['資料_p1.pdf', '資料_p2.pdf'])
  })

  it.each([0, 1.5, NaN])('不正なページ数 %s はエラーにする', async (size) => {
    const { files, a1 } = await setup()
    await expect(exportChunks(files, [a1], size, 'a')).rejects.toThrow('1以上の整数')
  })
})

describe('テスト用PDF', () => {
  it('しおりと入力フォームを実際に持っている', async () => {
    const file = await makePdfWithOutlineAndForm('a.pdf')
    const doc = await PDFDocument.load(await file.arrayBuffer())
    expect(doc.catalog.get(PDFName.of('Outlines'))).toBeDefined()
    expect(doc.getForm().getFields()).toHaveLength(1)
  })
})
