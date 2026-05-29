# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## このリポジトリについて

Claude Code 勉強会用の、シンプルなフロントエンド・テンプレート。Next.js (App Router) + Tailwind CSS v4 + shadcn/ui を **Cloudflare Workers + OpenNext** で動かす構成。Header / Footer と空の `main` プレースホルダーだけが用意された「白紙のキャンバス」で、ここに勉強会の演習でデザインやコンテンツを差し込んでいく。

詳細なコーディング規約は `AGENTS.md` に集約されている。コードを書く前に必ず参照すること（特に「Server/Client Component の分離」「インタラクティブ要素は `cursor-pointer`」）。

## 主要コマンド

ルートで叩く：

| コマンド | 内容 |
| :--- | :--- |
| `pnpm install` | 依存関係のインストール |
| `pnpm dev` | Next.js 開発サーバーを 3000 番で起動 |
| `pnpm build` | Next.js のビルド |
| `pnpm lint` | 全パッケージの Lint |
| `pnpm preview:cf` | OpenNext でビルドし `wrangler dev` 相当でローカル起動（Workers 環境での動作確認用） |
| `pnpm deploy:cf` | OpenNext でビルドして Cloudflare Workers にデプロイ |

特定パッケージへ直接コマンドを流す場合は `pnpm -F @next-hono-d1-template/web <script>` を使う。

単一テストを実行する仕組み（vitest 等）は現在未導入。

## アーキテクチャの要点

### パッケージ構成

- `apps/web` — Next.js (App Router) アプリ本体。Cloudflare Workers (OpenNext) にデプロイされる
- `packages/shared` — 共有型・Zod スキーマの置き場（任意。現状は最小）

パッケージスコープは `@next-hono-d1-template/*`（リポジトリ名はテンプレートの名残）。バックエンドや DB は意図的に存在しない。

### ホスティング構成

- **`@opennextjs/cloudflare`** が `next build` の出力を Cloudflare Workers 用のバンドルに変換する
- 設定は `apps/web/wrangler.jsonc` と `apps/web/open-next.config.ts`
- `compatibility_flags: ["nodejs_compat", "global_fetch_strictly_public"]` を有効化
- Workers ランタイムは Node 互換なので、Edge Runtime 強制（`export const runtime = "edge"`）は **不要**

### レイアウト構造（重要）

`apps/web/src/app/layout.tsx` が全ページに `Header` と `Footer` を flex column で適用しており、`<div className="flex-1">{children}</div>` が中身の領域。個別ページはこの中の `main` だけを書けばよい（Header / Footer を再度差し込む必要はない）。

`apps/web/src/app/page.tsx` には `{/* MAIN_CONTENT_PLACEHOLDER */}` というマーカーコメントが置いてある。勉強会のコンテンツはここを起点に書き換えていく前提で組まれている。

### ランタイムの方針

Workers + OpenNext は Node 互換ランタイム上で動くため、**`export const runtime = "edge";` の宣言は不要**（むしろ書くと将来の Edge 限定 API への依存を増やすので非推奨）。

動的ルートには `generateStaticParams` を併用してビルド時に prerender できる。ISR / `revalidate` を使う場合は OpenNext の R2 incremental cache を別途設定する必要がある（現状は未設定なので使用しない方針）。

### Server / Client Component の分離パターン

`page.tsx` は Server Component として、レイアウトと Client Component の組み立てだけを行う。`useState` / `useEffect` / イベントハンドラ等が必要になったら、`components/**/*Client.tsx` のような別ファイルに `"use client"` を宣言して切り出す。

### アイコン戦略

- 一般的なアイコンは `lucide-react`
- ブランドアイコン（GitHub / X / LinkedIn 等）は lucide-react v0.477 で deprecated 扱いになっているため、`apps/web/src/components/Footer.tsx` のように inline SVG コンポーネントで実装する

### shadcn/ui

`apps/web/src/components/ui/` 配下に shadcn/ui コンポーネントを置く。追加は `apps/web` ディレクトリで `npx shadcn@latest add <component>`。`cn()` ヘルパは `apps/web/src/lib/utils.ts` にある。
