# 進捗ログ（PROGRESS）

> Claudeが作業のたびに更新する。新しい記録を上に追記する。

## 2026-12-25（その28: 段階3 手順5 旧タブの削除）
### 実施
- 旧3タブ（`MergeView` / `SplitView` / `EditView`）と `usePdfSession`、専用の処理、使われないCSSを削除。タブは「PDF編集」「OCR」「画像⇔PDF変換」の3つ
- `mergePdf.ts` は保存（`downloadPdf`）、`splitPdf.ts` は範囲指定（`parsePageRange`）と型だけを残した
- 自動テストは70件→49件（47件成功、2件は既知の不具合の `it.fails`）。減ったのは削除した処理のテスト。しおりと入力フォームの不具合2件、テスト用PDFの確認、総ページ数を超える分割は `exportPages.test.ts` に移した
- lint・build 成功（index.js 439KB gzip）
- ビルド版をヘッドレスChromiumで確認: 作業台22項目、ドラッグ18項目、スマホ表示13項目、OCR（英字2ページ・検索可能PDF）と画像⇔PDF変換の7項目
- CSS削除の前後で、3タブ×パソコン・スマホ幅の6画面が完全に一致

### 学び・気づき
- `it.fails` はどんな失敗でも通ってしまう。移したときは一度通常の `it` で実行し、意図した理由で失敗することを確かめる
- `crypto.randomUUID` は https か localhost でしか使えない。LAN内のアドレス（http）でスマホから開くとPDFを追加できないため、実機確認は公開サイトで行う

### 次にやること
- `main` への反映と公開（ユーザーの承認待ち）、公開サイトとスマホ実機での確認

## 2026-12-25（その27: 段階3 手順4 スマホ向けの表示調整）
### 実施
- 幅640px以下で、ページ操作のバーを画面下に1段で固定（アイコンのみ、選択数はバーの上に表示）
- タブを横スクロールに変更。カードの操作ボタンを高さ40pxに、「⠿」と拡大は見た目28pxのまま押せる範囲を約44pxに拡大
- 入力欄の文字を16pxに変更（iPhoneで入力時に画面が拡大されるのを防ぐため）
- 自動テスト70件（68件成功、2件は既知の不具合の `it.fails`）、lint・build 成功
- ヘッドレスChromiumで、スマホ表示13項目（幅390・360・320px）、ドラッグ18項目、通し確認24項目を確認
- パソコン表示を変更前後の画像で比較。6画面中5画面は完全に一致し、作業台は件数の文字1か所が1px未満ずれただけ

### 学び・気づき
- サムネイル上のボタンを大きくするとページの見出しが隠れる。見た目は変えず、`::after` で押せる範囲だけ広げる
- 「見た目を変えない」変更は、前後のビルドを同時に配信して画像を比べると確実に確かめられる
- `vite preview` は起動完了を待たずに検証を始めると失敗する。起動の表示を待ってから始める
- スマホ実機は未確認

### 次にやること
- 手順5（旧3タブと不要コードの削除、全体の動作確認）

## 2026-12-25（その26: 段階3 手順3 ドラッグ並べ替え）
### 実施
- `@dnd-kit/core` 6.3.1 と `@dnd-kit/sortable` 10.0.0 を追加（MIT、`npm audit` 0件）。`@dnd-kit/react` は0.x系のため見送り
- マウスはサムネイルを押して動かす、タッチは長押し（0.25秒）、キーボードは左上の「⠿」でEnter→矢印→Enter。Escで取り消し
- 選択中のページをつかむと選択全部を、未選択のページならそれだけを動かす。入る位置は線で示す
- 一覧を `WorkbenchGrid.tsx` と `WorkbenchCard.tsx` に分離
- 作業台はタブを移っても破棄せず隠すだけに変更。隠れている間は Ctrl+Z を無効にする。開いたPDFのメモリは「すべてクリア」まで使い続ける
- 自動テスト70件（68件成功、2件は既知の不具合の `it.fails`）、lint・build 成功（index.js 442KB gzip、+17KB）
- ビルド版をヘッドレスChromiumで操作し、ドラッグ関連18項目と手順2の24項目を確認。205ページでのドラッグ中も、フレーム間隔の中央値と95%点は17ms（最大50ms）

### 学び・気づき
- 複数ページをまとめて動かすため、カードをずらす標準の表示（`strategy`）は使わず、位置の線だけを出す
- 作業台が常に画面内に残るので、検証で要素を探すときは隠れた作業台の要素を拾わないよう注意する
- タッチは模擬入力での確認のみ。スマホ実機は未確認

### 次にやること
- 手順4（スマホ向けの表示調整）。幅390pxでは操作ボタンが3段に折り返し、固定表示の場所を取る

## 2026-12-25（その25: 段階3 手順2 作業台の画面）
### 実施
- 「PDF編集」タブを追加し、最初に開くタブにした。旧3タブは手順5まで残す
- 複数PDFの追加、選択（クリック・範囲・全選択）、移動・回転・削除、元に戻す・やり直す（Ctrl+Z / Ctrl+Y）、4つの保存方法に対応
- 拡大プレビュー（`Lightbox.tsx`）を、PDFをまたぐページ送りに対応
- 自動テスト70件（68件成功、2件は既知の不具合の `it.fails`）、lint・build 成功（index.js 425KB gzip）
- ビルド版をヘッドレスChromiumで操作し、24項目を確認。保存したPDF・ZIPの中身（ページ順・回転）、壊れたファイルの混在、画像の解放、旧2タブの拡大を含む。コンソールエラーなし
- メモリ計測（ブラウザ全プロセスの合計、各1回。ヘッドレスのため時間は過去の計測と比較できない）

| 条件 | 最初の表示 | メモリ | クリア後 |
|---|---|---|---|
| PDFなし | - | 87MB | - |
| 文字 1個×200ページ | 約0.5秒 | 190MB | 182MB |
| 文字 20個×10ページ | 約2.5秒 | 420MB | 279MB |
| スキャン風 1個×100ページ | 約0.3秒 | 243MB | 214MB |
| スキャン風 5個×20ページ | 約0.7秒 | 354MB | 244MB |

