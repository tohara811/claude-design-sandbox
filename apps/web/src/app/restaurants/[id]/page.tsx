import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Clock,
  MapPin,
  Phone,
  TrendingUp,
  Users,
  Bookmark,
  Plus,
} from "lucide-react";
import { GenreTag } from "@/components/shared/GenreTag";
import { RatingBadge } from "@/components/shared/RatingBadge";
import { StatBlock } from "@/components/shared/StatBlock";
import { MenuCard } from "@/components/restaurant/MenuCard";
import { ReviewItem } from "@/components/restaurant/ReviewItem";
import { restaurantsById } from "@/data/restaurants";
import { posts } from "@/data/posts";
import { currentUser } from "@/data/current-user";

export const runtime = "edge";

export default async function RestaurantDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const restaurant = restaurantsById[id];
  if (!restaurant) notFound();

  const reviews = posts
    .filter((p) => p.restaurantId === id)
    .sort((a, b) => (a.visitedAt < b.visitedAt ? 1 : -1));
  const myPost = reviews.find((p) => p.userId === currentUser.id);
  const recentReviews = reviews.slice(0, 5);

  return (
    <main>
      {/* Hero */}
      <section className="relative h-[50vh] min-h-[360px] w-full">
        <Image
          src={restaurant.heroImage}
          alt={restaurant.name}
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 text-white">
          <div className="mx-auto max-w-7xl space-y-4 px-4 pb-8 lg:px-8">
            <div className="flex flex-wrap items-center gap-2">
              <GenreTag genre={restaurant.genre} variant="on-image" />
              <span className="inline-flex items-center gap-1 text-xs text-white/80">
                <MapPin size={12} />
                {restaurant.area}
              </span>
            </div>
            <h1 className="font-display text-4xl font-black leading-tight md:text-6xl">
              {restaurant.name}
            </h1>
            <p className="text-sm text-white/80">{restaurant.nameKana}</p>
          </div>
        </div>
      </section>

      {/* Stats + actions */}
      <section className="border-y border-border/60 bg-card/40">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-5 md:flex-row md:items-center md:justify-between lg:px-8">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <RatingBadge rating={restaurant.averageRating} size="lg" />
              <span className="text-xs text-muted-foreground">
                平均
                <br />
                評価
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-sm">
              <Users size={14} className="text-muted-foreground" />
              <span className="font-semibold">{restaurant.visitCount.toLocaleString()}</span>
              <span className="text-xs text-muted-foreground">人訪問</span>
            </div>
            <div className="flex items-center gap-1.5 text-sm">
              <Bookmark size={14} className="text-muted-foreground" />
              <span className="font-semibold">{restaurant.wantToVisitCount.toLocaleString()}</span>
              <span className="text-xs text-muted-foreground">人が行きたい</span>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-4 py-2 text-sm font-semibold transition-colors hover:bg-muted cursor-pointer"
            >
              行った
            </button>
            <button
              type="button"
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-4 py-2 text-sm font-semibold transition-colors hover:bg-muted cursor-pointer"
            >
              <Bookmark size={14} />
              行きたい
            </button>
            <Link
              href="/posts/new"
              className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 cursor-pointer"
            >
              <Plus size={14} />
              投稿する
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-10 px-4 py-12 lg:grid-cols-3 lg:px-8">
        {/* Left column */}
        <div className="space-y-12 lg:col-span-2">
          <div className="space-y-4">
            <h2 className="font-display text-2xl font-bold">この店について</h2>
            <p className="text-base leading-relaxed text-foreground/85">
              {restaurant.description}
            </p>
          </div>

          {/* Signature menu */}
          <div className="space-y-4">
            <h2 className="font-display text-2xl font-bold">看板メニュー</h2>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
              {restaurant.menuItems.map((menu) => (
                <MenuCard key={menu.id} menu={menu} />
              ))}
            </div>
          </div>

          {/* Reviews */}
          <div className="space-y-4">
            <div className="flex items-end justify-between">
              <h2 className="font-display text-2xl font-bold">最近のレビュー</h2>
              <span className="text-xs text-muted-foreground">
                {reviews.length} 件
              </span>
            </div>
            {recentReviews.length === 0 ? (
              <p className="rounded-lg border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
                まだレビューはありません。最初の一杯を投稿しよう。
              </p>
            ) : (
              <div className="space-y-5">
                {recentReviews.map((post) => (
                  <ReviewItem key={post.id} post={post} />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right column */}
        <aside className="space-y-6">
          {/* Info card */}
          <div className="space-y-4 rounded-lg border border-border bg-card/40 p-5">
            <h3 className="font-display text-lg font-bold">基本情報</h3>
            <dl className="space-y-3 text-sm">
              <div className="flex items-start gap-3">
                <MapPin size={14} className="mt-0.5 shrink-0 text-muted-foreground" />
                <div>
                  <dt className="text-[10px] uppercase tracking-wider text-muted-foreground">
                    住所
                  </dt>
                  <dd>{restaurant.address}</dd>
                  <dd className="text-xs text-muted-foreground">{restaurant.station}</dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock size={14} className="mt-0.5 shrink-0 text-muted-foreground" />
                <div>
                  <dt className="text-[10px] uppercase tracking-wider text-muted-foreground">
                    営業時間
                  </dt>
                  <dd>{restaurant.hours}</dd>
                  <dd className="text-xs text-muted-foreground">{restaurant.closedOn}</dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone size={14} className="mt-0.5 shrink-0 text-muted-foreground" />
                <div>
                  <dt className="text-[10px] uppercase tracking-wider text-muted-foreground">
                    電話
                  </dt>
                  <dd className="text-muted-foreground">非公開</dd>
                </div>
              </div>
            </dl>
          </div>

          {/* Map placeholder */}
          <div className="relative aspect-[4/3] overflow-hidden rounded-lg border border-border">
            <Image
              src={`https://picsum.photos/seed/map-${restaurant.id}/600/450`}
              alt={`${restaurant.name} の地図プレースホルダー`}
              fill
              sizes="(max-width: 1024px) 100vw, 33vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-background/60 backdrop-blur-sm" />
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="rounded-full border border-border bg-card px-3 py-1.5 text-xs text-muted-foreground">
                地図（実装はライブデモにて）
              </span>
            </div>
          </div>

          {/* Tags */}
          <div className="space-y-3 rounded-lg border border-border bg-card/40 p-5">
            <h3 className="font-display text-lg font-bold">タグ</h3>
            <ul className="flex flex-wrap gap-2">
              {restaurant.tags.map((tag) => (
                <li
                  key={tag}
                  className="rounded-full border border-border bg-background/60 px-2.5 py-1 text-xs text-foreground/80"
                >
                  #{tag}
                </li>
              ))}
            </ul>
          </div>

          {/* My record */}
          {myPost && (
            <div className="space-y-3 rounded-lg border border-primary/30 bg-primary/5 p-5">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-bold">あなたの記録</h3>
                <RatingBadge rating={myPost.rating} size="sm" />
              </div>
              <p className="text-xs text-muted-foreground">
                {myPost.visitedAt} に訪問
              </p>
              <p className="line-clamp-4 text-sm leading-relaxed text-foreground/85">
                {myPost.comment}
              </p>
            </div>
          )}

          {/* Trend */}
          <StatBlock
            label="今週のトレンド"
            value={`+${Math.floor(restaurant.visitCount * 0.05)}`}
            unit="人 訪問"
            icon={<TrendingUp size={12} />}
          />
        </aside>
      </section>
    </main>
  );
}
