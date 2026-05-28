"use client";

import { RatingBadge } from "@/components/shared/RatingBadge";
import { ReviewItem } from "@/components/restaurant/ReviewItem";
import { usePosts } from "@/components/providers/PostsProvider";
import { currentUser } from "@/data/current-user";

export function RestaurantReviewsClient({ restaurantId }: { restaurantId: string }) {
  const { posts } = usePosts();
  const reviews = posts
    .filter((p) => p.restaurantId === restaurantId)
    .sort((a, b) => (a.visitedAt < b.visitedAt ? 1 : -1));

  const recentReviews = reviews.slice(0, 5);

  return (
    <div className="space-y-4">
      <div className="flex items-end justify-between">
        <h2 className="font-display text-2xl font-bold">最近のレビュー</h2>
        <span className="text-xs text-muted-foreground">{reviews.length} 件</span>
      </div>
      {recentReviews.length === 0 ? (
        <p className="rounded-lg border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
          まだレビューはありません。最初の一杯を投稿しよう。
        </p>
      ) : (
        <div className="space-y-5">
          {recentReviews.map((post) => (
            <ReviewItem key={post.id} post={post} />
          ))}
        </div>
      )}
    </div>
  );
}

export function MyRestaurantRecordClient({
  restaurantId,
}: {
  restaurantId: string;
}) {
  const { posts } = usePosts();
  const myPost = posts.find(
    (p) => p.restaurantId === restaurantId && p.userId === currentUser.id,
  );
  if (!myPost) return null;

  return (
    <div className="space-y-3 rounded-lg border border-primary/30 bg-primary/5 p-5">
      <div className="flex items-center justify-between">
        <h3 className="font-display text-lg font-bold">あなたの記録</h3>
        <RatingBadge rating={myPost.rating} size="sm" />
      </div>
      <p className="text-xs text-muted-foreground">{myPost.visitedAt} に訪問</p>
      <p className="line-clamp-4 text-sm leading-relaxed text-foreground/85">
        {myPost.comment}
      </p>
    </div>
  );
}
