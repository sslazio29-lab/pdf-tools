import { useSortable } from '@dnd-kit/sortable'
import PageThumb from './PageThumb'
import type { WorkPage } from './lib/workbench'
import type { PdfSource } from './usePdfSources'

type Props = {
  page: WorkPage
  source: PdfSource
  /** 一覧での0始まりの位置 */
  index: number
  isLast: boolean
  isSelected: boolean
  /** いまドラッグで動かしているページか（まとめて動かす他のページも含む） */
  isMoving: boolean
  /** 元のファイル名を表示するか */
  showOrigin: boolean
  onToggle: () => void
  onPreview: () => void
  onMove: (gap: number) => void
  onRotate: () => void
  onRemove: () => void
}

/**
 * 作業台の1ページ分のカード。サムネイルを押したまま動かすとドラッグになる。
 * ドラッグ中は他のカードを動かさず、入る位置を線で示す。
 */
function WorkbenchCard({
  page,
  source,
  index,
  isLast,
  isSelected,
  isMoving,
  showOrigin,
  onToggle,
  onPreview,
  onMove,
  onRotate,
  onRemove,
}: Props) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    activeIndex,
    isOver,
  } = useSortable({ id: page.id })

  const origin = `${source.file.name} の${page.srcIndex + 1}ページ目`
  const num = index + 1
  let className = 'page-card'
  if (isSelected) className += ' selected'
  if (isMoving) className += ' moving'
  if (isOver && activeIndex !== index) {
    className += activeIndex < index ? ' drop-after' : ' drop-before'
  }

  return (
    <div ref={setNodeRef} className={className}>
      {/* キーボードでの開始は、下の「移動」ボタンにフォーカスがあるときだけ有効になる */}
      <div className="page-thumb draggable" {...listeners}>
        <button
          type="button"
          className="page-select"
          aria-pressed={isSelected}
          aria-label={`${num}ページ目を選択（${origin}）`}
          title={origin}
          onClick={onToggle}
        >
          <PageThumb
            session={source.session}
            pageNum={page.srcIndex + 1}
            alt={origin}
            rotation={page.rotation}
          />
        </button>
        <span className="thumb-num">{num}</span>
        <button
          {...attributes}
          ref={setActivatorNodeRef}
          type="button"
          className="page-handle"
          title="ドラッグで移動（キーボード: Enterで持ち上げ、矢印で移動）"
          aria-label={`${num}ページ目を移動`}
          aria-roledescription="並べ替え可能"
        >
          ⠿
        </button>
        <button
          type="button"
          className="thumb-zoom"
          title="拡大プレビュー"
          aria-label={`${num}ページ目を拡大`}
          onClick={onPreview}
        >
          🔍
        </button>
      </div>
      {showOrigin && (
        <span className="page-origin" title={origin}>
          {source.file.name}
        </span>
      )}
      <div className="page-ops">
        <button
          type="button"
          title="左へ移動"
          aria-label={`${num}ページ目を左へ移動`}
          onClick={() => onMove(index - 1)}
          disabled={index === 0}
        >
          ←
        </button>
        <button
          type="button"
          title="90°回転"
          aria-label={`${num}ページ目を90度回転`}
          onClick={onRotate}
        >
          ⟳
        </button>
        <button
          type="button"
          title="削除"
          aria-label={`${num}ページ目を削除`}
          onClick={onRemove}
        >
          🗑
        </button>
        <button
          type="button"
          title="右へ移動"
          aria-label={`${num}ページ目を右へ移動`}
          onClick={() => onMove(index + 2)}
          disabled={isLast}
        >
          →
        </button>
      </div>
    </div>
  )
}

export default WorkbenchCard
