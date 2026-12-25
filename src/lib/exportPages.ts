import { PDFDocument, degrees } from 'pdf-lib'
import type { SplitFile } from './splitPdf'
import type { WorkPage } from './workbench'

/** 元PDFの識別子（WorkPage.fileId）からファイルを引く表。 */
export type SourceFiles = ReadonlyMap<string, File>

/**
 * 作業台のページを、並び順と回転を反映した1つのPDFにする。
 * すべてブラウザ内で処理し、外部にデータを送信しない。
 */
export async function exportPages(
  files: SourceFiles,
  pages: WorkPage[],
): Promise<Uint8Array> {
  if (pages.length === 0) {
    throw new Error('出力するページがありません')
  }
  return buildPdf(await loadSources(files, pages), pages)
}

/**
 * 作業台のページを、並び順のまま size ページごとの複数のPDFに分ける。
 *
 * @param size 1ファイルあたりのページ数（1以上）
 * @param base 出力ファイル名の先頭（`base_1.pdf` …。1ページずつなら `base_p1.pdf` …）
 */
export async function exportChunks(
  files: SourceFiles,
  pages: WorkPage[],
  size: number,
  base: string,
): Promise<SplitFile[]> {
  if (!Number.isInteger(size) || size < 1) {
    throw new Error('1ファイルあたりのページ数は1以上の整数で指定してください')
  }
  if (pages.length === 0) {
    throw new Error('出力するページがありません')
  }
  const sources = await loadSources(files, pages)
  const prefix = size === 1 ? `${base}_p` : `${base}_`
  const result: SplitFile[] = []
  for (let start = 0; start < pages.length; start += size) {
    result.push({
      name: `${prefix}${result.length + 1}.pdf`,
      bytes: await buildPdf(sources, pages.slice(start, start + size)),
    })
  }
  return result
}

type Sources = Map<string, PDFDocument>

/** 使われているPDFだけを1回ずつ読み込む（失敗時はファイル名付きエラー）。 */
async function loadSources(files: SourceFiles, pages: WorkPage[]): Promise<Sources> {
  const sources: Sources = new Map()
  for (const { fileId, srcIndex } of pages) {
    let src = sources.get(fileId)
    if (!src) {
      const file = files.get(fileId)
      if (!file) throw new Error('元のPDFが見つかりません')
      const bytes = await file.arrayBuffer()
      try {
        src = await PDFDocument.load(bytes)
      } catch {
        throw new Error(
          `「${file.name}」を読み込めませんでした。PDFが破損しているか、暗号化されている可能性があります`,
        )
      }
      sources.set(fileId, src)
    }
    if (srcIndex < 0 || srcIndex >= src.getPageCount()) {
      throw new Error('ページの指定が不正です')
    }
  }
  return sources
}

async function buildPdf(sources: Sources, pages: WorkPage[]): Promise<Uint8Array> {
  const out = await PDFDocument.create()
  // 同じPDFのページは1回の copyPages でまとめて写す。
  // 分けて写すと、共有しているフォントや画像がページごとに重複して肥大化する。
  const copied = new Map<WorkPage, Awaited<ReturnType<PDFDocument['copyPages']>>[number]>()
  for (const [fileId, src] of sources) {
    const own = pages.filter((p) => p.fileId === fileId)
    const results = await out.copyPages(
      src,
      own.map((p) => p.srcIndex),
    )
    own.forEach((p, i) => copied.set(p, results[i]))
  }
  for (const p of pages) {
    const page = copied.get(p)!
    if (p.rotation !== 0) {
      page.setRotation(degrees((page.getRotation().angle + p.rotation) % 360))
    }
    out.addPage(page)
  }
  return out.save()
}
