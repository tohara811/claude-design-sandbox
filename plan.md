# 「食べたラーメン日記」アプリ 実装計画書

## 0. このドキュメントの目的

本ドキュメントは、社内勉強会(テーマ: Claude Design)のライブデモ用Webアプリを実装するための計画書です。Claude Codeがこの計画書を読み、自律的に実装を進められることを目的としています。

ライブデモ当日は **画面5「投稿作成ページ」をClaude Designでデザイン→Claude Code Handoff→デプロイの流れでライブ実装**するため、**画面5は未実装で残してください**。それ以外の画面1〜4を事前実装します。

> **前提**: 本計画はこのリポジトリ（`claude-design-sandbox`）の現構成を起点に拡張する想定で書かれています。リポジトリは Next.js 16 + Tailwind CSS v4 + shadcn/ui を Cloudflare Pages（`@cloudflare/next-on-pages` / Edge Runtime）にデプロイする構成のモノレポです。詳細は `AGENTS.md` / `CLAUDE.md` を参照してください。

## 1. プロダクト概要

### 1.1 コンセプト

- 「Letterboxd × ラーメン日記」: 観た映画を記録するLetterboxdの体験を、食べたラーメンの記録に転用したコンシューマー向けアプリ
- 自分が食べたラーメンを記録し、評価し、リスト化し、他のユーザーと共有する
- 写真・評価・タグ・統計が主役

### 1.2 デザインの方向性

- **ライト基調**（ラーメンに合う温かみのある明るさ）
- ベース背景は和紙・生成りの暖色クリーム（麺と丼の縁を意識）
- アクセントカラーは醤油オレンジ（朱寄り）で食欲を喚起、海苔・葱の深緑をセカンダリに
- 写真（=ラーメン）中心のグリッドレイアウトで、写真上のテキストは黒グラデーション + 白文字で読ませる
- タイポグラフィにこだわる（セリフ系の見出し + サンセリフの本文の対比）
- Letterboxd の「四角い評価バッジ」「グリッド密度」を踏襲しつつ、明るい和の色調で食の温かみを演出

## 2. 技術スタック

| カテゴリ | 採用技術 | 備考 |
|---|---|---|
| フレームワーク | Next.js 16 (App Router) | Edge Runtime 強制 |
| 言語 | TypeScript (strict) | |
| スタイリング | Tailwind CSS v4 | CSS-first設定（`@theme` ブロック） |
| UIライブラリ | shadcn/ui | New York スタイル |
| アイコン | lucide-react | ブランドアイコンは inline SVG（lucide では deprecated のため） |
| フォント | next/font (Google Fonts) | 見出し: Playfair Display, 本文: Inter, 日本語: Noto Sans JP |
| 状態管理 | React Context + useState | 投稿追加用に最小限 |
| 永続化 | localStorage (任意) | 投稿のリロード永続化 |
| ホスティング | Cloudflare Pages（`@cloudflare/next-on-pages`） | Edge Runtime デプロイ |
| パッケージマネージャ | pnpm (Workspaces) + Turborepo | |
| Node.js | 20.x LTS | |

### 2.1 Edge Runtime 強制の必須事項

Cloudflare Pages 上で動作させるため、**すべての `page.tsx` / `layout.tsx` で Edge Runtime を明示宣言**します。

```typescript
// すべての page.tsx / layout.tsx の冒頭で必須
export const runtime = "edge";
```

`next.config.ts` 側で特別な output 設定は不要です（`@cloudflare/next-on-pages` がビルド時に Edge Function に変換します）。

### 2.2 Edge Runtime での制約と対応

- API Routes / Server Actions は **使わない**（このアプリは静的データのみで完結する想定。Edge Runtime 上では動くが、勉強会の趣旨から外れるため避ける）
- `cookies()` / `headers()` / `useSearchParams()` 等のリクエストごとの動的 API は使わない
- 動的ルート（`[id]`）は Edge Function として on-demand に配信される（Next.js 16 では Edge Runtime と `generateStaticParams` は併用不可）
- データはビルド時に決まる静的なもの（モックを import するだけ）
- Client Component で `useState` を使った状態管理は OK（投稿追加など）
- `next/image` は Cloudflare 環境で動かすため、`images.unoptimized: true` を `next.config.ts` で指定する

