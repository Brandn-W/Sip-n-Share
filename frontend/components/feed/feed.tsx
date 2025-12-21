"use client";

import { PostCard } from "./post-card";
import { PostData } from "@/types/social-feed";
import { cn } from "@/lib/utils";

interface FeedProps {
  posts: PostData[];
  className?: string;
}

export function Feed({ posts, className }: FeedProps) {
  return (
    <div className={cn("flex flex-col gap-4", className)}>
      {posts.map((post) => (
        <PostCard key={post.id} post={post} />
      ))}
    </div>
  );
}
