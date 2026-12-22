import type { PdfRenderer } from './renderThumbnails'

/** サムネイルの状態。文字列 = 画像URL / undefined = 未描画 / null = 描画に失敗 */
export type Thumb = string | null | undefined

/** サムネイルの描画スケール。サイズ切替（大）でも鮮明さを保てる値。 */
export const THUMB_SCALE = 0.6

/** 拡大プレビューの描画スケール。 */
const PREVIEW_SCALE = 2.0

/** 開いたままの1つのPDFと、そのサムネイル群。 */
export type ThumbnailSession = {
  numPages: number
  /** 1ページ目の原寸（未描画ページの枠の大きさに使う） */
  firstPageSize: { width: number; height: number }
  getThumb: (pageNum: number) => Thumb
  /** 指定ページのサムネイルの変化を購読する。戻り値は購読解除 */
  subscribe: (pageNum: number, listener: () => void) => () => void
  /** 画面内にあるかを伝える。画面内のページを優先して描画する */
  setVisible: (pageNum: number, visible: boolean) => void
  /** 拡大プレビュー用に1ページを高解像度で描画する */
  renderPreview: (pageNum: number) => Promise<Blob>
  /** 残りの描画を止め、PDFと画像を解放する */
  close: () => void
}

/**
 * サムネイルを1ページずつ描画する。順番は「画面内のページ → 残りを先頭から」。
 * ページ番号はすべて元PDFでの1始まり。
 */
export function createThumbnailSession(renderer: PdfRenderer): ThumbnailSession {
  const { numPages } = renderer
  const thumbs = new Map<number, string | null>()
  const visible = new Set<number>()
  const listeners = new Map<number, Set<() => void>>()
  let closed = false
  // 残りを先頭から探すときの開始位置（これより前はすべて描画済み）
  let cursor = 1

  function nextPage(): number | undefined {
    const wanted = [...visible].filter((p) => !thumbs.has(p))
    if (wanted.length > 0) return Math.min(...wanted)
    while (cursor <= numPages && thumbs.has(cursor)) cursor++
    return cursor <= numPages ? cursor : undefined
  }

  async function run() {
    for (let page = nextPage(); page !== undefined; page = nextPage()) {
      let blob: Blob | null = null
      try {
        blob = await renderer.renderPage(page, THUMB_SCALE)
      } catch {
        // 1ページの失敗では止めず、残りのページを続ける
      }
      if (closed) return
      thumbs.set(page, blob && URL.createObjectURL(blob))
      listeners.get(page)?.forEach((notify) => notify())
    }
  }
  void run()

  return {
    numPages,
    firstPageSize: renderer.firstPageSize,
    getThumb: (pageNum) => thumbs.get(pageNum),
    subscribe(pageNum, listener) {
      const set = listeners.get(pageNum) ?? new Set()
      listeners.set(pageNum, set.add(listener))
      return () => set.delete(listener)
    },
    setVisible(pageNum, isVisible) {
      if (isVisible) visible.add(pageNum)
      else visible.delete(pageNum)
    },
    renderPreview: (pageNum) => renderer.renderPage(pageNum, PREVIEW_SCALE),
    close() {
      if (closed) return
      closed = true
      thumbs.forEach((url) => url && URL.revokeObjectURL(url))
      // 描画途中で閉じたときの失敗は、利用者に影響しないため無視する
      renderer.close().catch(() => {})
    },
  }
}