```typescript
// apps/web/next.config.ts に追記
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: { unoptimized: true },
};

export default nextConfig;
```

## 3. ディレクトリ構造

モノレポ構成のため、アプリ本体は `apps/web/` 配下にあります。本計画で増やすファイルはすべて `apps/web/src/` を起点とします。

```text
claude-design-sandbox/                # リポジトリルート
├── apps/
│   └── web/                          # @next-hono-d1-template/web
│       ├── public/
│       │   └── images/
│       │       ├── ramen/            # ラーメン写真(15〜30枚)
│       │       ├── shops/            # 店舗外観(10〜15枚)
│       │       └── avatars/          # ユーザーアバター(5〜8枚)
│       ├── src/
│       │   ├── app/
│       │   │   ├── layout.tsx                # ルートレイアウト・フォント・Header/Footer 適用
│       │   │   ├── page.tsx                  # 画面1: ホーム(タイムライン)
│       │   │   ├── globals.css               # Tailwind & テーマ変数
│       │   │   ├── restaurants/
│       │   │   │   ├── page.tsx              # 画面4: 店舗探索
│       │   │   │   └── [id]/
│       │   │   │       └── page.tsx          # 画面2: 店舗詳細
│       │   │   ├── profile/
│       │   │   │   └── page.tsx              # 画面3: 自分のプロフィール
│       │   │   └── posts/
│       │   │       └── new/
│       │   │           └── page.tsx          # 画面5: 投稿作成(プレースホルダーのみ)
│       │   ├── components/
│       │   │   ├── Header.tsx                # 既存。Ramen Diary 用に改修
│       │   │   ├── Footer.tsx                # 既存。Ramen Diary 用に改修
│       │   │   ├── ui/                       # shadcn/ui コンポーネント
│       │   │   ├── post/
│       │   │   │   ├── PostCard.tsx          # 投稿カード(タイムライン用)
│       │   │   │   └── PostGrid.tsx          # 投稿グリッド(プロフィール用)
│       │   │   ├── restaurant/
│       │   │   │   ├── RestaurantCard.tsx    # 店舗カード(探索用)
│       │   │   │   ├── MenuCard.tsx          # メニューカード
│       │   │   │   └── ReviewItem.tsx        # レビュー1件
│       │   │   ├── shared/
│       │   │   │   ├── RatingBadge.tsx       # 評価バッジ(Letterboxd風)
│       │   │   │   ├── GenreTag.tsx          # ジャンルタグ
│       │   │   │   └── StatBlock.tsx         # 数値統計表示
│       │   │   └── providers/
│       │   │       └── PostsProvider.tsx     # 投稿管理 Context
│       │   ├── data/
│       │   │   ├── restaurants.ts            # 店舗マスタ
│       │   │   ├── posts.ts                  # 投稿一覧
│       │   │   ├── users.ts                  # ユーザーマスタ
│       │   │   ├── current-user.ts           # ログイン中ユーザー(固定)
│       │   │   └── types.ts                  # 型定義
│       │   └── lib/
│       │       └── utils.ts                  # cn() 等（既存）
│       ├── next.config.ts
│       ├── package.json
│       └── tsconfig.json
├── packages/
│   └── shared/                       # @next-hono-d1-template/shared（共有型置き場・任意）
├── package.json                      # ルート
├── pnpm-workspace.yaml
└── turbo.json
```

## 4. デザインシステム

### 4.1 カラーパレット

リポジトリの `globals.css` は Tailwind CSS v4 の `@theme` ブロック + `:root` / `.dark` で CSS 変数を定義する流儀になっています（色は `oklch()` で記述）。Ramen Diary は **ライトテーマを基本**とするので、`:root` を上書きしてください（`.dark` はフォールバックとして残しても OK）。

