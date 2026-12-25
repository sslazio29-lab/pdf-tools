# タスク一覧（TASKS）

> 形式: `- [ ] 未完了` / `- [x] 完了`。Claudeが追加・更新してよい。

## マイルストーン0: プロジェクト統治の整備
- [x] CLAUDE.md（不変ルール）作成
- [x] docs/SPEC.md 初版作成
- [x] docs/TASKS.md 作成
- [x] docs/PROGRESS.md 作成

## マイルストーン1: 環境セットアップ
- [x] Vite + React + TypeScript の最小プロジェクト作成
- [x] pdf-lib / pdf.js 導入
- [x] プロダクションビルドの成功確認
- [x] ローカル開発サーバーの起動確認（`npm run dev`）
- [x] GitHub Pages デプロイ設定（base path + Actions ワークフロー）※ユーザーがSettings→PagesでSource=GitHub Actionsを設定すれば公開

## マイルストーン2: 結合機能
- [x] PDFファイルの選択（ドラッグ&ドロップ + クリック選択）
- [x] 並び順の指定UI（上へ/下へ・削除ボタン）
- [x] 結合処理（pdf-lib、`src/lib/mergePdf.ts`）
- [x] 結合結果のダウンロード
- [x] 動作確認（ブラウザでの結合手動テスト）

## マイルストーン3: 分割・抽出機能
- [x] ページのサムネイル表示（pdf.js、`src/lib/renderThumbnails.ts`）
- [x] ページ範囲/個別ページの選択UI（クリック選択 + 範囲指定入力）
- [x] 抽出処理（選択ページ→1ファイル、pdf-lib、`src/lib/splitPdf.ts`）
- [x] 分割処理（全ページバラバラ / Nページごと → ZIP、jszip、`src/lib/zip.ts`）
- [x] ダウンロード
- [x] 動作確認（ブラウザでの抽出・分割の手動テスト）

## マイルストーン4: ページ編集機能
- [x] ページ並べ替え（←→ボタン）
- [x] ページ回転（90°ずつ、サムネイルに即時反映）
- [x] ページ削除
- [x] 編集後PDFの保存（pdf-lib、`src/lib/editPdf.ts`）
- [x] 動作確認（ブラウザでの並べ替え・回転・削除の手動テスト）

## プレビュー強化
- [x] フェーズA: サムネイルサイズ切替（小/中/大、`src/SizeToggle.tsx`）
- [x] フェーズB: クリックで拡大プレビュー（ライトボックス、`src/Lightbox.tsx`、ページ送り対応）
- [x] 動作確認（拡大・回転反映・ページ送り・閉じる操作の手動テスト）

## マイルストーン5: OCR（文字認識）
- [x] tesseract.js 導入（脆弱性0）
- [x] OCRロジック（pdf.jsでページ描画→tesseract.jsで認識、`src/lib/ocr.ts`、jpn+eng）
- [x] OCR UI（ドロップゾーン・進捗表示・結果テキストエリア、`src/OCRView.tsx`）
- [x] テキスト（.txt）ダウンロード
- [x] App.tsx にOCRタブを追加
- [x] 動作確認（ブラウザで実スキャンPDFのOCR・進捗・DLの手動テスト）
- [x] フェーズ2: 検索可能PDF生成（tesseract.jsのpdf出力＝画像＋透明テキスト層、pdf-libで結合、`src/lib/ocr.ts`）
- [x] フェーズ2 動作確認（検索可能PDFのDL・文字選択/検索）※ユーザー確認済み

## マイルストーン6: 画像 ⇔ PDF 変換
- [x] 画像→PDF（複数JPEG/PNGを選択順に1PDF化、pdf-lib `embedJpg`/`embedPng`、`src/lib/imageToPdf.ts`）
- [x] PDF→画像（pdf.jsで各ページ描画→PNG/JPEG、ZIP出力、`src/lib/pdfToImages.ts`）
- [x] 並び替え・削除UI（画像→PDF）、形式/解像度切替UI（PDF→画像）、`src/ConvertView.tsx`
- [x] Blob群のZIP化ヘルパー追加（`src/lib/zip.ts` `downloadBlobsZip`）
- [x] App.tsx に「画像⇔PDF変換」タブを追加
- [x] 動作確認（ブラウザで両方向の変換を手動テスト）※ユーザー確認済み

