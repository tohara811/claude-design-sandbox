import Image from "next/image";
import Link from "next/link";
import { Heart } from "lucide-react";
import { RatingBadge } from "@/components/shared/RatingBadge";
import { NoodleIcon, thicknessByLevel } from "@/components/shared/NoodleIcon";
import { restaurantsById } from "@/data/restaurants";
import { usersById } from "@/data/users";
import type { Post } from "@/data/types";

export function PostCard({ post }: { post: Post }) {
  const restaurant = restaurantsById[post.restaurantId];
  const user = usersById[post.userId];
  const thickness =
    post.noodleThickness != null ? thicknessByLevel(post.noodleThickness) : undefined;

  return (
    <article className="group overflow-hidden rounded-lg border border-border bg-card/40 transition-colors hover:bg-card">
      <Link
        href={`/restaurants/${restaurant.id}`}
        className="relative block aspect-[4/3] w-full overflow-hidden cursor-pointer"
      >
        <Image
          src={post.image}
          alt={`${post.menuName} - ${restaurant.name}`}
          fill
          sizes="(max-width: 768px) 100vw, 50vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute left-3 top-3">
          <RatingBadge rating={post.rating} size="md" />
        </div>
      </Link>

      <div className="space-y-3 p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 space-y-0.5">
            <Link
              href={`/restaurants/${restaurant.id}`}
              className="block truncate font-display text-lg font-bold leading-tight hover:text-primary cursor-pointer"
            >
              {restaurant.name}
            </Link>
            <p className="flex items-center gap-1.5 truncate text-xs text-muted-foreground">
              <span className="truncate">
                {post.menuName} · {restaurant.area}
              </span>
              {thickness && (
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-border px-2 py-0.5 text-[10px] font-semibold text-foreground/75">
                  <NoodleIcon weight={thickness.weight} size={13} />
                  {thickness.label}
                </span>
              )}
            </p>
          </div>
        </div>

        <p className="line-clamp-3 text-sm leading-relaxed text-foreground/85">
          {post.comment}
        </p>

        <div className="flex items-center justify-between border-t border-border/60 pt-3">
          <div className="flex items-center gap-2">
            <Image
              src={user.avatar}
              alt={user.name}
              width={24}
              height={24}
              className="h-6 w-6 rounded-full"
            />
            <span className="text-xs text-muted-foreground">{user.name}</span>
          </div>
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <Heart size={12} className="fill-current/0" />
            {post.likeCount}
          </div>
        </div>
      </div>
    </article>
  );
}
