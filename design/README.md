# design/

Claude Design からの出力（スクリーンショット・HTML/JSX 原稿・テキスト仕様）を受け取って Claude Code への実装依頼につなげるための置き場です。

## ディレクトリ規約

```
design/
├── README.md              ← 本ファイル
├── _template.spec.md      ← 画面仕様書のテンプレ（新規追加時はこれをコピー）
└── <画面スラッグ>/
    ├── v1-desktop.png     ← PC 用デザインモック
    ├── v1-mobile.png      ← モバイル用デザインモック
    ├── v1-spec.md         ← この画面の意図・レイアウト・データ・a11y 等の仕様書
    └── v1-source.html     ← Claude Design が JSX/HTML を吐いた場合の生原稿（任意）
```

- 画面スラッグは URL ルートに合わせる（`/posts/new` → `posts-new`）
- 版は `v1`, `v2`, ... と整数で。コミットして差分を残す
- 画像は **PNG または WebP**。最終的に 1 ファイル 1 MB を超えないよう、必要なら ImageMagick で圧縮

## ワークフロー

1. Claude Design に依頼してデザインを受け取る
2. このディレクトリの該当画面フォルダに保存
3. `v<N>-spec.md` を `_template.spec.md` からコピーして埋める
4. Claude Code に「`design/<画面>/v<N>-spec.md` と `v<N>-{desktop,mobile}.png` を参照して `apps/web/src/app/.../page.tsx` を実装」と依頼
5. 実装が落ち着いたら本ディレクトリの差分も一緒にコミット（PR で「v1 → v2 の意図」が分かるように）

## なぜ実装と一緒に管理するのか

- デザイン履歴の追跡可能性（どの commit でどんな見た目だったか）
- 将来「v2 を起こすとき v1 を Claude Design に再投入する」ような運用に対応
- レビュアーが PR の「実装の根拠」を 1 つの場所で確認できる

## 関連ドキュメント

- ブランド・ルックの規約: `/DESIGN.md`
- 画面仕様書のテンプレ: `./_template.spec.md`
- 当日の運用台本: `/docs/demo-flow.md`