### 学び・気づき
- ページ数よりPDFの個数でメモリが増える（同じ200ページで、1個と20個の差は約230MB）。pdf.js がPDFごとにワーカーを作るためと推測。20個程度なら許容と判断し、対策は見送り
- 追加したPDFは全部開き終えてから一覧に出るため、個数が多いと最初の表示が遅れる
- タブを移ると作業台の内容は消える（旧タブと同じ動作）。作業量が増えるぶん影響が大きいので、手順5までに扱いを決める

### 次にやること
- 手順3（ドラッグ並べ替え、`dnd-kit` を追加）

## 2026-12-25（その24: 段階3 手順1 作業台の土台）
### 実施
- ユーザー承認のもと、段階3（結合・分割・ページ編集の統合）を5手順に分けて開始。ブランチ `feat/workbench`
- `docs/SPEC.md` の想定機能とレイアウトを更新（許可済み）
- 画面に依存しない処理を追加: ページの移動・回転・削除（`workbench.ts`）、元に戻す・やり直す（`history.ts`）、複数PDFからの書き出し（`exportPages.ts`）。まだ画面からは使っておらず、アプリの動作は変わらない
- 自動テスト27件を追加（計70件: 68件成功、2件は既知の不具合を示す `it.fails`）。lint・build 成功

### 学び・気づき
- ページ操作は、結果が変わらなければ同じ配列を返す。参照の比較だけで、空振りの操作を履歴に積まずに済む
- 1ページずつの分割名は従来の `_p1`、Nページごとは `_1` を引き継ぐ。ただし「Nページごと」で1を指定した場合は `_p1` になる

### 次にやること
- 手順2（作業台の画面）。拡大プレビューは1つのPDFしか扱えないため、複数PDFへの対応が必要

## 2026-12-22（その23: 段階2 高速化）
### 実施
- ユーザー承認のもと、ブランチ `perf/lazy-render` で実施し、`main` へ反映して公開
- PDFを1回だけ開いて使い回す `openPdf` を追加。分割・ページ編集は、全ページ分の枠をすぐ出し、画面内のページから描画し、残りを裏で続ける
- 別ファイルの選択やタブ移動で残りの描画を止め、PDFと画像を解放する。画像は dataURL から Blob URL に変更
- 自動テスト6件を追加（計43件: 41件成功、2件は既知の不具合を示す `it.fails`）。lint・build 成功
- 計測（ビルド版、アプリ内ブラウザ、画面表示中、562×577）

| 項目 | 変更前 | 変更後 |
|---|---|---|
| 100ページ文字PDF: 画面分の表示 | 約3.5〜3.7秒 | 約0.2〜0.25秒 |
| 100ページ文字PDF: 全ページ完了 | 約3.5〜3.7秒 | 約3.4〜3.6秒 |
| スキャン風30ページ: 画面分の表示 | 約1.9秒 | 約0.3〜0.4秒 |
| スキャン風30ページ: 拡大のページ送り | 約0.2〜1.0秒 | 約0.1秒 |
| OCR 3ページ（英字） | 23.3〜23.9秒 | 23.1〜23.5秒 |

- 公開サイトで再計測: 100ページ文字PDFの画面分が約0.2秒、全ページが約3.4秒。分割・ページ編集・拡大が動作
- 動作確認: 描画前の削除・回転・移動・保存、全選択と抽出、読み込み中の取り消し、破損ファイル、タブ移動時の解放。OCRの抽出テキストは変更前と完全に一致

### 学び・気づき
- pdf.js の画面用描画は `requestAnimationFrame` に同期するため、画面が隠れていると遅くなるか止まる。計測は必ず表示中に行う。その22の「約15.5秒」とは条件が違い、比較できない
- OCRの時間の約85%は認識処理で、PDFを開き直さない効果は誤差の範囲だった。短縮するなら複数ページの同時認識が必要
- 上記の理由から、OCR中に別のブラウザタブへ移ると描画待ちで止まる可能性がある（コードからの推測、未検証）
- 公開サイトの初回計測だけ画面分に約9秒かかった。直後に60Hzを確認して測り直すと約0.2秒で、画面更新の間引きが原因と推測。計測時は更新回数も一緒に記録する
- 公開直後は最大10分、ブラウザに古い版が残ることがある（`Cache-Control: max-age=600`）
- Vite 8 は同じプロジェクトの `vite preview` を同時に2つ起動できない。新旧の比較は1つずつ配信する

### 次にやること
- 段階3（作業台への統合）は `docs/SPEC.md` の変更許可が必要

## 2026-12-22（その22: 依存更新と自動テスト導入）
### 実施
- 改良の検討を行い、4段階（土台→高速化→作業台への統合→品質と機能追加）を提案。段階1をユーザー承認のもと実施（ブランチ `chore/deps-and-tests`）
- `npm update` で依存を更新（vite 8.4.5、pdfjs-dist 6.5.438 など）。`npm audit` は20件→0件。TypeScript 7 は見送り
- Vitest を導入し `npm test` を追加。結合・分割・ページ編集のテスト37件（35件成功、2件は既知の不具合を示す `it.fails`）
- lint・build 成功（index.js 422KB gzip）。ビルド版をブラウザで確認し、結合・分割・ページ編集・拡大・画像⇔PDF両方向・OCR（英字1ページ）が動作
- `deploy.yml` を Node 24 に変更し、ビルド前に `npm test` を実行する手順を追加（ユーザー承認）