```css
/* apps/web/src/app/globals.css の :root を以下で上書き */
:root {
  /* ベース: 和紙・生成りの白。麺と丼の縁を意識した暖色クリーム */
  --background: oklch(0.975 0.015 85);
  --foreground: oklch(0.22 0.03 50);

  /* カード・パネル: 純白の丼 */
  --card: oklch(1 0 0);
  --card-foreground: oklch(0.22 0.03 50);

  /* ポップアップ */
  --popover: oklch(1 0 0);
  --popover-foreground: oklch(0.22 0.03 50);

  /* プライマリ: 醤油オレンジ（朱寄りの濃いめ） */
  --primary: oklch(0.62 0.18 45);
  --primary-foreground: oklch(0.99 0.01 85);

  /* セカンダリ: 海苔・葱の深緑 */
  --secondary: oklch(0.42 0.08 165);
  --secondary-foreground: oklch(0.98 0.015 85);

  /* ミュート: グレージュ */
  --muted: oklch(0.94 0.015 80);
  --muted-foreground: oklch(0.45 0.02 60);

  /* アクセント: 麺の小麦色 */
  --accent: oklch(0.92 0.05 80);
  --accent-foreground: oklch(0.22 0.03 50);

  /* 危険: 七味の赤 */
  --destructive: oklch(0.55 0.22 25);
  --destructive-foreground: oklch(0.99 0.01 85);

  /* ボーダー: 淡い小麦色 */
  --border: oklch(0.88 0.02 80);
  --input: oklch(0.92 0.015 80);
  --ring: oklch(0.62 0.18 45);

  /* チャート */
  --chart-1: oklch(0.62 0.18 45);
  --chart-2: oklch(0.55 0.1 165);
  --chart-3: oklch(0.72 0.12 85);
  --chart-4: oklch(0.55 0.2 15);
  --chart-5: oklch(0.55 0.15 230);

  --radius: 0.375rem;              /* 控えめな角丸 */
}
```

**`<html>` には `className="dark"` を付けない**でください（ライトテーマがデフォルト）。写真の上に置く要素（店舗詳細 Hero やカードのオーバーレイ等）は、黒のグラデーション + 白文字で読ませる方式を維持します。

### 4.2 タイポグラフィ

`apps/web/src/app/layout.tsx` の `next/font` を Geist 系から下記に差し替えます。

```typescript
// apps/web/src/app/layout.tsx
import { Playfair_Display, Inter, Noto_Sans_JP } from "next/font/google";

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["400", "700", "900"],
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
});

const notoSansJP = Noto_Sans_JP({
  subsets: ["latin"],
  variable: "--font-jp",
  weight: ["400", "500", "700"],
});
```

`globals.css` の `@theme` ブロックで Tailwind 側にもエイリアスしておきます。

```css
@theme {
  /* 既存項目に追加 */
  --font-display: var(--font-display);
  --font-sans: var(--font-sans);
  --font-jp: var(--font-jp);
}
```

タイポスケール:
- h1 (ページタイトル): `font-display`, `text-4xl ~ text-6xl`, `font-black`
- h2 (セクション): `font-display`, `text-2xl ~ text-3xl`, `font-bold`
- h3: `font-sans`, `text-xl`, `font-semibold`
- body: `font-jp`（日本語）or `font-sans`, `text-base`
- caption: `text-sm`, `text-muted-foreground`

### 4.3 スペーシング・レイアウト

- コンテナ最大幅: `max-w-7xl mx-auto`（1280px）
- 横padding: モバイル `px-4`, デスクトップ `lg:px-8`
- セクション間: `space-y-12` または `space-y-16`
- グリッドギャップ: `gap-4` 〜 `gap-6`

### 4.4 共通コンポーネント仕様

#### RatingBadge
```typescript
type RatingBadgeProps = {
  rating: number;        // 0.0 〜 5.0
  size?: "sm" | "md" | "lg";
};
```
- 四角い背景（Letterboxd風）+ 数字を中央配置
- 評価値に応じて背景色がグラデーション（低=ミュート、高=プライマリ）
- 例: `4.5` → オレンジ背景、白字

#### GenreTag
```typescript
type GenreTagProps = {
  genre: "家系" | "二郎系" | "煮干し系" | "中華そば" | "濃厚豚骨" | "つけ麺" | "汁なし";
  variant?: "default" | "outline";
};
```
- ジャンルごとに微妙に色が違うチップ
- 角丸 `rounded-full`、テキストは `text-xs uppercase tracking-wide`

#### StatBlock
```typescript
type StatBlockProps = {
  label: string;
  value: string | number;
  icon?: React.ReactNode;
};
```
- 大きな数値 + 小さなラベル
- プロフィール画面の「訪問店舗数」等で使用

## 5. ダミーデータ定義

### 5.1 型定義

