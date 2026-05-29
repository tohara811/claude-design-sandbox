# Cloudflare Pages → Workers + OpenNext 移行計画

## 0. このドキュメントの目的

`claude-design-sandbox` のホスト構成を、**Cloudflare Pages（`@cloudflare/next-on-pages`）** から **Cloudflare Workers（`@opennextjs/cloudflare`）** に移行するための実行計画。Claude Code がこれを読んで自律的に作業できる粒度で書く。

## 1. 背景

### 1.1 直接の引き金

本番（`https://claude-design-sandbox.pages.dev`）で、Next.js 16 の `<Link>` プリフェッチが発行する **Segment Prefetch リクエスト**（`Next-Router-Segment-Prefetch: /_tree` ヘッダ付き）が **常に 404 (`x-matched-path: /_not-found`) を返す**。例: `GET /restaurants?_rsc=1r34m`。

切り分け済みの事実:

- `_routes.json` は `include: ["/*"]` なので routing 起因ではない
- ビルド成果物に `*.segments/_tree.segment.rsc` が `/_global-error` 用しか生成されていない（next-on-pages が Next.js 16 の Segment Prefetch をサポートしていない）
- ローカル `wrangler pages dev` でも同条件で 404 完全再現

### 1.2 Cloudflare 公式の方向性

- `@cloudflare/next-on-pages` は **メンテモード**（新機能追加なし）
- Cloudflare 公式は新規プロジェクトに **Workers + Static Assets + OpenNext** を推奨
- Cloudflare Pages 自体も新規利用は Workers へ誘導されている

### 1.3 OpenNext

- `@opennextjs/cloudflare` は OSS の OpenNext プロジェクトの Cloudflare 向け adapter
- Next.js の App Router・RSC・PPR・Segment Cache 等を Cloudflare Workers ランタイムで正しく動かす実装
- Node.js 互換ランタイム (`nodejs_compat`) が前提なので、Edge Runtime 強制が不要になる

## 2. 目的

1. 本番の Segment Prefetch 404 を解消する
2. Next.js 16 の機能（Cache Components, Segment Cache, 将来の PPR 等）を正しく動かせる土台を作る
3. Cloudflare 公式の推奨パスに乗る（next-on-pages のメンテモードから脱出）

## 3. スコープ

### 含むもの

- `@cloudflare/next-on-pages` の撤去
- `@opennextjs/cloudflare` の導入
- `wrangler.toml` を **Workers 向け `wrangler.jsonc`** に書き換え
- `next.config.ts` の調整（Pages 固有の設定があれば撤去）
- `apps/web/src/app/**/*.tsx` の `export const runtime = "edge";` を撤去
- `package.json` の scripts を OpenNext のビルド・デプロイに揃える
- ローカル & プレビューでの動作確認
- 本番（Workers）への初回デプロイ
- ドキュメント（CLAUDE.md / AGENTS.md / README.md / plan.md）の更新

### 含まないもの

- Cloudflare Pages プロジェクトの即時削除（並走 → 切替確認後にユーザー判断）
- カスタムドメインの付け替え（Cloudflare ダッシュボード作業、ユーザー手動）
- アプリ機能の追加・変更
- Next.js のメジャー / マイナーバージョン更新（必要な場合のみ）

## 4. 前提条件

- Node.js 20.x LTS
- pnpm 10.x
- Cloudflare アカウント、`wrangler login` 済み
- 既存 commit (`53f6568`) からの分岐
- main ブランチに未 push の commit 3 件 (`52c837a` / `087f92e` / `53f6568`) があるが、本作業に影響なし

## 5. 事前確認（**必須**）

実装に着手する前に、以下を確認する。

### 5.1 事前確認の結果（執筆時点 2026-05-29）

1. **`@opennextjs/cloudflare` の Next.js 16 対応** → ✅ 対応済み
   - 最新版 **1.19.11** (2025-05-19) が **Next.js 16.2.6 までサポート**
   - 公式ドキュメント「Next.js 16 のすべてのマイナー・パッチバージョン対応」
   - 本プロジェクトの Next.js **16.1.6** はサポート範囲内
2. **Node Middleware (Next.js 15.2+) は未対応**
   - 本プロジェクトでは middleware を使っていないので非該当
