# 画面: 投稿作成 (`/posts/new`)

## 画面ルート

`/posts/new`（実装先 `apps/web/src/app/posts/new/page.tsx`）

> 現状はプレースホルダー。本仕様書をもとに実体に書き換える前提。

## 役割

ユーザー（`currentUser`）が、訪問したラーメン店での体験を 1 件投稿する画面。送信すると `PostsProvider` に追加され、ホーム / プロフィール / 該当店舗詳細にリアルタイム反映される。**勉強会ライブデモのメイン題材**。

## 主要ユーザー操作

1. 店舗を選ぶ（既存 15 店舗から）
2. メニュー名を入れる（任意で、選んだ店舗の `menuItems` から候補表示）
3. 1〜5 の評価を選ぶ（四角バッジを横並びでクリック）
4. コメントを書く（50〜150 文字目安）
5. 訪問日を選ぶ（デフォルト: 今日）
6. 写真をアップロード（任意・ライブデモではフェイクで OK）
7. 「投稿する」を押す → ホームへ遷移

## レイアウト概要

```
+--------------------------------------------------+
| Header                                            |
+--------------------------------------------------+
| ページタイトル「一杯を記録する」                    |
|  サブ「食べたラーメンを書き残す」                   |
+--------------------------------------------------+
| Card: 入力フォーム                                 |
|  - 訪問店舗 [Select]                              |
|  - メニュー名 [Input]                             |
|  - 評価 [RatingPicker: 1〜5 の四角バッジ]         |
|  - コメント [Textarea]                            |
|  - 訪問日 [Input type=date]                       |
|  - 写真 [Drop area]                               |
+--------------------------------------------------+
| 下部: アクション                                   |
|  - [Button primary] 投稿する                      |
|  - [Button ghost] 下書き保存（機能はダミー）      |
+--------------------------------------------------+
| Footer                                            |
+--------------------------------------------------+
```

## 使用コンポーネント

### 既存（再利用）

- `<Header />` / `<Footer />`（layout で自動適用済み）
- shadcn/ui: `<Button>`, `<Input>`, `<Select>`, `<Card>`, `<Textarea>` ※ Textarea は未追加なら shadcn から `npx shadcn add textarea` で追加
- `<RatingBadge rating={...} size="lg" />` — 1〜5 を横並びで描画して、クリック式の選択にする

### 新規

- `<RatingPicker value onChange />` — 1〜5 のラジオ的な四角バッジ群。`RatingBadge` の上に薄くラジオレイヤを乗せる
- `<PostFormClient />` — `"use client"`、フォーム本体（page.tsx は Server で thin wrap）

## データ

- 入力:
  - `restaurants` (`@/data/restaurants`) — 店舗 Select の選択肢
  - `currentUser` (`@/data/current-user`) — `userId` に当てる
- 状態:
  - `usePosts().addPost` — 新規投稿の追加
  - フォーム値は Client Component 内の `useState`

## 遷移・副作用

- 送信成功時:
  1. `addPost({ id: crypto.randomUUID(), userId: currentUser.id, ...formValues, image: ramenPlaceholder(`post-${id}`), createdAt: new Date().toISOString(), likeCount: 0 })`
  2. `router.push("/")` でホームへ
- 送信失敗時: 当面は `alert()` で OK（ライブデモなのでバリデーション最小）

## a11y

- ランドマーク: `<main>`, `<form aria-labelledby="form-title">`
- 各 input に `<label htmlFor>` か `aria-label`
- 評価は **radiogroup**（`role="radiogroup"` + 各バッジに `role="radio" aria-checked`）
- すべてのインタラクティブ要素に `cursor-pointer`（`<Button>` 基底済み）

## ブランド・トーン（DESIGN.md 準拠）

- カラー: semantic class（`bg-card`, `text-foreground`, `border-border`, CTA は `bg-primary`）
- フォーム枠: `rounded-md` 〜 `rounded-lg`、CTA は `rounded-full`
- 「投稿する」CTA だけが醤油オレンジ。下書き保存は ghost（`<Button variant="ghost">`）
- フォーム全体は max-w-2xl 程度に絞り、左右に余白
- 余裕があれば、選んだ店舗のヒーロー写真を Card 上部のサムネイルで添える

## デザイン参照画像

当日 Claude Design で生成して以下に置く:

- `./v1-desktop.png`
- `./v1-mobile.png`

## 実装メモ

- Server / Client 分離:
  - `page.tsx` (Server): h1 と Card の枠だけ。中身の `<PostFormClient />` を import
  - `PostFormClient.tsx` (Client): フォームのインタラクション、状態管理、送信
- 写真アップロード: ライブデモ用にはファイル選択 UI のみ、実体はランダム placeholder を割り当てる
- 投稿の `image` フィールド: `ramenPlaceholder(crypto.randomUUID())` で seed ベースの画像を割り当てれば、5 枚のラーメン画像プールからランダムに出る

## 完了条件

- [ ] フォーム入力 → 送信 → ホームのトップに新規投稿が出る
- [ ] ホーム以外（プロフィール / 該当店舗詳細）にも反映される（Context 連動）
- [ ] PC とモバイルで崩れない
- [ ] DESIGN.md の「やらない」リストに該当する要素が無い
- [ ] `pnpm lint` / `pnpm build` が通る
