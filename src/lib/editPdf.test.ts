import { describe, expect, it } from 'vitest'
import { buildEditedPdf } from './editPdf'
import { makeBrokenPdf, makePdf, pageAngles, pageWidths } from './testHelpers'

describe('buildEditedPdf', () => {
  it('並べ替えと削除を反映する', async () => {
    const file = await makePdf('a.pdf', 4)
    const out = await buildEditedPdf(file, [
      { srcIndex: 3, rotation: 0 },
      { srcIndex: 0, rotation: 0 },
    ])
    expect(await pageWidths(out)).toEqual([104, 101])
  })

  it('対象のページだけを回転する', async () => {
    const file = await makePdf('a.pdf', 3)
    const out = await buildEditedPdf(file, [
      { srcIndex: 0, rotation: 0 },
      { srcIndex: 1, rotation: 90 },
      { srcIndex: 2, rotation: 270 },
    ])
    expect(await pageAngles(out)).toEqual([0, 90, 270])
  })

  it('元の回転に加算し、360度で0に戻す', async () => {
    const file = await makePdf('a.pdf', 3, { rotation: 270 })
    const out = await buildEditedPdf(file, [
      { srcIndex: 0, rotation: 0 },
      { srcIndex: 1, rotation: 90 },
      { srcIndex: 2, rotation: 180 },
    ])
    expect(await pageAngles(out)).toEqual([270, 0, 90])
  })

  it('出力ページがなければエラーにする', async () => {
    const file = await makePdf('a.pdf', 1)
    await expect(buildEditedPdf(file, [])).rejects.toThrow('出力するページがありません')
  })

  it.each([-1, 2])('範囲外のページ %s はエラーにする', async (srcIndex) => {
    const file = await makePdf('a.pdf', 2)
    await expect(buildEditedPdf(file, [{ srcIndex, rotation: 0 }])).rejects.toThrow(
      'ページの指定が不正です',
    )
  })

  it('壊れたPDFはファイル名付きのエラーにする', async () => {
    await expect(
      buildEditedPdf(makeBrokenPdf('壊れ.pdf'), [{ srcIndex: 0, rotation: 0 }]),
    ).rejects.toThrow('「壊れ.pdf」')
  })
})