3. **Windows サポートは保証外、WSL 推奨**
   - 開発環境は WSL2 なので非該当

### 5.2 着手直前に再確認すること

- `@opennextjs/cloudflare` の最新リリースで Next.js 16.1 への対応が変わっていないか
- Cloudflare Workers の無料枠（100,000 リクエスト/日）で当面の運用に問題ないか

## 6. 移行手順

### Phase 1: ブランチ準備

```bash
# 現在の fix/rsc-prefetch-404 ブランチをリネーム（コミットがなければそのまま）
git branch -m fix/rsc-prefetch-404 migrate/opennext
# もしくは main から切り直し
git checkout main && git checkout -b migrate/opennext
```

### Phase 2: 依存差し替え

```bash
# apps/web で
pnpm -F @next-hono-d1-template/web remove @cloudflare/next-on-pages
pnpm -F @next-hono-d1-template/web add @opennextjs/cloudflare
```

`apps/web/package.json` から `@cloudflare/next-on-pages` の devDependencies 行が消え、`@opennextjs/cloudflare` の dependencies / devDependencies が追加される。

### Phase 3: Workers 設定ファイルへの書き換え

#### 3.1 `apps/web/wrangler.jsonc` を新規作成（既存 `wrangler.toml` を置き換え）

公式の最小例に合わせる。`global_fetch_strictly_public` と `services.WORKER_SELF_REFERENCE` は OpenNext の self-call / fetch 挙動に必要。

```jsonc
{
  "$schema": "node_modules/wrangler/config-schema.json",
  "name": "claude-design-sandbox",
  "main": ".open-next/worker.js",
  "compatibility_date": "2024-12-30",
  "compatibility_flags": [
    "nodejs_compat",
    "global_fetch_strictly_public"
  ],
  "assets": {
    "directory": ".open-next/assets",
    "binding": "ASSETS"
  },
  "services": [
    {
      "binding": "WORKER_SELF_REFERENCE",
      "service": "claude-design-sandbox"
    }
  ]
}
```

- `service` の値は `name` と同じ Worker 名にする
- `compatibility_date` は OpenNext が要求する `2024-09-23` 以降。`2024-12-30` を採用
- 旧 `apps/web/wrangler.toml` は削除する

#### 3.2 `apps/web/open-next.config.ts` を新規作成

最小構成（R2 を使わない・ISR 不使用なので incremental cache 不要）。

```typescript
import { defineCloudflareConfig } from "@opennextjs/cloudflare";

export default defineCloudflareConfig({});
```

将来 ISR や Cache Components を使う場合は、公式の R2 incremental cache を追加する:

```typescript
import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import r2IncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/r2-incremental-cache";

export default defineCloudflareConfig({
  incrementalCache: r2IncrementalCache,
});
```

R2 を使う場合は `wrangler.jsonc` に R2 バケットのバインディングを追加する必要があり、本移行のスコープ外とする。

#### 3.3 `apps/web/next.config.ts` の確認

```typescript
import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  outputFileTracingRoot: path.resolve(__dirname, "../../"),
  images: { unoptimized: true },
};

export default nextConfig;
```

- `outputFileTracingRoot` はモノレポ用なので残す
- `images.unoptimized: true` は OpenNext の Image Optimization を別途設定するまでは残す（将来的に R2 + Image Resizing で最適化可能）

### Phase 4: Edge Runtime 宣言の撤去

`apps/web/src/app/**/*.tsx` で全ファイルに入っている `export const runtime = "edge";` を削除する。

対象ファイル（grep で抽出）:

```bash
grep -rln 'export const runtime = "edge"' apps/web/src/app
```

`layout.tsx` / `page.tsx` から該当行を削除。Workers の Node 互換ランタイムで動くので不要。

### Phase 5: package.json scripts の更新

公式に合わせ、`preview` と `deploy` の中で `opennextjs-cloudflare build` を内包する形にする。`next build` 単体は型チェック用に残す。

#### 5.1 `apps/web/package.json`

```jsonc
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "preview:cf": "opennextjs-cloudflare build && opennextjs-cloudflare preview",
    "deploy:cf": "opennextjs-cloudflare build && opennextjs-cloudflare deploy",
    "start": "next start",
    "lint": "eslint"
  }
}
```

