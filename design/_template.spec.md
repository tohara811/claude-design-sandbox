# 画面: <画面名 / 例: 投稿作成>

## 画面ルート

`/...`（実装先 `apps/web/src/app/.../page.tsx`）

## 役割

（この画面が何を達成するのか。2〜3 文で。）

## 主要ユーザー操作

（例: 「店舗を選ぶ → 評価を付ける → コメントを書く → 投稿する」）

## レイアウト概要

上から順に書く:

1. **<セクション名>**: <内容と意図>
2. **<セクション名>**: ...

## 使用コンポーネント

### 既存（再利用）

- `<Header />` / `<Footer />`（layout で自動適用済み）
- `<RatingBadge rating={number} size?="sm"|"md"|"lg" />` — 評価バッジ
- `<GenreTag genre variant?="default"|"on-image" />` — ジャンルチップ
- `<SectionHeader title subtitle? href? linkLabel? />` — セクションタイトル
- `<StatBlock label value unit? icon? />` — 数値統計
- `<RestaurantCard restaurant />` / `<PostCard post />` / `<MenuCard menu />` / `<ReviewItem post />`
- shadcn/ui: `<Button>`, `<Input>`, `<Select>`, `<Sheet>`, `<Avatar>`, `<Card>`, `<ScrollArea>`, `<Separator>`, `<Badge>`

### 新規（必要なら）

- `<コンポーネント名>` — 仕様: <props と挙動>

## データ

- 入力:（例: `data/restaurants.ts` の `restaurants`、`usePosts().posts`）
- 状態:（例: `usePosts().addPost`、`useState` でフォームローカル）

## 遷移・副作用

- 送信後: <例: `router.push("/")` でホームへ>
- エラー時: <例: トースト or alert で通知>

## a11y

- ランドマーク: `<main>`、必要なら `<form aria-labelledby="...">`
- すべてのインタラクティブ要素: `cursor-pointer`（`<Button>` 基底済み）
- 画像: `alt` 必須、装飾画像なら `alt=""` 明示
- フォーカス順序: 上から下、`Tab` で全インタラクティブ要素を網羅

## ブランド・トーン（DESIGN.md 準拠）

- カラーは semantic class のみ（`bg-card` / `text-foreground` / `border-border` / `bg-primary` 等）
- 角丸は `rounded-md`〜`rounded-lg` 基本、CTA とチップは `rounded-full`
- 写真の上のテキストは `bg-gradient-to-t from-black/70` を必ず重ねる
- 醤油オレンジ（`bg-primary`）は **1 画面に主動 CTA 1 つだけ**

## デザイン参照画像

- ![v1 desktop](./v1-desktop.png)
- ![v1 mobile](./v1-mobile.png)

## 実装メモ

- Server / Client 分離方針:（例: 「page.tsx は Server。フォームのインタラクションは Client Component に分離」）
- TODO / 未確定:（例: 「写真アップロードのストレージはまだ決まっていないので UI のみで OK」）

## 完了条件

- [ ] PC とモバイルの両ブレークポイントで崩れない
- [ ] DESIGN.md の「やらない」リストに該当する要素が無い
- [ ] `pnpm lint` が通る
- [ ] `pnpm build` が通る
- [ ] ローカルで動作確認済み
