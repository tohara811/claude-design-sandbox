# Ramen Diary デザイン規約

このドキュメントは、Claude Design / Claude Code が出力する UI が、Ramen Diary というプロダクトの**ブランド性**を保ったものになるよう、判断基準を明文化したものです。

`AGENTS.md` がコーディング規約、`CLAUDE.md` がリポジトリの全体像、本ドキュメントが**ブランド・トーンの規約**です。

## 1. ブランドステートメント

> 食欲を喚起する暖かい紙質感、Letterboxd の密度を持ったグリッド、写真主役の視覚体験。

このアプリは「食べたラーメンを記録する Letterboxd」という設計コンセプトであり、汎用的な SaaS ダッシュボードや一般的な飲食店アプリではありません。**暖かさ・密度・食欲・記憶性**を 4 つの軸として常に意識してください。

## 2. カラー

### 必ず CSS 変数 / semantic クラス経由で

実装の単一ソースは `apps/web/src/app/globals.css` の `:root` ブロックと、`apps/web/src/lib/tokens.ts`。

| 役割 | 変数 | おおよその色 | 使いどころ |
| :--- | :--- | :--- | :--- |
| 背景 | `--background` | 暖色クリーム | ページ全体の地 |
| 前景 | `--foreground` | 醤油色のダークブラウン | テキスト基本色 |
| プライマリ | `--primary` | 醤油オレンジ（朱寄り） | CTA、強アクセント、評価バッジの高評価 |
| セカンダリ | `--secondary` | 海苔・葱の深緑 | サブアクセント、補助情報 |
| ミュート | `--muted` | グレージュ | プレースホルダー文字、非アクティブ |
| アクセント | `--accent` | 麺の小麦色 | 装飾的なハイライト |
| カード | `--card` | 純白 | パネル・カード地 |
| ボーダー | `--border` | 淡い小麦色 | 区切り線、入力枠 |

### ❌ やってはいけない色の使い方

- `bg-gray-*` / `bg-slate-*` / `bg-zinc-*` の Tailwind パレットを直接書く。必ず `bg-muted` / `bg-card` / `border-border` 等の semantic を使う
- 純黒 (`#000`) / 純白 (`#fff`) の使用（写真の上の白文字を除く。後述）
- 汎用 SaaS パレット（`indigo`, `sky` プライマリ、Stripe 系の青紫）を Ramen Diary のプライマリに重ねる
- 醤油オレンジを装飾的に多用（小さなアイコンの背景、罫線、テキスト本文等）。CTA とラベルに限定

### ✅ プライマリ（醤油オレンジ）の正しい使い方

- 「投稿する」「探す」「保存する」等の**1 画面 1 主動 CTA**
- 評価バッジの 4.5 以上（高評価のハイライト）
- アクティブ状態の選択チップ / セグメント

## 3. タイポグラフィ

| 役割 | フォント変数 | 使用クラス例 |
| :--- | :--- | :--- |
| ページタイトル | `font-display`（Playfair Display） | `font-display text-4xl md:text-6xl font-black` |
| セクション見出し | `font-display` | `font-display text-2xl md:text-3xl font-bold` |
| サブヘッダ | `font-sans`（Inter） | `text-xl font-semibold` |
| 本文（日本語含む） | `font-jp`（Noto Sans JP） | `text-base text-foreground/85` |
| キャプション | デフォルト | `text-sm text-muted-foreground` |
| ラベル / オールキャップ | デフォルト | `text-[10px] font-semibold uppercase tracking-[0.15em]` |

### ❌ やってはいけない

- 見出しに `font-sans`（Inter）を使う → セリフ vs サンセリフの対比が消える
- 全文に `font-display`（Playfair）を使う → 可読性低下
- 日本語テキストに `font-sans` だけ指定 → 標準 Inter は日本語フォールバックに弱い、必ず `font-jp` を含める

## 4. レイアウト・密度

### 角丸

- **基本: `rounded-md`〜`rounded-lg`**（`--radius: 0.375rem`）
- カード・パネル: `rounded-lg`
- ボタン CTA・チップ: `rounded-full`（Letterboxd 風の pill）
- 評価バッジ: `rounded-sm`（四角バッジ）

### ❌ やってはいけない