```typescript
// apps/web/src/data/types.ts

export type Genre = "家系" | "二郎系" | "煮干し系" | "中華そば" | "濃厚豚骨" | "つけ麺" | "汁なし";

export type Restaurant = {
  id: string;
  name: string;
  nameKana: string;
  genre: Genre;
  area: string;              // 例: '東京・神保町'
  station: string;           // 例: '神保町駅 徒歩3分'
  address: string;
  hours: string;             // 例: '11:00 - 22:00'
  closedOn: string;          // 例: '日曜定休'
  heroImage: string;         // /images/shops/xxx.jpg
  description: string;       // 1〜2文の店舗紹介
  averageRating: number;     // 0.0〜5.0
  visitCount: number;        // 累計訪問者数
  wantToVisitCount: number;  // 「行きたい」追加数
  menuItems: MenuItem[];
  tags: string[];            // ['煮干し', '中太麺', '醤油'] 等
};

export type MenuItem = {
  id: string;
  name: string;
  price: number;
  image: string;
  description?: string;
  isSignature: boolean;      // 看板メニューフラグ
};

export type User = {
  id: string;
  name: string;              // 例: 'ラーメン太郎'
  handle: string;            // 例: '@ramen_taro'
  avatar: string;
  bio: string;
  visitedCount: number;
  postCount: number;
  followerCount: number;
  followingCount: number;
};

export type Post = {
  id: string;
  userId: string;
  restaurantId: string;
  menuName: string;
  rating: number;            // 0.0〜5.0
  comment: string;
  image: string;             // 投稿写真
  visitedAt: string;         // ISO date
  createdAt: string;         // ISO datetime
  likeCount: number;
};
```

複数アプリで共有する見込みがあるなら `packages/shared/src/` に置く選択肢もありますが、本案件はアプリ内完結で問題ないため `apps/web/src/data/` 配下に置きます。

### 5.2 データ件数の目安

| データ | 件数 | 補足 |
|---|---|---|
| 店舗 | 15件 | 都内・全国分散 |
| メニュー | 各店舗3〜5件 | 1件は `isSignature: true` |
| ユーザー | 6人 | うち1人が `currentUser` |
| 投稿 | 30件 | タイムライン・プロフィールで使い回し |
| 自分の投稿 | 12件 | プロフィールグリッド用 |

### 5.3 ダミー店舗例(参考)

```typescript
{
  id: "r-001",
  name: "中華そば 朝霧",
  nameKana: "ちゅうかそば あさぎり",
  genre: "中華そば",
  area: "東京・神保町",
  station: "神保町駅 徒歩3分",
  address: "東京都千代田区神田神保町1-X-X",
  hours: "11:00 - 15:00 / 17:30 - 21:00",
  closedOn: "日曜定休",
  heroImage: "/images/shops/asagiri.jpg",
  description: "昼夜で異なるスープを提供する神保町の名店。昼は淡麗醤油、夜は濃厚煮干し。",
  averageRating: 4.3,
  visitCount: 1247,
  wantToVisitCount: 893,
  menuItems: [
    {
      id: "m-001-1",
      name: "中華そば(醤油)",
      price: 950,
      image: "/images/ramen/asagiri-shoyu.jpg",
      description: "比内地鶏と煮干しの淡麗スープ",
      isSignature: true,
    },
    // ... 他4件
  ],
  tags: ["醤油", "淡麗", "比内地鶏", "煮干し"],
}
```

15店舗のラインナップ案（店名は架空）:
1. 中華そば 朝霧（中華そば・神保町）
2. 煮干し中華 縹（はなだ）（煮干し系・湯島）
3. 麺屋 北斗七星（家系・横浜）
4. ラーメン二郎風 雷蔵（二郎系・池袋）
5. 濃厚豚骨 海月（博多・吉祥寺）
6. つけ麺 砥石（つけ麺・新宿）
7. 担々麺 紅蓮（汁なし・神田）
8. 鶏白湯 月夜（濃厚豚骨ベース・恵比寿）
9. 札幌味噌 雪月花（味噌→濃厚豚骨）（中野）
10. 喜多方ラーメン 早苗（中華そば・池袋）
11. 油そば 黄昏堂（汁なし・高円寺）
12. 家系総本山 蒼月（家系・横浜）
13. 鴨だし中華そば 朔（中華そば・人形町）
14. 蝦油つけ麺 紗綾（つけ麺・銀座）
15. ジャンク二郎系 轟（二郎系・三田）