### 学び・気づき
- pdf-lib の `copyPages` はページしか写さず、しおりと入力フォームが警告なく消える。`it.fails` で記録したので、直したら通常の `it` に変える
- pdf.js の脆弱性 GHSA-hq66-cqwq-w95j は `enableScripting` を使う注釈層が条件。本アプリは未使用のため影響は低いと判断したが更新した
- 公開サイトで文字だけの100ページPDFのサムネイル表示に約15.5秒。高速化の比較基準にする
- 公開用CIは Node 20 だった。vite は対応範囲だが、vitest 5 と pdfjs-dist 6.5 は Node 22 以上を要求する
- 手元の `main` が古く、8月の pdf.js 更新（その21）を知らずに作業して文書とロックファイルが衝突した。作業前に `git fetch` でリモートとの差を確認する

### 次にやること
- `main` へ反映して公開し、公開サイトで動作確認
- 段階2（高速化）の計画提示

## 2026-08-11（その21: pdf.js 脆弱性対応（セキュリティ限定））
### 実施
- ユーザー承認のもと、依存関係の脆弱性のみを対象とする限定スライスを実施。機能追加・リファクタリング・OCRのCDN挙動変更は行わない
- `npm audit --omit=dev` で `pdfjs-dist` 6.0.227 が GHSA-hq66-cqwq-w95j（high、悪意あるPDFを開くと任意JS実行、影響範囲 `>=5.6.83 <6.2.108`）に該当することを確認
- `pdfjs-dist` を 6.2.108（当時のlatest、同一メジャー内）へ更新。`npm install` により `package.json` も `^6.0.227` → `^6.2.108` に更新され、脆弱版へ戻らない下限となった
- 更新後の `node_modules/pdfjs-dist` に `cmaps` / `standard_fonts` / `wasm` / `build/pdf.worker.min.mjs` が存在することを確認（`scripts/copy-pdfjs-assets.mjs` と `?url` import の前提が維持されている）
- 検証: `npm audit --omit=dev` 脆弱性0／`npm run lint` エラーなし／`npm run build` 成功（index.js 408KB gzip、SPEC目標2MB内）
- 回帰確認: 合成PDF（pdf-libで生成した非機微の3ページ・2ページファイル）を用い、ヘッドレスブラウザで7項目すべて通過
  - アプリ読込／結合（2ファイル→5ページ）／サムネイル3ページ描画／拡大プレビュー描画／2ページ抽出／PDF→画像ZIP（3枚・各約59KB）／コンソールエラー無し
- ユーザーによる通常操作の目視確認も完了

### 学び・気づき
- pdf.js の脆弱性は「悪意あるPDFを開く」経路で成立するため、ブラウザ内処理・データ送信なしという本アプリの設計でもリスクは残る。ローカル処理は情報漏えい対策であって、パーサ脆弱性の対策にはならない
- 修正版が同一メジャー内（6.0→6.2）だったため、`getDocument` の `cMapUrl`/`standardFontDataUrl`/`wasmUrl`、worker パス、`page.render({canvas, canvasContext, viewport})` はいずれも変更不要だった
- 回帰確認用のブラウザ自動化とフィクスチャ生成は、リポジトリ外の一時領域に隔離して実施した。検証のためだけに開発依存を増やさずに済む
- 開発依存には high が3件残る（`brace-expansion` / `nanoid` / `postcss`）。いずれも eslint/vite 系で配信バンドルには含まれないため、本スライスの範囲外として `TASKS.md` に記載した

### 次にやること
- 開発依存 high 3件の扱いをユーザーと判断（更新するか、影響なしとして据え置くか）
- 保守フェーズを継続。OCR精度改善やUI改善は従来どおり優先度をユーザーと相談

## 2026-06-17（その20: プロジェクト監査とSPEC更新）
### 実施
- 監査を実施。lint エラーなし／`npm audit` 脆弱性0／`npm run build` 成功（index.js 406KB gzip、SPEC目標2MB内）／作業ツリーはクリーンを確認
- SPEC/TASKS/実装の整合を確認。TASKS記載のlib群（merge/split/edit/ocr/imageToPdf/pdfToImages等）はすべて実在、マイルストーン0〜6と一致
- 監査で「SPEC.mdが実装に未追従」を指摘。ユーザー許可のもと SPEC.md を更新:
  - 「想定機能」: OCR・画像⇔PDF変換を「将来候補」から「追加実装済み」に昇格。圧縮はスキップ（ユーザー判断）を明記。ページ編集も実装済みに
  - 「未確定事項」→「確定済み」: UI=React+TS、タブ式レイアウト、対応ブラウザ=WASM対応モダンブラウザを確定
- プライバシー表記（OCRView）・デプロイ設定（deploy.yml）は妥当と確認

### 学び・気づき
- OCRタブ含む全Viewが静的importで初期バンドルに同梱。ただしtesseract.jsの重いWASM/言語データは実行時CDN取得でバンドル外のため目標サイズは達成。React.lazy化は任意の最適化余地
- 監査は読み取り中心。SPEC編集はユーザー許可制のため、許可取得後にのみ反映した

### 次にやること
- 保守フェーズ。OCR精度改善（その16メモの jpn単独化・スケール調整・PSM）やUI改善が候補。優先度はユーザーと相談

## 2026-06-16（その19: GitHub Pages デプロイ設定）
### 実施
- マイルストーン6はユーザー動作確認済みで完了。圧縮は恩恵が少ないためスキップ（ユーザー判断）。GitHub Pages デプロイ設定に着手（ユーザー承認）
- `vite.config.ts`: `base: '/pdf-tools/'` を追加。公開URLは `https://sslazio29-lab.github.io/pdf-tools/`（プロジェクトサイト＝サブパス配信）。コードは既に `import.meta.env.BASE_URL` でpdf.jsアセットを参照しており対応済み
- `.github/workflows/deploy.yml` 新規作成: `main` push と手動実行(`workflow_dispatch`)で発火。`npm ci`→`npm run build`（prebuildでpdf.jsアセットを自動コピー）→公式 `configure-pages`/`upload-pages-artifact`/`deploy-pages` で公開。`permissions: pages:write, id-token:write`、`concurrency: pages`
- `public/.nojekyll` 追加（Jekyll処理を無効化しアセット除外を防止）。`.gitignore` の `public/{cmaps,standard_fonts,wasm}` には該当せず追跡される
- ローカル `npm run build` 成功。`dist/index.html` のアセットパスが `/pdf-tools/...` 前置になること、`dist/.nojekyll` が出力されることを確認
- コミット（`1d06812`）し `main` へ push 済み。push でワークフローが発火する