- `rounded-3xl` / `rounded-[2rem]` 級のふんわり角丸を多用する → 食事の真剣さ・記録の永続性が消える
- 全要素を `rounded-full` にする → グニャグニャした印象になり、Letterboxd の密度感と矛盾

### 余白・グリッド密度

- セクション間: `space-y-12` 〜 `space-y-20`
- カード内: `gap-3` 〜 `gap-4`
- グリッドギャップ: `gap-3` 〜 `gap-6`
- コンテナ最大幅: `max-w-7xl mx-auto`
- 横 padding: `px-4 lg:px-8`

**密度は高めに保つ**。スカスカの「モダン SaaS」風 LP ではなく、Letterboxd のように情報が詰まった見せ方を優先する。

## 5. 写真・画像

- 料理写真は **正方形** (`aspect-square`)
- 店舗ヒーローは **3:4 縦長** または **16:9 横長**
- アバターは **円形** (`rounded-full`)
- 写真の上にテキストを乗せる場合は必ず `bg-gradient-to-t from-black/70 via-black/30 to-transparent` を重ねる
  - 写真の上だけは**白文字 (`text-white`) を使って OK**
- `<Image>` の `alt` は必ず指定。装飾画像でも空文字 `alt=""` を明示

## 6. インタラクション

- すべての押下要素に `cursor-pointer`（shadcn `Button` 基底は対応済み）
- hover トランジションは `transition-colors duration-200` 程度
- スケール変化は写真の `group-hover:scale-105` 程度（控えめ）
- ❌ 過剰な bounce / spring / large scale アニメーション

## 7. コンポーネント利用ルール

### 必ず既存を再利用

| シーン | 使うもの |
| :--- | :--- |
| 評価表示 | `<RatingBadge rating={...} />`（星アイコン羅列禁止） |
| ジャンル表示 | `<GenreTag genre={...} />`（カラーは genre 別、写真上は `variant="on-image"`） |
| 数値統計 | `<StatBlock label value unit icon />` |
| セクションヘッダー | `<SectionHeader title subtitle href />` |
| 投稿カード | `<PostCard post={...} />` |
| 店舗カード | `<RestaurantCard restaurant={...} />` |
| メニューカード | `<MenuCard menu={...} />` |
| レビュー | `<ReviewItem post={...} />` |
| ボタン | `<Button>` (shadcn) |
| 入力 | `<Input>` / `<Select>` / `<Textarea>` (shadcn) |
| ダイアログ・モバイルメニュー | `<Sheet>` (shadcn) |
| アバター | `<Avatar>` (shadcn) |

### ❌ やってはいけない

- `<button>` を直書きする（必ず shadcn `<Button>`）
- 評価を「★★★★☆」のような絵文字 / Unicode で表現する
- inline style (`style={{ color: "#F08020" }}`) を書く（必ず class）

## 8. アイコン

- 基本: `lucide-react`
- ブランドアイコン（GitHub / X / LinkedIn / Instagram）: lucide-react で **deprecated** 扱いのため、`apps/web/src/components/Footer.tsx` のような inline SVG コンポーネントで自前定義

## 9. 「やらない」リスト

このアプリで**やらないこと**の一覧:

- ダークモード（ライトテーマ専用。`<html className="dark">` を付けない）
- ガラスモーフィズム（`backdrop-blur` の多用、半透明の重ね合わせ）
- 純黒・純白の地（写真の上を除く）
- 過剰なグラデーション背景（地色は単色クリーム）
- 絵文字を装飾として羅列（タイトル中の単発装飾は許容）
- 「Modern SaaS Dashboard」「Startup Landing Page」風の構図
- 円グラフ / ドーナツチャート（バー / ヒートマップ系を優先）
- スプリングアニメーション、要素のバウンス
- パンくず（このアプリの階層は浅いので不要）

## 10. AI への指示で迷ったら

Claude Design / Claude Code に依頼するとき、プロンプト末尾に下記を付けると逸脱が減ります:

> 規約は `AGENTS.md`、ブランドルールは `DESIGN.md` を厳守してください。`bg-gray-*` 等の Tailwind 直接パレットや `<button>` 直書き、汎用 SaaS 風のデザインは出さないでください。
