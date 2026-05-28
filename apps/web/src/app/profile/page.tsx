import Image from "next/image";
import { Trophy, UtensilsCrossed, Calendar, Flame } from "lucide-react";
import { StatBlock } from "@/components/shared/StatBlock";
import { PostCard } from "@/components/post/PostCard";
import { PostGrid } from "@/components/post/PostGrid";
import { MonthlyHeatmap } from "@/components/profile/MonthlyHeatmap";
import { currentUser } from "@/data/current-user";
import { posts } from "@/data/posts";
import { restaurantsById } from "@/data/restaurants";

export const runtime = "edge";

export default function ProfilePage() {
  const myPosts = posts
    .filter((p) => p.userId === currentUser.id)
    .sort((a, b) => (a.visitedAt < b.visitedAt ? 1 : -1));

  const topPosts = [...myPosts]
    .sort((a, b) => b.rating - a.rating)
    .slice(0, 4);

  const visitedGenres = new Set(
    myPosts.map((p) => restaurantsById[p.restaurantId]?.genre).filter(Boolean),
  );

  const thisMonth = "2026-05";
  const thisMonthCount = myPosts.filter((p) => p.visitedAt.startsWith(thisMonth)).length;

  return (
    <main className="mx-auto max-w-7xl space-y-12 px-4 py-10 lg:px-8 lg:py-14">
      {/* Profile header */}
      <section className="flex flex-col gap-6 md:flex-row md:items-end">
        <Image
          src={currentUser.avatar}
          alt={currentUser.name}
          width={128}
          height={128}
          className="h-28 w-28 rounded-full border-4 border-background ring-2 ring-border md:h-32 md:w-32"
        />
        <div className="flex-1 space-y-3">
          <div>
            <h1 className="font-display text-4xl font-black tracking-tight md:text-5xl">
              {currentUser.name}
            </h1>
            <p className="text-sm text-muted-foreground">{currentUser.handle}</p>
          </div>
          <p className="max-w-xl text-sm leading-relaxed text-foreground/85">
            {currentUser.bio}
          </p>
          <div className="flex items-center gap-5 text-sm">
            <div>
              <span className="font-semibold">{currentUser.followerCount.toLocaleString()}</span>
              <span className="ml-1 text-muted-foreground">フォロワー</span>
            </div>
            <div>
              <span className="font-semibold">{currentUser.followingCount.toLocaleString()}</span>
              <span className="ml-1 text-muted-foreground">フォロー中</span>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatBlock
          label="訪問店舗"
          value={currentUser.visitedCount}
          unit="軒"
          icon={<UtensilsCrossed size={12} />}
        />
        <StatBlock
          label="食べた杯数"
          value={currentUser.postCount}
          unit="杯"
          icon={<Flame size={12} />}
        />
        <StatBlock
          label="制覇ジャンル"
          value={visitedGenres.size}
          unit={`/ 7`}
          icon={<Trophy size={12} />}
        />
        <StatBlock
          label="今月"
          value={thisMonthCount}
          unit="杯"
          icon={<Calendar size={12} />}
        />
      </section>

      {/* Top 4 */}
      <section className="space-y-5">
        <div>
          <h2 className="font-display text-2xl font-bold">お気に入りの一杯 Top 4</h2>
          <p className="text-sm text-muted-foreground">
            自分が高評価をつけた一杯
          </p>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {topPosts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      </section>

      {/* Recent grid */}
      <section className="space-y-5">
        <div>
          <h2 className="font-display text-2xl font-bold">最近食べた</h2>
          <p className="text-sm text-muted-foreground">
            {myPosts.length} 杯の記録
          </p>
        </div>
        <PostGrid posts={myPosts} />
      </section>

      {/* Heatmap */}
      <section className="space-y-5">
        <div>
          <h2 className="font-display text-2xl font-bold">今年の食べた頻度</h2>
          <p className="text-sm text-muted-foreground">
            直近 26 週の訪問ヒートマップ
          </p>
        </div>
        <div className="overflow-x-auto rounded-lg border border-border bg-card/40 p-5">
          <MonthlyHeatmap posts={myPosts} />
        </div>
      </section>
    </main>
  );
}