### 学び・気づき
- またしてもコミットメッセージで PowerShell ヒアドキュメント `@'...'@` をBashツールに渡してしまい先頭に `@` が混入→`--amend` で修正。BashツールはPOSIXシェル。`-m` には通常の二重引用符を使うこと（その16でも同じ失敗）
- `gh` CLI は未インストール（bash/PowerShell双方）。ワークフロー実行状況の確認とPages有効化はWeb UIで行う必要がある
- GitHub Pages プロジェクトサイトはサブパス配信。`base` 未設定だとCSS/JSが404になる。SPAルーティングは無い（タブ式）ため 404.html フォールバックは不要と判断

### 次にやること（ユーザー作業 → 私の確認）
- ユーザー: GitHubの **Settings → Pages → Build and deployment → Source を「GitHub Actions」に設定**（初回のみ必要）。設定後、Actionsタブでワークフロー成功を確認
- 公開URL `https://sslazio29-lab.github.io/pdf-tools/` で全タブ動作を確認できればデプロイ完了
- これで主要機能＋デプロイが揃う。以降は精度改善・UI改善などの保守フェーズ

## 2026-06-16（その18: マイルストーン6 画像⇔PDF変換）
### 実施
- OCRフェーズ2はユーザー確認済み。マイルストーン5完了。バックログ「画像⇔PDF変換」に着手（ユーザー承認、段階的に①画像→PDF→②PDF→画像）
- 方向①「画像→PDF」: `src/lib/imageToPdf.ts` を新規作成
  - `imagesToPdf(files)`: 複数のJPEG/PNGを選択順に1ページずつ配置した1PDFを生成。マジックバイト（0xFFD8）でJPEG判定し `embedJpg`/`embedPng`。ページ寸法は画像実寸（再エンコードなし＝劣化なし）。既存依存pdf-libのみ
  - `isSupportedImage(file)`: type または拡張子(.jpg/.jpeg/.png)で判定
- 方向②「PDF→画像」: `src/lib/pdfToImages.ts` を新規作成
  - `pdfToImages(file, format, scale, onProgress)`: pdf.jsで各ページ描画→`canvas.toBlob`でPNG/JPEG化。`renderThumbnails.ts`の`documentParams`（cMap/standard_fonts/wasm）を踏襲。JPEG時は透過対策に背景白塗り。`元名_pN.png/jpg`
- ZIP: `src/lib/zip.ts` に `downloadBlobsZip(files, zipName)` と共通`triggerZipDownload`を追加（既存`downloadZip`はUint8Array、新規はBlob対応）
- UI: `src/ConvertView.tsx` を新規作成。上部で「画像→PDF / PDF→画像」をmode-row切替。画像→PDFは複数追加・←→並べ替え・🗑削除（object URLで都度プレビュー、reset/削除時にrevoke）。PDF→画像はPNG/JPEG・高解像度チェック・進捗表示
- `App.tsx` に「画像⇔PDF変換」タブ追加
- `npm run lint` エラーなし、`npm run build` 成功（index.js 406KB gzip、SPEC目標2MB以内）

### 学び・気づき
- `.thumb-num`（position:absolute）は position 指定のある祖先が必要。`.page-card`は静的配置なので、番号バッジは relative な `.page-thumb` の中に置く
- 画像→PDFは pdf-lib の `embedJpg`/`embedPng` で再エンコード不要。ページ＝画像実寸にすれば劣化なし。JPEG/PNGの判別はMIMEが空のことがあるためマジックバイトが堅い
- canvas→画像は `toBlob`（非同期）。JPEGは透過非対応なので描画前に白背景を塗らないと透過部分が黒くなる
- 画像→PDF/PDF→画像は新規依存ゼロ（pdf-lib・pdf.js・jszipの既存資産で実装）

### 次にやること
- ブラウザで両方向（複数画像→PDF、PDF→PNG/JPEG ZIP、並べ替え・削除、高解像度）を手動確認
- 確認できればマイルストーン6完了。残バックログは「圧縮」とGitHub Pagesデプロイ

## 2026-06-16（その17: マイルストーン5 OCR フェーズ2 = 検索可能PDF生成）
### 実施
- フェーズ2に着手。方針は「tesseract.jsのPDF出力（画像＋透明テキスト層）を使い、CJKフォントのバンドルを回避」をユーザー承認のもと採用
- `src/lib/ocr.ts` を改修
  - 認識を1パスで `worker.recognize(image, {}, { text: true, pdf: true })` に変更し、.txt と 検索可能PDF を同時取得。戻り値を `{ text, pdfBytes }`（型 `OcrResult`）に
  - ページ原寸合わせのため `worker.setParameters({ user_defined_dpi: '180' })`（= 72 × OCR_SCALE 2.5）を設定
  - 各ページの1枚PDF（`data.pdf`）を `mergePagePdfs` で pdf-lib `copyPages` 結合 → `Uint8Array` を返す
  - `downloadPdfBytes` を追加し、`triggerDownload` 共通処理に集約
- `src/OCRView.tsx`: 状態を `text` → `result`（OcrResult）に。結果表示に「テキスト（.txt）」と「検索可能PDF（.pdf）をダウンロード」の2ボタン（`.ocr-actions`）。PDF名は `元名_検索可能.pdf`
- `src/App.css` に `.ocr-actions`（flex）を追加
- `npm run lint` エラーなし、`npm run build` 成功（index.js 404KB gzip、SPEC目標2MB以内）

