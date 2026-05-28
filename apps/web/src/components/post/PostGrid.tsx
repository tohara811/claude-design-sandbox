import Image from "next/image";
import Link from "next/link";
import { RatingBadge } from "@/components/shared/RatingBadge";
import { restaurantsById } from "@/data/restaurants";
import type { Post } from "@/data/types";

export function PostGrid({ posts }: { posts: Post[] }) {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
      {posts.map((post) => {
        const r = restaurantsById[post.restaurantId];
        return (
          <li key={post.id}>
            <Link
              href={`/restaurants/${r.id}`}
              className="group relative block aspect-square overflow-hidden rounded-md cursor-pointer"
            >
              <Image
                src={post.image}
                alt={`${post.menuName} - ${r.name}`}
                fill
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 16vw"
                className="object-cover transition-transform duration-500 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/0 to-black/0 opacity-0 transition-opacity group-hover:opacity-100" />
              <div className="absolute left-1.5 top-1.5">
                <RatingBadge rating={post.rating} size="sm" />
              </div>
              <div className="absolute inset-x-0 bottom-0 translate-y-1 p-2 opacity-0 transition-all group-hover:translate-y-0 group-hover:opacity-100">
                <p className="truncate text-xs font-semibold text-white">
                  {r.name}
                </p>
                <p className="truncate text-[10px] text-white/70">
                  {post.menuName}
                </p>
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
