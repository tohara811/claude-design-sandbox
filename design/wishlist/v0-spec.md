# 画面: 行きたいリスト (`/wishlist`)

> 勉強会本番（投稿作成）の事前検証用。Claude Design で壁打ちしながら詰めていく前提の、ざっくりブリーフ。

## やりたいこと

ユーザーが「次に行きたいラーメン店」をブックマークして眺める一覧画面。各店舗を保存したり外したりできる。

## ざっくり要件

- 行きたい店舗を写真主役のグリッドで並べる
- ジャンルで絞り込み、人気順 / 評価順で並べ替え
- カードに「行きたい」トグル（外す / 戻す）
- 0 件のときは「店舗を探す」へ誘導

## 素材

- 店舗データ: `@/data/restaurants`（`wantToVisitCount`, `averageRating` を使える）
- 既存パーツを流用: `RestaurantCard`, `GenreTag`, `RatingBadge`, `StatBlock`, shadcn `Button`
- 状態はローカルで OK（保存先は作らない）

## トーン

- `DESIGN.md` 準拠（暖色クリーム / 醤油オレンジ CTA / Letterboxd 風の密度）
- 詳細は壁打ちで決める

## デザイン参照画像（当日生成して置く）

- `./v1-desktop.png`
- `./v1-mobile.png`
