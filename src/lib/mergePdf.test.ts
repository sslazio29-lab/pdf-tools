import { PDFDocument, PDFName } from 'pdf-lib'
import { describe, expect, it } from 'vitest'
import { mergePdfs } from './mergePdf'
import {
  makeBrokenPdf,
  makePdf,
  makePdfWithOutlineAndForm,
  pageWidths,
} from './testHelpers'

describe('mergePdfs', () => {
  it('渡した順に全ページを結合する', async () => {
    const a = await makePdf('a.pdf', 2, { start: 101 })
    const b = await makePdf('b.pdf', 3, { start: 201 })
    expect(await pageWidths(await mergePdfs([b, a]))).toEqual([201, 202, 203, 101, 102])
  })

  it('同じファイルを2回渡しても結合できる', async () => {
    const a = await makePdf('a.pdf', 2)
    expect(await pageWidths(await mergePdfs([a, a]))).toEqual([101, 102, 101, 102])
  })

  it('空の配列はエラーにする', async () => {
    await expect(mergePdfs([])).rejects.toThrow('結合するPDFが選択されていません')
  })

  it('壊れたPDFはファイル名付きのエラーにする', async () => {
    const files = [await makePdf('a.pdf', 1), makeBrokenPdf('壊れ.pdf')]
    await expect(mergePdfs(files)).rejects.toThrow('「壊れ.pdf」を読み込めませんでした')
  })

  // 既知の不具合: copyPages はページしか写さない。
  // it.fails は「現状は失敗する」ことを検証する。直ったら通常の it に変えること。
  it.fails('【既知の不具合】しおりを保持する', async () => {
    const out = await mergePdfs([await makePdfWithOutlineAndForm('a.pdf')])
    const doc = await PDFDocument.load(out)
    expect(doc.catalog.get(PDFName.of('Outlines'))).toBeDefined()
  })

  it.fails('【既知の不具合】入力フォームを保持する', async () => {
    const out = await mergePdfs([await makePdfWithOutlineAndForm('a.pdf')])
    const doc = await PDFDocument.load(out)
    expect(doc.getForm().getFields()).toHaveLength(1)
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