### 5.4 ダミー投稿コメント例

リアリティのため、コメントは以下のレベルで作成してください:

良い例:
> 「煮干しの香りが立っているのに後味はキレがあって不思議。麺はやや細めの中縮れで、スープによく絡む。チャーシューは低温調理タイプで肉の旨味がしっかり。卓上の山椒を入れると一気に表情が変わるのも面白い。」

悪い例（避けてください）:
> 「美味しかった!」

各投稿コメントは50〜150文字程度で、ラーメンの具体的な描写（スープ・麺・具材・卓上調味料・店内雰囲気のいずれか）を含めてください。

## 6. 画面仕様

各 `page.tsx` の冒頭には必ず `export const runtime = "edge";` を宣言してください。状態管理が必要な箇所は Client Component（`"use client"`）に分離し、`page.tsx` は Server Component として保ちます（AGENTS.md の規約に従う）。

### 画面1: ホーム(タイムライン) `/`

**配置先**: `apps/web/src/app/page.tsx`

現状は `{/* MAIN_CONTENT_PLACEHOLDER */}` のみ。ここを置き換えます。

#### 役割
アプリの顔。フォロー中ユーザーの最近の投稿を時系列で表示。

#### レイアウト

```
+--------------------------------------------------+
| Header (ロゴ・ナビ・検索アイコン・アバター)        |
+--------------------------------------------------+
| ヒーローセクション                                 |
|  - "今夜、何を食べる?" 風のキャッチコピー          |
|  - 大きな背景画像(おすすめ店舗 or 麺アップ写真)    |
|  - CTA: 「探す」「投稿する」                       |
+--------------------------------------------------+
| セクション: 「最近の投稿」                          |
|  - PostCard を縦に積む(モバイル) or 2カラム(PC)|
|  - 1カードに: 投稿画像・店名・評価・コメント・ユーザー|
|  - 「もっと見る」ボタン(機能はダミー)              |
+--------------------------------------------------+
| セクション: 「今週よく食べられている店」             |
|  - RestaurantCard を 3〜4列グリッド                |
|  - 各カードに: 店舗ヒーロー画像・店名・評価・ジャンル|
+--------------------------------------------------+
| セクション: 「あなたが好きそうな店」                |
|  - 同上のグリッド                                 |
+--------------------------------------------------+
| Footer                                            |
+--------------------------------------------------+
```

`Header` / `Footer` は **既に `layout.tsx` で適用されている**ので、`page.tsx` 内には書きません。`<main>` の中身だけを書いてください。

#### コンポーネント分解
- `Header`（共通・既存）
- `Footer`（共通・既存）
- `HeroSection`（この画面専用）
- `PostCard`（共通）
- `RestaurantCard`（共通）
- `SectionHeader`（共通: タイトル+「すべて見る」リンク）

### 画面2: 店舗詳細ページ `/restaurants/[id]`

**配置先**: `apps/web/src/app/restaurants/[id]/page.tsx`

#### 役割
店舗の情報・看板メニュー・最近のレビュー・自分の訪問記録を一望できる中核画面。

#### 注意: Edge Runtime と `generateStaticParams` は併用不可

Next.js 16 では `export const runtime = "edge";` を宣言したページで `generateStaticParams` を書くとビルドが失敗します（ページは Edge Function として on-demand に提供される）。本計画では Edge Runtime を優先し、`generateStaticParams` は実装しません。

```typescript
export const runtime = "edge";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  // ...
}
```

#### レイアウト

```
+--------------------------------------------------+
| Header                                            |
+--------------------------------------------------+
| ヒーロー: 全幅の店舗写真(高さ 50vh 程度)          |
|  オーバーレイ: 店名(大)・ジャンルタグ・エリア      |
+--------------------------------------------------+
| スタッツバー(横並び)                               |
|  - 平均評価 / 訪問者数 / 行きたい数               |
|  - アクションボタン: 「行った」「行きたい」「投稿」|
+--------------------------------------------------+
| 2カラム(PC)・縦積み(SP)                          |
|  左カラム(2/3):                                   |
|   - 店舗紹介文                                    |
|   - 「看板メニュー」セクション(MenuCard グリッド)  |
|   - 「最近のレビュー」(ReviewItem を5件)          |
|  右カラム(1/3):                                   |
|   - 基本情報カード(住所・営業時間・定休日・電話)  |
|   - 地図(画像でOK、実装不要)                     |
|   - タグ一覧                                      |
|   - 「自分の訪問記録」(訪問済みなら表示)          |
+--------------------------------------------------+
```

