"use client";

import Image from "next/image";
import Link from "next/link";
import { Bookmark, MapPin } from "lucide-react";
import { GenreTag } from "@/components/shared/GenreTag";
import { RatingBadge } from "@/components/shared/RatingBadge";
import { cn } from "@/lib/utils";
import type { Restaurant } from "@/data/types";

export function WishlistCard({
  restaurant,
  saved,
  removing,
  showWant = true,
  onToggle,
}: {
  restaurant: Restaurant;
  saved: boolean;
  removing: boolean;
  showWant?: boolean;
  onToggle: () => void;
}) {
  return (
    <div
      className={cn(
        "group relative overflow-hidden rounded-lg border border-border bg-card/40 transition-all duration-300 hover:bg-card",
        removing && "pointer-events-none scale-[0.96] opacity-0",
      )}
    >
      <Link
        href={`/restaurants/${restaurant.id}`}
        className="block cursor-pointer"
      >
        <div className="relative aspect-[3/4] w-full overflow-hidden">
          <Image
            src={restaurant.heroImage}
            alt={restaurant.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent" />
          <div className="absolute left-3 top-3">
            <RatingBadge rating={restaurant.averageRating} size="md" />
          </div>
          <div className="absolute inset-x-0 bottom-0 space-y-1.5 p-3 text-white">
            <h3 className="font-display text-lg font-bold leading-tight">
              {restaurant.name}
            </h3>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex min-w-0 items-center gap-1 truncate text-[10px] uppercase tracking-wide text-white/70">
                <MapPin size={10} className="shrink-0" />
                {restaurant.area}
              </span>
              <GenreTag
                genre={restaurant.genre}
                variant="on-image"
                className="shrink-0 whitespace-nowrap"
              />
            </div>
            {showWant && (
              <div className="flex items-center gap-1.5 text-[11px] text-white/75">
                <Bookmark size={10} />
                {restaurant.wantToVisitCount.toLocaleString()} 人が行きたい
              </div>
            )}
          </div>
        </div>
      </Link>

      <button
        type="button"
        onClick={onToggle}
        aria-pressed={saved}
        aria-label={saved ? "行きたいから外す" : "行きたいに追加"}
        className={cn(
          "absolute right-2.5 top-2.5 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-sm transition-all cursor-pointer",
          saved
            ? "border-primary bg-primary text-primary-foreground"
            : "border-white/30 bg-black/45 text-white hover:bg-black/65",
        )}
      >
        <Bookmark size={16} className={cn(saved && "fill-current")} />
      </button>
    </div>
  );
}
