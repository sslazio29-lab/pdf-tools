import { PDFDocument, PDFName, PDFString, degrees } from 'pdf-lib'

/**
 * テスト用PDFを作る。ページの識別は幅で行う（1ページ目 = start、以降 +1）。
 * 出力後のPDFから幅を読めば、どのページがどの順で入ったかを判定できる。
 */
export async function makePdf(
  name: string,
  pageCount: number,
  { start = 101, rotation = 0 } = {},
): Promise<File> {
  const doc = await PDFDocument.create()
  for (let i = 0; i < pageCount; i++) {
    doc.addPage([start + i, 500]).setRotation(degrees(rotation))
  }
  return toFile(await doc.save(), name)
}

/** しおり1件と入力欄1件を持つ1ページのPDFを作る。 */
export async function makePdfWithOutlineAndForm(name: string): Promise<File> {
  const doc = await PDFDocument.create()
  const page = doc.addPage([300, 300])
  doc.getForm().createTextField('氏名').addToPage(page, { x: 10, y: 10 })

  const outlines = doc.context.obj({ Type: 'Outlines', Count: 1 })
  const outlinesRef = doc.context.register(outlines)
  const itemRef = doc.context.register(
    doc.context.obj({
      Title: PDFString.of('chapter 1'),
      Parent: outlinesRef,
      Dest: [page.ref, PDFName.of('Fit')],
    }),
  )
  outlines.set(PDFName.of('First'), itemRef)
  outlines.set(PDFName.of('Last'), itemRef)
  doc.catalog.set(PDFName.of('Outlines'), outlinesRef)
  return toFile(await doc.save(), name)
}

/** PDFではない壊れたファイル。 */
export function makeBrokenPdf(name: string): File {
  return new File(['this is not a pdf'], name, { type: 'application/pdf' })
}

export async function pageWidths(bytes: Uint8Array): Promise<number[]> {
  const doc = await PDFDocument.load(bytes)
  return doc.getPages().map((p) => p.getWidth())
}

export async function pageAngles(bytes: Uint8Array): Promise<number[]> {
  const doc = await PDFDocument.load(bytes)
  return doc.getPages().map((p) => p.getRotation().angle)
}

function toFile(bytes: Uint8Array, name: string): File {
  return new File([bytes as BlobPart], name, { type: 'application/pdf' })
}