### 画面3: プロフィール `/profile`

**配置先**: `apps/web/src/app/profile/page.tsx`

#### 役割
自分（currentUser）の活動を集約表示。Letterboxd の自分ページ相当。

#### レイアウト

```
+--------------------------------------------------+
| Header                                            |
+--------------------------------------------------+
| プロフィールヘッダー                                |
|  - 横並び: アバター(大) + 名前・ハンドル・bio    |
|  - フォロワー数・フォロー数                        |
+--------------------------------------------------+
| スタッツ行(4つの StatBlock)                       |
|  - 訪問店舗数 / 食べた杯数 / 制覇ジャンル / 今月  |
+--------------------------------------------------+
| 「お気に入りの一杯 Top 4」セクション                |
|  - 4枚の投稿を横並び大きめカードで表示             |
+--------------------------------------------------+
| 「最近食べた」グリッド                              |
|  - 4〜6列のグリッド(写真メイン、Letterboxd風)     |
|  - hover で店名・評価バッジ表示                    |
+--------------------------------------------------+
| 「今年の食べた頻度」セクション                       |
|  - 月別バーグラフ(recharts)or                    |
|  - GitHubコントリビューション風ヒートマップ        |
+--------------------------------------------------+
```

### 画面4: 店舗探索 `/restaurants`

**配置先**: `apps/web/src/app/restaurants/page.tsx`

#### 役割
新しい店を発見する画面。フィルタ・ソート・検索。

#### レイアウト

```
+--------------------------------------------------+
| Header                                            |
+--------------------------------------------------+
| ページタイトル「店舗を探す」                        |
| 検索バー(機能は装飾のみ・状態管理は最小限でOK)    |
+--------------------------------------------------+
| フィルタバー(横並び)                              |
|  - ジャンルチップ(全選択 / 家系 / 二郎系 ...)    |
|  - エリアセレクト                                  |
|  - ソート(評価順/人気順/新着順)                  |
+--------------------------------------------------+
| 結果ヘッダー: 「15件の店舗」                        |
+--------------------------------------------------+
| 店舗グリッド                                       |
|  - RestaurantCard を 3〜4列グリッドで表示          |
|  - 各カード: 写真・店名・ジャンル・評価・エリア    |
+--------------------------------------------------+
```

フィルタ動作:
- ジャンルチップクリックで結果を絞り込む（Client Component で `useState`）
- ソートも同様
- すべて Client Side、URL クエリは使わなくて OK（`useSearchParams()` は Edge Runtime で扱いに注意があるため避ける）

### 画面5: 投稿作成 `/posts/new` ⚠ 未実装

**配置先**: `apps/web/src/app/posts/new/page.tsx`

**この画面は実装しないでください。** ライブデモで Claude Design を使ってゼロから作成します。

ただし、ホーム・店舗詳細から `/posts/new` へのリンクは仕込んでおいてください。リンク先のページとしては、以下のシンプルなプレースホルダーのみを設置します。

```tsx
// apps/web/src/app/posts/new/page.tsx
export const runtime = "edge";

export default function NewPostPage() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="text-center space-y-4">
        <h1 className="font-display text-3xl">投稿作成ページ</h1>
        <p className="text-muted-foreground">
          この画面は勉強会のライブデモで実装します。
        </p>
      </div>
    </div>
  );
}
```

## 7. 共通コンポーネントの実装方針

### Header（既存ファイルを改修）
- 配置: `apps/web/src/components/Header.tsx`（既存）
- 既存の "Design Sandbox" 表示を **"Ramen Diary" ブランドに置き換え**
- ロゴ（左）: アプリ名「Ramen Diary」（`font-display`）
- ナビゲーション（中央）: ホーム / 店舗を探す / プロフィール
- 右: 検索アイコン・「+投稿」ボタン（`/posts/new` リンク）・アバター
- モバイルではハンバーガーメニュー（shadcn/ui の `Sheet` を使用）
- インタラクティブ要素には `cursor-pointer` を必ず付与（AGENTS.md 規約）

