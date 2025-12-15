"use client";

import { PostCard } from "./post-card";
import { PostData } from "@/types/social-feed";
import { cn } from "@/lib/utils";

interface FeedProps {
  posts: PostData[];
  className?: string;
  onPostLike?: (postId: string) => void;
  onPostComment?: (postId: string) => void;
  onCommentLike?: (commentId: string) => void;
  onCommentReply?: (commentId: string) => void;
}

export function Feed({
  posts,
  className,
  onPostLike,
  onPostComment,
  onCommentLike,
  onCommentReply,
}: FeedProps) {
  return (
    <div className={cn("flex flex-col gap-4", className)}>
      {posts.map((post) => (
        <PostCard
          key={post.id}
          post={post}
          onLike={onPostLike}
          onComment={onPostComment}
          onCommentLike={onCommentLike}
          onCommentReply={onCommentReply}
        />
      ))}
    </div>
  );
}