## マイルストーン7: 改良の土台（依存更新・自動テスト）
- [x] 依存ライブラリ更新（`npm audit` 20件→0件、TypeScript 7 は見送り）
- [x] Vitest 導入（`npm test`）
- [x] 結合・分割・ページ編集の自動テスト（`src/lib/*.test.ts`）
- [x] 更新後の動作確認（全5タブをブラウザで確認）
- [x] 公開用ワークフローの Node を 20 → 24 に更新し、公開前に `npm test` を実行

## マイルストーン8: 高速化
- [x] 変更前の計測（100ページ文字PDF・スキャン風30ページ）
- [x] PDFを開いたまま使い回す仕組み（`openPdf`、`src/lib/renderThumbnails.ts`）
- [x] 画面内のページを優先するサムネイル描画（`src/lib/thumbnailSession.ts`、`src/PageThumb.tsx`、`src/usePdfSession.ts`）と自動テスト
- [x] 分割・ページ編集・拡大プレビュー・OCRへの適用
- [x] ブラウザでの再計測と動作確認
- [x] `main` への反映と公開サイトでの確認

## マイルストーン9: 作業台への統合（ブランチ `feat/workbench`）
- [x] `docs/SPEC.md` の更新（ユーザー許可済み 2026-12-25）
- [x] 手順1: 複数PDFのページ操作・履歴・書き出しの処理と自動テスト（`src/lib/workbench.ts`、`history.ts`、`exportPages.ts`）
- [x] 手順2: 作業台の画面（ボタン操作・元に戻す・保存、`src/WorkbenchView.tsx`、`src/usePdfSources.ts`）とメモリ使用量の計測
- [x] 手順3: ドラッグ並べ替え（マウス・タッチ・キーボード、`dnd-kit` を追加、`src/WorkbenchGrid.tsx`、`src/WorkbenchCard.tsx`）と、タブを移っても作業台の内容を残す変更
- [x] 手順4: スマホ向けの表示調整（幅640px以下）
- [ ] スマホ実機での確認（長押しドラッグ・画面下のバー）
- [x] 手順5: 旧3タブと不要コードの削除、全体の動作確認
- [ ] `docs/SPEC.md` の「※実装中」を「※実装済み」に変更 ※ユーザーの許可が必要
- [ ] 未使用になった `src/lib/format.ts` の扱い（削除の承認範囲外だったため残している）
- [ ] `main` への反映と公開サイトでの確認（事前にユーザーへ確認）

## 保守: 依存関係セキュリティ
- [x] `pdfjs-dist` を 6.0.227 → 6.2.108 に更新（GHSA-hq66-cqwq-w95j / high、影響範囲 `>=5.6.83 <6.2.108`）
- [x] `npm audit --omit=dev` 脆弱性0／`npm run lint` エラーなし／`npm run build` 成功を確認
- [x] 合成PDFによる回帰確認（結合・サムネイル・拡大プレビュー・ページ抽出・PDF→画像ZIP・コンソールエラー無し）
- [x] 目視での最終確認（通常操作、ユーザー確認済み 2026-08-11）
- [x] 開発依存の high 3件（`brace-expansion` / `nanoid` / `postcss`）を更新で解消（マイルストーン7、2026-12-22）

## バックログ（未着手・将来）
> 段階3の後の順番（ユーザー承認 2026-12-25）: OCRの精度改善 → OCRのページ指定と中止 → ページ番号・透かし
- [ ] OCRの精度改善: 言語の選択（日本語のみ／英語のみ／混在／縦書き）と300dpi前後での認識。見本のPDFで効果を測ってから採用を決める
- [ ] OCRのページ指定と中止ボタン
- [ ] ページ番号・透かしの付与 ※着手時に `docs/SPEC.md` の変更許可が必要
- [ ] OCRの高速化: 複数ページの同時認識（時間の約85%は認識処理。メモリ使用量の確認が必要）
- [ ] 不具合: 結合・分割・編集でしおりと入力フォームが消える
- [-] 圧縮（恩恵が少ないためスキップ。ユーザー判断 2026-06-16）