### 学び・気づき
- tesseract.js v7 は `recognize(image, options, output)` の第3引数 `OutputFormats` で `{ text, pdf, hocr, tsv, ... }` を選べる。`pdf:true` で画像＋透明テキスト層の1ページPDFが `data.pdf`（number[]）として得られ、日本語テキスト層も内部生成されるためCJKフォント埋め込み不要
- 検索可能PDFのページ寸法は画像解像度に依存。pdf.js viewport scale 1 = 72dpi なので、scale 2.5描画は実180dpi。`user_defined_dpi` を 72×scale に合わせないと原寸とずれる
- 複数の1ページPDFの結合は既存依存の pdf-lib `copyPages` でそのまま可能

### 次にやること
- ブラウザで検索可能PDFをDLし、PDFビューアで「テキスト選択・全文検索（日本語）」が効くか確認
- 確認できればマイルストーン5を完了。残はバックログ（圧縮・画像変換）とGitHub Pagesデプロイ

## 2026-06-16（その16: マイルストーン5 OCR フェーズ1 = txt出力）
### 実施
- その15のライトボックス変更をコミット（`6117501`）。最初の `git commit -m @'...'@` はBashツールにPowerShellのヒアドキュメント構文を渡してしまい先頭・末尾に余分な `@` が混入。`--amend` で修正
- バックログ「OCR」に着手。ユーザー承認のもと段階的方針（まず軽い .txt 出力 → 後で検索可能PDF）で実装
- `tesseract.js` v7 を導入（脆弱性0）
- OCRロジック `src/lib/ocr.ts` を新規作成
  - `ocrPdf(file, onProgress)`: ページ数はpdf-libで取得、各ページを `renderPage`（pdf.js, scale 2.5）で描画→tesseract.jsで認識。言語は `jpn`+`eng`。ページ区切り付きテキストを返す
  - 進捗は tesseract の logger（`recognizing text` の progress）を現在ページ番号にクロージャで紐づけてコールバック
  - `downloadText(text, name)`: .txt をBlobでダウンロード
- OCR UI `src/OCRView.tsx` を新規作成（SplitViewのドロップゾーン/エラー/resetを踏襲）。実行ボタン・進捗ラベル・結果textarea・DLボタン
- `App.tsx` に「OCR（文字認識）」タブを追加、`App.css` に `.ocr-output` を追加
- `npm run lint` エラーなし、`npm run build` 成功（index.js 404KB gzip、SPEC目標2MB以内）

### 学び・気づき
- tesseract.js はエンジン(WASM)/言語データを実行時に既定CDNから取得する。よってViteバンドルへの影響は軽微。一方、完全オフライン/プライバシー厳密化には言語データのローカルホスティング（pdf.jsアセットと同様にpublic/へ）が必要。jpnは十数MBと重いため将来課題
- プライバシー表現は正確に切り分ける: ユーザーのPDFは外部送信しない／OCRエンジン・言語データの初回読込のみCDN取得、と明記した
- BashツールはPOSIXシェル。PowerShellの `@'...'@` ヒアドキュメントは通らない。複数行コミットは `-m` に通常の二重引用符を渡すのが無難

### 次にやること
- ブラウザ動作確認はユーザー完了（正しく動作）。完全オフライン化はコスト/帯域/保守の観点から見送り、現状維持（標準版言語データをCDN取得）に決定
- 精度メモ: ユーザー確認で「月→A」「拝啓→BE」等、日本語が半角英字に誤読される事例あり。fast版は精度がさらに落ちるため不採用。改善候補は (a) `jpn`単独化（engを外す）, (b) 描画スケール引き上げ（現状OCR_SCALE=2.5）, (c) PSM等のパラメータ調整。次回着手時に実PDFで比較
- その後フェーズ2（検索可能PDF=透明テキスト層の埋め込み）を検討

## 2026-06-16（その15: プレビュー強化 フェーズB 拡大プレビュー＝ライトボックス）
### 実施
- 前回（その14）のJBIG2 WASM修正がブラウザで表示されることをユーザー確認。フェーズBに着手
- `renderThumbnails.ts` をリファクタ: getDocument の描画リソース設定（cMap/standard_fonts/wasm）を `documentParams` に共通化し、1ページ描画を `renderPageToDataUrl` に切り出して二重管理を解消
- 単一ページを高解像度（既定 scale 2.0）で描画する `renderPage(file, pageNum, scale)` を新設（拡大プレビュー用に都度ドキュメントを開いて当該ページのみ描画）
- 共通コンポーネント `src/Lightbox.tsx` を新規作成: 全画面オーバーレイ、背景/✕/ESCで閉じる、‹›ボタンとキーボード←→でページ送り、`role="dialog"`/`aria-modal`対応
  - 表示中に対象ページを高解像度で再描画。生成までは fallback（サムネイル）＋「高画質を生成中…」を表示
  - 高解像度結果は `{ srcPageNum, url }` で保持し isRendering を派生で算出（effect内の同期setStateを避け cascading renders を回避）
- SplitView・EditView の各サムネイルに🔍拡大ボタンを追加（SplitViewはサムネイルクリック＝選択と競合しないよう別ボタン化、`.thumb-wrap`でラップ）。EditViewは回転角をプレビューにも反映
- `App.css` に拡大ボタン・ライトボックスのスタイルを追加
- `npm run lint` エラーなし、`npm run build` 成功（index.js 396KB gzip、SPEC目標2MB以内）。ブラウザ手動確認完了（拡大・回転反映・ページ送り・閉じる）

### 学び・気づき
- eslint(react-hooks)は effect 本体での同期 setState を `set-state-in-effect` で弾く。「描画結果＋対象ページ番号」をセットで保持し、ローディング状態は派生で求めると同期setStateを消せる
- 全角スペースはeslintの `no-irregular-whitespace` に触れる。間隔はCSS（margin）で取る
- 拡大は都度 getDocument する素朴実装。現状の用途では十分だが、連続ページ送りで毎回開き直すコストはある。重くなったら loadingThumbnailの段で開いた pdf を使い回す設計に変える余地あり

