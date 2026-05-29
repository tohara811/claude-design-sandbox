# ロール: AI開発者

このプロジェクトは、Claude Code 勉強会用の **Next.js (App Router) + Tailwind CSS v4 + shadcn/ui** フロントエンド・テンプレートです。**Cloudflare Workers + OpenNext** にデプロイされます。
Header / Footer と空の `main` プレースホルダーが用意されているだけの「白紙のキャンバス」を、デザイン演習で肉付けしていく前提で組まれています。
以下のコーディング規約と実装方針を遵守してください。

> ブランド・ルック&フィールの規約は `DESIGN.md` を参照してください。配色・タイポ・「やらない」リストは本ドキュメントではなく `DESIGN.md` 側で管理しています。

## プロジェクト構成

```text
claude-design-sandbox/
├── apps/
│   └── web/                 # Next.js (Workers + OpenNext)
│       ├── wrangler.jsonc       # Workers 設定
│       ├── open-next.config.ts  # OpenNext 設定
│       └── src/
│           ├── app/
│           │   ├── layout.tsx   # Header / Footer を全ページに適用
│           │   ├── page.tsx     # MAIN_CONTENT_PLACEHOLDER のみ
│           │   └── globals.css
│           ├── components/
│           │   ├── Header.tsx
│           │   ├── Footer.tsx
│           │   └── ui/          # shadcn/ui
│           └── lib/
│               └── utils.ts     # cn() ヘルパ
├── packages/
│   └── shared/              # 共有型・スキーマ（任意）
└── turbo.json
```

## パッケージ名規則

モノレポ内のパッケージは `@next-hono-d1-template/` スコープを使用します（リポジトリ名はテンプレートの名残）。

| パッケージ | スコープ名 |
| :--- | :--- |
| `apps/web` | `@next-hono-d1-template/web` |
| `packages/shared` | `@next-hono-d1-template/shared` |

## Next.js (App Router) 実装ガイドライン

### 1. ランタイムの方針
Cloudflare Workers の Node 互換ランタイム上で動作します。**`export const runtime = "edge";` の宣言は不要**です（むしろ Edge 限定 API への依存を増やすので非推奨）。

動的ルートの `generateStaticParams` も併用できます。ビルド時に prerender できるパスはなるべく prerender して、配信を高速化してください。

### 2. Server Component を基本とする
ページコンポーネント（`app/**/page.tsx`）は、原則として **Server Component** として実装してください。
クライアントサイドのロジック（`useState`, `useEffect`, イベントハンドラなど）が必要な箇所だけ、別ファイルの Client Component（`"use client"` を冒頭で宣言）に切り出します。

#### 実装パターン
1. **Server Component (`app/**/page.tsx`)**
   - レイアウト・テキスト・Client Component の組み立てだけを行う

2. **Client Component (`components/**/*Client.tsx` など)**
   - ファイル先頭で `"use client";` を宣言する
   - 状態管理、イベントハンドリング、ブラウザ API への参照を担当する

### 3. レイアウトと共通コンポーネント
`Header` と `Footer` は `apps/web/src/app/layout.tsx` で全ページに適用されています。
個別ページではこれらを再度差し込む必要はなく、`main` の中身だけを書いてください。

`page.tsx` の `{/* MAIN_CONTENT_PLACEHOLDER */}` がコンテンツ挿入位置のマーカーです。差し替える場合はコメントを消してから書いてください。

## UI スタイルガイドライン

### 1. UI ライブラリ
- **shadcn/ui**（Tailwind CSS v4 ベース）を使用
- コンポーネント追加: `apps/web` ディレクトリで `npx shadcn@latest add <component>` を実行
- 既存コンポーネントは `apps/web/src/components/ui/` に配置

### 2. インタラクティブ要素のカーソルスタイル
`<button>`, クリック可能な `<div>`, カスタムコントロール、`<Link>` でクリックを伴うものなど、すべてのインタラクティブ要素には必ず `cursor-pointer` クラスを付与してください。

### 3. アイコン
- 通常のアイコンは `lucide-react` を使用
- ブランドアイコン（GitHub, X, LinkedIn 等）は `lucide-react` 上で deprecated 扱いのため、必要なら inline SVG コンポーネントで実装する（`Footer.tsx` に実例あり）

### 4. 型安全性
- `any` キャストの使用は避け、適切な型を定義してください
- React コンポーネントの props には明示的な型注釈を付けてください

## 開発コマンド

| コマンド | 説明 |
| :--- | :--- |
| `pnpm install` | 依存関係のインストール |
| `pnpm dev` | Next.js 開発サーバーを 3000 番で起動 |
| `pnpm build` | Next.js のビルド |
| `pnpm preview:cf` | OpenNext でビルドし `wrangler dev` 相当でローカル起動 |
| `pnpm deploy:cf` | OpenNext でビルドして Cloudflare Workers にデプロイ |
| `pnpm lint` | ESLint の実行 |

## Claude Design 出力の受け入れ作法

Claude Design からの出力（スクリーンショット・JSX/HTML 原稿・テキスト仕様）をリポジトリに取り込むときは、`design/<画面スラッグ>/` に保存し、`v<N>-spec.md` を `design/_template.spec.md` から起こします（詳細は `design/README.md`）。

その上で実装時は以下を遵守してください:

1. **inline style は禁止**: Claude Design が出した `style={{ ... }}` はすべて Tailwind class に置換する。色は `bg-primary` 等の semantic、サイズは `text-lg` `p-4` 等のユーティリティ
2. **生の HTML タグの直書きを避ける**: `<button>`, `<input>` 等は shadcn の `<Button>` / `<Input>` に置換する。該当 shadcn コンポーネントが未追加なら `npx shadcn@latest add <component>` で追加
3. **同じ意味の色は semantic token に揃える**: Claude Design が `text-amber-700` などを使っていたら、`text-primary` / `text-secondary` 等の意味的に正しいトークンへ
4. **Tailwind 直接パレット禁止**: `bg-gray-*` / `bg-slate-*` / `bg-zinc-*` / `bg-indigo-*` を直接使わない（`bg-muted` / `bg-card` / `bg-primary` 等）
5. **shared コンポーネントを優先**: `RatingBadge` / `GenreTag` / `StatBlock` / `SectionHeader` / `PostCard` / `RestaurantCard` / `MenuCard` / `ReviewItem` のいずれかで賄える表現は、必ずそちらを使う
6. **`DESIGN.md` の「やらない」リストとの照合**: 実装前後で `DESIGN.md` §9 と照らし合わせ、該当する要素が無いか確認
7. **Server/Client 分離は維持**: Claude Design が `"use client"` を含んだ大きな JSX を吐いても、`page.tsx` は Server に保ち、インタラクション部分だけ `*Client.tsx` に分離する

これらに違反する初期出力はリファクタしてからコミットしてください。
