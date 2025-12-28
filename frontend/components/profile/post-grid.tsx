"use client";

import { useState } from "react";
import { PostData } from "@/types/social-feed";
import { getTranslatedText } from "@/lib/utils";
import Image from "next/image";
import { PostDetailDialog } from "./post-detail-dialog";

interface PostGridProps {
  posts: PostData[];
}

export function PostGrid({ posts }: PostGridProps) {
  const [selectedPost, setSelectedPost] = useState<PostData | null>(null);

  if (posts.length === 0) {
    return (
      <div className="py-12 text-center text-muted-foreground">
        <p>No posts yet.</p>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-3 gap-1">
        {posts.map((post) => {
          const imageUrl = post.images && post.images.length > 0 ? post.images[0] : null;
          const title = getTranslatedText(post.title);

          return (
            <button
              key={post.id}
              onClick={() => setSelectedPost(post)}
              className="aspect-square relative overflow-hidden bg-muted hover:opacity-90 transition-opacity group"
            >
              {imageUrl ? (
                <Image
                  src={imageUrl}
                  alt={title}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 33vw, 25vw"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-muted to-muted-foreground/20">
                  <p className="text-sm font-medium text-muted-foreground px-2 text-center line-clamp-3">
                    {title}
                  </p>
                </div>
              )}

              {/* Hover overlay */}
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <div className="text-white text-center px-4">
                  <p className="text-sm font-semibold line-clamp-2">{title}</p>
                  {post.content && (
                    <p className="text-xs mt-1 line-clamp-1">
                      {getTranslatedText(post.content)}
                    </p>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {selectedPost && (
        <PostDetailDialog
          post={selectedPost}
          open={!!selectedPost}
          onOpenChange={(open) => !open && setSelectedPost(null)}
        />
      )}
    </>
  );
}
