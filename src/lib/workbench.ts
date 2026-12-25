/** 作業台に並ぶ1ページ。複数のPDFのページが混ざって並ぶ。 */
export type WorkPage = {
  /** 並べ替え・削除に強い安定id */
  id: string
  /** 元PDFの識別子（同じファイルを2回追加した場合も別の値になる） */
  fileId: string
  /** 元PDFでの0始まりページインデックス */
  srcIndex: number
  /** 追加回転角（0 / 90 / 180 / 270）。元の回転に加算される */
  rotation: number
}

/*
 * 以下の操作は元の配列を変更しない。結果が変わらない場合は同じ配列を返すので、
 * 呼び出し側は参照の比較だけで「履歴に積むべきか」を判定できる。
 */

/** 追加したPDFの全ページを、元の順番・回転なしで作る。 */
export function createPages(fileId: string, numPages: number): WorkPage[] {
  return Array.from({ length: numPages }, (_, i) => ({
    id: `${fileId}:${i}`,
    fileId,
    srcIndex: i,
    rotation: 0,
  }))
}

/**
 * 指定ページを、互いの順番を保ったまままとめて移動する。
 *
 * @param gap 挿入先のすき間（移動前の並びで、0 = 先頭、pages.length = 末尾）
 */
export function movePages(
  pages: WorkPage[],
  ids: ReadonlySet<string>,
  gap: number,
): WorkPage[] {
  const isMoving = (p: WorkPage) => ids.has(p.id)
  const isStaying = (p: WorkPage) => !ids.has(p.id)
  const at = Math.min(Math.max(gap, 0), pages.length)
  const next = [
    ...pages.slice(0, at).filter(isStaying),
    ...pages.filter(isMoving),
    ...pages.slice(at).filter(isStaying),
  ]
  return next.every((p, i) => p === pages[i]) ? pages : next
}

/** 指定ページを回転する（度・90の倍数。負の値は左回り）。 */
export function rotatePages(
  pages: WorkPage[],
  ids: ReadonlySet<string>,
  delta: number,
): WorkPage[] {
  if (delta % 360 === 0 || !pages.some((p) => ids.has(p.id))) return pages
  return pages.map((p) =>
    ids.has(p.id) ? { ...p, rotation: (((p.rotation + delta) % 360) + 360) % 360 } : p,
  )
}

/** 指定ページを取り除く。 */
export function removePages(pages: WorkPage[], ids: ReadonlySet<string>): WorkPage[] {
  const next = pages.filter((p) => !ids.has(p.id))
  return next.length === pages.length ? pages : next
}
