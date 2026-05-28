import Image from "next/image";
import Link from "next/link";
import { MapPin } from "lucide-react";
import { GenreTag } from "@/components/shared/GenreTag";
import { RatingBadge } from "@/components/shared/RatingBadge";
import type { Restaurant } from "@/data/types";

export function RestaurantCard({ restaurant }: { restaurant: Restaurant }) {
  return (
    <Link
      href={`/restaurants/${restaurant.id}`}
      className="group block overflow-hidden rounded-lg border border-border bg-card/40 transition-colors hover:bg-card cursor-pointer"
    >
      <div className="relative aspect-[3/4] w-full overflow-hidden">
        <Image
          src={restaurant.heroImage}
          alt={restaurant.name}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/85 via-black/40 to-transparent" />
        <div className="absolute left-3 top-3">
          <RatingBadge rating={restaurant.averageRating} size="md" />
        </div>
        <div className="absolute inset-x-0 bottom-0 space-y-1.5 p-3">
          <h3 className="font-display text-lg font-bold leading-tight text-white">
            {restaurant.name}
          </h3>
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wide text-white/70">
              <MapPin size={10} />
              {restaurant.area}
            </span>
            <GenreTag genre={restaurant.genre} variant="on-image" />
          </div>
        </div>
      </div>
    </Link>
  );
}