### 次にやること
- プレビュー強化は完了。残はバックログ（圧縮・OCR・画像変換）とGitHub Pages デプロイ設定。優先度はユーザーと相談

## 2026-06-15（その14: サムネイル空白の真因＝JBIG2 WASM未設定を修正、配信方式をpublic/へ変更）
### 実施
- ユーザー報告「まだ読めない」を受け開発サーバーのコンソールログを確認。真因が判明:
  - 対象PDFはスキャン文書で、ページ実体が JBIG2圧縮の白黒スキャン画像（＝文字に見えるものは実テキストではなく画像）
  - pdf.js v6 は JBIG2/JPEG2000 のデコードに WASM が必要だが `wasmUrl` 未指定で `Jbig2Error: JBig2 failed to initialize` → ページが空白に。赤い印影は別コーデックの画像なので見えていた
  - 前回のCMap対応はテキストPDF向けには正しいが、この文書の主因ではなかった
- 配信方式を見直し: `vite-plugin-static-copy` はグロブ展開が期待どおり動かず（`node_modules`構造を保持／dest解決が不安定）アンインストール
- 代わりに `scripts/copy-pdfjs-assets.mjs`（Node `cpSync`）で `pdfjs-dist` の `cmaps`/`standard_fonts`/`wasm` を `public/` へコピー。Viteはpublic/をdev・build双方で素のまま配信するため確実
- `package.json` に `copy-pdfjs-assets` と `predev`/`prebuild` を追加（自動実行）
- `.gitignore` に `public/{cmaps,standard_fonts,wasm}` を追加（生成物のため非コミット）
- `renderThumbnails.ts` の `getDocument` に `wasmUrl: ${BASE_URL}wasm/` を追加（cMapUrl等は維持）
- ビルド成功。dev配信を実バイトで検証（wasm 104852B/application/wasm、cmap 40951B、font 139512B）

### 学び・気づき
- pdf.jsで「文字が出ない」原因は2系統ある。①実テキストPDF→CMap/standard_fonts未設定、②スキャンPDF→JBIG2/JPEG2000のWASM未設定。コンソールログで切り分けること（推測でCMapだけ対応して外した反省）
- 静的アセットの確実な配信はVite標準の`public/`が堅い。プラグインのグロブ挙動でハマるより、明示的なコピースクリプト＋predev/prebuildが見通しがよい
- 配信検証は「200か」だけでなくContent-Typeと実バイト数まで見る。SPAフォールバックが200でindex.html(text/html, 626B)を返すため、200でも誤判定する

### 次にやること
- ブラウザでスキャンPDFのサムネイルに文字（スキャン画像）が表示されるか確認
- 確認後フェーズB（クリックで拡大プレビュー）へ

## 2026-06-15（その13: サムネイルで日本語が表示されない不具合の修正）
### 実施
- 症状: サムネイルで文字がほぼ見えず、押印（赤い画像）だけ見える、とユーザー報告
- 原因特定: pdf.js は CJK 文字描画に CMap、標準フォント描画に standard_fonts を別途必要とする。`getDocument` にこれらのURLを渡していなかったため、日本語テキストが描画されず空白になっていた（画像は描画される）
- `vite-plugin-static-copy`（devDep、脆弱性0）を導入し、`pdfjs-dist/cmaps` と `pdfjs-dist/standard_fonts` を配信成果物へコピー
- `renderThumbnails.ts` の `getDocument` に `cMapUrl`/`cMapPacked:true`/`standardFontDataUrl` を追加。URLは `import.meta.env.BASE_URL` を前置し GitHub Pages のサブパス配信にも対応
- `npm run lint` エラーなし、`npm run build` 成功（Copied 185 items、index.js 395KB gzip）

### 学び・気づき
- pdf.js でサムネイルに日本語が出ない場合、解像度ではなく CMap/standard_fonts 未設定を疑う。画像だけ見えて文字が消えるのが典型症状
- 抽出/分割/結合/回転は pdf-lib 担当でフォント描画に非依存。今回の不具合は表示のみで、出力PDFは正常

### 次にやること
- ブラウザで同じ日本語PDFのサムネイルに文字が表示されるか確認
- 確認後フェーズB（クリックで拡大プレビュー）へ

## 2026-06-15（その12: プレビュー強化 フェーズA サムネイルサイズ切替）
### 実施
- バックログ「プレビュー強化」に着手。フェーズA（サイズ切替）を実装
- `renderThumbnails` の基準スケールを 0.4 → 0.6 に引き上げ（拡大時の鮮明さ確保）
- 共通コンポーネント `src/SizeToggle.tsx` を新規作成（小/中/大、radiogroup）
- `src/App.css` に `.thumb-grid.size-sm/md/lg`（列幅 90/140/220px）とトグルのスタイルを追加。既定の列幅も 110px → 140px に
- SplitView・EditView 双方に `thumbSize` 状態とトグルを追加し、`thumb-grid` に `size-${thumbSize}` を付与
- `npm run lint` エラーなし、`npm run build` 成功（index.js 395KB gzip、SPEC目標2MB以内）

### 学び・気づき
- App.css は `var(--muted)` を使えない（index.css に未定義）。muted系の色は `var(--text)` を使う

### 次にやること
- フェーズAをブラウザで手動確認（小/中/大の切替、大でも鮮明か）
- 確認後フェーズB（クリックで拡大プレビュー＝ライトボックス）を実装

## 2026-06-15（その11: マイルストーン4 動作確認完了）
### 実施
- ブラウザ手動確認を実施し、ユーザーがページ編集（並べ替え・回転・削除→保存）の動作を確認
- マイルストーン4を完了
- 課題: プレビューが弱い（サムネイルが小さい等）。バックログに「プレビュー強化」を追加

