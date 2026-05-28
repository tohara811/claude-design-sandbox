"use client";

import { Trophy, UtensilsCrossed, Calendar, Flame } from "lucide-react";
import { StatBlock } from "@/components/shared/StatBlock";
import { PostCard } from "@/components/post/PostCard";
import { PostGrid } from "@/components/post/PostGrid";
import { MonthlyHeatmap } from "@/components/profile/MonthlyHeatmap";
import { usePosts } from "@/components/providers/PostsProvider";
import { currentUser } from "@/data/current-user";
import { restaurantsById } from "@/data/restaurants";

const THIS_MONTH = "2026-05";

export function ProfileActivityClient() {
  const { posts } = usePosts();
  const myPosts = posts
    .filter((p) => p.userId === currentUser.id)
    .sort((a, b) => (a.visitedAt < b.visitedAt ? 1 : -1));

  const topPosts = [...myPosts].sort((a, b) => b.rating - a.rating).slice(0, 4);

  const visitedGenres = new Set(
    myPosts.map((p) => restaurantsById[p.restaurantId]?.genre).filter(Boolean),
  );

  const thisMonthCount = myPosts.filter((p) =>
    p.visitedAt.startsWith(THIS_MONTH),
  ).length;

  const visitedRestaurants = new Set(myPosts.map((p) => p.restaurantId));

  return (
    <>
      {/* Stats */}
      <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatBlock
          label="訪問店舗"
          value={visitedRestaurants.size}
          unit="軒"
          icon={<UtensilsCrossed size={12} />}
        />
        <StatBlock
          label="食べた杯数"
          value={myPosts.length}
          unit="杯"
          icon={<Flame size={12} />}
        />
        <StatBlock
          label="制覇ジャンル"
          value={visitedGenres.size}
          unit="/ 7"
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
    </>
  );
}
