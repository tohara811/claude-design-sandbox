# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## このリポジトリについて

Claude Code 勉強会用の、シンプルなフロントエンド・テンプレート。Next.js (App Router) + Tailwind CSS v4 + shadcn/ui を Cloudflare Pages 上で動かす最小構成。Header / Footer と空の `main` プレースホルダーだけが用意された「白紙のキャンバス」で、ここに勉強会の演習でデザインやコンテンツを差し込んでいく。

詳細なコーディング規約は `AGENTS.md` に集約されている。コードを書く前に必ず参照すること（特に「Edge Runtime 強制」「Server/Client Component の分離」「インタラクティブ要素は `cursor-pointer`」）。

## 主要コマンド

ルートで叩く：

| コマンド | 内容 |
| :--- | :--- |
| `pnpm install` | 依存関係のインストール |
| `pnpm dev` | Next.js 開発サーバーを 3000 番で起動 |
| `pnpm build` | Next.js のビルド |
| `pnpm lint` | 全パッケージの Lint |
| `pnpm pages:build` | Cloudflare Pages 用のビルド（`@cloudflare/next-on-pages`） |

特定パッケージへ直接コマンドを流す場合は `pnpm -F @next-hono-d1-template/web <script>` を使う。

単一テストを実行する仕組み（vitest 等）は現在未導入。

## アーキテクチャの要点

### パッケージ構成

- `apps/web` — Next.js (App Router) アプリ本体。Cloudflare Pages にデプロイされる
- `packages/shared` — 共有型・Zod スキーマの置き場（任意。現状は最小）

パッケージスコープは `@next-hono-d1-template/*`（リポジトリ名はテンプレートの名残）。バックエンドや DB は意図的に存在しない。

### レイアウト構造（重要）

`apps/web/src/app/layout.tsx` が全ページに `Header` と `Footer` を flex column で適用しており、`<div className="flex-1">{children}</div>` が中身の領域。個別ページはこの中の `main` だけを書けばよい（Header / Footer を再度差し込む必要はない）。

`apps/web/src/app/page.tsx` には `{/* MAIN_CONTENT_PLACEHOLDER */}` というマーカーコメントが置いてある。勉強会のコンテンツはここを起点に書き換えていく前提で組まれている。

### Edge Runtime 強制

すべての `page.tsx` / `layout.tsx` に `export const runtime = "edge";` を明示する。Cloudflare Pages 上で動作させるため必須。新しいページを追加するときに忘れがちなので注意。

**併用不可の制約**: Next.js 16 では Edge Runtime と `generateStaticParams` を同じファイルで使うとビルドが失敗する。動的ルートは Edge Function として on-demand 配信される設計なので、`generateStaticParams` は書かない。

### Server / Client Component の分離パターン

`page.tsx` は Server Component として、レイアウトと Client Component の組み立てだけを行う。`useState` / `useEffect` / イベントハンドラ等が必要になったら、`components/**/*Client.tsx` のような別ファイルに `"use client"` を宣言して切り出す。

### アイコン戦略

- 一般的なアイコンは `lucide-react`
- ブランドアイコン（GitHub / X / LinkedIn 等）は lucide-react v0.477 で deprecated 扱いになっているため、`apps/web/src/components/Footer.tsx` のように inline SVG コンポーネントで実装する

### shadcn/ui

`apps/web/src/components/ui/` 配下に shadcn/ui コンポーネントを置く。追加は `apps/web` ディレクトリで `npx shadcn@latest add <component>`。`cn()` ヘルパは `apps/web/src/lib/utils.ts` にある。
