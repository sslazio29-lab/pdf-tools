import { afterEach, describe, expect, it, vi } from 'vitest'
import { createThumbnailSession } from './thumbnailSession'

/** 描画の完了・失敗を1ページずつ手動で進められる偽のレンダラー。 */
function fakeRenderer(numPages: number) {
  const started: number[] = []
  let settle: { resolve: (b: Blob) => void; reject: (e: Error) => void }
  const close = vi.fn(async () => {})
  return {
    started,
    close,
    renderer: {
      numPages,
      firstPageSize: { width: 100, height: 200 },
      renderPage: (page: number) => {
        started.push(page)
        return new Promise<Blob>((resolve, reject) => {
          settle = { resolve, reject }
        })
      },
      close,
    },
    async finish() {
      settle.resolve(new Blob(['x']))
      await new Promise((r) => setTimeout(r))
    },
    async fail() {
      settle.reject(new Error('描画失敗'))
      await new Promise((r) => setTimeout(r))
    },
  }
}

afterEach(() => vi.restoreAllMocks())

describe('createThumbnailSession', () => {
  it('指定がなければ先頭から1ページずつ、全ページを1回だけ描画する', async () => {
    const f = fakeRenderer(3)
    createThumbnailSession(f.renderer)
    expect(f.started).toEqual([1])
    for (let i = 0; i < 3; i++) await f.finish()
    expect(f.started).toEqual([1, 2, 3])
  })

  it('画面内のページを先に描画し、その後に残りを描画する', async () => {
    const f = fakeRenderer(6)
    const s = createThumbnailSession(f.renderer)
    s.setVisible(5, true)
    s.setVisible(4, true)
    for (let i = 0; i < 6; i++) await f.finish()
    expect(f.started).toEqual([1, 4, 5, 2, 3, 6])
  })

  it('画面外に出たページは優先しない', async () => {
    const f = fakeRenderer(5)
    const s = createThumbnailSession(f.renderer)
    s.setVisible(4, true)
    s.setVisible(4, false)
    s.setVisible(5, true)
    await f.finish()
    expect(f.started).toEqual([1, 5])
  })

  it('描画できたページの購読者だけに知らせる', async () => {
    const f = fakeRenderer(2)
    const s = createThumbnailSession(f.renderer)
    const first = vi.fn()
    const second = vi.fn()
    s.subscribe(1, first)
    s.subscribe(2, second)
    expect(s.getThumb(1)).toBeUndefined()
    await f.finish()
    expect(s.getThumb(1)).toMatch(/^blob:/)
    expect(first).toHaveBeenCalledTimes(1)
    expect(second).not.toHaveBeenCalled()
  })

  it('1ページの描画に失敗しても残りを続ける', async () => {
    const f = fakeRenderer(2)
    const s = createThumbnailSession(f.renderer)
    await f.fail()
    await f.finish()
    expect(s.getThumb(1)).toBeNull()
    expect(s.getThumb(2)).toMatch(/^blob:/)
  })

  it('閉じると残りの描画を止め、PDFと画像を解放する', async () => {
    const revoke = vi.spyOn(URL, 'revokeObjectURL')
    const f = fakeRenderer(5)
    const s = createThumbnailSession(f.renderer)
    await f.finish()
    const url = s.getThumb(1)
    s.close()
    s.close()
    await f.finish()
    expect(f.started).toEqual([1, 2])
    expect(s.getThumb(2)).toBeUndefined()
    expect(revoke.mock.calls).toEqual([[url]])
    expect(f.close).toHaveBeenCalledTimes(1)
  })
})