### 次にやること
- バックログ（プレビュー強化、圧縮、OCR、画像変換）。優先度はユーザーと相談
- GitHub Pages デプロイ設定（後回し可）

## 2026-06-15（その10: start-dev.bat の文字化けエラー修正）
### 実施
- ダブルクリックで「操作可能なプログラムではない」エラーが多発する不具合を調査
- 実走ログから原因特定: bat が UTF-8 保存なのに日本語版 cmd.exe が CP932 で読むため、日本語コメント/echo のバイト列が壊れ、行がコマンドとして誤実行されていた（dev サーバー自体は起動していたがエラーに埋もれていた）
- bat を ASCII のみで書き直し（文字コード非依存で堅牢化）
- 併せて「3秒待って固定URLを開く」ハックを廃止し、`vite --open` でサーバー準備完了後に正しいURLを自動で開く方式に変更（空白ページ・ポートずれも解消）

### 学び・気づき
- Windows用 .bat は ASCII のみで書くのが最も安全。日本語コメントを入れるなら CP932(Shift-JIS) で保存する必要がある。UTF-8 のままだと cmd が誤読してコメント行までコマンド実行してしまう
- PowerShell から bat を名前だけで実行すると「認識されません」になる（`.\` が必要）。ただし今回の真因はこれではなく、エンコーディングだった。推測で原因を断定せず、実走ログで確認すべきだった

## 2026-06-15（その9: マイルストーン4 ページ編集機能の実装）
### 実施
- SPEC第2段階「ページ編集（並べ替え・削除・回転）」を実装
- ロジック `src/lib/editPdf.ts` を新規作成
  - `buildEditedPdf(file, ops)`: 表示順のページ操作配列から編集後PDFを生成
  - pdf-lib `copyPages` 後、各ページに `setRotation(degrees(...))`。元の回転に加算し0〜359に正規化
- UI `src/EditView.tsx` を新規作成（SplitViewの読込・サムネイル・ドロップゾーンを踏襲）
  - 各ページに ←→（並べ替え）／⟳（90°回転）／🗑（削除）。回転はサムネイルにCSS `transform: rotate()` で即時反映
  - 状態は `{ id, srcIndex, rotation }[]` 配列。安定idで並べ替え・削除を安全に
  - 「すべてリセット」「編集を保存してダウンロード」
- `src/App.tsx` に「ページ編集」タブを追加（タブ分岐を三項→`&&`連結に変更）
- `src/App.css` に `.page-card` / `.page-thumb` / `.page-ops` スタイルを追加
- `npm run lint` エラーなし、`npm run build` 成功（index.js 395KB gzip、SPEC目標2MB以内）

### 学び・気づき
- 回転は元PDFのページ回転に加算する必要がある。`page.getRotation().angle` を基準に正規化しないと、既に回転済みのPDFで挙動がずれる
- 並べ替え・削除があるUIでは配列indexをkeyにすると不整合が起きるため、読込時に安定idを付与した

### 次にやること
- ブラウザでの並べ替え・回転・削除の手動確認（実PDFで検証）
- 確認後マイルストーン4を完了

## 2026-06-15（その8: マイルストーン3 動作確認完了）
### 実施
- ブラウザ手動確認を実施し、ユーザーが抽出・分割（バラバラ / Nページごと）の動作を確認
- マイルストーン3を完了
- 開発サーバーを停止

### 学び・気づき
- 新規依存（jszip）導入直後はViteが依存を再最適化し、その際に開発サーバープロセスが終了することがある（`optimized dependencies changed. reloading`）。依存追加後はサーバー再起動が必要
- JBIG2圧縮画像を含むPDFはpdf.jsがサムネイル描画を一部スキップ（`Jbig2Error`）するが、pdf-libによる抽出・分割処理には影響しない

### 次にやること
- マイルストーン3完了。残タスクは GitHub Pages デプロイ設定（後回し可）、およびバックログ（ページ編集・圧縮・OCR・画像変換）

## 2026-06-15（その7: 分割機能の追加 — 複数ファイル出力）
### 実施
- ユーザーの期待（「分割＝複数ファイルに分かれる」）に合わせ、分割モードを追加
- 依存追加: `jszip`（複数PDFをZIP化、脆弱性0）
- `src/lib/splitPdf.ts` に追加・整理
  - `splitIntoPages(file)`: 全ページを1ページずつ単独PDF化（`元名_p1.pdf` …）
  - `splitIntoChunks(file, size)`: Nページごとに区切る（`元名_1.pdf` …）
  - 共通ヘルパー `loadDocument` / `buildPdf` / `baseName` を切り出し、`extractPages` も再利用するよう整理
- `src/lib/zip.ts`: `downloadZip(files, zipName)` を新規作成（JSZip）
- `src/SplitView.tsx`: 出力モード切替（選択ページ抽出 / 全ページバラバラ / Nページごと）を追加
  - 抽出モード時のみサムネイル選択・範囲指定が有効。他モードではサムネイルはプレビュー表示
- `src/App.css`: モード切替ボタン・チャンク入力のスタイル追加
- `npm run lint` エラーなし、`npm run build` 成功（index.js 394KB gzip、SPEC目標2MB以内）

### 学び・気づき
- 「分割」は人によって期待が分かれる（抽出 vs 複数ファイル化）。SPEC文言だけで判断せず、UI設計前に動作パターンを確認すべきだった
- 複数ファイルのブラウザ一括DLはZIP化が安定（個別`a.click()`連打はブラウザにブロックされやすい）

### 次にやること
- ブラウザでの分割（バラバラ / Nページごと）とZIP中身の手動確認

## 2026-06-15（その6: マイルストーン3 分割・抽出機能の実装）
### 実施
- 抽出ロジック `src/lib/splitPdf.ts` を作成
  - `extractPages(file, pageNumbers)`: pdf-lib `copyPages` で選択ページのみの新規PDFを生成
  - `parsePageRange("1-3,5", total)`: 範囲指定文字列を1始まりページ配列に変換（重複除去・昇順・範囲外除外）
- サムネイル生成 `src/lib/renderThumbnails.ts` を作成
  - pdf.js で各ページを canvas→dataURL 化。worker は `?url` import で遅延読込
- UIをタブ化
  - `src/App.tsx` を「結合 / 分割・抽出」のタブシェルに変更
  - 既存結合UIは `src/MergeView.tsx` に分離（ロジック変更なし）
  - `src/SplitView.tsx` を新規作成: 1ファイル選択→サムネイルグリッド→クリック選択/範囲指定→抽出ダウンロード
  - `formatSize` を `src/lib/format.ts` に共通化
- `src/App.css` にタブ・サムネイルグリッド・範囲入力のスタイルを追加
- `npm run lint` エラーなし、`npm run build` 成功（index.js 364KB gzip、worker 1.2MBは別チャンクで分割タブ利用時のみ読込）

### 学び・気づき
- pdfjs-dist v6 では `destroy()` は `PDFDocumentProxy` ではなく `getDocument()` が返す loadingTask 側にある。型エラー回避のため loadingTask を保持して `loadingTask.destroy()` を呼ぶ
- pdf.js worker は `import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'` で Vite が最終URLに解決。別チャンク化され初期JSには含まれない

