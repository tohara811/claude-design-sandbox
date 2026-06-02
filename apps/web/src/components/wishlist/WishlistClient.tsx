"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Bookmark,
  Compass,
  RotateCcw,
  Star,
  UtensilsCrossed,
} from "lucide-react";
import { StatBlock } from "@/components/shared/StatBlock";
import { WishlistCard } from "@/components/wishlist/WishlistCard";
import { restaurants } from "@/data/restaurants";
import { ALL_GENRES, type Genre, type Restaurant } from "@/data/types";
import { cn } from "@/lib/utils";

type SortKey = "popular" | "rating";

const sortOptions: { key: SortKey; label: string }[] = [
  { key: "popular", label: "人気順" },
  { key: "rating", label: "評価順" },
];

const REMOVE_ANIM_MS = 280;
const UNDO_DURATION_MS = 4200;

export function WishlistClient() {
  const [saved, setSaved] = useState<Set<string>>(
    () => new Set(restaurants.map((r) => r.id)),
  );
  const [genre, setGenre] = useState<Genre | "all">("all");
  const [sort, setSort] = useState<SortKey>("popular");
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [undo, setUndo] = useState<{ label: string; ids: string[] } | null>(
    null,
  );
  const undoTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const removeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (undoTimer.current) clearTimeout(undoTimer.current);
      if (removeTimer.current) clearTimeout(removeTimer.current);
    };
  }, []);

  const showUndo = (label: string, ids: string[]) => {
    setUndo({ label, ids });
    if (undoTimer.current) clearTimeout(undoTimer.current);
    undoTimer.current = setTimeout(() => setUndo(null), UNDO_DURATION_MS);
  };

  const remove = (r: Restaurant) => {
    setRemovingId(r.id);
    removeTimer.current = setTimeout(() => {
      setSaved((prev) => {
        const next = new Set(prev);
        next.delete(r.id);
        return next;
      });
      setRemovingId(null);
      showUndo(`「${r.name}」を外しました`, [r.id]);
    }, REMOVE_ANIM_MS);
  };

  const restore = (ids: string[]) => {
    setSaved((prev) => {
      const next = new Set(prev);
      ids.forEach((id) => next.add(id));
      return next;
    });
    setUndo(null);
  };

  const restoreAll = () => {
    setSaved(new Set(restaurants.map((r) => r.id)));
    setUndo(null);
  };

  const savedList = restaurants.filter((r) => saved.has(r.id));
  const genresInList = ALL_GENRES.filter((g) =>
    savedList.some((r) => r.genre === g),
  );

  const filtered = useMemo(() => {
    return restaurants
      .filter((r) => saved.has(r.id))
      .filter((r) => genre === "all" || r.genre === genre)
      .sort((a, b) =>
        sort === "rating"
          ? b.averageRating - a.averageRating
          : b.wantToVisitCount - a.wantToVisitCount,
      );
  }, [saved, genre, sort]);

  const avg = savedList.length
    ? (
        savedList.reduce((sum, r) => sum + r.averageRating, 0) /
        savedList.length
      ).toFixed(1)
    : "—";
  const removedCount = restaurants.length - savedList.length;

  return (
    <div className="space-y-12">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-primary">
            your wishlist
          </span>
          <h1 className="mt-2 font-display text-4xl font-black tracking-tight md:text-5xl">
            行きたいリスト
          </h1>
          <p className="mt-2 max-w-lg text-sm text-foreground/75 md:text-base">
            次に手繰りたい一杯を、ここに保存しておく。気分とエリアで選んで、今夜の一杯を決める。
          </p>
        </div>
        {savedList.length > 0 && (
          <div className="flex gap-3">
            <StatBlock
              label="行きたい"
              value={savedList.length}
              unit="軒"
              icon={<Bookmark size={12} />}
            />
            <StatBlock label="平均評価" value={avg} icon={<Star size={12} />} />
            <StatBlock
              label="ジャンル"
              value={genresInList.length}
              unit="種"
              icon={<UtensilsCrossed size={12} />}
            />
          </div>
        )}
      </div>

      {savedList.length === 0 ? (
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-border bg-card/40 px-6 py-16 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Bookmark size={28} />
          </div>
          <div className="font-display text-2xl font-bold">
            行きたいリストは空です
          </div>
          <p className="max-w-sm text-sm text-muted-foreground">
            気になる店舗を見つけたら、カードの保存ボタンで「行きたい」に追加しましょう。
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <Link
              href="/restaurants"
              className="inline-flex items-center gap-1.5 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 cursor-pointer"
            >
              <Compass size={16} />
              店舗を探す
            </Link>
            {removedCount > 0 && (
              <button
                type="button"
                onClick={restoreAll}
                className="inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-muted cursor-pointer"
              >
                <RotateCcw size={16} />
                外した店舗を戻す
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="flex flex-col gap-4">
            <ul className="-mx-1 flex flex-wrap items-center gap-2 px-1">
              <li>
                <button
                  type="button"
                  onClick={() => setGenre("all")}
                  aria-pressed={genre === "all"}
                  className={cn(
                    "rounded-full border px-3 py-1.5 text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer",
                    genre === "all"
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-card text-muted-foreground hover:text-foreground",
                  )}
                >
                  すべて
                </button>
              </li>
              {genresInList.map((g) => (
                <li key={g}>
                  <button
                    type="button"
                    onClick={() => setGenre(g)}
                    aria-pressed={genre === g}
                    className={cn(
                      "rounded-full border px-3 py-1.5 text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer",
                      genre === g
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-card text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {g}
                  </button>
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-muted-foreground">
                <span className="mr-1 font-display text-2xl font-black text-foreground">
                  {filtered.length}
                </span>
                軒の行きたい店
              </p>
              <div className="flex items-center gap-1 rounded-full border border-border bg-card p-1">
                {sortOptions.map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setSort(opt.key)}
                    aria-pressed={sort === opt.key}
                    className={cn(
                      "rounded-full px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
                      sort === opt.key
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {filtered.map((r) => (
              <WishlistCard
                key={r.id}
                restaurant={r}
                saved
                removing={removingId === r.id}
                onToggle={() => remove(r)}
              />
            ))}
          </div>

          {removedCount > 0 && (
            <p className="text-sm text-muted-foreground">
              {removedCount} 軒を外しています。
              <button
                type="button"
                onClick={restoreAll}
                className="ml-1 font-semibold text-primary hover:underline cursor-pointer"
              >
                すべて戻す
              </button>
            </p>
          )}
        </div>
      )}

      {undo && (
        <div className="fixed bottom-7 left-1/2 z-[80] flex -translate-x-1/2 items-center gap-3 rounded-full bg-foreground px-5 py-3 text-sm font-semibold text-background shadow-lg">
          <span>{undo.label}</span>
          {undo.ids.length > 0 && (
            <button
              type="button"
              onClick={() => restore(undo.ids)}
              className="font-bold text-accent underline cursor-pointer"
            >
              元に戻す
            </button>
          )}
        </div>
      )}
    </div>
  );
}