旧 `pages:build` スクリプトは削除。

#### 5.2 ルート `package.json`

```jsonc
{
  "scripts": {
    "dev": "turbo dev",
    "build": "turbo build",
    "lint": "turbo lint",
    "preview:cf": "pnpm -F @next-hono-d1-template/web run preview:cf",
    "deploy:cf": "pnpm -F @next-hono-d1-template/web run deploy:cf"
  }
}
```

旧 `pages:build` は削除する。

### Phase 6: ローカル検証

```bash
pnpm install                                       # 依存解決
pnpm -F @next-hono-d1-template/web preview:cf      # build + ローカル起動（wrangler dev 相当）
```

`preview:cf` の中で OpenNext ビルドが自動で走る。出力は `apps/web/.open-next/` 配下。

#### 6.1 Segment Prefetch 200 化の確認

別ターミナルで:

```bash
node -e '
async function check(url, headers = {}) {
  const r = await fetch(url, { headers });
  console.log(r.status, "x-matched=" + (r.headers.get("x-matched-path") || "-"), "ct=" + (r.headers.get("content-type") || "-"));
}
const base = "http://127.0.0.1:8788";  // wrangler dev のデフォルトポート（変わる可能性あり）
const seg = {
  "Accept": "*/*",
  "RSC": "1",
  "Next-Router-Prefetch": "1",
  "Next-Router-Segment-Prefetch": "/_tree",
  "Next-Url": "/",
};
(async () => {
  await check(`${base}/`, seg);
  await check(`${base}/restaurants`, seg);
  await check(`${base}/restaurants/r-004`, seg);
  await check(`${base}/profile`, seg);
})();
'
```

**期待結果**: 全て `200` を返す。`x-matched-path` が `/_not-found` ではなく対応するパスにマッチしている。

#### 6.2 ブラウザでの動作確認

- ホーム (`/`) → 全セクション表示
- 店舗探索 (`/restaurants`) → ジャンルフィルタ・ソート動作
- 店舗詳細 (`/restaurants/r-001` 〜 `/restaurants/r-015`) → Hero / メニュー / レビュー表示
- プロフィール (`/profile`) → スタッツ / Top4 / グリッド / ヒートマップ表示
- 投稿作成プレースホルダー (`/posts/new`) → 表示確認
- DevTools の Network タブで Segment Prefetch リクエストが 200 を返している
- 全画像（料理 / 店舗 / favicon）が表示される
- 投稿追加 → ホーム / プロフィール / 店舗詳細に反映（Context 連動）

#### 6.3 lint・型チェック

```bash
pnpm lint
pnpm -F @next-hono-d1-template/web build      # next build の型エラーチェック
```

### Phase 7: 本番デプロイ（Workers）

#### 7.1 初回デプロイ

```bash
pnpm -F @next-hono-d1-template/web deploy:cf
```

- `deploy:cf` の中で OpenNext ビルド → `wrangler deploy` の順で実行される
- `wrangler` が初回デプロイ時に Worker プロジェクトを Cloudflare ダッシュボードに作成
- 完了後に `https://claude-design-sandbox.<account>.workers.dev` が払い出される

#### 7.2 デプロイ後の確認

- 本番 URL で Phase 6.1 のテスト（Segment Prefetch）を実行
- 本番 URL でブラウザ動作確認
- Cloudflare ダッシュボードで Workers のログを確認

#### 7.3 Pages との並走判断

- 旧 `claude-design-sandbox.pages.dev` は **当面残す**（後戻りリスクヘッジ）
- Workers が安定運用できることを確認した後にユーザー判断で削除
- カスタムドメインを使っている場合は、Cloudflare ダッシュボードから Pages → Workers に付け替え（ユーザー手動作業）

### Phase 8: ドキュメント更新

以下を新構成に合わせて書き換える。

| ファイル | 更新ポイント |
| :--- | :--- |
| `CLAUDE.md` | デプロイ方式（next-on-pages → OpenNext / Pages → Workers）、Edge Runtime 強制ルールの撤回、コマンド一覧 |
| `AGENTS.md` | 同上 + 「Edge Runtime 強制」のセクション削除、`generateStaticParams` 併用不可注意の撤回 |
| `README.md` | デプロイ手順、`pages:build` → `build:cf` 等のスクリプト名 |
| `plan.md` | §2.1 / §2.2 / §9 / §11 / §12 をすべて Workers + OpenNext 前提に書き換え |
| `migration-opennext.md` | 完了後にステータス追記（または削除） |

