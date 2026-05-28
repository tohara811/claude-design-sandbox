"use client";

import { PostCard } from "@/components/post/PostCard";
import { usePosts } from "@/components/providers/PostsProvider";

export function RecentPostsClient({ limit = 6 }: { limit?: number }) {
  const { posts } = usePosts();
  const recent = posts.slice(0, limit);

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
      {recent.map((post) => (
        <PostCard key={post.id} post={post} />
      ))}
    </div>
  );
}
