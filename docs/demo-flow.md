# 勉強会デモフロー

このドキュメントは「Claude Design でデザイン → Claude Code で実装 → Cloudflare Workers にデプロイ」の流れをライブで見せるための台本です。当日この通り進めれば、プロンプト忘れや判断迷子を防げます。

## 0. 当日の目標

**画面5「投稿作成ページ（`/posts/new`）」をゼロから実装してデプロイするまで**を 15〜20 分のライブで通す。

`apps/web/src/app/posts/new/page.tsx` は現在プレースホルダー。これを実体に書き換える。

## 1. 事前準備チェックリスト（前日まで）

- [ ] `main` ブランチが最新
- [ ] `pnpm install` 済み
- [ ] `pnpm dev` がローカルで起動できる
- [ ] http://localhost:3000 が表示される
- [ ] Cloudflare ダッシュボードにログイン済み（Workers & Pages へすぐ行ける状態）
- [ ] `https://claude-design-sandbox.<account>.workers.dev`（本番）が表示される
- [ ] `git status` がクリーン
- [ ] `pnpm lint` が通る
- [ ] ターミナルのフォントサイズ 16pt 以上、VSCode の zoom 1.5×、ブラウザ 100%
- [ ] DevTools を別ウィンドウで開けるか確認
- [ ] **巻き戻し用の commit ハッシュをメモ**（本番デモ前最後の安定点）

## 2. デモ全体の流れ（15〜20 分）

| Step | 時間 | 内容 |
| :---: | :---: | :--- |
| 1 | 3 分 | 既存テンプレを紹介・`/posts/new` がプレースホルダーなのを見せる |
| 2 | 3 分 | Claude Design でモック生成 |
| 3 | 2 分 | デザイン受け入れ（`design/posts-new/v1.png` に保存） |
| 4 | 5 分 | Claude Code に実装依頼 |
| 5 | 2 分 | ローカル動作確認 |
| 6 | 3 分 | push → Workers Builds で自動デプロイ → 本番でモバイル含めて確認 |

## 3. Step 別のプロンプト・コマンド

### Step 2 — Claude Design へのプロンプト

> ラーメン日記アプリ「Ramen Diary」の投稿作成画面をデザインしてください。
>
> **ブランド・スタイル**
> - ライトテーマ、和紙風の暖色クリーム背景、醤油オレンジを CTA に
> - Letterboxd のような密度感、四角い評価バッジ
> - 控えめな角丸（半径 6px 程度）、ふんわり丸めない
> - フォント: 見出しは Playfair Display、本文は Noto Sans JP
>
> **入力項目**
> 1. 訪問店舗（プルダウン or 検索付きセレクト）
> 2. メニュー名（テキスト入力）
> 3. 評価（1〜5 の四角バッジを横並びクリック式）
> 4. コメント（テキストエリア、3〜4 行分）
> 5. 写真アップロード（ドラッグ&ドロップ枠）
> 6. 訪問日（日付入力）
>
> **下部**
> - 「投稿する」CTA（醤油オレンジの大きめボタン）
> - サブで「下書き保存」（ゴースト）
>
> アスペクト比は 9:16（モバイル）と 16:10（PC）の両方を出力してください。

### Step 3 — 受け取った画像の保存

```bash
# 受け取った PNG をリポジトリへ
mv ~/Downloads/posts-new-mobile.png design/posts-new/v1-mobile.png
mv ~/Downloads/posts-new-desktop.png design/posts-new/v1-desktop.png

# 既存仕様書を最新版として確認
cat design/posts-new/v0-spec.md
```

### Step 4 — Claude Code へのプロンプト（コピペ用）

> `apps/web/src/app/posts/new/page.tsx` をプレースホルダーから実装に置き換えてください。
>
> 仕様: `design/posts-new/v0-spec.md` を参照。デザインモック: `design/posts-new/v1-desktop.png` と `design/posts-new/v1-mobile.png`。
>
> 規約: `AGENTS.md`、ブランド: `DESIGN.md` を厳守。Server Component を基本に、フォーム部分は Client Component に分離してください。送信は `usePosts().addPost()` を呼び、成功後に `router.push("/")` でホームへ遷移します。投稿 ID は `crypto.randomUUID()`、`createdAt` と `visitedAt` は現在時刻。
>
> 既存の shadcn/ui (`Input`, `Select`, `Button`, `Card`) と shared コンポーネント (`RatingBadge`, `GenreTag`) を必ず利用してください。`<button>` 直書きや inline style は禁止。

### Step 5 — ローカル動作確認

```bash
pnpm dev
# http://localhost:3000/posts/new を開く
# フォームに入力 → 送信 → ホームに遷移 → 新規投稿がトップに表示されることを確認
```

### Step 6 — push & デプロイ

```bash
git add -A
git commit -m "feat: implement posts/new page (live demo)"
git push origin main  # or デモ用ブランチ
```

Cloudflare ダッシュボード → Workers & Pages → `claude-design-sandbox` → Builds でビルド進行を見せる。完了後 `*.workers.dev` で:

- スマホサイズでフォーム動作確認
- DevTools で Network タブを開き、エラーがないことを確認

## 4. ⚠️ トラブルシューティング

| 症状 | 即対応 |
| :--- | :--- |
| `pnpm dev` がエラー | `rm -rf apps/web/.next && pnpm dev` |
| 画像が出ない | `next.config.ts` の `images.unoptimized: true` を確認 |
| Hot reload が止まる | ターミナルで Ctrl+C → `pnpm dev` 再起動 |
| Worker デプロイ失敗 | Cloudflare ダッシュボードの Builds ログを確認、Build command が `pnpm run build:cf` か確認 |
| プリフェッチ 404 | OpenNext 移行後は発生しないはず。発生したら Ctrl+Shift+R でブラウザキャッシュクリア |
| Claude Code が変なコードを出す | プロンプトに「`AGENTS.md` と `DESIGN.md` を再読してください」と追記して再依頼 |
| 時間が足りなくなりそう | フォームのバリデーションを省略し、`crypto.randomUUID()` で雑に作る方針へ |

## 5. 巻き戻し用セーフポイント

デモ前に必ずメモ:

```bash
git log --oneline -1
# 例: ★ 3feb113 (origin/main, main) Merge pull request #1 from tohara811/migrate/opennext
```

万が一の巻き戻し:

```bash
# ローカルだけ戻す
git reset --hard <hash>

# 既に push 済みで本番に出てしまった場合
git revert <bad-commit>
git push origin main
```

## 6. デモ配信時の Tips

- ターミナルとブラウザの行き来は最小限に。両方を画面分割で常時表示
- Claude Design / Claude Code のチャット欄は事前に「ブランクで開いた」状態にしておく
- 入力するプロンプトは本ドキュメントの該当節からコピペで OK（誤字や思考停止を防ぐ）
- 観客への解説と作業を**並走させない**。「いまから〇〇します」→ 作業 → 結果を見せる、のリズム
- Claude 出力を待つ間は、なぜこの構成にしたか・設計判断の解説をする

## 7. デモ後のあと処理

- デモ用ブランチ / コミットの整理（必要に応じて `git revert` or `git reset`）
- 当日に追加した投稿データはリロードで消えるので特に対処不要（localStorage 連携していないため）
- 質疑応答時は本ドキュメントを画面共有しながら回答すると話の脱線を防げる
