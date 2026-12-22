import { useCallback, useEffect, useRef, useSyncExternalStore } from 'react'
import { THUMB_SCALE, type ThumbnailSession } from './lib/thumbnailSession'

type Props = {
  session: ThumbnailSession
  /** 元PDFでの1始まりページ番号 */
  pageNum: number
  alt: string
  /** 追加回転角（度・90の倍数） */
  rotation?: number
}

/**
 * 1ページ分のサムネイル。描画が済むまでは同じ大きさの枠を表示し、
 * 画面内に入ったら優先して描画してもらう。
 */
function PageThumb({ session, pageNum, alt, rotation = 0 }: Props) {
  const thumb = useSyncExternalStore(
    useCallback((cb) => session.subscribe(pageNum, cb), [session, pageNum]),
    () => session.getThumb(pageNum),
  )
  const frameRef = useRef<HTMLSpanElement>(null)
  const isPending = thumb === undefined

  useEffect(() => {
    const el = frameRef.current
    if (!isPending || !el) return
    const observer = new IntersectionObserver((entries) => {
      session.setVisible(pageNum, entries[entries.length - 1].isIntersecting)
    })
    observer.observe(el)
    return () => {
      observer.disconnect()
      session.setVisible(pageNum, false)
    }
  }, [session, pageNum, isPending])

  const transform = `rotate(${rotation}deg)`
  if (thumb) {
    return <img src={thumb} alt={alt} loading="lazy" style={{ transform }} />
  }

  const { width, height } = session.firstPageSize
  return (
    <span
      ref={frameRef}
      className="thumb-frame"
      role="img"
      aria-label={isPending ? `${alt}（読み込み中）` : `${alt}（表示できません）`}
      style={{
        aspectRatio: `${width} / ${height}`,
        maxWidth: Math.ceil(width * THUMB_SCALE),
        transform,
      }}
    >
      {!isPending && '表示できません'}
    </span>
  )
}

export default PageThumb
