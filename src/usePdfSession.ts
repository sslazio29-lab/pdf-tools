import { useCallback, useEffect, useRef, useState } from 'react'
import { openPdf } from './lib/renderThumbnails'
import {
  createThumbnailSession,
  type ThumbnailSession,
} from './lib/thumbnailSession'

/**
 * 画面で1つのPDFを開いたまま扱うためのフック。
 * 別ファイルを開く・閉じる・タブを離れる、のいずれでも前のPDFを解放する。
 */
export function usePdfSession() {
  const [session, setSession] = useState<ThumbnailSession | null>(null)
  // 現在の「開く」要求。読み込み中に新しい要求や close が来たかの判定に使う
  const current = useRef<{ session?: ThumbnailSession } | null>(null)

  const close = useCallback(() => {
    current.current?.session?.close()
    current.current = null
    setSession(null)
  }, [])

  /** PDFを開く。読み込み中に取り消された場合は null を返す。 */
  const open = useCallback(
    async (file: File): Promise<ThumbnailSession | null> => {
      close()
      const request: { session?: ThumbnailSession } = {}
      current.current = request
      try {
        const renderer = await openPdf(file)
        if (current.current !== request) {
          renderer.close().catch(() => {})
          return null
        }
        request.session = createThumbnailSession(renderer)
        setSession(request.session)
        return request.session
      } catch (e) {
        if (current.current !== request) return null
        throw e
      }
    },
    [close],
  )

  useEffect(() => close, [close])

  return { session, open, close }
}
