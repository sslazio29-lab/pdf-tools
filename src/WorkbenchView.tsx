import { useEffect, useRef, useState } from 'react'
import { exportChunks, exportPages } from './lib/exportPages'
import { createHistory, pushHistory, redo, undo } from './lib/history'
import { downloadPdf } from './lib/mergePdf'
import { parsePageRange } from './lib/splitPdf'
import {
  createPages,
  movePages,
  removePages,
  rotatePages,
  type WorkPage,
} from './lib/workbench'
import { downloadZip } from './lib/zip'
import Lightbox from './Lightbox'
import PageThumb from './PageThumb'
import SizeToggle, { type ThumbSize } from './SizeToggle'
import { usePdfSources } from './usePdfSources'

/** 保存方法: 全体を1ファイル / 選択ページだけ / 1ページずつ / Nページごと */
type SaveMode = 'all' | 'selected' | 'pages' | 'chunks'

const SAVE_MODES: { value: SaveMode; label: string }[] = [
  { value: 'all', label: '全体を1ファイルに' },
  { value: 'selected', label: '選択ページだけ' },
  { value: 'pages', label: '1ページずつ' },
  { value: 'chunks', label: 'Nページごと' },
]

function isPdf(file: File): boolean {
  return file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')
}

/** 結合・分割・抽出・ページ編集をまとめて行う作業台。 */
function WorkbenchView() {
  const { sources, add, clear } = usePdfSources()
  const [history, setHistory] = useState(() => createHistory<WorkPage[]>([]))
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set())
  const [rangeInput, setRangeInput] = useState('')
  const [saveMode, setSaveMode] = useState<SaveMode>('all')
  const [chunkSize, setChunkSize] = useState('5')
  const [thumbSize, setThumbSize] = useState<ThumbSize>('md')
  const [previewIndex, setPreviewIndex] = useState<number | null>(null)
  const [loadingCount, setLoadingCount] = useState(0)
  const [isWorking, setIsWorking] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const pages = history.present
  // 元に戻す・やり直すで消えたページが選択に残っていても、無いものとして扱う
  const selectedPages = pages.filter((p) => selected.has(p.id))
  const isPreviewing = previewIndex !== null && previewIndex < pages.length

  /** ページの並びを変える操作は必ずここを通し、履歴に積む。 */
  function edit(change: (pages: WorkPage[]) => WorkPage[]) {
    setHistory((h) => pushHistory(h, change(h.present)))
  }

  async function addFiles(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return
    const files = Array.from(fileList)
    const pdfs = files.filter(isPdf)
    const errors = files
      .filter((f) => !isPdf(f))
      .map((f) => `「${f.name}」はPDFではないため追加しませんでした`)
    setError(null)
    setLoadingCount((n) => n + 1)
    const result = await add(pdfs)
    setLoadingCount((n) => n - 1)
    // null は読み込み中に「すべてクリア」された場合
    if (!result) return
    edit((prev) => [
      ...prev,
      ...result.added.flatMap((s) => createPages(s.id, s.session.numPages)),
    ])
    const messages = [...errors, ...result.errors]
    if (messages.length > 0) setError(messages.join('\n'))
  }

  function clearAll() {
    clear()
    setHistory(createHistory<WorkPage[]>([]))
    setSelected(new Set())
    setRangeInput('')
    setPreviewIndex(null)
    setError(null)
  }

  function toggle(id: string) {
    setSelected((prev) => {
      const next = new Set(prev)
      if (!next.delete(id)) next.add(id)
      return next
    })
  }

  function applyRange() {
    setError(null)
    try {
      const nums = parsePageRange(rangeInput, pages.length)
      if (nums.length === 0) {
        setError('有効なページがありません')
        return
      }
      setSelected(new Set(nums.map((n) => pages[n - 1].id)))
    } catch (e) {
      setError(e instanceof Error ? e.message : 'ページ指定が不正です')
    }
  }

  // Ctrl+Z / Ctrl+Y / Ctrl+Shift+Z（Mac は ⌘）
  useEffect(() => {
    if (isPreviewing) return
    function onKey(e: KeyboardEvent) {
      if (!(e.ctrlKey || e.metaKey) || e.altKey) return
      // 入力欄では文字入力の取り消しを優先する
      if (e.target instanceof HTMLInputElement) return
      const key = e.key.toLowerCase()
      const isRedo = key === 'y' || (key === 'z' && e.shiftKey)
      if (!isRedo && key !== 'z') return
      e.preventDefault()
      setHistory(isRedo ? redo : undo)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isPreviewing])

  async function handleSave() {
    setError(null)
    setIsWorking(true)
    try {
      const target = saveMode === 'selected' ? selectedPages : pages
      const files = new Map([...sources].map(([id, s]) => [id, s.file]))
      // 1つのPDFだけなら元の名前を、複数を混ぜたなら merged を使う
      const used = new Set(target.map((p) => p.fileId))
      const isMerged = used.size > 1
      const base = isMerged
        ? 'merged'
        : (files.get([...used][0])?.name.replace(/\.pdf$/i, '') ?? 'output')
      if (saveMode === 'all') {
        downloadPdf(
          await exportPages(files, target),
          isMerged ? 'merged.pdf' : `${base}_edited.pdf`,
        )
      } else if (saveMode === 'selected') {
        downloadPdf(await exportPages(files, target), `${base}_extracted.pdf`)
      } else if (saveMode === 'pages') {
        await downloadZip(await exportChunks(files, target, 1, base), `${base}_pages.zip`)
      } else {
        const parts = await exportChunks(files, target, Number(chunkSize), base)
        await downloadZip(parts, `${base}_split.zip`)
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : '処理中にエラーが発生しました')
    } finally {
      setIsWorking(false)
    }
  }

  const chunkNum = Number(chunkSize)
  const chunkValid = Number.isInteger(chunkNum) && chunkNum >= 1
  const saveDisabled =
    isWorking ||
    pages.length === 0 ||
    (saveMode === 'selected' && selectedPages.length === 0) ||
    (saveMode === 'chunks' && !chunkValid)

  function saveLabel(): string {
    if (isWorking) return '処理中…'
    switch (saveMode) {
      case 'all':
        return `${pages.length}ページを1つのPDFで保存`
      case 'selected':
        return selectedPages.length === 0
          ? 'ページを選択してください'
          : `選択した${selectedPages.length}ページを保存`
      case 'pages':
        return `${pages.length}ページをバラバラにしてZIP保存`
      case 'chunks':
        return chunkValid
          ? `${chunkNum}ページごとに分けてZIP保存`
          : 'ページ数を正しく入力してください'
    }
  }

  const selectedIds = new Set(selectedPages.map((p) => p.id))
  const noSelection = selectedPages.length === 0

  return (
    <>
      <p className="subtitle">
        PDFの結合・分割・抽出・ページ編集をまとめて行います。ファイルはブラウザ内で処理され、外部に送信されません。
      </p>

      <div
        className={`dropzone${isDragging ? ' dragging' : ''}${sources.size > 0 ? ' compact' : ''}`}
        onDragOver={(e) => {
          e.preventDefault()
          setIsDragging(true)
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault()
          setIsDragging(false)
          addFiles(e.dataTransfer.files)
        }}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            inputRef.current?.click()
          }
        }}
      >
        <p>{sources.size > 0 ? 'PDFを追加' : 'ここにPDFをドラッグ&ドロップ'}</p>
        <p className="muted">
          {sources.size > 0
            ? 'ドラッグ&ドロップ、またはクリックして選択'
            : 'またはクリックして選択（複数可）'}
        </p>
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf"
          multiple
          hidden
          onChange={(e) => {
            addFiles(e.target.files)
            e.target.value = ''
          }}
        />
      </div>

      {loadingCount > 0 && <p className="muted">PDFを読み込み中…</p>}
      {error && (
        <p className="error multiline" role="alert">
          {error}
        </p>
      )}

      {sources.size > 0 && (
        <>
          <div className="wb-bar" role="toolbar" aria-label="ページ操作">
            <button
              type="button"
              title="元に戻す（Ctrl+Z）"
              onClick={() => setHistory(undo)}
              disabled={history.past.length === 0}
            >
              ↶ 元に戻す
            </button>
            <button
              type="button"
              title="やり直す（Ctrl+Y）"
              onClick={() => setHistory(redo)}
              disabled={history.future.length === 0}
            >
              ↷ やり直す
            </button>
            <span className="wb-count muted" aria-live="polite">
              {noSelection
                ? `全${pages.length}ページ`
                : `${selectedPages.length} / ${pages.length} ページ選択中`}
            </span>
            <button
              type="button"
              onClick={() => edit((p) => movePages(p, selectedIds, 0))}
              disabled={noSelection}
            >
              先頭へ
            </button>
            <button
              type="button"
              onClick={() => edit((p) => movePages(p, selectedIds, p.length))}
              disabled={noSelection}
            >
              末尾へ
            </button>
            <button
              type="button"
              onClick={() => edit((p) => rotatePages(p, selectedIds, -90))}
              disabled={noSelection}
            >
              ⟲ 左回転
            </button>
            <button
              type="button"
              onClick={() => edit((p) => rotatePages(p, selectedIds, 90))}
              disabled={noSelection}
            >
              ⟳ 右回転
            </button>
            <button
              type="button"
              className="danger"
              onClick={() => {
                edit((p) => removePages(p, selectedIds))
                setSelected(new Set())
              }}
              disabled={noSelection}
            >
              削除
            </button>
          </div>

          <div className="range-row">
            <input
              type="text"
              className="range-input"
              placeholder="範囲指定（例: 1-3,5）"
              aria-label="選択するページの範囲"
              value={rangeInput}
              onChange={(e) => setRangeInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') applyRange()
              }}
            />
            <button type="button" onClick={applyRange}>
              範囲を選択
            </button>
            <button
              type="button"
              onClick={() => setSelected(new Set(pages.map((p) => p.id)))}
            >
              全選択
            </button>
            <button type="button" onClick={() => setSelected(new Set())}>
              選択解除
            </button>
          </div>

          <SizeToggle value={thumbSize} onChange={setThumbSize} />

          {pages.length === 0 ? (
            <p className="muted">
              ページがありません。「元に戻す」で直前の状態に戻せます。
            </p>
          ) : (
            <div className={`thumb-grid size-${thumbSize}`}>
              {pages.map((p, i) => {
                const source = sources.get(p.fileId)
                if (!source) return null
                const isSelected = selected.has(p.id)
                const only = new Set([p.id])
                const origin = `${source.file.name} の${p.srcIndex + 1}ページ目`
                return (
                  <div key={p.id} className={`page-card${isSelected ? ' selected' : ''}`}>
                    <div className="page-thumb">
                      <button
                        type="button"
                        className="page-select"
                        aria-pressed={isSelected}
                        aria-label={`${i + 1}ページ目を選択（${origin}）`}
                        title={origin}
                        onClick={() => toggle(p.id)}
                      >
                        <PageThumb
                          session={source.session}
                          pageNum={p.srcIndex + 1}
                          alt={origin}
                          rotation={p.rotation}
                        />
                      </button>
                      <span className="thumb-num">{i + 1}</span>
                      <button
                        type="button"
                        className="thumb-zoom"
                        title="拡大プレビュー"
                        aria-label={`${i + 1}ページ目を拡大`}
                        onClick={() => setPreviewIndex(i)}
                      >
                        🔍
                      </button>
                    </div>
                    {sources.size > 1 && (
                      <span className="page-origin" title={origin}>
                        {source.file.name}
                      </span>
                    )}
                    <div className="page-ops">
                      <button
                        type="button"
                        title="左へ移動"
                        aria-label={`${i + 1}ページ目を左へ移動`}
                        onClick={() => edit((list) => movePages(list, only, i - 1))}
                        disabled={i === 0}
                      >
                        ←
                      </button>
                      <button
                        type="button"
                        title="90°回転"
                        aria-label={`${i + 1}ページ目を90度回転`}
                        onClick={() => edit((list) => rotatePages(list, only, 90))}
                      >
                        ⟳
                      </button>
                      <button
                        type="button"
                        title="削除"
                        aria-label={`${i + 1}ページ目を削除`}
                        onClick={() => edit((list) => removePages(list, only))}
                      >
                        🗑
                      </button>
                      <button
                        type="button"
                        title="右へ移動"
                        aria-label={`${i + 1}ページ目を右へ移動`}
                        onClick={() => edit((list) => movePages(list, only, i + 2))}
                        disabled={i === pages.length - 1}
                      >
                        →
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          <div className="mode-row" role="radiogroup" aria-label="保存方法">
            {SAVE_MODES.map((m) => (
              <button
                key={m.value}
                type="button"
                role="radio"
                aria-checked={saveMode === m.value}
                className={`mode-btn${saveMode === m.value ? ' active' : ''}`}
                onClick={() => setSaveMode(m.value)}
              >
                {m.label}
              </button>
            ))}
          </div>

          {saveMode === 'chunks' && (
            <div className="range-row">
              <label className="chunk-label">
                1ファイルあたり
                <input
                  type="number"
                  min={1}
                  className="chunk-input"
                  value={chunkSize}
                  onChange={(e) => setChunkSize(e.target.value)}
                />
                ページ
              </label>
            </div>
          )}

          <div className="toolbar">
            <button type="button" className="ghost" onClick={clearAll}>
              すべてクリア
            </button>
            <button
              type="button"
              className="primary"
              onClick={handleSave}
              disabled={saveDisabled}
            >
              {saveLabel()}
            </button>
          </div>
        </>
      )}

      {isPreviewing && (
        <Lightbox
          pages={pages.flatMap((p, i) => {
            const source = sources.get(p.fileId)
            return source
              ? [
                  {
                    session: source.session,
                    pageNum: i + 1,
                    srcPageNum: p.srcIndex + 1,
                    rotation: p.rotation,
                  },
                ]
              : []
          })}
          index={previewIndex}
          onIndexChange={setPreviewIndex}
          onClose={() => setPreviewIndex(null)}
        />
      )}
    </>
  )
}

export default WorkbenchView
