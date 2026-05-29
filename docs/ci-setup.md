# CI セットアップ手順

このドキュメントは、GitHub Actions のワークフローを動かすために必要な **GitHub Secrets** の設定手順を、スクリーン操作レベルでまとめたものです。

`.github/workflows/preview.yml` が PR ごとに Cloudflare Workers の preview バージョンを作成し、PR コメントに URL を貼ります。この自動化を有効にするには、下記の Secrets を一度だけ設定してください。

## 必要な Secrets

| Secret 名 | 用途 |
| :--- | :--- |
| `CLOUDFLARE_API_TOKEN` | `wrangler versions upload` を実行するためのトークン |
| `CLOUDFLARE_ACCOUNT_ID` | デプロイ先 Cloudflare アカウントの識別子 |

## ⚠️ 前提: Worker `claude-design-sandbox` が Cloudflare 上に存在すること

このワークフローは `wrangler versions upload` を使うので、**既存 Worker に新バージョンを追加する**動作です。Worker 自体がまだ Cloudflare 上に作られていない状態だとジョブが失敗します。

初回は必ず**手元から 1 回だけ**本番デプロイを実行して、Worker を作成してください:

```bash
# Cloudflare アカウントに wrangler を紐付け（初回のみ）
pnpm -F @next-hono-d1-template/web exec wrangler login

# 初回デプロイ（Worker を作成）
pnpm deploy:cf
```

完了後、https://dash.cloudflare.com の **Workers & Pages** に `claude-design-sandbox` が表示されるはずです。これが確認できてから PR ベースの preview workflow が動くようになります。

## ステップ 1: Cloudflare Account ID を取得（30 秒）

最も簡単なのは、ダッシュボードの URL から抜き出す方法。

1. https://dash.cloudflare.com にログイン
2. サイドバーから **Workers & Pages** を開く
3. ブラウザの URL バーを見る:
   ```
   https://dash.cloudflare.com/abc123def456.../workers-and-pages
                              ^^^^^^^^^^^^^
                              これが Account ID（32 文字の hex）
   ```
4. その文字列をコピーしてメモ帳に貼っておく

別ルート: 右上のアカウント名ドロップダウン →「**Account Home**」→ 右側のサイドバーに「**Account ID**」が表示される（コピーアイコン付き）。

## ステップ 2: API Token を作成（2 分）

1. https://dash.cloudflare.com/profile/api-tokens を開く
   - もしくはダッシュボード右上のアカウント名 →「**My Profile**」→「**API Tokens**」タブ
2. 「**Create Token**」ボタンを押す
3. テンプレート一覧から「**Edit Cloudflare Workers**」の「**Use template**」を選択
4. 自動入力された Permissions を確認:
   - Account → Workers R2 Storage → Edit
   - Account → Workers Scripts → Edit
   - Account → Workers KV Storage → Edit
   - Account → Account Settings → Read
   - User → User Details → Read
   - Zone → Workers Routes → Edit
5. **Account Resources** の項目で:
   - 上ドロップダウン: 「**Include**」
   - 下ドロップダウン: 「**Specific account**」→ 自分のアカウントを選択
6. **Zone Resources** はデフォルトの「**All zones from an account**」のままで OK
7. **Client IP Address Filtering** と **TTL** は空欄のまま（無制限）
8. 「**Continue to summary**」を押す
9. サマリー画面で内容確認 → 「**Create Token**」を押す
10. **トークン文字列が表示される** → コピーしてメモ帳に貼る

> ⚠️ この画面を一度閉じるとトークンは二度と見えません。必ずコピーしてください。誤って閉じたら破棄して作り直し。

### Token のスコープを最小化したい場合

「Edit Cloudflare Workers」テンプレートは便利ですが、R2 や KV まで権限が付くので過剰と言えば過剰です。最小化する場合は **Custom** を選んで以下だけ:

- Account → Workers Scripts → **Edit**
- User → User Details → **Read**

これだけで `wrangler versions upload` は動きます。本格運用なら最小化を、デモ用なら標準テンプレで OK。

## ステップ 3: GitHub Secrets に登録（1 分）

1. リポジトリのページを開く: `https://github.com/<owner>/claude-design-sandbox`
2. 上部メニューの「**Settings**」を押す（リポジトリレベル、アカウント Settings ではない）
3. 左サイドバーから「**Secrets and variables**」→「**Actions**」を開く
4. 右上の「**New repository secret**」ボタンを押す
5. **1 個目** を登録:
   - **Name**: `CLOUDFLARE_API_TOKEN`
   - **Secret**: ステップ 2 でコピーしたトークン文字列を貼り付け
   - 「**Add secret**」を押す
6. もう一度「**New repository secret**」を押して、**2 個目** を登録:
   - **Name**: `CLOUDFLARE_ACCOUNT_ID`
   - **Secret**: ステップ 1 でコピーした Account ID を貼り付け
   - 「**Add secret**」を押す
7. 完了。一覧に 2 つの Secret が並んでいるはず（値は `***` でマスクされる）

## ステップ 4: 動作確認

`.github/workflows/preview.yml` を含むブランチを push して PR を作ると、初回ジョブが走ります。

1. GitHub の PR ページを開く
2. 数分後（OpenNext ビルド + wrangler upload で 2〜3 分）に PR コメント欄に **🚀 Cloudflare Workers Preview** が追加される
3. preview URL をクリックして変更内容を確認

確認ポイント:

- [ ] Actions タブで `Cloudflare Workers Preview` が成功している
- [ ] PR コメント欄に preview URL が記載されている
- [ ] preview URL を開いて変更内容が反映されている
- [ ] 同じ PR を再 push したとき、コメントが**上書き更新**される（重複しない）

## トラブルシューティング

| 症状 | 確認ポイント |
| :--- | :--- |
| ジョブ自体が走らない | Settings → Actions → General で **Allow all actions** が選択されているか |
| `Authentication error [code: 10000]` | Token がコピペミスしていないか。Token を破棄 → 再作成 |
| `Could not resolve account ID` | Secret 名が `CLOUDFLARE_ACCOUNT_ID`（大文字 + アンダースコア）になっているか |
| `Failed to extract preview URL` | wrangler の出力フォーマット変更の可能性。Actions ログを開いて「Upload preview version」ステップの出力を見る → preview URL が含まれているか確認 |
| Fork からの PR で skip される | これは仕様（Secrets 漏洩防止）。リポジトリ内のブランチで PR を作り直す |

## 関連

- ワークフロー本体: `.github/workflows/preview.yml`
- デプロイ全体の方針: `docs/migration-opennext.md` Phase 7
- 当日の運用台本: `docs/demo-flow.md`