### Phase 9: PR & マージ

1. `git add -A && git commit -m "feat: migrate from Cloudflare Pages to Workers + OpenNext"`
2. `git push origin migrate/opennext`
3. PR を作成して main にマージ
4. main にマージ後、本番が Workers 側になっていることを最終確認

## 7. リスクと後戻り

### 7.1 想定リスク

| リスク | 影響 | 対策 |
| :--- | :--- | :--- |
| OpenNext が Next.js 16 未対応 | 移行不能 | 事前確認で発覚 → Next.js 15 ダウングレード or 待機 |
| Edge 限定 API への依存 | ビルド or 実行エラー | grep で事前確認、必要なら polyfill |
| Workers 無料枠の超過 | 課金発生 or 503 | デモ用途では非該当。本格運用なら Paid $5/月 |
| 旧 Pages との URL 切替 | リンク切れ | カスタムドメインで吸収、または並走で段階移行 |
| 画像最適化挙動の差 | 画像が出ない・崩れる | `images.unoptimized: true` を維持、影響範囲を最小化 |
| wrangler dev のポート変更 | テストスクリプトが空振り | 起動ログでポート確認後にスクリプトを修正 |

### 7.2 後戻り（ロールバック）

- ブランチ `migrate/opennext` を main にマージしていなければ、ブランチを破棄するだけで main の Pages 構成に戻る
- マージ後の場合は revert commit で `@cloudflare/next-on-pages` 構成に戻せる
- Cloudflare Pages プロジェクトは並走前提なので、Workers 側で問題が出ても Pages の URL は引き続き使える

## 8. 検証チェックリスト

実装完了の判定基準。

- [ ] `pnpm lint` がエラーなく完了する
- [ ] `pnpm -F @next-hono-d1-template/web preview:cf` がビルド・起動までエラーなく完了する
- [ ] ローカル `preview:cf` で全画面が正しく表示される
- [ ] ローカルで Segment Prefetch リクエスト（`Next-Router-Segment-Prefetch` 付き）が全パスで 200 を返す
- [ ] `apps/web/src/app/**/*.tsx` に `export const runtime = "edge";` が残っていない
- [ ] 本番 `*.workers.dev` で全画面が正しく表示される
- [ ] 本番 DevTools の Network タブで 404 リクエストが見えない
- [ ] 投稿追加 → 全画面（ホーム / プロフィール / 店舗詳細）に反映
- [ ] 画像（料理・店舗・favicon）が全て表示される
- [ ] CLAUDE.md / AGENTS.md / README.md / plan.md が新構成に整合

## 9. 想定スケジュール

互換性問題がない場合の参考工数。

| Phase | 内容 | 時間 |
| :--- | :--- | :---: |
| Phase 1-2 | ブランチ準備・依存差し替え | 15 分 |
| Phase 3 | wrangler.jsonc / open-next.config.ts / next.config.ts | 30 分 |
| Phase 4 | Edge Runtime 撤去 | 10 分 |
| Phase 5 | scripts 更新 | 5 分 |
| Phase 6 | ローカル検証 | 30 分 |
| Phase 7 | 本番デプロイ + 確認 | 20 分 |
| Phase 8 | ドキュメント更新 | 20 分 |
| Phase 9 | PR・マージ | 10 分 |
| **合計** | | **約 2 時間** |

OpenNext 互換性問題でハマった場合は別途 +1〜2 時間を見込む。

## 10. 参考リソース

- OpenNext for Cloudflare 公式ガイド: https://opennext.js.org/cloudflare
- Cloudflare Workers Static Assets: https://developers.cloudflare.com/workers/static-assets/
- Cloudflare Workers compatibility flags: https://developers.cloudflare.com/workers/configuration/compatibility-flags/
- next-on-pages のメンテモード告知: https://github.com/cloudflare/next-on-pages

## 11. 進行中のメモ

実装着手時に、ここに**作業ログ / 詰まった点 / 解決方法**を追記していく。完了時に整理して PR 説明 or 別ドキュメントへ移す。

- (空)
