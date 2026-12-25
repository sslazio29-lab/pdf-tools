import { useState } from 'react'
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  closestCenter,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
} from '@dnd-kit/core'
import { SortableContext, sortableKeyboardCoordinates } from '@dnd-kit/sortable'
import PageThumb from './PageThumb'
import type { ThumbSize } from './SizeToggle'
import WorkbenchCard from './WorkbenchCard'
import { movePages, removePages, rotatePages, type WorkPage } from './lib/workbench'
import type { PdfSource } from './usePdfSources'

type Props = {
  pages: WorkPage[]
  sources: ReadonlyMap<string, PdfSource>
  /** 選択中のページ（pages に存在するものだけ） */
  selectedIds: ReadonlySet<string>
  thumbSize: ThumbSize
  onToggle: (id: string) => void
  onPreview: (index: number) => void
  onEdit: (change: (pages: WorkPage[]) => WorkPage[]) => void
  onDraggingChange: (isDragging: boolean) => void
}

/** 作業台のページ一覧。ドラッグ（マウス・タッチ・キーボード）で並べ替えられる。 */
function WorkbenchGrid({
  pages,
  sources,
  selectedIds,
  thumbSize,
  onToggle,
  onPreview,
  onEdit,
  onDraggingChange,
}: Props) {
  const [activeId, setActiveId] = useState<string | null>(null)
  const sensors = useSensors(
    // 少し動かすまではクリック（選択）として扱う
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    // 長押しで開始する。すぐ指を動かした場合は通常のスクロールになる
    useSensor(TouchSensor, { activationConstraint: { delay: 250, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  /** 選択中のページをつかんだら選択全部を、それ以外ならそのページだけを動かす。 */
  function movingIds(id: string): ReadonlySet<string> {
    return selectedIds.has(id) ? selectedIds : new Set([id])
  }

  function finish() {
    setActiveId(null)
    onDraggingChange(false)
  }

  function handleDragEnd({ active, over }: DragEndEvent) {
    finish()
    if (!over || over.id === active.id) return
    const ids = movingIds(String(active.id))
    onEdit((list) => {
      const from = list.findIndex((p) => p.id === active.id)
      const to = list.findIndex((p) => p.id === over.id)
      if (from < 0 || to < 0) return list
      // 後ろへ動かすときは相手の後ろ、前へ動かすときは相手の前に入れる
      return movePages(list, ids, from < to ? to + 1 : to)
    })
  }

  const position = (id: string | number) => pages.findIndex((p) => p.id === id) + 1
  const announcements: Announcements = {
    onDragStart: ({ active }) => `${position(active.id)}ページ目を持ち上げました`,
    onDragOver: ({ over }) => (over ? `${position(over.id)}番目の位置です` : undefined),
    onDragEnd: ({ over }) =>
      over ? `${position(over.id)}番目の位置に置きました` : '元の位置に戻しました',
    onDragCancel: () => '移動を取り消しました',
  }

  const active = pages.find((p) => p.id === activeId)
  const activeSource = active && sources.get(active.fileId)
  const moving = active ? movingIds(active.id) : null

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      accessibility={{
        announcements,
        screenReaderInstructions: {
          draggable:
            'Enterキーかスペースキーで持ち上げ、矢印キーで移動し、もう一度押すと置きます。Escキーで取り消します。',
        },
      }}
      onDragStart={({ active }) => {
        setActiveId(String(active.id))
        onDraggingChange(true)
      }}
      onDragEnd={handleDragEnd}
      onDragCancel={finish}
    >
      <SortableContext items={pages} strategy={() => null}>
        <div className={`thumb-grid size-${thumbSize}`}>
          {pages.map((p, i) => {
            const source = sources.get(p.fileId)
            if (!source) return null
            const only = new Set([p.id])
            return (
              <WorkbenchCard
                key={p.id}
                page={p}
                source={source}
                index={i}
                isLast={i === pages.length - 1}
                isSelected={selectedIds.has(p.id)}
                isMoving={moving?.has(p.id) ?? false}
                showOrigin={sources.size > 1}
                onToggle={() => onToggle(p.id)}
                onPreview={() => onPreview(i)}
                onMove={(gap) => onEdit((list) => movePages(list, only, gap))}
                onRotate={() => onEdit((list) => rotatePages(list, only, 90))}
                onRemove={() => onEdit((list) => removePages(list, only))}
              />
            )
          })}
        </div>
      </SortableContext>

      <DragOverlay dropAnimation={null}>
        {active && activeSource && moving && (
          <div className="page-card drag-overlay">
            <div className="page-thumb">
              <PageThumb
                session={activeSource.session}
                pageNum={active.srcIndex + 1}
                alt=""
                rotation={active.rotation}
              />
            </div>
            {moving.size > 1 && <span className="drag-count">{moving.size}ページ</span>}
          </div>
        )}
      </DragOverlay>
    </DndContext>
  )
}

export default WorkbenchGrid
