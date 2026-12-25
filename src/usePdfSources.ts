import { useCallback, useEffect, useRef, useState } from 'react'
import { openPdf } from './lib/renderThumbnails'
import {
  createThumbnailSession,
  type ThumbnailSession,
} from './lib/thumbnailSession'

/** 作業台で開いている1つのPDF。 */
export type PdfSource = {
  /** 同じファイルを2回追加しても別の値になる識別子 */
  id: string
  file: File
  session: ThumbnailSession
}

export type AddResult = {
  added: PdfSource[]
  /** 開けなかったファイルのエラー文 */
  errors: string[]
}

/**
 * 画面で複数のPDFを開いたまま扱うためのフック。
 * 「元に戻す」で復活できるよう、ページが全部消されたPDFも clear まで開いておく。
 */
export function usePdfSources() {
  const [sources, setSources] = useState<ReadonlyMap<string, PdfSource>>(new Map())
  // 開いているPDF。clear のたびに新しい配列へ替え、読み込み中の追加が取り消されたかの判定にも使う
  const opened = useRef<PdfSource[]>([])

  const clear = useCallback(() => {
    opened.current.forEach((s) => s.session.close())
    opened.current = []
    setSources(new Map())
  }, [])

  /** PDFを順に開く。読み込み中に clear された場合は null を返す。 */
  const add = useCallback(async (files: File[]): Promise<AddResult | null> => {
    const list = opened.current
    const result: AddResult = { added: [], errors: [] }
    for (const file of files) {
      try {
        const renderer = await openPdf(file)
        if (opened.current !== list) {
          renderer.close().catch(() => {})
          return null
        }
        const source = {
          id: crypto.randomUUID(),
          file,
          session: createThumbnailSession(renderer),
        }
        list.push(source)
        result.added.push(source)
      } catch (e) {
        if (opened.current !== list) return null
        result.errors.push(
          e instanceof Error ? e.message : `「${file.name}」の読み込みに失敗しました`,
        )
      }
    }
    setSources((prev) => new Map([...prev, ...result.added.map((s) => [s.id, s] as const)]))
    return result
  }, [])

  useEffect(() => clear, [clear])

  return { sources, add, clear }
}