### Footer（既存ファイルを改修）
- 配置: `apps/web/src/components/Footer.tsx`（既存）
- 既存のコピーライト + SNS リンクを Ramen Diary 用に書き換え
- 必要に応じてフッターナビ（利用規約・プライバシー等のダミー）を追加

### PostsProvider (Context)
- 配置: `apps/web/src/components/providers/PostsProvider.tsx`
- 投稿一覧を `useState` で管理
- `addPost(post)` メソッドで新規投稿を先頭に追加
- 投稿作成ページのデモ完了後、ホームに戻ると新しい投稿が見える、というオチを成立させるための仕込み
- `layout.tsx` で `<PostsProvider>` を `{children}` の周りに差し込む
- 初期データは `apps/web/src/data/posts.ts` から読み込む
- localStorage への永続化は **任意**（時間があれば実装、なければスキップ）

### CurrentUser
- `apps/web/src/data/current-user.ts` でログイン中ユーザーを1人固定で定義
- 全画面でこのユーザーが「自分」として扱われる

## 8. 画像の準備

### 画像調達ガイドライン

- **Unsplash 等の商用利用可フリー素材**を使用
- 各画像は `apps/web/public/images/` 配下に配置
- ファイル名は `kebab-case`（例: `asagiri-shoyu.jpg`）
- 解像度: 横幅 1200px 程度、JPEG 80% 圧縮
- 1枚あたり 200〜400KB を目安

### 必要画像枚数

| 種別 | 枚数 | 配置 |
|---|---|---|
| ラーメン料理写真 | 30枚 | `apps/web/public/images/ramen/` |
| 店舗外観・店内 | 15枚 | `apps/web/public/images/shops/` |
| ユーザーアバター | 6枚 | `apps/web/public/images/avatars/` |

### 暫定対応（画像が用意できない場合）

開発初期段階では、以下のいずれかで代替して OK です:
- Unsplash の直リンク URL（`https://images.unsplash.com/photo-xxx?w=1200`）を `src` に指定
- `https://picsum.photos/1200/800?random=1` のようなランダム画像サービス

ただし、**最終的にはローカル画像に差し替えてください**（デモ会場のネット環境への依存をなくすため）。

`next/image` を使う場合は外部ホストを `next.config.ts` の `images.remotePatterns` に許可しておくか、`unoptimized: true` のままにします。

## 9. Cloudflare Pages デプロイ手順

### 9.1 ビルドコマンド

```bash
pnpm pages:build
```

`@cloudflare/next-on-pages` が Next.js ビルド成果物を Cloudflare Pages 用の Edge Function バンドルに変換し、`apps/web/.vercel/output/static/` に出力します。

### 9.2 Cloudflare Pages 設定

Cloudflare Pages の設定画面で以下を指定:

| 項目 | 値 |
|---|---|
| Build command | `pnpm pages:build` |
| Build output directory | `apps/web/.vercel/output/static` |
| Root directory | `/` |
| Node.js version | `20` |
| Framework preset | `Next.js` |

### 9.3 GitHub 連携での自動デプロイ

1. GitHub リポジトリを作成し push
2. Cloudflare Pages から「Connect to Git」でリポジトリを選択
3. 上記ビルド設定を入力
4. デプロイ実行

### 9.4 ローカル動作確認

```bash
pnpm dev          # 開発サーバー(http://localhost:3000)
pnpm pages:build  # Cloudflare Pages 用ビルド
pnpm -F @next-hono-d1-template/web wrangler pages dev apps/web/.vercel/output/static
                  # ビルド結果を Wrangler でローカル実行（任意）
```

## 10. 実装の進め方(推奨順序)

