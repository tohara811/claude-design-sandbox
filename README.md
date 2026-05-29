# Claude Design Sandbox

Claude Code 勉強会用の、シンプルなフロントエンド・テンプレートです。
Next.js (App Router) + Tailwind CSS v4 + shadcn/ui を **Cloudflare Workers + OpenNext** で動かす構成。
Header / Footer / 空の `main` プレースホルダーだけが用意された「白紙のキャンバス」として、Claude にデザイン・コンテンツを差し込んでもらう演習に使います。

## 技術スタック

| カテゴリ | 技術 |
| :--- | :--- |
| Framework | Next.js 16 (App Router) |
| Styling | Tailwind CSS v4 |
| UI | shadcn/ui (base-ui + class-variance-authority) |
| Icons | lucide-react + 必要に応じて inline SVG |
| Deploy | Cloudflare Workers (`@opennextjs/cloudflare`) |
| Package Manager | pnpm (Workspaces) + Turborepo |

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
│           │   ├── Header.tsx   # ロゴ + ナビ
│           │   ├── Footer.tsx   # コピーライト + SNS リンク
│           │   └── ui/          # shadcn/ui コンポーネント
│           └── lib/
│               └── utils.ts     # cn() ヘルパ
├── packages/
│   └── shared/              # 共有型・スキーマ置き場（任意）
├── package.json
├── pnpm-workspace.yaml
└── turbo.json
```

## セットアップ

```bash
pnpm install
```

## 開発サーバー

```bash
pnpm dev
```

ブラウザで http://localhost:3000 を開くと、Header / Footer に挟まれた白紙のページが表示されます。
`apps/web/src/app/page.tsx` の `{/* MAIN_CONTENT_PLACEHOLDER */}` を、勉強会で実装するコンテンツに置き換えていきます。

## ビルド・プレビュー

```bash
# Next.js 単体のビルド
pnpm build

# OpenNext で Workers 用にビルド + ローカルプレビュー
pnpm preview:cf

# Cloudflare Workers にデプロイ
pnpm deploy:cf
```

OpenNext のビルド出力は `apps/web/.open-next/` に作られます。`preview:cf` は内部で `wrangler dev` を起動するので、本番に近いランタイムでローカル確認できます。

## CI / プレビューデプロイ

PR 作成・更新時に GitHub Actions が `wrangler versions upload` を実行し、PR コメントに **Cloudflare Workers のプレビュー URL** を貼ります。

事前に GitHub Secrets で `CLOUDFLARE_API_TOKEN` と `CLOUDFLARE_ACCOUNT_ID` を設定してください。手順は [`docs/ci-setup.md`](./docs/ci-setup.md)。

## shadcn/ui コンポーネントの追加

```bash
cd apps/web
npx shadcn@latest add <component>
```

例: `npx shadcn@latest add card dialog input`

## 勉強会での使い方

1. `pnpm dev` で開発サーバーを立ち上げる
2. Claude Code（または Claude Design）に「`apps/web/src/app/page.tsx` の MAIN_CONTENT_PLACEHOLDER に〇〇な LP を作って」のように依頼する
3. ブラウザで結果を確認しながら反復する

ナビゲーション項目（Home / Features / About / Contact）に対応するページを増やしたい場合は、`apps/web/src/app/<segment>/page.tsx` を追加してください。
