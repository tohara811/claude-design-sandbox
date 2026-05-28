import Image from "next/image";
import { RatingBadge } from "@/components/shared/RatingBadge";
import { usersById } from "@/data/users";
import type { Post } from "@/data/types";

export function ReviewItem({ post }: { post: Post }) {
  const user = usersById[post.userId];

  return (
    <article className="flex gap-4 border-b border-border/60 pb-5 last:border-b-0">
      <Image
        src={user.avatar}
        alt={user.name}
        width={40}
        height={40}
        className="h-10 w-10 rounded-full"
      />
      <div className="flex-1 space-y-2">
        <div className="flex items-center gap-3">
          <span className="font-semibold">{user.name}</span>
          <span className="text-xs text-muted-foreground">
            {user.handle}
          </span>
          <RatingBadge rating={post.rating} size="sm" />
        </div>
        <p className="text-xs uppercase tracking-wider text-muted-foreground">
          {post.menuName}
        </p>
        <p className="text-sm leading-relaxed text-foreground/85">
          {post.comment}
        </p>
        <p className="text-[11px] text-muted-foreground">
          訪問日: {post.visitedAt}
        </p>
      </div>
    </article>
  );
}