1. shadcn/ui に必要コンポーネントを追加: `cd apps/web && npx shadcn@latest add card badge avatar sheet input select`（`button` は既存）
2. `apps/web/next.config.ts` に `images: { unoptimized: true }` を追記
3. `apps/web/src/app/globals.css` の `.dark` を Ramen Diary パレットで上書き、`@theme` にフォント変数を追加
4. `apps/web/src/app/layout.tsx` を改修: フォント（Playfair / Inter / Noto Sans JP）に差し替え、`<html className="dark" lang="ja">` を適用、metadata を Ramen Diary 用に変更
5. 型定義 `apps/web/src/data/types.ts` を作成
6. ダミーデータ作成（まずは少量で動作確認、最後に増やす）: `restaurants.ts` / `posts.ts` / `users.ts` / `current-user.ts`
7. 共通コンポーネント実装: `RatingBadge`, `GenreTag`, `StatBlock`
8. 既存 `Header.tsx` / `Footer.tsx` を Ramen Diary 用に改修
9. `PostsProvider` を実装し `layout.tsx` で適用
10. 画面1: ホーム（`page.tsx` のプレースホルダーを置き換え）
11. 画面2: 店舗詳細（`generateStaticParams` 込み）
12. 画面3: プロフィール
13. 画面4: 店舗探索
14. 画面5: プレースホルダーのみ
15. 画像の本番差し替え
16. `pnpm pages:build` でビルド確認
17. GitHub へ push・Cloudflare Pages デプロイ

## 11. 完了の定義 (Definition of Done)

- [ ] `pnpm pages:build` が警告・エラーなく完了する
- [ ] `apps/web/.vercel/output/static/` に Cloudflare Pages 用の成果物が生成される
- [ ] 画面1〜4 がすべてライトテーマ（暖色クリーム基調）で描画される
- [ ] 画面2（店舗詳細）が全 15 店舗分のパスで Edge Function として動作する
- [ ] すべての `page.tsx` / `layout.tsx` で `export const runtime = "edge";` が宣言されている
- [ ] PC とモバイルの両ブレークポイントでレイアウトが崩れない
- [ ] ヘッダーナビゲーションから全画面に遷移できる
- [ ] 画面5 は最小限のプレースホルダーが表示される（リンク切れにならない）
- [ ] Cloudflare Pages にデプロイされ、本番 URL でアクセスできる
- [ ] 30件の投稿・15件の店舗・6人のユーザー全てが破綻なく表示される
- [ ] Lighthouse スコア（Performance / Accessibility）が 80 以上

## 12. 注意事項・制約

### やってほしいこと
- AGENTS.md / CLAUDE.md の規約を必ず守る（特に Edge Runtime 強制 / Server-Client 分離 / `cursor-pointer`）
- デザインシステムの一貫性（色・フォント・スペーシング・コンポーネント）を厳守
- すべてのカード・ボタン・タグを共通コンポーネント経由で表示
- ダミーデータは「本物っぽさ」を意識して作る（店名・コメント・住所）
- ライト基調 × 醤油オレンジ・深緑のアクセントで、暖かさと食欲を両立する

### やらないでほしいこと
- ログイン・サインアップ機能の実装（画面外で currentUser 固定）
- 外部 API 連携（地図表示等は画像で代用）
- API Routes / Server Actions の追加（このアプリはフロント完結が前提）
- アニメーション過剰演出（さりげない hover/transition のみ）
- 画面5（投稿作成）の本実装
- テストコード（本案件は不要）
- 国際化（i18n）対応
- アクセシビリティの過剰対応（基本的な ARIA 属性程度で OK）

### Edge Runtime + next-on-pages での落とし穴
- すべての `page.tsx` / `layout.tsx` に `export const runtime = "edge";` を必ず宣言（漏れるとビルド時にエラーまたは挙動不一致）
- `next/image` には `unoptimized: true` を `next.config.ts` で指定（Cloudflare Pages の最適化サーバを使わない）
- **Edge Runtime と `generateStaticParams` は併用不可**（Next.js 16）。動的ルートは Edge Function として配信し、ビルド時の prerender は行わない
- `useSearchParams()` / `cookies()` / `headers()` は使わない（Edge Runtime での扱いに注意があるため、本案件では避ける）
- `node:*` モジュール（fs / path 等）は Edge Runtime で動かない

## 13. 参考リソース

- Next.js App Router: https://nextjs.org/docs/app
- `@cloudflare/next-on-pages`: https://github.com/cloudflare/next-on-pages
- shadcn/ui: https://ui.shadcn.com/
- Cloudflare Pages Next.js: https://developers.cloudflare.com/pages/framework-guides/nextjs/
- Letterboxd（デザイン参考）: https://letterboxd.com/

---

不明点があれば、実装前にこの計画書の不足を指摘してください。曖昧な部分は仮説を立てて進めて OK ですが、その仮説を PR 説明 or コミットメッセージに残してください。
