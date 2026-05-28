"use client";

import Image from "next/image";
import Link from "next/link";
import { Compass, Plus } from "lucide-react";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { PostCard } from "@/components/post/PostCard";
import { RestaurantCard } from "@/components/restaurant/RestaurantCard";
import { usePosts } from "@/components/providers/PostsProvider";
import { restaurants } from "@/data/restaurants";

const heroImage = "https://picsum.photos/seed/hero-ramen/2000/1200";

export function HomePageClient() {
  const { posts } = usePosts();
  const recentPosts = posts.slice(0, 6);

  const weeklyTrending = [...restaurants]
    .sort((a, b) => b.visitCount - a.visitCount)
    .slice(0, 4);

  const recommended = [...restaurants]
    .sort((a, b) => b.averageRating - a.averageRating)
    .slice(0, 4);

  return (
    <main className="mx-auto max-w-7xl space-y-20 px-4 py-10 lg:space-y-24 lg:px-8 lg:py-14">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        <div className="absolute inset-0">
          <Image
            src={heroImage}
            alt="湯気が立ち上るラーメンのアップ"
            fill
            sizes="100vw"
            priority
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-background via-background/85 to-background/10" />
        </div>

        <div className="relative grid gap-6 px-6 py-16 md:px-12 md:py-24">
          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-primary">
            tonight&apos;s diary
          </span>
          <h1 className="max-w-3xl font-display text-4xl font-black leading-[1.1] tracking-tight md:text-6xl lg:text-7xl">
            今夜、
            <br className="md:hidden" />
            何を食べる？
          </h1>
          <p className="max-w-xl text-base text-foreground/75 md:text-lg">
            食べた一杯を記録し、明日の一杯につなげる。観たラーメンは記憶に残る。
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/restaurants"
              className="inline-flex items-center gap-1.5 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 cursor-pointer"
            >
              <Compass size={16} />
              探す
            </Link>
            <Link
              href="/posts/new"
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card/80 px-5 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-card cursor-pointer"
            >
              <Plus size={16} />
              投稿する
            </Link>
          </div>
        </div>
      </section>

      {/* Recent posts */}
      <section className="space-y-6">
        <SectionHeader
          title="最近の投稿"
          subtitle="フォロー中のユーザーが今日食べた一杯"
          href="/restaurants"
          linkLabel="もっと見る"
        />
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {recentPosts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      </section>

      {/* Weekly trending */}
      <section className="space-y-6">
        <SectionHeader
          title="今週よく食べられている店"
          subtitle="訪問数で見るトレンド"
          href="/restaurants"
        />
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {weeklyTrending.map((restaurant) => (
            <RestaurantCard key={restaurant.id} restaurant={restaurant} />
          ))}
        </div>
      </section>

      {/* Recommended */}
      <section className="space-y-6">
        <SectionHeader
          title="あなたが好きそうな店"
          subtitle="評価の高い店から厳選"
          href="/restaurants"
        />
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {recommended.map((restaurant) => (
            <RestaurantCard key={restaurant.id} restaurant={restaurant} />
          ))}
        </div>
      </section>
    </main>
  );
}
