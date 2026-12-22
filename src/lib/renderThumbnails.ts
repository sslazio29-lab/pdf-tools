import * as pdfjs from 'pdfjs-dist'
// Vite はこの ?url import を worker ファイルの最終URLに解決する。
// 遅延読込のため、worker は本モジュールが読み込まれて初めて参照される。
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl

/**
 * pdf.js の getDocument に渡す描画リソースの配信URL設定を組み立てる。
 * これらを渡さないと描画が欠ける:
 *  - cMapUrl/standardFontDataUrl: 文字が描画されず空白になる
 *  - wasmUrl: JBIG2/JPEG2000圧縮画像(スキャンPDF等)がデコードできず空白になる
 * BASE_URL を前置することで GitHub Pages のサブパス配信にも対応する。
 */
function documentParams(bytes: ArrayBuffer) {
  const base = import.meta.env.BASE_URL
  return {
    data: new Uint8Array(bytes),
    cMapUrl: `${base}cmaps/`,
    cMapPacked: true,
    standardFontDataUrl: `${base}standard_fonts/`,
    wasmUrl: `${base}wasm/`,
  }
}

/** 開いたままのPDF。使い終わったら必ず close する。 */
export type PdfRenderer = {
  numPages: number
  /** 1ページ目の原寸（スケール1、回転反映後） */
  firstPageSize: { width: number; height: number }
  /** 1ページ（1始まり）を指定スケールで描画し、PNG画像を返す */
  renderPage: (pageNum: number, scale: number) => Promise<Blob>
  close: () => Promise<void>
}

/**
 * PDFを開く。ページごとに開き直さず、同じPDFを使い回して描画できる。
 * すべてブラウザ内で処理し、外部にデータを送信しない。
 */
export async function openPdf(file: File): Promise<PdfRenderer> {
  const bytes = await file.arrayBuffer()
  const loadingTask = pdfjs.getDocument(documentParams(bytes))
  try {
    const pdf = await loadingTask.promise
    const { width, height } = (await pdf.getPage(1)).getViewport({ scale: 1 })
    return {
      numPages: pdf.numPages,
      firstPageSize: { width, height },
      renderPage: (pageNum, scale) => renderPageToPng(pdf, pageNum, scale),
      close: () => loadingTask.destroy(),
    }
  } catch {
    await loadingTask.destroy().catch(() => {})
    throw new Error(
      `「${file.name}」を読み込めませんでした。PDFが破損しているか、暗号化されている可能性があります`,
    )
  }
}

/** 1ページを指定スケールで描画し、PNG画像を返す。 */
async function renderPageToPng(
  pdf: pdfjs.PDFDocumentProxy,
  pageNum: number,
  scale: number,
): Promise<Blob> {
  const page = await pdf.getPage(pageNum)
  const viewport = page.getViewport({ scale })
  const canvas = document.createElement('canvas')
  canvas.width = Math.ceil(viewport.width)
  canvas.height = Math.ceil(viewport.height)
  const ctx = canvas.getContext('2d')
  if (!ctx) {
    throw new Error('ページの描画に失敗しました（canvas未対応）')
  }
  await page.render({ canvas, canvasContext: ctx, viewport }).promise
  page.cleanup()
  // toDataURL と違い、PNG化の間も画面操作を止めない
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob)
      else reject(new Error('画像の生成に失敗しました'))
    }, 'image/png')
  })
}