### 次にやること
- ブラウザでの抽出動作の手動確認（実PDFで検証）
- 確認後、マイルストーン3を完了とし、必要ならGitHub Pagesデプロイ設定へ

## 2026-06-15（その5: 結合機能の動作確認完了）
### 実施
- 開発サーバーでブラウザ手動確認を実施し、ユーザーが以下を確認:
  - D&D/クリック選択、一覧表示、並べ替え（↑↓/削除）、結合ダウンロード、選択順での結合
- マイルストーン2を完了（動作確認まで）
- 開発サーバーを停止

### 学び・気づき
- Windowsのプロセス停止等は Bash 経由だと `$_` や `{}` がbashに解釈され文字化けする。PowerShellツールを直接使うこと

### 次にやること
- マイルストーン3（分割・抽出）の計画提示と承認取得

## 2026-06-15（その4: マイルストーン2 結合機能の実装）
### 実施
- gitリポジトリを初期化し初期コミットを作成（`.env` を `.gitignore` に追加）
- 結合ロジックを `src/lib/mergePdf.ts` に分離
  - `pdf-lib` の `PDFDocument.create/load/copyPages/addPage` で結合
  - 破損・暗号化PDFは読込失敗時にファイル名付きエラー
  - `downloadPdf` でBlob化→`a[download]`保存
- `src/App.tsx` を結合UIに置換
  - D&D + クリックでのファイル選択、PDF以外を除外
  - 一覧表示（番号・名前・サイズ）、上へ/下へ/削除、すべてクリア
  - 2件未満は結合ボタンを無効化、結合中表示、エラー表示
- テンプレート資産を整理（react/vite/hero/icons.svg、`.counter` CSS、`#root` 固定幅）
- `index.html` の title/lang を日本語アプリ用に修正
- `npm run build` 成功（js 237KB gzip）、`npm run lint` エラーなし

### 学び・気づき
- `Blob([bytes], ...)` は TS で `BlobPart` への明示キャストが必要（Uint8Array をそのまま渡すと型エラーの可能性）
- pdf-lib 同梱で初期JSは237KB gzip。SPEC目標2MB以内に収まる

### 次にやること
- ブラウザでの結合動作の手動確認（実PDFで検証）
- 確認後、マイルストーン3（分割・抽出）の計画提示

## 2026-06-15（その3: 開発サーバー確認）
### 実施
- `vite --port 5174` で開発サーバーを起動し、`http://localhost:5174/` が HTTP 200 を返すことを確認
- マイルストーン1の残タスク「開発サーバー起動確認」を完了に更新

### 次にやること
- マイルストーン2（結合機能）の実装。まず計画を提示し承認を得る

## 2026-06-15（その2: 環境セットアップ）
### 実施
- Node.js v24.14.1 / npm 11.11.0 を確認
- Vite + React + TypeScript の最小プロジェクトを現フォルダ直下に作成
  - 一時フォルダ `.vite-tmp` に生成 → 中身を移動 → 一時フォルダ削除（既存docs/CLAUDE.mdとの競合回避）
- `pdf-lib` `pdfjs-dist` を導入（脆弱性0）
- `npm run build` 成功（初期バンドル js 約60KB gzip）
- `package.json` の name を `vite-tmp` → `pdf-tools` に修正

### 学び・気づき
- Bashツールでは PowerShell コマンド（Get-ChildItem等）は使えない。Windowsのファイル操作はPowerShellツールを使う
- 非空フォルダへの Vite scaffold は競合するため「一時フォルダ生成→移動」が安全
- PowerShell の `Move-Item *` はドットファイル（.gitignore）も移動する

### 次にやること
- `npm run dev` で開発サーバー起動確認
- その後マイルストーン2（結合機能）の計画提示

## 2026-06-15
### 実施
- 要件と方針を議論し確定:
  - Webアプリ / ブラウザ内処理 / GitHub Pages ホスティング
  - 中核機能は「結合」「分割・抽出」
  - OCRはブラウザ内（Tesseract.js）で将来実装、必要時のみ遅延読込
- プロジェクト統治ドキュメントを作成:
  - `CLAUDE.md`（不変ルール、改変禁止）
  - `docs/SPEC.md`（設計・仕様、編集は許可制）
  - `docs/TASKS.md`（タスク一覧）
  - `docs/PROGRESS.md`（本ファイル）

### 決定事項
- アプリ形態: Webアプリ
- 処理場所: 原則ブラウザ内で完結
- ホスティング: GitHub Pages（無料）
- 技術スタック（暫定）: Vite + React + TypeScript + pdf-lib + pdf.js

### 学び・気づき
- （特になし）

### 次にやること
- マイルストーン1（環境セットアップ）の計画提示と承認取得
