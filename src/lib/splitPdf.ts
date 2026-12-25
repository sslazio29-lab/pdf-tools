/** 分割結果の1ファイル分。ZIP化やダウンロードに使う。 */
export type SplitFile = {
  name: string
  bytes: Uint8Array
}

/**
 * 「1-3,5,8-10」のような範囲指定文字列を1始まりのページ番号配列に変換する。
 * 重複は除去し、昇順に並べ替える。範囲外チェックは呼び出し側で行う想定。
 *
 * @param input 範囲指定文字列
 * @param total 総ページ数（上限チェック用）
 */
export function parsePageRange(input: string, total: number): number[] {
  const result = new Set<number>()
  const parts = input.split(',')

  for (const raw of parts) {
    const part = raw.trim()
    if (part === '') continue

    const range = part.match(/^(\d+)\s*-\s*(\d+)$/)
    if (range) {
      const start = Number(range[1])
      const end = Number(range[2])
      const lo = Math.min(start, end)
      const hi = Math.max(start, end)
      for (let n = lo; n <= hi; n++) {
        if (n >= 1 && n <= total) result.add(n)
      }
      continue
    }

    const single = part.match(/^\d+$/)
    if (single) {
      const n = Number(part)
      if (n >= 1 && n <= total) result.add(n)
      continue
    }

    throw new Error(`「${part}」は正しいページ指定ではありません（例: 1-3,5）`)
  }

  return [...result].sort((a, b) => a - b)
}
