"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { RestaurantCard } from "@/components/restaurant/RestaurantCard";
import { restaurants } from "@/data/restaurants";
import { ALL_GENRES, type Genre } from "@/data/types";

type SortKey = "rating" | "popular" | "newest";

const sortOptions: { value: SortKey; label: string }[] = [
  { value: "rating", label: "評価順" },
  { value: "popular", label: "人気順" },
  { value: "newest", label: "新着順" },
];

export function ExploreClient() {
  const [selectedGenre, setSelectedGenre] = useState<Genre | "all">("all");
  const [sort, setSort] = useState<SortKey>("rating");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    let list = restaurants.slice();
    if (selectedGenre !== "all") {
      list = list.filter((r) => r.genre === selectedGenre);
    }
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      list = list.filter(
        (r) =>
          r.name.toLowerCase().includes(q) ||
          r.nameKana.toLowerCase().includes(q) ||
          r.area.toLowerCase().includes(q) ||
          r.tags.some((t) => t.toLowerCase().includes(q)),
      );
    }
    if (sort === "rating") {
      list.sort((a, b) => b.averageRating - a.averageRating);
    } else if (sort === "popular") {
      list.sort((a, b) => b.visitCount - a.visitCount);
    } else {
      list.sort((a, b) => (a.id < b.id ? 1 : -1));
    }
    return list;
  }, [selectedGenre, sort, query]);

  return (
    <div className="space-y-8">
      {/* Search */}
      <div className="relative">
        <Search
          size={16}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground"
        />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="店名・エリア・タグで検索"
          className="w-full rounded-full border border-border bg-card px-12 py-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/30"
        />
      </div>

      {/* Filter bar */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <ul className="-mx-1 flex flex-wrap items-center gap-2 px-1">
          <li>
            <button
              type="button"
              onClick={() => setSelectedGenre("all")}
              className={cn(
                "rounded-full border px-3 py-1.5 text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer",
                selectedGenre === "all"
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-muted-foreground hover:text-foreground",
              )}
            >
              すべて
            </button>
          </li>
          {ALL_GENRES.map((genre) => (
            <li key={genre}>
              <button
                type="button"
                onClick={() => setSelectedGenre(genre)}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer",
                  selectedGenre === genre
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card text-muted-foreground hover:text-foreground",
                )}
              >
                {genre}
              </button>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-1 rounded-full border border-border bg-card p-1">
          {sortOptions.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setSort(opt.value)}
              className={cn(
                "rounded-full px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
                sort === opt.value
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Result header */}
      <div className="flex items-baseline justify-between border-b border-border/60 pb-3">
        <p className="text-sm">
          <span className="font-display text-3xl font-black">{filtered.length}</span>
          <span className="ml-2 text-muted-foreground">件の店舗</span>
        </p>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <p className="rounded-lg border border-dashed border-border p-12 text-center text-sm text-muted-foreground">
          条件に合う店舗が見つかりません。
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {filtered.map((restaurant) => (
            <RestaurantCard key={restaurant.id} restaurant={restaurant} />
          ))}
        </div>
      )}
    </div>
  );
}
